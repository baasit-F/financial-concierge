// ===== Ben's calculators =====
// 1. Life insurance needs worksheet (based on the worksheet Ben uses with clients)
// 2. Retirement income gap / portfolio reliance
// Everything is calculated in the browser. Nothing is saved or sent.
(function () {
  const $ = (id) => document.getElementById(id);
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

  // ---------- Tabs ----------
  const tabs = [$("tab-life"), $("tab-retire")];
  function showTab(name) {
    tabs.forEach((t) => {
      const on = t.id === "tab-" + name;
      t.classList.toggle("is-active", on);
      t.setAttribute("aria-selected", on);
      t.tabIndex = on ? 0 : -1;
      $(t.getAttribute("aria-controls")).hidden = !on;
    });
  }
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => showTab(t.id.slice(4)));
    t.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      const next = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
      next.focus();
      showTab(next.id.slice(4));
    });
  });

  // ---------- Life insurance needs ----------
  const LIFE_FIELDS = ["income", "years", "mortgage", "mortgageYears", "debts", "finalExpenses", "other", "education", "children", "assets", "insurance"];
  const WHOLE = ["years", "mortgageYears", "children"];
  const lf = (k) => $("lc-" + k);

  function lifeCalc() {
    const v = {};
    LIFE_FIELDS.forEach((k) => (v[k] = num(lf(k).value)));
    const income = v.income * v.years;
    const mortgage = v.mortgage;
    const other = v.debts + v.finalExpenses + v.other;
    const education = v.education * v.children;
    const assets = v.assets + v.insurance;
    const expenses = income + mortgage + other + education;
    const need = Math.max(0, expenses - assets);
    return { v, income, mortgage, other, education, assets, expenses, need };
  }

  function renderLife() {
    const r = lifeCalc();
    const set = (id, t) => { const el = $(id); if (el) el.textContent = t; };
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

    // printable worksheet
    const v = r.v;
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
    const name = $("lc-name").value.trim();
    set("ws-name", name || "________________________");
    return r;
  }

  LIFE_FIELDS.forEach((k) => {
    const el = lf(k);
    el.addEventListener("input", renderLife);
    el.addEventListener("blur", () => { fmtInput(el, WHOLE.includes(k)); renderLife(); });
  });
  $("lc-name").addEventListener("input", renderLife);
  $("lc-clear").addEventListener("click", () => {
    LIFE_FIELDS.forEach((k) => (lf(k).value = ""));
    $("lc-name").value = "";
    renderLife();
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

  // "Get a quote for this amount" pre-fills the quote form
  function sendToQuote(estimate) {
    const est = $("estimate-field");
    if (est) est.value = estimate;
    const radio = document.querySelector('input[name="Interested In"][value^="Life Insurance"]');
    if (radio) { radio.checked = true; radio.dispatchEvent(new Event("change", { bubbles: true })); }
  }
  $("calc-cta").addEventListener("click", () => sendToQuote($("lc-result").textContent));

  // ---------- Retirement income gap ----------
  const RC_DEFAULTS = { spending: 50000, outside: 20000, portfolio: 750000 };
  const rf = (k) => $("rc-" + k);

  function retireCalc() {
    const A = num(rf("spending").value);
    const B = num(rf("outside").value);
    const D = num(rf("portfolio").value);
    const gap = Math.max(0, A - B);
    const withdrawal = D > 0 ? (gap / D) * 100 : 0;
    const reliance = A > 0 ? (gap / A) * 100 : 0;
    return { A, B, D, gap, withdrawal, reliance };
  }
  function renderRetire() {
    const r = retireCalc();
    $("rc-gap").textContent = money(r.gap);
    $("rc-withdrawal").textContent = r.D > 0 ? pct(r.withdrawal) : "—";
    $("rc-reliance").textContent = pct(r.reliance);
    $("rc-bar").style.width = Math.min(100, r.reliance) + "%";
    $("rc-coverage").textContent = r.A > 0
      ? `${pct(r.reliance)} of your spending relies on your portfolio; ${money(Math.min(r.A, r.B))} is covered by outside income.`
      : "Enter your expected yearly spending to see your results.";
    $("wr-spending").textContent = money(r.A);
    $("wr-outside").textContent = money(r.B);
    $("wr-gap").textContent = money(r.gap);
    $("wr-portfolio").textContent = money(r.D);
    $("wr-withdrawal").textContent = r.D > 0 ? pct(r.withdrawal) : "—";
    $("wr-reliance").textContent = pct(r.reliance);
    return r;
  }
  function resetRetire() {
    Object.entries(RC_DEFAULTS).forEach(([k, v]) => (rf(k).value = v.toLocaleString("en-US")));
    renderRetire();
  }
  Object.keys(RC_DEFAULTS).forEach((k) => {
    const el = rf(k);
    el.addEventListener("input", renderRetire);
    el.addEventListener("blur", () => { fmtInput(el); renderRetire(); });
  });
  $("rc-reset").addEventListener("click", resetRetire);
  $("rc-cta").addEventListener("click", () => {
    const r = retireCalc();
    const est = $("estimate-field");
    if (est) est.value = `Retirement income gap: ${money(r.gap)}/yr (portfolio reliance ${pct(r.reliance)})`;
    const radio = document.querySelector('input[name="Interested In"][value="Long-Term Care"]');
    if (radio) { radio.checked = true; radio.dispatchEvent(new Event("change", { bubbles: true })); }
  });

  // ---------- Printing ----------
  const today = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
  $("ws-date").textContent = today;
  document.querySelectorAll(".ws-date2").forEach((el) => (el.textContent = today));
  function syncPhone() {
    const p = document.querySelector("[data-phone]");
    const txt = p ? p.textContent.replace(/^Call\s*/i, "").trim() : "";
    document.querySelectorAll(".ws-phone").forEach((el) => (el.textContent = txt));
  }
  document.querySelectorAll("button[data-print]").forEach((b) =>
    b.addEventListener("click", () => {
      (b.dataset.print === "life" ? renderLife : renderRetire)();
      syncPhone();
      document.body.dataset.print = b.dataset.print;
      window.print();
    })
  );
  window.addEventListener("afterprint", () => delete document.body.dataset.print);

  renderLife();
  resetRetire();

  // Used by the chat assistant
  window.BenCalc = {
    showTab,
    setLife(values) {
      Object.entries(values).forEach(([k, v]) => {
        const el = lf(k);
        if (el) el.value = WHOLE.includes(k) ? String(v) : Number(v).toLocaleString("en-US");
      });
      return renderLife();
    },
    lifeResult: () => $("lc-result").textContent,
  };
})();
