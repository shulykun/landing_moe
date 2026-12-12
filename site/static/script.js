// Yandex Metrika — virtual pageviews
(function() {
    function hit(url) {
        if (typeof ym === 'function') {
            ym(109687297, 'hit', url);
        }
    }

    // --- Навигация (меню) ---
    document.querySelectorAll('.site-nav a').forEach(function(a) {
        // Phone link — separate goal
        if (a.classList.contains('site-nav-phone') || a.href.startsWith('tel:')) {
            a.addEventListener('click', function() {
                hit('/click/phone-header');
            });
            return;
        }
        a.addEventListener('click', function() {
            hit('/nav/' + a.textContent.trim().toLowerCase().replace(/\s+/g, '-'));
        });
    });

    // --- Все клики по телефону (header, footer, FAB) ---
    document.querySelectorAll('a[href^="tel:"]').forEach(function(a) {
        if (a.classList.contains('site-nav-phone')) return; // already tracked above
        var placement = 'other';
        if (a.classList.contains('call-fab')) placement = 'fab';
        else if (a.closest('footer')) placement = 'footer';
        else if (a.classList.contains('office-value')) placement = 'contacts';
        a.addEventListener('click', function() {
            hit('/click/phone-' + placement);
        });
    });

    // --- CTA-кнопки (data-modal) ---
    document.querySelectorAll('[data-modal]').forEach(function(btn) {
        btn.addEventListener('click', function() {
            hit('/cta/' + btn.textContent.trim().toLowerCase().replace(/\s+/g, '-'));
        });
    });

    // --- Кнопка Расчёт в навигации ---
    var navCta = document.querySelector('.site-nav-cta');
    if (navCta) {
        navCta.addEventListener('click', function() {
            hit('/nav/raschet');
        });
    }

    // --- Hero мобильный CTA ---
    var heroCta = document.querySelector('.hero-cta-mobile');
    if (heroCta) {
        heroCta.addEventListener('click', function() {
            hit('/cta/hero-mobile-raschet');
        });
    }

    // --- Бренды (клик по тегу) ---
    document.querySelectorAll('.brand-tag').forEach(function(btn) {
        btn.addEventListener('click', function() {
            hit('/brand/' + btn.dataset.brand);
        });
    });

    // --- Ссылка на сайт бренда ---
    document.addEventListener('click', function(e) {
        var link = e.target.closest('.brand-showcase-link');
        if (link) {
            var activeBtn = document.querySelector('.brand-tag.active');
            var brandKey = activeBtn ? activeBtn.dataset.brand : 'unknown';
            hit('/brand/' + brandKey + '/site');
        }
    });

    // --- Telegram ---
    document.querySelectorAll('a[href*="t.me/climate_hall"]').forEach(function(a) {
        a.addEventListener('click', function() {
            hit('/social/telegram');
        });
    });

    // --- МАКС ---
    document.querySelectorAll('a[href*="max.ru"]').forEach(function(a) {
        a.addEventListener('click', function() {
            hit('/social/maks');
        });
    });

    // --- WhatsApp ---
    document.querySelectorAll('a[href*="wa.me"]').forEach(function(a) {
        a.addEventListener('click', function() {
            hit('/social/whatsapp');
        });
    });

    // --- Кнопка «Что входит в мойку» ---
    var washBtn = document.querySelector('a[href="#maintenance-detail"]');
    if (washBtn) {
        washBtn.addEventListener('click', function() {
            hit('/cta/chto-vhodit-v-moyku');
        });
    }

    // --- Форма отправлена ---
    document.addEventListener('submit', function(e) {
        var formId = e.target.id || 'unknown';
        hit('/form/submit/' + formId);
    });
})();

// Sticky header: hide logo on scroll
(function() {
    const header = document.querySelector('.site-header');
    if (!header) return;
    let ticking = false;
    window.addEventListener('scroll', function() {
        if (!ticking) {
            requestAnimationFrame(function() {
                header.classList.toggle('scrolled', window.scrollY > 60);
                ticking = false;
            });
            ticking = true;
        }
    });
})();

// Dynamically set brand-tags sticky top to match header height
(function() {
    const header = document.querySelector('.site-header');
    const tags = document.querySelector('.brand-tags');
    if (!header || !tags) return;
    const ro = new ResizeObserver(function() {
        tags.style.top = header.offsetHeight + 'px';
    });
    ro.observe(header);
})();

