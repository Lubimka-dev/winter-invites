// На позначеному телефоні перехід від мітки (?nfc) веде на збережену в телефоні адресу. Гостям нічого не показує.
// Позначити телефон: #home=<адреса в домашній мережі>, зняти позначку: #home=off.
(() => {
  try {
    if (location.hash.startsWith("#home=")) {
      const v = decodeURIComponent(location.hash.slice(6));
      const ok = /^http:\/\/192\.168\.\d{1,3}\.\d{1,3}(:\d+)?\//.test(v);
      if (ok) localStorage.setItem("home", v); else localStorage.removeItem("home");
      history.replaceState(null, "", location.pathname + location.search);
      alert(ok ? "Телефон позначено." : "Позначку знято.");
      return;
    }
    const home = localStorage.getItem("home");
    if (!home || !new URLSearchParams(location.search).has("nfc")) return;
    const nav = performance.getEntriesByType("navigation")[0];
    if (nav && nav.type === "back_forward") return;
    location.assign(home + "?g=" + encodeURIComponent(window.FAMILY.id) + "&t=" + Date.now());
  } catch (e) {}
})();
