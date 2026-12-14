/* Единый каталог моделей Climate Hall.
   Один файл на весь сайт: правки здесь сразу видны на всех лендингах,
   где есть <div class="models" data-models-src="models.js">.

   Поля карточки:
     name    — название модели (как в каталоге производителя)
     sub     — подпись под названием (типоразмеры и площади)
     sub2    — необязательная приписка после точки
     tags    — метки: [{t:"Инвертор −25 °C", cls:"c25"}, {t:"Тепловой насос", cls:"heats"}]
     img     — файл в img/ этой страницы, w/h — реальные размеры картинки
     alt     — alt для изображения
     specs   — [[подпись, значение], ...]
     link    — страница производителя
     kind    — data-kind: heat | std | onoff
     promo   — true, если участвует в акции
     brand   — бренд для фильтра
*/
window.CH_MODELS = [
  {
    name: "Kentatsu Канами Инвертор",
    sub: "09 / 12 / 16 / 18 / 24 · до 25 / 35 / 50 м²",
    tags: [{ t: "Инвертор −15 °C", cls: "c15" }, { t: "Работает на обогрев", cls: "heats" }],
    img: "kentatsu-kanami-r32.png", w: 1240, h: 330,
    alt: "Kentatsu Канами Инвертор — внутренний блок",
    specs: [["Хладагент", "R32"], ["Обогрев", "до −15 °C"], ["Охлаждение", "до +50 °C"], ["Класс", "A / A"], ["Шум", "от 23,5 дБ"], ["Гарантия", "3 года"]],
    link: "https://daichi.business/catalog/konditsionirovanie/bytovye_konditsionery/komplekty/KSGA26HZRN1_KSRA26HZRN1/",
    kind: "std",
    brand: "Kentatsu"
  },
  {
    name: "TOSOT Clivia Deluxe",
    sub: "09 / 12 / 18 / 24 · до 25 / 35 / 50 / 70 м²",
    tags: [{ t: "Инвертор −25 °C", cls: "c25" }, { t: "Тепловой насос", cls: "heats" }],
    img: "tosot-clivia-deluxe.png", w: 1240, h: 330,
    alt: "TOSOT Clivia Deluxe — инверторная сплит-система, обогрев до −25 °C",
    specs: [["Компрессор", "Gree"], ["Обогрев", "до −25 °C"], ["Охлаждение", "до +43 °C"], ["Класс", "до A+++ охл. / A++ обогр."], ["Шум", "от 19 дБ"], ["Гарантия", "5 лет"]],
    link: "https://tosot.ru/catalog/bytovye_split_sistemy/clivia-deluxe/",
    kind: "heat",
    brand: "TOSOT"
  },
  {
    name: "TOSOT Clivia",
    sub: "09 / 12 / 18 / 24 · до 25 / 35 / 50 / 70 м²",
    tags: [{ t: "Инвертор −25 °C", cls: "c25" }, { t: "Тепловой насос", cls: "heats" }],
    img: "tosot-clivia-new.png", w: 1240, h: 330,
    alt: "TOSOT Clivia — внутренний блок инверторной сплит-системы",
    specs: [["Компрессор", "Gree"], ["Обогрев", "−25…+30 °C"], ["Охлаждение", "−15…+50 °C"], ["Класс", "SEER A+++ / SCOP A++"], ["Шум", "от 19 дБ"], ["Гарантия", "5 лет"]],
    link: "https://tosot.ru/catalog/bytovye_split_sistemy/clivia/",
    kind: "heat",
    brand: "TOSOT"
  },
  {
    name: "TOSOT Synergy",
    sub: "09 / 12 / 18 · до 25 / 35 / 50 м²",
    tags: [{ t: "Инвертор −30 °C", cls: "c30" }, { t: "Тепловой насос", cls: "heats" }],
    img: "tosot-synergy.png", w: 1240, h: 330,
    alt: "TOSOT Synergy — инверторная сплит-система с обогревом до −30 °C",
    specs: [["Компрессор", "Gree"], ["Обогрев", "−30…+24 °C"], ["Охлаждение", "−18…+43 °C"], ["Класс", "до A+++ / A+++"], ["Шум", "от 21 дБ"], ["Гарантия", "5 лет"]],
    link: "https://tosot.ru/catalog/bytovye_split_sistemy/synergy/",
    kind: "heat",
    brand: "TOSOT"
  },
  {
    name: "GREE Airy Inverter R32",
    sub: "09 / 12 / 18 / 24 · до 25 / 35 / 50 / 70 м²",
    tags: [{ t: "Инвертор −30 °C", cls: "c30" }, { t: "Тепловой насос", cls: "heats" }],
    img: "gree-airy-gold.jpg", w: 1240, h: 330,
    alt: "GREE Airy Inverter — внутренний блок, шампань",
    specs: [["Хладагент", "R32"], ["Обогрев", "−30…+30 °C"], ["Охлаждение", "−15…+50 °C"], ["Класс", "SEER 9,0 / SCOP 4,6"], ["Шум", "19–41 дБ"], ["Гарантия", "5 лет"]],
    link: "https://russia-gree.ru/products/nastennye-split-sistemy/airy-inverter-r32/",
    kind: "heat",
    brand: "GREE"
  },
  {
    name: "GREE Airy Inverter R32 White",
    sub: "09 / 12 / 18 / 24 · до 25 / 35 / 50 / 70 м²",
    tags: [{ t: "Инвертор −30 °C", cls: "c30" }, { t: "Тепловой насос", cls: "heats" }],
    img: "gree-airy-inverter-white.jpg", w: 1240, h: 330,
    alt: "GREE Airy Inverter — внутренний блок, белый",
    specs: [["Хладагент", "R32"], ["Обогрев", "−30…+30 °C"], ["Охлаждение", "−15…+50 °C"], ["Класс", "SEER 9,0 / SCOP 4,6"], ["Шум", "19–41 дБ"], ["Гарантия", "5 лет"]],
    link: "https://russia-gree.ru/products/nastennye-split-sistemy/airy-inverter-r32-white/",
    kind: "heat",
    brand: "GREE"
  },
  {
    name: "GREE Lyra Inverter R32 Black",
    sub: "07 / 09 / 12 / 18 / 24 · до 20 / 25 / 35 / 50 / 70 м²",
    tags: [{ t: "Инвертор −25 °C", cls: "c25" }, { t: "Тепловой насос", cls: "heats" }, { t: "Чёрный", cls: "black" }],
    img: "gree-lyra-black.jpg", w: 1240, h: 330,
    alt: "GREE Lyra Inverter — внутренний блок, чёрный",
    specs: [["Хладагент", "R32"], ["Обогрев", "−25…+30 °C"], ["Охлаждение", "−20…+50 °C"], ["Класс", "A++ / A+"], ["Шум", "от 25 дБ"], ["Гарантия", "5 лет"]],
    link: "https://russia-gree.ru/products/nastennye-split-sistemy/lyra-inverter-r32-black/",
    kind: "heat",
    brand: "GREE"
  },
  {
    name: "GREE Lyra Inverter R32 Gold",
    sub: "07 / 09 / 12 / 18 / 24 · до 20 / 25 / 35 / 50 / 70 м²",
    tags: [{ t: "Инвертор −25 °C", cls: "c25" }, { t: "Тепловой насос", cls: "heats" }, { t: "Золотой", cls: "gold" }],
    img: "gree-lyra-gold.jpg", w: 1240, h: 330,
    alt: "GREE Lyra Inverter — внутренний блок, золотой шампань",
    specs: [["Хладагент", "R32"], ["Обогрев", "−25…+30 °C"], ["Охлаждение", "−20…+50 °C"], ["Класс", "A++ / A+"], ["Шум", "от 25 дБ"], ["Гарантия", "5 лет"]],
    link: "https://russia-gree.ru/products/nastennye-split-sistemy/lyra-inverter-r32-gold/",
    kind: "heat",
    brand: "GREE"
  },
  {
    name: "GREE Lyra Inverter R32 White",
    sub: "07 / 09 / 12 / 18 / 24 · до 20 / 25 / 35 / 50 / 70 м²",
    tags: [{ t: "Инвертор −25 °C", cls: "c25" }, { t: "Тепловой насос", cls: "heats" }, { t: "Белый", cls: "white" }],
    img: "gree-lyra-white.jpg", w: 1240, h: 330,
    alt: "GREE Lyra Inverter — внутренний блок, белый",
    specs: [["Хладагент", "R32"], ["Обогрев", "−25…+30 °C"], ["Охлаждение", "−20…+50 °C"], ["Класс", "A++ / A+"], ["Шум", "от 25 дБ"], ["Гарантия", "5 лет"]],
    link: "https://russia-gree.ru/products/nastennye-split-sistemy/lyra-inverter-r32-white/",
    kind: "heat",
    brand: "GREE"
  },
  {
    name: "GREE Pular Inverter R32 Arctic Black",
    sub: "09 / 12 / 18 · до 25 / 35 / 50 м²",
    tags: [{ t: "Инвертор −30 °C", cls: "c30" }, { t: "Тепловой насос", cls: "heats" }, { t: "Чёрный", cls: "black" }],
    img: "gree-arctic-black.jpg", w: 1240, h: 330,
    alt: "GREE Pular Arctic — внутренний блок, чёрный",
    specs: [["Хладагент", "R32"], ["Обогрев", "до −30 °C"], ["Охлаждение", "до +50 °C"], ["Класс", "A++ / A++"], ["Шум", "от 38 дБ"], ["Гарантия", "5 лет"]],
    link: "https://russia-gree.ru/products/nastennye-split-sistemy/pular-inverter-r32-arctic-black/",
    kind: "heat",
    brand: "GREE"
  },
  {
    name: "GREE Pular Inverter R32 Arctic Silver",
    sub: "09 / 12 / 18 · до 25 / 35 / 50 м²",
    tags: [{ t: "Инвертор −30 °C", cls: "c30" }, { t: "Тепловой насос", cls: "heats" }, { t: "Серебро", cls: "silver" }],
    img: "gree-arctic-silver.jpg", w: 1240, h: 330,
    alt: "GREE Pular Arctic — внутренний блок, серебристый",
    specs: [["Хладагент", "R32"], ["Обогрев", "до −30 °C"], ["Охлаждение", "до +50 °C"], ["Класс", "A++ / A++"], ["Шум", "от 38 дБ"], ["Гарантия", "5 лет"]],
    link: "https://russia-gree.ru/products/nastennye-split-sistemy/pular-inverter-r32-arctic-silver/",
    kind: "heat",
    brand: "GREE"
  },
  {
    name: "GREE Pular Inverter R32",
    sub: "09 / 12 · 2,65 / 2,85 кВт",
    tags: [{ t: "Инвертор −25 °C", cls: "c25" }, { t: "Тепловой насос", cls: "heats" }, { t: "Белый", cls: "white" }],
    img: "gree-pular-gray.jpg", w: 1240, h: 330,
    alt: "GREE Pular Inverter R32 — внутренний блок, белый",
    specs: [["Хладагент", "R32"], ["Мощность", "2,65 / 2,85 кВт"], ["Обогрев", "−25…+30 °C"], ["Класс", "A++ / A+"], ["Шум", "от 24 дБ"], ["Гарантия", "5 лет"]],
    link: "https://russia-gree.ru/products/nastennye-split-sistemy/pular-inverter-r32/",
    kind: "heat",
    brand: "GREE"
  },
  {
    name: "LESSAR Stella",
    sub: "07 / 09 / 12 / 18 / 24 · до 20 / 25 / 35 / 50 / 70 м²",
    tags: [{ t: "Инвертор −25 °C", cls: "c25" }, { t: "Тепловой насос", cls: "heats" }],
    img: "lessar-stella.png", w: 1240, h: 330,
    alt: "LESSAR Stella — внутренний блок",
    specs: [["Хладагент", "R32"], ["Обогрев", "до −25 °C"], ["Охлаждение", "до +50 °C"], ["Класс", "A++ / A+"], ["Шум", "от 21 дБ"], ["Гарантия", "5 лет"]],
    link: "https://lessar.ru/catalog/stella/",
    kind: "heat",
    brand: "LESSAR"
  },
  {
    name: "LESSAR Ego",
    sub: "07 / 09 / 12 / 18 · до 20 / 25 / 35 / 50 м²",
    tags: [{ t: "Инвертор −25 °C", cls: "c25" }, { t: "Тепловой насос", cls: "heats" }],
    img: "lessar-ego.png", w: 1240, h: 330,
    alt: "LESSAR Ego — внутренний блок",
    specs: [["Хладагент", "R32"], ["Обогрев", "до −25 °C"], ["Охлаждение", "до +50 °C"], ["Класс", "A++ / A+"], ["Шум", "от 22 дБ"], ["Гарантия", "5 лет"]],
    link: "https://lessar.ru/catalog/ego/",
    kind: "heat",
    brand: "LESSAR"
  },
  {
    name: "LESSAR Avant",
    sub: "09 / 12 / 18 / 24 · до 25 / 35 / 50 / 70 м²",
    tags: [{ t: "Инвертор −25 °C", cls: "c25" }, { t: "Тепловой насос", cls: "heats" }],
    img: "lessar-avant.png", w: 1240, h: 330,
    alt: "LESSAR Avant — внутренний блок",
    specs: [["Хладагент", "R32"], ["Обогрев", "до −25 °C"], ["Охлаждение", "до +50 °C"], ["Класс", "A++ / A+"], ["Шум", "от 24 дБ"], ["Гарантия", "5 лет"]],
    link: "https://lessar.ru/catalog/avant/",
    kind: "heat",
    brand: "LESSAR"
  },
  {
    name: "LESSAR Atlantis",
    sub: "09 / 12 / 18 / 24 · до 25 / 35 / 50 / 70 м²",
    tags: [{ t: "Инвертор −25 °C", cls: "c25" }, { t: "Тепловой насос", cls: "heats" }],
    img: "lessar-atlantis.jpg", w: 1240, h: 330,
    alt: "LESSAR Atlantis — внутренний блок",
    specs: [["Хладагент", "R32"], ["Обогрев", "до −25 °C"], ["Охлаждение", "до +50 °C"], ["Класс", "A++ / A+"], ["Шум", "от 25 дБ"], ["Гарантия", "5 лет"]],
    link: "https://lessar.ru/catalog/atlantis/",
    kind: "heat",
    brand: "LESSAR"
  },
  {
    name: "LESSAR Enigma II",
    sub: "07 / 09 / 12 / 18 · до 20 / 25 / 35 / 50 м²",
    tags: [{ t: "Инвертор −25 °C", cls: "c25" }, { t: "Тепловой насос", cls: "heats" }],
    img: "lessar-enigma2.jpg", w: 1240, h: 330,
    alt: "LESSAR Enigma II — внутренний блок",
    specs: [["Хладагент", "R32"], ["Обогрев", "до −25 °C"], ["Охлаждение", "до +50 °C"], ["Класс", "A++ / A+"], ["Шум", "от 20 дБ"], ["Гарантия", "5 лет"]],
    link: "https://lessar.ru/catalog/enigma-ii/",
    kind: "heat",
    brand: "LESSAR"
  },
  {
    name: "LESSAR Tiger",
    sub: "09 / 12 / 18 / 24 · до 25 / 35 / 50 / 70 м²",
    tags: [{ t: "Инвертор −25 °C", cls: "c25" }, { t: "Тепловой насос", cls: "heats" }],
    img: "lessar-tiger.png", w: 1240, h: 330,
    alt: "LESSAR Tiger — внутренний блок",
    specs: [["Хладагент", "R32"], ["Обогрев", "до −25 °C"], ["Охлаждение", "до +50 °C"], ["Класс", "A++ / A+"], ["Шум", "от 26 дБ"], ["Гарантия", "5 лет"]],
    link: "https://lessar.ru/catalog/tiger/",
    kind: "heat",
    brand: "LESSAR"
  },
  {
    name: "TOSOT Lyra X",
    sub: "09 / 12 · до 25 / 35 м²",
    tags: [{ t: "Инвертор −25 °C", cls: "c25" }, { t: "Тепловой насос", cls: "heats" }],
    img: "tosot-lyra-x.jpg", w: 1240, h: 330,
    alt: "TOSOT Lyra X — внутренний блок",
    specs: [["Хладагент", "R32"], ["Обогрев", "до −25 °C"], ["Охлаждение", "до +50 °C"], ["Класс", "A++ / A+"], ["Шум", "от 20 дБ"], ["Гарантия", "5 лет"]],
    link: "https://tosot.ru/catalog/bytovye_split_sistemy/lyra-x/",
    kind: "heat",
    brand: "TOSOT"
  },
  {
    name: "TOSOT Natal Инвертор 2026",
    sub: "07 / 09 / 12 · до 20 / 25 / 35 м²",
    tags: [{ t: "Инвертор −25 °C", cls: "c25" }, { t: "Тепловой насос", cls: "heats" }],
    img: "tosot-natal-2026.png", w: 1240, h: 330,
    alt: "TOSOT Natal Инвертор — внутренний блок",
    specs: [["Хладагент", "R32"], ["Обогрев", "до −25 °C"], ["Охлаждение", "до +50 °C"], ["Класс", "A++ / A+"], ["Шум", "от 19 дБ"], ["Гарантия", "5 лет"]],
    link: "https://tosot.ru/catalog/bytovye_split_sistemy/natal-inverter/",
    kind: "heat",
    brand: "TOSOT"
  },
  {
    name: "TOSOT Natal",
    sub: "07 / 09 / 12 · до 20 / 25 / 35 м²",
    tags: [{ t: "Инвертор −25 °C", cls: "c25" }, { t: "Тепловой насос", cls: "heats" }],
    img: "tosot-natal.png", w: 1240, h: 330,
    alt: "TOSOT Natal — внутренний блок",
    specs: [["Хладагент", "R32"], ["Обогрев", "до −25 °C"], ["Охлаждение", "до +50 °C"], ["Класс", "A++ / A+"], ["Шум", "от 19 дБ"], ["Гарантия", "5 лет"]],
    link: "https://tosot.ru/catalog/bytovye_split_sistemy/natal/",
    kind: "heat",
    brand: "TOSOT"
  },
  {
    name: "MIDEA Easy",
    sub: "07 / 09 / 12 · до 20 / 25 / 35 м²",
    tags: [{ t: "On/Off −7 °C", cls: "onoff" }],
    img: "midea-easy.png", w: 1240, h: 330,
    alt: "MIDEA Easy — внутренний блок",
    specs: [["Хладагент", "R410A"], ["Обогрев", "до −7 °C"], ["Охлаждение", "до +43 °C"], ["Класс", "B / B"], ["Шум", "от 26 дБ"], ["Гарантия", "3 года"]],
    link: "https://midea.ru/catalog/easy/",
    kind: "onoff",
    brand: "MIDEA"
  },
  {
    name: "MIDEA Easy Inverter",
    sub: "07 / 09 / 12 / 18 · до 20 / 25 / 35 / 50 м²",
    tags: [{ t: "Инвертор −15 °C", cls: "c15" }, { t: "Работает на обогрев", cls: "heats" }],
    img: "midea-easy-inverter.png", w: 1240, h: 330,
    alt: "MIDEA Easy Inverter — внутренний блок",
    specs: [["Хладагент", "R32"], ["Обогрев", "до −15 °C"], ["Охлаждение", "до +50 °C"], ["Класс", "A / A"], ["Шум", "от 24 дБ"], ["Гарантия", "3 года"]],
    link: "https://midea.ru/catalog/easy-inverter/",
    kind: "std",
    brand: "MIDEA"
  },
  {
    name: "MIDEA HeatForce",
    sub: "09 / 12 / 18 · до 25 / 35 / 50 м²",
    tags: [{ t: "Инвертор −30 °C", cls: "c30" }, { t: "Тепловой насос", cls: "heats" }],
    img: "midea-heatforce.jpg", w: 1240, h: 330,
    alt: "MIDEA HeatForce — внутренний блок",
    specs: [["Хладагент", "R32"], ["Обогрев", "до −30 °C"], ["Охлаждение", "до +55 °C"], ["Класс", "A+++ / A++"], ["Шум", "от 21 дБ"], ["Гарантия", "5 лет"]],
    link: "https://midea.ru/catalog/heatforce/",
    kind: "heat",
    brand: "MIDEA"
  },
  {
    name: "Kentatsu Tokachi",
    sub: "09 / 12 / 18 · до 25 / 35 / 50 м²",
    tags: [{ t: "Инвертор −15 °C", cls: "c15" }, { t: "Работает на обогрев", cls: "heats" }],
    img: "kentatsu-tokachi.png", w: 1240, h: 330,
    alt: "Kentatsu Tokachi — внутренний блок",
    specs: [["Хладагент", "R32"], ["Обогрев", "до −15 °C"], ["Охлаждение", "до +50 °C"], ["Класс", "A / A"], ["Шум", "от 23 дБ"], ["Гарантия", "3 года"]],
    link: "https://daichi.business/catalog/konditsionirovanie/bytovye_konditsionery/",
    kind: "std",
    brand: "Kentatsu"
  },
  {
    name: "Kentatsu Kumo",
    sub: "09 / 12 · до 25 / 35 м²",
    tags: [{ t: "Инвертор −15 °C", cls: "c15" }, { t: "Работает на обогрев", cls: "heats" }],
    img: "kentatsu-kumo.png", w: 1240, h: 330,
    alt: "Kentatsu Kumo — внутренний блок",
    specs: [["Хладагент", "R32"], ["Обогрев", "до −15 °C"], ["Охлаждение", "до +50 °C"], ["Класс", "A / A"], ["Шум", "от 22 дБ"], ["Гарантия", "3 года"]],
    link: "https://daichi.business/catalog/konditsionirovanie/bytovye_konditsionery/",
    kind: "std",
    brand: "Kentatsu"
  },
  {
    name: "Dahaci FreshME",
    sub: "09 / 12 / 18 · до 25 / 35 / 50 м²",
    tags: [{ t: "On/Off −7 °C", cls: "onoff" }],
    img: "dahaci-freshme.png", w: 1240, h: 330,
    alt: "Dahaci FreshME — внутренний блок",
    specs: [["Хладагент", "R410A"], ["Обогрев", "до −7 °C"], ["Охлаждение", "до +43 °C"], ["Класс", "B / B"], ["Шум", "от 27 дБ"], ["Гарантия", "3 года"]],
    link: "https://dahaci.ru/",
    kind: "onoff",
    brand: "Dahaci"
  },
  {
    name: "Dahaci NiceME",
    sub: "09 / 12 / 18 · до 25 / 35 / 50 м²",
    tags: [{ t: "On/Off −7 °C", cls: "onoff" }],
    img: "dahaci-niceme.png", w: 1240, h: 330,
    alt: "Dahaci NiceME — внутренний блок",
    specs: [["Хладагент", "R410A"], ["Обогрев", "до −7 °C"], ["Охлаждение", "до +43 °C"], ["Класс", "B / B"], ["Шум", "от 27 дБ"], ["Гарантия", "3 года"]],
    link: "https://dahaci.ru/",
    kind: "onoff",
    brand: "Dahaci"
  },
  {
    name: "DAICHI Evolution Inverter",
    sub: "09 / 12 / 18 / 24 · до 25 / 35 / 50 / 70 м²",
    tags: [{ t: "Инвертор −30 °C", cls: "c30" }, { t: "Тепловой насос", cls: "heats" }],
    img: "daichi-evolution.jpg", w: 1240, h: 330,
    alt: "DAICHI Evolution Inverter — инверторная сплит-система с обогревом до −30 °C",
    specs: [["Хладагент", "R32"], ["Обогрев", "до −30 °C"], ["Охлаждение", "до +52 °C"], ["Класс", "A++ / A+"], ["Шум", "от 21 дБ"], ["Гарантия", "5 лет"]],
    link: "https://daichi.business/catalog/konditsionirovanie/bytovye_konditsionery/",
    kind: "heat",
    brand: "DAICHI"
  },
  {
    name: "Kentatsu Наоми",
    sub: "09 / 12 · до 25 / 35 м²",
    tags: [{ t: "Инвертор −15 °C", cls: "c15" }, { t: "Работает на обогрев", cls: "heats" }],
    img: "kentatsu-naomi.png", w: 1240, h: 330,
    alt: "Kentatsu Наоми KSGN105HFAN1 — внутренний блок",
    specs: [["Хладагент", "R32"], ["Обогрев", "до −15 °C"], ["Охлаждение", "до +50 °C"], ["Класс", "B / B"], ["Шум", "от 42 дБ"], ["Гарантия", "3 года"]],
    link: "https://daichi.business/catalog/konditsionirovanie/bytovye_konditsionery/komplekty/KSGN105HFAN1_KSRN105HFAN1/",
    kind: "std",
    brand: "Kentatsu"
  }
];
