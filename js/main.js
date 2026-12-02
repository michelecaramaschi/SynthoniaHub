/*
 * Comportamenti condivisi: menu mobile, popolamento select location,
 * invio form preventivo verso WhatsApp (click-to-chat, nessun backend).
 */

const WHATSAPP_NUMBER = "393923250072"; // +39 392 325 0072, senza "+" per wa.me

function initMobileNav() {
  const toggle = document.querySelector(".nav-toggle");
  const links = document.querySelector(".nav-links");
  if (!toggle || !links) return;

  toggle.addEventListener("click", () => {
    const isOpen = links.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(isOpen));
  });

  links.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => links.classList.remove("open"));
  });
}

const IS_EN = document.documentElement.lang === "en";
const L = IS_EN
  ? { hello: "Hi Synthonia! I'd like a quote for an event.", name: "Name", phone: "Phone", type: "Event type", date: "Event date", guests: "Guests", loc: "Venue", details: "Details", missing: "Please fill in the required fields (name, phone, event type).", opening: "Opening WhatsApp..." }
  : { hello: "Ciao Synthonia! Vorrei richiedere un preventivo per un evento.", name: "Nome", phone: "Telefono", type: "Tipo di evento", date: "Data evento", guests: "Numero invitati", loc: "Location di interesse", details: "Dettagli", missing: L.missing, opening: "Apertura di WhatsApp in corso..." };

function buildWhatsAppMessage(data) {
  const lines = [L.hello, "", `${L.name}: ${data.name}`, `${L.phone}: ${data.phone}`];

  if (data.email) lines.push(`Email: ${data.email}`);
  lines.push(`${L.type}: ${data.eventType}`);
  if (data.eventDate) lines.push(`${L.date}: ${data.eventDate}`);
  if (data.guests) lines.push(`${L.guests}: ${data.guests}`);
  if (data.location) lines.push(`${L.loc}: ${data.location}`);
  if (data.message) lines.push("", `${L.details}: ${data.message}`);

  return lines.join("\n");
}

function initQuoteForm() {
  const form = document.getElementById("quote-form");
  const status = document.getElementById("quote-status");
  if (!form) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const name = form.name.value.trim();
    const phone = form.phone.value.trim();
    const eventType = form.eventType.value;

    if (!name || !phone || !eventType) {
      status.textContent = L.missing;
      status.className = "form-status error";
      return;
    }

    const data = {
      name,
      phone,
      email: form.email.value.trim(),
      eventType,
      eventDate: form.eventDate.value,
      guests: form.guests.value.trim(),
      location:
        form.location.value === "__other"
          ? (form.locationOther && form.locationOther.value.trim()) || (IS_EN ? "Other / not chosen yet" : "Altra / non ancora scelta")
          : form.location.value,
      message: form.message.value.trim(),
    };

    const text = buildWhatsAppMessage(data);
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;

    status.textContent = L.opening;
    if (window.synthoniaTrack) window.synthoniaTrack("whatsapp", "quote_form");
    status.className = "form-status success";

    window.open(url, "_blank", "noopener");
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initMobileNav();
  initQuoteForm();
});
