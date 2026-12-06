/* Naqla Store Migrator for Salla & Zid — Interactive Admin Controller JS */
(function () {
	'use strict';

	const cfg = window.NAQLA_SZ_ADMIN || {};
	let stagedJob = null;
	let stopRequested = false;

	function toast(msg, type = 'success') {
		const area = document.getElementById('naqla-sz-toast-area');
		if (!area) return;
		const el = document.createElement('div');
		el.className = 'naqla-sz-toast naqla-sz-toast-' + type;
		el.textContent = msg;
		area.appendChild(el);
		setTimeout(() => el.remove(), 4500);
	}

	async function postAjax(action, data = {}) {
		const fd = new FormData();
		fd.append('action', action);
		fd.append('nonce', cfg.nonce || '');
		Object.keys(data).forEach((k) => fd.append(k, data[k]));

		const res = await fetch(cfg.ajaxUrl, {
			method: 'POST',
			body: fd,
			credentials: 'same-origin',
		});
		return res.json();
	}

	function serializeNestedForm(form) {
		const out = {};
		form.querySelectorAll('input[name], select[name], textarea[name]').forEach((el) => {
			if (el.disabled) return;
			const keys = el.name.replace(/\]/g, '').split('[');
			let ref = out;
			for (let i = 0; i < keys.length - 1; i++) {
				if (typeof ref[keys[i]] !== 'object' || ref[keys[i]] === null) {
					ref[keys[i]] = {};
				}
				ref = ref[keys[i]];
			}
			const leaf = keys[keys.length - 1];
			if (el.type === 'checkbox') {
				ref[leaf] = !!el.checked;
			} else if (el.type === 'number') {
				ref[leaf] = el.value === '' ? 0 : Number(el.value);
			} else {
				ref[leaf] = el.value;
			}
		});
		return out;
	}

	// File input label update.
	const fileInput = document.getElementById('naqla-sz-file-input');
	if (fileInput) {
		fileInput.addEventListener('change', () => {
			const lbl = document.getElementById('naqla-sz-file-chosen');
			if (lbl && fileInput.files && fileInput.files[0]) {
				lbl.textContent = '📄 ' + fileInput.files[0].name;
			}
		});
	}

	// Upload & stage raw Salla/Zid Excel/CSV file.
	const uploadForm = document.getElementById('naqla-sz-upload-form');
	if (uploadForm) {
		uploadForm.addEventListener('submit', async (e) => {
			e.preventDefault();
			const btn = document.getElementById('naqla-sz-btn-analyze');
			const fd = new FormData(uploadForm);
			fd.append('action', 'naqla_sz_upload_stage');
			fd.append('nonce', cfg.nonce || '');
			if (uploadForm.dataset.entity) {
				fd.append('entity_type', uploadForm.dataset.entity);
			}

			if (btn) btn.disabled = true;
			toast(cfg.i18n?.analyzing || 'Analyzing file...');

			try {
				const res = await fetch(cfg.ajaxUrl, { method: 'POST', body: fd, credentials: 'same-origin' });
				const json = await res.json();
				if (!json.success) {
					toast(json.data?.message || cfg.i18n?.error, 'error');
					return;
				}

				stagedJob = json.data;
				renderMappingStage(stagedJob);
				toast('✅ ' + stagedJob.total_rows + ' rows ready (' + stagedJob.platform.toUpperCase() + ')');
			} catch (err) {
				toast(cfg.i18n?.error || 'Error', 'error');
			} finally {
				if (btn) btn.disabled = false;
			}
		});
	}

	function renderMappingStage(job) {
		const panel = document.getElementById('naqla-sz-stage-panel');
		const badge = document.getElementById('naqla-sz-detected-badge');
		const summary = document.getElementById('naqla-sz-stage-summary');
		const grid = document.getElementById('naqla-sz-mapping-grid');

		if (panel) panel.style.display = 'block';
		if (badge) badge.textContent = job.platform.toUpperCase() + ' · ' + job.total_rows + ' rows';
		if (summary) {
			summary.textContent =
				'📄 ' +
				job.orig_name +
				' — Platform: ' +
				job.platform.toUpperCase() +
				' | Rows: ' +
				job.total_rows +
				(job.encoding_fixed ? ' | ✅ Arabic UTF-8 Auto-Repaired' : ' | ✅ Clean UTF-8');
		}

		if (grid) {
			grid.innerHTML = '';
			const headers = job.headers || [];
			Object.entries(job.mapping || {}).forEach(([field, mappedCol]) => {
				const wrap = document.createElement('div');
				wrap.className = 'naqla-sz-field';

				const lbl = document.createElement('label');
				lbl.textContent = field;

				const sel = document.createElement('select');
				sel.dataset.mapField = field;

				const emptyOpt = document.createElement('option');
				emptyOpt.value = '';
				emptyOpt.textContent = '-- Skip --';
				sel.appendChild(emptyOpt);

				headers.forEach((h) => {
					const opt = document.createElement('option');
					opt.value = h;
					opt.textContent = h;
					if (h === mappedCol) opt.selected = true;
					sel.appendChild(opt);
				});

				wrap.appendChild(lbl);
				wrap.appendChild(sel);
				grid.appendChild(wrap);
			});
		}
	}

	// Run chunked import from staged job.
	const runBtn = document.getElementById('naqla-sz-btn-run-import');
	const stopBtn = document.getElementById('naqla-sz-btn-stop-import');

	if (stopBtn) {
		stopBtn.addEventListener('click', () => {
			stopRequested = true;
			stopBtn.disabled = true;
		});
	}

	if (runBtn) {
		runBtn.addEventListener('click', async () => {
			if (!stagedJob) return;
			stopRequested = false;

			const customMap = {};
			document.querySelectorAll('#naqla-sz-mapping-grid select[data-map-field]').forEach((sel) => {
				customMap[sel.dataset.mapField] = sel.value;
			});

			const dryRun = document.getElementById('naqla-sz-dry-run-toggle')?.checked ? '1' : '0';
			const panel = document.getElementById('naqla-sz-progress-panel');
			const fill = document.getElementById('naqla-sz-progress-fill');
			const pctEl = document.getElementById('naqla-sz-progress-pct');
			const lblEl = document.getElementById('naqla-sz-progress-label');
			const feed = document.getElementById('naqla-sz-live-feed');

			runBtn.disabled = true;
			if (stopBtn) {
				stopBtn.style.display = 'inline-flex';
				stopBtn.disabled = false;
			}
			if (panel) panel.style.display = 'block';
			if (feed) feed.innerHTML = '';

			const logLine = (txt) => {
				if (!feed) return;
				const div = document.createElement('div');
				div.textContent = txt;
				feed.prepend(div);
			};

			try {
				const startJson = await postAjax('naqla_sz_start_batch', {
					job_id: stagedJob.job_id,
					platform: stagedJob.platform,
					dry_run: dryRun,
					mapping: JSON.stringify(customMap),
				});

				if (!startJson.success) {
					toast(startJson.data?.message || cfg.i18n?.error, 'error');
					return;
				}

				const batchId = startJson.data.batch_id;
				const total = Math.max(1, Number(startJson.data.total || 1));
				logLine('🚀 Batch #' + batchId + ' (' + total + ' items) started...');

				let offset = 0,
					totCreated = 0,
					totUpdated = 0,
					totSkipped = 0,
					totFailed = 0;

				while (!stopRequested) {
					if (lblEl) lblEl.textContent = (cfg.i18n?.importing || 'Importing...') + ' (' + offset + '/' + total + ')';
					const chunk = await postAjax('naqla_sz_process_chunk', {
						batch_id: batchId,
						job_id: stagedJob.job_id,
						offset: offset,
					});

					if (!chunk.success) {
						logLine('❌ ' + (chunk.data?.message || 'Chunk error'));
						toast(chunk.data?.message || cfg.i18n?.error, 'error');
						break;
					}

					const d = chunk.data;
					totCreated += Number(d.created || 0);
					totUpdated += Number(d.updated || 0);
					totSkipped += Number(d.skipped || 0);
					totFailed += Number(d.failed || 0);

					document.getElementById('naqla-sz-cnt-created').textContent = String(totCreated);
					document.getElementById('naqla-sz-cnt-updated').textContent = String(totUpdated);
					document.getElementById('naqla-sz-cnt-skipped').textContent = String(totSkipped);
					document.getElementById('naqla-sz-cnt-failed').textContent = String(totFailed);

					const pct = Math.min(100, Math.round((Number(d.next_offset || 0) / total) * 100));
					if (fill) fill.style.width = pct + '%';
					if (pctEl) pctEl.textContent = pct + '%';

					logLine('✔ Chunk ' + offset + '->' + d.next_offset + ': +' + d.created + ' created, ' + d.updated + ' updated, ' + d.failed + ' failed.');

					if (d.has_more) {
						offset = Number(d.next_offset);
					} else {
						if (lblEl) lblEl.textContent = '✅ ' + (cfg.i18n?.completed || 'Completed!');
						toast(cfg.i18n?.completed || 'Import completed!');
						break;
					}
				}
			} catch (err) {
				toast(cfg.i18n?.error || 'Error', 'error');
			} finally {
				runBtn.disabled = false;
				if (stopBtn) stopBtn.style.display = 'none';
			}
		});
	}

	// Settings forms.
	document.querySelectorAll('.naqla-sz-settings-form').forEach((form) => {
		form.addEventListener('submit', async (e) => {
			e.preventDefault();
			const payload = serializeNestedForm(form);
			const json = await postAjax('naqla_sz_save_settings', { payload: JSON.stringify(payload) });
			if (json.success) {
				toast(json.data.message || cfg.i18n?.saved || 'Saved');
				if (payload.general && (payload.general.ui_language || payload.general.theme_mode)) {
					setTimeout(() => window.location.reload(), 650);
				}
			} else {
				toast(json.data?.message || cfg.i18n?.error, 'error');
			}
		});
	});

	// Sitemap 301 scanner.
	const sitemapForm = document.getElementById('naqla-sz-sitemap-form');
	if (sitemapForm) {
		sitemapForm.addEventListener('submit', async (e) => {
			e.preventDefault();
			const btn = document.getElementById('naqla-sz-btn-scan-sitemap');
			const out = document.getElementById('naqla-sz-sitemap-result');
			const fd = new FormData(sitemapForm);
			if (btn) btn.disabled = true;
			toast(cfg.i18n?.scanning || 'Scanning...');
			try {
				const json = await postAjax('naqla_sz_scan_sitemap', {
					sitemap_url: fd.get('sitemap_url') || '',
					platform: fd.get('platform') || 'salla',
				});
				if (out) {
					out.style.display = 'block';
					out.className = 'naqla-sz-alert-box ' + (json.success ? 'naqla-sz-alert-success' : 'naqla-sz-alert-danger');
					out.textContent = (json.success ? '✅ ' : '❌ ') + (json.data?.message || '');
				}
				if (json.success) setTimeout(() => window.location.reload(), 1200);
			} finally {
				if (btn) btn.disabled = false;
			}
		});
	}

	// Manual redirect CRUD.
	const redForm = document.getElementById('naqla-sz-add-redirect-form');
	if (redForm) {
		redForm.addEventListener('submit', async (e) => {
			e.preventDefault();
			const fd = new FormData(redForm);
			const json = await postAjax('naqla_sz_add_redirect', {
				source_path: fd.get('source_path') || '',
				target_url: fd.get('target_url') || '',
			});
			if (json.success) {
				toast(json.data.message);
				setTimeout(() => window.location.reload(), 600);
			} else {
				toast(json.data?.message || cfg.i18n?.error, 'error');
			}
		});
	}

	document.querySelectorAll('.naqla-sz-del-redirect').forEach((btn) => {
		btn.addEventListener('click', async () => {
			const json = await postAjax('naqla_sz_delete_redirect', { id: btn.dataset.id });
			if (json.success) {
				btn.closest('tr')?.remove();
				toast('Deleted');
			}
		});
	});

	// Batch Rollback.
	document.querySelectorAll('.naqla-sz-rollback-btn').forEach((btn) => {
		btn.addEventListener('click', async () => {
			if (!window.confirm(cfg.i18n?.confirmRollback || 'Rollback this batch?')) return;
			btn.disabled = true;
			const json = await postAjax('naqla_sz_rollback_batch', { batch_id: btn.dataset.batch });
			if (json.success) {
				toast('Rollback complete!');
				setTimeout(() => window.location.reload(), 700);
			} else {
				btn.disabled = false;
				toast(json.data?.message || cfg.i18n?.error, 'error');
			}
		});
	});

	// Import JSON & Purge logs.
	document.getElementById('naqla-sz-btn-import-settings')?.addEventListener('click', async () => {
		const val = document.getElementById('naqla-sz-import-json')?.value || '';
		const json = await postAjax('naqla_sz_import_settings', { json: val });
		toast(json.data?.message || '', json.success ? 'success' : 'error');
		if (json.success) setTimeout(() => window.location.reload(), 700);
	});

	document.getElementById('naqla-sz-btn-purge-logs')?.addEventListener('click', async () => {
		if (!window.confirm(cfg.i18n?.confirmPurge || 'Clear logs?')) return;
		const json = await postAjax('naqla_sz_purge_logs');
		if (json.success) {
			toast(json.data.message);
			setTimeout(() => window.location.reload(), 600);
		}
	});
})();
