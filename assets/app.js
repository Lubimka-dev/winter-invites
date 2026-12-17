(() => {
  if (window.LOCKED) return;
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

  // Анкета в кожного своя. req: обов'язкові; решта дрібниці, серед яких сховані ігрові питання.
  const ADULT = [
    { id: "word", t: "text", req: 1, label: "Одним словом: яким був для вас цей рік?", ph: "Наприклад: вдячний" },
    { id: "wish", t: "area", req: 1, label: "Ваше побажання всім присутнім на вечорі", ph: "Кілька теплих слів" },
    { id: "expect", t: "choice", req: 1, label: "Чого ви чекаєте від вечора найбільше?",
      opts: ["Смачної вечері", "Приємної компанії", "Колядок і музики", "Тихої розмови", "Подарунків"], other: "Або напишіть своє" },
    { id: "carol", t: "text", req: 1, label: "Ваша улюблена колядка", ph: "Назва або перший рядок" },
    { id: "allergy", t: "text", req: 1, label: "Алергії та продукти, які ви не їсте", ph: "Якщо немає, так і напишіть" },
    { id: "gift", t: "text", label: "Який подарунок ви б зараз хотіли отримати?", ph: "Мрія без бюджету" },
    { id: "late", t: "choice", label: "Хто з вашої родини завжди збирається найдовше?", opts: names },
    { id: "mandarins", t: "num", label: "Скільки мандаринів ви з'їсте за вечір?", ph: "0" },
    { id: "second", t: "choice", label: "Хто з вас перший попросить добавки?", opts: names },
    { id: "movie", t: "text", label: "Різдвяний фільм, який ви готові дивитися щороку", ph: "Назва" },
    { id: "word2", t: "text", label: "Яке слово вам найважче вимовити швидко?", ph: "Що першим спало на думку" }
  ];
  const CHILD = [
    { id: "expect", t: "choice", req: 1, label: "Чого ти найбільше чекаєш на святі?",
      opts: ["Смаколиків", "Подарунків", "Ігор", "Колядок", "Гостей"], other: "Або напиши своє" },
    { id: "carol", t: "text", req: 1, label: "Твоя улюблена колядка", ph: "Назва або перший рядок" },
    { id: "allergy", t: "text", req: 1, label: "Що тобі не можна або не смакує?", ph: "Якщо все можна, так і напиши" },
    { id: "kid", t: "text", label: "Що ти приготуєш для всіх?", ph: "Колядку, вірш, історію або загадку" },
    { id: "gift", t: "text", label: "Який подарунок ти найбільше хочеш?", ph: "Мрія" },
    { id: "mandarins", t: "num", label: "Скільки мандаринів ти з'їси?", ph: "0" },
    { id: "late", t: "choice", label: "Хто вдома збирається найдовше?", opts: names },
    { id: "second", t: "choice", label: "Хто перший попросить добавки?", opts: names }
  ];
  const FAM = [
    { id: "bring", t: "text", req: 1, label: "Що ви принесете до столу?", ph: "Страва, напій чи десерт" },
    { id: "table", t: "text", label: "Що неодмінно має бути на святковому столі?", ph: "Без чого ніяк" }
  ];
  const setOf = m => m.child ? CHILD : ADULT;

  // Чернетка зберігається на телефоні після кожної зміни
  const key = "rizdvo-" + F.id;
  let st = { v: 2, rsvp: {}, p: {}, f: {}, sent: "", tab: "" };
  try { const s = JSON.parse(localStorage.getItem(key)); if (s && s.v === 2) st = s; } catch (e) {}
  names.forEach(n => st.p[n] = st.p[n] || {});
  const save = () => { try { localStorage.setItem(key, JSON.stringify(st)); } catch (e) {} };

  const going = () => F.members.filter(m => st.rsvp[m.name] === "yes");
  const filled = v => (v || "").toString().trim() !== "";
  const left = m => setOf(m).filter(q => q.req && !filled(st.p[m.name][q.id])).length;
  function payload() {
    const people = {};
    going().forEach(m => people[m.name] = st.p[m.name]);
    return { family: F.id, names, rsvp: st.rsvp, answers: { family: going().length ? st.f : {}, people } };
  }
  const snapshot = () => JSON.stringify([names.map(n => st.rsvp[n] || ""), payload().answers]);
  let editing = false;

  const garland = (() => {
    const cols = ["#ff5d6c", "#ffd36b", "#6be0a6", "#ff9ee0", "#7cc7ff"];
    let b = "", glow = ["", ""], w = 720, n = 16, path = "M0 18";
    for (let i = 0; i < 4; i++) path += ` Q ${w * (i * 2 + 1) / 8} 40 ${w * (i + 1) / 4} 18`;
    for (let i = 0; i < n; i++) {
      const t = (i + .5) / n, seg = Math.min(3, Math.floor(t * 4)), lt = t * 4 - seg;
      const x0 = w * seg / 4, x2 = w * (seg + 1) / 4, x1 = (x0 + x2) / 2;
      const x = (1 - lt) ** 2 * x0 + 2 * (1 - lt) * lt * x1 + lt ** 2 * x2;
      const y = (1 - lt) ** 2 * 18 + 2 * (1 - lt) * lt * 40 + lt ** 2 * 18;
      glow[i % 2] += `<ellipse cx="${x}" cy="${y + 15}" rx="11" ry="15" fill="${cols[i % 5]}" opacity=".28"/>`;
      b += `<g class="bulb" style="color:${cols[i % 5]}"><line x1="${x}" y1="${y}" x2="${x}" y2="${y + 5}" stroke="#7a6a3a"/>
        <ellipse cx="${x}" cy="${y + 15}" rx="5.5" ry="8.5" fill="currentColor"/></g>`;
    }
    return `<div class="garland"><svg viewBox="0 0 ${w} 74" preserveAspectRatio="none">
      <path d="${path}" fill="none" stroke="#6a5526" stroke-width="2"/>${b}</svg>
      ${glow.map(g => `<svg class="glow" viewBox="0 0 ${w} 74" preserveAspectRatio="none">${g}</svg>`).join("")}
      <div class="orn o1"><i></i></div><div class="orn o2"><i></i></div><div class="orn o3"><i></i></div></div>`;
  })();

  const star = `<svg class="star" viewBox="-50 -50 100 100"><defs><radialGradient id="sg"><stop offset="0" stop-color="#fffbe6"/><stop offset=".6" stop-color="#ffd76a"/><stop offset="1" stop-color="#d79a2b"/></radialGradient></defs>
    <path d="M0-44 L7-10 L40 0 L7 10 L0 44 L-7 10 L-40 0 L-7-10Z" fill="url(#sg)"/>
    <path d="M0-26 L4-4 L26 0 L4 4 L0 26 L-4 4 L-26 0 L-4-4Z" fill="#fff" opacity=".7" transform="rotate(45)"/></svg>`;

  const MAX = 2; // скільки плиток можна обрати
  // Відповідь із вибором зберігається рядком «А, Б»; усе, чого немає серед плиток, це власний варіант
  function parse(q, val) {
    const parts = val ? val.split(", ") : [];
    return { chips: parts.filter(x => q.opts.includes(x)), own: parts.filter(x => !q.opts.includes(x)).join(", ") };
  }

  function qHtml(q, val) {
    const lab = `<label>${esc(q.label)}</label>`, v = esc(val || "");
    if (q.t === "text") return `<div class="q" data-q="${q.id}">${lab}<input type="text" value="${v}" placeholder="${esc(q.ph || "")}"></div>`;
    if (q.t === "area") return `<div class="q" data-q="${q.id}">${lab}<textarea placeholder="${esc(q.ph || "")}">${v}</textarea></div>`;
    if (q.t === "num") return `<div class="q" data-q="${q.id}">${lab}<input type="number" min="0" max="999" inputmode="numeric" value="${v}" placeholder="${esc(q.ph || "")}"></div>`;
    const sel = parse(q, val);
    const chips = q.opts.map(o => `<button type="button" class="chip${sel.chips.includes(o) ? " on" : ""}" data-v="${esc(o)}">${esc(o)}</button>`).join("");
    const other = q.other ? `<input type="text" class="other" placeholder="${esc(q.other)}" value="${esc(sel.own)}">` : "";
    return `<div class="q" data-q="${q.id}">${lab}<div class="pick">Можна обрати ${MAX}</div><div class="chips">${chips}</div>${other}</div>`;
  }
  const head = (icon, title) => `<div class="ch"><span class="ico">${svg(icon)}</span><h2>${title}</h2></div>`;
  const fact = (icon, label, val, wide) => `<div class="fact${wide ? " wide" : ""}"><span class="ic">${svg(icon)}</span>
    <div><small>${label}</small><b class="${val ? "" : "tbd"}">${val ? esc(val) : "буде повідомлено"}</b></div></div>`;
  const av = n => `<span class="av">${esc(n[0])}</span>`;

  function formHtml() {
    const members = F.members.map(m => `<div class="member" data-m="${esc(m.name)}">${av(m.name)}<span class="nm">${esc(m.name)}</span>
      <div class="seg">${[["yes", "check", "Буду"], ["no", "x", "Не зможу"]].map(([v, i, t]) =>
        `<button type="button" class="${v}${st.rsvp[m.name] === v ? " on" : ""}" data-v="${v}">${svg(i)}${t}</button>`).join("")}</div></div>`).join("");
    const tabs = F.members.map(m => `<button type="button" class="tab" data-m="${esc(m.name)}">${esc(m.name)}<em></em></button>`).join("");
    const panels = F.members.map(m => { const Q = setOf(m), a = st.p[m.name];
      return `<div class="panel" data-m="${esc(m.name)}">
        ${Q.filter(q => q.req).map(q => qHtml(q, a[q.id])).join("")}
        <div class="sub">Кілька дрібниць (за бажанням)</div>
        ${Q.filter(q => !q.req).map(q => qHtml(q, a[q.id])).join("")}
        <button type="button" class="next"></button></div>`; }).join("");
    return `${st.sent ? `<div class="note draft">${svg("info")}<span>Ви редагуєте надіслану відповідь. Щоб зміни дійшли, натисніть «Зберегти зміни».</span></div>` : ""}
      <div class="card" id="c1">${head("people", "Хто буде")}${members}</div>
      <div class="card" id="c2">${head("chat", "Анкета кожного")}<p class="hint">Передавайте телефон по черзі. Усе зберігається саме.</p>
        <div class="tabs">${tabs}</div>${panels}</div>
      <div class="card" id="c3">${head("gift", "Від усієї родини")}${FAM.map(q => qHtml(q, st.f[q.id])).join("")}</div>`;
  }

  function summaryHtml() {
    const yes = going().map(m => m.name);
    const list = (Q, a) => Q.filter(q => filled(a[q.id])).map(q => `<dt>${esc(q.label)}</dt><dd>${esc(a[q.id])}</dd>`).join("");
    const rows = F.members.map(m => { const on = st.rsvp[m.name] === "yes";
      const who = `${av(m.name)}<span class="nm">${esc(m.name)}</span><span class="tag${on ? " on" : ""}">${on ? "буде" : "не зможе"}</span>`;
      return on ? `<details class="person"><summary class="member">${who}</summary><dl>${list(setOf(m), st.p[m.name])}</dl></details>`
                : `<div class="member">${who}</div>`; }).join("");
    return `<div class="card thanks" id="sum"><h2>Дякуємо!</h2>
        <p>${yes.length ? `Запрошення прийнято. Чекаємо на вас: ${esc(yes.join(", "))}.` : "Дякуємо, що повідомили. Ми завжди про вас пам'ятаємо."}</p>
        <p class="hint">Відповіді надіслано. Торкніться імені, щоб переглянути їх. На вас чекає сюрприз із відповідей усіх гостей.</p></div>
      <div class="card">${head("chat", "Ваші відповіді")}${rows}
        ${yes.length && list(FAM, st.f) ? `<div class="sub">Від усієї родини</div><dl>${list(FAM, st.f)}</dl>` : ""}
        <button type="button" class="next" id="edit">Редагувати відповіді</button></div>`;
  }

  function render() {
    const sent = st.sent && !editing && st.sent === snapshot();
    $("#app").innerHTML = `${garland}
      <div class="hero">${star}<div class="kicker">${esc(E.title)}</div><h1>Христос народився!</h1>
        <div class="who">Дорогі ${esc(listNames)}</div>
        <p class="lead">З великою радістю запрошуємо вас розділити з нами різдвяний вечір: затишок, смачну вечерю, колядки й щирі розмови.</p></div>
      <div class="orn-div">✦</div>
      <div class="card">${head("cal", "Запрошення")}<div class="facts">
        ${fact("cal", "Дата", E.date)}${fact("clock", "Початок", E.time)}${fact("pin", "Де", E.place, 1)}${fact("dress", "Дрес-код", E.dress, 1)}</div>
        ${E.note ? `<div class="note">${svg("info")}<span>${esc(E.note)}</span></div>` : ""}</div>
      ${sent ? summaryHtml() : formHtml()}
      <div class="foot">З теплом і світлом Різдва</div>
      ${sent ? "" : `<div class="bar" id="bar"><div><div class="prog-row"><span>Ваша відповідь</span><span id="cnt"></span></div>
        <div class="prog"><i id="pg"></i></div><button class="cta" id="go" disabled>${svg("send")}${st.sent ? "Зберегти зміни" : "Прийняти запрошення"}</button><div class="err" id="err"></div></div></div>`}`;
    if (sent) $("#edit").addEventListener("click", () => { editing = true; render(); $("#c1").scrollIntoView({ behavior: "smooth", block: "center" }); });
    else { bind(); check(); }
    reveal();
  }

  // Поява блоків під час прокрутки
  function reveal() {
    const els = document.querySelectorAll(".card, .fact, .member, .q, .orn-div, .foot");
    if (!("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }), { threshold: .05, rootMargin: "0px 0px -6% 0px" });
    els.forEach(el => {
      el.classList.add("rv");
      const i = [...el.parentNode.children].indexOf(el);
      el.style.setProperty("--d", (el.classList.contains("card") ? 0 : Math.min(i, 4) * 80) + "ms");
      io.observe(el);
    });
  }

  function bindQuestions(root, Q, a) {
    root.querySelectorAll(".q").forEach(box => {
      const id = box.dataset.q, q = Q.find(x => x.id === id);
      const set = v => { a[id] = v; save(); check(); };
      if (q.t === "choice") {
        const o = $(".other", box), chips = [...box.querySelectorAll(".chip")];
        let picked = parse(q, a[id]).chips; // у порядку вибору: при переборі знімається найдавніша
        const apply = () => {
          const own = o ? o.value.trim() : "";
          while (picked.length > MAX - (own ? 1 : 0)) picked.shift();
          chips.forEach(x => x.classList.toggle("on", picked.includes(x.dataset.v)));
          set(picked.concat(own || []).join(", "));
        };
        chips.forEach(c => c.addEventListener("click", () => {
          const v = c.dataset.v, had = picked.includes(v);
          picked = picked.filter(x => x !== v);
          if (!had) picked.push(v);
          apply();
        }));
        if (o) o.addEventListener("input", apply);
      } else {
        $("input,textarea", box).addEventListener("input", e => set(e.target.value.trim()));
      }
    });
  }

  function openTab(name, scroll) {
    st.tab = name; save(); check();
    if (scroll) $("#c2 .tabs").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function bind() {
    document.querySelectorAll("#c1 .member").forEach(row => row.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      st.rsvp[row.dataset.m] = b.dataset.v;
      row.querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b)); save(); check();
    }));
    document.querySelectorAll(".panel").forEach(p => bindQuestions(p, setOf(F.members.find(m => m.name === p.dataset.m)), st.p[p.dataset.m]));
    bindQuestions($("#c3"), FAM, st.f);
    document.querySelectorAll(".tab").forEach(t => t.addEventListener("click", () => openTab(t.dataset.m)));
    document.querySelectorAll(".panel .next").forEach(b => b.addEventListener("click", () => openTab(b.dataset.to, true)));
    $("#go").addEventListener("click", submit);
  }

  // Оновлює вкладки, лічильник і кнопку під поточний стан
  function check() {
    const g = going(), gn = g.map(m => m.name);
    const cur = gn.includes(st.tab) ? st.tab : gn[0];
    $("#c2").hidden = $("#c3").hidden = !g.length;
    document.querySelectorAll(".tab").forEach(t => {
      const m = F.members.find(x => x.name === t.dataset.m), n = left(m);
      t.hidden = !gn.includes(m.name);
      t.classList.toggle("on", m.name === cur);
      t.classList.toggle("ok", !n);
      $("em", t).textContent = n || "✓";
    });
    document.querySelectorAll(".panel").forEach(p => {
      p.hidden = p.dataset.m !== cur;
      const i = gn.indexOf(p.dataset.m), rest = gn.slice(i + 1).concat(gn.slice(0, Math.max(i, 0)));
      const to = rest.find(n => left(F.members.find(m => m.name === n))), b = $(".next", p);
      b.hidden = !to; if (to) { b.dataset.to = to; b.textContent = `Далі: ${to} →`; }
    });
    const famReq = g.length ? FAM.filter(q => q.req) : [];
    const total = names.length + g.reduce((s, m) => s + setOf(m).filter(q => q.req).length, 0) + famReq.length;
    const d = total - names.filter(n => !st.rsvp[n]).length - g.reduce((s, m) => s + left(m), 0) - famReq.filter(q => !filled(st.f[q.id])).length;
    $("#go").disabled = d < total;
    $("#cnt").textContent = `${d} з ${total}`;
    $("#pg").style.width = (d / total * 100) + "%";
  }

  async function submit() {
    const btn = $("#go"); btn.disabled = true; $("#err").textContent = "";
    const snap = snapshot();
    try {
      if (C.sheetUrl) {
        // text/plain, щоб браузер не робив preflight; Apps Script приймає це без проблем
        const r = await fetch(C.sheetUrl, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(payload()) });
        const j = await r.json();
        if (!j.ok) throw new Error("save failed");
      }
      st.sent = snap; editing = false; save(); render();
      $("#sum").scrollIntoView({ behavior: "smooth", block: "center" });
    } catch (e) {
      btn.disabled = false;
      $("#err").textContent = "Не вдалося надіслати. Відповіді збережені на телефоні, спробуйте ще раз.";
    }
  }

  render();
})();
