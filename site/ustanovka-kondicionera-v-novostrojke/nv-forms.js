/**
 * Формы страницы «Установка кондиционера в новостройке» — блок nvForms.
 * Цель Метрики: lead — соответствует hp_form_submit в настройках счётчика 109687297.
 * Счётчик уже инициализирован в <head> страницы, повторно не инициализируем.
 */
(function () {
  'use strict';

  var COUNTER_ID = 109687297;
  var GOAL = 'hp_form_submit';
  var SEND_URL = '/api/lead';

  function reachGoal() {
    try {
      if (typeof window.ym === 'function') {
        window.ym(COUNTER_ID, 'reachGoal', GOAL);
      }
    } catch (e) {
      console.warn('metrika reachGoal failed', e);
    }
  }

  function phoneDigits(value) {
    return (value || '').replace(/\D/g, '');
  }

  function isPhoneOk(value) {
    var d = phoneDigits(value);
    return d.length >= 11 && (d[0] === '7' || d[0] === '8');
  }

  function showError(form, text) {
    var box = form.querySelector('.nv-form-error');
    if (!box) {
      box = document.createElement('div');
      box.className = 'nv-form-error';
      box.style.cssText = 'color:#dc3545;font-size:.88rem;margin-top:8px';
      form.appendChild(box);
    }
    box.textContent = text;
  }

  function clearError(form) {
    var box = form.querySelector('.nv-form-error');
    if (box) box.textContent = '';
  }

  function replaceWithSuccess(form, text) {
    var wrap = document.createElement('div');
    wrap.className = 'nv-success';
    wrap.textContent = text;
    form.parentNode.replaceChild(wrap, form);
  }

  function whatsappFallback(form) {
    var phone = form.querySelector('input[name="phone"]').value;
    var site = window.location.hostname;
    var text = 'Здравствуйте! Хочу расчёт установки кондиционера в новостройке. Телефон: ' + phone + '. Страница: ' + site;
    window.open('https://wa.me/79143350675?text=' + encodeURIComponent(text), '_blank');
    replaceWithSuccess(form, 'Открыли WhatsApp — отправьте сообщение, и мы свяжемся.');
  }

  function send(form) {
    var phoneInput = form.querySelector('input[name="phone"]');
    var phone = phoneInput.value;
    if (!isPhoneOk(phone)) {
      phoneInput.classList.add('is-invalid');
      showError(form, 'Проверьте номер телефона — нужны 11 цифр.');
      phoneInput.focus();
      return;
    }
    phoneInput.classList.remove('is-invalid');
    clearError(form);

    var subject = form.getAttribute('data-subject') || 'Заявка: установка в новостройке';
    var payload = new FormData();
    payload.append('phone', phone);
    payload.append('message', subject);
    payload.append('page', window.location.href);
    payload.append('source', form.getAttribute('data-source') || 'novostroyka');

    var btn = form.querySelector('button[type="submit"]');
    if (btn) { btn.disabled = true; btn.dataset.label = btn.textContent; btn.textContent = 'Отправляем…'; }

    fetch(SEND_URL, { method: 'POST', body: payload })
      .then(function (res) { return res.json(); })
      .then(function (data) {
        if (data && data.success) {
          reachGoal();
          replaceWithSuccess(form, 'Спасибо! Инженер свяжется с вами в течение рабочего дня и согласует время бесплатного замера.');
        } else {
          whatsappFallback(form);
        }
      })
      .catch(function () {
        whatsappFallback(form);
      })
      .then(function () {
        if (btn && btn.isConnected) {
          btn.disabled = false;
          btn.textContent = btn.dataset.label || 'Получить расчёт';
        }
      });
  }

  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('form[data-nv-form]').forEach(function (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        send(form);
      });
      var phone = form.querySelector('input[name="phone"]');
      if (phone) {
        phone.addEventListener('input', function () {
          if (isPhoneOk(phone.value)) phone.classList.remove('is-invalid');
        });
      }
    });

    // Открытие модальной формы из CTA-полосы и кнопок «Получить расчёт»
    document.querySelectorAll('[data-modal]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var overlay = document.getElementById('modalOverlay');
        if (overlay) {
          overlay.classList.add('active');
          document.body.style.overflow = 'hidden';
          var p = document.getElementById('modal-phone');
          if (p) setTimeout(function () { p.focus(); }, 250);
        }
      });
    });
  });

  // Каталог моделей: пути к фото в script.js заданы от корня сайта (/static/...),
  // а страница лежит в подкаталоге — правим src после того, как аккордеон отрисован.
  document.addEventListener('DOMContentLoaded', function () {
    var acc = document.getElementById('brandAccordion');
    if (!acc) return;
    acc.querySelectorAll('img.brand-model-img').forEach(function (img) {
      var src = img.getAttribute('src') || '';
      if (src.indexOf('static/') === 0) img.setAttribute('src', '../' + src);
      img.addEventListener('error', function () {
        img.style.display = 'none';
      });
    });
  });
})();
