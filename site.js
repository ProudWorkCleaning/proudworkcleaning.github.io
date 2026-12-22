(() => {
  const ES = document.documentElement.lang === "es", t = (en, es) => (ES ? es : en);
  const $ = (q) => document.querySelector(q), all = (q) => [...document.querySelectorAll(q)];
  const el = (tag, text, href, cls) => { const e = document.createElement(tag); e.textContent = text; if (href) e.href = href; if (cls) e.className = cls; return e; };
  const svg = (tag, at, into) => { const e = document.createElementNS("http://www.w3.org/2000/svg", tag); for (const k in at) e.setAttribute(k, at[k]); if (into) into.append(e); return e; };
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Limited-time deal: gone once the date passes
  if (!SITE.dealOn()) { $(".deal--now").remove(); $(".now").remove(); }

  // ---- Set up your house
  const KIND = {
    regular: [t("regular clean", "limpieza regular"), t("Weekly, every two weeks or monthly, after a first deep clean.", "Cada semana, cada dos semanas o cada mes, después de una primera limpieza profunda.")],
    deep: [t("deep clean", "limpieza profunda"), t("For a first visit, or when it’s been a while. We scrub off built-up dirt.", "Para la primera visita, o si ya pasó tiempo. Tallamos la mugre pegada.")],
    moveout: [t("move-out clean", "limpieza por mudanza"), t("For an empty house, ready for the next people.", "Para una casa vacía, lista para los que siguen.")],
    construction: [t("post-construction clean", "limpieza post-construcción"), t("For a new or remodeled house. Tape, sawdust and scraps gone.", "Para casa nueva o remodelada. Quitamos cinta, aserrín y sobrantes.")],
  };
  const MAX = { beds: 5, baths: 4 }, my = { kind: "deep", beds: 3, baths: 2, zip: "" };
  const count = (k) => my[k] + (my[k] === MAX[k] ? "+" : "");
  const WALL = { bed: ["h-sky", "h-tail"], bath: ["h-mid", "h-tail"], kitchen: ["h-sun2", "h-ink"], living: ["h-pale", "h-sun"] };
  const U = 522, RH = 252, G = 16, build = $("#build"), prize = $("#prize"), seen = new Map();
  // computers have room for a tall house, phones get a wide one
  const tall = matchMedia("(min-width: 64.01rem)");
  const TALL = { 4: [2, 2], 5: [2, 2, 1], 6: [2, 2, 2], 7: [2, 2, 2, 1], 8: [2, 2, 2, 2], 9: [3, 2, 2, 2], 10: [3, 3, 2, 2], 11: [3, 3, 3, 2] };
  const WIDE = { 4: [2, 2], 5: [3, 2], 6: [3, 3], 7: [3, 2, 2], 8: [3, 3, 2], 9: [3, 3, 3], 10: [4, 3, 3], 11: [4, 4, 3] };
  const shell = svg("g", {}, build), inside = svg("g", {}, build);
  let shown = "";

  function draw() {
    // ground floor first, then beds and baths take turns going up
    const list = ["living0", "kitchen0", "bath0"], b = [], w = [];
    for (let i = 0; i < my.beds; i++) b.push("bed" + i);
    for (let i = 1; i < my.baths; i++) w.push("bath" + i);
    while (b.length || w.length) { if (b.length) list.push(b.shift()); if (b.length) list.push(b.shift()); if (w.length) list.push(w.shift()); }
    const [VW, VH] = tall.matches ? [1400, 1500] : [1800, 1190], rows = (tall.matches ? TALL : WIDE)[list.length], cols = rows[0], W = cols * U + (cols + 1) * G, HB = rows.length * (RH + G) + G, roof = W * (tall.matches ? 0.22 : 0.15);
    const s = Math.min((VW - 20) / (W + 120), (VH - 150) / (HB + roof)), X = VW / 2 - (W * s) / 2, Y = VH - HB * s;
    $(".house").setAttribute("viewBox", `0 0 ${VW} ${VH}`);
    build.setAttribute("transform", `translate(${X} ${Y}) scale(${s})`);
    prize.setAttribute("transform", `translate(${VW / 2 - 150} ${Y - roof * s * 0.5 - 150}) scale(1.5)`);
    shell.replaceChildren();
    svg("rect", { class: "h-ink", x: W * 0.76, y: -roof * 0.95, width: 84, height: roof }, shell); svg("rect", { class: "h-tail", x: W * 0.76 - 12, y: -roof * 0.95 - 10, width: 108, height: 24, rx: 4 }, shell);
    svg("path", { class: "h-blue", d: `M${W / 2} ${-roof - 14}L${W + 60} -10V6H-60V-10Z` }, shell); svg("rect", { class: "h-tail", x: -60, y: -12, width: W + 120, height: 18 }, shell);
    svg("rect", { class: "h-ink", x: 0, y: 0, width: W, height: HB }, shell);
    const live = new Set(); let n = 0;
    rows.forEach((c, r) => {
      const wide = (W - (c + 1) * G) / c, y = HB - (r + 1) * (RH + G);
      for (let i = 0; i < c; i++, n++) {
        const id = list[n], type = id.replace(/\d/, ""), key = `${my.kind}|${Math.round(wide)}`; live.add(id);
        let g = seen.get(id); const fresh = !g;
        if (fresh) { g = svg("g", { class: "rm" }, inside); if (shown) g.classList.add("is-new"); seen.set(id, g); }
        g.style.transform = `translate(${G + i * (wide + G)}px, ${y}px)`; g.style.setProperty("--i", n);
        if (g.dataset.key !== key) {
          const newKind = !g.dataset.key || !g.dataset.key.startsWith(my.kind + "|"); g.dataset.key = key;
          const box = svg("svg", { width: wide, height: RH, viewBox: `0 0 ${wide} ${RH}`, overflow: "hidden" }), mid = (wide - U) / 2, bare = my.kind === "moveout" || my.kind === "construction";
          const use = (h, into) => svg("use", { href: h, x: mid, width: U, height: RH }, into);
          svg("rect", { class: WALL[type][0], width: wide, height: RH }, box); if (type === "bath") svg("rect", { width: wide, height: 120, fill: "url(#tiles)" }, box);
          svg("rect", { class: WALL[type][1], y: 222, width: wide, height: 30 }, box); use(`#a-${type}${bare ? "-e" : ""}`, box);
          const mess = svg("g", { class: "mess" }, box); svg("rect", { class: "film film--" + my.kind, width: wide, height: RH }, mess); use(`#m-${my.kind}-${type}`, mess); if (my.kind === "deep" || my.kind === "moveout") svg("use", { href: "#web", width: 80, height: 80 }, mess);
          g.replaceChildren(box); if (newKind) g.classList.remove("is-clean");
        }
      }
    });
    for (const [id, g] of seen) if (!live.has(id)) { g.remove(); seen.delete(id); }
    shown = my.kind;
  }

  const flip = $(".flip"); let timer;
  const view = (v) => { clearTimeout(timer); flip.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.view === v))); seen.forEach((g) => g.classList.toggle("is-clean", v === "after")); };
  const play = (wait) => { if (still) return view("after"); clearTimeout(timer); flip.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.view === "before"))); timer = setTimeout(() => view("after"), wait); };
  flip.hidden = false; flip.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) view(b.dataset.view); });

  const s = (n) => (n === "1" ? "" : "s"), planZip = $("#plan-zip"), planOut = $("#plan-out");
  function write() {
    const beds = count("beds"), baths = count("baths"), place = SITE.check(my.zip);
    const deal = my.kind === "regular" ? t("10% off, repeat visits", "10% menos, visitas regulares") : SITE.dealOn() && t(`$20 off, first clean by ${SITE.dealText}`, `$20 menos, primera limpieza, hasta el ${SITE.dealText}`);
    const lines = [t(`Hi, I'd like a flat price for a ${KIND[my.kind][0]}.`, `Hola, quiero un precio fijo para una ${KIND[my.kind][0]}.`), t(`${beds} bedroom${s(beds)}, ${baths} bathroom${s(baths)}.`, `${beds} recámara${s(beds)}, ${baths} baño${s(baths)}.`), my.zip.length === 5 && `${t("ZIP", "Código postal")}: ${my.zip}${place ? ` (${place.town})` : ""}.`, deal && `${t("Deal", "Oferta")}: ${deal}.`].filter(Boolean);
    $("#msg").textContent = lines.join(" "); $("#send").href = `sms:+16698885698?&body=${encodeURIComponent(lines.join("\n"))}`;
    const q = new URLSearchParams({ kind: my.kind, beds, baths }); if (my.zip.length === 5) q.set("zip", my.zip); $("#more").href = "quote.html?" + q;
    $("#about").textContent = KIND[my.kind][1];
    planOut.textContent = my.zip.length < 5 ? "" : place && place.yes ? t(`Yes, we clean in ${place.town}`, `Sí, limpiamos en ${place.town}`) : t("A bit far. Text us and ask", "Un poco lejos. Pregúntenos");
    for (const k in MAX) { $(`#n-${k}`).textContent = count(k); $(`[data-step="${k}"][data-by="-1"]`).disabled = my[k] === 1; $(`[data-step="${k}"][data-by="1"]`).disabled = my[k] === MAX[k]; }
  }
  const digits = (i) => (i.value = i.value.replace(/\D/g, "").slice(0, 5));
  $("#plan").addEventListener("submit", (e) => e.preventDefault());
  all("[name=kind]").forEach((r) => r.addEventListener("change", () => { my.kind = r.value; write(); draw(); play(900); }));
  all("[data-step]").forEach((b) => b.addEventListener("click", () => { my[b.dataset.step] += +b.dataset.by; write(); draw(); play(700); }));
  planZip.addEventListener("input", () => { my.zip = digits(planZip); write(); });
  // the browser can bring back old answers after "back"
  addEventListener("pageshow", () => { const k = $("[name=kind]:checked"); const back = k.value !== my.kind; my.kind = k.value; my.zip = digits(planZip); write(); if (back) { draw(); play(900); } });
  tall.addEventListener("change", draw);
  write(); draw(); play(3000);

  // ---- New build: slide between before and after
  $(".wipe input").addEventListener("input", (e) => $(".wipe").style.setProperty("--cut", e.target.value + "%"));

  // ---- ZIP check
  const form = $("#zip"), input = $("#zip-in"), out = $("#zip-out"), start = [...out.childNodes];
  input.addEventListener("input", () => { digits(input); input.removeAttribute("aria-invalid"); out.replaceChildren(...start); });
  addEventListener("pageshow", () => { if (/^\d{5}$/.test(input.value)) form.requestSubmit(); });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const zip = input.value;
    if (!/^\d{5}$/.test(zip)) { input.setAttribute("aria-invalid", "true"); out.replaceChildren(el("p", t("A ZIP code is 5 numbers, like 93635.", "El código postal son 5 números, como 93635."))); input.focus(); return; }
    const r = SITE.check(zip);
    if (r && r.yes) {
      const days = el("div", "", null, "days");
      SITE.days(3).forEach((d) => days.append(el("a", d.short, `quote.html?zip=${zip}&day=${d.key}`, "btn btn--quiet")));
      out.replaceChildren(el("p", t(`Yes, we clean in ${r.town}. Which day do you want to ask for?`, `Sí, limpiamos en ${r.town}. ¿Qué día quiere pedir?`), null, "zip__say"), days);
    } else {
      const who = r ? r.town : zip;
      out.replaceChildren(el("p", t(`${who} is a little farther than we usually go. Give us a call and we’ll get you an answer right away.`, `${who} queda un poco más lejos de lo normal. Llámenos y le contestamos de inmediato.`), null, "zip__say"), el("a", t("Call 669-888-5698", "Llame al 669-888-5698"), "tel:+16698885698", "btn btn--quiet"));
    }
  });

  // Phone bar: shows once the first screen is gone
  const bar = $(".bar");
  new IntersectionObserver(([e]) => { bar.hidden = e.isIntersecting; }, { rootMargin: "-120px 0px 0px" }).observe($(".hero"));
})();
