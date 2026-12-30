// ===== Site settings — update these in one place =====
const SITE = {
  // Dedicated advertising phone number. Leave empty until it's confirmed:
  // phone links stay hidden until a real 10-digit number is set here (e.g. "7185551234").
  phone: "8566784430", // office line (voice only), from Ben's email signature
  // Where quote requests are emailed (via FormSubmit.co)
  leadEmail: "Bpryb718@outlook.com",
};
SITE.digits = SITE.phone.replace(/\D/g, "");
SITE.hasPhone = SITE.digits.length === 10 && !/^0+$/.test(SITE.digits);
SITE.prettyPhone = SITE.hasPhone ? `(${SITE.digits.slice(0, 3)}) ${SITE.digits.slice(3, 6)}-${SITE.digits.slice(6)}` : "";

// Show phone links only once a real number is set
if (SITE.hasPhone) {
  document.querySelectorAll("[data-phone]").forEach((el) => {
    el.href = `tel:+1${SITE.digits}`;
    el.textContent = SITE.prettyPhone;
    el.hidden = false;
  });
}

// Footer year
const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();

// ===== Discovery questions + optional contact (/quote page) =====
const form = document.getElementById("quote-form");
if (form) {
  // Redirect target for the non-AJAX fallback post
  form.querySelector('input[name="_next"]').value = new URL("thank-you.html", window.location.href).href;
  const steps = [...form.querySelectorAll(".step")];
  const LAST = steps.length; // summary + contact step
  const bar = document.querySelector(".progress-bar");
  const status = document.querySelector(".discovery-status");
  const submitBtn = form.querySelector('button[type="submit"]');
  const summary = form.querySelector(".summary-list");
  const interestField = document.getElementById("interest-field");
  const estimateField = document.getElementById("estimate-field");
  let current = 1;

  function renderSummary() {
    const rows = [];
    steps.slice(0, LAST - 1).forEach((s) => {
      const picked = s.querySelector("input:checked");
      if (picked) rows.push([s.querySelector("legend").lastChild.textContent.trim(), picked.value]);
    });
    if (interestField.value) rows.push(["You were looking at", interestField.value]);
    if (estimateField.value) rows.push(["Your estimate", estimateField.value]);
    summary.replaceChildren(...rows.flatMap(([q, a]) => {
      const dt = document.createElement("dt"); dt.textContent = q;
      const dd = document.createElement("dd"); dd.textContent = a;
      return [dt, dd];
    }));
    summary.closest(".summary-box").hidden = rows.length === 0;
  }

  function showStep(n, focus = true) {
    current = n;
    steps.forEach((s) => s.classList.toggle("is-active", s.dataset.step === String(n)));
    const answered = n === LAST;
    bar.style.width = answered ? "100%" : `${(n / (LAST - 1)) * 100}%`;
    status.textContent = answered ? "Your summary" : `Question ${n} of ${LAST - 1}`;
    if (answered) renderSummary();
    if (focus) {
      const target = answered ? document.getElementById("first-name") : steps[n - 1].querySelector("input");
      target && target.focus({ preventScroll: true });
    }
  }

  steps.forEach((s, i) => {
    const next = s.querySelector("[data-next]");
    if (next) next.addEventListener("click", () => {
      const err = s.querySelector(".step-error");
      if (!s.querySelector("input:checked")) { err.textContent = "Please choose an answer to continue."; return; }
      err.textContent = "";
      showStep(i + 2);
    });
    const back = s.querySelector("[data-back]");
    if (back) back.addEventListener("click", () => showStep(i));
    // Picking an answer moves on to the next question
    s.querySelectorAll('input[type="radio"]').forEach((r) =>
      r.addEventListener("change", () => setTimeout(() => next && next.click(), 220))
    );
  });
  form.querySelector("[data-restart]").addEventListener("click", () => {
    steps.forEach((s) => s.querySelectorAll('input[type="radio"]').forEach((r) => (r.checked = false)));
    showStep(1);
  });

  const method = document.getElementById("contact-method");
  const phone = document.getElementById("phone");
  method.addEventListener("change", () => {
    phone.required = method.value === "Phone";
    document.getElementById("phone-optional").hidden = phone.required;
  });

  function validateContact() {
    let ok = true;
    steps[LAST - 1].querySelectorAll("input[required], select[required]").forEach((input) => {
      let valid = input.value.trim() !== "";
      if (valid && input.type === "email") valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value);
      input.closest(".field").classList.toggle("invalid", !valid);
      if (!valid) ok = false;
    });
    if (phone.value.trim() && phone.value.replace(/\D/g, "").length < 10) {
      phone.closest(".field").classList.add("invalid"); ok = false;
    }
    return ok;
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const err = steps[LAST - 1].querySelector(".step-error");
    err.textContent = "";
    if (!validateContact()) {
      err.textContent = phone.required
        ? "Please enter your name, state, a valid email and a phone number."
        : "Please enter your name, state and a valid email.";
      return;
    }
    if (!document.getElementById("consent").checked) {
      err.textContent = "Please check the box so Ben has your permission to contact you.";
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "Sending…";

    try {
      const res = await fetch(`https://formsubmit.co/ajax/${SITE.leadEmail}`, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: new FormData(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.success === "false" || data.success === false) throw new Error(data.message || "Request failed");
      window.location.href = "/thank-you.html";
    } catch (err) {
      // Fall back to a normal form post if the AJAX call is blocked
      form.submit();
    }
  });

  // Coming from a calculator, coverage page or the assistant: /quote?interest=...&estimate=...
  // Those visitors already know what they want, so go straight to the summary and contact step.
  // /quote#contact ("Talk to Ben") does the same.
  const params = new URLSearchParams(location.search);
  if (params.get("estimate")) estimateField.value = params.get("estimate");
  if (params.get("interest")) interestField.value = params.get("interest");
  if (interestField.value || estimateField.value || location.hash === "#contact") showStep(LAST, false);
  else showStep(1, false);
}
