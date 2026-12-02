/*
 * Google tag (gtag.js) + tracciamento contatti WhatsApp/telefono/email.
 *
 * CONFIGURAZIONE — modifica solo questo blocco:
 *  - GA4_ID:   ID di misurazione Google Analytics 4 ("G-XXXXXXX"), opzionale.
 *  - ADS_ID:   ID account Google Ads ("AW-...").
 *  - ADS_WHATSAPP_LABEL: etichetta della conversione Google Ads "Click WhatsApp"
 *              (la parte dopo la "/" nello snippet evento). Vuota = nessuna conversione Ads.
 */
const TRACKING = {
  GA4_ID: "",
  ADS_ID: "AW-18603892168",
  ADS_WHATSAPP_LABEL: "JTK8CLeohMQdEMi7g6dF", // conversione "Click WhatsApp Synthonia"
};

(function () {
  const ids = [TRACKING.GA4_ID, TRACKING.ADS_ID].filter(Boolean);
  if (!ids.length) return;

  const s = document.createElement("script");
  s.async = true;
  s.src = "https://www.googletagmanager.com/gtag/js?id=" + ids[0];
  document.head.appendChild(s);

  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { dataLayer.push(arguments); };

  // Consent Mode v2: tutto negato finché il visitatore non accetta dal banner.
  const KEY = "synthonia_consent";
  let saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) {}
  const granted = saved === "granted" ? "granted" : "denied";
  gtag("consent", "default", {
    ad_storage: granted, ad_user_data: granted, ad_personalization: granted, analytics_storage: granted,
  });
  gtag("js", new Date());
  ids.forEach((id) => gtag("config", id));

  function track(kind, source) {
    const params = { contact_method: kind, link_source: source, page_location: location.href };
    gtag("event", kind === "whatsapp" ? "whatsapp_click" : "contact_click", params);
    gtag("event", "generate_lead", params);
    if (kind === "whatsapp" && TRACKING.ADS_ID && TRACKING.ADS_WHATSAPP_LABEL) {
      gtag("event", "conversion", { send_to: TRACKING.ADS_ID + "/" + TRACKING.ADS_WHATSAPP_LABEL });
    }
  }
  window.synthoniaTrack = track;

  function setConsent(value) {
    try { localStorage.setItem(KEY, value); } catch (e) {}
    gtag("consent", "update", {
      ad_storage: value, ad_user_data: value, ad_personalization: value, analytics_storage: value,
    });
  }

  function showBanner() {
    const en = document.documentElement.lang === "en";
    const base = document.documentElement.dataset.base || "";
    const bar = document.createElement("div");
    bar.className = "cookie-bar";
    bar.setAttribute("role", "dialog");
    bar.setAttribute("aria-label", "Cookie");
    bar.innerHTML = en
      ? `<p>We use Google cookies to measure visits and the results of our ads. <a href="${base}privacy.html#cookie">Privacy policy</a></p><div><button type="button" data-v="denied" class="btn btn-outline">Decline</button><button type="button" data-v="granted" class="btn btn-primary">Accept</button></div>`
      : `<p>Usiamo cookie di Google per misurare le visite e i risultati dei nostri annunci. <a href="${base}privacy.html#cookie">Informativa privacy</a></p><div><button type="button" data-v="denied" class="btn btn-outline">Rifiuta</button><button type="button" data-v="granted" class="btn btn-primary">Accetta</button></div>`;
    bar.addEventListener("click", (e) => {
      const v = e.target.getAttribute && e.target.getAttribute("data-v");
      if (!v) return;
      setConsent(v);
      bar.remove();
    });
    document.body.appendChild(bar);
  }
  if (!saved) document.addEventListener("DOMContentLoaded", showBanner);

  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[href]");
    if (!a) return;
    const href = a.getAttribute("href");
    const source = a.classList.contains("wa-float") ? "floating_button" : a.closest("header") ? "header" : a.closest("footer") ? "footer" : "page";
    if (/wa\.me|api\.whatsapp\.com/.test(href)) track("whatsapp", source);
    else if (href.startsWith("tel:")) track("phone", source);
    else if (href.startsWith("mailto:")) track("email", source);
  }, true);
})();