// Phone mask
function initPhoneMask() {
    const phoneInputs = document.querySelectorAll('input[type="tel"]');
    
    phoneInputs.forEach(input => {
        input.addEventListener('input', function(e) {
            let value = e.target.value.replace(/\D/g, '');
            
            if (value.startsWith('8')) {
                value = '7' + value.slice(1);
            }
            
            if (value.startsWith('7')) {
                let formatted = '+7';
                if (value.length > 1) {
                    formatted += ' (' + value.slice(1, 4);
                }
                if (value.length >= 4) {
                    formatted += ') ' + value.slice(4, 7);
                }
                if (value.length >= 7) {
                    formatted += '-' + value.slice(7, 9);
                }
                if (value.length >= 9) {
                    formatted += '-' + value.slice(9, 11);
                }
                e.target.value = formatted;
            } else if (value.length > 0) {
                e.target.value = '+7 (' + value.slice(0, 3);
                if (value.length >= 3) {
                    e.target.value += ') ' + value.slice(3, 6);
                }
                if (value.length >= 6) {
                    e.target.value += '-' + value.slice(6, 8);
                }
                if (value.length >= 8) {
                    e.target.value += '-' + value.slice(8, 10);
                }
            }
        });
        
        input.addEventListener('focus', function(e) {
            if (!e.target.value) {
                e.target.value = '+7 (';
            }
        });
    });
}

// Единая отправка цели в Метрику. Только те цели, которые заведены в счётчике.
function hpGoal(name, params) {
    try {
        if (typeof ym === 'function') ym(109687297, 'reachGoal', name, params || {});
    } catch (e) {}
}

// Детализация: тем же событием уходит ВТОРАЯ цель — её имя и есть категория/действие.
// Так они видны в Метрике как обычные цели, без мусора внутри основной цели.
function hpDetail(category, action, label) {
    var n = 'hp_' + String(category || '').toLowerCase().replace(/[^a-z0-9]+/g, '_') +
            '_' + String(action || '').toLowerCase().replace(/[^a-z0-9]+/g, '_');
    hpGoal(n, { label: label || '' });
}

// Form submission handler
function handleFormSubmit(formId, formData) {
    const formEl = document.getElementById(formId);
    if (!formEl) return;

    const phone = formData.get('phone') || '';
    const message = formData.get('message') || '';
    const fileInput = formData.get('file');

    // Собираем данные для отправки
    const payload = new FormData();
    payload.append('phone', phone);
    payload.append('message', message);
    payload.append('page', window.location.href);
    if (fileInput && fileInput.name) {
        payload.append('file', fileInput);
    }

    // Отправка на свой PHP-обработчик
    fetch('/api/lead', {
        method: 'POST',
        body: payload
    })
    .then(function(res) { return res.json(); })
    .then(function(data) {
        if (data.success) {
            hpGoal('hp_form_submit', {form: formId});
            showSuccessMessage(formId);
        } else {
            alert('Ошибка отправки: ' + (data.error || 'попробуйте позже'));
        }
    })
    .catch(function(err) {
        console.error('Send error:', err);
        hpGoal('hp_form_submit', {form: formId, fallback: 'whatsapp'});
        // Фолбэк: открыть WhatsApp
        var msg = 'Здравствуйте! Хочу получить расчёт.\n' + message + '\nТелефон: ' + phone;
        window.open('https://wa.me/79143350675?text=' + encodeURIComponent(msg), '_blank');
    });

    formEl.reset();
}

// Show success message
function showSuccessMessage(formId) {
    const form = document.getElementById(formId);
    const successMessage = document.createElement('div');
    successMessage.className = 'success-message';
    successMessage.style.cssText = `
        background-color: #28A745;
        color: white;
        padding: 15px 20px;
        border-radius: 8px;
        margin-top: 15px;
        text-align: center;
        font-weight: 500;
        animation: fadeIn 0.3s ease;
    `;
    successMessage.textContent = '✓ Спасибо! Мы свяжемся с вами в течение часа.';
    
    form.appendChild(successMessage);
    
    setTimeout(() => {
        successMessage.remove();
    }, 5000);
}

// Form validation
function validateForm(form) {
    const message = form.querySelector('#message');
    const phone = form.querySelector('input[name="phone"]');

    let isValid = true;

    if (!message.value.trim()) {
        message.style.borderColor = '#dc3545';
        isValid = false;
    } else {
        message.style.borderColor = '#E0E0E0';
    }

    const phoneValue = phone.value.replace(/\D/g, '');
    if (!phone.value || phoneValue.length < 11) {
        phone.style.borderColor = '#dc3545';
        isValid = false;
    } else {
        phone.style.borderColor = '#E0E0E0';
    }

    return isValid;
}

