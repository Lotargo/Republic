# API-карта iiko для Republic

Редакция: 2026-12-09. **125 путей-кандидатов Cloud API** (123 полных в руководствах, 2 приведены в руководствах сокращённо и нормализованы по указанному семейству; не полный справочник), плюс Front SDK и события. Каждая строка основана на открытом официальном руководстве, с указанием источника в [api-catalog.json](api-catalog.json). JSON OpenAPI недоступен для прямой проверки в ходе исследования, и рабочие ключи Republic не использовались. Это карта кандидатов, а не подтверждённые контрактные тесты. Не принимать её за гарантию совместимости с установленной iiko 9.x.

## 1. Интерфейсы и применимость

| Интерфейс | Назначение | Стратегия |
|---|---|---|
| iikoCloud API (ранее iikoTransport) | HTTP/JSON, внешние заказы, меню, брони, персонал, отчёты и новые домены учёта | Основной. Версии внутри пути метода различаются независимо от версии iikoFront |
| iikoServer API (REST / бэк-офис, обычно контур /resto/api) | В исторических установках — данные серверной базы через штатный API, отчёты, документы и справочники | Отдельный адаптер только при подтверждении нужного метода, лицензии и версии сервера; исторические методы не выдавать за Cloud |
| iikoFront API SDK | .NET-плагин на POS, модели заказов, резервов, кассы, личных смен, кухни, услуг; события | Локальный лицензируемый мост, если Cloud не закрывает конкретный сценарий |
| iikoCard/лояльность | Cloud-методы лояльности и специализированные типы депозитов/карт | Не смешивать бонусы, депозит гостя, предоплату резерва и реальные платежи |
| Старые iikoBiz/iikoDelivery API | Исторические отдельные интеграции доставки | Не проектировать новую систему на старом API; миграцию проверять отдельно |
| Официальные коннекторы | СБИС, 1С, ЭДО, госсистемы, эквайринг | Использовать штатный путь прежде своей обвязки, см. [ACCOUNTING_INTEGRATIONS.md](ACCOUNTING_INTEGRATIONS.md) |

