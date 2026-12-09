# Источники, доказательность и проверка совместимости

**Дата исследования:** 2026-12-09. Документы предназначены для проектирования, не для замены официального контракта API, лицензионного соглашения, бухгалтерской/правовой консультации или инструкции к конкретной сборке.

## 1. Уровни подтверждения

- **Официальный актуальный ресурс:** продуктовая документация, руководство текущего Cloud API, SDK V9 и сайт поставщика.
- **Официальный архив:** свидетельство существования прежней функции, версии интерфейса/загрузчика. На 9.x нужна повторная проверка.
- **Источник конкретного провайдера:** Saby, Контур, 1С и т.д. Подтверждает их опубликованный маршрут, не доступность в Republic.
- **Проектное решение:** модель/интерфейс/архитектурный выбор в этой папке; его ещё предстоит реализовать и принять.
- **Не проверено:** состав лицензий и реальные UUID, права, версия рабочих компонентов, установленная 1С/Saby/УТМ, фактическая поддержка каждого endpoint; отсутствуют ключи и разрешённая тестовая касса для живых вызовов.

JSON OpenAPI по адресу `https://api-ru.iiko.services/api-docs/docs` прямо не удалось получить через доступный инструмент исследования. В [api-catalog.json](api-catalog.json) 123 метода помечены `guide: documented`, 2 с сокращёнными путями — `guide: documented_short_path`; для всех `rawOpenApi/republicInstallation: not_checked`. Контракты перед разработкой обязательно проверить по оригинальной спецификации. Один HTTP 401/403 не доказывает, что endpoint существует. Серверный API и старая база знаний местами требуют JS и/или доступа к разделу конкретной установки; такие пути не добавлены в карту как достоверно проверенные.

## 2. Продукт и пользовательские функции