// Scroll to form
// Modal form
(function() {
    const overlay = document.getElementById('modalOverlay');
    const modalTitle = document.getElementById('modalTitle');
    const closeBtn = document.getElementById('modalClose');
    const modalForm = document.getElementById('modalForm');
    if (!overlay) return;

    function openModal(title) {
        if (modalTitle) modalTitle.textContent = title || 'Получить расчёт';
        overlay.classList.add('active');
        document.body.style.overflow = 'hidden';
        const phoneInput = document.getElementById('modal-phone');
        if (phoneInput) setTimeout(function() { phoneInput.focus(); }, 300);
    }

    function closeModal() {
        overlay.classList.remove('active');
        document.body.style.overflow = '';
        if (modalForm) modalForm.reset();
    }

    // Close on overlay click
    overlay.addEventListener('click', function(e) {
        if (e.target === overlay) closeModal();
    });

    // Close on × button
    if (closeBtn) closeBtn.addEventListener('click', closeModal);

    // Close on Escape
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && overlay.classList.contains('active')) closeModal();
    });

    window.bindModalButtons = function() {
        document.querySelectorAll('[data-modal]').forEach(function(btn) {
            // Remove old listener to avoid duplicates
            btn.removeEventListener('click', btn._modalHandler);
            btn._modalHandler = function() {
                openModal(btn.textContent.trim());
                // If button is inside a model card, pre-fill the message
                var modelCard = btn.closest('.brand-model-card');
                if (modelCard) {
                    var modelName = modelCard.dataset.model;
                    var msgField = document.getElementById('modal-message');
                    if (msgField && modelName) {
                        msgField.value = 'Составьте расчёт для ' + modelName;
                    }
                }
            };
            btn.addEventListener('click', btn._modalHandler);
        });
    }
    bindModalButtons();

    // Nav "Расчёт" link
    var navCta = document.querySelector('.site-nav-cta');
    if (navCta) {
        navCta.addEventListener('click', function(e) {
            e.preventDefault();
            openModal(navCta.textContent.trim());
        });
    }

    // Hero mobile CTA
    var heroCta = document.querySelector('.hero-cta-mobile');
    if (heroCta) {
        heroCta.addEventListener('click', function(e) {
            e.preventDefault();
            openModal(heroCta.textContent.trim());
        });
    }

    // Modal form submit
    if (modalForm) {
        modalForm.addEventListener('submit', function(e) {
            e.preventDefault();
            var formData = new FormData(modalForm);
            handleFormSubmit('modalForm', formData);
            setTimeout(closeModal, 2500);
        });
    }
})();

// Smooth scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
});

// Intersection Observer for animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe elements for animation
document.addEventListener('DOMContentLoaded', () => {
    const animatedElements = document.querySelectorAll(
        '.service-block-media img, .why-us-card, .lead-magnet, .telegram-mock, .expert-photo'
    );
    
    animatedElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
});

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    // Initialize phone mask
    initPhoneMask();
    
    // File input toggle — hero form
    const showFileInput = document.getElementById('showFileInput');
    const fileWrapper = document.getElementById('fileWrapper');
    if (showFileInput && fileWrapper) {
        showFileInput.addEventListener('change', function() {
            fileWrapper.style.display = this.checked ? 'block' : 'none';
        });
    }
    
    // File input toggle — modal form
    const modalShowFile = document.getElementById('modalShowFileInput');
    const modalFileWrapper = document.getElementById('modalFileWrapper');
    if (modalShowFile && modalFileWrapper) {
        modalShowFile.addEventListener('change', function() {
            modalFileWrapper.style.display = this.checked ? 'block' : 'none';
        });
    }
    
    // Handle hero form submission
    const heroForm = document.getElementById('heroForm');
    if (heroForm) {
        heroForm.addEventListener('submit', (e) => {
            e.preventDefault();
            if (validateForm(heroForm)) {
                const formData = new FormData(heroForm);
                handleFormSubmit('heroForm', formData);
            }
        });
    }
    
    // Handle final form submission
    const finalForm = document.getElementById('finalForm');
    if (finalForm) {
        finalForm.addEventListener('submit', (e) => {
            e.preventDefault();
            if (validateForm(finalForm)) {
                const formData = new FormData(finalForm);
                handleFormSubmit('finalForm', formData);
            }
        });
    }
    
    // Service CTA buttons (except anchor links)
    document.querySelectorAll('.featured-service-card .btn-secondary, .brizers-text .btn-secondary').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const overlay = document.getElementById('modalOverlay');
            const modalTitle = document.getElementById('modalTitle');
            if (overlay) {
                if (modalTitle) modalTitle.textContent = btn.textContent.trim();
                overlay.classList.add('active');
                document.body.style.overflow = 'hidden';
            }
        });
    });
});

// Analytics tracking (placeholder for Google Analytics or Yandex Metrica)
function trackEvent(category, action, label) {
    // Google Analytics
    if (typeof gtag !== 'undefined') {
        gtag('event', action, {
            event_category: category,
            event_label: label
        });
    }
    
    // Yandex Metrica: детализация уходит отдельными целями hp_<категория>_<действие>.
    // Раньше шло сырым action и падало мимо счётчика (Submit, Click, Page Load).
    hpDetail(category, action, label);
    
    console.log('Event tracked:', { category, action, label });
}

