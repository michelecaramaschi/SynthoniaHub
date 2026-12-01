/*
 * Galleria: griglia filtrabile (data-gallery) + lightbox condivisa.
 * La lightbox si attiva anche su qualunque link .gallery-photo--img (pagine location).
 */
(function () {
  const EN = document.documentElement.lang === "en";
  const T = EN
    ? { all: "All", wedding: "Weddings", corporate: "Corporate", night: "Nights & clubs", alt: "Synthonia DJ set at", close: "Close", prev: "Previous", next: "Next" }
    : { all: "Tutte", wedding: "Matrimoni", corporate: "Aziendali", night: "Serate e locali", alt: "DJ set Synthonia a", close: "Chiudi", prev: "Precedente", next: "Successiva" };
  const base = document.documentElement.dataset.base || "";

  let current = [], index = 0, box, img, cap;

  function buildLightbox() {
    box = document.createElement("div");
    box.className = "lightbox";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.innerHTML = `<button class="lb-close" aria-label="${T.close}">&times;</button><button class="lb-prev" aria-label="${T.prev}">&#8249;</button><img alt="" /><button class="lb-next" aria-label="${T.next}">&#8250;</button><div class="lightbox-cap"></div>`;
    document.body.appendChild(box);
    img = box.querySelector("img");
    cap = box.querySelector(".lightbox-cap");
    box.querySelector(".lb-close").onclick = close;
    box.querySelector(".lb-prev").onclick = () => show(index - 1);
    box.querySelector(".lb-next").onclick = () => show(index + 1);
    box.addEventListener("click", (e) => { if (e.target === box) close(); });
    document.addEventListener("keydown", (e) => {
      if (!box.classList.contains("open")) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") show(index - 1);
      if (e.key === "ArrowRight") show(index + 1);
    });
  }
  function show(i) {
    index = (i + current.length) % current.length;
    const it = current[index];
    img.src = it.src;
    img.alt = it.alt;
    cap.textContent = it.caption || "";
  }
  function open(list, i) {
    if (!box) buildLightbox();
    current = list;
    show(i);
    box.classList.add("open");
    document.body.style.overflow = "hidden";
  }
  function close() {
    box.classList.remove("open");
    document.body.style.overflow = "";
  }

  function initGalleryPage() {
    const grid = document.querySelector("[data-gallery]");
    const filters = document.querySelector(".gallery-filters");
    if (!grid || typeof GALLERY === "undefined") return;
    let cat = "all";

    function render() {
      const items = GALLERY.filter((p) => cat === "all" || p.cat === cat);
      grid.innerHTML = "";
      const list = items.map((p) => ({ src: base + p.src, alt: `${T.alt} ${p.location}`, caption: p.location }));
      items.forEach((p, i) => {
        const a = document.createElement("a");
        a.href = base + p.src;
        a.innerHTML = `<img src="${base + p.thumb}" width="${p.w}" height="${p.h}" alt="${T.alt} ${p.location}" loading="lazy" /><figcaption>${p.location}</figcaption>`;
        a.addEventListener("click", (e) => { e.preventDefault(); open(list, i); });
        grid.appendChild(a);
      });
    }

    if (filters) {
      ["all", "wedding", "corporate", "night"].forEach((c) => {
        const b = document.createElement("button");
        b.type = "button";
        b.textContent = T[c];
        b.setAttribute("aria-pressed", String(c === cat));
        b.onclick = () => {
          cat = c;
          filters.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
          render();
        };
        filters.appendChild(b);
      });
    }
    render();
  }

  function initInlineLightbox() {
    document.addEventListener("click", (e) => {
      const a = e.target.closest(".gallery-photo--img");
      if (!a) return;
      e.preventDefault();
      const links = [...a.parentElement.querySelectorAll(".gallery-photo--img")];
      const list = links.map((l) => ({ src: l.href, alt: l.querySelector("img").alt, caption: "" }));
      open(list, links.indexOf(a));
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initGalleryPage();
    initInlineLightbox();
  });
})();
