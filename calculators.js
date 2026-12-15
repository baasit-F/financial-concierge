// ===== Ben's calculators =====
// /life-insurance-calculator: life insurance needs worksheet (the worksheet Ben uses with clients)
// /retirement-calculator:     retirement income gap / portfolio reliance
// Everything is calculated in the browser. Nothing is saved or sent.
// "Get a quote" buttons link to the /quote form with the result in the URL (?estimate=...).
(function () {
  const $ = (id) => document.getElementById(id);
  const set = (id, t) => { const el = $(id); if (el) el.textContent = t; };
  const num = (v) => {
    const n = parseFloat(String(v == null ? "" : v).replace(/[^0-9.]/g, ""));
    return isFinite(n) && n > 0 ? n : 0;
  };
  const money = (n) => "$" + Math.round(n).toLocaleString("en-US");
  const pct = (n) => (isFinite(n) ? n : 0).toFixed(2) + "%";
  const fmtInput = (el, whole) => {
    if (!el.value.trim()) return;
    const n = num(el.value);
    el.value = whole ? String(Math.round(n)) : n.toLocaleString("en-US", { maximumFractionDigits: 2 });
  };
  const params = new URLSearchParams(location.search);
  const quoteUrl = (interest, estimate) =>
    "/quote?" + new URLSearchParams({ interest, estimate }).toString();

  // ---------- Printing (shared) ----------
  const today = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
  document.querySelectorAll("#ws-date, .ws-date2").forEach((el) => (el.textContent = today));
  function setupPrint(render) {
    document.querySelectorAll("button[data-print]").forEach((b) =>
      b.addEventListener("click", () => {
        render();
        // Add the phone number to the printout once one is confirmed in script.js
        if (typeof SITE !== "undefined" && SITE.hasPhone)
          document.querySelectorAll(".ws-contact").forEach((el) => (el.textContent = `${SITE.prettyPhone} · ${SITE.leadEmail}`));
        document.body.dataset.print = b.dataset.print;
        window.print();
      })
    );
    window.addEventListener("afterprint", () => delete document.body.dataset.print);
  }

  // ---------- Life insurance needs ----------
  if ($("life-calc")) {
    const FIELDS = ["income", "years", "mortgage", "mortgageYears", "debts", "finalExpenses", "other", "education", "children", "assets", "insurance"];
    const WHOLE = ["years", "mortgageYears", "children"];
    const lf = (k) => $("lc-" + k);

    const calc = () => {
      const v = {};
      FIELDS.forEach((k) => (v[k] = num(lf(k).value)));
      const income = v.income * v.years;
      const mortgage = v.mortgage;
      const other = v.debts + v.finalExpenses + v.other;
      const education = v.education * v.children;
      const assets = v.assets + v.insurance;
      const expenses = income + mortgage + other + education;
      return { v, income, mortgage, other, education, assets, expenses, need: Math.max(0, expenses - assets) };
    };

    const render = () => {
      const r = calc(), v = r.v;
      set("lc-incomeTotal", money(r.income));
      set("lc-mortgageTotal", money(r.mortgage));
      set("lc-otherTotal", money(r.other));
      set("lc-educationTotal", money(r.education));
      set("lc-assetsTotal", money(r.assets));
      set("lc-sum-income", money(r.income));
      set("lc-sum-mortgage", money(r.mortgage));
      set("lc-sum-other", money(r.other));
      set("lc-sum-education", money(r.education));
      set("lc-expensesTotal", money(r.expenses));
      set("lc-sum-assets", "−" + money(r.assets));
      set("lc-result", money(r.need));
      set("lc-live-amount", money(r.need));
      $("calc-cta").href = quoteUrl("Life Insurance for my family", money(r.need));
      // printable worksheet
      set("ws-incomeInputs", `${money(v.income)} × ${v.years} yrs`);
      set("ws-income", money(r.income));
      set("ws-mortgage", money(v.mortgage));
      set("ws-mortgageYears", v.mortgageYears ? v.mortgageYears + " yrs" : "—");
      set("ws-debts", money(v.debts));
      set("ws-final", money(v.finalExpenses));
      set("ws-other", money(v.other));
      set("ws-otherTotal", money(r.other));
      set("ws-eduInputs", `${money(v.education)} × ${v.children}`);
      set("ws-education", money(r.education));
      set("ws-expenses", money(r.expenses));
      set("ws-assets", money(v.assets));
      set("ws-insurance", money(v.insurance));
      set("ws-assetsTotal", money(r.assets));
      set("ws-needed", money(r.need));
      set("ws-name", $("lc-name").value.trim() || "________________________");
    };

    FIELDS.forEach((k) => {
      const el = lf(k);
      // Prefill from the URL (the chat assistant links here with the visitor's answers)
      if (params.has(k)) { el.value = params.get(k); fmtInput(el, WHOLE.includes(k)); }
      el.addEventListener("input", render);
      el.addEventListener("blur", () => { fmtInput(el, WHOLE.includes(k)); render(); });
    });
    $("lc-name").addEventListener("input", render);
    $("lc-clear").addEventListener("click", () => {
      FIELDS.forEach((k) => (lf(k).value = ""));
      $("lc-name").value = "";
      render();
      lf("income").focus();
    });

    // Mobile: a small live total while the worksheet is on screen and the summary isn't
    if ("IntersectionObserver" in window) {
      const live = $("lc-live");
      const seen = { form: false, summary: false };
      const io = new IntersectionObserver((entries) => {
        entries.forEach((e) => (seen[e.target.id === "life-calc" ? "form" : "summary"] = e.isIntersecting));
        live.classList.toggle("is-on", seen.form && !seen.summary);
      });
      io.observe($("life-calc"));
      io.observe($("lc-summary"));
    }

    setupPrint(render);
    render();
  }

  // ---------- Retirement income gap ----------
  if ($("retire-calc")) {
    const DEFAULTS = { spending: 50000, outside: 20000, portfolio: 750000 };
    const rf = (k) => $("rc-" + k);

    const calc = () => {
      const A = num(rf("spending").value), B = num(rf("outside").value), D = num(rf("portfolio").value);
      const gap = Math.max(0, A - B);
      return { A, B, D, gap, withdrawal: D > 0 ? (gap / D) * 100 : 0, reliance: A > 0 ? (gap / A) * 100 : 0 };
    };
    const render = () => {
      const r = calc();
      const wd = r.D > 0 ? pct(r.withdrawal) : "—";
      set("rc-gap", money(r.gap));
      set("rc-withdrawal", wd);
      set("rc-reliance", pct(r.reliance));
      $("rc-bar").style.width = Math.min(100, r.reliance) + "%";
      set("rc-coverage", r.A > 0
        ? `${pct(r.reliance)} of your spending relies on your portfolio; ${money(Math.min(r.A, r.B))} is covered by outside income.`
        : "Enter your expected yearly spending to see your results.");
      $("rc-cta").href = quoteUrl("Long-Term Care", `Retirement income gap: ${money(r.gap)}/yr (portfolio reliance ${pct(r.reliance)})`);
      set("wr-spending", money(r.A));
      set("wr-outside", money(r.B));
      set("wr-gap", money(r.gap));
      set("wr-portfolio", money(r.D));
      set("wr-withdrawal", wd);
      set("wr-reliance", pct(r.reliance));
    };
    const reset = () => {
      Object.entries(DEFAULTS).forEach(([k, v]) => (rf(k).value = v.toLocaleString("en-US")));
      render();
    };
    Object.keys(DEFAULTS).forEach((k) => {
      const el = rf(k);
      el.addEventListener("input", render);
      el.addEventListener("blur", () => { fmtInput(el); render(); });
    });
    $("rc-reset").addEventListener("click", reset);
    setupPrint(render);
    reset();
  }
})();
