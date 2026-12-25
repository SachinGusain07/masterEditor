# Master Editor

Use Node 24 and npm. Run `npm ci` (or `npm install`) and `npm run dev`, then open http://localhost:3000. Next uses Webpack because the local sandbox blocked Turbopack's child-process connections. No database, account or upload service is needed.

## Import, OCR and certificate signing

- Cloud import uses browser fetch for HTTPS links, including Dropbox shared file URLs. Hosts must permit cross-origin reads. For private accounts use the device file picker with a synced cloud folder.
- Open /pdf/extract-text for local English and Hindi OCR on printed documents. Results can be corrected before copying or exporting TXT. Save the result before switching pages.
- Finish edits and export first. From /pdf/sign open /certificate.html in a separate tab to apply a digital signature with a local PKCS#12 file. The standalone signing page has no advertising or analytics. Keep it free of injected scripts. Certificate trust is checked by the recipient's PDF reader.
- Run npm ci with lifecycle scripts enabled before building. The postinstall script bundles the signing code and copies the OCR worker, WebAssembly loaders and language files to public/runtime. Serve that directory and public/certificate.html with the app, including on Nginx deployments. The signing test uses OpenSSL on PATH or Git for Windows.

## Checks

Run `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, then `npm run e2e`. Playwright starts a production server on port 3198. Use installed Edge on Windows or install Chromium with `npx playwright install --with-deps chromium` on Linux. Run `npm start` to serve an existing build. Use `npm audit` before release. Test on physical phones and Safari before promising compatibility.

## Deployment

1. Import the project root as Next.js on Vercel, or build and serve with Node behind HTTPS. Use the package build script. Configure the chosen domain with the DNS records shown by the host, confirm TLS, redirect alternate domains to the primary host and set NEXT_PUBLIC_SITE_URL to the primary origin without a trailing slash. Only set this for production. Canonical links default to https://mastereditor.in. Set NOINDEX=1 on staging. Vercel previews default to noindex.
2. Supply a monitored CONTACT_EMAIL to generate the contact page. Review owner identity, terms, disclosures and host log retention before public launch. Use only public values in the client settings. Rebuild after changes.
3. Set GOOGLE_SITE_VERIFICATION to the Search Console verification token, deploy and verify the URL-prefix property. Inspect /robots.txt, canonical tags and /sitemap.xml, then submit the sitemap.
4. Follow the AdSense launch checklist below. Keep Analytics disabled until its separate consent integration is ready.
5. Compare Lighthouse and field performance before and after enabling services. Aim for p75 LCP ≤2.5s, INP ≤200ms and CLS ≤0.1. Verify mobile keyboard and screen reader usability, privacy, target-size downloads and a rollback deployment.

The browser engine incurs no per-file API fee. Budget for the domain, hosting, bandwidth and possible overages. The brief's ₹500–2,000/month hosting allowance is a planning estimate. Check provider commercial-use terms, build quotas and bandwidth limits against expected traffic before choosing a paid plan. Do not assume a free personal plan allows ad-supported traffic.

## Release scope

Twenty tool routes including the image and PDF studio. See ARCHITECTURE.md, TASKS.md and ROADMAP.md. The exam tools use user-entered constraints. They do not certify eligibility, set print DPI or check faces. Review results before submitting. Images are decoded before the pixel limit can be checked, so low-memory devices may still struggle. Only current browsers with createImageBitmap are supported. An animated input becomes a still frame. Large jobs may time out after 60 seconds.


## Studio release

The homepage lists all tools. /master-editor opens the shared studio and /bgremover opens the dedicated cutout editor. The left menu keeps both editors mounted until navigation. Standalone links load a fresh document. Use Add result to PDF and then Insert edited image to append an image as a page. Batch ZIP applies compression, format and adjustments while retaining each input resolution apart from rotation and target-size reductions. It excludes crop, resize and manual brush strokes. Download individual PNGs for hand-corrected edges. Portrait removal depends on WebGL, WebAssembly and a person in the photo. Color removal affects matching pixels across the whole image. Check edges at full size.

The install script copies local MediaPipe and PDF.js files into public/runtime. If lifecycle scripts are disabled run node assets.mjs before building. Serve .mjs with a JavaScript MIME type and .wasm as application/wasm. The studio uses PDF.js to detect horizontal text runs. When edited, a page is re-rendered with a cover behind the replacement. The PDF contains a page bitmap and selectable replacement text using standard Latin fonts. It does not preserve original font metrics, original selectable text on edited pages, forms, signatures or document-level features. Review the export. Do not use for secure redaction. Unmodified pages use pdf-lib page copying. There is no OCR. Keep batches small on mobile.

## Growth checks

Group Search Console queries by the landing page and review impressions, click-through rate and actual indexing. Use the optional consent-gated events to compare visits to download clicks. Check errors and mobile usability before adding more ad slots. Track realized ad revenue by page type and compare with hosting costs. Ad delivery is disabled in the default build. Review the domain, policies, third-party notices and publisher requirements before launch.



## Master Editor routes and ad placements

The canonical origin is https://mastereditor.in. The old /image/remove-background address permanently redirects to /bgremover. The editor is at /master-editor and /mastereditor redirects there. Use /sitemap.xml in Search Console and review /robots.txt after deployment. Configure DNS and the production environment before submitting. Domain registration and deployment are separate from the project.

### AdSense launch checklist

1. Deploy the default build with NEXT_PUBLIC_ADSENSE_ENABLED unset or false. Verify the google-adsense-account meta tag on the homepage and the publisher record at https://mastereditor.in/ads.txt. The previous Search Console tag is independent. Use meta tag verification in AdSense while the ad loader is off.
2. Wait for site approval. Configure and publish the applicable messages in AdSense Privacy & messaging, including a certified CMP where required. Review the privacy policy and consent withdrawal options. Auto ads rely on that configuration. The mastereditor:consent event alone does not control Google's Auto ads.
3. In AdSense, edit mastereditor.in under Ads. Enable Auto ads, in-page formats and desktop side rails. Use Google’s dismissible vignette format between page views. Start at low frequency. Preview desktop and mobile. Exclude the editor, upload, navigation and download controls from in-page insertion. Exclude informational and error pages from Auto ads and check for overlays interfering with editing. Apply to site.
4. Set NEXT_PUBLIC_ADSENSE_ENABLED=true for production and redeploy. The root layout includes the publisher script once per page. Vercel previews, NOINDEX=1 builds and dev sessions omit it. Check message behavior, blocked resources and page layout on real devices without clicking ads. Turn the flag off and redeploy to disable the loader.
5. Auto ads need no slot IDs. Keep all *_SLOT settings blank. Optional manual units use NEXT_PUBLIC_AD_SLOT under individual tools, HOME and MASTER overrides and optional GUIDES, CATEGORY and ARTICLE slots. Unlike Auto ads, manual units and optional Analytics require the separate mastereditor:consent signal after hydration. Only send it after consent for all configured optional services. Handle revocation by reloading without that signal. Disable form capture and avoid sensitive URLs. Never use the publisher ID as a slot ID.

### Before downloads

Image, PDF and ZIP exports use one file-ready dialog. Save file is available immediately. Escape or Cancel closes the dialog without downloading. By default it promotes another Master Editor tool. To display a direct sponsorship instead, set NEXT_PUBLIC_SPONSOR_NAME, NEXT_PUBLIC_SPONSOR_MESSAGE and NEXT_PUBLIC_SPONSOR_URL (HTTPS) and rebuild. The sponsor receives no file data from the application. This placement does not use AdSense. Keep the dialog excluded from Auto ads and never require a sponsor click or a countdown.