| Источник | Использовано для |
|---|---|
| [iiko — сайт](https://iiko.ru/) | Общая линейка решений |
| [Тарифы и состав возможностей](https://iiko.ru/pricing/) | Зал, персонал, повременные услуги, кухня, доставка, ERP-модули; фактические цены/лицензию подтвердить |
| [База знаний iiko (в т.ч. архив)](https://ru.iiko.help/home/ru-ru/) | Разделы Office, Front, Chain, Delivery, Card, управление Cloud |
| [Новая база знаний](https://howto.iiko.help/home/ru-ru/) | Современные модули и операционные инструкции |
| [Кассовое приложение](https://howto.iiko.help/article/iikofront/getting-started) | POS, кухня, склад, оплата, интеграции |
| [Магазин дополнительных решений](https://store.iiko.ru/) / [коннекторов](https://store.iiko.ru/connectors) | Подбор готовых альтернатив разработке |
| [Что нового в iiko от 26.11.2026](https://iiko.ru/news/chto-novogo-v-iiko/) | Ассистент Айка, актуальный ЭДО, маркировка |
| [Начало и окончание работы в Front 9.x](https://ru.iiko.help/article/iikofront-9-x/topic-4) | Личная смена, должности, завершение работы; раздел архивной базы |
| [Расписание iikoWeb](https://howto.iiko.help/article/project-iikoweb/schedule) | План, фактические явки, оплата и график |
| [Расписание в прежней базе](https://ru.iiko.help/article/iikoweb/schedule) | План/факт и оповещения |
| [Расчёт сотрудников на окладе](https://ru.iiko.help/article/how-to-iiko/raschet-sotrudnikov-na-oklade/a/h2_0) | Управленческая оплата в iiko; настройки проверять |
| [Встроенный сайт доставки](https://store.iiko.ru/delivery-site) | Функции, оформление, домен, способы оплаты и продуктовая карточка |
| [Как развернуть сайт](https://iiko.ru/news/kak-razvernut-sajt-dostavki-iz-iiko/) | Штатный запуск |
| [iikoOffice 8.1 — тарификация услуг](https://ru.iiko.help/resources/Storage/archive/PDF/RU_iikoOffice_8.1.pdf#page=350) | Архив: караоке/бильярд, повременные тарифы |
| [iikoCard: описание](https://ru.iiko.help/article/iikocard/topic-1) и [гости](https://ru.iiko.help/article/iikocard/topic-19) | Гостевые депозитные/лимитные схемы, синхронизация гостей |
| [iikoCard5 v37](https://rapid.iiko.ru/userguide/iikoCard5/ru-RU/UG_iikoCard_37.pdf), [iikoOffice 7.7, депозиты](https://ru.iiko.help/resources/Storage/archive/PDF/RU_iikoOffice_7.7.pdf#page=1080) | Исторические маршруты пополнения и оплаты, разные контуры; проверить текущую установку |
| [iikoFront 7.9, устройства ввода](https://ru.iiko.help/resources/Storage/archive/PDF/RU_iikoFront_7.9.pdf#page=289), [работа кассира](https://howto.iiko.help/article/iikofront/topic-27) | Штатная работа с устройствами и депозитной оплатой; не доказательство совместимости конкретных пластиковых карт |
| [Get ID](https://store.iiko.ru/gethr) / [Restoplace](https://store.iiko.ru/restoplace) | Примеры готовых решений для персонала/бронирования; дополнительно оценить только при необходимости |

## 3. Cloud API (официальный)

Общий каталог: [портал разработчика](https://api.iiko.help/), [введение](https://api.iiko.help/docs/), [все руководства](https://api.iiko.help/docs/guides/), [быстрый старт](https://api.iiko.help/quickstart), [справочник](https://api-ru.iiko.services/docs), [OpenAPI JSON (адрес из руководства iiko, snapshot не получен)](https://api-ru.iiko.services/api-docs/docs).

[API_MAP.md](API_MAP.md) и [api-catalog.json](api-catalog.json) содержат индивидуальную ссылку на официальный гайд рядом с каждым документированным путём. Ключевые разделы:

- [Авторизация](https://api.iiko.help/docs/concepts/authorization/), [организации и терминалы](https://api.iiko.help/docs/guides/organizations-and-terminals/), [лицензии](https://api.iiko.help/docs/guides/api-licenses/), [сети](https://api.iiko.help/docs/guides/restaurant-chains/) — подключение/идентификаторы.
- [Сотрудники и смены](https://api.iiko.help/docs/guides/employees/), [жизненный цикл сотрудника](https://api.iiko.help/docs/guides/employee-lifecycle/) — ограничения расписаний и отчётов, жизненный цикл явки.
- [Внешнее меню](https://api.iiko.help/docs/guides/external-menu/), [модификаторы](https://api.iiko.help/docs/guides/modifiers/), [комбо](https://api.iiko.help/docs/guides/combo/), [стоп-листы](https://api.iiko.help/docs/guides/stop-lists/), [техкарты](https://api.iiko.help/docs/guides/assembly-charts/) — витрина/склад.
- [Заказ на стол](https://api.iiko.help/docs/guides/create-table-order/), [QR-меню](https://api.iiko.help/docs/guides/qr-table-orders/), [бронирование](https://api.iiko.help/docs/guides/table-reservations/) — секции/столы/резерв/заказ.
- [Доставка](https://api.iiko.help/docs/guides/create-delivery-order/), [интеграция сайта](https://api.iiko.help/docs/guides/website-integration/), [зоны и графики](https://api.iiko.help/docs/guides/restaurant-schedule-and-zones/), [заказы](https://api.iiko.help/docs/guides/get-orders/), [доставка/курьеры](https://api.iiko.help/docs/guides/delivery-management/), [внешняя оплата](https://api.iiko.help/docs/guides/payment-types/) — дневной канал.
- [Лояльность](https://api.iiko.help/docs/guides/loyalty/) — работа с гостями, кошельком и скидками.
- [Склад](https://api.iiko.help/docs/guides/inventory/), [контрагенты](https://api.iiko.help/docs/guides/counteragents/), [закупки](https://api.iiko.help/docs/guides/purchasing/), [финансы](https://api.iiko.help/docs/guides/finance/), [аналитика](https://api.iiko.help/docs/guides/analytics-and-reports/), [OLAP](https://api.iiko.help/docs/guides/olap-reports/), [ERP/CRM](https://api.iiko.help/docs/guides/erp-crm-integration/) — данные учёта.
- [Асинхронное создание заказа](https://api.iiko.help/docs/concepts/order-creation/), [вебхуки](https://api.iiko.help/docs/guides/webhooks/), [ограничения webhook](https://api.iiko.help/docs/concepts/webhook-limits/), [лимиты](https://api.iiko.help/docs/concepts/rate-limits/), [диагностика связи](https://api.iiko.help/docs/concepts/cloud-api-diagnostics/).
- [ИИ-агент: правила проверки методов](https://api.iiko.help/docs/guides/ai-agent-and-api-methods/) — правильный источник OpenAPI и защита от выдуманных путей.

## 4. Front SDK и старые контуры

- [iikoFront API docs](https://iiko.github.io/front.api.doc/) — список поддерживаемых версий, V9 на дату исследования.
- [Введение](https://iiko.github.io/front.api.doc/intro.html), [лицензирование](https://iiko.github.io/front.api.doc/licensing.html), [история изменений](https://iiko.github.io/front.api.doc/changelog.html).
- [V9 reference: IOperationService](https://iiko.github.io/front.api.sdk/v9/html/Methods_T_Resto_Front_Api_IOperationService.htm) — текущие имена операций, требуются сигнатуры установленного SDK.
- [Повременные услуги, V6 (концепция)](https://iiko.github.io/front.api.doc/v6/ru/TimeRatedServices.html), [резервы, V6 (концепция)](https://iiko.github.io/front.api.doc/v6/ru/Reserves.html). Сигнатуры и lifecycle старых версий не переносить без проверки.
- Для iikoServer и исторических API — официальный раздел интеграций на [старой базе знаний](https://ru.iiko.help/home/ru-ru/), получить контракт под фактический сервер. Обзор [стороннего интегратора (2021)](https://blog.fudov.ru/podklyucheniye-integratsiy-iiko-api) использован только для исторического разделения интерфейсов; не источник действующей спецификации/прав/цен. Для персонала отдельно найдены кандидаты старых REST-путей в сторонней библиотеке [iiko-go / staff](https://pkg.go.dev/github.com/Nap20192/iiko-go/iikoserver/staff); не включены в Cloud-каталог, требуют официальной документации и проверки версии/доступа.

## 5. Бухгалтерские и государственные контуры

| Источник | Примечание |
|---|---|
| [iikoOffice 6.1, выгрузка в 1С](https://ru.iiko.help/resources/Storage/archive/PDF/RU_iikoOffice_6.1.pdf#page=742), [iikoChain 8.0](https://ru.iiko.help/resources/Storage/archive/PDF/RU_iiko%D0%A1hain_8.0.pdf#page=835) | Архив: CSV, загрузчик, маппинг, документы, табель. Не применять устаревшие налоговые настройки |
| [1С, расчёт зарплаты и кадры (ред. 3)](https://v8.1c.ru/metod/books/195162.htm) | Регламентированный расчёт отдельно от учёта iiko; проверить формат импорта |
| [SwapCat](https://store.iiko.ru/swapcat), [SwapDog](https://store.iiko.ru/swapdog) | Партнёрские коннекторы |
| [Saby ↔ iiko](https://saby.ru/help/integration/iiko/) | Направления обмена, алкогольные поступления исключены |
| [Saby: подключение](https://saby.ru/help/integration/iiko/iiko_connect), [требования](https://saby.ru/help/integration/iiko/iiko_tech), [поступления](https://saby.ru/help/integration/iiko/iiko_unload), [порционные продажи](https://saby.ru/help/integration/iiko_portions) | Документация конкретного коннектора |
| [iiko: подключение к ЕГАИС](https://ru.iiko.help/article/how-to-iiko/connection-setup), [возврат крепкого алкоголя](https://ru.iiko.help/article/how-to-iiko/return-strong-alcohol) | Выбранный УТМ и операции алкоголя; актуальность по виду товара и версии проверять |
| [Контур.Маркет: интеграция iiko](https://kontur.ru/market/features/iiko-integration), [настройка](https://support.kontur.ru/market/53694-nastrojka_integracii_iiko_diler) | Альтернативный оператор/коннектор |
| [Встроенный ЭДО](https://iiko.ru/training/vstroennyj-edo-v-iiko/), [маркировка](https://iiko.ru/news/avtomaticheskij-vyvod-marok-iz-oborota-v-chestnom-znake/), [прайс партнёров](https://iiko.ru/assets/data/prices/iiko-pricelist-integration-solutions.pdf) | ЭДО, Честный ЗНАК, сторонние приложения в т.ч. Меркурий; доступность и действующий договор уточнить |

## 6. Регуляторные материалы (проверка ограничений, не юридическое заключение)

- [171-ФЗ, ст. 16 (КонсультантПлюс)](https://www.consultant.ru/document/cons_doc_LAW_8368/d3618b9062472ca3182811e431fa7d71b532e447/) — ограничение дистанционной продажи алкоголя; исключение алкоголя из MVP сайта.
- [ФНС: ККТ в общепите](https://www.nalog.gov.ru/rn93/news/activities_fts/16621462/) и [рекомендации по чекам, доставка](https://www.nalog.gov.ru/html/sites/www.rn25.nalog.ru/%D0%A0%D0%B5%D0%BA%D0%BE%D0%BC%D0%B5%D0%BD%D0%B4%D0%B0%D1%86%D0%B8%D0%B8%20%D0%BF%D0%BE%20%D0%9A%D0%9A%D0%A2.pdf#page=18) — необходимость согласования сценария фискализации с бухгалтером.
- [Письмо Минцифры от 12.05.2025 о новой редакции 152-ФЗ](https://base.garant.ru/412474630/) — требования к локализации при сборе ПД; проверка применимости, оснований и обработки до запуска.

- [iiko: 54-ФЗ, сертификаты и депозиты](https://ru.iiko.help/articles/?_escaped_fragment_=how-to-iiko%2Ffz-54-iikocard%2Fa%2Fh2__548658893), [ФНС: чек и аванс в общепите](https://www.nalog.gov.ru/html/sites/www.rn13.nalog.ru/doc/obchjl2.pdf#page=1) — порядок учёта согласует бухгалтер, не копировать исторические признаки чека.

## 7. Контекст из репозитория

- [README проекта](../../README.md) — две площадки и текущий пилот.
- [ROADMAP](../../ROADMAP.md) — целевая iiko 9.x, планы по складу/персоналу/сайту/Telegram/MAX/бухгалтеру.
- [floorData.ts](../../pilots/floor-map/src/data/floorData.ts) — источник 45 id ресурсов, зон и мест. [floor-resource-map.csv](floor-resource-map.csv) сгенерирован из этих записей; внешние UUID не известны.
- [FloorMapApp.tsx](../../pilots/floor-map/src/components/FloorMapApp.tsx), [bookingStatus.ts](../../pilots/floor-map/src/lib/bookingStatus.ts) — демо localStorage, один резерв и минутный таймер.
- [Workflow Pages](../../.github/workflows/deploy-pages.yml) — публикует только собранный пилот карты и index.html, не этот раздел.

## 8. Журнал нерешённых вопросов

| Вопрос | Кто может подтвердить | Как закрыть |
|---|---|---|
| Реальный билд iiko 9.x? | Администратор iiko / дилер | Скриншоты «О программе» Front/Office/Server, журнал версии и лицензионный состав |
| Cloud API доступен? | Администратор | Отдельная интеграция/ключ на тестовой организации; скачать OpenAPI, проверить методы, ограничения и права |
| Сколько касс/юрлиц/групп/складов? | Управляющий и бухгалтер | Обследование справочников и заполнение mapping |
| План и явки | Менеджер | Тест регистрации/выхода, ночных смен, роли и формата экспорта |
| Как ведутся выплаты? | Бухгалтер | Утверждённые правила и система расчёта, контрольный табель |
| Где караоке и какой тип услуги? | Администратор площадки | Сверка макета, тариф/правила входа, схема переходов |
| Почему имеющиеся депозитные карты не работают? | Администратор iiko, кассир и бухгалтер | Установить носитель, считыватель, модуль, симптом, программу, наличие ранее оплаченных остатков; безопасное обследование и тест, см. [DEPOSIT_CARDS.md](DEPOSIT_CARDS.md) |
| Какой сайт/платёж/доставка? | Владелец, кассовый специалист | Проверка нативного сайта и тестовых заказов, меню и договора |
| 1С/СБИС/ЕГАИС/маркировка | Бухгалтер/ответственный | Фактическая текущая схема, лицензия и тестовые документы |
| Нужно ли собственное приложение/агент? | Владелец/разработчик | Замерить незакрытые процессы после штатного пилота |

Обновлять этот раздел по результатам обследования. Секреты и персональные данные не записывать в документацию.
