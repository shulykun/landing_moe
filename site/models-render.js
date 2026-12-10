/* Единый каталог моделей Climate Hall — рендер карточек и фильтра.
   Правится вместе с models.js: одна подборка на все лендинги.
   Подключается так:
     <div class="model-filter" data-models-filter></div>
     <div class="models" data-models-src></div>
   Скрипты — в конце страницы, в порядке models.js -> models-render.js. */
(function () {
  var DATA = window.CH_MODELS || [];
  var TAIL = 'Характеристики — по данным производителей. Фактическая производительность на обогрев зависит от температуры на улице.';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function card(m) {
    var html = '<article class="model" data-kind="' + esc(m.kind) + '"' + (m.promo ? ' data-promo="1"' : '') + '>';
    if (m.tags && m.tags.length) {
      var tagHtml = function (t) { return '<span class="model-tag model-tag--' + esc(t.cls) + '">' + esc(t.t) + '</span>'; };
      var lines = 0;
      html += '<div class="model-tag-row">' + m.tags.map(function (t) {
        var h = tagHtml(t);
        if (lines === 2) { h = '</div><div class="model-tag-row">' + h; }
        lines++;
        return h;
      }).join('') + '</div>';
    } else if (m.tag) {
      html += '<span class="model-tag' + (m.tagCls ? ' model-tag--' + m.tagCls : '') + '">' + esc(m.tag) + '</span>';
    }
    html += '<h3>' + esc(m.name) + '</h3>';
    html += '<p class="model-sub">' + esc(m.sub) + (m.sub2 ? '<span class="sub2">' + esc(m.sub2) + '</span>' : '') + '</p>';
    if (m.img) {
      html += '<div class="model-photo model-photo--img"><img src="img/' + esc(m.img) + '" alt="' + esc(m.alt || m.name) +
        '" loading="lazy" decoding="async" width="' + (m.w || 1240) + '" height="' + (m.h || 400) + '"></div>';
    } else {
      html += '<div class="model-photo"><span>' + (m.ph || '') + '</span></div>';
    }
    if (m.specs && m.specs.length) {
      html += '<ul class="spec">' + m.specs.map(function (s) {
        return '<li><span>' + esc(s[0]) + '</span><span>' + esc(s[1]) + '</span></li>';
      }).join('') + '</ul>';
    }
    var act = m.cta || 'Узнать вашу цену';
    if (INLINE_FORM) {
      html += '<div class="model-actions model-actions--form"><form class="model-form" data-model="' + esc(m.name) +
        '" novalidate><input type="tel" name="phone" placeholder="+7 (___) ___-__-__" inputmode="tel" autocomplete="tel" aria-label="Телефон">' +
        '<button type="submit" class="btn btn-primary">' + esc(act) + '</button>' +
        '<p class="model-form__note">Позвоним и назовём цену с доставкой.</p><div class="model-form__msg" role="status" aria-live="polite"></div></form></div>';
    } else {
      html += '<div class="model-actions"><a class="btn btn-secondary btn-block" href="#lead" data-model="' + esc(m.name) +
        '" data-goal="hp_cta_model">' + esc(act) + '</a>';
    }
    if (!INLINE_FORM && m.link) {
      html += '<a class="model-link" href="' + esc(m.link) + '" target="_blank" rel="noopener nofollow" data-model="' +
        esc(m.name) + '" data-goal="hp_cta_model_external">Цена на сайте производителя</a>';
    }
    if (!INLINE_FORM) html += '</div>';
    html += '</article>';
    return html;
  }

  function brandList() {
    var out = [];
    DATA.forEach(function (m) {
      if (m.brand && out.indexOf(m.brand) < 0) out.push(m.brand);
    });
    return out;
  }

  var INLINE_FORM = !!document.querySelector('[data-models-filter][data-inline-form]');

  function render() {
    var boxes = document.querySelectorAll('[data-models-src]');
    var html = DATA.map(card).join('');
    for (var i = 0; i < boxes.length; i++) boxes[i].innerHTML = html;

    var filters = document.querySelectorAll('[data-models-filter]');
    for (var f = 0; f < filters.length; f++) {
      var el = filters[f];
      if (el.dataset.rendered) continue;
      el.dataset.rendered = '1';
      var btns = ['<button type="button" class="model-filter__btn model-filter__btn--promo" data-promo="1" aria-pressed="false">Акция</button>',
        '<button type="button" class="model-filter__btn" data-sort="heat" aria-pressed="false">Тепловой насос</button>',
        '<button type="button" class="model-filter__btn" data-sort="inverter" aria-pressed="false">Инвертор</button>',
        '<button type="button" class="model-filter__btn" data-sort="onoff" aria-pressed="false">On/Off</button>'];
      var brands = brandList();
      if (brands.length) btns.push('<span class="model-filter__label">Бренд</span>');
      brands.forEach(function (b) {
        btns.push('<button type="button" class="model-filter__btn" data-brand="' + esc(b) +
          '" aria-pressed="false">' + esc(b) + '</button>');
      });
      el.innerHTML = btns.join('');
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', render);
  else render();
})();
