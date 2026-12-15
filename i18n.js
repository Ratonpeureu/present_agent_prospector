/* Prospector · traduction à l'exécution (fr = langue source) */
(() => {
  const tag = document.currentScript;
  const BASE = (tag && tag.dataset.base) || "i18n/";
  const LANGS = { fr: "Français", en: "English", es: "Español", ar: "العربية", zh: "中文" };
  const RTL = { ar: 1 };
  const SKIP = /^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA|CODE|PRE)$/i;
  const ATTRS = ["title", "alt", "placeholder", "aria-label"];
  const META = 'meta[name="description"],meta[property="og:title"],meta[property="og:description"]';
  const norm = s => s.replace(/\s+/g, " ").trim();
  const cache = {}, nodeMine = new WeakMap(), nodeOrig = new WeakMap(), attrRec = new WeakMap();
  let dict = null, lang = "fr", select = null;

  const tr = s => {
    const v = dict && dict[norm(s)];
    return v ? s.match(/^\s*/)[0] + v + s.match(/\s*$/)[0] : s;
  };

  function text(n) {
    const p = n.parentNode;
    if (!p || SKIP.test(p.nodeName) || !n.nodeValue.trim()) return;
    if (nodeMine.get(n) !== n.nodeValue) nodeOrig.set(n, n.nodeValue);   // nouveau texte français
    const v = lang === "fr" ? nodeOrig.get(n) : tr(nodeOrig.get(n));
    if (n.nodeValue !== v) n.nodeValue = v;
    nodeMine.set(n, v);
  }

  function attr(el, a) {
    const cur = el.getAttribute(a);
    if (cur === null) return;
    let rec = attrRec.get(el); if (!rec) attrRec.set(el, rec = {});
    if (!rec[a] || rec[a].v !== cur) rec[a] = { o: cur, v: cur };
    const v = lang === "fr" ? rec[a].o : tr(rec[a].o);
    if (cur !== v) el.setAttribute(a, v);
    rec[a].v = v;
  }

  function elem(el) {
    for (const a of ATTRS) if (el.hasAttribute(a)) attr(el, a);
    if (el.matches && el.matches(META)) attr(el, "content");
  }

  function walk(root) {
    if (root.nodeType === 3) return text(root);
    if (root.nodeType !== 1) return;
    elem(root);
    const w = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) n.nodeType === 3 ? text(n) : elem(n);
  }

  const mo = new MutationObserver(ms => {
    if (lang === "fr") return;
    for (const m of ms) {
      if (m.type === "characterData") { if (m.target.nodeType === 3) text(m.target); }
      else if (m.type === "attributes") {
        const t = m.target;
        if (m.attributeName === "content") { if (t.matches(META)) attr(t, "content"); }
        else attr(t, m.attributeName);
      } else m.addedNodes.forEach(walk);
    }
  });

  async function setLang(l, save = true) {
    if (!LANGS[l]) l = "fr";
    if (l !== "fr") {
      if (!cache[l]) {
        try {
          const r = await fetch(BASE + l + ".json", { cache: "no-cache" });
          if (!r.ok) throw new Error(r.status);
          cache[l] = await r.json();
        } catch (e) { console.warn("Traduction indisponible :", l, e); l = "fr"; }
      }
      dict = l === "fr" ? null : cache[l];
    } else dict = null;
    lang = l;
    document.documentElement.lang = l;
    document.documentElement.dir = RTL[l] ? "rtl" : "ltr";
    walk(document.documentElement);
    if (select) select.value = l;
    if (save) { try { localStorage.setItem("lang", l); } catch (e) { /* ignoré */ } }
  }

  function ui() {
    select = document.createElement("select");
    select.className = "lang";
    select.setAttribute("aria-label", "Langue");
    for (const [k, v] of Object.entries(LANGS)) select.add(new Option(v, k));
    select.onchange = () => setLang(select.value);
    const bar = document.querySelector(".nav .wrap");
    if (bar) {
      const burger = bar.querySelector(".burger");
      bar.insertBefore(select, burger && burger.parentNode === bar ? burger : null);
    } else {
      select.style.cssText = "position:fixed;top:12px;right:12px;z-index:60";
      document.body.appendChild(select);
    }
  }

  const init = () => {
    ui();
    mo.observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: [...ATTRS, "content"] });
    let l = "";
    try { l = localStorage.getItem("lang") || ""; } catch (e) { /* ignoré */ }
    if (!LANGS[l]) l = (navigator.language || "fr").slice(0, 2).toLowerCase();
    setLang(LANGS[l] ? l : "fr", false);
  };

  window.i18n = { setLang, t: s => (lang === "fr" ? s : tr(s)), get lang() { return lang; } };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();