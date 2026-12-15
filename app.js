/* ───────── Prospector · script commun (index.html + docs.html) ───────── */
const CONFIG = {
  zip: "data/agent_prospector.zip",                       // le ZIP à déposer dans le dossier /data
  repo: "https://github.com/Ratonpeureu/Agent_Prospector", // dépôt GitHub
  releases: "https://github.com/Ratonpeureu/Agent_Prospector/releases/latest"
};
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* liens de téléchargement et GitHub partout */
$$("[data-zip]").forEach(a => { a.href = CONFIG.zip; a.setAttribute("download", ""); });
$$("[data-repo]").forEach(a => { a.href = CONFIG.repo; a.target = "_blank"; a.rel = "noopener"; });
$$("[data-rel]").forEach(a => { a.href = CONFIG.releases; a.target = "_blank"; a.rel = "noopener"; });

/* défilement infini des logos */
$$(".track").forEach(t => { t.innerHTML += t.innerHTML; });

/* menu mobile */
const burger = $(".burger"), menu = $(".nav nav");
if (burger) { burger.onclick = () => menu.classList.toggle("open"); $$("a", menu).forEach(a => a.addEventListener("click", () => menu.classList.remove("open"))); }

/* apparition au scroll */
const rvIO = "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); rvIO.unobserve(e.target); } }), { threshold: .12 }) : null;
$$(".rv").forEach(el => rvIO ? rvIO.observe(el) : el.classList.add("in"));

/* compteurs animés */
const cIO = "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return; cIO.unobserve(e.target);
  const el = e.target, end = +el.dataset.count, suf = el.dataset.suf || "", t0 = performance.now();
  (function f(t) { const p = Math.min((t - t0) / 1300, 1); el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))) + suf; if (p < 1) requestAnimationFrame(f); })(t0);
}), { threshold: .6 }) : null;
$$("[data-count]").forEach(el => cIO ? cIO.observe(el) : (el.textContent = el.dataset.count + (el.dataset.suf || "")));

/* détection du système : met en avant la bonne carte et le bouton principal */
const ua = navigator.userAgent, os = /Windows/i.test(ua) ? "windows" : /Mac/i.test(ua) && !/iPhone|iPad/i.test(ua) ? "mac" : /Linux|X11/i.test(ua) && !/Android/i.test(ua) ? "linux" : null;
const names = { windows: "Windows", mac: "macOS", linux: "Linux" };
if (os) {
  const card = $(`.os[data-os="${os}"]`); if (card) card.classList.add("hl");
  const main = $("#dlMain"); if (main) main.querySelector("span").textContent = "Télécharger pour " + names[os];
  const note = $("#osNote"); if (note) note.innerHTML = `Système détecté : <b>${names[os]}</b> · installation en un double-clic`;
}

/* inclinaison de la capture du hero */
const hs = $(".hero-shot");
if (hs && matchMedia("(pointer:fine)").matches) {
  const fr = $(".frame", hs);
  hs.addEventListener("pointermove", e => { const r = hs.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; fr.style.transform = `rotateX(${6 - y * 6}deg) rotateY(${x * 7}deg) translateY(4px)`; });
  hs.addEventListener("pointerleave", () => fr.style.transform = "");
}

/* explorateur de fonctionnalités (onglets + lecture automatique) */
const tabs = $$(".tab"), panels = $$(".panel");
if (tabs.length) {
  let cur = 0, timer, hover = false, visible = !("IntersectionObserver" in window); const DUR = 9000;
  const next = () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (!visible) next();                       // hors écran : on attend, on ne change rien
      else if (hover) show(cur);                  // survol : on reste sur l'onglet
      else show((cur + 1) % tabs.length);
    }, DUR);
  };
  const show = i => {
    cur = i;
    tabs.forEach((t, k) => { t.classList.toggle("on", k === i); const b = $("i", t); b.style.animation = "none"; void b.offsetWidth; b.style.animation = ""; });
    panels.forEach((p, k) => p.classList.toggle("on", k === i));
    next();                                       // plus aucun scrollIntoView
  };
  tabs.forEach((t, i) => t.onclick = () => show(i));
  const ex = $("#explorer");
  ex.addEventListener("mouseenter", () => { hover = true; });
  ex.addEventListener("mouseleave", () => { hover = false; });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(es => {
      const v = es[0].isIntersecting;
      if (v && !visible) { visible = true; show(cur); } else if (!v) visible = false;
    }).observe(ex);
  }
  document.documentElement.style.setProperty("--t", DUR / 1000 + "s"); show(0);
}

/* agrandir une capture au clic */
const lb = document.createElement("div"); lb.className = "lb"; lb.innerHTML = "<img alt=''>"; document.body.appendChild(lb);
document.addEventListener("click", e => { const im = e.target.closest(".frame img"); if (im) { $("img", lb).src = im.src; lb.classList.add("on"); } else if (lb.classList.contains("on")) lb.classList.remove("on"); });
document.addEventListener("keydown", e => { if (e.key === "Escape") lb.classList.remove("on"); });

/* lien actif dans la navigation */
const secs = $$("main section[id]"), links = $$(".nav nav a[href^='#']");
if (secs.length && "IntersectionObserver" in window) {
  const navIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) links.forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id)); }), { rootMargin: "-45% 0px -50% 0px" });
  secs.forEach(s => navIO.observe(s));
}



/* traduction à l'exécution */
const i18nTag = document.createElement("script"); i18nTag.src = "i18n.js"; document.body.appendChild(i18nTag);