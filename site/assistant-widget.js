/* Climate Hall — виджет виртуального ассистента.
   Подключается на любую страницу: <script src="/assistant-widget.js" defer></script>
   Бэкенд: POST /api/assistant  (Flask, /root/climatehall-assistant) */
(function () {
  'use strict';
  if (window.__CH_ASSISTANT__) return;
  window.__CH_ASSISTANT__ = true;

  var CSS = `
  .ch-a-btn{position:fixed;right:18px;bottom:18px;z-index:9998;display:flex;align-items:center;gap:9px;
    background:linear-gradient(135deg,#ff7a3c,#f2601f);color:#fff;border:none;border-radius:999px;
    padding:13px 20px;font:700 15px/1 -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;
    box-shadow:0 10px 26px rgba(242,96,31,.38);cursor:pointer;transition:transform .15s ease,box-shadow .15s ease}
  .ch-a-btn:hover{transform:translateY(-2px);box-shadow:0 14px 30px rgba(242,96,31,.46)}
  .ch-a-btn svg{width:20px;height:20px;flex:0 0 auto}
  .ch-a-badge{position:absolute;top:-4px;right:-4px;width:12px;height:12px;border-radius:50%;
    background:#22c55e;border:2px solid #fff}
  .ch-a-panel{position:fixed;right:18px;bottom:18px;z-index:9999;width:378px;max-width:calc(100vw - 24px);
    height:600px;max-height:calc(100vh - 36px);background:#fff;border-radius:18px;overflow:hidden;
    box-shadow:0 24px 60px rgba(11,58,91,.28);display:none;flex-direction:column;
    font:15px/1.5 -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#12222e}
  .ch-a-panel.open{display:flex}
  .ch-a-head{background:linear-gradient(135deg,#0f172a,#1e3a5f);color:#fff;padding:14px 16px;display:flex;gap:11px;align-items:center}
  .ch-a-ava{width:38px;height:38px;border-radius:50%;background:rgba(255,255,255,.14);display:flex;align-items:center;
    justify-content:center;font-size:19px;flex:0 0 auto}
  .ch-a-head b{display:block;font-size:15px;line-height:1.2}
  .ch-a-head span{font-size:12px;color:#9fb6cc}
  .ch-a-x{margin-left:auto;background:none;border:none;color:#cfe1f0;font-size:22px;line-height:1;cursor:pointer;padding:2px 4px}
  .ch-a-log{flex:1;overflow-y:auto;padding:14px;background:#f6f9fc;display:flex;flex-direction:column;gap:10px}
  .ch-a-m{max-width:86%;padding:10px 13px;border-radius:14px;font-size:14.5px;white-space:pre-line;word-wrap:break-word}
  .ch-a-m.bot{background:#fff;border:1px solid #e3ecf4;border-bottom-left-radius:5px;align-self:flex-start;color:#12222e}
  .ch-a-m.me{background:#0f6fb8;color:#fff;border-bottom-right-radius:5px;align-self:flex-end}
  .ch-a-m.err{background:#fff1ed;border-color:#ffd4c4;color:#8a2c0c}
  .ch-a-q{display:flex;flex-wrap:wrap;gap:7px}
  .ch-a-q button{background:#fff;border:1px solid #cfdfec;color:#0f5c96;border-radius:999px;padding:7px 12px;
    font:600 13px/1 inherit;cursor:pointer}
  .ch-a-q button:hover{background:#eef6fd;border-color:#9dc4e2}
  .ch-a-form{display:flex;gap:8px;padding:10px;border-top:1px solid #e7eff6;background:#fff}
  .ch-a-form input[type=text]{flex:1;border:1px solid #cfdfec;border-radius:10px;padding:11px 12px;font:14.5px inherit;outline:none}
  .ch-a-form input[type=text]:focus{border-color:#0f6fb8;box-shadow:0 0 0 3px rgba(15,111,184,.12)}
  .ch-a-form button{background:#0f6fb8;color:#fff;border:none;border-radius:10px;padding:0 15px;font:700 14px inherit;cursor:pointer}
  .ch-a-form button:disabled{opacity:.55;cursor:default}
  .ch-a-foot{font-size:11px;color:#8aa0b3;text-align:center;padding:0 10px 9px;background:#fff}
  .ch-a-typing{display:flex;gap:4px;align-items:center;padding:10px 13px}
  .ch-a-typing i{width:6px;height:6px;border-radius:50%;background:#9bb4c8;animation:chaB 1.2s infinite}
  .ch-a-typing i:nth-child(2){animation-delay:.2s}.ch-a-typing i:nth-child(3){animation-delay:.4s}
  @keyframes chaB{0%,60%,100%{transform:translateY(0);opacity:.5}30%{transform:translateY(-4px);opacity:1}}
  @media (max-width:899px){
    /* на мобильных есть sticky-бар снизу: виджет — круглая кнопка над ним */
    .ch-a-btn{right:14px;bottom:calc(84px + env(safe-area-inset-bottom));width:54px;height:54px;padding:0;
      justify-content:center;border-radius:50%}
    .ch-a-btn span{display:none}
  }
  @media (max-width:520px){
    .ch-a-btn{bottom:calc(84px + env(safe-area-inset-bottom))}
    .ch-a-panel{right:0;bottom:0;width:100vw;max-width:100vw;height:100vh;max-height:100vh;border-radius:0}
    .ch-a-panel.open .ch-a-head{border-radius:0}
  }`;

  var st = document.createElement('style');
  st.textContent = CSS;
  document.head.appendChild(st);

  var btn = document.createElement('button');
  btn.className = 'ch-a-btn';
  btn.type = 'button';
  btn.setAttribute('aria-label', 'Открыть чат с помощником');
  btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 9.9 9.9 0 0 1-3.2-.5L3 21l1.6-4.7A8.4 8.4 0 1 1 21 11.5Z"/></svg><span>Спросить про монтаж</span><i class="ch-a-badge"></i>';

  var panel = document.createElement('div');
  panel.className = 'ch-a-panel';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'Виртуальный помощник Climate Hall');
  panel.innerHTML =
    '<div class="ch-a-head"><div class="ch-a-ava">❄️</div><div><b>Помощник Climate Hall</b>' +
    '<span>Онлайн · отвечает сразу</span></div>' +
    '<button class="ch-a-x" type="button" aria-label="Закрыть">×</button></div>' +
    '<div class="ch-a-log" id="chALog"></div>' +
    '<form class="ch-a-form" id="chAForm"><input type="text" id="chAInput" autocomplete="off" ' +
    'placeholder="Ваш вопрос…" maxlength="500"><button type="submit" id="chASend">→</button></form>' +
    '<div class="ch-a-foot">Не ИИ-юрист и не смета — подскажу по монтажу, цену назовёт Дмитрий на замере</div>';

  document.body.appendChild(btn);
  document.body.appendChild(panel);

  var log = panel.querySelector('#chALog');
  var form = panel.querySelector('#chAForm');
  var input = panel.querySelector('#chAInput');
  var sendBtn = panel.querySelector('#chASend');
  var opened = false, sid = null, busy = false;

  function goal(name, place) {
    try {
      if (typeof window.ym === 'function' && window.__HP_METRIKA_ID__) {
        window.ym(window.__HP_METRIKA_ID__, 'reachGoal', name);
      }
    } catch (e) {}
    try { window.dataLayer = window.dataLayer || []; window.dataLayer.push({ event: name, place: place || 'assistant' }); } catch (e) {}
  }

  function add(text, who) {
    var d = document.createElement('div');
    d.className = 'ch-a-m ' + (who || 'bot');
    d.textContent = text;
    log.appendChild(d);
    log.scrollTop = log.scrollHeight;
    return d;
  }

  function typing(on) {
    var t = log.querySelector('.ch-a-typing');
    if (on && !t) {
      var w = document.createElement('div');
      w.className = 'ch-a-m bot ch-a-typing';
      w.innerHTML = '<i></i><i></i><i></i>';
      log.appendChild(w);
      log.scrollTop = log.scrollHeight;
    } else if (!on && t) { t.remove(); }
  }

  function chips(list) {
    var old = log.querySelector('.ch-a-q');
    if (old) old.remove();
    if (!list || !list.length) return;
    var box = document.createElement('div');
    box.className = 'ch-a-q';
    list.forEach(function (q) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = q;
      b.addEventListener('click', function () { box.remove(); send(q); });
      box.appendChild(b);
    });
    log.appendChild(box);
    log.scrollTop = log.scrollHeight;
  }

  function sidGet() {
    if (sid) return sid;
    try { sid = sessionStorage.getItem('chASid'); } catch (e) {}
    if (!sid) {
      sid = 'w' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
      try { sessionStorage.setItem('chASid', sid); } catch (e) {}
    }
    return sid;
  }

  function send(text) {
    if (busy || !text) return;
    busy = true; sendBtn.disabled = true;
    add(text, 'me');
    input.value = '';
    typing(true);
    var xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/assistant', true);
    xhr.setRequestHeader('Content-Type', 'application/json');
    xhr.timeout = 25000;
    xhr.onload = function () {
      typing(false); busy = false; sendBtn.disabled = false;
      var d = null;
      try { d = JSON.parse(xhr.responseText); } catch (e) {}
      if (d && d.reply) {
        add(d.reply, 'bot');
        chips(d.quick);
        if (d.step === 'done') goal('hp_form_submit', 'assistant');
      } else {
        add('Не получилось ответить. Напишите в Telegram: https://t.me/climate_hall или в МАКС: https://max.ru/id253811452201_biz', 'err');
      }
    };
    xhr.onerror = xhr.ontimeout = function () {
      typing(false); busy = false; sendBtn.disabled = false;
      add('Связь пропала. Напишите в Telegram: https://t.me/climate_hall или в МАКС: https://max.ru/id253811452201_biz, либо позвоните +7 (914) 335-06-75', 'err');
    };
    xhr.send(JSON.stringify({ message: text, sid: sidGet(), page: location.href }));
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    send(input.value.trim());
  });

  function openPanel() {
    panel.classList.add('open');
    btn.style.display = 'none';
    if (!opened) {
      opened = true;
      goal('hp_assistant_open', 'assistant');
      add('Здравствуйте! Я помощник Climate Hall. Подскажу по цене, срокам, гарантии и монтажу до ремонта — что интересует?');
      chips(['Сколько стоит?', 'Новостройка до ремонта', 'Согласование с УК', 'Какая гарантия?', 'Записаться на замер']);
    }
    setTimeout(function () { input.focus(); }, 150);
  }
  window.chOpenAssistant = openPanel;
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-open-assistant]');
    if (t) { e.preventDefault(); openPanel(); }
  });

  btn.addEventListener('click', function (e) {
    /* клик по кнопке всплывает до делегированного обработчика [data-open-assistant] — не считаем дважды */
    e.stopPropagation();
    if (e.currentTarget.hasAttribute('data-open-assistant')) e.preventDefault();
    if (panel.classList.contains('open')) return;
    panel.classList.add('open');
    btn.style.display = 'none';
    if (!opened) {
      opened = true;
      goal('hp_assistant_open', 'assistant');
      add('Здравствуйте! Я помощник Climate Hall. Подскажу по цене, срокам, гарантии и монтажу до ремонта — что интересует?');
      chips(['Сколько стоит?', 'Новостройка до ремонта', 'Согласование с УК', 'Какая гарантия?', 'Записаться на замер']);
    }
    setTimeout(function () { input.focus(); }, 150);
  });

  panel.querySelector('.ch-a-x').addEventListener('click', function () {
    panel.classList.remove('open');
    btn.style.display = '';
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && panel.classList.contains('open')) {
      panel.classList.remove('open'); btn.style.display = '';
    }
  });
})();
