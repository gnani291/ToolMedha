# ToolMedha (full toolbox)
Run:    npm ci && npm run dev
Build:  npm run build   (static site in dist/)
Deploy: import the folder into Vercel.

Before launch
1. Set your domain and repository in src/brand.js (SITE_URL, SOURCE_URL).
2. Keep LICENSE, public/licenses/ and public/ready/vendor/licenses/. The MIT notice is required; some codecs are LGPL.
   The About page credit to JellyKit Community must stay.
3. Done: all 546 tool descriptions in qa/reference-catalog.json are rewritten in ToolMedha's own words.
   Write any new descriptions yourself; don't copy them from other toolbox sites.
4. Done: the name ToolMedha is used everywhere. Before buying the domain, search "ToolMedha" on ipindia.gov.in
   (classes 9 and 42). Registering the trademark yourself is optional but protects the name.
5. Done: exam disclaimer (dashboard, Application Kit footer, About), privacy page, independence statement.
6. Support money (UPI/PayPal) is personal income. Include it when you file income tax. Don't call it a donation.
7. Test the tools you promote.

Build settings (environment variables, all optional)
- TOOLMEDHA_SITE_URL: canonical site address for the sitemap (otherwise SITE_URL in src/brand.js).
- TOOLMEDHA_ASSET_BASE: base path when hosting in a subfolder, e.g. /toolmedha/.

Application Kit (public/ready/)
- Exam kit: built-in upload rules for SSC, IBPS/SBI, NEET UG, JEE Main, UPSC, GATE, TGPSC and APPSC.
  The sizes live in public/ready/presets.js. Check them against each new notice and update CHECKED at the top.
- Photo & signature: pixel size, min and max KB, clean paper background, name and date stamp, drag/pinch to frame.
  Minimums count 1 KB as 1024 bytes and maximums as 1000 bytes, so files pass either way.
- Documents: combine PDFs and photos, blank-page review with undo, size limit, black and white, page numbers, A4.
  Word export keeps headings, paragraphs and tables. Scans are read in English, Telugu and Hindi.
- Works offline and can be installed as an app (sw.js, manifest.webmanifest). App code is always fetched fresh when online;
  bump VERSION in sw.js if you replace a file in public/ready/vendor/.
- Link straight to an exam: /ready/index.html?exam=neet (ids are in presets.js), or a tab: ?tab=photo / ?tab=docs.

Support, contact and languages
- Buy Me a Coffee: paste your link into COFFEE_URL in src/brand.js. The coffee buttons stay hidden until you do.
  Email, LinkedIn and your name are also set there and used on the Contact page (/contact/).
- Languages: English, Telugu and Hindi. Menus and the Application Kit are translated; tool names stay in English.
  Main app text is in src/i18n.js, the kit's text is in public/ready/i18n.js. Add a line to both to translate more.
- New tools live in src/engines/extras.js and are listed in src/community-catalog.js.
- Tests: run `npm run dev`, then in the browser console:
  const { runBrowserSmoke } = await import('/qa/browser-smoke.js'); console.table((await runBrowserSmoke()).filter(r => r.status === 'fail'))
