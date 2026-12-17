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
  // Без коду запрошення не показується
  window.LOCKED = true;
  document.getElementById("app").innerHTML = '<p style="margin:35vh auto 0;max-width:320px;padding:0 24px;text-align:center;line-height:1.6">Це особисте запрошення.<br>Щоб відкрити його, прикладіть телефон до своєї листівки.</p>';
})();
