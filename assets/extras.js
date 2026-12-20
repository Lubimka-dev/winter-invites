// Кнопка «Додати в календар»: файл .ics відкривається у стандартному календарі телефона.
// Дані беруться з config.js (event.start, event.hours, title, place, dress).
(() => {
  const E = (window.CONFIG || {}).event || {};
  if (!E.start) return;
  const css = document.createElement("style");
  css.textContent = ".cal-add{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;margin-top:14px;min-height:48px;padding:12px 18px;border-radius:999px;border:1px solid rgba(240,200,120,.55);background:rgba(240,200,120,.08);color:#f2d38b;font:600 15px var(--ui,system-ui,sans-serif);cursor:pointer}.cal-add:active{background:rgba(240,200,120,.2)}";
  document.head.appendChild(css);
  const p2 = n => String(n).padStart(2, "0");
  const local = d => `${d.getFullYear()}${p2(d.getMonth() + 1)}${p2(d.getDate())}T${p2(d.getHours())}${p2(d.getMinutes())}00`;
  const esc = s => String(s || "").replace(/([\\;,])/g, "\\$1").replace(/\n/g, "\\n");
  function download() {
    const s = new Date(E.start), e = new Date(s.getTime() + (E.hours || 3) * 3600e3);
    const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//rizdvo//uk//EN", "CALSCALE:GREGORIAN", "BEGIN:VEVENT",
      `UID:rizdvo-${local(s)}@winter-invites`, `DTSTAMP:${local(new Date())}`, `DTSTART:${local(s)}`, `DTEND:${local(e)}`,
      `SUMMARY:${esc(E.title)}`, `LOCATION:${esc(E.place)}`, `DESCRIPTION:${esc(E.dress ? "Дрес-код: " + E.dress : "")}`,
      "BEGIN:VALARM", "TRIGGER:-PT2H", "ACTION:DISPLAY", `DESCRIPTION:${esc(E.title)}`, "END:VALARM", "END:VEVENT", "END:VCALENDAR"];
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" }));
    a.download = "rizdvo.ics";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
  const put = () => {
    const facts = document.querySelector("#app .facts");
    if (!facts || document.querySelector("#app .cal-add")) return;
    const card = facts.closest(".card") || facts.parentElement;
    const b = document.createElement("button");
    b.type = "button"; b.className = "cal-add"; b.textContent = "Додати в календар";
    b.addEventListener("click", download);
    card.appendChild(b);
  };
  new MutationObserver(put).observe(document.getElementById("app"), { subtree: true, childList: true });
  put();
})();
