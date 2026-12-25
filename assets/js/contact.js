/* ==========================================================================
   Zaonex Agritrade — contact / quote form
   Validates inline, then submits to Web3Forms via fetch. Without JavaScript
   the form still posts normally to the same endpoint.
   ========================================================================== */
(() => {
  "use strict";

  const form = document.getElementById("contact-form");
  if (!form) return;

  const card = document.querySelector("[data-form-card]");
  const statusEl = document.querySelector("[data-form-status]");
  const successEl = document.querySelector("[data-form-success]");
  const submitBtn = form.querySelector("[data-submit]");
  const submitLabel = submitBtn.querySelector("span");

  // Pre-fill product from links such as contact.html?product=Sesame
  const product = new URLSearchParams(location.search).get("product");
  if (product) {
    form.products.value = product;
    form.interest.value = "Export / wholesale quote";
  }

  const messages = {
    valueMissing: "This field is required.",
    typeMismatch: "Please enter a valid email address.",
  };

  function validateField(input) {
    const field = input.closest(".field");
    if (!field) return true;
    const error = field.querySelector(".field-error");
    let msg = "";
    if (input.validity.valueMissing) msg = messages.valueMissing;
    else if (input.validity.typeMismatch) msg = messages.typeMismatch;
    field.classList.toggle("is-invalid", Boolean(msg));
    input.setAttribute("aria-invalid", msg ? "true" : "false");
    if (error) error.textContent = msg;
    return !msg;
  }

  const required = Array.from(form.querySelectorAll("[required]"));
  required.forEach((input) => {
    input.addEventListener("blur", () => validateField(input));
    input.addEventListener("input", () => {
      if (input.closest(".field").classList.contains("is-invalid")) validateField(input);
    });
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    statusEl.textContent = "";

    const invalid = required.filter((input) => !validateField(input));
    if (invalid.length) {
      invalid[0].focus();
      return;
    }

    const data = new FormData(form);
    const name = `${data.get("first_name")} ${data.get("last_name")}`.trim();
    const company = data.get("company") ? ` (${data.get("company")})` : "";
    data.set("subject", `[${data.get("interest")}] ${name}${company}`);
    data.set("replyto", data.get("email"));

    submitBtn.disabled = true;
    submitBtn.classList.add("is-loading");
    submitLabel.textContent = "Sending…";

    try {
      const res = await fetch(form.action, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: data,
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.message || "Could not send your message.");
      form.reset();
      card.classList.add("is-sent");
      successEl.focus();
    } catch (err) {
      statusEl.textContent =
        (err && err.message && !/fetch/i.test(err.message) ? err.message : "Network error.") +
        " Please try again, or email us directly.";
    } finally {
      submitBtn.disabled = false;
      submitBtn.classList.remove("is-loading");
      submitLabel.textContent = "Send enquiry";
    }
  });
})();
