import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';
import { marked } from 'marked';

process.chdir(import.meta.dirname);
const out = '../_site/';
const docs = '../docs/iiko/';
const read = file => readFileSync(file, 'utf8');
const write = (file, data) => writeFileSync(out + file, data);
mkdirSync(out, { recursive: true });
for (const file of ['style.css', 'app.js', '../demo.html', docs+'api-catalog.json', docs+'floor-resource-map.csv']) {
  copyFileSync(file, out + file.split('/').pop());
}
const fonts = 'node_modules/@fontsource-variable/inter/';
for (const set of ['latin', 'cyrillic']) {
  copyFileSync(fonts+`files/inter-${set}-wght-normal.woff2`, out+`${set}.woff2`);
}
copyFileSync(fonts+'LICENSE', out+'inter-license.txt');

const mono = 'node_modules/@fontsource-variable/jetbrains-mono/';
copyFileSync(mono+'files/jetbrains-mono-latin-wght-normal.woff2', out+'mono.woff2');
copyFileSync(mono+'LICENSE', out+'mono-license.txt');

const template = read('../index.html');
const catalog = JSON.parse(read(docs+'api-catalog.json'));
const files = {
  STAFF_ATTENDANCE: 'staff', DEPOSIT_CARDS: 'cards', ACCOUNTING_INTEGRATIONS: 'integrations',
  CAPABILITIES: 'features', SPECIFICATION: 'spec', AUTOMATION_MATRIX: 'automation',
  FLOOR_ZONES: 'halls', KITCHEN_ONLINE: 'kitchen', SOURCES: 'sources', API_MAP: 'reference'
};
const pages = { index: read('shifts.md'), overview: read('overview.md') };
for (const [file, slug] of Object.entries(files)) pages[slug] = read(docs+file+'.md');

