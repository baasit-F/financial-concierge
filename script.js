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

// ===== 2-step quote form (/quote page) =====
const form = document.getElementById("quote-form");
if (form) {
  // Redirect target for the non-AJAX fallback post
  form.querySelector('input[name="_next"]').value = new URL("thank-you.html", window.location.href).href;
  const steps = form.querySelectorAll(".step");
  const bar = document.querySelector(".progress-bar");
  const submitBtn = form.querySelector('button[type="submit"]');

  function showStep(n) {
    steps.forEach((s) => s.classList.toggle("is-active", s.dataset.step === String(n)));
    bar.style.width = n === 1 ? "50%" : "90%";
  }

  form.querySelector("[data-next]").addEventListener("click", () => {
    const err = steps[0].querySelector(".step-error");
    if (!form.querySelector('input[name="Interested In"]:checked')) {
      err.textContent = "Please choose an option to continue.";
      return;
    }
    err.textContent = "";
    showStep(2);
    document.getElementById("first-name").focus({ preventScroll: true });
  });
  // Picking a tile moves straight to step 2
  form.querySelectorAll('input[name="Interested In"]').forEach((r) =>
    r.addEventListener("change", () => setTimeout(() => form.querySelector("[data-next]").click(), 200))
  );
  form.querySelector("[data-back]").addEventListener("click", () => showStep(1));

  function validateContact() {
    let ok = true;
    steps[1].querySelectorAll("[required]").forEach((input) => {
      let valid = input.value.trim() !== "";
      if (valid && input.type === "email") valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value);
      if (valid && input.type === "tel") valid = input.value.replace(/\D/g, "").length >= 10;
      input.closest(".field").classList.toggle("invalid", !valid);
      if (!valid) ok = false;
    });
    return ok;
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const err = steps[1].querySelector(".step-error");
    err.textContent = "";
    if (!validateContact()) {
      err.textContent = "Please enter your name, a valid email and a phone number.";
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "Sending…";
    bar.style.width = "100%";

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

  // Coming from a calculator or coverage page: /quote?interest=...&estimate=...
  const params = new URLSearchParams(location.search);
  if (params.get("estimate")) document.getElementById("estimate-field").value = params.get("estimate");
  const interest = params.get("interest");
  if (interest) {
    const radio = [...form.querySelectorAll('input[name="Interested In"]')].find((r) => r.value === interest);
    if (radio) { radio.checked = true; showStep(2); }
  }
}
