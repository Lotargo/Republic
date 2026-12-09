# Republic & Империя

Рабочий репозиторий пилотных проектов и технической документации по автоматизации двух площадок:
- **1 этаж:** Развлекательный центр «Империя»
- **2 этаж:** Ночной клуб «Republic»

## Структура репозитория

```text
Republic/
├── index.html              # Шаблон страниц документации
├── demo.html               # Меню пилотных проектов
├── site/                   # Сборка статического сайта, поиска и PDF
├── README.md               # Описание репозитория и структуры
├── ROADMAP.md              # Дорожная карта, список целей, этапы и схемы реализации
├── docs/
│   └── iiko/               # Исследование, спецификация, API и сценарии внедрения iiko
└── pilots/
    └── floor-map/          # Пилот №1: интерактивная схема залов (Next.js + TypeScript)
```

Для каждого следующего пилота (учёт сотрудников, сайт заказов и т.д.) создаётся отдельная директория внутри `pilots/`.

## Документация
- План целей, приоритеты и диаграммы реализации вынесены в отдельный файл: [ROADMAP.md](./ROADMAP.md).
- [Документация iiko](./docs/iiko/README.md): возможности, техническая спецификация, карта API, границы штатной автоматизации, 1С/СБИС/ЕГАИС, учёт сотрудников, дневной сайт кухни, депозитные карты и интеграция схемы двух этажей и клубных зон.

## Локальный запуск Пилота №1 (Next.js)

```bash
cd pilots/floor-map
npm install
npm run dev
```

После запуска откройте `http://localhost:3000`.

Сборка статики (для GitHub Pages, `output: 'export'`):

```bash
cd pilots/floor-map
npm run build
```

## Сайт Republic

[Предложение](https://lotargo.github.io/Republic/) · [Дорожная карта](https://lotargo.github.io/Republic/roadmap.html) · [Инженерия](https://lotargo.github.io/Republic/spec.html) · [Карта API](https://lotargo.github.io/Republic/api.html) · [Пилоты](https://lotargo.github.io/Republic/demo.html)

При обновлении `main` GitHub Actions собирает портал предложения, инженерную документацию и интерактивные пилоты в один каталог `_site` и публикует его на GitHub Pages. Главная страница предложения собирается из `site/overview.md`, дорожная карта из `ROADMAP.md`, тематические и инженерные разделы из `docs/iiko`, справочник API из `api-catalog.json`. Чтобы добавить новый пилот, добавьте карточку в `demo.html` и шаг сборки в workflow.

Для локальной проверки нужны Node.js 22 и Chrome или Chromium. При необходимости задайте путь к браузеру через `CHROME_PATH`. Запустите из корня репозитория в Bash:

```sh
npm ci --prefix site
npm run build --prefix site
npm run pdf --prefix site
npm ci --prefix pilots/floor-map
BASE_PATH=/pilots/floor-map npm run build --prefix pilots/floor-map
mkdir -p _site/pilots/floor-map
cp -R pilots/floor-map/out/. _site/pilots/floor-map/
python3 -m http.server 8080 --directory _site
```

Откройте [локальную главную](http://localhost:8080/). На GitHub Pages путь к демо включает префикс `/Republic`.
