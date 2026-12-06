=== Naqla Store Migrator for Salla and Zid ===
Contributors: elalmy111
Donate link: https://ahmed-abdelhamed.com/naqla-for-salla-zid
Tags: woocommerce, salla, zid, migration, arabic
Requires at least: 6.4
Tested up to: 7.1
Requires PHP: 8.0
Stable tag: 1.0.0
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Migrate Salla & Zid stores to WooCommerce from raw Excel/CSV: Arabic encoding fix, variations, WebP images, HPOS orders and 301 redirects.

== Description ==

**Migrate your Saudi & GCC store from Salla (سلة) or Zid (زد) to WooCommerce cleanly — without Excel encoding bugs, broken Arabic text, missing variations, or losing Google rankings.**

**Naqla Store Migrator for Salla and Zid** (**نقلة لسلة وزد**) reads raw `.xlsx` and `.csv` export files directly from Salla and Zid, automatically repairs Arabic encodings (`Windows-1256`, `UTF-16`, `BOM`), maps bilingual Arabic/English columns, builds Variable Products, sideloads WebP images locally, imports Historical Orders (HPOS), Customers, Coupons, Rank Math/Yoast SEO Meta, and protects your Google traffic with automatic **301 Redirects**.

Built for Saudi, UAE, Kuwait and Gulf merchants and WordPress agencies, with full **Arabic (RTL)** and **English (LTR)** interface support that follows your WordPress language.

= المميزات الرئيسية (بالعربية) =

* **ارفع ملف سلة أو زد الخام بدون ما تفتحه في Excel:** محرك قراءة `.xlsx` و `.csv` مدمج بالكامل داخل PHP يقرأ ملفات سلة وزد مباشرة ويكتشف المنصة ويربط الأعمدة العربية والإنجليزية تلقائياً.
* **معالج تلقائي لمشاكل ترميز الحروف العربية (`؟؟؟`):** إصلاح فوري لمشاكل Windows-1256 و UTF-16 و BOM مع تحويل الأرقام العربية (`١٢٣`) تلقائياً لأسعار صحيحة.
* **بناء المنتجات المتغيرة (الألوان والمقاسات):** يدعم صفوف الأب والابن في زد (`parent_sku` و `option1/option2`) وعمود خيارات المنتج في سلة (`المقاس: 52, 54 | اللون: أسود, كحلي`).
* **سحب الصور محلياً وتحويلها إلى WebP:** يحمّل صور منتجاتك على استضافتك ويحولها لـ WebP تلقائياً عشان لو أغلقت اشتراك سلة أو زد صورك تفضل شغالة ومتجرك يكون أسرع.
* **نقل الطلبات السابقة (HPOS) والعملاء والكوبونات:** أداة ووكومرس الافتراضية لا تنقل هذه البيانات! نقلة تنقلها مع ربط تلقائي لحالات الطلب العربية (`تم التنفيذ`، `قيد التنفيذ`، `جاري التوصيل`، `ملغي`، `مسترجع`).
* **نقل بيانات السيو + تحويلات 301 + ماسح خريطة الموقع (Sitemap):** ينقل SEO Title & Description مباشرة لـ Rank Math و Yoast، وينشئ تحويلات 301 لروابط سلة (`/p123456`) وزد (`/products/...`) مع إمكانية فحص `sitemap.xml` القديم ومطابقة الروابط تلقائياً!
* **النقل التجريبي + التراجع الآمن بضغطة زر (One-Click Rollback):** جرّب نقل 10 منتجات أولاً، وتراجع بضغطة زر لو حبيت تعيد المحاولة.
* **مدقق جاهزية المتجر الخليجي (GCC Launch Readiness):** يفحص SSL، العملة الخليجية، الروابط الدائمة، WebP، الضريبة VAT، وبوابات الدفع قبل الإطلاق.

= Key Features (English) =

* **Zero-Dependency Native `.xlsx` & `.csv` Parser:** Powered by native PHP `ZipArchive` & `SimpleXML` with automatic delimiter detection and Arabic UTF-8 encoding healing.
* **Smart Salla & Zid Auto-Detection & Bilingual Column Mapping:** Recognizes both Arabic and English Salla & Zid export schemas automatically, with an interactive visual override step before importing.
* **Variable Products & Hierarchical Arabic Categories:** Supports nested categories (`عبايات > يومية`), Zid parent/child `parent_sku` variations, and Salla inline option lists.
* **Local Media Sideloader + Automatic WebP Conversion:** Deduplicated local WordPress Media Library downloads with automatic WebP optimization.
* **Historical Orders (HPOS), Customers & Coupons Importer:** Preserves original order dates, Arabic statuses, Saudi/GCC phone numbers, and percentage/fixed coupons.
* **Rank Math & Yoast SEO Meta + 301 Redirect Engine & Sitemap Matcher:** Imports SEO metadata, registers `/p{id}` and `/products/{slug}` 301 redirects, scans your old store's `sitemap.xml`, and exports Rank Math compatible CSVs.
* **Timeout-Safe Chunked Runner, Dry Run (10 items), One-Click Rollback & WP-CLI (`wp naqla-sz`).**

