const content = document.querySelector('#content');
const cartDialog = document.querySelector('#cart');
const filterDialog = document.querySelector('#filters');
const sizeDialog = document.querySelector('#sizes');
const announcement = document.querySelector('#announcement');
let money;
let numbers;
const quantityLabel = (count) => t(({ one: 'товар', few: 'товара', many: 'товаров' })[numbers.select(count)] || 'товаров');
const asset = (name) => 'assets/' + name + '.webp';
const findProduct = (id) => products.find((product) => product.id === id);
const productLink = (product) => '#product?id=' + product.id;
const isSized = (product) => ['harness', 'collar'].includes(product.category);
const colorName = (color) => t(colors[color][0]);
const productImage = (product, color) => product.variantImages?.[color] || product.image;
const closeButton = () => `<button class="icon-button close-button" type="button" data-close aria-label="${t('Закрыть')}"></button>`;
const readHash = () => {
  const [view, search = ''] = location.hash.slice(1).split('?');
  return { view: ['catalog', 'product'].includes(view) ? view : 'home', params: new URLSearchParams(search) };
};

let currentView;
let productState;
let selectedWalk;
let purchased = false;
let cart = [];
try {
  const savedCart = JSON.parse(localStorage.getItem('nos-po-vetru-cart') || '[]');
  if (Array.isArray(savedCart)) {
    cart = savedCart.filter((item) => item && findProduct(item.id)?.colors.includes(item.color)
      && Number.isInteger(item.quantity) && item.quantity > 0);
  }
} catch {}

function picture(name, alt, options = '') {
  return '<img src="' + asset(name) + '" alt="' + alt + '" ' + options + '>';
}

function routeDrawing(route) {
  return '<canvas class="route-drawing" data-drawing="' + route + '" width="600" height="300" aria-hidden="true"></canvas>';
}

