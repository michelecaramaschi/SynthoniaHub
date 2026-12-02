/*
 * Tendine location (dati da js/locations-data.js):
 *  - menu in alto: "Location" apre un elenco diviso per provincia (solo desktop)
 *  - modulo preventivo: tendina con tutte le location + "Altra / non ancora scelta"
 */
(function () {
  if (typeof LOCATIONS === "undefined") return;
  const EN = document.documentElement.lang === "en";
  const base = document.documentElement.dataset.base || "";
  const PROV = {
    MN: "Mantova", VR: "Verona", BS: "Brescia", RE: "Reggio Emilia", MO: "Modena",
    PD: "Padova", BZ: "Bolzano", SP: "La Spezia",
  };
  const ORDER = ["MN", "VR", "BS", "RE", "MO", "PD", "BZ", "SP"];
  const OTHER = EN ? "Other" : "Altre";

  function groups() {
    const seen = new Set();
    const map = {};
    LOCATIONS.forEach((l) => {
      const key = l.name.toLowerCase();
      if (seen.has(key)) return;
      seen.add(key);
      const g = PROV[l.province] ? l.province : "_";
      (map[g] = map[g] || []).push(l);
    });
    Object.values(map).forEach((arr) => arr.sort((a, b) => a.name.localeCompare(b.name, "it")));
    const keys = ORDER.filter((k) => map[k]).concat(Object.keys(map).filter((k) => !ORDER.includes(k) && k !== "_"));
    if (map._) keys.push("_");
    return keys.map((k) => ({ label: k === "_" ? OTHER : PROV[k] || k, items: map[k] }));
  }

  function esc(s) {
    return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
  }

  function buildNavMenu() {
    const link = [...document.querySelectorAll(".nav-links > li > a")].find((a) => /locations\.html$/.test(a.getAttribute("href")));
    if (!link) return;
    const li = link.parentElement;
    li.classList.add("has-dropdown");
    const panel = document.createElement("div");
    panel.className = "nav-dropdown";
    panel.innerHTML =
      `<div class="nav-dropdown-inner">` +
      groups()
        .map(
          (g) =>
            `<div class="nav-dropdown-group"><span class="nav-dropdown-title">${esc(g.label)}</span>` +
            g.items.map((l) => `<a href="${base}location.html?slug=${encodeURIComponent(l.slug)}">${esc(l.name)}</a>`).join("") +
            `</div>`
        )
        .join("") +
      `</div><a class="nav-dropdown-all" href="${base}locations.html">${EN ? "See all venues" : "Vedi tutte le location"} &rarr;</a>`;
    li.appendChild(panel);
  }

  function buildFormSelect() {
    const input = document.getElementById("quote-location");
    if (!input || input.tagName === "SELECT") return;
    const select = document.createElement("select");
    select.id = "quote-location";
    select.name = "location";
    const opts = [`<option value="">${EN ? "Select..." : "Seleziona..."}</option>`];
    groups().forEach((g) => {
      opts.push(`<optgroup label="${esc(g.label)}">` + g.items.map((l) => `<option value="${esc(l.name)}">${esc(l.name)}</option>`).join("") + `</optgroup>`);
    });
    opts.push(`<option value="__other">${EN ? "Other / not chosen yet" : "Altra / non ancora scelta"}</option>`);
    select.innerHTML = opts.join("");

    const other = document.createElement("input");
    other.type = "text";
    other.id = "quote-location-other";
    other.name = "locationOther";
    other.placeholder = EN ? "Write the venue name (optional)" : "Scrivi il nome della location (facoltativo)";
    other.hidden = true;
    other.style.marginTop = "10px";

    select.addEventListener("change", () => {
      other.hidden = select.value !== "__other";
      if (!other.hidden) other.focus();
    });
    input.replaceWith(select);
    select.after(other);
  }

  document.addEventListener("DOMContentLoaded", () => {
    buildNavMenu();
    buildFormSelect();
  });
})();
