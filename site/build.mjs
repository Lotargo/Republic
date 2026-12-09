import { readFileSync, writeFileSync, mkdirSync, copyFileSync, readdirSync, existsSync } from 'node:fs';
import { marked } from 'marked';

process.chdir(import.meta.dirname);
const out = '../_site/';
const outFonts = out + 'fonts/';
const outImages = out + 'images/';
const docs = '../docs/iiko/';
const read = file => readFileSync(file, 'utf8');
const write = (file, data) => writeFileSync(out + file, data);
mkdirSync(outFonts, { recursive: true });

if (existsSync('images')) {
  mkdirSync(outImages, { recursive: true });
  for (const img of readdirSync('images')) {
    if (/\.(png|webp|jpe?g|svg)$/i.test(img)) copyFileSync('images/' + img, outImages + img);
  }
}

for (const file of ['style.css', 'app.js', '../demo.html', docs + 'api-catalog.json', docs + 'floor-resource-map.csv']) {
  copyFileSync(file, out + file.split('/').pop());
}

for (const fontFile of readdirSync('fonts')) {
  if (fontFile.endsWith('.woff2')) copyFileSync('fonts/' + fontFile, outFonts + fontFile);
}

const interDir = 'node_modules/@fontsource-variable/inter/';
for (const file of [
  'inter-cyrillic-wght-normal.woff2',
  'inter-cyrillic-wght-italic.woff2',
  'inter-cyrillic-ext-wght-normal.woff2',
  'inter-latin-wght-normal.woff2'
]) {
  copyFileSync(interDir + 'files/' + file, outFonts + file);
}
copyFileSync(interDir + 'LICENSE', out + 'inter-license.txt');

const monoDir = 'node_modules/@fontsource-variable/jetbrains-mono/';
for (const file of [
  'jetbrains-mono-latin-wght-normal.woff2',
  'jetbrains-mono-cyrillic-wght-normal.woff2'
]) {
  copyFileSync(monoDir + 'files/' + file, outFonts + file);
}
copyFileSync(monoDir + 'LICENSE', out + 'mono-license.txt');

const template = read('../index.html');
const catalog = JSON.parse(read(docs + 'api-catalog.json'));
const files = {
  STAFF_ATTENDANCE: 'staff',
  DEPOSIT_CARDS: 'cards',
  ACCOUNTING_INTEGRATIONS: 'integrations',
  CAPABILITIES: 'features',
  SPECIFICATION: 'spec',
  AUTOMATION_MATRIX: 'automation',
  FLOOR_ZONES: 'halls',
  KITCHEN_ONLINE: 'kitchen',
  TELEGRAM_ASSISTANT: 'assistant',
  SOURCES: 'sources',
  API_MAP: 'reference'
};

const overviewMd = read('overview.md');
const pages = {
  index: overviewMd,
  overview: overviewMd,
  roadmap: read('../ROADMAP.md')
};
for (const [file, slug] of Object.entries(files)) {
  pages[slug] = read(docs + file + '.md');
}

const domains = {
  platform: 'Организации и кассы',
  menu: 'Меню и цены',
  orders: 'Заказы и брони',
  staff: 'Сотрудники и смены',
  loyalty: 'Карты и депозиты',
  inventory: 'Склад и документы',
  purchasing: 'Закупки',
  finance: 'Финансы и отчёты',
  events: 'События'
};
const policy = {
  read: 'Чтение',
  service: 'Служебный запрос',
  controlled_write: 'Запись с подтверждением',
  restricted_write: 'Ограниченная запись'
};
const esc = s => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const fmtPath = p => esc(p).replaceAll('/', '/<wbr>');
const search = [];