function drawRoutes() {
  const paths = {
    yard: { begin: [37, 103], lines: [[12, 91, 13, 50, 42, 39], [80, 21, 155, 22, 177, 47], [202, 78, 167, 112, 127, 105], [102, 103, 100, 79, 124, 73]] },
    city: { begin: [12, 102], lines: [[80, 105, 64, 51, 110, 67], [151, 86, 128, 32, 153, 33], [173, 31, 178, 55, 192, 39]] },
    forest: { begin: [15, 102], lines: [[50, 65, 52, 108, 90, 83], [123, 61, 81, 53, 122, 47], [164, 39, 159, 69, 191, 26]] },
    hero: { begin: [17, 111], lines: [[52, 120, 55, 58, 90, 60], [133, 62, 113, 110, 88, 99], [48, 73, 122, 28, 157, 58], [174, 72, 172, 37, 195, 24]] },
  };
  document.querySelectorAll('canvas[data-drawing]').forEach((canvas) => {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const path = paths[canvas.dataset.drawing];
    const [lastX, lastY] = path.lines.at(-1).slice(-2);
    ctx.scale(600 / 210, 300 / 135);
    ctx.strokeStyle = '#244bce';
    ctx.fillStyle = ctx.strokeStyle;
    ctx.lineWidth = 2.3;
    ctx.lineCap = 'round';
    ctx.setLineDash([5, 6]);
    ctx.beginPath();
    ctx.moveTo(...path.begin);
    path.lines.forEach((line) => ctx.bezierCurveTo(...line));
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.arc(...path.begin, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(lastX, lastY + 5);
    ctx.quadraticCurveTo(lastX - 16, lastY - 10, lastX - 7, lastY - 16);
    ctx.quadraticCurveTo(lastX, lastY - 22, lastX + 7, lastY - 16);
    ctx.quadraticCurveTo(lastX + 16, lastY - 10, lastX, lastY + 5);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(lastX, lastY - 9, 2.8, 0, Math.PI * 2);
    ctx.fill();
  });
}

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let routeFrame = 0;

function drawPostmark() {
  const canvas = content.querySelector('.postmark');
  const ctx = canvas?.getContext('2d');
  if (!ctx) return;
  ctx.scale(2, 2);
  ctx.translate(66, 66);
  ctx.strokeStyle = ctx.fillStyle = '#234cd1';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  for (const radius of [54, 50, 34]) {
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.font = 'bold 12px Arial';
  ctx.textAlign = 'center';
  const name = t('НОС ПО ВЕТРУ');
  [...name].forEach((letter, index) => {
    ctx.save();
    ctx.rotate((index - (name.length - 1) / 2) * .244);
    ctx.fillText(letter, 0, -38);
    ctx.restore();
  });
  for (const angle of [-1.05, -.68, -.34, 0, .34, .68, 1.05]) {
    ctx.beginPath();
    ctx.arc(42 * Math.sin(angle), 42 * Math.cos(angle), 1.7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fill(new Path2D('M -15 9 Q -4 -12 5 0 Q 24 17 13 21 C 8 24 5 18 -1 19 C -23 25 -22 17 -15 9'));
  for (const [x, y, angle] of [[-20, -6, -.57], [-8, -16, -.2], [7, -16, .18], [20, -6, .57]]) {
    ctx.beginPath();
    ctx.ellipse(x, y, 5.6, 8.2, angle, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const y of [1, 9, 17]) {
    ctx.beginPath();
    ctx.moveTo(46, y);
    ctx.bezierCurveTo(71, y - 12, 84, y + 15, 110, y);
    ctx.stroke();
  }
}

function drawWalkMap(animate = false) {
  cancelAnimationFrame(routeFrame);
  const canvas = content.querySelector('#walk-map');
  const ctx = canvas?.getContext('2d');
  if (!ctx) return;
  const steps = selectedWalk.trail;
  const lineScale = Math.min(1.6, Math.max(1, 600 / canvas.clientWidth));
  const duration = animate && !reducedMotion.matches ? 790 + steps.length * 45 : 0;
  const start = performance.now();
  const scaleX = canvas.width / 100;
  const scaleY = canvas.height / 100;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  function paint(now) {
    const time = duration && !reducedMotion.matches ? Math.min(1, Math.max(0, (now - start) / duration)) : 1;
    const progress = time * (1.25 - .25 * time) * steps.length;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let x = 14;
    let y = 93;
    ctx.beginPath();
    ctx.moveTo(x * scaleX, y * scaleY);
    for (let i = 0; i < progress; i++) {
      // Split the current curve so its tip follows the final arc.
      const [cx, cy, endX, endY] = steps[i];
      const t = Math.min(1, progress - i);
      const qx = x + (cx - x) * t;
      const qy = y + (cy - y) * t;
      x = qx + (cx + (endX - cx) * t - qx) * t;
      y = qy + (cy + (endY - cy) * t - qy) * t;
      ctx.quadraticCurveTo(qx * scaleX, qy * scaleY, x * scaleX, y * scaleY);
    }
    ctx.lineWidth = 11 * lineScale;
    ctx.strokeStyle = '#fffcf4ce';
    ctx.setLineDash([]);
    ctx.stroke();
    ctx.lineWidth = 6 * lineScale;
    ctx.strokeStyle = '#244bce';
    ctx.setLineDash([12 * lineScale, 15 * lineScale]);
    ctx.stroke();
    ctx.fillStyle = '#244bce';
    ctx.beginPath();
    ctx.arc(.14 * canvas.width, .93 * canvas.height, 11 * lineScale, 0, 2 * Math.PI);
    ctx.fill();
    if (time < 1) {
      ctx.beginPath();
      ctx.arc(x * scaleX, y * scaleY, 13 * lineScale, 0, 2 * Math.PI);
      ctx.fill();
      ctx.setLineDash([]);
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#fffdf7';
      ctx.stroke();
      routeFrame = requestAnimationFrame(paint);
    }
  }
  paint(start);
}

function swatch(color) {
  return '<span class="swatch" style="--swatch:' + colors[color][1] + '" title="' + colorName(color) + '" aria-label="' + colorName(color) + '"></span>';
}

function productCard(product) {
  return '<article class="product-card"><a class="product-photo" href="' + productLink(product) + '" aria-label="' + product.name + '">'
    + picture(product.image, '', 'loading="lazy" width="410" height="410"') + '</a>'
    + '<div class="product-card-top"><h3><a href="' + productLink(product) + '">' + product.name + '</a></h3>'
    + '<span class="price">' + money.format(product.price) + '</span></div>'
    + '<div class="card-colors">' + product.colors.map(swatch).join('') + '</div></article>';
}

function walkPreview(walk) {
  const picks = walk.picks.map(findProduct);
  return '<div class="walk-slide" data-preview="' + walk.id + '"' + (walk === selectedWalk ? '' : ' inert aria-hidden="true"') + '>'
    + '<div class="walk-scene">'
    + picture(walk.image, '', 'width="650" height="650"')
    + '<div><h3>' + walk.name + '</h3><p>' + walk.description + '</p></div></div>'
    + `<div class="walk-kit"><ul aria-label="${t('Товары для этого маршрута')}">` + picks.map((product) =>
      '<li><a href="' + productLink(product) + '&walk=' + walk.id + '">' + picture(product.image, '', 'loading="lazy" width="54" height="54"')
      + '<span>' + product.name + '</span></a></li>').join('')
    + '</ul></div></div>';
}

function homePage() {
  const featured = findProduct('trail');
  const points = walks.map((walk) => {
    const [x, y] = walk.trail.at(-1).slice(-2);
    return '<button type="button" class="map-point ' + walk.theme + '" data-map-walk="' + walk.id
      + '" style="--x:' + x + '%;--y:' + y + '%" aria-controls="walk-preview" aria-pressed="'
      + (walk === selectedWalk) + '"><span aria-hidden="true"></span>' + walk.name + '</button>';
  }).join('');
  return '<section class="hero shell">'
    + `<div class="hero-copy"><p class="eyebrow"><span class="trail-mark" aria-hidden="true"></span>${t('Аксессуары для собак')}</p>`
    + `<h1>${t('Соберите<br>свою <em>прогулку.</em>')}</h1>`
    + `<p class="hero-description">${t('Шлейки, поводки и маленькие радости для больших прогулок.')}</p>`
    + `<div class="hero-actions"><a class="button primary" href="#home?section=walks">${t('Выбрать маршрут')}</a><a class="text-link" href="#catalog">${t('В каталог')}</a></div></div>`
    + '<div class="hero-photo"><div class="postcard">' + picture('summer-trail', t('Рыжая собака в шафрановой шлейке бежит по лугу'), 'fetchpriority="high" width="1402" height="1122"') + '</div>'
    + '<canvas class="postmark" width="368" height="264" aria-hidden="true"></canvas>'
    + `<button type="button" class="hero-hotspot" data-hotspot aria-controls="hero-item" aria-expanded="false" aria-label="${t('Шлейка на фото')}"><span aria-hidden="true"></span><span class="hotspot-caption">${t('Что на мне?')}</span></button>`
    + '<a class="hero-item" id="hero-item" inert href="' + productLink(featured) + '">'
    + picture(featured.image, '', 'width="60" height="60"') + `<span><small>${t('Смотреть шлейку')}</small><strong>` + featured.name + '</strong><span class="price">'
    + money.format(featured.price) + '</span></span></a></div></section>'
    + `<section class="shell section walks" id="walks"><div class="section-heading"><h2>${t('Куда <em>гуляем?</em>')}</h2>`
    + `<p>${t('Выберите точку на карте и посмотрите, что пригодится в пути.')}</p></div>`
    + `<div class="walk-board"><div class="map-panel" role="group" aria-label="${t('Карта маршрутов')}">`
    + '<canvas id="walk-map" width="1440" height="960" aria-hidden="true"></canvas>' + points
    + '</div><div class="walk-preview" id="walk-preview">' + walks.map(walkPreview).join('')
    + '<a class="button map-link" href="#catalog?walk=' + selectedWalk.id + `">${t('Все товары маршрута')}</a></div></div></section>`
    + `<section class="shell section favorites"><div class="section-heading"><h2>${t('Берут <em>на прогулку</em>')}</h2>`
    + `<a class="text-link" href="#catalog">${t('Смотреть весь каталог')}</a></div>`
    + '<div class="product-grid home-grid">' + products.slice(0, 4).map(productCard).join('') + '</div></section>'
    + `<section class="shell about"><div><h2>${t('О магазине')}</h2><p>${t('«Нос по ветру» — магазин аксессуаров для прогулок с собакой. В нём можно собрать комплект под привычный маршрут: от шлейки и поводка до миски для привала.')}</p></div>`
    + routeDrawing('hero') + '</section>';
}

function crumb(last, catalogLink) {
  const middle = catalogLink ? '<a href="' + catalogLink + `">${t('Каталог')}</a><span aria-hidden="true">/</span>` : '';
  return `<nav class="crumbs" aria-label="${t('Хлебные крошки')}"><a href="#home">${t('Главная')}</a><span aria-hidden="true">/</span>`
    + middle + '<span aria-current="page">' + last + '</span></nav>';
}

function facetGroup(title, name, options, active) {
  return '<fieldset class="facet"><legend>' + title + '</legend>'
    + options.map(([value, label]) => '<label><input type="radio" name="' + name + '" value="' + value + '"'
      + (active === value ? ' checked' : '') + '><span>' + label + '</span></label>').join('') + '</fieldset>';
}

function filters(category, walk) {
  const categoryFilters = facetGroup(t('Категория'), 'category', [['', t('Все аксессуары')], ...Object.entries(categories)], category);
  return walk === undefined ? categoryFilters : categoryFilters
    + facetGroup(t('Маршрут'), 'walk', [['', t('Любой маршрут')], ...walks.map(({ id, name }) => [id, name])], walk);
}

function catalogParams(params) {
  const category = Object.hasOwn(categories, params.get('category')) ? params.get('category') : '';
  const walk = walks.find((item) => item.id === params.get('walk')) || null;
  const sort = ['price-up', 'price-down'].includes(params.get('sort')) ? params.get('sort') : '';
  return { category, walk, sort };
}

function shopCard(product, suffix, list = false) {
  const link = productLink(product) + suffix;
  const name = product.name.replace(/(«[^»]+»|“[^”]+”)$/, '<em>$1</em>');
  const title = '<h3><a href="' + link + '">' + name + '</a></h3>';
  const photo = '<a class="product-photo" href="' + link + '" aria-label="' + product.name + '">'
    + picture(product.image, '', 'loading="lazy" width="410" height="410"') + '</a>';
  const price = '<span class="price">' + money.format(product.price) + '</span>';
  const swatches = '<div class="card-colors">' + product.colors.map(swatch).join('') + '</div>';
  const article = '<article class="product-card" data-item="' + product.id + '">';
  if (list) {
    const routes = walks.filter((walk) => product.walk.includes(walk.id)).map((walk) => walk.name.replaceAll(' ', '&nbsp;')).join(' · ');
    return article + photo + '<div class="row-title">' + title + swatches + '</div>'
      + '<div class="row-details"><p>' + product.spec + '</p><p>' + routes + '</p></div>' + price + '</article>';
  }
  return article + '<div class="print"><div class="print-sides">' + photo
    + '<div class="print-back" id="note-' + product.id + '" inert>'
    + '<p>' + (product.note || product.spec) + '</p><a href="' + link + `">${t('Подробнее')}</a></div></div>`
    + '<button type="button" class="turn" data-turn aria-expanded="false" aria-controls="note-' + product.id
    + `" aria-label="${t('Характеристики')} · ` + product.name + `" title="${t('Характеристики')}"><span aria-hidden="true">i</span></button></div>`
    + title + '<div class="print-bottom">' + price + swatches + '</div></article>';
}

function viewSwitch(list) {
  return `<div class="view-switch" role="group" aria-label="${t('Вид каталога')}">`
    + '<button type="button" data-view="grid" aria-pressed="' + !list + `" title="${t('Витрина')}" aria-label="${t('Витрина')}"><i></i></button>`
    + '<button type="button" data-view="list" aria-pressed="' + list + `" title="${t('Список для сравнения')}" aria-label="${t('Список для сравнения')}"><i></i></button></div>`;
}

function catalogPage(params) {
  const list = params.get('view') === 'list';
  const { category, walk, sort } = catalogParams(params);
  const filtered = products.filter((product) => (!walk || product.walk.includes(walk.id)) && (!category || product.category === category));
  if (sort) filtered.sort((a, b) => sort === 'price-up' ? a.price - b.price : b.price - a.price);
  const reset = category || walk ? `<button class="quiet" type="button" data-reset>${t('Сбросить фильтры')}</button>` : '';
  const pills = [
    walk ? '<button class="filter-pill" data-remove="walk" aria-label="' + t('Убрать фильтр «{value}»', walk.name) + '">' + walk.name + '<span aria-hidden="true">×</span></button>' : '',
    category ? '<button class="filter-pill" data-remove="category" aria-label="' + t('Убрать фильтр «{value}»', categories[category]) + '">' + categories[category] + '<span aria-hidden="true">×</span></button>' : '',
  ].join('');
  const suffix = params.size ? '&' + params.toString() : '';
  const empty = `<div class="empty"><h2>${t('Здесь пока пусто')}</h2><p>${t('Попробуйте изменить маршрут или выбрать другую категорию.')}</p>`
    + `<button class="button primary" type="button" data-reset>${t('Сбросить фильтры')}</button></div>`;
  const routeFilters = [{ id: '', name: t('Все маршруты') }, ...walks].map(({ id, name }) =>
    '<button class="catalog-route" type="button" data-catalog-walk="' + id + '" aria-pressed="' + (id === (walk?.id || '')) + '">' + name + '</button>'
  ).join('');
  return '<section class="shell catalog">' + crumb(t('Каталог'))
    + `<div class="catalog-banner"><h1>${t('Каталог <em>аксессуаров.</em>')}</h1>`
    + `<div class="catalog-routes" role="group" aria-label="${t('Подбор по маршруту')}">` + routeFilters + '</div>'
    + picture('catalog-walk', '', 'class="catalog-art" fetchpriority="high"') + '</div>'
    + '<div class="catalog-layout"><aside class="desktop-filters"><form class="filter-form" data-desktop-filters>'
    + filters(category) + reset + '</form></aside><div class="catalog-results">'
    + '<div class="catalog-controls"><span class="result-count">' + filtered.length + ' ' + quantityLabel(filtered.length) + '</span>'
    + `<button class="button outline mobile-filter" type="button" data-filter-open><span class="filter-icon" aria-hidden="true"></span>${t('Фильтры')}`
    + (category || walk ? '<strong>' + (Number(!!category) + Number(!!walk)) + '</strong>' : '') + '</button>'
    + `<label class="sort"><span class="visually-hidden">${t('Сортировка')}</span><select data-sort>`
    + [['', t('По популярности')], ['price-up', t('Сначала дешевле')], ['price-down', t('Сначала дороже')]]
      .map(([key, name]) => '<option value="' + key + '"' + (sort === key ? ' selected' : '') + '>' + name + '</option>').join('')
    + '</select></label>' + viewSwitch(list) + '</div>'
    + (pills ? '<div class="filter-pills">' + pills + '</div>' : '')
    + (filtered.length ? '<div class="product-grid ' + (list ? 'catalog-list' : 'catalog-grid') + '">'
      + filtered.map((product) => shopCard(product, suffix, list)).join('') + '</div>' : empty)
    + '</div></div></section>';
}

function galleryData() {
  const { product, color, gallery } = productState;
  const standard = color === product.colors[0];
  const main = standard && product.galleryImage ? product.galleryImage : productImage(product, color);
  const fit = standard && product.fit;
  const source = gallery === 'fit' ? fit : main;
  const notes = photoNotes[source].map(([x, y, label, side]) => [x, y, t(label), side]);
  const tabs = [['product', product.category === 'harness' ? t('Шлейка') : t('Товар'), main],
    ...(fit ? [['fit', t('На собаке'), fit]] : []), ['detail', t('Детали'), main]];
  return { source, notes, tabs };
}

function galleryMarkers(notes) {
  return notes.map(([x, y, text, side = x >= 50 ? 'left' : 'right'], index) =>
    '<button class="photo-pin note-' + side + (x > 75 ? ' edge-right' : x < 25 ? ' edge-left' : '') + '" type="button" data-point="' + index
    + '" style="left:' + x + '%;top:' + y + '%" aria-label="' + text + '" aria-pressed="' + (index === productState.point) + '">'
    + '<span class="pin-dot"></span><span class="pin-note" aria-hidden="true">' + text + '</span></button>').join('');
}

function gallery() {
  const { product, color, gallery: current, point } = productState;
  const { source, notes, tabs } = galleryData();
  const thumbs = tabs.map(([key, label, image]) => '<button type="button" class="gallery-tab" data-gallery="' + key
    + '" aria-pressed="' + (current === key) + '"><span class="gallery-tab-photo">' + picture(image, '', 'width="54" height="54"')
    + '</span><span>' + label + '</span></button>').join('');
  const alt = current === 'fit' ? t('Посадка шлейки на собаке') : product.name + ', ' + colorName(color);
  const [x, y, title] = notes[point];
  const closeup = current === 'detail';
  return '<div class="gallery-photo' + (product.galleryImage ? ' wide' : '') + (closeup ? ' closeup' : '')
    + '" style="--focus-x:' + x + '%;--focus-y:' + y + '%">'
    + picture(source, alt, 'fetchpriority="high"') + (closeup
      ? '<button class="macro-next" type="button" data-next-note><span data-macro-label aria-live="polite">' + title
        + `</span><span>${t('Дальше')} <b data-counter>` + (point + 1) + '/' + notes.length + '</b></span></button>'
      : galleryMarkers(notes)) + '</div>'
    + `<div class="gallery-tabs" role="group" aria-label="${t('Фотографии товара')}">` + thumbs + '</div>';
}

function selectPoint(index) {
  const { notes } = galleryData();
  productState.point = index;
  const [x, y, title] = notes[index];
  const photo = content.querySelector('.gallery-photo');
  photo.style.setProperty('--focus-x', x + '%');
  photo.style.setProperty('--focus-y', y + '%');
  if (productState.gallery === 'detail') {
    photo.querySelector('[data-macro-label]').textContent = title;
    photo.querySelector('[data-counter]').textContent = (index + 1) + '/' + notes.length;
  } else {
    photo.querySelectorAll('[data-point]').forEach((pin) => pin.setAttribute('aria-pressed', String(Number(pin.dataset.point) === index)));
  }
}

function bundleChoice(product, pair) {
  return `<label class="bundle"><input type="checkbox" data-bundle${productState.bundle ? ' checked' : ''}><span class="bundle-copy"><strong>${t('Собрать комплект')}</strong>`
    + '<small>' + pair.name + ' · +' + money.format(pair.price) + '</small></span>'
    + '<span class="bundle-prints" aria-hidden="true">' + picture(productImage(product, productState.color), '', 'data-bundle-image width="56" height="56"')
    + '<i></i>' + picture(pair.image, '', 'width="56" height="56"') + '</span></label>';
}

function variants(product) {
  const variantButtons = product.colors.map((color) => '<button type="button" class="variant" data-color="' + color
    + '" aria-label="' + colorName(color) + '" aria-pressed="' + (productState.color === color) + '">' + swatch(color) + '</button>').join('');
  const sizes = ['S', 'M', 'L'].map((size) => '<button type="button" class="size" data-size="' + size
    + '" aria-pressed="' + (productState.size === size) + '">' + size + '</button>').join('');
  return `<fieldset class="variant-field"><legend>${t('Цвет')} <span data-color-name>` + colorName(productState.color) + '</span></legend>'
    + '<div class="variant-row">' + variantButtons + '</div></fieldset>'
    + (isSized(product) ? `<div class="size-area"><fieldset class="variant-field"><legend>${t('Размер')}</legend><div class="variant-row">` + sizes
      + `</div></fieldset><button type="button" class="quiet size-open" data-size-open>${t('Таблица размеров')}</button></div>` : '');
}

function productPage(product, params, keepSelection) {
  const displayName = product.name.replace(/(«[^»]+»|“[^”]+”)$/, '<em>$1</em>');
  const pair = findProduct(product.pair);
  const size = product.category === 'collar' ? 'S' : 'M';
  productState = keepSelection && productState?.product.id === product.id
    ? { ...productState, product }
    : { product, color: product.colors[0], size: isSized(product) ? size : '', gallery: 'product', point: 0, bundle: false };
  const catalogSearch = new URLSearchParams(params);
  catalogSearch.delete('id');
  const related = products.filter((item) => item.id !== product.id && item.id !== product.pair && item.walk.some((walk) => product.walk.includes(walk))).slice(0, 3);
  const routeLinks = walks.filter((walk) => product.walk.includes(walk.id)).map((walk) =>
    '<a class="' + walk.theme + '" href="#catalog?walk=' + walk.id + '">' + walk.name + '</a>').join('');
  return '<section class="shell product-page">' + crumb(product.name, '#catalog' + (catalogSearch.size ? '?' + catalogSearch : ''))
    + '<div class="product-layout"><div class="product-heading"><a class="eyebrow" href="#catalog?category=' + product.category + '">'
    + categories[product.category] + '</a><h1>' + displayName + '</h1><p class="product-price">' + money.format(product.price)
    + '</p></div><div class="product-gallery"><div id="gallery">' + gallery() + '</div>'
    + '<canvas class="postmark" width="368" height="264" aria-hidden="true"></canvas></div>'
    + '<div class="product-info"><p class="product-description">' + product.description + '</p>'
    + '<div class="product-options">' + variants(product) + '</div>'
    + (pair ? bundleChoice(product, pair) : '')
    + `<button class="button primary add-button" type="button" data-add><span data-add-label>${t(productState.bundle ? 'Комплект в корзину' : 'В корзину')}</span><span data-add-price>` + money.format(product.price + (productState.bundle ? pair.price : 0)) + '</span></button>'
    + `<div class="product-routes"><p>${t('Подходит для прогулок')}</p><div>` + routeLinks + '</div></div>'
    + `<div class="product-details"><details><summary>${t('Характеристики')}</summary><p>` + product.spec + '</p></details>'
    + `<details><summary>${t('Уход')}</summary><p>${t('Промойте загрязнения тёплой водой и дайте изделию высохнуть при комнатной температуре.')}</p></details></div></div></div>`
    + `<section class="section related"><div class="section-heading"><h2>${t('Может пригодиться')}</h2><a class="text-link" href="#catalog">${t('Весь каталог')}</a></div>`
    + '<div class="product-grid related-grid">' + related.map((item) => shopCard(item, '')).join('') + '</div></section></section>';
}

function showCartCount() {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartTrigger = document.querySelector('[data-cart]');
  cartTrigger.setAttribute('aria-label', `${t('Корзина')}, ` + count + ' ' + quantityLabel(count));
  cartTrigger.querySelector('.cart-count').textContent = count;
}

function saveCart() {
  try { localStorage.setItem('nos-po-vetru-cart', JSON.stringify(cart)); } catch {}
  showCartCount();
}

function addToCart(product, color, size = '') {
  const previous = cart.find((item) => item.id === product.id && item.color === color && item.size === size);
  if (previous) previous.quantity += 1;
  else cart.push({ id: product.id, color, size, quantity: 1 });
}

function renderCart() {
  const row = (item, index) => {
    const product = findProduct(item.id);
    return '<article class="cart-row">' + picture(productImage(product, item.color), '', 'width="74" height="74"')
      + '<div><h3>' + product.name + '</h3><p>' + colorName(item.color) + (item.size ? ' · ' + item.size : '') + '</p>'
      + '<div class="quantity"><button data-cart-edit="less" data-index="' + index + `" aria-label="${t('Уменьшить количество, ')}` + product.name + '">−</button>'
      + '<span>' + item.quantity + '</span><button data-cart-edit="more" data-index="' + index + `" aria-label="${t('Увеличить количество, ')}` + product.name + '">+</button></div></div>'
      + '<div class="cart-row-aside"><strong>' + money.format(product.price * item.quantity) + '</strong><button class="quiet" data-cart-edit="delete" data-index="' + index
      + `" aria-label="${t('Удалить, ')}` + product.name + `">${t('Удалить')}</button></div></article>`;
  };
  const total = cart.reduce((sum, item) => sum + findProduct(item.id).price * item.quantity, 0);
  cartDialog.innerHTML = `<div class="dialog-heading"><h2 id="cart-heading">${t('Корзина')}</h2>` + closeButton() + '</div>'
    + (purchased
      ? `<div class="drawer-empty"><h3>${t('Демо-заказ оформлен')}</h3><p>${t('Спасибо, что прогулялись с нами.')}</p><button class="button primary" data-close>${t('Продолжить просмотр')}</button></div>`
      : cart.length
        ? '<div class="cart-rows">' + cart.map(row).join('') + `</div><div class="cart-summary"><p><strong>${t('Итого')}</strong><strong>` + money.format(total)
          + `</strong></p><button class="button primary" type="button" data-checkout>${t('Оформить демо-заказ')}</button></div>`
        : `<div class="drawer-empty"><h3>${t('Корзина пока пуста')}</h3><a class="button primary" href="#catalog" data-cart-catalog>${t('В каталог')}</a></div>`);
}

function openCart() {
  purchased = false;
  renderCart();
  if (!cartDialog.open) cartDialog.showModal();
}

function renderSizeGuide(product) {
  const collar = product.category === 'collar';
  const sizeRows = collar ? [`24–32 ${t('см')}`, `31–42 ${t('см')}`, `41–54 ${t('см')}`] : [`38–49 ${t('см')}`, `48–64 ${t('см')}`, `63–82 ${t('см')}`];
  sizeDialog.innerHTML = `<div class="dialog-heading"><h2 id="size-heading">${t('Таблица размеров')}</h2>` + closeButton() + '</div>'
    + '<div class="size-dialog-body"><p>' + (collar
      ? t('Измерьте шею в месте, где лежит ошейник. Оставьте зазор в два пальца.')
      : t('Измерьте обхват груди в самой широкой части, сразу за передними лапами. Между лентой и телом должно оставаться место для двух пальцев.')) + '</p>'
    + (!collar ? '<div class="measure-photo">' + picture('trail-fit', t('Собака в шлейке, вид сбоку')) + '<span aria-hidden="true"></span></div>' : '')
    + `<table><thead><tr><th scope="col">${t('Размер')}</th><th scope="col">` + (collar ? t('Обхват шеи') : t('Обхват груди')) + '</th></tr></thead><tbody>'
    + sizeRows.map((value, index) => '<tr><th scope="row">' + ['S', 'M', 'L'][index] + '</th><td>' + value + '</td></tr>').join('') + '</tbody></table></div>';
}

function focusAfterChange(selector) {
  content.querySelector(selector)?.focus({ preventScroll: true });
}

function render({ stay = false, keepSelection = false } = {}) {
  const { view, params } = readHash();
  const current = findProduct(params.get('id')) || products[0];
  if (view === 'catalog') content.innerHTML = catalogPage(params);
  else if (view === 'product') content.innerHTML = productPage(current, params, keepSelection);
  else content.innerHTML = homePage();
  drawRoutes();
  cancelAnimationFrame(routeFrame);
  if (view !== 'catalog') drawPostmark();
  if (view === 'home') drawWalkMap();
  if (view === 'product') enableGallerySwipe();
  currentView = view;
  const isCatalog = view === 'catalog';
  const catalogNav = document.querySelector('[data-nav="catalog"]');
  if (isCatalog) catalogNav.setAttribute('aria-current', 'page');
  else catalogNav.removeAttribute('aria-current');
  document.title = view === 'catalog' ? t('Каталог') + ' — ' + t('Нос по ветру')
    : view === 'product' ? current.name + ' — ' + t('Нос по ветру')
    : t('Нос по ветру — аксессуары для собак');
  if (!stay && view === 'home' && params.get('section') === 'walks') {
    requestAnimationFrame(() => document.querySelector('#walks')?.scrollIntoView());
  } else if (!stay) {
    window.scrollTo(0, 0);
  }
}

function updateCatalog(params, focus) {
  const previous = new Map();
  if (!reducedMotion.matches) {
    content.querySelectorAll('[data-item]').forEach((item) => previous.set(item.dataset.item, item.getBoundingClientRect()));
  }
  history.replaceState(null, '', '#catalog' + (params.size ? '?' + params : ''));
  render({ stay: true });
  if (focus) focusAfterChange(focus);
  if (!reducedMotion.matches) {
    content.querySelectorAll('[data-item]').forEach((item, index) => {
      const from = previous.get(item.dataset.item);
      const to = item.getBoundingClientRect();
      if (to.top > innerHeight || to.bottom < 0) return;
      const dx = from ? Math.min(65, Math.max(-65, from.left - to.left)) : 0;
      const dy = from ? Math.min(90, Math.max(-90, from.top - to.top)) : 32;
      item.animate([
        { opacity: .15, transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.96)' },
        { opacity: 1, transform: 'none' }
      ], { duration: 430, delay: index * 33, fill: 'backwards', easing: 'cubic-bezier(.19,.78,.21,1)' });
    });
  }
  announcement.textContent = content.querySelector('.result-count').textContent;
}

function openFilters() {
  const { category, walk } = catalogParams(readHash().params);
  filterDialog.innerHTML = `<div class="dialog-heading"><h2 id="filter-heading">${t('Фильтры')}</h2>` + closeButton() + '</div>'
    + '<form class="filter-form drawer-form" data-mobile-filters>' + filters(category, walk?.id || '')
    + `<div class="filter-actions"><button class="button outline" type="button" data-filter-reset>${t('Сбросить')}</button>`
    + `<button class="button primary" type="submit">${t('Показать товары')}</button></div></form>`;
  filterDialog.showModal();
}

function setHotspotOpen(open) {
  content.querySelector('#hero-item').inert = !open;
  content.querySelector('[data-hotspot]').setAttribute('aria-expanded', String(open));
}

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || document.querySelector('dialog[open]')) return;
  const turn = event.target.closest('.print')?.querySelector('[data-turn][aria-expanded="true"]');
  if (turn) {
    turn.click();
    turn.focus({ preventScroll: true });
  }
  const hotspot = content.querySelector('[data-hotspot][aria-expanded="true"]');
  if (hotspot) {
    setHotspotOpen(false);
    hotspot.focus({ preventScroll: true });
  }
});

function refreshGallery() {
  const frame = content.querySelector('#gallery');
  const previous = frame.querySelector('.gallery-photo img');
  const transform = getComputedStyle(previous).transform;
  frame.innerHTML = gallery();
  if (reducedMotion.matches) return;
  const next = frame.querySelector('.gallery-photo');
  previous.style.transform = transform;
  previous.classList.add('departing');
  next.append(previous);
  previous.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 370, easing: 'ease-out' })
    .finished.then(() => previous.remove());
}

