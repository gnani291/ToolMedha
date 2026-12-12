import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Archive, ArrowDown, ArrowDownToLine, ArrowLeft, ArrowRight, ArrowUp, BriefcaseBusiness, Calculator, ChevronRight,
  Clipboard, Clock3, Code2, Database, File, FileText, House, Image, Menu, Moon, Palette, Plus,
  Search, Settings, Shield, Star, Sun, Tv, Type, X, MessageCircle, PanelLeftClose, FolderOpen,
  CodeXml, Coffee, Copy, PackageOpen, Layers3, Mail, Languages, ChevronDown, Check, Heart, Smartphone, Globe, Sparkles,
} from 'lucide-react';
import '@fontsource-variable/inter';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/600.css';
// Telugu and Hindi fonts. Each loads only when that script appears on the page.
import '@fontsource/noto-sans-telugu/telugu-400.css';
import '@fontsource/noto-sans-telugu/telugu-700.css';
import '@fontsource/noto-sans-devanagari/devanagari-400.css';
import '@fontsource/noto-sans-devanagari/devanagari-700.css';
import './style.css';
import { allTools, browseByCategory as byCategory, byCategory as everyToolByCategory, mergedInto, categories, quickActions, suggestions, toolsBySlug, toolUrl } from './catalog.js';
import { bytes } from './engines/common.js';
import { loadEngine } from './engine-registry.js';
import { APP_NAME, APP_SLUG, APP_TAGLINE, SITE_URL, SOURCE_URL, AUTHOR_NAME, CONTACT_EMAIL, LINKEDIN_URL, COFFEE_URL, UPI_ID, UPI_NAME, PAYPAL_URL } from './brand.js';
import { LANGS, getLang, setLang, t } from './i18n.js';
import { buildAgentPrompt } from './agent-prompt.js';
import { engineRegistration, engineResult, textResult, useCatalogWebMcp, useWebMcpTool, WebMcpReview } from './webmcp.js';

const icons = { images: Image, pdf: FileText, data: Database, developer: Code2, text: Type, design: Palette, files: Archive, utilities: Calculator, business: BriefcaseBusiness, social: MessageCircle, security: Shield, media: Tv };
const labels = { '/contact/': 'Contact', '/': 'Dashboard', '/recent/': 'Recent files', '/favorites/': 'Favorites', '/privacy/': 'Privacy', '/settings/': 'Settings', '/about/': 'About this project' };
const preferred = ['pdf-studio', 'pdf-compress', 'image-compress-to-size', 'pdf-to-docx', 'image-ocr', 'pdf-sign', 'heic-converter', 'pdf-to-xlsx'];
const base = import.meta.env.BASE_URL.replace(/\/$/, '');
const normalizeRoute = path => path.replace(/\/?$/, '/');
const routePath = () => normalizeRoute(base && location.pathname.startsWith(base + '/') ? location.pathname.slice(base.length) : location.pathname === base ? '/' : location.pathname);
const storageKey = key => APP_SLUG + '-' + key;
const legacyPrefixes = ['jellykit-community-', 'jellykit-'];
function readStored(key, fallback) {
  for (const candidate of [storageKey(key), ...legacyPrefixes.map(prefix => prefix + key)]) {
    try {
      const value = JSON.parse(localStorage.getItem(candidate));
      if (value !== null) return value;
    } catch { /* Try the next saved value. */ }
  }
  return fallback;
}
function useStored(key, fallback) {
  const [value, set] = useState(() => readStored(key, fallback));
  useEffect(() => {
    try {
      localStorage.setItem(storageKey(key), JSON.stringify(value));
      for (const prefix of legacyPrefixes) localStorage.removeItem(prefix + key);
    } catch { /* Storage is optional. */ }
  }, [key, value]);
  return [value, set];
}

function CategoryIcon({ name, className = '' }) {
  const Icon = icons[name] || File;
  return <span className={'category-icon ' + className} style={{ '--accent': categories[name]?.[2] }}><Icon /></span>;
}
function Hotkey({ code }) {
  return <span className="hotkey"><kbd>{navigator.platform.includes('Mac') ? '⌘' : 'Ctrl'}</kbd><kbd>{code}</kbd></span>;
}
function CopyPromptButton({ onClick, header = false }) {
  return <button type="button" className={'btn ai-prompt-button' + (header ? ' ai-header-action' : '')} aria-label="Copy AI prompt" title="Copy AI prompt" onClick={onClick}>
    <Copy size={15}/><span>Copy AI prompt</span>
    <svg className="ai-prompt-ray" aria-hidden="true" focusable="false">
      <rect x="1" y="1" rx="4" pathLength="100" className="ray-tail" />
      <rect x="1" y="1" rx="4" pathLength="100" className="ray-core" />
      <rect x="1" y="1" rx="4" pathLength="100" className="ray-tip" />
    </svg>
  </button>;
}
function Link({ to, nav, children, ...props }) {
  return <a href={base + to} {...props} onClick={event => {
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    nav(to);
    props.onClick?.(event);
  }}>{children}</a>;
}

