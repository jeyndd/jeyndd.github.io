const walkData = [
  {
    id: 'yard', name: 'Вокруг дома', description: 'На короткий выход во двор',
    image: 'walk-yard', theme: 'peach', picks: ['park', 'wind', 'berry'],
    trail: [[7, 92, 8, 71], [9, 48, 25, 55], [36, 60, 31, 74], [29, 84, 21, 77]],
  },
  {
    id: 'city', name: 'По городу', description: 'Для улиц, скверов и новых запахов',
    image: 'walk-city', theme: 'lilac', picks: ['trail', 'wind', 'treat'],
    trail: [[25, 99, 34, 83], [42, 72, 34, 64], [23, 51, 33, 39], [40, 29, 45, 36]],
  },
  {
    id: 'forest', name: 'За город', description: 'Для лесных троп и долгих прогулок',
    image: 'walk-forest', theme: 'lime', picks: ['trail', 'long', 'water'],
    trail: [[23, 99, 35, 81], [43, 66, 55, 72], [69, 81, 73, 65], [76, 55, 68, 49],
      [62, 43, 69, 35], [75, 30, 81, 23]],
  },
];

const categoryData = { harness: 'Шлейки', leash: 'Поводки', collar: 'Ошейники', bowl: 'Миски', pouch: 'Сумки' };
const colors = {
  saffron: ['Шафран', '#c99735'], clay: ['Терракота', '#a44932'], moss: ['Мох', '#758166'], blackberry: ['Ежевика', '#594356'],
  olive: ['Олива', '#586544'], blue: ['Кобальт', '#385d9a'], rose: ['Пыльная роза', '#ba827e'], sand: ['Песок', '#b6a183'], wine: ['Вишня', '#8d473f'],
};

const productData = [
  {
    id: 'trail', note: 'Мягкая подкладка и кольцо на спине.', name: 'Шлейка «Тропа»', category: 'harness', price: 3290, colors: ['saffron', 'rose'], image: 'product-trail',
    variantImages: { rose: 'trail-rose' }, galleryImage: 'trail-detail', walk: ['yard', 'city', 'forest'], fit: 'trail-fit', pair: 'wind',
    description: 'Мягкая Y-образная шлейка для прогулок по городу и за его пределами. Ремни регулируются по груди и шее, а поводок крепится на спине.',
    spec: 'Нейлоновые ремни, мягкая подкладка, пластиковые застёжки и металлическое кольцо.',
  },
  {
    id: 'wind', note: 'Плетёный шнур, 1,8 м. Поворотный карабин.', name: 'Поводок «Ветер»', category: 'leash', price: 1890, colors: ['clay'], image: 'product-wind',
    walk: ['yard', 'city', 'forest'], description: 'Плетёный поводок с удобной петлёй для руки и поворотным карабином.', spec: 'Плетёный полиэстер, металлический карабин. Длина 1,8 м.',
  },
  {
    id: 'water', name: 'Миска «Привал»', category: 'bowl', price: 990, colors: ['moss'], image: 'product-water',
    walk: ['forest'], description: 'Складная дорожная миска для воды. В сложенном виде помещается в карман рюкзака.', spec: 'Силикон и карабин. Объём 450 мл.',
  },
  {
    id: 'treat', name: 'Сумка «Хрум»', category: 'pouch', price: 1490, colors: ['blackberry'], image: 'product-treat',
    walk: ['city', 'forest'], description: 'Компактная сумка для лакомств с клипсой, чтобы награда всегда была под рукой.', spec: 'Плотный нейлон и застёжка-молния. Размер 12 × 10 см.',
  },
  {
    id: 'park', note: 'Нейлоновая лента и кольцо для адресника.', name: 'Ошейник «Парк»', category: 'collar', price: 1390, colors: ['olive', 'sand'], image: 'product-park',
    variantImages: { sand: 'product-sand' }, walk: ['yard', 'city'], description: 'Лёгкий регулируемый ошейник с застёжкой и кольцом для адресника.', spec: 'Тканая нейлоновая лента, пластиковый фастекс и металлическое кольцо.',
  },
  {
    id: 'long', note: 'Нейлоновая лента, 5 м. Карабин из металла.', name: 'Поводок «Дальний»', category: 'leash', price: 2490, colors: ['blue'], image: 'product-long',
    walk: ['forest'], description: 'Длинный плоский поводок для открытых маршрутов и занятий на улице.', spec: 'Нейлоновая лента и металлический карабин. Длина 5 м.',
  },
  {
    id: 'cloud', note: 'Мягкая подкладка и ремни из нейлона.', name: 'Шлейка «Облако»', category: 'harness', price: 2990, colors: ['rose'], image: 'product-cloud',
    walk: ['yard', 'city'], pair: 'wind', description: 'Лёгкая шлейка с мягкой подкладкой для коротких и городских прогулок.', spec: 'Нейлон, мягкая подкладка, пластиковые застёжки и металлическое кольцо.',
  },
  {
    id: 'sand', note: 'Мягкая лента из нейлона и фастекс.', name: 'Ошейник «Дюна»', category: 'collar', price: 1290, colors: ['sand'], image: 'product-sand',
    walk: ['yard'], description: 'Повседневный ошейник с мягкой тканой лентой и быстрой застёжкой.', spec: 'Тканая нейлоновая лента, пластиковый фастекс и металлическое кольцо.',
  },
  {
    id: 'berry', name: 'Сумка «Ягода»', category: 'pouch', price: 1190, colors: ['wine'], image: 'product-berry',
    walk: ['yard', 'city'], description: 'Мешочек для небольших лакомств с затяжкой для быстрого доступа.', spec: 'Плотный полиэстер со шнурком. Высота 10 см.',
  },
];

