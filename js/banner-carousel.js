/* Carosello foto nei riquadri .services-photo[data-slides]: dissolvenza ogni secondo. */
(function () {
  const INTERVAL = 1000;
  const base = document.documentElement.dataset.base || "";
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function init(box) {
    const list = box.dataset.slides.split(",").map((s) => base + s.trim()).filter(Boolean);
    if (list.length < 2) return;
    const first = box.querySelector("img");
    const alt = first ? first.alt : "";
    box.classList.add("is-carousel");
    box.innerHTML = "";
    const imgs = list.map((src, i) => {
      const img = document.createElement("img");
      img.alt = i === 0 ? alt : "";
      if (i > 0) img.setAttribute("aria-hidden", "true");
      img.decoding = "async";
      if (i < 2) img.src = src; else img.dataset.src = src;
      if (i === 0) img.classList.add("active");
      box.appendChild(img);
      return img;
    });
    if (reduce) return;
    let cur = 0, timer = null;
    function next() {
      const n = (cur + 1) % imgs.length;
      const after = imgs[(n + 1) % imgs.length];
      if (after.dataset.src) { after.src = after.dataset.src; delete after.dataset.src; }
      if (!imgs[n].complete) return; // aspetta che la prossima sia caricata
      imgs.forEach((im) => im.classList.remove("prev"));
      imgs[cur].classList.remove("active");
      imgs[cur].classList.add("prev");
      imgs[n].classList.add("active");
      cur = n;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting && !timer) timer = setInterval(next, INTERVAL);
        else if (!e.isIntersecting && timer) { clearInterval(timer); timer = null; }
      });
    });
    io.observe(box);
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll(".services-photo[data-slides]").forEach(init);
  });
})();