function App() {
  const [path, setPath] = useState(routePath);
  const [favorites, setFavorites] = useStored('favorites', []);
  const [history, setHistory] = useStored('recent', []);
  const [theme, setTheme] = useStored('theme', 'light');
  const [motion, setMotion] = useStored('motion', 'on');
  useEffect(() => { document.documentElement.dataset.motion = motion; }, [motion]);
  const [collapsed, setCollapsed] = useStored('sidebar-collapsed', false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [lang, changeLang] = useState(getLang());
  function chooseLang(code) { setLang(code); changeLang(code); }
  const parts0 = path.split('/');
  const routeCategory = parts0[1] === 'tools' ? toolsBySlug[parts0[2]]?.category : (categories[parts0[1]] ? parts0[1] : '');
  // The sidebar list that is expanded. It follows the page you open, and the arrow (or a second click) closes it.
  const [openCategory, setOpenCategory] = useState(routeCategory || null);
  useEffect(() => { setOpenCategory(routeCategory || null); }, [routeCategory]);
  // Close menus with Escape.
  useEffect(() => {
    const onKey = event => { if (event.key === 'Escape') { setOpenCategory(null); setMobileMenu(false); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  const [search, setSearch] = useState(false);
  const [pending, setPending] = useState([]);
  const [input, setInput] = useState([]);
  const [message, setMessage] = useState('');
  const [promptText, setPromptText] = useState('');
  const [loaded, setLoaded] = useState(null);
  const [dragging, setDragging] = useState(false);
  const dropDepth = useRef(0);
  const picker = useRef(null);
  const scroll = useRef(null);
  const parts = path.split('/');
  const tool = parts[1] === 'tools' ? toolsBySlug[parts[2]] : null;
  const category = tool?.category || (categories[parts[1]] ? parts[1] : '');
  const displayName = tool?.name || (category ? t('{name} tools', { name: t(categories[category][0]) }) : t(labels[path] || 'Page not found'));
  const engine = tool && loaded?.slug === tool.slug ? loaded.engine : null;
  const engineError = tool && loaded?.slug === tool.slug ? loaded.error : '';
  useEffect(() => {
    if (!tool) return;
    let active = true;
    loadEngine(tool).then(engine => {
      if (active) setLoaded({ slug: tool.slug, engine, error: engine ? '' : 'This tool could not be found in the build.' });
    }).catch(() => {
      if (active) setLoaded({ slug: tool.slug, error: 'Could not load this tool. Refresh the page to try again.' });
    });
    return () => { active = false; };
  }, [tool]);

  useCatalogWebMcp(base, path, nav);

  function nav(to, files = []) {
    const next = normalizeRoute(to);
    if (path !== next) window.history.pushState(null, '', base + next);
    setPath(next);
    setInput(files);
    setPending([]);
    setSearch(false);
    setMobileMenu(false);
    scroll.current?.scrollTo(0, 0);
  }
  useEffect(() => {
    const onPop = () => { setPath(routePath()); setInput([]); setSearch(false); setPending([]); };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);
  useEffect(() => {
    document.title = path === '/' ? APP_NAME + ' · Browser-local tools' : displayName + ' · ' + APP_NAME;
  }, [path, displayName]);
  useEffect(() => {
    const system = matchMedia('(prefers-color-scheme: light)');
    const update = () => { document.documentElement.dataset.theme = theme === 'system' ? (system.matches ? 'light' : 'dark') : theme; };
    update();
    system.addEventListener('change', update);
    return () => system.removeEventListener('change', update);
  }, [theme]);
  useEffect(() => {
    if (!message) return;
    const id = setTimeout(() => setMessage(''), 3500);
    return () => clearTimeout(id);
  }, [message]);

  function remember(files) {
    const items = files.map(file => ({ name: file.name, size: file.size, type: file.type, lastOpened: Date.now() }));
    setHistory(current => [...items, ...current.filter(x => !items.some(y => x.name === y.name && x.size === y.size))].slice(0, 25));
  }
  function receive(files, keepTool = false) {
    const items = Array.from(files ?? []);
    if (!items.length) return;
    remember(items);
    if (keepTool && engine && (engine.fields?.some(field => field.type === 'file' || field.type === 'textarea') || engine.Component)) setInput(items);
    else setPending(items);
  }
  async function paste() {
    try {
      if (navigator.clipboard.read) {
        const items = await navigator.clipboard.read();
        const files = [];
        for (const [index, item] of items.entries()) {
          const type = item.types.find(value => value.startsWith('image/')) || item.types.find(value => value === 'text/plain');
          if (type) {
            const blob = await item.getType(type);
            const ext = type.startsWith('image/') ? type.slice(6) : (/^\s*[\[{]/.test(await blob.text()) ? 'json' : 'txt');
            files.push(new File([blob], `clipboard-${index + 1}.${ext}`, { type }));
          }
        }
        if (files.length) { receive(files, true); return; }
      }
      const value = await navigator.clipboard.readText();
      if (value) receive([pastedFile(value)], true);
      else setMessage('Clipboard is empty.');
    } catch { setMessage('Use the paste shortcut or drop the file here.'); }
  }
  async function copyAgentPrompt() {
    const siteUrl = new URL(base + '/', location.origin).href;
    const pageUrl = new URL(base + path, location.origin).href;
    const prompt = buildAgentPrompt({ siteUrl, pageUrl, tool });
    try {
      await navigator.clipboard.writeText(prompt);
      setMessage('Prompt copied. Paste it into your AI agent.');
    } catch {
      setPromptText(prompt);
    }
  }

  function pastedFile(value) {
    const isJson = /^\s*[\[{]/.test(value);
    return new File([value], isJson ? 'clipboard.json' : 'clipboard.txt', { type: isJson ? 'application/json' : 'text/plain' });
  }
  useEffect(() => {
    function shortcuts(event) {
      if (event.key === 'Escape') { setSearch(false); setPending([]); setMobileMenu(false); setPromptText(''); }
      if (!event.metaKey && !event.ctrlKey) return;
      if (event.key.toLowerCase() === 'k') { event.preventDefault(); setSearch(open => !open); }
      if (event.key.toLowerCase() === 'o') { event.preventDefault(); picker.current?.click(); }
    }
    function onPaste(event) {
      if (event.target.closest?.('textarea,input,[contenteditable="true"]')) return;
      const files = event.clipboardData?.files;
      const value = event.clipboardData?.getData('text/plain');
      if (files?.length) receive(files, true);
      else if (value) receive([pastedFile(value)], true);
    }
    window.addEventListener('keydown', shortcuts);
    window.addEventListener('paste', onPaste);
    return () => { window.removeEventListener('keydown', shortcuts); window.removeEventListener('paste', onPaste); };
  });
  const isFavorite = slug => favorites.includes(slug);
  const toggle = slug => setFavorites(current => current.includes(slug) ? current.filter(item => item !== slug) : [...current, slug]);
  const cardProps = { nav, isFavorite, toggle };
  const enabled = allTools.length;

  return <div className={'app' + (collapsed ? ' collapsed' : '')}
    onDragEnter={event => { if (!Array.from(event.dataTransfer.types).includes('Files')) return; event.preventDefault(); dropDepth.current++; setDragging(true); }}
    onDragOver={event => { if (event.dataTransfer.types.includes('Files')) event.preventDefault(); }}
    onDragLeave={() => { if (dropDepth.current > 0) dropDepth.current--; if (!dropDepth.current) setDragging(false); }}
    onDrop={event => { event.preventDefault(); dropDepth.current = 0; setDragging(false); receive(event.dataTransfer.files, true); }}>
    <a className="skip" href="#main">Skip to content</a>
    <input ref={picker} type="file" multiple hidden onChange={event => { receive(event.target.files, true); event.target.value = ''; }} />
    <aside className={'sidebar' + (mobileMenu ? ' mobile-open' : '')} aria-label="Sidebar">
      <div className="sidebar-brand">
        <Link nav={nav} to="/" className="brand" aria-label={APP_NAME}><img src={base + '/mark.svg'} alt="" width="32" height="32"/><span>{APP_NAME}</span></Link>
        <button className="icon bare collapse" aria-label="Toggle sidebar" onClick={() => setCollapsed(!collapsed)}><PanelLeftClose size={17} /></button>
        <button className="icon bare mobile-close" aria-label="Close menu" onClick={() => setMobileMenu(false)}><X size={20} /></button>
      </div>
      <div className="sidebar-body">
        <button className="btn side-search" aria-label="Search everything" title="Search everything" onClick={() => setSearch(true)}><Search size={16}/><span>{t('Search everything')}</span><Hotkey code="K"/></button>
        <nav className="primary-nav">
          {[['/', House, 'Home'], ['/recent/', Clock3, 'Recent'], ['/favorites/', Star, 'Favorites']].map(([to, Icon, name]) =>
            <Link key={to} to={to} nav={nav} title={name} className={'nav-link' + (path === to ? ' current' : '')} aria-current={path === to ? 'page' : undefined}><Icon size={17}/><span>{t(name)}</span></Link>)}
        </nav>
        <p className="eyebrow side-label">{t('Tools')}</p>
        <nav className="category-nav">
          {Object.entries(categories).map(([id, [name, , color]]) =>
            <div key={id} style={{ '--accent': color }}>
              <div className={'nav-cat' + (openCategory === id ? ' open' : '')}>
                <Link to={'/' + id + '/'} nav={nav} title={name} className={'nav-link' + (category === id ? ' category-current' : '')}
                  onClick={() => setOpenCategory(openCategory === id && category === id ? null : id)}><CategoryIcon name={id} /><span>{t(name)}</span><small>{byCategory[id].length}</small></Link>
                <button type="button" className="nav-toggle" aria-expanded={openCategory === id} aria-controls={'nav-sub-' + id} aria-label={(openCategory === id ? 'Hide ' : 'Show ') + name + ' tools'}
                  onClick={() => setOpenCategory(openCategory === id ? null : id)}><ChevronRight size={14} className="chevron"/></button>
              </div>
              {openCategory === id && !collapsed && <div className="nav-sub" id={'nav-sub-' + id}>{byCategory[id].slice(0, 6).map(item =>
                <Link key={item.slug} nav={nav} to={toolUrl(item.slug)} className={tool?.slug === item.slug ? 'current' : ''}>{item.name}</Link>)}
                <Link nav={nav} to={'/' + id + '/'}>{t('Browse all')} {byCategory[id].length} →</Link></div>}
            </div>)}
        </nav>
      </div>
      <nav className="sidebar-footer">
        {(UPI_ID || COFFEE_URL || PAYPAL_URL) && <Link nav={nav} to="/contact/" title={t('Support me')} className="nav-link support-link"><Heart size={17}/><span>{t('Support me')}</span></Link>}
        {[['/contact/', Mail, 'Contact'], ['/about/', CodeXml, 'Open source'], ['/privacy/', Shield, 'Privacy'], ['/settings/', Settings, 'Settings']].map(([to, Icon, name]) =>
          <Link nav={nav} to={to} title={t(name)} key={to} className={'nav-link' + (path === to ? ' current' : '')}><Icon size={17}/><span>{t(name)}</span></Link>)}
      </nav>
    </aside>
    <div className="content">
      <Ambient/>
      <header className="bar">
        <button className="icon bare mobile-close" aria-label="Open menu" onClick={() => setMobileMenu(!mobileMenu)}><Menu size={21}/></button>
        {tool ? <>
          <CategoryIcon name={category} className="header-category"/>
          <div className="bar-title"><Link nav={nav} to={'/' + category + '/'} className="eyebrow">{t(categories[category][0])}</Link><strong>{tool.name}</strong></div>
          <button className={'icon bare favorite' + (isFavorite(tool.slug) ? ' saved' : '')} aria-pressed={isFavorite(tool.slug)} aria-label={isFavorite(tool.slug) ? 'Remove favorite' : 'Add favorite'} onClick={() => toggle(tool.slug)}><Star size={18}/></button>
        </> : <>
          <span className="eyebrow">{displayName}</span>
          {path === '/' && <div className="top-shortcuts">
            <button onClick={() => setSearch(true)}><Hotkey code="K"/> {t('search')}</button>
            <button onClick={() => picker.current?.click()}><Hotkey code="O"/> {t('open a file')}</button>
            <button onClick={paste}><Hotkey code="V"/> {t('paste')}</button>
          </div>}
        </>}
        <div className="bar-actions">
          {tool && <CopyPromptButton header onClick={copyAgentPrompt}/>}
          {(UPI_ID || COFFEE_URL || PAYPAL_URL) && <Link nav={nav} to="/contact/" className="support-btn small"><Heart size={14}/><span>{t('Support me')}</span></Link>}
          <LanguageMenu lang={lang} choose={chooseLang}/>
          <span className="local badge"><i /> {t('Local')}</span>
          <button className="icon boxed" aria-label="Toggle light or dark theme" onClick={() => setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark')}>{document.documentElement.dataset.theme === 'light' ? <Moon size={16}/> : <Sun size={16}/>}</button>
          <Link nav={nav} to="/settings/" className="icon boxed settings-icon" aria-label="Settings"><Settings size={16}/></Link>
        </div>
      </header>
      <main id="main" ref={scroll} tabIndex={-1}>
        <div className="page" key={path}>
        {path === '/' ? <Dashboard {...cardProps} enabled={enabled} history={history} favorites={favorites} picker={picker} paste={paste} copyAgentPrompt={copyAgentPrompt}/>
          : tool ? <ToolPage key={tool.slug} tool={tool} engine={engine} error={engineError} incoming={input} remember={remember} notify={setMessage} {...cardProps}/>
          : category ? <CategoryPage key={category} name={category} {...cardProps}/>
          : path === '/favorites/' ? <div className="shell"><h1>Favorites</h1>{favorites.length ? <div className="tool-grid">{favorites.map(slug => toolsBySlug[slug] && <ToolCard key={slug} item={toolsBySlug[slug]} {...cardProps}/>)}</div> : <Empty icon={Star} title="Pin your favorite tools" copy="Use a tool’s star button to save it here."/>}</div>
          : path === '/recent/' ? <div className="shell"><div className="section-title"><h1>Recent files</h1>{history.length > 0 && <button className="btn" onClick={() => setHistory([])}>Clear history</button>}</div><Recents history={history} /></div>
          : path === '/settings/' ? <div className="shell narrow"><h1>Settings</h1><section className="panel stack"><label className="field"><span>{t('Appearance')}</span><select value={theme} onChange={event => setTheme(event.target.value)}><option value="dark">{t('Dark')}</option><option value="light">{t('Light')}</option><option value="system">{t('System')}</option></select></label><label className="field"><span>{t('Language')}</span><select value={lang} onChange={event => chooseLang(event.target.value)}>{LANGS.map(l => <option key={l.code} value={l.code}>{l.label}</option>)}</select></label><label className="field"><span>{t('Animations')}</span><select value={motion} onChange={event => setMotion(event.target.value)}><option value="on">{t('On')}</option><option value="off">{t('Off (calmer, saves battery)')}</option></select></label><div><h2>Browser data</h2><p>Clear locally saved favorites and recent filenames.</p><button className="btn" onClick={() => { setFavorites([]); setHistory([]); setMessage('Local data cleared.'); }}>Clear local data</button></div></section></div>
          : path === '/privacy/' ? <div className="shell narrow prose"><h1>Privacy</h1><p>Tools process the files and text you provide inside your browser. The static host delivers the website and its code. File tools never upload your inputs or outputs. The HTTP Client contacts the destination you enter only when you enable and send a request.</p><p>This site does not run analytics, ads or trackers, and there are no accounts.</p><p>The Application Kit saves your exam choice and checklist ticks in this browser, and keeps a copy of the app for offline use. It never uploads your photos or documents.</p><p>Support payments open your own UPI app or PayPal. {APP_NAME} never sees your bank, card or UPI PIN details, and this site keeps no record of payments.</p><p>Questions about privacy: <a href={'mailto:' + CONTACT_EMAIL}>{CONTACT_EMAIL}</a>.</p><p>When you use a browser agent, WebMCP shares tool responses with that agent. File contents, credentials and generated secrets stay in the workspace.</p><p>Favorites, display settings and recent file metadata are saved in this browser. You can clear them from <Link nav={nav} to="/settings/">Settings</Link>. Recent files record names and sizes. Reopening a file requires choosing it again.</p></div>
          : path === '/contact/' ? <ContactPage/>
          : path === '/about/' ? <div className="shell narrow prose"><h1>{APP_NAME}</h1><p>A toolbox with {enabled} browser-local tools.</p><p>Built on the MIT-licensed JellyKit Community project. <a href={base + '/licenses/toolbox-MIT.txt'}>License and copyright notice</a>.</p><p>{APP_NAME} is an independent project by {AUTHOR_NAME}. It is not affiliated with or endorsed by JellyKit, Bean Yourself or any other toolbox site.</p><p>The exam presets are a convenience. {APP_NAME} is not connected with SSC, UPSC, NTA, IBPS, SBI, GATE, TGPSC, APPSC or any other exam body or government agency. Always follow the official notification.</p><p><a href={SOURCE_URL} rel="noreferrer">Source and issue tracker</a></p>{import.meta.env.PROD && <p><a href={base + '/llms.txt'}>Guide for AI agents</a></p>}</div>
          : <div className="shell"><h1>Page not found</h1><Link className="btn" nav={nav} to="/"><ArrowLeft size={16}/> Return home</Link></div>}
      </div>
      </main>
    </div>
    {dragging && <div className="drag-shade"><PackageOpen size={52}/> Drop files to open</div>}
    {search && <SearchDialog close={() => setSearch(false)} nav={nav}/>}
    {promptText && <Dialog close={() => setPromptText('')} title="Copy AI prompt">
      <p className="muted">Copy this text and paste it into your AI agent.</p>
      <textarea className="agent-prompt-text" aria-label="AI prompt" data-autofocus readOnly rows={8} value={promptText} onFocus={event => event.currentTarget.select()}/>
    </Dialog>}
    {pending.length > 0 && <Dialog close={() => setPending([])} title={pending.length === 1 ? pending[0].name : pending.length + ' files'}>
      <p className="muted">Choose what to do with {pending.length === 1 ? `this ${bytes(pending[0].size)} file` : 'these files'}.</p>
      <div className="option-list">{suggestions(pending[0]).filter(slug => toolsBySlug[slug]).concat('file-inspector').filter((slug, index, list) => list.indexOf(slug) === index && toolsBySlug[slug]).map(slug => (
        <button key={slug} onClick={() => nav(toolUrl(slug), pending)}><CategoryIcon name={toolsBySlug[slug].category}/><span>{toolsBySlug[slug].name}<small>{toolsBySlug[slug].description}</small></span><ArrowRight size={16}/></button>
      ))}</div>
    </Dialog>}
    {message && <div className="toast" role="status">{message}</div>}
  </div>;
}

// Background: soft colour glows plus a slowly turning 3D galaxy (public/galaxy.js, shared with
// the Application Kit). The galaxy loads after the page is ready so it never delays the tools.
function Ambient() {
  const canvas = useRef(null);
  useEffect(() => {
    let stop = () => {}, cancelled = false;
    const load = () => import('../public/galaxy.js')
      .then(module => { if (!cancelled && canvas.current) stop = module.startGalaxy(canvas.current); })
      .catch(() => { /* the background is decoration; ignore failures */ });
    const idle = window.requestIdleCallback ? requestIdleCallback(load, { timeout: 1500 }) : setTimeout(load, 300);
    return () => { cancelled = true; (window.cancelIdleCallback || clearTimeout)(idle); stop(); };
  }, []);
  return <div className="ambient" aria-hidden="true"><i/><i/><i/><i/><canvas ref={canvas}/></div>;
}

// Language picker: a small menu that closes when you pick, click outside, press Escape or tab away.
function LanguageMenu({ lang, choose }) {
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  useEffect(() => {
    if (!open) return;
    const outside = event => { if (!box.current?.contains(event.target)) setOpen(false); };
    const key = event => { if (event.key === 'Escape') { setOpen(false); box.current?.querySelector('button')?.focus(); } };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    document.addEventListener('keydown', key);
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('focusin', outside); document.removeEventListener('keydown', key); };
  }, [open]);
  const active = LANGS.find(l => l.code === lang) || LANGS[0];
  return <div className="lang-menu" ref={box}>
    <button type="button" className="lang-button" aria-haspopup="listbox" aria-expanded={open} aria-label={t('Language') + ': ' + active.label} onClick={() => setOpen(!open)}>
      <Languages size={15}/><span>{active.label}</span><ChevronDown size={14} className={open ? 'flip' : ''}/>
    </button>
    {open && <ul className="lang-list" role="listbox" aria-label={t('Language')}>
      {LANGS.map(l => <li key={l.code}><button type="button" role="option" aria-selected={l.code === lang} lang={l.code}
        onClick={() => { choose(l.code); setOpen(false); }}>{l.label}{l.code === lang && <Check size={14}/>}</button></li>)}
    </ul>}
  </div>;
}

// "Find this helpful?" box: UPI QR code, amount buttons, open-UPI-app button and copy UPI ID.
function upiLink(amount) {
  const params = new URLSearchParams({ pa: UPI_ID, pn: UPI_NAME, cu: 'INR', tn: 'Support ' + APP_NAME });
  if (amount) params.set('am', String(amount));
  return 'upi://pay?' + params.toString().replace(/\+/g, '%20');
}
// The payment part: amounts, UPI QR, open-UPI-app, copy UPI ID, and PayPal / coffee for other countries.
function SupportPanel() {
  const [amount, setAmount] = useState(50);
  const [qr, setQr] = useState('');
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!UPI_ID) return;
    let live = true;
    import('qrcode').then(({ default: QR }) => QR.toDataURL(upiLink(amount), { margin: 1, width: 220, errorCorrectionLevel: 'M' }))
      .then(url => { if (live) setQr(url); }).catch(() => {});
    return () => { live = false; };
  }, [amount]);
  async function copyId() {
    try { await navigator.clipboard.writeText(UPI_ID); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* clipboard blocked */ }
  }
  return <div className="support-panel">
    {UPI_ID && <div className="upi">
      <div className="upi-amounts" role="group" aria-label={t('Amount')}>
        {[20, 50, 100, 200, 500].map(value => <button type="button" key={value} aria-pressed={amount === value} onClick={() => setAmount(value)}>₹{value}</button>)}
        <button type="button" aria-pressed={amount === 0} onClick={() => setAmount(0)}>{t('Any amount')}</button>
      </div>
      <div className="upi-body">
        {qr ? <img className="upi-qr" src={qr} width="180" height="180" alt={t('UPI QR code to pay {name}', { name: UPI_NAME })}/> : <div className="upi-qr"/>}
        <div className="upi-side">
          <p className="upi-hint">{t('Scan with any UPI app: PhonePe, Google Pay, Paytm or your bank app.')}</p>
          <a className="support-btn" href={upiLink(amount)}><Smartphone size={15}/> {t('Open UPI app')}{amount ? ' · ₹' + amount : ''}</a>
          <button type="button" className="btn upi-copy" onClick={copyId}><Copy size={14}/> {copied ? t('Copied') : UPI_ID}</button>
          <small className="muted">{t('Paying to')} {UPI_NAME}. {t('If your app shows an error, scan the QR or copy the UPI ID.')}</small>
        </div>
      </div>
    </div>}
    {(PAYPAL_URL || COFFEE_URL) && <div className="abroad">
      <strong>{t('Outside India?')}</strong>
      <span className="muted">{t('Pay by card or PayPal from any country.')}</span>
      <div className="abroad-buttons">
        {PAYPAL_URL && <a className="paypal-btn" href={PAYPAL_URL} target="_blank" rel="noreferrer"><Globe size={15}/><span>{t('Pay with PayPal')}</span></a>}
        {COFFEE_URL && <a className="coffee-btn" href={COFFEE_URL} target="_blank" rel="noreferrer"><Coffee size={15}/><span>{t('Buy me a coffee')}</span></a>}
      </div>
    </div>}
  </div>;
}
const hasSupportWays = () => Boolean(UPI_ID || COFFEE_URL || PAYPAL_URL);

function SupportBox({ nav, expanded = false }) {
  const [open, setOpen] = useState(expanded);
  return <section className="support-card" id="support" aria-labelledby="support-title">
    <h2 id="support-title">{t('Find this helpful?')}</h2>
    <p>{t('Every rupee helps me build bigger and better, and keep it free for everyone.')}</p>
    <div className="support-actions">
      {hasSupportWays() && !open && <button type="button" className="support-btn" onClick={() => setOpen(true)} aria-expanded={open}><Heart size={15}/> {t('Support me')}</button>}
      {!hasSupportWays() && <Link className="btn" nav={nav} to="/contact/"><Mail size={15}/> {t('Contact')}</Link>}
    </div>
    {open && hasSupportWays() && <SupportPanel/>}
  </section>;
}

// The maker's card at the top of the home page. A soft animated background follows the pointer,
// and the card tilts slightly. Both stop for people who ask for reduced motion.
function CreatorCard({ nav }) {
  const [open, setOpen] = useState(false);
  const card = useRef(null);
  const still = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function move(event) {
    if (still || !card.current || event.pointerType === 'touch') return;
    const box = card.current.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width, y = (event.clientY - box.top) / box.height;
    card.current.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
    card.current.style.setProperty('--my', (y * 100).toFixed(1) + '%');
    card.current.style.setProperty('--rx', ((0.5 - y) * 4).toFixed(2) + 'deg');
    card.current.style.setProperty('--ry', ((x - 0.5) * 6).toFixed(2) + 'deg');
  }
  function leave() {
    card.current?.style.setProperty('--rx', '0deg');
    card.current?.style.setProperty('--ry', '0deg');
  }
  const initials = AUTHOR_NAME.split(/\s+/).map(part => part[0]).join('').slice(0, 2).toUpperCase();
  return <section ref={card} className={'creator-card' + (open ? ' open' : '')} onPointerMove={move} onPointerLeave={leave} aria-labelledby="creator-title">
    <div className="creator-bg" aria-hidden="true"><i/><i/><i/><b/></div>
    <div className="creator-main">
      <div className="creator-avatar" aria-hidden="true"><span>{initials}</span></div>
      <div className="creator-copy">
        <span className="creator-badge"><Sparkles size={13}/> {t('Free · No ads · No sign-up')}</span>
        <h2 id="creator-title">{t('Find this helpful?')}</h2>
        <p>{t('Every rupee helps me build bigger and better, and keep it free for everyone.')}</p>
        <p className="creator-by">— {AUTHOR_NAME}, {t('maker of {app}', { app: APP_NAME })} · <a href={LINKEDIN_URL} target="_blank" rel="noreferrer">LinkedIn</a></p>
      </div>
      <div className="creator-actions">
        {hasSupportWays()
          ? <button type="button" className="support-btn big" aria-expanded={open} aria-controls="creator-pay" onClick={() => setOpen(!open)}><Heart size={17} className="beat"/> {open ? t('Hide') : t('Support me')}</button>
          : <Link className="btn" nav={nav} to="/contact/"><Mail size={15}/> {t('Contact')}</Link>}
        {hasSupportWays() && <small>{[UPI_ID && 'UPI', PAYPAL_URL && 'PayPal', COFFEE_URL && 'Card'].filter(Boolean).join(' · ')}</small>}
      </div>
    </div>
    {open && <div id="creator-pay" className="creator-pay"><SupportPanel/></div>}
  </section>;
}

function ContactPage() {
  return <div className="shell narrow contact-page">
    <h1>{t('Contact')}</h1>
    <SupportBox expanded/>
    <p className="intro">{t('Questions, ideas, or a tool you need? Write to me.')}</p>
    <div className="contact-grid">
      <a className="contact-card" href={'mailto:' + CONTACT_EMAIL + '?subject=' + encodeURIComponent(APP_NAME)}>
        <Mail size={22}/><strong>{t('Email')}</strong><span>{CONTACT_EMAIL}</span><b>{t('Send an email')} →</b>
      </a>
      <a className="contact-card" href={LINKEDIN_URL} target="_blank" rel="noreferrer">
        <BriefcaseBusiness size={22}/><strong>{t('LinkedIn')}</strong><span>{AUTHOR_NAME}</span><b>{t('Message me on LinkedIn')} →</b>
      </a>

    </div>
    <section className="panel stack">
      <h2>{t('Found a wrong exam size?')}</h2>
      <p>{t('Send the exam name and a link to the official notice, and I will update it.')}</p>
      <p className="muted">{t('Please don\'t email documents or photos. ToolMedha never needs them, because everything runs on your device.')}</p>
    </section>
    <p className="muted">{t('Made by')} {AUTHOR_NAME}</p>
  </div>;
}

function Dashboard({ nav, enabled, history, favorites, picker, paste, copyAgentPrompt, ...cards }) {
  const props = { nav, ...cards };
  return <div className="shell dashboard">
    <div className="hero-grid">
      <section>
        <h1 className="task-title">{t('What do you need to get done?')}</h1>
        <p className="intro">{t('Pick a task, or drop a file anywhere. Your files stay on this device.')}</p>
        <CreatorCard nav={nav}/>
        <section className="apply-card" aria-labelledby="kit-title">
          <div className="apply-copy">
            <span className="apply-badge">{t('Application Kit')}</span>
            <h2 id="kit-title">{t('Get your exam uploads ready')}</h2>
            <p>{t('Pick your exam and get every file it asks for: photo, signature, thumb impression and documents, each at the right pixel size and KB limit.')}</p>
          </div>
          <div className="exam-chips">
            {[['ssc','SSC'],['ibps','IBPS / SBI'],['neet','NEET UG'],['jee','JEE Main'],['upsc','UPSC'],['gate','GATE'],['tgpsc','TGPSC'],['appsc','APPSC']].map(([id, label]) =>
              <a key={id} href={base + '/ready/index.html?exam=' + id}>{label}</a>)}
          </div>
          <div className="apply-actions">
            <a className="apply-go" href={base + '/ready/index.html?tab=photo'}>{t('Resize photo or signature')}</a>
            <a className="apply-go" href={base + '/ready/index.html?tab=docs'}>{t('Make a PDF fit a size limit')}</a>
          </div>
          <p className="apply-note">{t('Not affiliated with any exam body or government agency. Always follow the official notification.')}</p>
        </section>
        <div className="task-grid">
          {[['pdf-merge', 'Join PDFs'], ['pdf-compress', 'Shrink a PDF'], ['image-compress-to-size', 'Image under a KB limit'], ['pdf-to-docx', 'PDF to Word'], ['pdf-ocr-to-text', 'Read a scanned PDF'], ['images-to-pdf', 'Photos to PDF'], ['pdf-delete-blank', 'Remove blank pages'], ['resume-builder', 'Resume builder'], ['passport-photo-sheet', 'Passport photo sheet'], ['cgpa-to-percentage', 'CGPA to percentage'], ['exam-age-eligibility', 'Age eligibility'], ['pdf-unlock', 'Unlock a PDF']].filter(([slug]) => toolsBySlug[slug]).map(([slug, label]) =>
            <Link key={slug} nav={nav} to={toolUrl(slug)}>{t(label)}</Link>)}
        </div>
        <div className="hero-ai-action">
          <CopyPromptButton onClick={copyAgentPrompt}/>
          <span>Paste into Codex, Claude Code, OpenCode, or Antigravity.</span>
        </div>
        <section className="drop-card" aria-labelledby="drop-title">
          <div className="drop-plus"><Plus size={36} strokeWidth={3}/></div>
          <h2 id="drop-title">{t('Drop a file')}</h2><p>{t('Pick a tool after you open it.')}</p>
          <div className="drop-actions"><button className="btn primary" onClick={() => picker.current?.click()}>{t('Choose file')}</button><button className="btn pale" onClick={paste}><Clipboard size={16}/> {t('Paste')} <Hotkey code="V"/></button></div>
          <p className="eyebrow drop-caption"><i/> {t('Processing stays on this device')}</p>
        </section>
        <div className="stats">
          <div><small>{t('Tools')}</small><strong>{Object.values(byCategory).reduce((n, list) => n + list.length, 0)}</strong></div>
          <div><small>{t('Categories')}</small><strong>{Object.keys(categories).length}</strong></div>
          <div><small>{t('Uploads')}</small><strong>0</strong></div>
        </div>
      </section>
      <div>
        <section className="featured">
          <h2>{t('Featured tools')}</h2>
          <div className="featured-grid">{preferred.map(slug => toolsBySlug[slug] && <ToolCard key={slug} item={toolsBySlug[slug]} compact {...props}/>)}</div>
        </section>
      </div>
    </div>
    <section className="home-section">
      <h2>{t('Quick actions')}</h2><div className="quick-grid">{quickActions.map(slug => <Link key={slug} nav={nav} to={toolUrl(slug)} className="btn"><CategoryIcon name={toolsBySlug[slug]?.category}/>{toolsBySlug[slug]?.name}</Link>)}</div>
    </section>
    <div className="split-section">
      <section className="home-section"><div className="section-title"><h2>{t('Recent files')}</h2><Link nav={nav} to="/recent/" className="eyebrow">{t('All →')}</Link></div><Recents history={history.slice(0, 3)}/></section>
      <section className="home-section"><h2>{t('Your tools')}</h2>{favorites.length ? <div className="quick-grid">{favorites.slice(0, 6).map(slug => <Link className="btn" nav={nav} to={toolUrl(slug)} key={slug}>{toolsBySlug[slug]?.name}</Link>)}</div> : <Empty icon={Star} title={t('Pin your favorites')} copy={t('Tap the star on any tool to keep it here.')}/>}</section>
    </div>
    <section className="home-section">
      <h2>{t('Browse categories')}</h2>
      <div className="category-grid">{Object.entries(categories).map(([id, [name,,color]]) => <Link key={id} to={'/' + id + '/'} nav={nav} className="category-tile" style={{ '--accent':color }}><CategoryIcon name={id}/><strong>{t(name)}</strong><ArrowRight size={16}/></Link>)}</div>
    </section>
    {Object.entries(categories).map(([id, [name, desc, color]]) => <section key={id} className="home-section category-section" style={{'--accent':color}}>
      <div className="section-title"><div><h2>{t('{name} tools', { name: t(name) })}</h2><p className="muted">{t(desc)}</p></div><Link to={'/' + id + '/'} nav={nav} className="btn">{t('Browse {name}', { name: t(name) })} <ArrowRight size={15}/></Link></div>
      <div className="tool-grid">{byCategory[id].slice(0, 6).map(item => <ToolCard key={item.slug} item={item} {...props}/>)}</div>
    </section>)}
    <footer><Link nav={nav} to="/contact/">{t('Contact')}</Link><Link nav={nav} to="/privacy/">{t('Privacy')}</Link><Link nav={nav} to="/about/">{t('About {app}', { app: APP_NAME })}</Link>{(UPI_ID || COFFEE_URL || PAYPAL_URL) && <Link nav={nav} to="/contact/">{t('Support me')}</Link>}<span>{t('Works locally in your browser.')}</span></footer>
  </div>;
}

function Recents({ history }) {
  if (!history.length) return <Empty icon={Clock3} title="Nothing here yet" copy="Filenames appear here when you open local files." />;
  return <ul className="recents">{history.map(item => <li key={item.name + item.size}><File size={18}/><span>{item.name}</span><small>{bytes(item.size)}</small></li>)}</ul>;
}
function Empty({ icon: Icon, title, copy }) {
  return <div className="empty"><Icon size={24}/><strong>{title}</strong><p>{copy}</p></div>;
}
function ToolCard({ item, nav, isFavorite, toggle, compact }) {
  return <article className={'tool-card' + (compact ? ' compact' : '')}>
    <Link nav={nav} to={toolUrl(item.slug)} className="tool-link">
      <CategoryIcon name={item.category}/><div><h3>{item.name}</h3><p>{item.description}</p></div><ArrowRight size={16} className="card-arrow"/>
    </Link>
    {!compact && <button className={'favorite icon bare' + (isFavorite(item.slug) ? ' saved' : '')} aria-label={(isFavorite(item.slug) ? 'Remove favorite ' : 'Add favorite ') + item.name} aria-pressed={isFavorite(item.slug)} onClick={() => toggle(item.slug)}><Star size={16}/></button>}
  </article>;
}
function CategoryPage({ name, ...props }) {
  const [query, setQuery] = useState('');
  const [label, desc, color] = categories[name];
  const items = (query.trim() ? everyToolByCategory : byCategory)[name].filter(item => matches(item, query));
  return <div className="shell category-page" style={{ '--accent': color }}>
    <div className="category-hero"><CategoryIcon name={name}/><h1>{t('{name} tools', { name: t(label) })}</h1><p>{t(desc)}</p></div>
    <div className="filters"><label className="search-field"><Search size={18}/><input aria-label={t('Search {label} tools', { label: t(label) })} placeholder={t('Search {label} tools', { label: t(label) })} type="search" value={query} onChange={e => setQuery(e.target.value)}/></label>
      <span className="eyebrow">{t('{n} tools', { n: items.length })}</span></div>
    <div className="tool-grid">{items.map(item => <ToolCard key={item.slug} item={item} {...props}/>)}</div>
    {!items.length && <Empty icon={Search} title={t('No matching tools')} copy={t('Try a different search term.')}/>}
  </div>;
}
function matches(item, query) {
  const hay = (item.name + ' ' + item.description + ' ' + item.slug + ' ' + (categories[item.category]?.[0] || '')).toLowerCase();
  return query.toLowerCase().trim().split(/\s+/).every(word => hay.includes(word));
}

function Dialog({ title, children, close }) {
  const box = useRef(null);
  const before = useRef(document.activeElement);
  useEffect(() => {
    const node = box.current;
    const first = node?.querySelector('[data-autofocus]') ?? node?.querySelector('button');
    first?.focus();
    return () => before.current?.focus();
  }, []);
  return <div className="modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) close(); }}>
    <section className="modal panel" role="dialog" aria-modal="true" aria-label={title} ref={box} onKeyDown={event => {
      if (event.key === 'Escape') { event.preventDefault(); close(); }
      if (event.key !== 'Tab') return;
      const focus = [...box.current.querySelectorAll('button:not(:disabled), input:not(:disabled), textarea:not(:disabled), a[href], select:not(:disabled)')];
      const index = focus.indexOf(document.activeElement);
      if (event.shiftKey && index === 0) { event.preventDefault(); focus.at(-1)?.focus(); }
      if (!event.shiftKey && index === focus.length - 1) { event.preventDefault(); focus[0]?.focus(); }
    }}>
      <div className="section-title"><h2>{title}</h2><button className="icon boxed" aria-label="Close dialog" onClick={close}><X size={19}/></button></div>
      {children}
    </section>
  </div>;
}
function SearchDialog({ close, nav }) {
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const options = (query.trim() ? allTools.filter(item => matches(item, query)).sort((a,b) => {
    const score = item => (item.name.toLowerCase().startsWith(query.toLowerCase()) ? 2 : 0);
    return score(b) - score(a);
  }).slice(0, 30) : quickActions.map(slug => toolsBySlug[slug])).filter(Boolean);
  return <Dialog title="Search everything" close={close}>
    <label className="search-field"><Search size={20}/><input data-autofocus type="search" placeholder={t('Search by tool, file type or task')} aria-label="Search all tools" value={query} onChange={event => { setQuery(event.target.value); setActive(0); }}
      onKeyDown={event => {
        if (event.key === 'Enter' && options[active]) { event.preventDefault(); nav(toolUrl(options[active].slug)); }
        if (['ArrowDown','ArrowUp'].includes(event.key)) { event.preventDefault(); const next = Math.max(0, Math.min(options.length - 1, active + (event.key === 'ArrowDown' ? 1 : -1))); setActive(next); document.getElementById('search-result-' + next)?.scrollIntoView({ block: 'nearest' }); }
      }}/></label>
    <div className="option-list">{options.map((item, index) => <Link id={'search-result-' + index} className={index === active ? 'highlighted' : ''} key={item.slug} nav={nav} to={toolUrl(item.slug)}>
      <CategoryIcon name={item.category}/><span>{item.name}<small>{item.description}</small></span><ArrowRight size={15}/>
    </Link>)}</div>
    {!options.length && <p className="muted">No matching tools.</p>}
  </Dialog>;
}

function ToolPage({ tool, engine, error, incoming, remember, notify, ...cards }) {
  const related = byCategory[tool.category]?.filter(item => item.slug !== tool.slug).slice(0, 5) || [];
  const [showRelated, setShowRelated] = useState(false);
  const Component = engine?.Component;
  return <div className={Component ? 'custom-workspace' : 'shell tool-workspace'} style={{ '--accent': categories[tool.category]?.[2] }}>
    {Component ? <Component tool={tool} incoming={incoming} remember={remember} notify={notify}/> :
      <>
        <div className="tool-heading"><CategoryIcon name={tool.category}/><div><h1>{tool.name}</h1><p className="muted">{tool.description}</p></div></div>
        {mergedInto[tool.slug] && toolsBySlug[mergedInto[tool.slug]] && <p className="merged-note">{t('This is a shortcut.')} <Link nav={cards.nav} to={toolUrl(mergedInto[tool.slug])}>{toolsBySlug[mergedInto[tool.slug]].name}</Link> {t('does the same job with more options.')}</p>}
        {engine ? <EngineForm tool={tool} engine={engine} incoming={incoming} remember={remember} notify={notify}/> :
          error ? <p className="error" role="alert">{error}</p> : <div className="panel" role="status">Loading tool…</div>}
      </>}
    {related.length > 0 && <section className="related shell">
      <button className="btn" aria-expanded={showRelated} onClick={() => setShowRelated(!showRelated)}><Layers3 size={15}/> {t('Related tools')}</button>
      {showRelated && <div className="tool-grid">{related.map(item => <ToolCard key={item.slug} item={item} {...cards}/>)}</div>}
    </section>}
  </div>;
}

const defaults = fields => Object.fromEntries(fields.map(field => [field.name, field.type === 'file' ? [] : field.default ?? (field.type === 'checkbox' ? false : '')]));
function EngineForm({ tool, engine, incoming, remember, notify }) {
  const [values, setValues] = useState(() => defaults(engine.fields));
  const [result, setResult] = useState(null);
  const [deferredPreview, setDeferredPreview] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [reviewNotice, setReviewNotice] = useState(false);
  const job = useRef(false);
  const registration = useMemo(() => engineRegistration(tool, engine.fields), [tool, engine]);
  const fileField = engine.fields.find(field => field.type === 'file');
  const textField = engine.fields.find(field => field.type === 'textarea');
  useEffect(() => {
    if (!incoming.length) return;
    if (fileField) setValues(current => ({ ...current, [fileField.name]: fileField.multiple ? incoming : incoming.slice(0, 1) }));
    else if (textField) {
      let active = true;
      incoming[0].text().then(value => { if (active) setValues(current => ({ ...current, [textField.name]: value })); }).catch(e => { if (active) setError(e.message); });
      return () => { active = false; };
    }
  }, [incoming, fileField, textField]);

  async function process(input, signal) {
    if (signal?.aborted) return { status: 'cancelled' };
    const privateResult = registration.privateResult || registration.localFields.some(field => field.type === 'file' && input[field.name]?.length);
    job.current = true;
    setError(''); setBusy(true); setResult(null);
    try {
      const processed = await engine.run(input, { signal });
      if (signal?.aborted) return { status: 'cancelled' };
      setDeferredPreview(Boolean(signal));
      setResult(processed ?? '');
      return engineResult(processed, privateResult);
    } catch (e) {
      if (signal?.aborted) return { status: 'cancelled' };
      const message = e?.message || String(e);
      setError(message);
      return { status: 'error', ...textResult(privateResult ? 'Processing failed. See the tool workspace for details.' : message) };
    } finally {
      job.current = false;
      setBusy(false);
    }
  }

  function run(event) {
    event.preventDefault();
    if (job.current) return;
    if (reviewNotice && tool.slug === 'http-client' && !values.send) {
      setError('Review the request and enable sending before continuing.');
      return;
    }
    setReviewNotice(false);
    void process(values);
  }

  useWebMcpTool(registration.definition, (input, signal) => {
    if (job.current) return { status: 'busy', message: 'A request is already in progress in this workspace.' };
    const local = Object.fromEntries(registration.localFields.map(field => [field.name, values[field.name]]));
    const next = { ...defaults(engine.fields), ...input, ...local };
    if (tool.slug === 'http-client') next.send = false;
    const missingFile = registration.localFields.some(field =>
      field.type === 'file' && field.required !== false && !next[field.name]?.length);
    if (registration.alwaysReview || missingFile) {
      setValues(next);
      setError('');
      setResult(null);
      setReviewNotice(true);
      if (tool.slug === 'http-client') {
        return { status: 'needs_review', message: 'Request staged in the workspace with sending disabled. Ask the user to review the inputs, enable sending, and run the tool.' };
      }
      return missingFile
        ? { status: 'needs_input', message: 'Inputs staged in the workspace. Ask the user to select the required local files and run the tool.' }
        : { status: 'needs_review', message: 'Inputs staged in the workspace. Ask the user to review the inputs, enter any credentials if needed, and run the tool.' };
    }
    setReviewNotice(false);
    setValues(next);
    return process(next, signal);
  });

  const action = engine.action || (/^(image-convert|audio-converter|video-converter)$/.test(tool.slug) ? 'Convert' : tool.slug === 'pdf-merge' ? 'Merge PDF' : tool.slug === 'pdf-split' ? 'Split PDF' : tool.slug === 'pdf-compress' || tool.slug === 'image-compress' ? 'Compress' : /generator|zip-create/.test(tool.slug) ? 'Generate' : 'Run tool');

  return <div className="workspace-grid">
    <form className="panel stack" onSubmit={run}>
      <div className="section-title"><h2>{t('Input')}</h2><button type="button" className="quiet" onClick={() => { setReviewNotice(false); setValues(defaults(engine.fields)); setResult(null); setError(''); }}>{t('Reset')}</button></div>
      {reviewNotice && <WebMcpReview onCancel={() => setReviewNotice(false)}><p>Review the inputs, select any required files, then use the run button below.</p></WebMcpReview>}
      {engine.fields.map(field => <Field key={field.name} field={field} value={values[field.name]}
        change={value => { setValues(current => ({ ...current, [field.name]: value })); if (field.type === 'file' && value.length) remember(value); }}/>
      )}
      <div className="form-actions"><button type="submit" className="btn accent" disabled={busy}>{busy ? t('Working…') : t(action)} <ArrowRight size={16}/></button></div>
    </form>
    <section className="panel stack result-panel" aria-live="polite">
      <div className="section-title"><h2>{t('Result')}</h2><span className="eyebrow"><i/> {t('Browser-local')}</span></div>
      {error && <p className="error" role="alert">{error}</p>}
      {busy && <p className="muted">{t('Processing on this device…')}</p>}
      {!busy && result === null && !error && <Empty icon={PackageOpen} title={t('Results appear here')} copy={t('Enter your input and run the tool.')}/>}
      {result !== null && (Array.isArray(result)
        ? tool.slug === 'image-viewer' && result.length > 0
          ? <ImageViewerResults files={result} notify={notify}/>
          : result.map((file, index) => <ResultFile key={file.name + index} file={file} deferredPreview={deferredPreview} notify={notify}/>)
        : <ResultText value={typeof result === 'string' ? result : JSON.stringify(result, null, 2)} notify={notify}/>)}
    </section>
  </div>;
}

function ImageViewerResults({ files, notify }) {
  const [position, setPosition] = useState(0);
  useEffect(() => setPosition(0), [files]);
  const index = Math.min(position, files.length - 1);
  function move(delta) {
    setPosition(value => Math.min(files.length - 1, Math.max(0, value + delta)));
  }
  return <section className="image-viewer-results" aria-label="Image preview" onKeyDown={event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key) || event.altKey || event.ctrlKey || event.metaKey) return;
    if (files.length < 2) return;
    event.preventDefault();
    move(event.key === 'ArrowLeft' ? -1 : 1);
  }}>
    {files.length > 1 && <div className="image-viewer-navigation">
      <button className="icon boxed" type="button" aria-label="Previous image" disabled={index === 0} onClick={() => move(-1)}><ArrowLeft size={16}/></button>
      <span>{index + 1} / {files.length}</span>
      <button className="icon boxed" type="button" aria-label="Next image" disabled={index === files.length - 1} onClick={() => move(1)}><ArrowRight size={16}/></button>
    </div>}
    <ResultFile file={files[index]} notify={notify} scrollPreview/>
  </section>;
}

function Field({ field, value, change }) {
  function reorder(from, to) {
    const next = [...value];
    [next[from], next[to]] = [next[to], next[from]];
    change(next);
  }
  const props = { name: field.name, id: 'field-' + field.name, required: field.required };
  if (field.type === 'file') return <div className="field">
    <label className="file-picker" htmlFor={props.id}><FolderOpen size={22}/><span>{field.label}</span><small>{t(field.multiple ? 'Select one or more files' : 'Select a local file')}</small>
      <input {...props} required={false} type="file" accept={field.accept} multiple={field.multiple} webkitdirectory={field.directory ? '' : undefined} onChange={event => { change(Array.from(event.target.files)); event.target.value = ''; }}/>
    </label>
    {value?.length > 0 && <ul className="file-list">{value.map((file, index) => <li key={file.name + index}><File size={15}/><span>{file.name}</span><small>{bytes(file.size)}</small>
      {value.length > 1 && <div className="file-order">
        <button type="button" className="icon bare" disabled={index === 0} title="Move up" aria-label={'Move ' + file.name + ' up'} onClick={() => reorder(index, index - 1)}><ArrowUp size={14}/></button>
        <button type="button" className="icon bare" disabled={index === value.length - 1} title="Move down" aria-label={'Move ' + file.name + ' down'} onClick={() => reorder(index, index + 1)}><ArrowDown size={14}/></button>
      </div>}<button type="button" className="icon bare" aria-label={'Remove ' + file.name} onClick={() => change(value.filter((_, position) => position !== index))}><X size={15}/></button></li>)}</ul>}
  </div>;
  if (field.type === 'checkbox') return <label className="check"><input {...props} type="checkbox" checked={Boolean(value)} onChange={event => change(event.target.checked)}/>{field.label}</label>;
  return <label className="field" htmlFor={props.id}><span>{field.label}</span>
    {field.type === 'textarea' ? <textarea {...props} value={value} rows={field.rows || 7} spellCheck={false} placeholder={field.placeholder} onChange={event => change(event.target.value)}/>
      : field.type === 'select' ? <select {...props} value={value} onChange={event => change(event.target.value)}>{field.options.map(option => typeof option === 'string' || typeof option === 'number' ? <option key={option}>{option}</option> : <option key={option.value} value={option.value}>{option.label}</option>)}</select>
      : <input {...props} type={field.type} value={value} min={field.min} max={field.max} step={field.type === 'number' ? field.step || 'any' : undefined} placeholder={field.placeholder} onChange={event => change(field.type === 'number' && event.target.value !== '' ? Number(event.target.value) : event.target.value)}/>}
  </label>;
}

export function saveDownload(name, blob) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url; link.download = name;
  document.body.append(link); link.click(); link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
export async function copyText(value, notify) {
  try { await navigator.clipboard.writeText(value); notify?.('Copied to clipboard.'); }
  catch { notify?.('Clipboard access is unavailable. Select the result to copy it.'); }
}
function ResultFile({ file, deferredPreview, notify, scrollPreview = false }) {
  const [url, setUrl] = useState('');
  const [readyPreview, setReadyPreview] = useState(null);
  const imageViewport = useRef(null);
  const type = file.blob?.type || '';
  const srcdoc = file.html == null ? '' : '<meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data: blob:; script-src ' +
    (file.scripts ? "\'unsafe-inline\'" : "\'none\'") + '; base-uri \'none\'; form-action \'none\'">' +
    String(file.html).replace(/<meta\b[^>]*>/gi, '');
  useEffect(() => {
    if (!srcdoc || !deferredPreview) return;
    // Let Chrome deliver the WebMCP response before navigating the sandboxed iframe.
    const timer = setTimeout(() => setReadyPreview(file), 50);
    return () => clearTimeout(timer);
  }, [srcdoc, deferredPreview, file]);
  useEffect(() => {
    imageViewport.current?.scrollTo(0, 0);
    setUrl('');
    if (!file.blob || !(type.startsWith('image/') || type.startsWith('video/') || type.startsWith('audio/') || type === 'application/pdf')) return;
    const url = URL.createObjectURL(file.blob);
    setUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file.blob, type]);
  const preview = typeof file.preview === 'string' && /^(data:image\/|blob:)/.test(file.preview) ? file.preview : '';
  const image = (preview || (url && file.preview !== false && type.startsWith('image/'))) &&
    <img className="output-preview" src={preview || url} alt={file.name || 'Result preview'}/>;
  return <div className="output">
    {srcdoc && (!deferredPreview || readyPreview === file) && <iframe className="safe-preview" title={file.name || 'Preview'} sandbox={file.scripts ? 'allow-scripts' : ''} srcDoc={srcdoc}/>}
    {image && (scrollPreview ? <div className="image-viewer-viewport" tabIndex={0} aria-label="Scrollable image" ref={imageViewport}>{image}</div> : image)}
    {url && type.startsWith('audio/') && <audio src={url} controls/>}
    {url && type.startsWith('video/') && <video src={url} controls/>}
    {url && type === 'application/pdf' && <object data={url} type={type} className="pdf-preview" aria-label={file.name}/>}
    {file.text != null && <ResultText value={String(file.text)} notify={notify}/>}
    {file.blob && <button type="button" className="btn" onClick={() => saveDownload(file.name || 'result', file.blob)}><ArrowDownToLine size={17}/> {file.name || 'Download'} <small>{bytes(file.blob.size)}</small></button>}
  </div>;
}
function ResultText({ value, notify }) {
  return <div className="text-result"><pre>{value === '' ? '(empty result)' : value}</pre>
    <button className="btn" type="button" onClick={() => copyText(value, notify)}><Copy size={14}/> Copy</button></div>;
}

createRoot(document.getElementById('root')).render(<App/>);