// Track form submissions
document.addEventListener('submit', (e) => {
    if (e.target.id === 'heroForm' || e.target.id === 'finalForm') {
        trackEvent('Form', 'Submit', e.target.id);
    }
});

// Track button clicks
document.querySelectorAll('.btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const buttonText = btn.textContent.trim();
        trackEvent('Button', 'Click', buttonText);
    });
});

// Track external links — manufacturer sites
const manufacturerDomains = {
    'tosot.ru': 'tosot',
    'energolux.ru.com': 'energolux',
    'lessar.ru': 'lessar',
    'dahaci.biz': 'dahaci',
    'kentatsurussia.ru': 'kentatsu',
    'daichi-aircon.com': 'daichi',
    'air-midea.com': 'midea'
};

document.querySelectorAll('a[target="_blank"]').forEach(link => {
    link.addEventListener('click', () => {
        var brand = 'other';
        for (var domain in manufacturerDomains) {
            if (link.href.includes(domain)) {
                brand = manufacturerDomains[domain];
                break;
            }
        }
        hpGoal('hp_external_' + brand, { href: link.href });
        trackEvent('External Link', brand, link.href);
    });
});

// Performance monitoring
window.addEventListener('load', () => {
    if ('performance' in window) {
        const perfData = window.performance.timing;
        const pageLoadTime = perfData.loadEventEnd - perfData.navigationStart;
        console.log('Page load time:', pageLoadTime, 'ms');
        // Не шлём в Метрику: скорость страницы Метрика меряет сама,
        // а load-событие давало ложные «конверсии» hp_performance_page_load. 
    }
});