const domains = {
  platform: 'Организации и кассы', menu: 'Меню и цены', orders: 'Заказы и брони',
  staff: 'Сотрудники и смены', loyalty: 'Карты и депозиты', inventory: 'Склад и документы',
  purchasing: 'Закупки', finance: 'Финансы и отчёты', events: 'События'
};
const policy = { read: 'Чтение', service: 'Служебный запрос', controlled_write: 'Запись с подтверждением', restricted_write: 'Ограниченная запись' };
const esc = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const search = [];
for (const [domain, title] of Object.entries(domains)) {
  const methods = catalog.entries.filter(e => e.domain === domain);
  const rows = methods.map(e => {
    search.push([e.path, title+' · '+e.description, `api-${domain}.html#${e.id}`]);
    return `<tr id="${e.id}"><td>${e.httpMethod}</td><td><code>${esc(e.path)}</code></td><td>${esc(e.description)}<br><small>${policy[e.policy]}</small></td></tr>
<tr class="notes"><td colspan="3">${esc(e.notes)} · <a href="${esc(e.source)}">Руководство iiko</a></td></tr>`;
  }).join('\n');
  pages['api-'+domain] = `# ${title}

iikoCloud API · ${catalog.baseUrl}

## Методы

Доступ в Republic предстоит проверить. [Порядок проверки](reference.html#s16)

<table class="methods"><thead><tr><th>Метод</th><th>Путь</th><th>Назначение</th></tr></thead><tbody>
${rows}
</tbody></table>

## Права доступа

Чтение и изменение данных могут использовать один и тот же HTTP-метод POST. Перед записью нужно проверить права сотрудника и согласовать действие с ответственным за участок.

[Скачать каталог методов в JSON](api-catalog.json)`;
}
if (search.length !== catalog.entries.length) throw Error('Добавьте новый раздел API в меню');
const examples = {
  'auth.token':'Получить токен доступа', 'organization.list':'Список организаций',
  'organization.settings':'Настройки организации', 'terminal.group.list':'Группы терминалов',
  'terminal.group.alive':'Проверка связи с кассами'
};
pages.api = `# Карта API iiko

Интерфейсы и методы для Republic и «Империи»

## Интерфейсы iiko

| Интерфейс | Для чего нужен |
|---|---|
| [iikoCloud API](api-platform.html) | Меню, заказы, бронирования и отчёты |
| [iikoServer API](reference.html#s14) | Справочники и документы на сервере ресторана |
| [iikoFront SDK](reference.html#s13) | Работа с кассой и событиями смены |
| [iikoCard](api-loyalty.html) | Карты гостей и программы лояльности |

## Методы iikoCloud

В проекте собрано ${catalog.entries.length} путей. Доступ к ним в Republic ещё предстоит проверить.

| Метод | Путь | Назначение |
|---|---|---|
${catalog.entries.filter(e=>examples[e.id]).map(e=>`| ${e.httpMethod} | [<code>${e.path}</code>](api-platform.html#${e.id}) | ${examples[e.id]} |`).join('\n')}

## Проверка доступа

Проверим, какие организации и кассы видны приложению. Для каждого метода сверим условия лицензии, права и ответ тестовой системы с документацией iiko.

[Полная карта и ограничения](reference.html) · [Скачать каталог в JSON](api-catalog.json)`;

const general = {
  'Внедрение iiko': {overview:'Обзор проекта','index#s1':'Текущий учёт',index:'План внедрения','index#s4':'Проверка результата'},
  'Работа со сменами': {'staff#s1':'Сотрудники и роли','staff#s2':'Начало и конец смены','staff#s4':'Корректировка времени','staff#s6':'Табель','staff#s5':'Расчёт выплат'},
  'Интеграции': {'integrations#s2':'1С','integrations#s4':'ЕГАИС','integrations#s3':'СБИС','integrations#s5':'Честный знак'},
  'Проекты': {cards:'Депозитные карты',halls:'Залы и бронирование',kitchen:'Заказы кухни'}
};
const materials = {'Материалы': {features:'Возможности iiko',automation:'Автоматизация',spec:'Спецификация',sources:'Источники'},'Проекты':general['Проекты']};
const apiNav = {
  'Карта API': {api:'Обзор','reference#s2':'Доступ и права','reference#s16':'Проверка методов',reference:'Полный справочник'},
  'iikoCloud API':Object.fromEntries(Object.entries(domains).map(([id,name])=>['api-'+id,name])),
  'Другие интерфейсы':{'reference#s14':'iikoServer API','reference#s13':'iikoFront SDK','api-loyalty':'iikoCard'}
};
const primary = {overview:'Главная',index:'Документация',api:'API',features:'Материалы',demo:'Демо'};
const tabs = {overview:'Обзор',index:'Учёт смен',cards:'Депозитные карты',integrations:'Интеграции',api:'Карта API'};
const link = (id, name, active) => `<a href="${id.replace(/^[^#]+/, '$&.html')}"${id===active?' aria-current="page"':''}>${name}</a>`;
const links = (items, active) => Object.entries(items).map(([id,label])=>link(id,label,active)).join('');
const plain = html => html.replace(/<[^>]*>/g,'').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
const repo = 'https://github.com/Lotargo/Republic/blob/main/';
for (const [slug, source] of Object.entries(pages)) {
  const api = slug.startsWith('api') || slug==='reference';
  const section = api ? 'api' : Object.hasOwn(materials['Материалы'],slug) ? 'features' : slug==='overview' ? 'overview' : 'index';
  const menu = api ? apiNav : section==='features' ? materials : general;
  const headings = [];
  const md = source.replace(/^#{2,5} \d+(\.\d+)*\.? /gm, s=>s.split(' ')[0]+' ')
    .replace(/```mermaid[^]*?```/g,'')
    .replace(/^### Модель событий\s*(?=###)/gm,'');
  const article = marked.parse(md)
    .replace(/href="([A-Z_]+)\.md(#[^"]+)?"/g,(_,name,hash)=>`href="${files[name]}.html${hash?'#s14':''}"`)
    .replaceAll('href="../../pilots/floor-map/"','href="pilots/floor-map/"')
    .replaceAll('href="../../',`href="${repo}`)
    .replace(/<h2>(.*?)<\/h2>/g,(_,label)=>{
      headings.push(plain(label));
      return `<h2 id="s${headings.length}">${label}</h2>`;
    })
    .replace(/<table\b[^]*?<\/table>/g,t=>`<div class="table">${t}</div>`);
  const title = plain(article.match(/<h1>(.*?)<\/h1>/)[1]);
  article.split(/<h2 [^>]+>/).forEach((part,i)=>{
    search.push([i ? headings[i-1] : title, plain(part).slice(0,2000), slug+'.html'+(i?'#s'+i:'')]);
  });
  const slots = {
    title:esc(title),slug,article,primary:links(primary,section),
    tabs:links(tabs,api?'api':slug==='staff'?'index':slug),
    sections:Object.entries(menu).map(([heading,items])=>`<h3>${heading}</h3>${links(items,slug)}`).join(''),
    toc:headings.map((label,i)=>link('#s'+(i+1),esc(label), '#s1')).join('')
  };
  write(slug+'.html',template.replace(/{{(\w+)}}/g,(_,key)=>slots[key]));
}
write('search.json',JSON.stringify(search));
console.log(Object.keys(pages).length,'pages,',catalog.entries.length,'API paths');