for (const [domain, title] of Object.entries(domains)) {
  const methods = catalog.entries.filter(e => e.domain === domain);
  const rows = methods.map(e => {
    search.push([e.path, title + ' · ' + e.description, `api-${domain}.html#${e.id}`]);
    return `<tr id="${e.id}"><td class="nowrap"><span class="http-badge">${e.httpMethod}</span></td><td><code class="path-code">${fmtPath(e.path)}</code></td><td>${esc(e.description)}<br><small>${policy[e.policy]}</small></td></tr>
<tr class="notes"><td colspan="3">${esc(e.notes).replaceAll('—', '-')} · <a href="${esc(e.source)}">Официальное руководство iiko</a></td></tr>`;
  }).join('\n');
  pages['api-' + domain] = `# ${title}

Инженерный справочник домена iikoCloud API · \`${catalog.baseUrl}\`

## Документированные методы

Перед переводом интеграции в рабочий контур список методов проверяется на тестовой организации заведения. [Порядок контрактной проверки](reference.html#s15)

<table class="methods"><thead><tr><th>Метод</th><th>HTTP-путь</th><th>Назначение и политика доступа</th></tr></thead><tbody>
${rows}
</tbody></table>

## Правила вызова

В iikoCloud API операции чтения и изменения данных используют метод \`POST\`. Операции записи выполняются только с контролем идемпотентности и проверкой статуса асинхронной команды на кассе.

[Открыть полный справочник API](reference.html) · [Скачать JSON-каталог всех 125 методов](api-catalog.json)`;
}

if (search.length !== catalog.entries.length) throw Error('Добавьте новый раздел API в меню');

const examples = {
  'auth.token': 'Получение временного JWT-токена доступа',
  'organization.list': 'Список доступных организаций',
  'organization.settings': 'Чтение настроек организации',
  'terminal.group.list': 'Список кассовых (терминальных) групп',
  'terminal.group.alive': 'Проверка доступности касс перед отправкой заказа'
};

