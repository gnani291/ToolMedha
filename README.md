# ToolMedha

Free tools that run in your browser: PDF, images, exam uploads, documents, data, developer and everyday utilities. Files stay on your device.

Made by Gnaneswar Tadiparthi. See [README-TOOLMEDHA.md](README-TOOLMEDHA.md) for the Application Kit, languages, support links and launch checklist.

## Run locally

Requires Node.js 22.12 or newer and npm.

```sh
npm ci
npm run dev
```

Open the URL Vite prints. Drop or choose a file from the dashboard, or search for a tool with **Ctrl/⌘ K**. **Ctrl/⌘ O** opens the local file picker. Recent filenames, favorites and appearance settings live in browser storage.

```sh
npm run build
npm run preview
```

The build produces a static site in `dist/`. Vercel can deploy it using the included configuration. Tool and category pages are generated as static directories, so they open directly on static hosts. Set `TOOLMEDHA_ASSET_BASE` to a slash-delimited base path when deploying to a subdirectory. Set `TOOLMEDHA_SITE_URL` for an independent deployment to set its canonical URLs, sitemap and social previews. Otherwise canonical URLs use SITE_URL from `src/brand.js`. Camera, microphone, screen capture, clipboard and cryptography features may require HTTPS or localhost.

Each build generates `robots.txt`, `sitemap.xml` and `llms.txt`. The app does not load any analytics.

## How processing works

- Image and video tools use Canvas, native codecs, WebAssembly and browser media APIs. Audio tools use Web Audio. PDF tools use PDF.js, pdf-lib and qpdf WebAssembly. Web Crypto performs encryption, hashing and key generation.
- The host serves the app and its assets. Files are read in the browser and generated files are downloaded using local blob URLs. Hardware acceleration depends on the browser and device. HTTP Client is opt-in and sends requests to a URL you enter.
- Some tools use shared input and result panels. Specialized layouts, option ranges, codecs and export formats can differ from the reference. Office-to-PDF conversion preserves common content but complex layouts may be simplified. Hardware recording depends on the platform and permissions.
- English OCR loads its recognition model and worker from the app's origin. PDF-to-Word exports selectable text in an editable document. PDF-to-PowerPoint exports page images. Workbook splitting exports sheet cells and types.
- The person cutout tool runs the bundled MediaPipe selfie model in the browser. The cutout and 3D preview tools require WebGL 2.

## WebMCP

On desktop, use **Copy AI prompt** on the dashboard or a tool page, then paste the prompt into an agent such as Codex, Claude Code, OpenCode, or Antigravity. Add your task below the prompt, or paste it on its own and let the agent ask what you’d like to do. If the agent has a WebMCP-capable browser connector configured (such as `chrome-devtools-mcp` with `--categoryExperimentalWebmcp` and `--chromeArg=--enable-features=WebMCP`, or `--autoConnect` to a WebMCP-enabled Chrome with remote debugging on), it can open the site and call tools directly unless you ask for a specific browser or your existing profile. For ordinary tasks it can fall back to page controls if native WebMCP is unavailable. For native WebMCP tests it reports which capability is missing. File and device workflows depend on a browser session you can interact with.

In a browser that supports WebMCP, an agent can call `find_tools` to search all tool routes and `open_tool` to open a workspace. Each workspace then exposes its own tool, such as `json_formatter`, `unit_converter`, or `pdf_merge`. The current tool unregisters when you leave its page. Agent inputs are validated and results appear in the existing UI.

Choose local files and enter credentials in the workspace. File contents, credentials, and generated secrets stay in the workspace. WebMCP can return status, download counts, and workspace information such as 3D geometry bounds or image layer settings. The browser's normal camera, microphone, and screen permissions still apply. The HTTP Client requires a user to review and send a staged request.

For local testing, enable `chrome://flags/#enable-webmcp-testing` and relaunch Chrome. Use **DevTools → Application → WebMCP** to inspect and call tools. You can also check `await (document.modelContext ?? navigator.modelContext)?.getTools?.()` in the console. On the dashboard, expect `find_tools` and `open_tool`. An `undefined` result means the current browser session lacks the inspection API. For an HTTPS deployment that participates in the [Chrome WebMCP origin trial](https://developer.chrome.com/docs/ai/webmcp), set `TOOLMEDHA_WEBMCP_ORIGIN_TRIAL_TOKEN` to the token for that origin before running the build. Chrome's [WebMCP API update notes](https://developer.chrome.com/docs/ai/webmcp/updates) document version differences. The normal tool interface also works without WebMCP.

In Brave, check `brave://flags/#enable-webmcp-testing`. If the flag is available, enable it, relaunch Brave, and repeat the dashboard check. A successful console check establishes that Brave exposes the tools in that tab. An external agent still needs a connector that can use native WebMCP in that same browser session. [Brave's WebMCP test plan](https://github.com/brave/brave-browser/issues/55232)

## Test inputs

[QA fixtures](qa/fixtures/README.md) include generated PNG, JPEG, PDF, JSON, CSV, audio and video files with expected results. See the [browser verification record](qa/README.md) for what was exercised.

## Attribution and license

ToolMedha is built on the MIT-licensed JellyKit Community project (released as Bean Yourself). The original copyright notice and license are kept in `LICENSE` and `public/licenses/toolbox-MIT.txt`, as the MIT license requires. ToolMedha is an independent project and is not affiliated with or endorsed by JellyKit, Bean Yourself, or any other browser-toolbox site.

The upstream project says its tool list was informed by Abhinav Jha’s browser toolbox. The tool descriptions in `qa/reference-catalog.json` have been rewritten in ToolMedha's own words. Tool names are plain descriptions of what each tool does.

The Application Kit's exam presets are a convenience. ToolMedha is not affiliated with SSC, UPSC, NTA, IBPS, SBI, IIT/GATE, TGPSC, APPSC or any exam body; users should always follow the official notification.

Dependencies keep their own licenses.

The HEIC decoder uses heic-to 1.6.7 and libheif. The MP3 encoder uses the breezystack distribution of lamejs 1.2.7. The upstream repositories provide source, LGPL-3.0 license text, and build instructions. [heic-to](https://github.com/hoppergee/heic-to) · [libheif](https://github.com/strukturag/libheif/tree/v1.23.7) · [lamejs distribution](https://www.npmjs.com/package/@breezystack/lamejs/v/1.2.7)

The person cutout tool ships Google’s unmodified Apache-2.0 MediaPipe Selfie Segmenter model and the corresponding browser runtime. [Model sources and license](src/assets/person-segmentation/NOTICE.md)

The Token Counter uses gpt-tokenizer and OpenAI’s tiktoken vocabulary data. [Tokenizer and Unicode notices](public/licenses/token-counter.txt)