function enableGallerySwipe() {
  const gallery = content.querySelector('#gallery');
  let start;
  gallery.addEventListener('touchstart', (event) => {
    start = event.touches.length === 1 && event.target.closest('.gallery-photo') ? event.touches[0] : null;
  }, { passive: true });
  gallery.addEventListener('touchmove', (event) => {
    if (!start || !event.cancelable) return;
    const dx = Math.abs(event.touches[0].clientX - start.clientX);
    const dy = Math.abs(event.touches[0].clientY - start.clientY);
    // Prevent a quick sideways swipe from starting inertial scrolling and swallowing the next tap.
    if (dx > 12 && dx > 1.5 * dy) event.preventDefault();
  }, { passive: false });
  gallery.addEventListener('touchcancel', () => { start = null; });
  gallery.addEventListener('touchend', (event) => {
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    start = null;
    if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    const tabs = [...gallery.querySelectorAll('[data-gallery]')];
    const active = tabs.findIndex((tab) => tab.getAttribute('aria-pressed') === 'true');
    const next = tabs[active + (dx < 0 ? 1 : -1)];
    if (next) changeProductOption(next);
  });
}

function changeProductOption(button) {
  if (button.getAttribute('aria-pressed') === 'true') return;
  if (button.hasAttribute('data-color')) {
    productState.color = button.dataset.color;
    productState.gallery = 'product';
    content.querySelector('[data-color-name]').textContent = colorName(productState.color);
    content.querySelectorAll('[data-color]').forEach((option) => option.setAttribute('aria-pressed', String(option === button)));
    productState.point = 0;
    refreshGallery();
    const preview = content.querySelector('[data-bundle-image]');
    if (preview) preview.src = asset(productImage(productState.product, productState.color));
  } else if (button.hasAttribute('data-size')) {
    productState.size = button.dataset.size;
    content.querySelectorAll('[data-size]').forEach((option) => option.setAttribute('aria-pressed', String(option === button)));
  } else {
    if (button.dataset.gallery === 'fit' || productState.gallery === 'fit') productState.point = 0;
    productState.gallery = button.dataset.gallery;
    refreshGallery();
    focusAfterChange('[data-gallery="' + productState.gallery + '"]');
  }
}

