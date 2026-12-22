(() => {
  const t = (en, es) => (document.documentElement.lang === "es" ? es : en);
  const $ = (q) => document.querySelector(q), all = (q) => [...document.querySelectorAll(q)];
  const el = (tag, text, href, cls) => { const e = document.createElement(tag); e.textContent = text; if (href) e.href = href; if (cls) e.className = cls; return e; };

  // Limited-time deal: gone once the date passes
  if (!SITE.dealOn()) { $(".deal--now").remove(); $(".now").textContent = t("See if we clean there.", "Vea si llegamos."); }

  // ZIP check
  const form = $("#zip"), input = $("#zip-in"), out = $("#zip-out");
  const start = [...out.childNodes];
  input.addEventListener("input", () => { input.value = input.value.replace(/\D/g, "").slice(0, 5); input.removeAttribute("aria-invalid"); out.replaceChildren(...start); });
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
      const say = t(`${r ? r.town : zip} is a little farther than we usually go. Give us a call and we’ll get you an answer right away.`, `${r ? r.town : zip} queda un poco más lejos de lo normal. Llámenos y le contestamos de inmediato.`);
      out.replaceChildren(el("p", say, null, "zip__say"), el("a", t("Call 669-888-5698", "Llame al 669-888-5698"), "tel:+16698885698", "btn btn--quiet"));
    }
  });

  // The house: tap a room, it gets clean. All four earn the ribbon.
  const done = new Set(), score = $("#score"), house = $(".stage");
  const clean = (k) => {
    done.add(k);
    $(`.rm[data-room="${k}"]`).classList.add("is-clean");
    all(".hit").forEach((b) => { b.setAttribute("aria-pressed", String(done.has(b.dataset.room))); b.classList.toggle("is-on", b.dataset.room === k); });
    all(".tasks").forEach((t) => { t.hidden = t.dataset.tasks !== k; });
    score.hidden = false;
    if (done.size === 4) { house.classList.add("is-won"); score.replaceChildren(t("All four clean. That’s first prize. ", "Los cuatro limpios. Primer lugar. "), el("a", t("Now do mine", "Ahora mi casa"), "quote.html")); }
    else score.textContent = t(`${done.size} of 4 rooms clean`, `${done.size} de 4 cuartos limpios`);
  };
  all(".hit").forEach((b) => b.addEventListener("click", () => clean(b.dataset.room)));
  house.classList.add("is-live");
  clean("kitchen");

  // Phone bar: shows once the first screen is gone
  const bar = $(".bar");
  new IntersectionObserver(([e]) => { bar.hidden = e.isIntersecting; }, { rootMargin: "-120px 0px 0px" }).observe($(".hero"));
})();
