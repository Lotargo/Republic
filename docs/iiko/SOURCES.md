# Источники документации и чек-лист стендового аудита

Инженерный реестр официальных руководств iiko, коннекторов 1С/СБИС, регуляторных разъяснений и контрольных вопросов для первичного обследования

<div class="callout-lead">
  <strong>Назначение раздела:</strong> здесь собраны первоисточники официальной документации производителей и государственных систем, на которых базируется инженерная часть проекта, а также чек-лист параметров, которые мы снимаем в первый день аудита на площадке (Фаза 0 <a href="roadmap.html">Дорожной карты</a>).
</div>

## 1. Статус каталога методов API

В нашем проекте собран структурированный реестр из **125 методов iikoCloud API** ([интерактивная карта API](api.html), [полный справочник](reference.html) и [JSON-каталог методов](api-catalog.json)). Каждый путь сверен с официальными руководствами портала разработчиков iiko. На этапе подключения к тестовой организации заведения (Фаза 0) мы выгружаем живую схему `OpenAPI` вашей конкретной инсталляции и прогоняем автоматическую контрактную сверку всех используемых методов.

## 2. Платформа iiko и штатные модули

| Официальный источник | Какие участки проекта покрывает |
|---|---|
| [Платформа iiko](https://iiko.ru/) и [сравнение тарифов и модулей](https://iiko.ru/pricing/) | Состав линейки, повременные услуги, персонал, депозитно-клубная система, ЭДО и склад |
| [Актуальная база знаний iiko](https://howto.iiko.help/home/ru-ru/) и [архивная база iikoHelp](https://ru.iiko.help/home/ru-ru/) | Руководства по `iikoWeb`, `iikoFront`, `iikoOffice`, `iikoCard` и `iikoDelivery` |
| [Начало и окончание личной смены в iikoFront 9.x](https://ru.iiko.help/article/iikofront-9-x/topic-4) | Персональные отметки прихода/ухода и выбор роли на терминале |
| [Расписание и учёт явок в iikoWeb](https://howto.iiko.help/article/project-iikoweb/schedule) | Планирование графиков, сверка план/факт и расчёт почасовых ставок / [окладов](https://ru.iiko.help/article/how-to-iiko/raschet-sotrudnikov-na-oklade/a/h2_0) |
| [Тарификация повременных услуг (iikoOffice)](https://ru.iiko.help/resources/Storage/archive/PDF/RU_iikoOffice_8.1.pdf#page=350) | Автоматический расчёт стоимости времени для бильярда, VIP-комнат и караоке |
| [Архитектура iikoCard](https://ru.iiko.help/article/iikocard/topic-1), [счета гостей](https://ru.iiko.help/article/iikocard/topic-19) и [руководство по депозитным программам](https://rapid.iiko.ru/userguide/iikoCard5/ru-RU/UG_iikoCard_37.pdf) | Механика пополнения пластиковых депозитных карт на кассе, проверка баланса и оплата со счёта |
| [Магазин готовых коннекторов и приложений iiko](https://store.iiko.ru/connectors) | Штатные модули обмена, мобильная инвентаризация `iikoInventory` и интеграционные расширения |
| [Обновления экосистемы iiko (осень 2026)](https://iiko.ru/news/chto-novogo-v-iiko/) | Встроенный ЭДО, мобильная работа с акцизными марками ЕГАИС и кодами маркировки при приёмке |

## 3. Документация разработчика: Cloud API и Front SDK

- **Базовые ресурсы:** [портал разработчика iiko](https://api.iiko.help/), [общий каталог гайдов](https://api.iiko.help/docs/guides/), [быстрый старт и авторизация](https://api.iiko.help/docs/concepts/authorization/), [справочник Cloud API](https://api-ru.iiko.services/docs).
- **Инфраструктура и контроль:** [организации и терминальные группы](https://api.iiko.help/docs/guides/organizations-and-terminals/), [проверка связи с кассами](https://api.iiko.help/docs/guides/health-check/), [асинхронное создание заказов](https://api.iiko.help/docs/concepts/order-creation/), [вебхуки](https://api.iiko.help/docs/guides/webhooks/) и [лимиты запросов](https://api.iiko.help/docs/concepts/rate-limits/).
- **Онлайн-витрина и доставка:** [внешнее меню](https://api.iiko.help/docs/guides/external-menu/), [модификаторы](https://api.iiko.help/docs/guides/modifiers/), [стоп-листы](https://api.iiko.help/docs/guides/stop-lists/), [интеграция собственного сайта](https://api.iiko.help/docs/guides/website-integration/), [создание доставки](https://api.iiko.help/docs/guides/create-delivery-order/) и [типы оплат](https://api.iiko.help/docs/guides/payment-types/).
- **Залы, персонал, лояльность и аналитика:** [бронирование столов](https://api.iiko.help/docs/guides/table-reservations/), [заказы в зале и QR](https://api.iiko.help/docs/guides/qr-table-orders/), [жизненный цикл сотрудника и явки](https://api.iiko.help/docs/guides/employee-lifecycle/), [программы лояльности](https://api.iiko.help/docs/guides/loyalty/), [складской контур](https://api.iiko.help/docs/guides/inventory/), [финансы](https://api.iiko.help/docs/guides/finance/) и [OLAP-отчёты](https://api.iiko.help/docs/guides/olap-reports/).
- **Локальное расширение кассы (`iikoFront SDK`):** [главная документация SDK](https://iiko.github.io/front.api.doc/), [справочник V9 IOperationService](https://iiko.github.io/front.api.sdk/v9/html/Methods_T_Resto_Front_Api_IOperationService.htm), [управление повременными услугами](https://iiko.github.io/front.api.doc/v6/ru/TimeRatedServices.html), [лицензирование плагинов](https://iiko.github.io/front.api.doc/licensing.html).

## 4. Бухгалтерия, ЭДО и государственные системы

| Контур | Официальные инструкции и регламенты |
|---|---|
| **1С и зарплатный учёт** | [Штатная выгрузка из iikoOffice в 1С](https://ru.iiko.help/resources/Storage/archive/PDF/RU_iikoOffice_6.1.pdf#page=742), [интеграция с ERP-системами](https://api.iiko.help/docs/guides/erp-crm-integration/), коннектор [SwapCat](https://store.iiko.ru/swapcat) |
| **СБИС (Saby)** | [Обмен Saby и iiko](https://saby.ru/help/integration/iiko/), [технические требования и настройка](https://saby.ru/help/integration/iiko/iiko_connect), [выгрузка накладных в iiko](https://saby.ru/help/integration/iiko/iiko_unload), [порционное списание алкоголя](https://saby.ru/help/integration/iiko_portions) |
| **ЕГАИС и встроенный ЭДО** | [Подключение iiko к УТМ ЕГАИС](https://ru.iiko.help/article/how-to-iiko/connection-setup), [встроенный ЭДО в iikoWeb](https://iiko.ru/training/vstroennyj-edo-v-iiko/) |
| **«Честный знак» в общепите** | [Автовывод марок при приёмке УПД в iiko](https://iiko.ru/news/avtomaticheskij-vyvod-marok-iz-oborota-v-chestnom-znake/), правила для [воды](https://markirovka.ru/knowledge/tovarnye-gruppy/upakovannaya-voda/vyvod-iz-oborota-pri-prodazhe-vody-dlya-upotrebleniya-v-zavedenii), [безалкогольных напитков](https://markirovka.ru/knowledge/tovarnye-gruppy/bezalcohol-napitki/kak-podavat-svedeniya-o-vyvode-segmentu-horeca-ba-napitki), [молочной продукции](https://markirovka.ru/knowledge/tovarnye-gruppy/molochnaya-produkciya/kogda-nachnetsya-obyazatelnaya-markirovka-molochnoy-produktsii-sroki-i-etapy-markirovka-moloka), [консервов](https://iiko.ru/news/novye-pravila-uchyota-konservov-v-obshhepite-s-1-oktyabrya-2026-goda/), [разливного пива в кегах](https://markirovka.ru/knowledge/tovarnye-gruppy/pivo-pivniye-napitki/kak-peredat-v-sistemu-informatsiyu-ob-ispolzovanii-kega-dlya-razliva-pivo) и [модуля ТС ПИоТ на кассах](https://markirovka.ru/knowledge/tovarnye-gruppy/obschie-voprosy-gis/tekhnicheskie-sredstva-polucheniya-informatsii-o-tovare-ts-piot) |
| **Фискализация, депозиты и право** | [Ограничения дистанционной продажи алкоголя (ст. 16 171-ФЗ)](https://www.consultant.ru/document/cons_doc_LAW_8368/d3618b9062472ca3182811e431fa7d71b532e447/), [чеки 54-ФЗ для депозитов и сертификатов в iiko](https://ru.iiko.help/articles/?_escaped_fragment_=how-to-iiko%2Ffz-54-iikocard%2Fa%2Fh2__548658893), [разъяснения ФНС по авансам в общепите](https://www.nalog.gov.ru/html/sites/www.rn13.nalog.ru/doc/obchjl2.pdf#page=1) и [доставке](https://www.nalog.gov.ru/html/sites/www.rn25.nalog.ru/%D0%A0%D0%B5%D0%BA%D0%BE%D0%BC%D0%B5%D0%BD%D0%B4%D0%B0%D1%86%D0%B8%D0%B8%20%D0%BF%D0%BE%20%D0%9A%D0%9A%D0%A2.pdf#page=18), [требования 152-ФЗ по локализации ПД](https://base.garant.ru/412474630/) |

## 5. Чек-лист вопросов для первичного обследования на объекте

Этот список закрывается вместе с управляющим, бухгалтером и администратором касс на старте работ:

| Участок | Что уточняем и фиксируем на месте |
|---|---|
| **Версия и лицензии iiko** | Точные билды `iikoFront / iikoOffice / iikoServer`, тариф `iikoCloud`, доступность ключа API и состав активных модулей |
| **Структура двух этажей** | Количество юрлиц, складов и кассовых групп у «Империи» (1 этаж) и Republic (2 этаж), схема цехов общей кухни |
| **Депозитные карты** | Тип существующего пластика (магнитная полоса / RFID / штрихкод), модели считывателей на кассах, версия `iikoCard` и наличие старых оплаченных остатков у гостей |
| **Персонал и выплаты** | Полный список ролей обоих этажей, действующие правила ставок (час, смена, оклад, процент) и порядок учёта выданных авансов |
| **Караоке и клубные зоны** | Фактическое расположение и модель тарификации караоке (время, депозит стола, вход или песни) и привязка всех 45 объектов схемы |
| **Бухгалтерия** | Конфигурация и версия `1С`, текущая схема работы в `СБИС` и `УТМ ЕГАИС`, модели ККТ и 2D-сканеров на барах |
| **Онлайн-доставка** | График работы дневной кухни, зоны и условия доставки, выбранный банк-эквайер (карты + СБП) и домен будущего сайта |
