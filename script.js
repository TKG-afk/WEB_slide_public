const byId = id => document.getElementById(id);
const list = byId('catalog');
const status = byId('status');
const category = byId('category');
const grade = byId('grade');
const query = byId('query');
const sort = byId('sort');

async function init() {
  const response = await fetch('./catalog.json');
  if (!response.ok) throw Error('catalog');
  const entries = (await response.json()).filter(row => /^[0-9]{8}_[a-z0-9][a-z0-9_-]{0,63}$/.test(row.id));
  for (const [key, select] of [['category', category], ['grade', grade]]) {
    for (const value of [...new Set(entries.map(row => row[key]).filter(Boolean))].sort()) {
      select.add(new Option(value, value));
    }
  }
  function render() {
    const keyword = query.value.normalize('NFKC').trim().toLowerCase();
    const rows = entries.filter(row =>
      (!category.value || row.category === category.value) &&
      (!grade.value || row.grade === grade.value) &&
      [row.title, row.category, row.grade].join(' ').normalize('NFKC').toLowerCase().includes(keyword));
    rows.sort((a, b) => b[sort.value].localeCompare(a[sort.value]));
    status.textContent = rows.length ? rows.length + '件の教材' : '該当する教材はありません';
    list.replaceChildren(...rows.map(row => {
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = './slides/' + row.id + '/';
      const image = new Image();
      image.src = link.href + 'thumbnail.png';
      image.alt = '';
      image.loading = 'lazy';
      const title = document.createElement('h2');
      title.textContent = row.title;
      link.append(image, title);
      const detail = document.createElement('p');
      detail.textContent = [row.grade, row.category, row.pages + '枚'].join(' ・ ');
      const dates = document.createElement('p');
      dates.textContent = '作成 ' + row.created + ' ／ 更新 ' + row.updated;
      item.append(link, detail, dates);
      return item;
    }));
  }
  query.addEventListener('input', render);
  for (const select of [category, grade, sort]) select.addEventListener('change', render);
  render();
}
init().catch(() => { status.textContent = '教材一覧を読み込めませんでした。'; });