Источники: [портал API](https://api.iiko.help/), [справочник Cloud](https://api-ru.iiko.services/docs), [SDK](https://iiko.github.io/front.api.doc/), [база знаний iiko](https://ru.iiko.help/home/ru-ru/). Для Server API открытая старая документация ведёт в JS-раздел без доступных в поиске контрактов; непроверенные пути не входят в подтверждённую Cloud-карту. Кандидаты для проверки расписаний приведены отдельно в разделе 5.1. Получить официальную документацию именно для установленной версии у администратора/поставщика.

## 2. Доступ и проверка

- База российского Cloud API: `https://api-ru.iiko.services`. Зарегистрировать приложение в [портале разработчика](https://api.iiko.help/quickstart), получить `appId` / `clientSecret`, ключ организации `apiKey` из iikoWeb. Актуальный endpoint выдаёт JWT на 1 час с повторным получением по истечении. Исторический `apiLogin`/v1 не использовать в новом клиенте без необходимости.
- Область и права проверяются по конкретному ключу/приложению и организациям. Разграничить операции от обычного чтения; не использовать админский ключ в браузере/LLM. Если человек видит функцию в iikoOffice, это **не** означает наличия соответствующего API.
- Единый источник схем HTTP: [JSON OpenAPI](https://api-ru.iiko.services/api-docs/docs). В `paths` сверить метод, путь, requestBody, response, поля, форматы, версию, deprecated, ограничения и требования к лицензии. Путь со статусом 401/403 не является доказательством существования метода. [Рекомендации iiko для AI](https://api.iiko.help/docs/guides/ai-agent-and-api-methods/).
- Открытие/закрытие смен/кассовые операции, массовое изменение номенклатуры, работа с деньгами и подписание документов требуют исполнительных прав и подтверждения; проектная матрица допуска строже внешних прав.

**Легенда:** R — чтение, S — сервисный метод, W — контролируемая запись, X — ограниченная запись (не выдавать LLM); цифра — этап из [SPECIFICATION.md](SPECIFICATION.md), не степень подтверждения. Все пути ниже — POST; POST сам по себе не признак записи. Допуск, лимиты и точные тела проверить на стенде.

## 3.1 Организации, авторизация и инфраструктура

| HTTP-путь (POST) | Допуск/этап | Назначение и важные условия | Источник |
|---|---|---|---|
| `/api/v2/access_token` | S / 0 | Получить временный JWT. appId, clientSecret, apiKey; хранить только на сервере. | [гайд](https://api.iiko.help/docs/concepts/authorization/) |
| `/api/1/organizations` | R / 0 | Доступные организации. Scope ключа; получить organizationId. | [гайд](https://api.iiko.help/docs/guides/organizations-and-terminals/) |
| `/api/1/organizations/settings` | R / 0 | Настройки организации. Проверить доступные настройки. | [гайд](https://api.iiko.help/docs/guides/organizations-and-terminals/) |
| `/api/inventory/v2/organizations/tree` | R / 0 | Дерево подразделений. Не путать торговую точку и юрлицо. | [гайд](https://api.iiko.help/docs/guides/restaurant-chains/) |
| `/api/1/terminal_groups` | R / 0 | Терминальные группы. Определить terminalGroupId. | [гайд](https://api.iiko.help/docs/guides/organizations-and-terminals/) |
| `/api/1/terminal_groups/is_alive` | R / 0 | Доступность терминалов. Проверять перед операциями и при сбоях. | [гайд](https://api.iiko.help/docs/guides/health-check/) |
| `/api/terminals/v1/terminals/list` | R / 0 | Справочник терминалов. Инвентаризация POS. | [гайд](https://api.iiko.help/docs/guides/fiscal-registers-and-terminals/) |
| `/api/terminals/v1/cash-registers/list` | R / 0 | Справочник ККТ. Не означает удалённую фискализацию. | [гайд](https://api.iiko.help/docs/guides/fiscal-registers-and-terminals/) |
| `/api/licenses/v2/list` | R / 0 | Лицензии по организациям/приложению. Нужен moduleId для соответствующего приложения; не универсальная проверка прав. | [гайд](https://api.iiko.help/docs/guides/api-licenses/) |
| `/api/1/payment_types` | R / 0 | Типы оплат. Фискализация/эквайер проверяются отдельно. | [гайд](https://api.iiko.help/docs/guides/payment-types/) |
| `/api/1/discounts` | R / 2 | Доступные скидки RMS. Только подходящие условия выгрузки. | [гайд](https://api.iiko.help/docs/guides/discounts/) |
| `/api/1/commands/status` | R / 0 | Состояние асинхронной команды. correlationId и статус; не считать HTTP 200 успехом. | [гайд](https://api.iiko.help/docs/concepts/order-creation/) |

## 3.2 Персонал, должности, личные смены и явки

| HTTP-путь (POST) | Допуск/этап | Назначение и важные условия | Источник |
|---|---|---|---|
| `/api/employees/v1/employee/list` | R / 1 | Список работников. filters, limit, offset; ПД под RBAC. | [гайд](https://api.iiko.help/docs/guides/employee-lifecycle/) |
| `/api/employees/v1/employee/get` | R / 1 | Карточка сотрудника. iiko id; проверить поля ответа. | [гайд](https://api.iiko.help/docs/guides/employee-lifecycle/) |
| `/api/1/employees/info` | R / 1 | Информация о сотруднике. organizationId, id. | [гайд](https://api.iiko.help/docs/guides/employees/) |
| `/api/employees/v1/positions/list` | R / 1 | Должности и параметры оплаты. roleId; персональные ставки защищены. | [гайд](https://api.iiko.help/docs/guides/employee-lifecycle/) |
| `/api/employees/v1/attendance-type/list` | R / 1 | Справочник видов явок. Использовать код/ID по спецификации. | [гайд](https://api.iiko.help/docs/guides/employee-lifecycle/) |
| `/api/employees/v1/attendance/list` | R / 1 | Явки за интервал. organizationId, startAt/endAt, isClosed; open endAt=null в ответе; shouldIncludePaymentDetails=true включает paymentDetails с расчётом оплаты явки (ограничить ролью, сверить). | [гайд](https://api.iiko.help/docs/guides/employee-lifecycle/) |
| `/api/employees/v1/attendance/create` | W / 1 | Создать закрытую явку. organizationId, employeeId, roleId, startAt, endAt; открытая явка через create невозможна; isConfirmedManually для согласованной ручной отметки, personalStartAt/personalEndAt по правилам API. | [гайд](https://api.iiko.help/docs/guides/employee-lifecycle/) |
| `/api/employees/v1/attendance/update` | W / 1 | Исправить явку. В руководстве упомянут сокращённый attendance/update; полный путь нормализован, проверить OpenAPI; причина и подтверждение менеджера обязательны. | [гайд](https://api.iiko.help/docs/guides/employee-lifecycle/) |
| `/api/1/employees/shift/clockin` | W / 1 | Открыть личную смену POS. organizationId, terminalGroupId, employeeId; только реальная авторизованная отметка. | [гайд](https://api.iiko.help/docs/guides/employees/) |
| `/api/1/employees/shift/is_open` | R / 1 | Проверить личную смену. Не путать с кассовой сменой или табелем. | [гайд](https://api.iiko.help/docs/guides/employees/) |
| `/api/1/employees/shift/clockout` | W / 1 | Закрыть личную смену. Проверить открытые заказы и результат; не дублировать явку. | [гайд](https://api.iiko.help/docs/guides/employees/) |
| `/api/employees/v1/employee/create` | X / 4 | Завести карточку сотрудника. Только HR/администратор. | [гайд](https://api.iiko.help/docs/guides/employee-lifecycle/) |
| `/api/employees/v1/employee/update` | X / 4 | Обновить карточку. Только HR/администратор. | [гайд](https://api.iiko.help/docs/guides/employee-lifecycle/) |
| `/api/employees/v1/employee/fire` | X / 4 | Отметить увольнение в iiko. Не AI и не юридическое увольнение само по себе. | [гайд](https://api.iiko.help/docs/guides/employee-lifecycle/) |
| `/api/employees/v1/employee/restore` | X / 4 | Восстановить карточку. Только HR/администратор. | [гайд](https://api.iiko.help/docs/guides/employee-lifecycle/) |

## 3.3 Меню, ассортимент, состав и стоп-лист

| HTTP-путь (POST) | Допуск/этап | Назначение и важные условия | Источник |
|---|---|---|---|
| `/api/2/menu` | R / 2 | Список внешних меню и категорий цен. organizationIds; необходимо настроить внешнее меню. | [гайд](https://api.iiko.help/docs/guides/external-menu/) |
| `/api/menu/v3/by_id` | R / 2 | Полное внешнее меню. externalMenuId, organizationId, priceCategoryId?; размеры/модификаторы. | [гайд](https://api.iiko.help/docs/guides/external-menu/) |
| `/api/nomenclature/v2/product/list` | R / 2 | Номенклатура. Фильтры, пагинация; не вся номенклатура предназначена гостю. | [гайд](https://api.iiko.help/docs/guides/erp-crm-integration/) |
| `/api/nomenclature/v2/product/update` | X / 4 | Изменить карточку товара. Только ответственный за номенклатуру. | [гайд](https://api.iiko.help/docs/guides/fiscal-registers-and-terminals/) |
| `/api/nomenclature/v2/product/update_barcodes` | X / 4 | Обновить штрихкоды. Не подменять коды маркировки. | [гайд](https://api.iiko.help/docs/guides/fiscal-registers-and-terminals/) |
| `/api/nomenclature/v2/group/list` | R / 4 | Группы номенклатуры. Фильтры и ревизии. | [гайд](https://api.iiko.help/docs/guides/nomenclature-groups/) |
| `/api/nomenclature/v2/group/create` | X / 4 | Создать группу. Согласованное администрирование. | [гайд](https://api.iiko.help/docs/guides/nomenclature-groups/) |
| `/api/nomenclature/v2/group/update` | X / 4 | Изменить группу. Согласованное администрирование. | [гайд](https://api.iiko.help/docs/guides/nomenclature-groups/) |
| `/api/nomenclature/v2/group/delete` | X / 4 | Пометить группу удалённой. Рекурсивный эффект; не давать агенту. | [гайд](https://api.iiko.help/docs/guides/nomenclature-groups/) |
| `/api/nomenclature/v2/group/restore` | X / 4 | Восстановить группу. Проверить дочерние элементы. | [гайд](https://api.iiko.help/docs/guides/nomenclature-groups/) |
| `/api/nomenclature/v3/assembly-chart/get` | R / 2 | Технологическая карта. Дата действия/продукт; извлечение из снимка с возможной задержкой. | [гайд](https://api.iiko.help/docs/guides/assembly-charts/) |
| `/api/nomenclature/v3/assembly-chart/list` | R / 4 | Список технологических карт. Версии по периоду. | [гайд](https://api.iiko.help/docs/guides/assembly-charts/) |
| `/api/nomenclature/v3/assembly-chart/create` | X / 4 | Создать техкарту. Технолог/утверждение; влияет на себестоимость. | [гайд](https://api.iiko.help/docs/guides/assembly-charts/) |
| `/api/nomenclature/v3/assembly-chart/update` | X / 4 | Обновить техкарту. Проверить версионность и закрытые периоды. | [гайд](https://api.iiko.help/docs/guides/assembly-charts/) |
| `/api/nomenclature/v3/assembly-chart/delete` | X / 4 | Удалить техкарту. Не выдавать агенту. | [гайд](https://api.iiko.help/docs/guides/assembly-charts/) |
| `/api/1/stop_lists` | R / 2 | Текущие стоп-листы. По терминальным группам; чтение на любом тарифе по гайду. | [гайд](https://api.iiko.help/docs/guides/stop-lists/) |
| `/api/1/stop_lists/check` | R / 2 | Проверка позиций корзины. Enterprise; на базовом тарифе проверить по прочитанному стоп-листу и итоговому ответу POS. | [гайд](https://api.iiko.help/docs/guides/stop-lists/) |
| `/api/1/stop_lists/add` | W / 2 | Установить ограничение продаж. Enterprise, iikoFront >= 8.6.1 по гайду, доп. права; только подтверждённая команда. | [гайд](https://api.iiko.help/docs/guides/stop-lists/) |
| `/api/1/stop_lists/remove` | W / 2 | Снять позицию стоп-листа. Enterprise, права и версия Front; подтвердить наличие. | [гайд](https://api.iiko.help/docs/guides/stop-lists/) |
| `/api/1/stop_lists/clear` | X / 4 | Очистить стоп-лист. Enterprise; массовое изменение не давать агенту. | [гайд](https://api.iiko.help/docs/guides/stop-lists/) |
| `/api/1/combo` | R / 2 | Возможные комбо. Сверить правила и ограничения. | [гайд](https://api.iiko.help/docs/guides/combo/) |
| `/api/1/combo/calculate` | R / 2 | Расчёт комбо. Размеры/модификаторы и валидность цены. | [гайд](https://api.iiko.help/docs/guides/combo/) |

## 3.4 Заказы в зале, доставка, бронирование

| HTTP-путь (POST) | Допуск/этап | Назначение и важные условия | Источник |
|---|---|---|---|
| `/api/1/order/create` | W / 3 | Создать заказ на стол. Принимается асинхронно; проверить id/correlationId и POS. | [гайд](https://api.iiko.help/docs/guides/create-table-order/) |
| `/api/1/order/by_id` | R / 3 | Заказ по ID. В обзоре AI путь order/by_id приведён сокращённо; префикс нормализован, проверить OpenAPI. | [гайд](https://api.iiko.help/docs/guides/ai-agent-and-api-methods/) |
| `/api/1/order/by_table` | R / 3 | Заказы на столе. Не общий список всех заказов за дату. | [гайд](https://api.iiko.help/docs/guides/qr-table-orders/) |
| `/api/1/order/init_by_table` | W / 3 | Инициализировать заказ по столу. Для QR-сценария получить orderId через by_table. | [гайд](https://api.iiko.help/docs/guides/qr-table-orders/) |
| `/api/1/order/add_items` | W / 3 | Добавить позиции в открытый заказ. Проверить заказ/статус/конкуренцию. | [гайд](https://api.iiko.help/docs/guides/qr-table-orders/) |
| `/api/1/delivery_restrictions` | R / 2 | Ограничения и условия доставки. Организация, зоны, часы. | [гайд](https://api.iiko.help/docs/guides/organizations-and-terminals/) |
| `/api/1/delivery_restrictions/allowed` | R / 2 | Проверить возможность доставки. Адрес/время и доступные условия. | [гайд](https://api.iiko.help/docs/guides/create-delivery-order/) |
| `/api/1/deliveries/order_types` | R / 2 | Типы заказов доставки/самовывоза. Не хардкодить UUID. | [гайд](https://api.iiko.help/docs/guides/create-delivery-order/) |
| `/api/1/deliveries/create` | W / 2 | Создать заказ доставки / самовывоза. Внешний заказ, товары, условия, тип оплаты; проверить факт принятия кассой. | [гайд](https://api.iiko.help/docs/guides/create-delivery-order/) |
| `/api/1/deliveries/by_id` | R / 2 | Заказ доставки по ID. Запрашивать при неполном событии. | [гайд](https://api.iiko.help/docs/guides/get-orders/) |
| `/api/1/deliveries/by_delivery_date_and_status` | R / 2 | Доставки за период и по статусу. Пагинация/ограничение периода по справочнику. | [гайд](https://api.iiko.help/docs/guides/get-orders/) |
| `/api/1/deliveries/by_delivery_date_and_phone` | R / 2 | Поиск заказа по периоду/телефону. Только авторизованный сотрудник, ПД. | [гайд](https://api.iiko.help/docs/guides/get-orders/) |
| `/api/1/deliveries/by_revision` | R / 2 | Изменившиеся доставки. Хранить startRevision per scope; идемпотентное применение. | [гайд](https://api.iiko.help/docs/guides/get-orders/) |
| `/api/1/deliveries/update_order_delivery_status` | W / 2 | Изменить статус доставки. Допустимые переходы зависят от схемы оплаты. | [гайд](https://api.iiko.help/docs/guides/delivery-management/) |
| `/api/1/deliveries/update_order_courier` | W / 2 | Назначить курьера. Только курьерская доставка и разрешённый сотрудник. | [гайд](https://api.iiko.help/docs/guides/delivery-management/) |
| `/api/1/deliveries/cancel` | X / 2 | Отменить доставку. Роль, причина, возврат/оплата отдельным контуром. | [гайд](https://api.iiko.help/docs/guides/delivery-management/) |
| `/api/1/cancel_causes` | R / 2 | Причины отмены. Справочник, не выдумывать ID. | [гайд](https://api.iiko.help/docs/guides/delivery-management/) |
| `/api/1/employees/couriers` | R / 2 | Список курьеров. Не использовать для общего HR-списка. | [гайд](https://api.iiko.help/docs/guides/couriers/) |
| `/api/1/employees/couriers/active_location` | R / 4 | Текущая локация подключенного курьера. Не использовать для слежки вне задачи доставки; RBAC. | [гайд](https://api.iiko.help/docs/guides/couriers/) |
| `/api/1/employees/shifts/by_courier` | R / 4 | Курьерские смены. Не общий табель. | [гайд](https://api.iiko.help/docs/guides/couriers/) |
| `/api/1/reserve/available_restaurant_sections` | R / 3 | Залы и столы для бронирования. terminalGroupIds; это справочник, не гарантия свободы на интервале. | [гайд](https://api.iiko.help/docs/guides/table-reservations/) |
| `/api/1/reserve/restaurant_sections_workload` | R / 3 | Нагрузка залов по интервалу. restaurantSectionIds, dateFrom/dateTo; сверить coverage активных заказов. | [гайд](https://api.iiko.help/docs/guides/table-reservations/) |
| `/api/1/reserve/create` | W / 3 | Создать резерв. organizationId, customer, phone, durationInMinutes, shouldRemind, tableIds, estimatedStartTime. | [гайд](https://api.iiko.help/docs/guides/table-reservations/) |
| `/api/1/reserve/status_by_id` | R / 3 | Статусы резервов по ID. organizationId, reserveIds; подтверждение POS. | [гайд](https://api.iiko.help/docs/guides/table-reservations/) |
| `/api/1/reserve/change_tables` | W / 3 | Перенести резерв на столы. Проверить новый интервал и допустимость переноса. | [гайд](https://api.iiko.help/docs/guides/table-reservations/) |
| `/api/1/reserve/change_estimated_start_time` | W / 3 | Изменить начало резерва. Не считать это продлением длительности; проверить конфликт. | [гайд](https://api.iiko.help/docs/guides/table-reservations/) |
| `/api/1/reserve/cancel` | W / 3 | Отменить резерв. Только после подтверждения кассой; обязательная причина. | [гайд](https://api.iiko.help/docs/guides/table-reservations/) |

## 3.5 Гости и лояльность

| HTTP-путь (POST) | Допуск/этап | Назначение и важные условия | Источник |
|---|---|---|---|
| `/api/1/loyalty/iiko/program` | R / 3 | Программы лояльности. Отдельно проверить депозитный модуль. | [гайд](https://api.iiko.help/docs/guides/loyalty/) |
| `/api/1/loyalty/iiko/customer/info` | R / 3 | Карточка гостя, баланс в разрешённой схеме. Доступ только по RBAC, не выдавать телефоны модели. | [гайд](https://api.iiko.help/docs/guides/loyalty/) |
| `/api/1/loyalty/iiko/customer/create_or_update` | W / 3 | Создать/обновить гостя. Утверждённые основания обработки ПД и исключение дублей. | [гайд](https://api.iiko.help/docs/guides/loyalty/) |
| `/api/1/loyalty/iiko/calculate` | R / 2 | Расчёт скидок/бонусов для заказа. Повторить проверку перед подтверждением. | [гайд](https://api.iiko.help/docs/guides/loyalty/) |
| `/api/1/loyalty/iiko/customer/transactions/by_date` | R / 4 | Транзакции гостя за период. Только авторизованная сверка. | [гайд](https://api.iiko.help/docs/guides/loyalty/) |
| `/api/1/loyalty/iiko/customer/transactions/by_revision` | R / 4 | Инкрементальная выборка транзакций. Cursor по scope. | [гайд](https://api.iiko.help/docs/guides/loyalty/) |
| `/api/1/loyalty/iiko/customer/wallet/topup` | X / 4 | Пополнение кошелька программы. Не банковский платёж и не универсальный депозит; согласовать правила. | [гайд](https://api.iiko.help/docs/guides/loyalty/) |
| `/api/1/loyalty/iiko/customer/wallet/chargeoff` | X / 4 | Расход кошелька программы. Только подтверждённый расчёт; не предоставлять агенту. | [гайд](https://api.iiko.help/docs/guides/loyalty/) |
| `/api/1/loyalty/iiko/customer/wallet/hold` | X / 4 | Резервирование бонусов. Не эквайринг; операция с балансом. | [гайд](https://api.iiko.help/docs/guides/loyalty/) |
| `/api/1/loyalty/iiko/customer/wallet/cancel_hold` | X / 4 | Снятие холда бонусов. Сверить конкретную транзакцию и политику. | [гайд](https://api.iiko.help/docs/guides/loyalty/) |
| `/api/1/loyalty/iiko/message/send_sms` | X / 5 | Отправка SMS гостю. Канал и основания рассылки; без массовой отправки агентом. | [гайд](https://api.iiko.help/docs/guides/loyalty/) |

**Физические депозитные карты:** Cloud-методы кошельков не подтверждают совместимость с денежным депозитом, фактический приём денег, фискализацию или регистрацию пластика. Уточнить используемый iikoCard/legacy/сторонний контур, вид счёта, права и подтверждённый кассовый маршрут. Не выдавать агенту запись денежных операций или смену привязки карты. Практическая карта диагностики и штатного пополнения — [DEPOSIT_CARDS.md](DEPOSIT_CARDS.md). Состав 125 путей Cloud в каталоге не изменён.

## 3.6 Склад, документы, поставщики

| HTTP-путь (POST) | Допуск/этап | Назначение и важные условия | Источник |
|---|---|---|---|
| `/api/inventory/v2/storages/list` | R / 2 | Складские справочники. IDs складов, связь с организациями. | [гайд](https://api.iiko.help/docs/guides/inventory/) |
| `/api/inventory/v1/stores/list` | R / 4 | Склады для сценариев закупки. Согласно гайду закупок; не смешивать версии. | [гайд](https://api.iiko.help/docs/guides/purchasing/) |
| `/api/inventory/v1/stock_balance/list` | R / 2 | Складские остатки. Дата, организации, склад; остаток не равен готовности блюда. | [гайд](https://api.iiko.help/docs/guides/inventory/) |
| `/api/inventory/v1/incoming_invoice/list` | R / 4 | Приходные накладные. Проверка импорта ЭДО. | [гайд](https://api.iiko.help/docs/guides/inventory/) |
| `/api/inventory/v1/outgoing_invoice/list` | R / 4 | Расходные накладные. Документы за период. | [гайд](https://api.iiko.help/docs/guides/analytics-and-reports/) |
| `/api/inventory/v2/writeoff_document/list` | R / 4 | Акты списания. Фильтры/детализация. | [гайд](https://api.iiko.help/docs/guides/analytics-and-reports/) |
| `/api/inventory/v2/production_document/list` | R / 4 | Акты приготовления. Сверка выпуска. | [гайд](https://api.iiko.help/docs/guides/analytics-and-reports/) |
| `/api/inventory/v2/disassemble_document/list` | R / 4 | Акты разбора. Сверка движения. | [гайд](https://api.iiko.help/docs/guides/analytics-and-reports/) |
| `/api/inventory/v2/internal_transfer/list` | R / 4 | Внутренние перемещения. Склады/организации. | [гайд](https://api.iiko.help/docs/guides/analytics-and-reports/) |
| `/api/inventory/v1/transformation_document/list` | R / 4 | Документы переработки. Сверка движения. | [гайд](https://api.iiko.help/docs/guides/analytics-and-reports/) |
| `/api/inventory/v1/counteragents/list` | R / 4 | Контрагенты, в т.ч. поставщики. Фильтры type/revision, ограничить ПД. | [гайд](https://api.iiko.help/docs/guides/counteragents/) |
| `/api/inventory/v1/counteragents/pricelist/list` | R / 4 | Прайс-листы поставщиков. Сопоставить товар/фасовку/единицу. | [гайд](https://api.iiko.help/docs/guides/counteragents/) |
| `/api/inventory/v1/measure_units/list` | R / 4 | Единицы измерения. Нормализация перед импортом/закупкой. | [гайд](https://api.iiko.help/docs/guides/inventory/) |

## 3.7 Закупки

| HTTP-путь (POST) | Допуск/этап | Назначение и важные условия | Источник |
|---|---|---|---|
| `/api/purchasing/v1/workflows/list` | R / 4 | Настроенные workflow. Создаются/настраиваются в UI. | [гайд](https://api.iiko.help/docs/guides/purchasing/) |
| `/api/purchasing/v1/workflows/get` | R / 4 | Настройки процесса. Поставщики, товары, упаковки. | [гайд](https://api.iiko.help/docs/guides/purchasing/) |
| `/api/purchasing/v1/workflows/activate` | X / 4 | Включить процесс закупки. Только администратор. | [гайд](https://api.iiko.help/docs/guides/purchasing/) |
| `/api/purchasing/v1/workflows/deactivate` | X / 4 | Отключить процесс. Только администратор. | [гайд](https://api.iiko.help/docs/guides/purchasing/) |
| `/api/purchasing/v1/orders/create` | W / 4 | Создать заказ поставщику. Активный workflow; согласование суммы и поставщика. | [гайд](https://api.iiko.help/docs/guides/purchasing/) |
| `/api/purchasing/v1/orders/get` | R / 4 | Детали закупки. Сверка состояния. | [гайд](https://api.iiko.help/docs/guides/purchasing/) |
| `/api/purchasing/v1/orders/list` | R / 4 | Заказы поставщикам. Фильтры и период. | [гайд](https://api.iiko.help/docs/guides/purchasing/) |
| `/api/purchasing/v1/orders/products/add` | W / 4 | Добавить позиции в заявку. Согласованный черновик. | [гайд](https://api.iiko.help/docs/guides/purchasing/) |
| `/api/purchasing/v1/orders/supplier/select` | W / 4 | Выбрать поставщика. Согласованный черновик. | [гайд](https://api.iiko.help/docs/guides/purchasing/) |
| `/api/purchasing/v1/orders/units/select` | W / 4 | Выбрать упаковки/единицы. Проверка количества. | [гайд](https://api.iiko.help/docs/guides/purchasing/) |
| `/api/purchasing/v1/orders/task_status` | R / 4 | Состояние задачи закупки. Асинхронный результат. | [гайд](https://api.iiko.help/docs/guides/purchasing/) |

## 3.8 Финансовые документы и OLAP

| HTTP-путь (POST) | Допуск/этап | Назначение и важные условия | Источник |
|---|---|---|---|
| `/api/finance/v1/chart-of-accounts/list` | R / 4 | План счетов. Финансовая роль. | [гайд](https://api.iiko.help/docs/guides/analytics-and-reports/) |
| `/api/finance/v1/account/list` | R / 4 | Управленческие счета. Финансовая роль. | [гайд](https://api.iiko.help/docs/guides/finance/) |
| `/api/finance/v1/account/create` | X / 4 | Создать финансовый счёт. Это запись в учёте, не открытие банковского счёта. | [гайд](https://api.iiko.help/docs/guides/finance/) |
| `/api/finance/v1/cash-flow-category/list` | R / 4 | Статьи ДДС. Маппинг бухгалтерии. | [гайд](https://api.iiko.help/docs/guides/finance/) |
| `/api/finance/v1/balance-sheet/list` | R / 4 | Баланс. Даты/организации; не подменяет регламентированный отчёт. | [гайд](https://api.iiko.help/docs/guides/finance/) |
| `/api/finance/v1/account-posting/list` | R / 4 | Проводки. organizationIds, from/to, accountId по контракту. | [гайд](https://api.iiko.help/docs/guides/analytics-and-reports/) |
| `/api/finance/v1/account_transactions/list` | R / 4 | Движения на счёте. accountId, organizationId, from/to по контракту. | [гайд](https://api.iiko.help/docs/guides/analytics-and-reports/) |
| `/api/finance/v1/document_transactions/list` | R / 4 | Транзакции документа. documentId, organizationId. | [гайд](https://api.iiko.help/docs/guides/analytics-and-reports/) |
| `/api/reporting/v1/olap/columns/get` | R / 4 | Допустимые поля OLAP. reportType; canGroup/canAggregate/canFilter. | [гайд](https://api.iiko.help/docs/guides/olap-reports/) |
| `/api/reporting/v1/olap/presets/list` | R / 4 | Шаблоны OLAP. Доступные пресеты. | [гайд](https://api.iiko.help/docs/guides/olap-reports/) |
| `/api/reporting/v1/olap/presets/get` | R / 4 | Получить пресет OLAP. Уточнить ID и схему. | [гайд](https://api.iiko.help/docs/guides/olap-reports/) |
| `/api/reporting/v1/olap/get` | R / 4 | Построить OLAP-отчёт. SALES/TRANSACTIONS/DELIVERIES, группировка/фильтры/агрегаты/период. | [гайд](https://api.iiko.help/docs/guides/olap-reports/) |

## 3.9 События

| HTTP-путь (POST) | Допуск/этап | Назначение и важные условия | Источник |
|---|---|---|---|
| `/api/1/webhooks/settings` | R / 0 | Конфигурация webhook. Проверить существующий URI и потребителей. | [гайд](https://api.iiko.help/docs/guides/webhooks/) |
| `/api/1/webhooks/update_settings` | X / 0 | Настроить webhook. У 1 организации один URI; изменение только с администратором. | [гайд](https://api.iiko.help/docs/guides/webhooks/) |

## 4. Подписки и событийная синхронизация

| Webhook eventType | Использование | Действие при получении |
|---|---|---|
| DeliveryOrderUpdate | Доставка/самовывоз и статус создания | Обновить order link, при необходимости запросить by_id; не считать любую запись новым заказом |
| DeliveryOrderError | Ошибка сохранения заказа | Перевести локальный заказ в проблему, сверить оплату и факт приема |
| TableOrderUpdate | Заказ на стол | Обновить его снимок и статус занятого ресурса |
| TableOrderError | Ошибка заказа в зале | Ручная очередь, проверить статус операции |
| ReserveUpdate | Бронь | Применить подтверждённый статус, занятость и будущие слоты |
| ReserveError | Ошибка резерва | Не считать слот подтверждённым; ответ оператору |
| StopListUpdate | Изменился стоп-лист | Запросить заново stop_lists: в событии нет актуального набора позиций |
| PersonalShift | Личная смена | Не считать расчётной явкой автоматически; сверить shift/is_open и attendance/list |

По [гайду вебхуков](https://api.iiko.help/docs/guides/webhooks/) у организации один URI. Если уже есть получатель, не заменять самостоятельно. Применить fan-out с согласованием. Приёмник проверяет authToken, кладёт событие в inbox, быстро возвращает 200; worker устраняет дубликаты, реагирует на обновления и сверяет периодически. Учитывать [блокировки webhook](https://api.iiko.help/docs/concepts/webhook-limits/) и [лимиты Cloud](https://api.iiko.help/docs/concepts/rate-limits/). Дополнительные [оповещения](https://api.iiko.help/docs/guides/notifications/) в iikoWeb возможны без нашей обвязки; проверить список и каналы.

## 5. Front SDK (локальный контур)

[Официальная документация](https://iiko.github.io/front.api.doc/) рекомендует текущий V9 (V10 — preview на дату исследования); [V9 IOperationService](https://iiko.github.io/front.api.sdk/v9/html/Methods_T_Resto_Front_Api_IOperationService.htm). SDK версия API должна соответствовать установленной сборке Front, а не просто цифре 9 в названии продукта. Плагины лицензируются, запускаются в отдельных процессах и общаются с POS посредством IPC. Локальный мост не публикует SDK или кассу напрямую наружу.

| Категория | Документированные примеры SDK V9 / подтверждённая концепция | Что нужно Republic |
|---|---|---|
| Столы и резервы | IOperationService.GetRestaurantSections, GetTables, GetReserves; резервирование — операции/сессия редактирования и текущие сигнатуры в V9 | Прочитать UID/занятость/резервы, применить штатную бронь |
| Заказы | GetOrders, GetKitchenOrders; сессии редактирования заказа и события | Получить активные заказы, состояние кухни, синхронизировать карту |
| Повременная услуга | AddOrderServiceItem (extension), StartService, StopService, IOrderServiceItem; [концепция](https://iiko.github.io/front.api.doc/v6/ru/TimeRatedServices.html) | Отобразить реальный таймер/стоимость, управлять только авторизованной операцией |
| Персонал POS | GetUsers, GetUserRoles, OpenPersonalSession; закрытие/проверка — посмотреть соответствующие сигнатуры установленного SDK | Локальные отметки при доказанной потребности, не дублировать native login |
| События | INotificationService / PluginContext и подписки (заказ, чеки, смены, другие поддерживаемые типы) | Снимок событий для backend; не предполагать полный аналог Cloud webhook |
| Оплата и ККТ | Оплатные действия и права в SDK, типы внешней оплаты; только штатный фискальный контур | Не открывать агенту прямую оплату/возврат; тестировать с кассовым специалистом |

Старый пример `ActivateReserve` нельзя переносить вслепую: [changelog](https://iiko.github.io/front.api.doc/changelog.html) описывает изменение названия/семантики для V9. Точное API (входные типы, права, модели) взять из установленного SDK. Основания: [введение](https://iiko.github.io/front.api.doc/intro.html), [лицензирование](https://iiko.github.io/front.api.doc/licensing.html).

## 5.1. Кандидаты Server API для персонала (не Cloud, вторичный источник)

У старого серверного интерфейса возможна более широкая работа с персоналом, чем у нового Cloud. Сторонняя открытая библиотека [iiko-go, iikoserver/staff](https://pkg.go.dev/github.com/Nap20192/iiko-go/iikoserver/staff) описывает исторические REST-пути. Это полезный ориентир для уточнения у дилера, **не официальный подтверждённый контракт и не инструмент агента**. В таблице пути указаны относительно серверного base path `/resto`, как в опубликованном SDK. Не использовать их на рабочем сервере, пока не получена документация соответствующей версии, права/лицензия и тестовый стенд.

| Семейство кандидатов | Для чего проверить |
|---|---|
| GET /resto/api/employees/schedule/ | Чтение смен за период, в т.ч. scoped by employee/department |
| GET /resto/api/employees/schedule/byEmployee/{uuid}/ | Следующая смена конкретного сотрудника |
| GET /resto/api/employees/schedule/types | Типы смен |
| /resto/api/employees/schedule/create, /update, /byId/{uuid} | В библиотеке есть создание/изменение/удаление; запись не проектировать до получения официального контракта, проверить смену ID при обновлении |
| GET /resto/api/employees/attendance | Явки; периоды, типы, paymentDetails и права по версии |
| GET /resto/api/employees/salary, /byId/{uuid} | Историческое семейство чтения расчётов; не исполнительский payroll и не банковский API |

Server API имеет отдельную авторизацию, форматы (включая XML в старых методах), права и лицензирование. Никакой механической подстановки Cloud токена, HTTP POST либо Cloud DTO в эти пути. Проверить также границы дат и округление, маппинг UUID подразделений, необходимость отпускать лицензионную сессию. Начать с чтения графика; если работает, текущий штатный iiko график может остаться единственным источником и для нашего интерфейса. Если нет — UI/официальный экспорт, а не выдуманный Cloud schedule.

## 6. Критичные пробелы и нюансы

- Расписания сотрудников и специализированный персональный отчёт по часам/опозданиям в актуальном [гайде](https://api.iiko.help/docs/guides/employee-lifecycle/) обозначены как ещё не предоставленные Cloud API. Штатное расписание/отчёт доступны через UI. Поэтому предлагаем нативный график, отдельную проверку Server API (кандидаты в 5.1), read model / согласованный экспорт; не выдумывать Cloud schedule/create.
- `clockin/clockout` — персональная смена POS; `attendance/create` — запись завершённой явки, `endAt` обязателен. Автоматическая явка при локальной регистрации может быть штатной функцией, но внешний вызов смены нельзя автоматически считать записью табеля. На стенде проверить механизм и отсутствие двойной явки.
- Чтение стоп-листа доступно на любом тарифе по документации; проверка корзины через check и изменение через add/remove/clear требуют Enterprise, подходящей версии Front и (для записи) прав. Сайт всё равно проверяет цену/наличие непосредственно перед созданием заказа и результат на POS.
- Списки столов для брони и загрузка зала — не полный универсальный API управления посещаемостью клуба. Нельзя считать отсутствие будущей брони признаком свободного стола, если открыт заказ; при неполном Cloud-снимке добавить Front read bridge или ручную проверку.
- Продление длительности резерва, управление общей очередью караоке, межзональным пропуском, оборудованием и билетами не подтверждены текущими Cloud-руководствами. Искать конкретный контракт по OpenAPI/Front SDK; до проверки делать UI/service overlay. Не изобретать API.
- Для отчётов сначала `olap/columns/get` для нужного типа. В OLAP нельзя группировать/суммировать произвольные поля; сверять `canGroup/canAggregate/canFilter`, статус закрытых/удалённых заказов и операционную дату. Финансы — управленческий учёт, не совершение банковских переводов.
- Работа с документами склада: здесь перечислены подтверждённые чтения. Не выводим отсутствие всех методов записи из неполной карты: проверяем точный вид документа в OpenAPI, коннекторе и установленной версии. Внесение приходов, списаний и проводок — штатным маршрутом с бухгалтерским подтверждением.
- Не предполагать универсальный API выгрузки всех заказов зала за день; `deliveries/by_delivery_date_and_status` относится к доставке, `order/by_table` — к конкретным столам; историю/аналитику зала строить по OLAP и подтверждённым методам.
- Применение оплаты не равно списанию денег или выдаче кассового чека. См. [гайд типовых оплат](https://api.iiko.help/docs/guides/payment-types/) и [создание заказа](https://api.iiko.help/docs/concepts/order-creation/), а также сценарии в KITCHEN_ONLINE.
- Не передавать все HTTP-методы агенту. Запись только в существующую организацию с проверенными ID, idempotency/reconciliation, журналом и разрешением.

## 7. Контрактная проверка перед реализацией

На разрешённом dev-стенде после получения официального JSON OpenAPI можно проверить именно пары method/path картой. Пример **локальной**, не обращающейся к ресторану проверки (загрузить официальный snapshot заранее; не добавлять секреты в репозиторий):

```python
import json
from pathlib import Path

catalog = json.loads(Path("docs/iiko/api-catalog.json").read_text(encoding="utf-8"))
spec = json.loads(Path("iiko-openapi.json").read_text(encoding="utf-8"))
assert "openapi" in spec and "paths" in spec
missing = []
for entry in catalog["entries"]:
    method = entry["httpMethod"].lower()
    path = entry["path"]
    if method not in spec["paths"].get(path, {}):
        missing.append(f"{method.upper()} {path}")
print(f"Present: {len(catalog['entries']) - len(missing)} / {len(catalog['entries'])}")
print("\n".join(missing))
if missing:
    raise SystemExit(1)  # пересмотреть карту / версию метода, не выдумывать замену
```

После проверки путей вручную/контрактными тестами проверить поля и ограничения, получить read-only результаты в тестовой организации, затем безопасные записи на отдельной тестовой кассе. Фиксировать hash OpenAPI, номер сборки, дату, статус «подтверждён на стенде» для каждого использованного метода. Разные методы Cloud, Server и SDK не объединять в один невалидированный адаптер.

См. [официальные руководства](https://api.iiko.help/docs/guides/), [источники и ограничения](SOURCES.md).
