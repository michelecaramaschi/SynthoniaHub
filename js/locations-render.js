/*
 * Rendering di card location, gallerie ed eventi a partire da LOCATIONS
 * (definito in js/locations-data.js). Nessuna foto reale è ancora
 * disponibile: le immagini sono sostituite da riquadri sfumati con
 * etichetta testuale, pronti per essere rimpiazzati da <img> reali.
 */

const PLACEHOLDER_GRADIENTS = [
  "linear-gradient(135deg, #161616, #2e2e2e)",
  "linear-gradient(135deg, #121212, #3a3a3a)",
  "linear-gradient(135deg, #1c1c1c, #474747)",
];

/* Foto reali da js/gallery-data.js (se caricato), abbinate per nome location. */
function normName(s) {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
}
function photosFor(loc) {
  if (typeof GALLERY === "undefined") return [];
  const key = normName(loc.name);
  return GALLERY.filter((p) => normName(p.location) === key);
}
function placeOf(loc) {
  return [loc.city, loc.province].filter(Boolean).join(", ");
}
function withPhotosFirst(locations) {
  return [...locations].sort((a, b) => (photosFor(b).length > 0) - (photosFor(a).length > 0));
}

function setCover(el, loc, large) {
  const real = photosFor(loc);
  if (real.length) {
    el.style.background = `#161512 url("${large ? real[0].src : real[0].thumb}") center/cover no-repeat`;
    el.textContent = "";
    el.setAttribute("role", "img");
    el.setAttribute("aria-label", loc.name);
  } else {
    el.style.background = gradientFor(loc.slug);
    el.textContent = loc.name;
  }
}

function gradientFor(seed) {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) % PLACEHOLDER_GRADIENTS.length;
  }
  return PLACEHOLDER_GRADIENTS[Math.abs(hash) % PLACEHOLDER_GRADIENTS.length];
}

function renderEventRows(container, locations) {
  if (!container) return;
  container.innerHTML = "";

  const rows = locations
    .flatMap((loc) => loc.events.map((event) => ({ ...event, loc })))
    .sort((a, b) => (b.date || "0") > (a.date || "0") ? 1 : (b.date || "0") < (a.date || "0") ? -1 : 0);

  rows.forEach(({ name, loc }) => {
    const row = document.createElement("div");
    row.className = "event-row";
    row.innerHTML = `
      <div class="event-row-info">
        <h3>${name}</h3>
        <div class="event-row-meta">
          <span>${placeOf(loc)}</span>
        </div>
      </div>
    `;
    container.appendChild(row);
  });
}

function renderLocationCards(container, locations) {
  if (!container) return;
  container.innerHTML = "";

  withPhotosFirst(locations).forEach((loc) => {
    const card = document.createElement("a");
    card.className = "location-card";
    card.href = `location.html?slug=${encodeURIComponent(loc.slug)}`;

    const cover = document.createElement("div");
    cover.className = "location-card-cover";
    setCover(cover, loc);

    const body = document.createElement("div");
    body.className = "location-card-body";
    body.innerHTML = `
      <span class="location-card-city">${placeOf(loc)}</span>
      <h3>${loc.name}</h3>
      <p>${loc.tagline}</p>
    `;

    card.append(cover, body);
    container.appendChild(card);
  });
}

function renderLocationDetail(location) {
  const heroCover = document.getElementById("location-cover");
  const breadcrumbName = document.getElementById("breadcrumb-name");
  const nameEl = document.getElementById("location-name");
  const taglineEl = document.getElementById("location-tagline");
  const descEl = document.getElementById("location-description");
  const cityEl = document.getElementById("meta-city");
  const capacityEl = document.getElementById("meta-capacity");
  const eventsCountEl = document.getElementById("meta-events-count");
  const eventsList = document.getElementById("events-list");
  const gallery = document.getElementById("gallery-grid");

  document.title = `${location.name} — Synthonia`;
  setCover(heroCover, location, true);
  breadcrumbName.textContent = location.name;
  nameEl.textContent = location.name;
  taglineEl.textContent = location.tagline;
  descEl.textContent = location.description;
  cityEl.textContent = placeOf(location);
  if (!placeOf(location)) cityEl.parentElement.hidden = true;
  if (capacityEl) capacityEl.parentElement.hidden = true;
  eventsCountEl.textContent = location.events.length;

  eventsList.innerHTML = "";
  if (location.events.length === 0) {
    eventsList.innerHTML = '<p class="empty-state">Nessun evento in programma al momento per questa location.</p>';
  } else {
    location.events.forEach((event) => {
      const item = document.createElement("article");
      item.className = "event-item";
      item.innerHTML = `
        <div>
          <h3>${event.name}</h3>
          <p>${event.description}</p>
        </div>
      `;
      eventsList.appendChild(item);
    });
  }

  gallery.innerHTML = "";
  const real = photosFor(location);
  if (real.length) {
    real.forEach((photo) => {
      const a = document.createElement("a");
      a.className = "gallery-photo gallery-photo--img";
      a.href = photo.src;
      a.innerHTML = `<img src="${photo.thumb}" alt="DJ set Synthonia a ${location.name}" loading="lazy" />`;
      gallery.appendChild(a);
    });
  } else if (location.photos.length === 0) {
    gallery.innerHTML = '<p class="empty-state">Galleria fotografica in arrivo.</p>';
  } else {
    location.photos.forEach((photo, index) => {
      const tile = document.createElement("div");
      tile.className = "gallery-photo";
      tile.style.background = gradientFor(`${location.slug}-${index}`);
      tile.textContent = photo.caption;
      gallery.appendChild(tile);
    });
  }
}

function initLocationsListPage() {
  const grid = document.getElementById("locations-grid");
  renderLocationCards(grid, LOCATIONS);
}

function initLocationDetailPage() {
  const params = new URLSearchParams(window.location.search);
  const slug = params.get("slug");
  const location = LOCATIONS.find((loc) => loc.slug === slug);
  const notFound = document.getElementById("location-not-found");
  const content = document.getElementById("location-content");

  if (!location) {
    if (content) content.hidden = true;
    if (notFound) notFound.hidden = false;
    return;
  }

  if (notFound) notFound.hidden = true;
  if (content) content.hidden = false;
  renderLocationDetail(location);
}

function initHomeLocationsPreview() {
  const grid = document.getElementById("locations-preview");
  renderLocationCards(grid, LOCATIONS.slice(0, 3));
}
