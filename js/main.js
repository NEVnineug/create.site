(() => {
  const C = window.CONFIG || {};
  const W = (window.WORKS || []).filter((w) => !w.hidden);
  const CATS = window.CATS || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  const img = (slug, kind) => `assets/works/${slug}-${kind}.webp`;
  const byslug = (slug) => W.find((w) => w.slug === slug) || {};
  const live = (slug) => { const w = byslug(slug); return w.url ? new URL(w.url, location.href).href : `https://nevnineug.github.io/${slug}/`; };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  /* ---------- i18n (UA / EN): text is swapped in place, no reload ---------- */
  const store = (k, v) => { try { return v === undefined ? localStorage.getItem(k) : localStorage.setItem(k, v); } catch (e) { return null; } };
  let lang = document.documentElement.lang === "en" ? "en" : "uk";
  const D = () => window.I18N || {};
  const EN = () => lang === "en";
  const t = (s) => (EN() && D().j && D().j[s]) || s;
  window.__t = t;
  const cat = (k) => (EN() && D().c && D().c[k]) || CATS[k];
  const L = (w) => (EN() && D().w && D().w[w.slug] ? { ...w, ...D().w[w.slug] } : w);
  const langHooks = [];
  const units = $$("[data-i18n]").map((el) => {
    const all = $$("[data-i18n-ph]", el);
    const phs = all.filter((p) => { for (let a = p.parentElement; a && a !== el; a = a.parentElement) if (a.hasAttribute("data-i18n") || a.hasAttribute("data-i18n-ph")) return false; return true; });
    const cl = el.cloneNode(true), call = $$("[data-i18n-ph]", cl);
    phs.forEach((p, i) => call[all.indexOf(p)].replaceWith(`{${i}}`));
    return { el, id: el.dataset.i18n, phs, uk: cl.innerHTML };
  });

  /* ---------- contacts ---------- */
  const tel = (C.phone || "").replace(/[^\d+]/g, "");
  const links = {
    phone: { href: `tel:${tel}`, text: C.phone },
    tg: { href: `https://t.me/${C.telegram}`, text: `@${C.telegram}` },
    viber: { href: `viber://chat?number=${encodeURIComponent(C.viber || "")}`, text: "Viber" },
    email: { href: `mailto:${C.email}`, text: C.email },
    ig: { href: `https://instagram.com/${C.instagram}`, text: `@${C.instagram}` }
  };
  $$("[data-c]").forEach((el) => {
    const l = links[el.dataset.c];
    if (!l) return;
    if (el.dataset.c === "ig" && !C.instagram) { el.closest("li,.channel")?.remove(); return; }
    el.href = l.href;
    if (el.dataset.c === "tg" || el.dataset.c === "ig") { el.target = "_blank"; el.rel = "noopener"; }
    const t = el.querySelector("[data-ct]") || (el.hasAttribute("data-ct") ? el : null);
    if (t) t.textContent = l.text;
  });
  $$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));
  $$("[data-count-works]").forEach((el) => (el.textContent = W.length));

  /* ---------- header ---------- */
  const header = $(".header");
  const progress = $(".progress");
  const mcta = $(".mcta");
  let lastY = 0, ticking = false, maxY = 1;
  const measure = () => (maxY = Math.max(1, document.documentElement.scrollHeight - innerHeight));
  const onScroll = () => {
    ticking = false;
    const y = scrollY;
    header?.classList.toggle("is-scrolled", y > 20);
    if (!document.body.classList.contains("menu-open")) header?.classList.toggle("is-hidden", y > 400 && y > lastY);
    lastY = y;
    if (progress) progress.style.transform = `scaleX(${Math.min(1, y / maxY)})`;
    mcta?.classList.toggle("is-on", y > 500);
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener("resize", measure, { passive: true });
  addEventListener("load", measure);
  if ("ResizeObserver" in window) new ResizeObserver(measure).observe(document.body);
  measure(); onScroll();

  $(".burger")?.addEventListener("click", () => {
    document.body.classList.toggle("menu-open");
    const open = document.body.classList.contains("menu-open");
    $(".burger").setAttribute("aria-expanded", open);
    header.classList.remove("is-hidden");
  });
  $$(".mnav a").forEach((a) => a.addEventListener("click", () => document.body.classList.remove("menu-open")));

  /* ---------- render: work cards ---------- */
  const card = (w0, i) => { const w = L(w0); return `
    <a class="work rv" style="--d:${(i % 3) * 0.08}s" href="case.html?p=${encodeURIComponent(w.slug)}" data-cat="${w.cat}" data-cursor="${t("Дивитись")}">
      <div class="work__frame">
        <div class="work__bar"><i></i><i></i><i></i><span>${esc(w.name)} — ${esc(cat(w.cat))}</span></div>
        <div class="work__view"><img src="${img(w.slug, "thumb")}" data-full="${img(w.slug, "full")}" width="720" height="468" alt="${t("Сайт")} ${esc(w.name)} — ${esc(w.title)}" loading="lazy" decoding="async"></div>
        <div class="work__hint">${t("Наведіть — що нижче курсор, то швидше")}</div><span class="work__speed"><i></i></span>
      </div>
      <div class="work__meta">
        <div>
          <h3>${esc(w.name)}</h3>
          <p>${esc(w.title)}</p>
          <div class="tags"><span class="tag tag--acc">${esc(cat(w.cat))}</span><span class="tag">${esc(w.type)}</span>${w.concept ? `<span class="tag tag--concept">${t("Концепт")}</span>` : ""}${w.before ? `<span class="tag tag--ba">${t("До / після")}</span>` : ""}</div>
        </div>
        <span class="work__arrow">${ARROW}</span>
      </div>
    </a>`; };

  let curF = "all";
  const renderWorks = (again) => $$("[data-works]").forEach((box) => {
    const mode = box.dataset.works;
    let list = W;
    if (mode === "featured") list = W.filter((w) => w.featured).slice(0, +box.dataset.limit || 6);
    if (mode.startsWith("cat:")) list = W.filter((w) => w.cat === mode.slice(4));
    box.innerHTML = list.map(card).join("");
    if (box.closest(".page-touch") || !fine) $$(".work__hint", box).forEach((h) => (h.textContent = t("Відкрити кейс")));
    if (again) $$(".work", box).forEach((el) => { el.classList.add("is-in"); el.classList.toggle("is-hidden", curF !== "all" && el.dataset.cat !== curF); });
  });
  renderWorks();

  /* swap the light thumbnail for the full-length screenshot (once, when it's actually needed) */
  const loadFull = (im, cb) => {
    if (!im.dataset.full) return cb && cb();
    if (im.dataset.state === "ready") return cb && cb();
    (im._cbs = im._cbs || []).push(cb);
    if (im.dataset.state === "loading") return;
    im.dataset.state = "loading";
    const pre = new Image();
    pre.src = im.dataset.full;
    const done = () => { im.src = pre.src; im.dataset.state = "ready"; fitShift(im); im._cbs.forEach((f) => f && f()); im._cbs = []; };
    (pre.decode ? pre.decode() : Promise.resolve()).then(done, done);
  };

  const fitShift = (im) => {
    const view = im.parentElement;
    const set = () => { const s = im.offsetHeight - view.offsetHeight; im.style.setProperty("--shift", `-${Math.max(0, s)}px`); im.style.transitionDuration = Math.min(12, Math.max(3, s / 900)) + "s"; };
    im.complete ? set() : im.addEventListener("load", set, { once: true });
  };
  const fitAll = () => $$(".work__view img").forEach((im) => im.dataset.state === "ready" && fitShift(im));
  let rz;
  addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(fitAll, 200); }, { passive: true });

  /* desktop: the screenshot scrolls while hovered; the lower the cursor, the faster.
     On leave it glides back to the top. */
  {
    const st = new WeakMap();
    let cur = null, ratio = 0, raf = 0, last = 0;
    const view = (card) => card.querySelector(".work__view");
    const tick = (t) => {
      if (!cur) return;
      const s = st.get(cur), im = view(cur).querySelector("img");
      const dt = Math.min(0.05, (t - last) / 1000); last = t;
      const max = Math.max(0, im.offsetHeight - view(cur).offsetHeight);
      const speed = 40 + Math.pow(ratio, 2) * 2200;          /* px per second */
      s.pos = Math.min(max, s.pos + speed * dt);
      im.style.transform = `translateY(${-s.pos}px)`;
      cur.querySelector(".work__speed i").style.setProperty("--p", (max ? (s.pos / max) * 100 : 0) + "%");
      raf = requestAnimationFrame(tick);
    };
    const leave = (card) => {
      const s = st.get(card), im = view(card).querySelector("img");
      card.classList.remove("is-hover");
      im.style.transition = `transform ${Math.min(1.4, 0.5 + s.pos / 5000).toFixed(2)}s cubic-bezier(.2,.7,.1,1)`;
      im.style.transform = "translateY(0)";
      s.pos = 0;
      card.querySelector(".work__speed i").style.setProperty("--p", "0%");
    };
    const enter = (card) => {
      if (!st.has(card)) st.set(card, { pos: 0 });
      const im = view(card).querySelector("img");
      loadFull(im);
      const m = new DOMMatrixReadOnly(getComputedStyle(im).transform);
      st.get(card).pos = -m.m42 || 0;                              /* continue from where the glide-back is */
      im.style.transition = "none";
      card.classList.add("is-hover");
      last = performance.now();
      cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
    };
    document.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      const card = e.target.closest?.(".work");
      const ok = card && view(card) && card.querySelector(".work__frame").contains(e.target);
      const next = ok ? card : null;
      if (next !== cur) { if (cur) leave(cur); cur = next; if (cur) enter(cur); }
      if (cur) { const r = view(cur).getBoundingClientRect(); ratio = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)); }
    });
    document.addEventListener("mouseleave", () => { if (cur) { leave(cur); cur = null; } });
  }

  /* on touch screens the screenshots scroll by themselves when a card is in view */
  const pio = !fine ? new IntersectionObserver((es) => es.forEach((e) => {
    const card = e.target, im = card.querySelector(".work__view img");
    if (e.isIntersecting) loadFull(im, () => requestAnimationFrame(() => card.classList.add("is-play")));
    else card.classList.remove("is-play");
  }), { threshold: 0.6 }) : null;
  const playAll = () => pio && $$(".work").forEach((el) => pio.observe(el));
  playAll();
  langHooks.push(() => { renderWorks(true); playAll(); });

  /* filters */
  const fbox = $("[data-filters]");
  if (fbox) {
    const counts = W.reduce((a, w) => ((a[w.cat] = (a[w.cat] || 0) + 1), a), {});
    const renderF = () => (fbox.innerHTML = `<button class="filter${curF === "all" ? " is-active" : ""}" data-f="all">${t("Усі роботи")} <sup>${W.length}</sup></button>` +
      Object.keys(CATS).filter((k) => counts[k]).map((k) => `<button class="filter${curF === k ? " is-active" : ""}" data-f="${k}">${esc(cat(k))} <sup>${counts[k] || 0}</sup></button>`).join(""));
    renderF(); langHooks.push(renderF);
    const qc = new URLSearchParams(location.search).get("cat");          /* portfolio.html?cat=edu opens pre-filtered */
    if (qc && CATS[qc]) {
      curF = qc; renderF();
      $$(".work", $("[data-works]")).forEach((el) => { el.classList.toggle("is-hidden", el.dataset.cat !== qc); if (el.dataset.cat === qc) el.classList.add("is-in"); });
    }
    fbox.addEventListener("click", (e) => {
      const b = e.target.closest(".filter");
      if (!b) return;
      $$(".filter", fbox).forEach((x) => x.classList.toggle("is-active", x === b));
      const f = (curF = b.dataset.f);
      $$(".work", $("[data-works]")).forEach((el) => {
        const show = f === "all" || el.dataset.cat === f;
        el.classList.toggle("is-hidden", !show);
        if (show) { el.classList.remove("is-in"); requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add("is-in"))); }
      });
      fitAll();
    });
  }

  /* marquee & hero stack */
  $$("[data-marquee]").forEach((m) => {
    const offset = +m.dataset.marquee || 0;
    const n = Math.min(16, W.length);                     /* a light track: 16 sites per row, rows don't repeat each other */
    const list = Array.from({ length: n }, (_, i) => W[(offset + i * (W.length > 32 ? 2 : 1)) % W.length]);
    const html = list.map(L).map((w) => `<a class="marquee__item" href="case.html?p=${encodeURIComponent(w.slug)}" data-cursor="${t("Кейс")}" aria-label="${esc(w.name)}"><img src="${img(w.slug, "thumb")}" width="720" height="468" alt="${esc(w.name)}" loading="lazy" decoding="async"></a>`).join("");
    m.innerHTML = `<div class="marquee__track">${html}${html}</div>`;
  });
  const mio = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle("is-off", !e.isIntersecting)));
  $$(".marquee").forEach((m) => mio.observe(m));
  langHooks.push(() => {
    $$(".marquee__item").forEach((a) => {
      const w = L(byslug(new URLSearchParams(a.search).get("p")));
      a.dataset.cursor = t("Кейс"); a.setAttribute("aria-label", w.name); a.firstChild.alt = w.name;
    });
    $$("textPath").forEach((tp) => { if (tp._uk == null) tp._uk = tp.textContent; tp.textContent = t(tp._uk); });
  });

  /* ---------- case page ---------- */
  const caseRoot = $("[data-case]");
  if (caseRoot) {
    const slug = new URLSearchParams(location.search).get("p");
    const idx = Math.max(0, W.findIndex((w) => w.slug === slug));
    const w0 = W[idx];
    const prev = W[(idx - 1 + W.length) % W.length], next = W[(idx + 1) % W.length];
    const fillCase = () => {
    const w = L(w0);
    document.title = `${w.name} — ${w.title} | ${t("Кейс")} create.site`;
    const set = (k, v, attr) => $$(`[data-k="${k}"]`).forEach((el) => (attr ? el.setAttribute(attr, v) : (el.innerHTML = v)));
    set("name", esc(w.name)); set("title", esc(w.title)); set("cat", esc(cat(w.cat))); set("type", esc(w.type));
    set("city", esc(w.city)); set("stack", esc(w.stack)); set("task", esc(w.task)); set("solution", esc(w.solution));
    set("url", live(w.slug).replace(/^https?:\/\//, ""));
    $$("[data-k=concept]").forEach((el) => (el.hidden = !w.concept)); set("live", live(w.slug), "href");
    set("full", img(w.slug, "full"), "src"); set("mobile", img(w.slug, "mobile"), "src");
    set("full", EN() ? `${w.name} website — full page` : `Сайт ${w.name} — повна сторінка`, "alt"); set("mobile", EN() ? `${w.name} mobile version` : `Мобільна версія ${w.name}`, "alt");
    set("order", `contact.html?work=${encodeURIComponent(w.name)}`, "href");
    set("done", w.done.map((d, i) => `<li><span>0${i + 1}</span>${esc(d)}</li>`).join(""));
    const nav = (x, lbl) => `<a href="case.html?p=${encodeURIComponent(x.slug)}"><img src="${img(x.slug, "thumb")}" width="720" height="468" alt="" loading="lazy" decoding="async"><div><small>${lbl}</small><b>${esc(L(x).name)}</b></div></a>`;
    set("nav", nav(prev, t("← Попередній")) + nav(next, t("Наступний →")));
    const more = $("[data-more]");
    if (more) { more.innerHTML = W.filter((x) => x !== w0).sort((a, b) => (b.cat === w0.cat) - (a.cat === w0.cat)).slice(0, 3).map(card).join(""); fitAll(); playAll(); }
    };
    fillCase();
    langHooks.push(() => { fillCase(); $$("[data-more] .work").forEach((el) => el.classList.add("is-in")); });
    /* before / after the redesign: swap both screenshots in place */
    const baBox = $("[data-k=ba]"), bBtn = $("[data-k=beforebtn]"), sc = $(".showcase");
    if (w0.before && baBox && sc) {
      let mode = "after";
      const fullImg = $("[data-k=full]"), mobImg = $("[data-k=mobile]"), urlEl = $(".browser__url"), tag = $("[data-k=tag]");
      const swap = (im, src) => {
        if (!im || im.getAttribute("src") === src) return;
        im.style.opacity = "0";
        const pre = new Image(); pre.src = src;
        const go = () => setTimeout(() => { im.src = src; im.style.opacity = "1"; }, 150);
        (pre.decode ? pre.decode() : Promise.resolve()).then(go, go);
      };
      const setMode = (m) => {
        mode = m;
        sc.classList.toggle("is-before", m === "before");
        $$("button[data-v]", baBox).forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.v === m)));
        swap(fullImg, img(w0.slug, m === "before" ? "before" : "full"));
        swap(mobImg, img(w0.slug, m === "before" ? "before-mobile" : "mobile"));
        urlEl.textContent = m === "before" ? w0.before : live(w0.slug).replace(/^https?:\/\//, "");
        $(".browser__view").scrollTop = 0; $(".phone__screen").scrollTop = 0;
        $("[data-v=after]", baBox).textContent = t("Після: новий сайт");
        $("[data-v=before]", baBox).textContent = t("До редизайну");
        $("small", baBox).textContent = m === "before" ? `${t("Так сайт виглядав раніше")}: ${w0.before}` : t("Перемкніть, щоб порівняти зі старою версією");
        bBtn.textContent = m === "before" ? t("Показати новий сайт") : t("Як було до редизайну");
        tag.textContent = m === "before" ? t("ДО") : t("ПІСЛЯ");
      };
      baBox.hidden = false; bBtn.hidden = false;
      baBox.addEventListener("click", (e) => { const b = e.target.closest("button[data-v]"); if (b && b.dataset.v !== mode) setMode(b.dataset.v); });
      bBtn.addEventListener("click", () => { setMode(mode === "before" ? "after" : "before"); baBox.scrollIntoView({ behavior: "smooth", block: "start" }); });
      setMode("after");
      langHooks.push(() => setMode(mode));
    }
  }

  /* ---------- reveal ---------- */
  const splitWords = (el) => {
    let i = 0;
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.append(part); return; }
            const w = document.createElement("span"); w.className = "w";
            const s = document.createElement("span"); s.textContent = part; s.style.setProperty("--i", i++);
            w.append(s); frag.append(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== "BR") walk(n);
      });
    };
    walk(el);
    el.classList.add("split-words");
  };
  $$("[data-split]").forEach(splitWords);

  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  const observe = () => $$(".rv:not(.is-in), .split-words:not(.is-in)").forEach((el) => io.observe(el));
  observe();

  /* counters */
  const cio = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    const el = e.target, to = +el.dataset.count, t0 = performance.now(), dur = reduce ? 1 : 1600;
    const tick = (t) => { const p = Math.min(1, (t - t0) / dur); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 4))); if (p < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick); cio.unobserve(el);
  }), { threshold: 0.5 });
  $$("[data-count]").forEach((el) => cio.observe(el));

  /* rotator */
  $$(".rotator").forEach((r) => {
    const items = $$("span", r); let i = 0;
    items[0].classList.add("is-on");
    if (reduce) return;
    setInterval(() => {
      const cur = items[i]; i = (i + 1) % items.length;
      cur.classList.remove("is-on"); cur.classList.add("is-out");
      setTimeout(() => cur.classList.remove("is-out"), 800);
      items[i].classList.add("is-on");
    }, 2400);
  });

  /* ---------- cursor + magnetic + tilt ---------- */
  if (fine && !reduce) {
    const cur = document.createElement("div");
    cur.className = "cursor"; cur.innerHTML = "<span></span>";
    document.body.append(cur);
    let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y;
    addEventListener("mousemove", (e) => { x = e.clientX; y = e.clientY; cur.classList.add("is-on"); });
    document.addEventListener("mouseleave", () => cur.classList.remove("is-on"));
    let craf = 0;
    const loop = () => {
      cx += (x - cx) * 0.2; cy += (y - cy) * 0.2;
      cur.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      craf = Math.abs(x - cx) + Math.abs(y - cy) > 0.3 ? requestAnimationFrame(loop) : 0;
    };
    addEventListener("mousemove", () => { if (!craf) craf = requestAnimationFrame(loop); }, { passive: true });
    document.addEventListener("mouseover", (e) => {
      const big = e.target.closest("[data-cursor]");
      const link = e.target.closest("a, button, label, summary, input, select, textarea");
      cur.classList.toggle("is-big", !!big);
      cur.classList.toggle("is-link", !big && !!link);
      if (big) cur.firstChild.textContent = big.dataset.cursor;
    });

    $$(".btn--acc, .magnetic").forEach((b) => {
      b.addEventListener("mousemove", (e) => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.25}px, ${(e.clientY - r.top - r.height / 2) * 0.35}px)`;
      });
      b.addEventListener("mouseleave", () => (b.style.transform = ""));
    });

    const stack = $(".stack");
    if (stack) {
      let tx = 0, ty = 0, traf = 0, onScreen = true;
      new IntersectionObserver(([e]) => (onScreen = e.isIntersecting)).observe(stack);
      addEventListener("mousemove", (e) => {
        if (!onScreen) return;
        tx = e.clientX; ty = e.clientY;
        if (!traf) traf = requestAnimationFrame(() => {
          traf = 0;
          stack.style.transform = `rotateX(${(ty / innerHeight - 0.5) * -8}deg) rotateY(${(tx / innerWidth - 0.5) * 10}deg)`;
        });
      }, { passive: true });
    }
  }

  /* ---------- calculator ---------- */
  const calc = $("[data-calc]");
  if (calc) {
    const out = (k) => $(`[data-out="${k}"]`, document);
    const pagesIn = $("[name=pages]", calc);
    const BASE = { landing: { p: 200, d: 5, inc: 1, name: "Лендінг" }, biz: { p: 450, d: 10, inc: 5, name: "Бізнес-сайт" }, shop: { p: 900, d: 21, inc: 8, name: "Інтернет-магазин" } };
    const run = () => {
      const b0 = BASE[$("[name=type]:checked", calc).value], b = { ...b0, name: t(b0.name) };
      const pages = +pagesIn.value;
      pagesIn.min = b.inc; if (pages < b.inc) pagesIn.value = b.inc;
      const pg = +pagesIn.value;
      pagesIn.style.setProperty("--p", ((pg - pagesIn.min) / (pagesIn.max - pagesIn.min)) * 100 + "%");
      out("pages").textContent = pg;
      const extraPages = Math.max(0, pg - b.inc);
      let sum = b.p + extraPages * 35, days = b.d + Math.ceil(extraPages / 2);
      const lines = [[EN() ? `${b.name} (up to ${b.inc} ${b.inc === 1 ? "page" : "pages"})` : `${b.name} (до ${b.inc} стор.)`, b.p]];
      const mode = $("[name=mode]:checked", calc);
      if (mode && +mode.value) { sum += +mode.value; days += +mode.dataset.days || 0; lines.push([mode.dataset.name, +mode.value]); }
      if (extraPages) lines.push([EN() ? `+${extraPages} ${extraPages === 1 ? "page" : "pages"} × $35` : `+${extraPages} стор. × $35`, extraPages * 35]);
      $$("[name=opt]:checked", calc).forEach((o) => { sum += +o.value; days += +o.dataset.days || 0; lines.push([o.dataset.name, +o.value]); });
      const urgent = $("[name=urgent]", calc).checked;
      if (urgent) { const add = Math.round(sum * 0.3); sum += add; lines.push([EN() ? "Rush (+30%)" : "Терміново (+30%)", add]); days = Math.ceil(days * 0.6); }
      out("total").textContent = "$" + sum;
      out("days").textContent = EN() ? `≈ ${days} working ${days === 1 ? "day" : "days"}` : `≈ ${days} ${days % 10 === 1 && days % 100 !== 11 ? "робочий день" : days % 10 >= 2 && days % 10 <= 4 && (days % 100 < 10 || days % 100 >= 20) ? "робочі дні" : "робочих днів"}`;
      out("lines").innerHTML = lines.map(([n, p]) => `<li><span>${esc(n)}</span><b>$${p}</b></li>`).join("");
      const summary = EN()
        ? `${mode && +mode.value ? "Redesign" : "New website"}: ${b.name}, ${pg} ${pg === 1 ? "page" : "pages"}; ${lines.slice(1).map((l) => l[0]).join(", ") || "no add-ons"}; ≈ $${sum}`
        : `${mode && +mode.value ? "Редизайн" : "Новий сайт"}: ${b.name}, ${pg} стор.; ${lines.slice(1).map((l) => l[0]).join(", ") || "без доповнень"}; ≈ $${sum}`;
      out("cta").href = `contact.html?calc=${encodeURIComponent(summary)}`;
    };
    calc.addEventListener("input", run);
    run(); langHooks.push(run);
  }

  /* ---------- forms ---------- */
  const params = new URLSearchParams(location.search);
  $$("[data-form]").forEach((form) => {
    const msg = $("[name=message]", form);
    if (msg) {
      const redesign = params.get("mode") === "redesign" || /^(Редизайн|Redesign)/.test(params.get("calc") || "");
      if (redesign) $$("[name=task]", form).forEach((r) => (r.checked = r.value.startsWith("Редизайн")));
      if (params.get("plan")) $$("[name=type]", form).forEach((r) => { if (r.value.startsWith(params.get("plan"))) r.checked = true; });
      let pre = "";
      const prefill = () => {
        if (msg.value && msg.value !== pre) return;              /* the visitor already typed something */
        let v = "";
        if (params.get("mode") === "redesign") v = t("Мій поточний сайт: ");
        if (params.get("calc")) v = `${t("Розрахунок з калькулятора:")} ${params.get("calc")}`;
        if (params.get("work")) v = EN() ? `I'd like a website like “${params.get("work")}”. ` : `Хочу сайт у стилі «${params.get("work")}». `;
        if (params.get("plan")) v = EN() ? `I'm interested in the “${t(params.get("plan"))}” plan. ` : `Цікавить пакет «${params.get("plan")}». `;
        if (v) msg.value = pre = v;
      };
      prefill(); langHooks.push(prefill);
    }
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const data = {};
      fd.forEach((v, k) => (data[k] = data[k] ? data[k] + ", " + v : v));
      if (!data.name || !data.contact) { $("[name=contact]", form)?.focus(); return; }
      const text = [
        "Нова заявка з сайту " + (C.brand || ""),
        `Ім'я: ${data.name}`, `Контакт: ${data.contact}`,
        data.task && `Задача: ${data.task}`, data.type && `Тип сайту: ${data.type}`, data.budget && `Бюджет: ${data.budget}`,
        data.niche && `Ніша: ${data.niche}`, data.message && `Коментар: ${data.message}`
      ].filter(Boolean).join("\n");
      const btn = $("button[type=submit]", form);
      if (btn) { btn.disabled = true; btn.style.opacity = ".6"; }
      let ok = false;
      if (C.formEndpoint) {
        try {
          const r = await fetch(C.formEndpoint, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ ...data, _subject: "Заявка з сайту", text }) });
          ok = r.ok;
        } catch (err) { ok = false; }
      }
      if (!ok) location.href = `mailto:${C.email}?subject=${encodeURIComponent("Заявка на сайт — " + data.name)}&body=${encodeURIComponent(text)}`;
      form.classList.add("is-sent");
    });
  });

  /* before / after slider */
  $$("[data-ba]").forEach((ba) => {
    const set = (x) => ba.style.setProperty("--x", Math.max(0, Math.min(100, x)) + "%");
    const fromEvent = (e) => { const r = ba.getBoundingClientRect(); set(((e.clientX - r.left) / r.width) * 100); };
    let drag = false;
    ba.addEventListener("pointerenter", (e) => { if (e.pointerType !== "touch") ba.classList.remove("is-anim"); });
    ba.addEventListener("pointermove", (e) => { if (e.pointerType !== "touch" || drag) fromEvent(e); });
    ba.addEventListener("pointerdown", (e) => { drag = true; ba.classList.remove("is-anim"); fromEvent(e); });
    addEventListener("pointerup", () => (drag = false));
    ba.addEventListener("pointerleave", (e) => { if (e.pointerType !== "touch") { ba.classList.add("is-anim"); set(50); } });
    const hio = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting) return;
      hio.disconnect();
      ba.classList.add("is-anim"); set(78);
      setTimeout(() => set(22), 700);
      setTimeout(() => set(50), 1400);
    }, { threshold: 0.6 });
    hio.observe(ba);
  });

  /* off-screen sections render lazily, so re-align a #hash target once the page has settled */
  if (location.hash.length > 1) {
    const t = document.getElementById(location.hash.slice(1));
    if (t) addEventListener("load", () => setTimeout(() => t.scrollIntoView({ block: "start" }), 120));
  }

  /* smooth anchors offset handled by CSS scroll-margin */
  $$("section[id]").forEach((s) => (s.style.scrollMarginTop = "90px"));

  /* ---------- language switch ---------- */
  const tplEl = document.createElement("template");
  const fill = (u, html) => {
    tplEl.innerHTML = html.replace(/\{(\d+)\}/g, '<i data-ph="$1"></i>');
    const frag = tplEl.content;
    $$("i[data-ph]", frag).forEach((i) => { const n = u.phs[+i.dataset.ph]; n ? i.replaceWith(n) : i.remove(); });
    u.el.replaceChildren(frag);
    if (u.el.hasAttribute("data-split")) splitWords(u.el);
  };
  const ATTRS = ["placeholder", "aria-label", "alt", "title", "data-cursor", "data-name"];
  const attrOrig = new WeakMap();
  const DYN = "[data-works],[data-more],[data-filters],[data-marquee],[data-k]";
  const applyAttrs = () => {
    const A = D().a || {};
    $$(ATTRS.map((a) => `[${a}]`).join(",")).forEach((el) => {
      if (el.closest(DYN)) return;
      let o = attrOrig.get(el);
      if (!o) { o = {}; ATTRS.forEach((a) => el.hasAttribute(a) && (o[a] = el.getAttribute(a))); attrOrig.set(el, o); }
      for (const a in o) el.setAttribute(a, EN() ? A[o[a]] || o[a] : o[a]);
    });
  };
  const head0 = { title: document.title, desc: $('meta[name="description"]')?.content };
  const applyHead = () => {
    const A = D().a || {};
    if (!caseRoot) document.title = EN() ? A[head0.title] || head0.title : head0.title;
    const m = $('meta[name="description"]'); if (m && head0.desc) m.content = EN() ? A[head0.desc] || head0.desc : head0.desc;
  };
  /* the element at ~1/3 of the screen keeps its exact position while the text around it changes */
  const getAnchor = () => {
    const el = document.elementFromPoint(innerWidth / 2, innerHeight * 0.35);
    if (!el || el === document.documentElement || el === document.body || el.closest(".header")) return null;
    const R = el.closest("[data-works],[data-more],[data-filters]");
    if (R) {
      let c = el; while (c.parentElement !== R) c = c.parentElement;
      const i = [...R.children].indexOf(c);
      return { get: () => R.children[i] || R, top: c.getBoundingClientRect().top };
    }
    const a = el.closest("[data-i18n]") || el;
    return { get: () => a, top: a.getBoundingClientRect().top };
  };
  const apply = (keep) => {
    const an = keep && getAnchor();
    document.documentElement.lang = lang;
    units.forEach((u) => fill(u, EN() ? (D().u && D().u[u.id]) || u.uk : u.uk));
    applyAttrs(); applyHead();
    langHooks.forEach((f) => f());
    $$("[data-lang]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
    if (an) { const d = an.get().getBoundingClientRect().top - an.top; if (Math.abs(d) > 0.5) scrollTo({ top: scrollY + d, behavior: "instant" }); }
    measure();
    document.documentElement.classList.remove("i18n-wait");
    document.dispatchEvent(new CustomEvent("langchange", { detail: lang }));
  };
  const loadDict = (cb) => {
    if (window.I18N) return cb();
    (window.__i18nq = window.__i18nq || []).push(cb);
    if (!$('script[src*="js/i18n.js"]')) {
      const sc = document.createElement("script");
      sc.src = "js/i18n.js?v=11";
      sc.onerror = () => { lang = "uk"; document.documentElement.classList.remove("i18n-wait"); };
      document.head.append(sc);
    }
  };
  const setLang = (l) => {
    if (l === lang) return;
    store("lang", l);
    const u = new URL(location.href);
    if (u.searchParams.has("lang")) { u.searchParams.set("lang", l); history.replaceState(history.state, "", u); }
    const go = () => { lang = l; apply(true); };
    l === "en" ? loadDict(go) : go();
  };
  document.addEventListener("click", (e) => { const b = e.target.closest("[data-lang]"); if (b) setLang(b.dataset.lang); });
  /* warm the dictionary up when the visitor is about to switch */
  document.addEventListener("pointerover", (e) => { if (lang === "uk" && e.target.closest?.('[data-lang="en"]')) loadDict(() => {}); });
  if (EN()) loadDict(() => apply(false));
  else $$("[data-lang]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
})();