// Brand info data
const brandInfo = {
   
    tosot: {
        name: 'TOSOT',
        desc: 'Бренд от корпорации Gree — мирового лидера по производству климатической техники. Отличное соотношение цены и качества, гарантия до 5 лет.',
        models: [
            { name: 'TOSOT Clivia DELUXE', desc: 'Флагман с адаптивным ИИ и энергоэффективностью A+++.', image: 'static/images/brands/tosot_clivia.png', tag: 'Премиум' },
            { name: 'TOSOT Synergy', desc: 'Премиальный тепловой насос с эксклюзивным дизайном, A+++.', image: 'static/images/brands/tosot_synergy.png', tag: 'Всесезонный' },
            { name: 'TOSOT Lyra X', desc: 'Новое поколение популярной LYRA — классический дизайн, актуальные характеристики.', image: 'static/images/brands/tosot_lyra.png', tag: 'Популярный' },
            { name: 'TOSOT Natal Инвертор', desc: 'Базовая инверторная модель 2024 года с полным набором технологий.', image: 'static/images/brands/tosot_natal.png', tag: 'Базовый' }
        ],
        link: 'https://tosot.ru'
    },
    lessar: {
        name: 'LESSAR',
        desc: 'Надёжный бренд с широкой линейкой бытовых и коммерческих систем. Гарантия до 4 лет, доступная цена и стабильная работа.',
        models: [
            { name: 'LESSAR Stella', desc: 'Флагманская серия с элегантным дизайном и расширенным функционалом.', image: 'static/images/brands/lessar_stella.png', tag: 'Премиум' },
            { name: 'LESSAR Tiger', desc: 'Высокая энергоэффективность, быстрое охлаждение и обогрев.', image: 'static/images/brands/lessar_tiger.jpg', tag: 'Оптимальный' },
            { name: 'LESSAR Ego', desc: 'Компактный внутренний блок и тихая работа для домашнего использования.', image: 'static/images/brands/lessar_ego.webp', tag: 'Тихий' },
            { name: 'LESSAR Flexcool', desc: 'Универсальная серия с гибкими настройками для дома и малого бизнеса.', image: 'static/images/brands/lessar_flexcool.webp', tag: 'Универсальный' }
        ],
        link: 'https://lessar.ru'
    },
    kentatsu: {
        name: 'Kentatsu',
        desc: 'Японские технологии по доступной цене. Широкий модельный ряд для квартир и офисов. Гарантия 3 года.',
        models: [
            { name: 'Kentatsu Omori', desc: 'Дизайнерский чёрный корпус, инвертор R32, A+++, шум от 21,5 дБ, Wi-Fi (Daichi Comfort), жалюзи 180°.', image: 'static/images/brands/kentatsu/omori.jpeg', area: 25, btu: 9, price: 67000, tag: 'Премиум' },
            { name: 'Kentatsu Kanami Inverter Wi-Fi', desc: 'Инвертор R32, Wi-Fi в комплекте, самоочистка, 3D-поток, защита от скачков напряжения (160–250 В).', image: 'static/images/brands/kentatsu/kanami.jpeg', area: 25, btu: 9, price: 37000, tag: 'Всесезонный' },
            { name: 'Kentatsu YUKI', desc: 'Самая продаваемая серия. Инвертор R32, класс A, автоочистка испарителя, объёмный 3D-поток.', image: 'static/images/brands/kentatsu/yuki.jpeg', area: 25, btu: 9, price: 34000, tag: 'Популярный' },
            { name: 'Kentatsu ICHI', desc: 'Базовая надёжная модель on/off, R410A, самоочистка, антикоррозийное покрытие Golden Fin.', image: 'static/images/brands/kentatsu/ichi.jpeg', area: 25, btu: 9, price: 26000, tag: 'Эконом' }
        ],
        link: 'https://kentatsurussia.ru/catalog/konditsionirovanie/'
    },
    energolux: {
        name: 'ENERGOLUX',
        desc: 'Премиальные инверторные сплит-системы с расширенной гарантией 5 лет. Интеллектуальное управление по Wi-Fi, энергоэффективность A+++ и ультратихие режимы.',
        models: [
            { name: 'ENERGOLUX LAUSANNE', desc: 'Дизайнерская серия • Интеллектуальный LED-дисплей • Энергоэффективность A+++ • DC-инвертор, Wi-Fi • Площадь: от 25 м²', image: 'static/images/brands/energolux/energolux_Lausanne-YAndeks-market_7_09.jpeg', tag: 'Премиум' },
            { name: 'ENERGOLUX ZURICH 4', desc: 'Продвинутая серия • 3D-распределение воздуха • Многоступенчатая фильтрация • DC-инвертор, самоочистка • Площадь: от 20 м²', image: 'static/images/brands/energolux/energolux_Render_ProjectZurich_002.png', tag: 'Оптимальный' },
            { name: 'ENERGOLUX DAVOS', desc: 'Ультратихая серия • Шум всего 20 дБ • Идеален для ночного режима • Инвертор, Wi-Fi • Площадь: от 15 м²', image: 'static/images/brands/energolux/energolux_DAVOS-YAndeks-market_1_09.jpg', tag: 'Тихий' },
            { name: 'ENERGOLUX BASEL', desc: 'Базовая надёжная серия • Класс A • Обогрев при низких температурах • Угольный фильтр • DC-инвертор • Wi-Fi (опция).', image: 'static/images/brands/energolux/basel.jpeg', tag: 'Популярный' }
        ],
        link: 'https://energolux.ru.com/catalog/split-sistemy/'
    },
    dahaci: {
        name: 'Dahaci',
        desc: 'Надёжные инверторные сплит-системы с расширенной гарантией. От премиум-моделей с Wi-Fi до экономичных решений — оптимальное соотношение цены и качества.',
        models: [
            { name: 'Dahaci NiceME', desc: 'Инверторная сплит-система с Wi-Fi • Компрессор GMCC • Класс A • Шум от 22 дБ • До 26 м² • R410A', image: 'static/images/brands/dahaci/niceme.png', tag: 'Премиум' },
            { name: 'Dahaci NiceME DNM-F', desc: 'Инверторная сплит-система • Самоочистка i-Clean • Обогрев до -20°C • До 26 м² • R32', image: 'static/images/brands/dahaci/niceme_dnm.png', tag: 'Всесезонный' },
            { name: 'Dahaci FreshME', desc: 'Базовая on/off сплит-система • Класс A • Тихая работа • До 25 м² • R32', image: 'static/images/brands/dahaci/freshme.png', tag: 'Эконом' }
        ],
        link: 'https://dahaci.biz'
    },
    daichi: {
        name: 'Daichi',
        desc: 'Российский бренд с собственной линейкой климатического оборудования. Комфорт и ничего лишнего.',
        models: [
            { name: 'Daichi Miracle Inverter', desc: 'Дизайнерская сплит-система, чёрный зеркальный корпус. Full DC инвертор, R32, A++, обогрев до -20°C, 3D-поток, ионизация, холодная плазма, Wi-Fi (опция).', image: 'static/images/brands/daichi/miracle.jpeg', area: 25, btu: 9, price: 53000, tag: 'Премиум' },
            { name: 'Daichi Air 2 Inverter', desc: 'Инверторная сплит-система с очисткой воздуха. R32, A++, шум от 22 дБ, 3D-поток, биполярный ионизатор, УФ-лампа, Wi-Fi (опция).', image: 'static/images/brands/daichi/air2.jpeg', area: 25, btu: 9, price: 41000, tag: 'Популярный' },
            { name: 'Daichi Alpine Inverter', desc: 'Самая тихая сплит-система — шум от 20 дБ. Инвертор R32, 3D-поток, фотокаталитический фильтр, холодная плазма, трасса до 50 м, Wi-Fi (опция).', image: 'static/images/brands/daichi/DA_Alpine_02.jpg', area: 25, btu: 9, price: 40000, tag: 'Тихий' },
            { name: 'Airwave Серия M Inverter', desc: 'Бюджетная инверторная сплит-система. R32, класс A, ионизатор Health, 3D-поток, Wi-Fi (опция).', image: 'static/images/brands/daichi/airwave-m.jpeg', area: 25, btu: 9, price: 30000, tag: 'Эконом' }
        ],
        link: 'https://daichi-aircon.com/catalog/'
    },
    midea: {
        name: 'Midea',
        desc: 'Один из крупнейших производителей в мире. Отличная базовая функциональность и конкурентная цена. Гарантия 3 года.',
        models: [
            { name: 'Midea Breezeless E', desc: 'Безсквозняковая технология Breezeless™ — 7928 микроперфораций. Full DC инвертор, R32, A+++, ионизация AIR MAGIC+, самоочистка i-Clean, Wi-Fi в комплекте. Шум от 20 дБ.', image: 'static/images/brands/midea/Breezeless.jpeg', tag: 'Премиум' },
            { name: 'Midea Primary Inverter', desc: 'Проверенная серия. Full DC инвертор, R32, A++, шум от 21,5 дБ. Self-clean™, i-ECO, Follow me. Работа до -15°C. Wi-Fi (опция).', image: 'static/images/brands/midea/primary.jpeg', tag: 'Популярный' },
            { name: 'Midea Easy Inverter', desc: 'Full DC инвертор, R32. ECOMASTER — интеллектуальный мониторинг, i-Clean, объёмный поток. HYPER GRAPFINS™ — усиленная антикоррозия. Wi-Fi (опция).', image: 'static/images/brands/midea/easy_inverter.jpeg', tag: 'Оптимальный' },
            { name: 'Midea Paramount', desc: 'Базовая надёжная модель on/off. R32, класс A, Self-clean™. «Любимые настройки», Follow me. Wi-Fi (опция). Шум от 27 дБ.', image: 'static/images/brands/midea/paramount.jpeg', tag: 'Эконом' }
        ],
        link: 'https://air-midea.com/'
    }
};

