// Код із персонального посилання (?k=...): без нього таблиця відповідь не прийме. Запам'ятовується на телефоні.
(() => {
  const key = "rizdvo-" + window.FAMILY.id + "-k", fromUrl = new URLSearchParams(location.search).get("k");
  let code = fromUrl || "";
  try { if (fromUrl) localStorage.setItem(key, fromUrl); else code = localStorage.getItem(key) || ""; } catch (e) {}
  const send = window.fetch.bind(window);
  window.fetch = (url, o) => {
    if (o && o.method === "POST" && url === window.CONFIG.sheetUrl) o = { ...o, body: JSON.stringify({ ...JSON.parse(o.body), k: code }) };
    return send(url, o);
  };
  if (code) return;
  const note = "Щоб надіслати відповідь, відкрийте запрошення через свою листівку.";
  const lock = () => {
    const go = document.querySelector("#go"), err = document.querySelector("#err");
    if (go && !go.disabled) go.disabled = true;
    if (err && err.textContent !== note) err.textContent = note;
  };
  new MutationObserver(lock).observe(document.getElementById("app"), { subtree: true, childList: true, attributes: true });
})();
