 "use client";

import { useEffect, useMemo, useState } from "react";

type Tab = { id: number; title: string; url: string };

const START = "https://www.google.com";

function normalize(input: string) {
  const value = input.trim();
  if (!value) return START;
  if (/^(https?:\/\/)/i.test(value)) return value;
  if (/^(localhost|[\w-]+\.)+[\w-]{2,}([/:?#]|$)/i.test(value)) return `https://${value}`;
  return `https://www.google.com/search?q=${encodeURIComponent(value)}`;
}

export default function Home() {
  const [tabs, setTabs] = useState<Tab[]>([{ id: 1, title: "New tab", url: START }]);
  const [active, setActive] = useState(1);
  const [address, setAddress] = useState(START);
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [history, setHistory] = useState<string[]>([]);
  const [showPanel, setShowPanel] = useState<"none" | "bookmarks" | "history" | "extensions">("none");
  const [notice, setNotice] = useState("Some websites block being displayed inside another website. Use Open externally for those sites.");
  const [extensionName, setExtensionName] = useState("");
  const [extensionText, setExtensionText] = useState("");

  const current = tabs.find(t => t.id === active) ?? tabs[0];

  useEffect(() => {
    try {
      setBookmarks(JSON.parse(localStorage.getItem("pb-bookmarks") || "[]"));
      setHistory(JSON.parse(localStorage.getItem("pb-history") || "[]"));
    } catch {}
  }, []);

  useEffect(() => {
    if (current) setAddress(current.url);
  }, [active, current?.url]);

  function visit(raw: string) {
    const url = normalize(raw);
    setTabs(old => old.map(t => t.id === active ? { ...t, url, title: new URL(url).hostname } : t));
    setAddress(url);
    setHistory(old => {
      const next = [url, ...old.filter(x => x !== url)].slice(0, 100);
      localStorage.setItem("pb-history", JSON.stringify(next));
      return next;
    });
    setNotice("If the page is blank, that website may block iframe embedding. Choose Open externally.");
  }

  function addTab() {
    const id = Math.max(0, ...tabs.map(t => t.id)) + 1;
    setTabs(old => [...old, { id, title: "New tab", url: START }]);
    setActive(id);
  }

  function closeTab(id: number) {
    if (tabs.length === 1) return;
    const next = tabs.filter(t => t.id !== id);
    setTabs(next);
    if (active === id) setActive(next[next.length - 1].id);
  }

  function saveBookmark() {
    const next = [current.url, ...bookmarks.filter(x => x !== current.url)];
    setBookmarks(next);
    localStorage.setItem("pb-bookmarks", JSON.stringify(next));
    setNotice("Bookmark saved on this device.");
  }

  function importExtension(file?: File) {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith(".zip")) {
      setNotice("Please choose a .zip file. This web app can store extension packages but cannot install or execute Chrome extensions.");
      return;
    }
    setExtensionName(file.name);
    setNotice("ZIP selected. Browser security prevents a normal Vercel website from installing or running a Chrome extension.");
  }

  const isBookmarked = useMemo(() => bookmarks.includes(current.url), [bookmarks, current.url]);

  return (
    <main className="shell">
      <header className="top">
        <div className="brand"><div className="logo">P</div><div><b>Power Browser 24</b><small>Web browsing dashboard</small></div></div>
        <div className="topActions">
          <button className="ghost" onClick={() => setShowPanel(showPanel === "extensions" ? "none" : "extensions")}>Extensions</button>
          <button className="ghost" onClick={() => setShowPanel(showPanel === "bookmarks" ? "none" : "bookmarks")}>★ Saved</button>
          <button className="ghost" onClick={() => setShowPanel(showPanel === "history" ? "none" : "history")}>◷ History</button>
        </div>
      </header>

      <nav className="tabs">
        {tabs.map(t => <div className={`tab ${t.id === active ? "selected" : ""}`} key={t.id}>
          <button className="tabTitle" onClick={() => setActive(t.id)}>{t.title}</button>
          {tabs.length > 1 && <button className="close" onClick={() => closeTab(t.id)}>×</button>}
        </div>)}
        <button className="newTab" onClick={addTab}>＋</button>
      </nav>

      <section className="toolbar">
        <button title="Back" onClick={() => setNotice("Use the website's own navigation, or open it externally for full browser controls.")}>←</button>
        <button title="Forward" onClick={() => setNotice("Forward navigation is available in the external browser.")}>→</button>
        <button title="Reload" onClick={() => setTabs(old => old.map(t => t.id === active ? {...t, url: t.url + (t.url.includes("?") ? "&" : "?") + "_reload=" + Date.now()} : t))}>↻</button>
        <form className="address" onSubmit={e => { e.preventDefault(); visit(address); }}>
          <span>⌕</span><input aria-label="Website address or search" value={address} onChange={e => setAddress(e.target.value)} placeholder="Search or enter website address"/>
          <button type="submit" className="go">Go</button>
        </form>
        <button title="Bookmark" onClick={saveBookmark}>{isBookmarked ? "★" : "☆"}</button>
        <button title="Open in browser" onClick={() => window.open(current.url, "_blank", "noopener,noreferrer")}>↗</button>
      </section>

      {showPanel !== "none" && <aside className="panel">
        <div className="panelHead"><b>{showPanel === "extensions" ? "Extensions" : showPanel === "bookmarks" ? "Saved pages" : "Recent history"}</b><button onClick={() => setShowPanel("none")}>Close ×</button></div>
        {showPanel === "extensions" ? <div className="panelBody">
          <p className="warning">Important: A Vercel-hosted website cannot become a full Chromium browser or install/run Chrome extensions. This section lets you keep track of extension ZIP files and bookmarklet snippets only.</p>
          <label className="upload">Choose extension ZIP<input type="file" accept=".zip,application/zip" onChange={e => importExtension(e.target.files?.[0])}/></label>
          {extensionName && <p className="item">Selected package: {extensionName}</p>}
          <label className="fieldLabel">Bookmarklet name</label><input className="textInput" value={extensionName && !extensionName.endsWith(".zip") ? extensionName : ""} onChange={e => setExtensionName(e.target.value)} placeholder="e.g. Page helper"/>
          <label className="fieldLabel">Bookmarklet JavaScript</label><textarea className="textInput" value={extensionText} onChange={e => setExtensionText(e.target.value)} placeholder="javascript:(()=>{ alert(document.title) })()"/>
          <p className="muted">Bookmarklets are limited by the page and browser security rules. Only save code you trust.</p>
          <button className="primary" onClick={() => { if (!extensionText.trim()) return setNotice("Enter bookmarklet JavaScript first."); setNotice("Bookmarklet text is ready to copy into a bookmark in your browser."); }}>Save bookmarklet note</button>
        </div> : <div className="panelBody">
          {(showPanel === "bookmarks" ? bookmarks : history).length === 0 ? <p className="muted">Nothing here yet.</p> : (showPanel === "bookmarks" ? bookmarks : history).map(url => <div className="listItem" key={url}><button onClick={() => { visit(url); setShowPanel("none"); }}>{url}</button><button onClick={() => window.open(url, "_blank", "noopener,noreferrer")}>↗</button></div>)}
        </div>}
      </aside>}

      <section className="viewport">
        <div className="frameTop"><span className="dot red"/><span className="dot yellow"/><span className="dot green"/><span className="frameUrl">{current.url}</span><button onClick={() => window.open(current.url, "_blank", "noopener,noreferrer")}>Open externally ↗</button></div>
        <iframe key={current.id + ":" + current.url} src={current.url} title="Web page" referrerPolicy="strict-origin-when-cross-origin" sandbox="allow-forms allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-downloads"/>
        <div className="frameHint"><b>Page not loading?</b> Some sites (including many sign-in, banking, video and social sites) block embedded views. Tap <b>Open externally ↗</b> to use your normal browser.</div>
      </section>

      <footer><span className="statusDot"/> Ready <span className="footNote">This dashboard does not keep pages running after Android suspends or closes the browser.</span></footer>
      {notice && <div className="notice" role="status"><span>{notice}</span><button onClick={() => setNotice("")}>×</button></div>}
    </main>
  );
}