document.addEventListener('click', (event) => {
  const button = event.target.closest('button, a');
  if (content.querySelector('#hero-item:not([inert])') && !event.target.closest('#hero-item, [data-hotspot]')) {
    setHotspotOpen(false);
  }
  if (!button) return;
  if (button.matches('[data-language]')) {
    switchLanguage();
  } else if (button.matches('[data-skip]')) {
    event.preventDefault();
    content.focus();
  } else if (button.matches('[data-hotspot]')) {
    setHotspotOpen(button.getAttribute('aria-expanded') !== 'true');
  } else if (button.matches('[data-map-walk]')) {
    const walk = walks.find(({ id }) => id === button.dataset.mapWalk);
    if (walk === selectedWalk) {
      drawWalkMap(true);
      return;
    }
    selectedWalk = walk;
    content.querySelectorAll('[data-map-walk]').forEach((point) => point.setAttribute('aria-pressed', String(point === button)));
    content.querySelectorAll('[data-preview]').forEach((slide) => {
      slide.inert = slide.dataset.preview !== walk.id;
      slide.setAttribute('aria-hidden', String(slide.inert));
    });
    content.querySelector('.map-link').href = '#catalog?walk=' + walk.id;
    drawWalkMap(true);
    announcement.textContent = t('Маршрут «{value}». Подборка обновлена.', walk.name);
  } else if (button.matches('[data-turn]')) {
    const print = button.closest('.print');
    const open = button.getAttribute('aria-expanded') === 'false';
    button.setAttribute('aria-expanded', String(open));
    button.title = open ? t('Показать фото') : t('Характеристики');
    print.querySelector('.product-photo').inert = open;
    print.querySelector('.print-back').inert = !open;
    if (open) announcement.textContent = print.querySelector('p').textContent;
  } else if (button.matches('[data-view]')) {
    if (button.getAttribute('aria-pressed') === 'true') return;
    const { params } = readHash();
    if (button.dataset.view === 'list') params.set('view', 'list');
    else params.delete('view');
    updateCatalog(params, '[data-view="' + button.dataset.view + '"]');
  } else if (button.matches('[data-point]')) {
    if (button.getAttribute('aria-pressed') === 'true') button.setAttribute('aria-pressed', 'false');
    else selectPoint(Number(button.dataset.point));
  } else if (button.matches('[data-next-note]')) {
    selectPoint((productState.point + 1) % galleryData().notes.length);
  } else if (button.matches('[data-catalog-walk]')) {
    const { params } = readHash();
    const value = button.dataset.catalogWalk;
    if (value) params.set('walk', value);
    else params.delete('walk');
    updateCatalog(params, '[data-catalog-walk="' + value + '"]');
  } else if (button.matches('[data-cart]')) openCart();
  else if (button.matches('[data-close], [data-cart-catalog]')) button.closest('dialog').close();
  else if (button.matches('[data-filter-open]')) openFilters();
  else if (button.matches('[data-filter-reset]')) {
    filterDialog.querySelectorAll('input[value=""]').forEach((input) => { input.checked = true; });
  } else if (button.matches('[data-reset], [data-remove]')) {
    const { params } = readHash();
    if (button.dataset.remove) params.delete(button.dataset.remove);
    else ['category', 'walk'].forEach((key) => params.delete(key));
    const focus = window.matchMedia('(max-width: 780px)').matches ? '[data-filter-open]' : '[data-desktop-filters] input:checked';
    updateCatalog(params, focus);
  } else if (button.matches('[data-color], [data-size], [data-gallery]')) changeProductOption(button);
  else if (button.matches('[data-size-open]')) {
    renderSizeGuide(productState.product);
    sizeDialog.showModal();
  } else if (button.matches('[data-add]')) {
    const { product, color, size, bundle } = productState;
    addToCart(product, color, size);
    if (bundle) {
      const pair = findProduct(product.pair);
      addToCart(pair, pair.colors[0]);
    }
    saveCart();
    openCart();
  } else if (button.matches('[data-cart-edit]')) {
    const index = Number(button.dataset.index);
    const action = button.dataset.cartEdit;
    if (action === 'delete') cart.splice(index, 1);
    else cart[index].quantity += action === 'more' ? 1 : -1;
    cart = cart.filter((item) => item.quantity > 0);
    saveCart();
    renderCart();
    const focus = cartDialog.querySelector('[data-cart-edit="' + action + '"][data-index="' + index + '"]') || cartDialog.querySelector('[data-close]');
    focus.focus();
  } else if (button.matches('[data-checkout]')) {
    cart = [];
    purchased = true;
    saveCart();
    renderCart();
    cartDialog.querySelector('[data-close]').focus();
  } else if (button.getAttribute('href') === '#home?section=walks' && location.hash === '#home?section=walks') {
    event.preventDefault();
    document.querySelector('#walks').scrollIntoView();
  }
});