function renderBrandAccordionContent(key) {
    const info = brandInfo[key];
    if (!info) return `
        <p class="brand-showcase-desc">Информация скоро появится.</p>
    `;
    return `
        <p class="brand-showcase-desc">${info.desc}</p>
        <div class="brand-showcase-grid">
            ${info.models.map(m => `
                <div class="brand-model-card" data-brand="${key}" data-model="${m.name}">
                    ${m.image ? `<img src="${m.image}" alt="${m.name}" class="brand-model-img" loading="lazy">` : ''}
                    <h4>${m.name}${m.tag ? ` <span class="model-tag">${m.tag}</span>` : ''}</h4>
                    <p>${m.desc}</p>
                    <button type="button" class="model-card-btn" data-modal>Получить расчёт</button>
                </div>
            `).join('')}
        </div>
        <p class="brand-showcase-disc">Вы можете подобрать любые модели на сайте производителя — а мы сделаем доставку и обеспечим скидку</p>
        <a href="${info.link}" target="_blank" rel="noopener noreferrer" class="brand-showcase-link">Перейти на сайт ${info.name} &rarr;</a>
    `;
}

function initBrandAccordion() {
    const container = document.getElementById('brandAccordion');
    if (!container) return;

    const brandKeys = Object.keys(brandInfo);

    // Build accordion items
    container.innerHTML = brandKeys.map((key, i) => {
        const info = brandInfo[key];
        return `
            <div class="brand-acc-item" data-brand="${key}">
                <div class="brand-acc-header">
                    <span>${info.name}</span>
                    <span class="brand-acc-arrow">&#9662;</span>
                </div>
                <div class="brand-acc-body">
                    <div class="brand-acc-content">
                        ${renderBrandAccordionContent(key)}
                    </div>
                </div>
            </div>
        `;
    }).join('');

    // Open tosot by default
    var tosotItem = container.querySelector('.brand-acc-item[data-brand="tosot"]');
    if (tosotItem) tosotItem.classList.add('open');

    // Click handlers
    container.querySelectorAll('.brand-acc-header').forEach(function(header) {
        header.addEventListener('click', function() {
            const item = header.closest('.brand-acc-item');
            item.classList.toggle('open');
        });
    });

    // Track model card clicks
    container.querySelectorAll('.brand-model-card').forEach(function(card) {
        card.addEventListener('click', function() {
            if (typeof ym === 'function') {
                ym(109687297, 'hit', '/model/' + card.dataset.brand + '/' + card.dataset.model);
            }
        });
    });

    // Re-bind modal buttons (dynamically added)
    if (typeof bindModalButtons === 'function') bindModalButtons();
}

document.addEventListener('DOMContentLoaded', initBrandAccordion);

// === Calculator ===
function areaToBtu(area) {
    if (area <= 25) return 7;
    if (area <= 35) return 9;
    if (area <= 50) return 12;
    if (area <= 70) return 18;
    if (area <= 100) return 24;
    if (area <= 130) return 30;
    return 36;
}