// Coordinates as percentages of the corresponding photograph, from its top left.
const photoNotes = {
  'trail-detail': [[53, 10, 'Кольцо для поводка'], [37, 53, 'Мягкая подкладка', 'above'], [75, 61, 'Боковая застёжка', 'below']],
  'trail-fit': [[46, 27, 'Кольцо для поводка'], [37, 40, 'Ремень у шеи', 'below-left'], [49, 53, 'Ремень за лапами']],
  'product-wind': [[76, 85, 'Поворотный карабин'], [26, 48, 'Плетёный шнур'], [69, 25, 'Петля для руки']],
  'product-water': [[40, 61, 'Складные стенки'], [90, 44, 'Карабин для сумки']],
  'product-treat': [[51, 16, 'Клипса для пояса'], [28, 43, 'Застёжка-молния'], [59, 72, 'Плотный нейлон']],
  'product-park': [[51, 63, 'Застёжка-фастекс', 'below'], [84, 56, 'Кольцо для адресника', 'above'], [13, 55, 'Регулятор длины', 'above']],
  'product-long': [[77, 83, 'Металлический карабин'], [26, 55, 'Нейлоновая лента'], [72, 29, 'Петля для руки']],
  'product-cloud': [[54, 9, 'Кольцо для поводка'], [33, 53, 'Мягкая подкладка', 'above'], [84, 66, 'Боковая застёжка', 'below']],
  'product-berry': [[62, 23, 'Фиксатор шнурка'], [37, 63, 'Плотная ткань']],
};
photoNotes['product-sand'] = photoNotes['product-park'];
photoNotes['trail-rose'] = photoNotes['trail-detail'];


let walks;
let categories;
let products;

function localiseShopData() {
  categories = Object.fromEntries(Object.entries(categoryData).map(([id, name]) => [id, t(name)]));
  walks = walkData.map((walk) => ({ ...walk, name: t(walk.name), description: t(walk.description) }));
  products = productData.map((product) => ({
    ...product,
    name: t(product.name),
    description: t(product.description),
    spec: t(product.spec),
    note: product.note && t(product.note)
  }));
}

localiseShopData();
