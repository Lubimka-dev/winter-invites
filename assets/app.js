(() => {
  const F = window.FAMILY, C = window.CONFIG, E = C.event;
  const child = F.members.find(m => m.child);
  const names = F.members.map(m => m.name);
  const listNames = names.slice(0, -1).join(", ") + " і " + names.slice(-1);
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  const ic = {
    cal: '<path d="M7 3v3M17 3v3M4 9h16M5 5h14a1 1 0 011 1v13a1 1 0 01-1 1H5a1 1 0 01-1-1V6a1 1 0 011-1z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    pin: '<path d="M12 21s7-6.2 7-11.5A7 7 0 005 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    dress: '<path d="M12 6a2 2 0 10-2-2"/><path d="M12 6v2.2L3.5 14.5a1.2 1.2 0 00.7 2.2h15.6a1.2 1.2 0 00.7-2.2L12 8.2"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
    people: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5"/><path d="M16 5.2a3 3 0 010 5.6M18 14.8c1.8.7 3 2.4 3 5.2"/>',
    chat: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5"/>',
    gift: '<path d="M4 11h16v9H4zM3 8h18v3H3zM12 8v12"/><path d="M12 8c-1.5-3.5-5-3-4.5-.8.4 1.4 2.6.9 4.5.8zM12 8c1.5-3.5 5-3 4.5-.8-.4 1.4-2.6.9-4.5.8z"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8v.01"/>',
    send: '<path d="M4 12l16-8-6 16-3-7z"/>'
  };
  const svg = n => `<svg class="i" viewBox="0 0 24 24">${ic[n]}</svg>`;

  // Перші дев'ять — «головне» (обов'язкові), далі дрібниці. Серед дрібниць сховані ігрові питання.
  const Q = [
    { id: "word", t: "text", req: 1, label: "Одним словом: яким був для вас цей рік?", ph: "Наприклад: вдячний" },
    { id: "wish", t: "area", req: 1, label: "Ваше побажання всім присутнім на вечорі", ph: "Кілька теплих слів" },
    { id: "expect", t: "choice", req: 1, label: "Чого ви чекаєте від вечора найбільше?",
      opts: ["Смачної вечері", "Приємної компанії", "Колядок і музики", "Тихої розмови", "Подарунків"], other: "Або напишіть своє" },
    { id: "carol", t: "text", req: 1, label: "Ваша улюблена колядка", ph: "Назва або перший рядок" },
    { id: "bring", t: "text", req: 1, label: "Що ви принесете до столу?", ph: "Страва, напій чи десерт" },
    { id: "allergy", t: "text", req: 1, label: "Алергії та продукти, які ви не їсте", ph: "Якщо немає, так і напишіть" },
    { id: "gift", t: "text", label: "Який подарунок ви б зараз хотіли отримати?", ph: "Мрія без бюджету" },
    { id: "table", t: "text", label: "Що неодмінно має бути на святковому столі?", ph: "Без чого ніяк" },
    { id: "late", t: "choice", label: "Хто з вашої родини завжди збирається найдовше?", opts: names },
    { id: "mandarins", t: "num", label: "Скільки мандаринів ви з'їсте за вечір?", ph: "0" },
    { id: "second", t: "choice", label: "Хто з вас перший попросить добавки?", opts: names },
    { id: "movie", t: "text", label: "Різдвяний фільм, який ви готові дивитися щороку", ph: "Назва" },
    { id: "kid", t: "text", label: `${child.name}, що ти приготуєш для всіх?`, ph: "Колядку, вірш, історію або загадку" },
    { id: "word2", t: "text", label: "Яке слово вам найважче вимовити швидко?", ph: "Що першим спало на думку" }
  ];
  const reqQ = Q.filter(q => q.req);
  const total = names.length + reqQ.length;

  const st = { rsvp: {}, a: {} };
  const key = "rizdvo-" + F.id;

  const garland = (() => {
    const cols = ["#ff5d6c", "#ffd36b", "#6be0a6", "#ff9ee0", "#7cc7ff"];
    let b = "", w = 720, n = 16, path = "M0 18";
    for (let i = 0; i < 4; i++) path += ` Q ${w * (i * 2 + 1) / 8} 40 ${w * (i + 1) / 4} 18`;
    for (let i = 0; i < n; i++) {
      const t = (i + .5) / n, seg = Math.min(3, Math.floor(t * 4)), lt = t * 4 - seg;
      const x0 = w * seg / 4, x2 = w * (seg + 1) / 4, x1 = (x0 + x2) / 2;
      const x = (1 - lt) ** 2 * x0 + 2 * (1 - lt) * lt * x1 + lt ** 2 * x2;
      const y = (1 - lt) ** 2 * 18 + 2 * (1 - lt) * lt * 40 + lt ** 2 * 18;
      b += `<g class="bulb" style="color:${cols[i % 5]}"><line x1="${x}" y1="${y}" x2="${x}" y2="${y + 5}" stroke="#7a6a3a"/>
        <ellipse cx="${x}" cy="${y + 15}" rx="5.5" ry="8.5" fill="currentColor"/></g>`;
    }
    return `<div class="garland"><svg viewBox="0 0 ${w} 74" preserveAspectRatio="none">
      <path d="${path}" fill="none" stroke="#6a5526" stroke-width="2"/>${b}</svg>
      <div class="orn o1"><i></i></div><div class="orn o2"><i></i></div><div class="orn o3"><i></i></div></div>`;
  })();

  const star = `<svg class="star" viewBox="-50 -50 100 100"><defs><radialGradient id="sg"><stop offset="0" stop-color="#fffbe6"/><stop offset=".6" stop-color="#ffd76a"/><stop offset="1" stop-color="#d79a2b"/></radialGradient></defs>
    <path d="M0-44 L7-10 L40 0 L7 10 L0 44 L-7 10 L-40 0 L-7-10Z" fill="url(#sg)"/>
    <path d="M0-26 L4-4 L26 0 L4 4 L0 26 L-4 4 L-26 0 L-4-4Z" fill="#fff" opacity=".7" transform="rotate(45)"/></svg>`;

  function qHtml(q) {
    const lab = `<label>${esc(q.label)}</label>`;
    if (q.t === "text") return `<div class="q" data-q="${q.id}">${lab}<input type="text" placeholder="${esc(q.ph || "")}"></div>`;
    if (q.t === "area") return `<div class="q" data-q="${q.id}">${lab}<textarea placeholder="${esc(q.ph || "")}"></textarea></div>`;
    if (q.t === "num") return `<div class="q" data-q="${q.id}">${lab}<input type="number" min="0" max="999" inputmode="numeric" placeholder="${esc(q.ph || "")}"></div>`;
    const chips = q.opts.map(o => `<button type="button" class="chip" data-v="${esc(o)}">${esc(o)}</button>`).join("");
    const other = q.other ? `<input type="text" placeholder="${esc(q.other)}" class="other">` : "";
    return `<div class="q" data-q="${q.id}">${lab}<div class="chips">${chips}</div>${other}</div>`;
  }
  const head = (icon, title) => `<div class="ch"><span class="ico">${svg(icon)}</span><h2>${title}</h2></div>`;
  const fact = (icon, label, val, wide) => `<div class="fact${wide ? " wide" : ""}"><span class="ic">${svg(icon)}</span>
    <div><small>${label}</small><b class="${val ? "" : "tbd"}">${val ? esc(val) : "буде повідомлено"}</b></div></div>`;

  function render() {
    const members = F.members.map(m => `<div class="member" data-m="${esc(m.name)}"><span class="av">${esc(m.name[0])}</span><span class="nm">${esc(m.name)}</span>
      <div class="seg"><button type="button" class="yes" data-v="yes">${svg("check")}Буду</button><button type="button" class="no" data-v="no">${svg("x")}Не зможу</button></div></div>`).join("");
    $("#app").innerHTML = `${garland}
      <div class="hero">${star}<div class="kicker">${esc(E.title)}</div><h1>Христос народився!</h1>
        <div class="who">Дорогі ${esc(listNames)}</div>
        <p class="lead">З великою радістю запрошуємо вас розділити з нами різдвяний вечір: затишок, смачну вечерю, колядки й щирі розмови.</p></div>
      <div class="orn-div">✦</div>
      <div class="card">${head("cal", "Запрошення")}<div class="facts">
        ${fact("cal", "Дата", E.date)}${fact("clock", "Початок", E.time)}${fact("pin", "Де", E.place, 1)}${fact("dress", "Дрес-код", E.dress, 1)}</div>
        ${E.note ? `<div class="note">${svg("info")}<span>${esc(E.note)}</span></div>` : ""}</div>
      <div class="card" id="c1">${head("people", "Хто буде")}${members}</div>
      <div class="card" id="c2">${head("chat", "Спочатку головне")}${reqQ.map(qHtml).join("")}</div>
      <div class="card" id="c3">${head("gift", "Кілька дрібниць")}${Q.filter(q => !q.req).map(qHtml).join("")}</div>
      <div class="foot">З теплом і світлом Різдва</div>
      <div class="bar" id="bar"><div><div class="prog-row"><span>Ваша відповідь</span><span id="cnt"></span></div>
        <div class="prog"><i id="pg"></i></div><button class="cta" id="go" disabled>${svg("send")}Прийняти запрошення</button><div class="err" id="err"></div></div></div>`;
    bind(); check(); reveal();
  }

  // Поява блоків під час прокрутки
  function reveal() {
    const els = document.querySelectorAll(".card, .fact, .member, .q, .orn-div, .foot");
    if (!("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }), { threshold: .12, rootMargin: "0px 0px -6% 0px" });
    els.forEach(el => {
      el.classList.add("rv");
      const i = [...el.parentNode.children].indexOf(el);
      el.style.setProperty("--d", (el.classList.contains("card") ? 0 : Math.min(i, 4) * 80) + "ms");
      io.observe(el);
    });
  }

  function bind() {
    document.querySelectorAll(".member").forEach(row => row.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      st.rsvp[row.dataset.m] = b.dataset.v;
      row.querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b)); check();
    }));
    document.querySelectorAll(".q").forEach(box => {
      const id = box.dataset.q, q = Q.find(x => x.id === id);
      if (q.t === "choice") {
        box.querySelectorAll(".chip").forEach(c => c.addEventListener("click", () => {
          box.querySelectorAll(".chip").forEach(x => x.classList.remove("on")); c.classList.add("on");
          const o = $(".other", box); if (o) o.value = ""; st.a[id] = c.dataset.v; check();
        }));
        const o = $(".other", box);
        if (o) o.addEventListener("input", () => { box.querySelectorAll(".chip").forEach(x => x.classList.remove("on")); st.a[id] = o.value.trim(); check(); });
      } else {
        $("input,textarea", box).addEventListener("input", e => { st.a[id] = e.target.value.trim(); check(); });
      }
    });
    $("#go").addEventListener("click", submit);
  }

  function done() {
    return names.filter(x => st.rsvp[x]).length + reqQ.filter(q => (st.a[q.id] || "").toString().trim()).length;
  }
  function check() {
    const d = done();
    $("#go").disabled = d < total;
    $("#cnt").textContent = `${d} з ${total}`;
    $("#pg").style.width = (d / total * 100) + "%";
  }

  async function submit() {
    const btn = $("#go"); btn.disabled = true; $("#err").textContent = "";
    const payload = { family: F.id, names, rsvp: st.rsvp, answers: st.a };
    try {
      if (C.sheetUrl) {
        // text/plain, щоб браузер не робив preflight; Apps Script приймає це без проблем
        const r = await fetch(C.sheetUrl, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(payload) });
        const j = await r.json();
        if (!j.ok) throw new Error("save failed");
      }
      localStorage.setItem(key, JSON.stringify(payload));
      thanks(payload);
    } catch (e) {
      btn.disabled = false;
      $("#err").textContent = "Не вдалося надіслати. Спробуйте ще раз за мить.";
    }
  }

  function thanks(p) {
    const yes = names.filter(n => p.rsvp[n] === "yes");
    const msg = yes.length ? `Чекаємо на вас: ${yes.join(", ")}.` : "Дякуємо, що повідомили. Ми завжди про вас пам'ятаємо.";
    ["c1", "c2", "c3", "bar"].forEach(id => { const el = $("#" + id); if (el) el.remove(); });
    $(".foot").insertAdjacentHTML("beforebegin", `<div class="card thanks"><h2>Дякуємо!</h2><p>${esc(msg)}</p>
      <p style="color:var(--muted);margin-top:10px;font-size:16px">Вашу відповідь збережено. На вас чекає сюрприз із відповідей усіх гостей.</p></div>`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  (function snow() {
    const c = $("#snow"), x = c.getContext("2d"), f = [];
    let W = 0, H = 0;
    // Висота лише росте: інакше на телефоні сніг стрибає, коли ховається адресний рядок.
    const rs = () => {
      const h = Math.max(innerWidth === W ? H : 0, innerHeight);
      if (innerWidth === W && h === H) return;
      W = c.width = innerWidth; H = c.height = h; c.style.height = h + "px";
    };
    rs(); addEventListener("resize", rs);
    const n = Math.min(100, Math.floor(innerWidth / 9));
    // z: глибина (0.3 далеко … 1 близько). Ближчі сніжинки більші й сильніше рухаються разом зі сторінкою.
    for (let i = 0; i < n; i++) { const z = Math.random() * .7 + .3;
      f.push({ x: Math.random() * W, y: Math.random() * H, z, r: z * 2.6 + .4, s: z * .55 + .1, d: Math.random() * 6.28 }); }
    // Позиція рахується напряму від прокрутки, без згладжування, тому сніг не відстає від сторінки.
    let prev = 0;
    (function loop(t = 0) {
      const k = prev ? Math.min((t - prev) / 16.7, 3) : 1; prev = t;
      const sy = scrollY, span = H + 12;
      x.clearRect(0, 0, W, H);
      f.forEach(p => {
        p.y = (p.y + p.s * k) % span; p.d += .01 * k; p.x += Math.sin(p.d) * .35 * p.z * k;
        const y = (((p.y - sy * p.z) % span) + span) % span - 6;
        x.fillStyle = `rgba(255,255,255,${.35 + p.z * .5})`;
        x.beginPath(); x.arc(p.x, y, p.r, 0, 6.28); x.fill();
      });
      requestAnimationFrame(loop);
    })();
  })();

  render();
  const saved = localStorage.getItem(key);
  if (saved) thanks(JSON.parse(saved));
})();