pages.api = `# Карта API iiko

Инженерный навигатор по программным интерфейсам для РЦ «Империя» и НК «Republic»

<div class="callout-lead">
  <strong>Для технических специалистов:</strong> здесь собрана карта программных интерфейсов платформы iiko. Бизнес-описание проекта и очередности работ находится в разделах <a href="index.html">Предложение</a> и <a href="roadmap.html">Дорожная карта</a>.
</div>

## Контуры интеграции с iiko

| Программный интерфейс | Инженерное назначение в проекте |
|---|---|
| [iikoCloud API](api-platform.html) | Основной HTTP/JSON контур: внешнее меню, заказы, стоп-листы, резервы столов, явки и OLAP-отчёты |
| [iikoFront SDK v9](reference.html#s12) | Локальное .NET-расширение кассы: управление живыми таймерами бильярда и караоке, чтение состояния зала |
| [iikoServer API](reference.html#s13) | Локальный REST-контур сервера бэк-офиса (проверка чтения штатных расписаний смен и учётных документов) |
| [Контур iikoCard](api-loyalty.html) | Программы лояльности, профили гостей, транзакции и связка с клубными депозитными счетами |

## Базовые методы подключения iikoCloud

Всего в каталоге проекта систематизировано **${catalog.entries.length} методов** по 9 функциональным доменам (см. меню слева). Базовые точки входа для первичной диагностики стенда:

| Метод | HTTP-путь | Назначение |
|---|---|---|
${catalog.entries.filter(e => examples[e.id]).map(e => `| <span class="http-badge">${e.httpMethod}</span> | [<code class="path-code">${fmtPath(e.path)}</code>](api-platform.html#${e.id}) | ${examples[e.id]} |`).join('\n')}

## Верификация на стенде заведения

На стартовом аудите мы выгружаем актуальную схему \`OpenAPI\` вашей установки iiko и автоматически сверяем доступность каждого метода по тарифу и правам ключа.

[Полный справочник API и ограничений](reference.html) · [Архитектурная спецификация](spec.html) · [Скачать JSON-каталог методов](api-catalog.json)`;

const primary = {
  index: 'Предложение',
  roadmap: 'Дорожная карта',
  kitchen: 'Сайт заказов',
  spec: 'Инженерия',
  api: 'Карта API',
  demo: 'Пилоты'
};

const businessTabs = {
  index: 'Обзор',
  features: 'Резерв iiko',
  integrations: 'Бухгалтерия и 1С',
  cards: 'Депозитные карты',
  staff: 'Персонал и табель',
  halls: 'Бронирование и этажи',
  assistant: 'ИИ-ассистент в Telegram'
};

const roadmapTabs = {
  roadmap: 'Этапы внедрения',
  index: 'К предложению',
  integrations: 'Настройка iiko и 1С',
  staff: 'Табели и выплаты',
  halls: 'Бронирование залов',
  assistant: 'ИИ-ассистент в Telegram',
  kitchen: 'Отдельно: сайт заказов'
};

const kitchenTabs = {
  kitchen: 'Платформа заказов и SaaS',
  index: 'Основное предложение по iiko',
  roadmap: 'Место в дорожной карте',
  'api-menu': 'API меню и стоп-листов',
  'api-orders': 'API заказов и доставки'
};

const techTabs = {
  spec: 'Архитектура',
  automation: 'Матрица iiko и кода',
  api: 'Обзор API',
  reference: 'Полный справочник (125)',
  sources: 'Источники и аудит'
};

const businessMenu = {
  'Основное предложение': {
    index: 'Обзор и приоритеты',
    roadmap: 'Дорожная карта работ'
  },
  'Настройка ядра iiko': {
    features: 'Скрытый резерв вашей iiko',
    integrations: 'Бухгалтерия, 1С и маркировка',
    cards: 'Пластиковые депозитные карты'
  },
  'Табели, бронь и контроль': {
    staff: 'Персонал и электронный табель',
    halls: 'Система бронирования этажей',
    assistant: 'ИИ-ассистент в Telegram',
    'pilots/floor-map/': 'Открыть пилот карты залов ↗'
  },
  'Отдельный продукт': {
    kitchen: 'Свой сайт заказов и SaaS'
  }
};

const kitchenMenu = {
  'Отдельное направление': {
    kitchen: 'Концепция сайта и замена Fudstor',
    'kitchen#s2': 'Рост в агрегатор и SaaS',
    'kitchen#s3': 'Работа витрины с кухней iiko',
    'kitchen#s4': 'Мультиресторанная архитектура'
  },
  'Основной проект iiko': {
    index: '← К настройке iiko и табелям',
    roadmap: 'Дорожная карта внедрения',
    integrations: 'Связка с бухгалтерией и 1С'
  },
  'Техническая база': {
    'api-menu': 'API меню и стоп-листов',
    'api-orders': 'API заказов доставки'
  }
};

const engMenu = {
  'Инженерный контур': {
    spec: 'Архитектурная спецификация',
    automation: 'Матрица: штатно / код',
    sources: 'Источники и чек-лист аудита'
  },
  'Справочники и данные': {
    api: 'Карта API iiko',
    reference: 'Полный справочник методов',
    'api-catalog.json': 'JSON-каталог (125 методов)',
    'floor-resource-map.csv': 'Таблица 45 объектов схемы (CSV)'
  },
  'Для бизнеса': {
    index: '← К бизнес-предложению',
    roadmap: 'Дорожная карта',
    kitchen: 'Отдельный проект: сайт заказов'
  }
};

const apiMenu = {
  'Карта API': {
    api: 'Обзор интерфейсов',
    reference: 'Полный справочник (125)',
    spec: 'Архитектурная спецификация',
    automation: 'Матрица реализации'
  },
  'Домены iikoCloud API': Object.fromEntries(Object.entries(domains).map(([id, name]) => ['api-' + id, name])),
  'Специальные контуры': {
    'api-loyalty': 'iikoCard и счета гостей',
    'api-catalog.json': 'Скачать JSON-каталог'
  }
};

const toHref = id => {
  if (id.startsWith('#') || id.endsWith('/') || /\.(html|json|csv|pdf)(#.*)?$/.test(id)) return id;
  return id.replace(/^[^#]+/, '$&.html');
};
const link = (id, name, active) => `<a href="${toHref(id)}"${id === active ? ' aria-current="page"' : ''}>${name}</a>`;
const links = (items, active) => Object.entries(items).map(([id, label]) => link(id, label, active)).join('');
const plain = html => html.replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const repo = 'https://github.com/Lotargo/Republic/blob/main/';

const engSlugs = new Set(['spec', 'automation', 'sources']);

for (const [slug, source] of Object.entries(pages)) {
  const isApi = slug.startsWith('api') || slug === 'reference';
  const isEng = engSlugs.has(slug);
  const isTech = isApi || isEng;
  const isKitchen = slug === 'kitchen';
  const isRoadmap = slug === 'roadmap';

  const activePrimary = isApi ? 'api' : isEng ? 'spec' : isKitchen ? 'kitchen' : isRoadmap ? 'roadmap' : 'index';
  const menu = isApi ? apiMenu : isEng ? engMenu : isKitchen ? kitchenMenu : businessMenu;
  const tabsMap = isTech ? techTabs : isKitchen ? kitchenTabs : isRoadmap ? roadmapTabs : businessTabs;
  const currentSidebarSlug = slug === 'overview' ? 'index' : slug;
  const activeTab = isTech
    ? (slug.startsWith('api-') ? 'api' : slug)
    : (slug === 'overview' ? 'index' : slug);

  const headings = [];
  const md = source
    .replace(/^#{2,5} \d+(\.\d+)*\.? /gm, s => s.split(' ')[0] + ' ')
    .replace(/```mermaid[^]*?```/g, '');

  const article = marked.parse(md)
    .replace(/href="\.\.\/\.\.\/ROADMAP\.md"/g, 'href="roadmap.html"')
    .replace(/href="\.\.\/\.\.\/site\/overview\.md"/g, 'href="index.html"')
    .replace(/href="([A-Z_]+)\.md(#[^"]+)?"/g, (_, name) => `href="${files[name]}.html"`)
    .replaceAll('href="../../pilots/floor-map/"', 'href="pilots/floor-map/"')
    .replaceAll('href="../../', `href="${repo}`)
    .replace(/<th>Допуск\/этап<\/th>/g, '<th class="nowrap">Допуск</th>')
    .replace(/<td>([RSWX]\s*\/\s*\d+)<\/td>/g, '<td class="nowrap"><span class="http-badge">$1</span></td>')
    .replace(/<td>(<a [^>]+>гайд<\/a>)<\/td>/g, '<td class="nowrap">$1</td>')
    .replace(/<td><code>(\/[^<]+)<\/code><\/td>/g, (_, p) => `<td><code class="path-code">${p.replaceAll('/', '/<wbr>')}</code></td>`)
    .replace(/<h2>(.*?)<\/h2>/g, (_, label) => {
      headings.push(plain(label));
      const id = `s${headings.length}`;
      return `<h2 id="${id}">${label}<a class="h-anchor" href="#${id}" aria-label="Ссылка на раздел">#</a></h2>`;
    })
    .replace(/<table\b[^]*?<\/table>/g, t => `<div class="table">${t}</div>`);

  const title = plain(article.match(/<h1>(.*?)<\/h1>/)[1]);
  if (slug !== 'overview') {
    article.split(/<h2 [^>]+>/).forEach((part, i) => {
      search.push([i ? headings[i - 1] : title, plain(part).slice(0, 2000), slug + '.html' + (i ? '#s' + i : '')]);
    });
  }

  const slots = {
    title: esc(title),
    slug,
    article,
    primary: links(primary, activePrimary),
    tabs: links(tabsMap, activeTab),
    sections: Object.entries(menu).map(([heading, items]) => `<h3>${heading}</h3>${links(items, currentSidebarSlug)}`).join(''),
    toc: headings.map((label, i) => link('#s' + (i + 1), esc(label), '#s1')).join('')
  };
  write(slug + '.html', template.replace(/{{(\w+)}}/g, (_, key) => slots[key]));
}

write('search.json', JSON.stringify(search));
console.log(Object.keys(pages).length, 'pages,', catalog.entries.length, 'API paths');