function btuToLabel(btu) {
    return btu + 'k BTU';
}

var calcState = { inverter: null, area: 35, budget: null };

var budgetBrands = {
    ultra: {
        label: 'Базовый',
        desc: 'Самый доступный вариант. Можем подобрать ещё бюджетнее — AXIOMA и аналоги.',
        brands: ['dahaci']
    },
    budget: {
        label: 'Бюджет',
        desc: 'Лучшее соотношение цена/качество.',
        brands: ['dahaci', 'kentatsu']
    },
    optimal: {
        label: 'Оптимальный',
        desc: 'Баланс функционала и цены.',
        brands: ['kentatsu', 'midea', 'lessar']
    },
    premium: {
        label: 'Премиум',
        desc: 'Максимум технологий и комфорта.',
        brands: ['energolux', 'tosot', 'daichi']
    }
};

function getCalcModels(budget, area) {
    var btu = areaToBtu(area);
    var budgetInfo = budgetBrands[budget];
    if (!budgetInfo) return [];

    var results = [];
    budgetInfo.brands.forEach(function(key) {
        var info = brandInfo[key];
        if (!info || !info.models) return;
        info.models.forEach(function(m) {
            var modelBtu = m.btu || 0;
            var modelArea = m.area || 0;
            if (modelBtu === btu || (modelArea >= area * 0.8 && modelArea <= area * 1.3)) {
                results.push({
                    brand: info.name,
                    brandKey: key,
                    name: m.name,
                    tag: m.tag || '',
                    price: m.price || null,
                    image: m.image || ''
                });
            }
        });
    });

    // If no exact match, show all from selected budget brands
    if (results.length === 0) {
        budgetInfo.brands.forEach(function(key) {
            var info = brandInfo[key];
            if (!info || !info.models) return;
            info.models.forEach(function(m) {
                results.push({
                    brand: info.name,
                    brandKey: key,
                    name: m.name,
                    tag: m.tag || '',
                    price: m.price || null,
                    image: m.image || ''
                });
            });
        });
    }

    // Sort by price asc
    results.sort(function(a, b) { return (a.price || 999999) - (b.price || 999999); });
    return results;
}

function showCalcResult() {
    var btu = areaToBtu(calcState.area);
    var budgetInfo = budgetBrands[calcState.budget];

    var info = document.getElementById('calcResultInfo');
    var inverterLabel = calcState.inverter == 1 ? 'Инверторный' : 'Обычный (on/off)';
    info.innerHTML =
        '<span class="calc-result-badge">' + inverterLabel + '</span>' +
        '<span class="calc-result-badge">' + calcState.area + ' м²</span>' +
        '<span class="calc-result-badge">' + btuToLabel(btu) + '</span>' +
        '<span class="calc-result-badge">' + budgetInfo.label + '</span>';

    var modelsEl = document.getElementById('calcResultModels');
    if (modelsEl) {
        modelsEl.innerHTML =
            '<p class="calc-result-text">Оставьте номер — подберём модели под вашу площадь, стоимость монтажа назовём на замере.</p>';
    }

    document.getElementById('calcResult').classList.remove('hidden');
    document.getElementById('calcStep3').classList.add('hidden');

    // Put calc data into inline form
    var calcSummary = inverterLabel + ', ' + calcState.area + ' м², ' + btuToLabel(btu) + ', ' + budgetInfo.label;
    var inlineForm = document.getElementById('calcInlineForm');
    if (inlineForm) {
        var hidden = inlineForm.querySelector('input[name="message"]');
        if (!hidden) {
            hidden = document.createElement('input');
            hidden.type = 'hidden';
            hidden.name = 'message';
            inlineForm.appendChild(hidden);
        }
        hidden.value = 'Интересует: ' + calcSummary;
    }

    // Also fill modal form if exists
    var msgField = document.getElementById('message');
    if (msgField) {
        msgField.value = 'Интересует: ' + calcSummary;
    }

    if (typeof ym === 'function') {
        ym(109687297, 'hit', '/calculator/result');
    }
}