document.addEventListener('change', (event) => {
  const target = event.target;
  if (target.matches('[data-desktop-filters] input, [data-sort]')) {
    const { params } = readHash();
    const key = target.name || 'sort';
    if (target.value) params.set(key, target.value);
    else params.delete(key);
    const focus = target.name ? '[data-desktop-filters] input[name="' + key + '"]:checked' : '[data-sort]';
    updateCatalog(params, focus);
  } else if (target.matches('[data-bundle]')) {
    const { product } = productState;
    productState.bundle = target.checked;
    content.querySelector('[data-add-label]').textContent = target.checked ? t('Комплект в корзину') : t('В корзину');
    const total = content.querySelector('[data-add-price]');
    total.textContent = money.format(product.price + (target.checked ? findProduct(product.pair).price : 0));
    announcement.textContent = `${t('Итого')} ` + total.textContent;
    if (!reducedMotion.matches) total.animate([{ opacity: .25, transform: 'translateY(7px)' }, { opacity: 1, transform: 'none' }], { duration: 350, easing: 'ease-out' });
  }
});

filterDialog.addEventListener('submit', (event) => {
  event.preventDefault();
  const { params } = readHash();
  new FormData(event.target).forEach((value, key) => {
    if (value) params.set(key, value);
    else params.delete(key);
  });
  filterDialog.close();
  updateCatalog(params, '[data-filter-open]');
});

