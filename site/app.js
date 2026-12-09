const select = q => document.querySelector(q);
const menu = select('#menu');
const sidebar = select('#sections');
function toggleMenu(open) {
  sidebar.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.textContent = open ? 'Закрыть' : 'Меню';
}
menu.onclick = () => toggleMenu(!sidebar.classList.contains('open'));
sidebar.onclick = () => toggleMenu(false);
const headings = [...document.querySelectorAll('article h2')];
const toc = [...document.querySelectorAll('.toc a')];
function highlight() {
  const offset = select('header').offsetHeight + 50;
  let active = Math.max(0, headings.findLastIndex(h => h.getBoundingClientRect().top <= offset));
  if (scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight-2) active = toc.length-1;
  toc.forEach((link,i) => {
    if (i===active) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  });
}
addEventListener('scroll', highlight, {passive:true});
highlight();
select('.tabs [aria-current]')?.scrollIntoView({block:'nearest',inline:'center'});

const dialog = select('dialog');
const input = select('input');
const results = select('#results');
let records;
const normalize = s => s.toLowerCase().replaceAll('ё','е');
function render() {
  if (!records) return;
  const query = normalize(input.value.trim());
  const matches = records.filter(([title,body,url]) => query
    ? normalize(title+' '+body).includes(query)
    : !url.includes('#'));
  matches.sort(([a],[b]) => Number(normalize(b).includes(query))-Number(normalize(a).includes(query)));
  results.replaceChildren();
  if (!matches.length) results.textContent = 'Совпадений нет';
  for (const [title, body, url] of matches) {
    const link = document.createElement('a');
    link.href = url;
    link.textContent = title;
    const desc = document.createElement('small');
    const start = Math.max(0, normalize(body).indexOf(query)-35);
    desc.textContent = (start?'…':'') + body.slice(start,start+115) + (body.length>start+115?'…':'');
    link.append(desc);
    results.append(link);
  }
  results.scrollTop = 0;
}
async function openSearch() {
  toggleMenu(false);
  dialog.showModal();
  input.select();
  try {
    records ??= await fetch('search.json').then(res=>res.json());
    render();
  } catch {
    results.textContent = 'Не удалось загрузить поиск. Откройте его ещё раз.';
  }
}
input.oninput = render;
select('#find').onclick = openSearch;
results.onclick = e => { if (e.target.closest('a')) dialog.close(); };
input.onkeydown = e => {
  if (e.key==='Enter') {
    e.preventDefault();
    results.querySelector('a')?.click();
  }
};
addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.code==='KeyK') {
    e.preventDefault();
    openSearch();
  }
  if (e.key==='Escape') toggleMenu(false);
});