function initCalculator() {
    // Step 1: Inverter
    document.querySelectorAll('#calcStep1 .calc-option').forEach(function(btn) {
        btn.addEventListener('click', function() {
            calcState.inverter = btn.dataset.inverter;
            document.getElementById('calcStep1').classList.add('hidden');
            document.getElementById('calcStep2').classList.remove('hidden');
            if (typeof ym === 'function') {
                ym(109687297, 'hit', '/calculator/step1');
            }
        });
    });

    // Step 2: Area slider
    var slider = document.getElementById('calcArea');
    var display = document.getElementById('calcAreaVal');
    if (slider) {
        slider.addEventListener('input', function() {
            display.textContent = slider.value;
            calcState.area = parseInt(slider.value);
        });
    }
    var areaNext = document.getElementById('calcAreaNext');
    if (areaNext) {
        areaNext.addEventListener('click', function() {
            document.getElementById('calcStep2').classList.add('hidden');
            document.getElementById('calcStep3').classList.remove('hidden');
            if (typeof ym === 'function') {
                ym(109687297, 'hit', '/calculator/step2');
            }
        });
    }

    // Step 3: Budget
    document.querySelectorAll('#calcStep3 .calc-option').forEach(function(btn) {
        btn.addEventListener('click', function() {
            calcState.budget = btn.dataset.budget;
            showCalcResult();
        });
    });

    // Reset
    var reset = document.getElementById('calcReset');
    if (reset) {
        reset.addEventListener('click', function() {
            calcState = { inverter: null, area: 35, budget: null };
            if (slider) { slider.value = 35; display.textContent = '35'; }
            document.getElementById('calcResult').classList.add('hidden');
            document.getElementById('calcStep3').classList.add('hidden');
            document.getElementById('calcStep2').classList.add('hidden');
            document.getElementById('calcStep1').classList.remove('hidden');
        });
    }
}

document.addEventListener('DOMContentLoaded', initCalculator);

// Calc inline form submit
document.addEventListener('DOMContentLoaded', function() {
    var inlineForm = document.getElementById('calcInlineForm');
    if (!inlineForm) return;
    inlineForm.addEventListener('submit', function(e) {
        e.preventDefault();
        var phone = inlineForm.querySelector('#calcPhone').value;
        var msg = inlineForm.querySelector('input[name="message"]')?.value || '';
        if (!phone) return;
        
        // Submit to same endpoint as main form
        var formData = new FormData();
        formData.append('phone', phone);
        formData.append('message', msg);
        formData.append('page', window.location.href);
        
        fetch('/api/lead', { method: 'POST', body: formData })
            .then(function(r) { return r.json(); })
            .then(function(data) {
                inlineForm.innerHTML = '<p class="calc-success">✔ Спасибо! Мы свяжемся с вами в течение часа.</p>';
                hpGoal('hp_form_submit', {form: 'calcInlineForm'});
            })
            .catch(function() {
                hpGoal('hp_form_submit', {form: 'calcInlineForm', fallback: 'whatsapp'});
                // Фолбэк: WhatsApp
                var msg = 'Здравствуйте! Хочу получить расчёт. ' + msg + ' Телефон: ' + phone;
                window.open('https://wa.me/79143350675?text=' + encodeURIComponent(msg), '_blank');
                inlineForm.innerHTML = '<p class="calc-success">✔ Спасибо! Мы свяжемся с вами в течение часа.</p>';
            });
    });
});



// --- Карусель выполненных объектов ---
(function() {
    var carousel = document.getElementById('projectsCarousel');
    if (!carousel) return;
    var prev = document.getElementById('projectsPrev');
    var next = document.getElementById('projectsNext');
    var dotsContainer = document.getElementById('projectsDots');
    if (!dotsContainer) return;

    var cards = carousel.querySelectorAll('.project-card');
    var cardWidth = 300; // 280 + 20 gap
    var current = 0;

    // Build dots
    cards.forEach(function(_, i) {
        var dot = document.createElement('button');
        dot.setAttribute('aria-label', 'Объект ' + (i + 1));
        if (i === 0) dot.classList.add('active');
        dot.addEventListener('click', function() { scrollTo(i); });
        dotsContainer.appendChild(dot);
    });

    function scrollTo(i) {
        current = Math.max(0, Math.min(i, cards.length - 1));
        carousel.scrollTo({ left: current * cardWidth, behavior: 'smooth' });
        updateDots();
        if (typeof hit === 'function') hit('/projects/' + (current + 1) + '-' + cards[current].querySelector('h3').textContent.trim().toLowerCase().replace(/\s+/g, '-'));
    }

    function updateDots() {
        var dots = dotsContainer.querySelectorAll('button');
        var idx = Math.round(carousel.scrollLeft / cardWidth);
        dots.forEach(function(d, i) { d.classList.toggle('active', i === idx); });
    }

    if (prev) prev.addEventListener('click', function() {
        if (typeof hit === 'function') hit('/projects/prev');
        scrollTo(current - 1);
    });
    if (next) next.addEventListener('click', function() {
        if (typeof hit === 'function') hit('/projects/next');
        scrollTo(current + 1);
    });

    var scrollTimer;
    carousel.addEventListener('scroll', function() {
        clearTimeout(scrollTimer);
        scrollTimer = setTimeout(function() {
            var dots = dotsContainer.querySelectorAll('button');
            var idx = Math.round(carousel.scrollLeft / cardWidth);
            dots.forEach(function(d, i) { d.classList.toggle('active', i === idx); });
        }, 100);
    });
})();