window.addEventListener('hashchange', () => {
  document.querySelectorAll('dialog[open]').forEach((dialog) => dialog.close());
  const next = readHash();
  if (currentView === 'home' && next.view === 'home') {
    if (next.params.get('section') === 'walks') content.querySelector('#walks').scrollIntoView();
    else window.scrollTo(0, 0);
  } else {
    render({ stay: currentView === next.view && next.view === 'catalog' });
  }
  if (next.view === 'product' && !reducedMotion.matches) {
    content.querySelector('.product-layout').animate([
      { opacity: .4, transform: 'translateY(12px)' },
      { opacity: 1, transform: 'translateY(0)' },
    ], { duration: 390, easing: 'cubic-bezier(.22,.8,.28,1)' });
  }
  if (!next.params.has('section')) content.focus({ preventScroll: true });
});

function localisePageChrome() {
  document.documentElement.lang = language;
  const labels = document.querySelectorAll('[data-local-text], [data-local-label]');
  labels.forEach((node) => {
    if (node.dataset.localLabel) node.setAttribute('aria-label', t(node.dataset.localLabel));
    if (node.dataset.localText) node.textContent = t(node.dataset.localText);
  });
  document.querySelector('meta[name="description"]').content = t('Аксессуары для прогулок с собакой — от дома до леса.');
  const toggle = document.querySelector('[data-language]');
  const nextLanguage = language === 'en' ? 'ru' : 'en';
  toggle.textContent = nextLanguage.toUpperCase();
  toggle.lang = nextLanguage;
  toggle.setAttribute('aria-label', nextLanguage === 'en' ? 'Switch to English' : 'Переключить на русский');
}

function refreshLanguage() {
  const previousWalk = selectedWalk?.id;
  localiseShopData();
  selectedWalk = walks.find((walk) => walk.id === previousWalk) || walks.at(-1);
  money = new Intl.NumberFormat(language === 'en' ? 'en-GB' : 'ru-RU', {
    style: 'currency', currency: 'RUB', currencyDisplay: 'narrowSymbol', maximumFractionDigits: 0
  });
  numbers = new Intl.PluralRules(language);
  localisePageChrome();
  showCartCount();
}

function switchLanguage() {
  setLanguage(language === 'en' ? 'ru' : 'en');
  refreshLanguage();
  announcement.textContent = '';
  render({ stay: true, keepSelection: true });
}

window.addEventListener('popstate', () => {
  const nextLanguage = getInitialLanguage();
  if (nextLanguage === language) return;
  language = nextLanguage;
  refreshLanguage();
  render({ stay: true, keepSelection: true });
});

refreshLanguage();
render();
