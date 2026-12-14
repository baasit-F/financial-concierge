// ===== Simple rule-based chat assistant =====
// Explains coverage types, and walks visitors through the calculator or a quote request.
// Everything runs in the browser; quote requests go through the main form (FormSubmit).
(function () {
  const launcher = document.querySelector(".chat-launcher");
  const panel = document.getElementById("chat-panel");
  const log = panel.querySelector(".chat-log");
  const chips = panel.querySelector(".chat-chips");
  const inputForm = panel.querySelector(".chat-input");
  const input = inputForm.querySelector("input");

  const MAIN_MENU = [
    ["Why do I need life insurance?", "why"],
    ["What are living benefits?", "living"],
    ["Term vs. permanent", "types"],
    ["Group benefits for my business", "group"],
    ["Long-term care", "ltc"],
    ["Estimate my coverage", "calc"],
    ["Retirement income gap", "retire"],
    ["Get a free quote", "quote"],
  ];

  const TOPICS = {
    why: {
      text: [
        "Life insurance replaces your income and pays off what you owe if something happens to you, so your family can stay in their home, keep up with bills and stay on track with goals like college.",
        "With living benefits, many policies can also help <b>you</b> while you're alive if you face a serious illness. And the younger and healthier you are when you apply, the lower your rate is likely to be.",
      ],
      next: [["What are living benefits?", "living"], ["How much do I need?", "calc"], ["Get a free quote", "quote"]],
    },
    living: {
      text: [
        "Living benefits let you use part of your death benefit <b>early</b> if you're diagnosed with a qualifying illness:",
        "• <b>Critical illness</b>: e.g. heart attack, stroke or cancer<br>• <b>Chronic illness</b>: unable to do 2 of 6 daily activities, like bathing or dressing<br>• <b>Terminal illness</b>: a limited life expectancy<br>• <b>Long-term care rider</b>: care at home, assisted living or a nursing facility",
        "You decide how to use the money, whether that's medical bills, the mortgage or lost income. If you never need it, your beneficiaries get the full death benefit. Some riders are built in at no extra cost and others add to your premium, so Ben can show you which policies include them.",
      ],
      next: [["Get a quote with living benefits", "quote"], ["What if I never use it?", "rop"], ["Main menu", "menu"]],
    },
    types: {
      text: [
        "<b>Term life</b> covers you for a set period (10, 20 or 30 years). It's the most affordable way to get a lot of coverage while kids are young or the mortgage is big.",
        "<b>Permanent life</b> (whole or universal) lasts your whole life and can build cash value you can borrow against. It costs more, but it's useful for estate planning, final expenses and leaving a legacy.",
        "Many families combine both. Many term policies can also be <b>converted to permanent</b> later without a new medical exam, as long as you do it within the conversion period. Ben can compare options side by side for you.",
      ],
      next: [["Estimate my coverage", "calc"], ["Get a free quote", "quote"], ["Main menu", "menu"]],
    },
    group: {
      text: [
        "Good benefits help you hire and keep great people. Ben sets up group plans for businesses with as few as 2 employees: medical, dental, vision, group life, disability and voluntary benefits.",
        "He can also add voluntary benefits employees can choose themselves, such as accident, critical illness, hospital indemnity and disability coverage, often at little or no cost to the employer.",
        "He handles plan design, renewals, carrier negotiation and employee enrollment, so you can focus on running the business.",
      ],
      next: [["Request a benefits review", "quote-group"], ["Main menu", "menu"]],
    },
    ltc: {
      text: [
        "Long-term care pays for help with daily living, at home or in a facility. Those costs usually aren't covered by health insurance and can quickly drain savings.",
        "There are three main ways to plan for it:<br>• <b>Traditional LTC</b>: dedicated care coverage, the most care per premium dollar<br>• <b>Hybrid life + LTC</b>: pays for care if you need it, or a benefit to your family if you don't<br>• <b>LTC rider</b>: adds care benefits to a life policy you already need",
        "Ben is <b>Certified in Long-Term Care (CLTC)</b> and can help you compare them.",
      ],
      next: [["Get an LTC quote", "quote-ltc"], ["What are living benefits?", "living"], ["Main menu", "menu"]],
    },
    ben: {
      text: [
        "Ben has helped families and businesses since 1984, which is 42 years. He's a <b>Life Member and Qualifying Member of the Million Dollar Round Table (MDRT)</b> and holds the <b>CLTC</b> and <b>LUTCF</b> designations.",
      ],
      next: [["Get a free quote", "quote"], ["Main menu", "menu"]],
    },
    rop: {
      text: [
        "If you never use your living benefits, your beneficiaries receive the full death benefit. Nothing is lost.",
        "Some policies also offer a <b>return-of-premium rider</b>: if you outlive your term or no longer need coverage, you can get some or all of your premiums back, depending on the policy.",
      ],
      next: [["Get a free quote", "quote"], ["Main menu", "menu"]],
    },
    final: {
      text: [
        "Yes, there are options. <b>Final expense</b> whole life policies are designed for people roughly 50 to 80. They have smaller coverage amounts, premiums that never go up, and simple applications. Some are guaranteed acceptance, with no health questions.",
        "They help cover funeral costs and final bills so your family isn't left with them.",
      ],
      next: [["Get a final expense quote", "quote-family"], ["Main menu", "menu"]],
    },
    retire: {
      text: [
        "A good first question for retirement is how much of your spending will depend on your savings and investments, versus Social Security, pensions and other income.",
        "Ben's <b>retirement income gap calculator</b> shows your yearly gap and how much of your spending relies on your portfolio. Ben can also talk you through options for guaranteed retirement income.",
      ],
      next: [["Open the retirement calculator", "show-retire"], ["Long-term care", "ltc"], ["Main menu", "menu"]],
    },
    menu: { text: ["What else can I help with?"], next: MAIN_MENU },
  };

  const KEYWORDS = [
    [/final expense|funeral|burial|older|senior|health (issue|problem|condition)s?|guarantee/i, "final"],
    [/quote|price|cost|rate|apply|sign ?up|buy/i, "quote"],
    [/retire|pension|social security|income gap|portfolio|withdraw|401|ira\b/i, "retire"],
    [/how much|calculat|estimate|coverage amount|worksheet/i, "calc"],
    [/long[- ]?term|ltc|nursing|care/i, "ltc"],
    [/never use|return of premium|money back|get (my )?premiums? back|waste/i, "rop"],
    [/living|critical|chronic|terminal|accelerat|illness|cancer|stroke|heart/i, "living"],
    [/term|whole|permanent|universal|cash value|convert|types?/i, "types"],
    [/group|employ|business|company|staff|team|health/i, "group"],
    [/who|ben\b|experience|mdrt|cltc|lutcf|about/i, "ben"],
    [/why|need (life )?insurance|need it|worth|important/i, "why"],
    [/menu|help|start|options/i, "menu"],
  ];

  // ---------- rendering ----------
  function say(html, who = "bot") {
    const b = document.createElement("div");
    b.className = `msg msg-${who}`;
    b.innerHTML = html;
    log.appendChild(b);
    log.scrollTop = log.scrollHeight;
  }
  function botSay(lines, next) {
    setChips([]);
    lines.forEach((l, i) => setTimeout(() => say(l), 250 + i * 450));
    setTimeout(() => setChips(next || []), 250 + lines.length * 450);
  }
  function setChips(list) {
    chips.innerHTML = "";
    list.forEach(([label, action]) => {
      const c = document.createElement("button");
      c.type = "button";
      c.className = "chip";
      c.textContent = label;
      c.addEventListener("click", () => { say(escapeHtml(label), "user"); handleAction(action); });
      chips.appendChild(c);
    });
  }
  const escapeHtml = (t) => t.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  // ---------- guided flows ----------
  let flow = null; // { type, step, data }

  const parseMoney = (t) => {
    const m = String(t).toLowerCase().replace(/[$,\s]/g, "").match(/^(\d+(?:\.\d+)?)(k|m|mil|million|thousand)?$/);
    if (!m) return null;
    let n = parseFloat(m[1]);
    if (m[2] === "k" || m[2] === "thousand") n *= 1e3;
    if (m[2] && m[2].startsWith("m")) n *= 1e6;
    return n;
  };
  const fmt = (n) => "$" + Math.round(n).toLocaleString("en-US");

  // Mirrors Ben's life insurance worksheet (the on-page calculator)
  const CALC_STEPS = [
    ["income", "money", "What's your annual income? (e.g. 75,000 or 75k)"],
    ["years", "years", "How many years of income should your family have? Ben's worksheet suggests 3 to 7 years."],
    ["mortgage", "money", "What's left on your mortgage? (Type 0 if none.)"],
    ["debts", "money", "Any other debts, like car loans, student loans or credit cards? (0 is fine.)"],
    ["finalExpenses", "money", "What would you set aside for final expenses? These typically run $10,000 to $15,000."],
    ["children", "count", "How many children would you like to help through college? (0 is fine.) I'll use about $100,000 each for a public university."],
    ["have", "money", "Last one: how much do you have in savings plus any existing life insurance? (0 is fine.)"],
  ];

  function startCalc() {
    flow = { type: "calc", step: 0, data: {} };
    botSay([`Let's run Ben's life insurance worksheet. I'll ask ${CALC_STEPS.length} short questions.`, CALC_STEPS[0][2]]);
  }
  function calcAnswer(text) {
    const [key, kind] = CALC_STEPS[flow.step];
    const val = kind === "money" ? parseMoney(text) : parseInt(text.replace(/[^\d]/g, ""), 10);
    const bad = val === null || isNaN(val) || val < 0 ||
      (kind === "years" && (val < 1 || val > 40)) || (kind === "count" && val > 20);
    if (bad) {
      botSay([kind === "years" ? "Please enter a number of years, like 5." : kind === "count" ? "Please enter a number, like 2." : "Please enter an amount, like 250,000 or 250k."]);
      return;
    }
    flow.data[key] = val;
    flow.step++;
    if (flow.step < CALC_STEPS.length) { botSay([CALC_STEPS[flow.step][2]]); return; }

    // Fill the on-page calculator so both stay in sync
    const d = flow.data;
    window.BenCalc.setLife({
      income: d.income, years: d.years, mortgage: d.mortgage, debts: d.debts,
      finalExpenses: d.finalExpenses, other: 0, education: d.children ? 100000 : 0,
      children: d.children, assets: d.have, insurance: 0,
    });
    window.BenCalc.showTab("life");
    const result = window.BenCalc.lifeResult();
    flow = null;
    botSay(
      [`Your estimated need is about <b>${result}</b>.`, "This is an educational estimate, not a recommendation. Ben can fine-tune it for your family and find the best price."],
      [["Get a quote for this amount", "quote-calc"], ["Show me the worksheet", "show-calc"], ["Main menu", "menu"]]
    );
  }

  const INTERESTS = [
    ["My family", "Life Insurance for my family"],
    ["My employees", "Group Health Benefits for my business"],
    ["My retirement & care", "Long-Term Care"],
    ["My business", "Business / Key-Person Life Insurance"],
  ];

  function startQuote(preset) {
    flow = { type: "quote", step: preset ? 1 : 0, data: { interest: preset } };
    if (preset) { botSay(["Great, I'll get that started. What's your first and last name?"]); return; }
    botSay(["Happy to help! It takes about a minute. What would you like to protect?"], INTERESTS.map(([l, v]) => [l, "interest:" + v]));
  }
  function quoteAnswer(text) {
    const d = flow.data;
    if (flow.step === 1) {
      const parts = text.trim().split(/\s+/);
      if (parts.length < 2) { botSay(["Please enter your first and last name."]); return; }
      d.first = parts[0]; d.last = parts.slice(1).join(" ");
      flow.step = 2; botSay([`Thanks, ${escapeHtml(d.first)}! What's the best email address for your quote?`]); return;
    }
    if (flow.step === 2) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text.trim())) { botSay(["That email doesn't look quite right. Could you check it?"]); return; }
      d.email = text.trim();
      flow.step = 3; botSay(["And the best phone number to reach you?"]); return;
    }
    if (flow.step === 3) {
      if (text.replace(/\D/g, "").length < 10) { botSay(["Please enter a 10-digit phone number."]); return; }
      d.phone = text.trim();
      flow.step = 4;
      botSay(
        [`Here's what I'll send Ben:<br><b>${escapeHtml(d.first)} ${escapeHtml(d.last)}</b><br>${escapeHtml(d.email)}<br>${escapeHtml(d.phone)}<br><i>${escapeHtml(d.interest)}</i>`, "Ready to send?"],
        [["Yes, send my request", "send"], ["Start over", "quote"]]
      );
    }
  }
  function sendQuote() {
    const d = flow.data;
    const form = document.getElementById("quote-form");
    const radio = form.querySelector(`input[name="Interested In"][value="${d.interest}"]`);
    if (radio) radio.checked = true;
    document.getElementById("first-name").value = d.first;
    document.getElementById("last-name").value = d.last;
    document.getElementById("email").value = d.email;
    document.getElementById("phone").value = d.phone;
    const msg = form.querySelector('input[name="Message"]') || Object.assign(document.createElement("input"), { type: "hidden", name: "Message" });
    msg.value = "Submitted through the website chat assistant";
    form.appendChild(msg);
    flow = null;
    say("Sending now. Ben will personally reach out within one business day!");
    setChips([]);
    setTimeout(() => form.requestSubmit(), 600);
  }

  // ---------- routing ----------
  function handleAction(action) {
    if (action.startsWith("interest:")) { flow = { type: "quote", step: 1, data: { interest: action.slice(9) } }; botSay(["Great choice. What's your first and last name?"]); return; }
    switch (action) {
      case "calc": return startCalc();
      case "quote": return startQuote();
      case "quote-group": return startQuote("Group Health Benefits for my business");
      case "quote-ltc": return startQuote("Long-Term Care");
      case "quote-family": return startQuote("Life Insurance for my family");
      case "quote-calc":
        document.getElementById("estimate-field").value = window.BenCalc.lifeResult();
        return startQuote("Life Insurance for my family");
      case "show-calc":
        window.BenCalc.showTab("life");
        document.getElementById("calculator").scrollIntoView({ behavior: "smooth" });
        return botSay(["I've filled in Ben's worksheet with your answers. Add anything I skipped, like other expenses, and you can print it or save it as a PDF."], [["Get a quote for this amount", "quote-calc"], ["Main menu", "menu"]]);
      case "show-retire":
        window.BenCalc.showTab("retire");
        document.getElementById("calculator").scrollIntoView({ behavior: "smooth" });
        return botSay(["I've opened the retirement income gap calculator. Enter what you expect to spend each year, your outside income and your savings."], [["Talk to Ben about retirement income", "quote-ltc"], ["Main menu", "menu"]]);
      case "send": return flow && flow.type === "quote" && flow.step === 4 ? sendQuote() : startQuote();
      default: {
        const t = TOPICS[action] || TOPICS.menu;
        return botSay(t.text, t.next);
      }
    }
  }

  function handleText(text) {
    if (/^(cancel|stop|menu|start over)$/i.test(text.trim())) { flow = null; return handleAction("menu"); }
    if (flow && flow.type === "calc") return calcAnswer(text);
    if (flow && flow.type === "quote" && flow.step >= 1 && flow.step <= 3) return quoteAnswer(text);
    const hit = KEYWORDS.find(([re]) => re.test(text));
    if (hit) return handleAction(hit[1]);
    botSay(
      ["I'm a simple assistant, so I may not have the answer to that one. Ben can answer any question personally.", `Call <a href="${document.querySelector("[data-phone]").getAttribute("href")}">${document.querySelector("[data-phone]").textContent.replace(/^Call /, "")}</a> or pick a topic:`],
      MAIN_MENU
    );
  }

  inputForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    say(escapeHtml(text), "user");
    input.value = "";
    handleText(text);
  });

  // ---------- open / close ----------
  let started = false;
  function toggle(open) {
    panel.hidden = !open;
    launcher.setAttribute("aria-expanded", open);
    launcher.classList.toggle("is-open", open);
    if (open && !started) {
      started = true;
      botSay(
        ["Hi! I'm Ben's assistant. I can explain your coverage options, estimate how much life insurance you need, or get your free quote started.", "<small>I share general information only, not personalized advice.</small>"],
        MAIN_MENU
      );
    }
    if (open) setTimeout(() => input.focus(), 50);
  }
  launcher.addEventListener("click", () => toggle(panel.hidden));
  panel.querySelector(".chat-close").addEventListener("click", () => toggle(false));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !panel.hidden) toggle(false); });
})();