= Documentation, Support & Author =

Developed and maintained by **[Ahmed Abdelhamed](https://ahmed-abdelhamed.com/)** (**أحمد عبدالحميد**), specializing in WordPress engineering, WooCommerce automation, and Arab e-commerce systems.

* Official Plugin Page & Step-by-Step Arabic Guide: [Naqla for Salla & Zid Documentation](https://ahmed-abdelhamed.com/naqla-for-salla-zid)
* Developer Website: [ahmed-abdelhamed.com](https://ahmed-abdelhamed.com/)

== External Services ==

Naqla Store Migrator for Salla and Zid operates **100% locally inside WordPress** on files you upload. External HTTP requests occur **strictly on demand** only when you initiate:

1. **Image Sideloading:** Downloads remote product image URLs explicitly present inside your uploaded Salla or Zid export file directly into your WordPress Media Library.
2. **Optional Old Store Sitemap Scan:** Only when you manually enter your own old store's `sitemap.xml` URL in **SEO 301 & Sitemap** to auto-match legacy product URLs to your new WooCommerce products.

No store data, files, or customer records are ever transmitted to any external Naqla or third-party server.

== Installation ==

1. Ensure **WooCommerce 8.0+** is installed and active.
2. Upload the `naqla-for-salla-zid` folder to `/wp-content/plugins/` or install via **Plugins -> Add New -> Upload Plugin**.
3. Activate **Naqla Store Migrator for Salla and Zid**.
4. Open **نقلة سلة وزد (Naqla Salla & Zid)** from the WordPress Admin sidebar.
5. Export your products `.xlsx` or `.csv` from Salla or Zid and upload it raw in **استيراد المنتجات (Products Importer)** — try **Dry Run (10 items)** first, then run the full import!

== Frequently Asked Questions ==

= Is the plugin completely free? =

Yes. It is 100% free and open source (GPLv2 or later) and imports an unlimited number of products, orders and customers directly on your own hosting.

= Do I need to edit the Salla or Zid export in Excel before uploading? =

No. It is actually better not to open the file in Excel at all. Upload it exactly as exported from Salla or Zid — Naqla reads raw `.xlsx` and `.csv` files and repairs Arabic encoding automatically.

= Will I keep my Google rankings (SEO) after leaving Salla or Zid? =

Naqla imports SEO titles and meta descriptions into Rank Math and Yoast SEO, and automatically creates 301 redirects for old Salla (`/p123456`) and Zid (`/products/...`) URLs, plus an optional `sitemap.xml` scanner to avoid 404 errors.

= Is it compatible with WooCommerce HPOS? =

Yes. It declares compatibility with High-Performance Order Storage (HPOS) and the Cart & Checkout Blocks.

= Can I switch the plugin interface between Arabic and English? =

Yes. The interface follows your WordPress profile language (Users > Profile > Language), with full right-to-left layout for Arabic.

= Does the plugin send my store data anywhere? =

No. All processing happens inside your WordPress site. See the External Services section for the only outgoing requests, which you trigger yourself.

== Screenshots ==

1. Main dashboard — Salla & Zid migration statistics, quick export guide, sample files and store readiness score.
2. Smart products importer — upload raw .xlsx/.csv files, automatic Arabic repair, column mapping preview and chunked progress bar.
3. Orders (HPOS), customers & coupons importer — full history migration with automatic Arabic status mapping.
4. SEO 301 redirects & sitemap scanner — protect old Salla & Zid URLs with Rank Math CSV export.
5. Batches & safe rollback — track every import batch with one-click rollback.
6. GCC store readiness & settings — SSL, currency, VAT and payment gateway checks and WP-CLI commands.

== Changelog ==

= 1.0.0 =
* Initial release.
* Native .xlsx and .csv reader with no external libraries and automatic Arabic encoding repair.
* Automatic Salla & Zid platform detection with Arabic/English column mapping.
* Variable products (Zid parent_sku rows and Salla inline options), nested categories and WebP image sideloading.
* Historical orders (HPOS), customers, coupons, and Rank Math / Yoast SEO meta import.
* Built-in 301 redirect engine, sitemap.xml scanner, GCC store readiness checker, one-click rollback and WP-CLI commands.

== Upgrade Notice ==

= 1.0.0 =
Initial stable release of Naqla Store Migrator for Salla and Zid.
