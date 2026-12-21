// Збирає статичну версію тренажера для GitHub Pages у docs/index.html.
// Запуск (з теки platform):
//   node verify/build.mjs /шлях/до/bankjson     — перевірити банк компіляторами і зібрати JSON
//   node site/build.mjs /шлях/до/bankjson [шлях/до/CLAUDE.md]
// Що відрізняється від версії в Claude:
//   • банк, правила, корені помилок і тести вбудовано в сторінку — лише читання;
//   • «Мої помилки» й нотатки зберігаються в localStorage цього браузера;
//   • немає загальної статистики, списку «що додати», журналу змін і перевірки відповідей через Claude.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..');
const bankDir = process.argv[2];
// Правила: явний шлях, інакше site/rules.md з репозиторію, інакше ../CLAUDE.md.
const claudeMd = process.argv[3] || [path.join(here, 'rules.md'), path.join(root, '..', 'CLAUDE.md')].find(f => fs.existsSync(f));
if (!bankDir) { console.error('вкажіть теку з questions_qNN.json'); process.exit(1); }

const NUMF = ['n', 'level', 'root'];
const clean = d => {
  const o = {...d};
  delete o.by;
  NUMF.forEach(k => { if (o[k] !== undefined && o[k] !== '' && !isNaN(+o[k])) o[k] = +o[k]; });
  return o;
};

// Питання: q01–q08 із seed, решта — з перевіреного компіляторами bank.md.
const questions = JSON.parse(fs.readFileSync(path.join(here, 'seed', 'q01-q08.json'), 'utf8')).map(clean);
for (const f of fs.readdirSync(bankDir).filter(f => /^questions_q\d+\.json$/.test(f))) {
  const id = f.match(/q\d+/)[0];
  questions.push(clean({id, ...JSON.parse(fs.readFileSync(path.join(bankDir, f), 'utf8'))}));
}
questions.sort((a, b) => a.n - b.n);
const ids = new Set(questions.map(q => q.id));
if (ids.size !== questions.length) throw new Error('повторювані id питань');

const tests = JSON.parse(fs.readFileSync(path.join(here, 'seed', 'tests.json'), 'utf8'));
for (const t of tests) for (const q of t.qids) if (!ids.has(q)) throw new Error(`тест ${t.id}: немає питання ${q}`);

// Правила й корені помилок — з CLAUDE.md.
const md = fs.readFileSync(claudeMd, 'utf8');
const parts = md.split(/^## /m);
const intro = parts[0].replace(/^# .*\n/, '').trim();
const spec = [{id: 's00', order: 0, title: 'Про тренажер', body: intro}].concat(parts.slice(1).map((p, i) => {
  const nl = p.indexOf('\n');
  return {id: 's' + String(i + 1).padStart(2, '0'), order: i + 1, title: p.slice(0, nl).trim(), body: p.slice(nl + 1).replace(/\n---\s*$/, '').trim()};
}));
const s9 = parts.find(p => p.startsWith('9.'));
const roots = s9.split('\n').filter(l => /^\| \d+ \|/.test(l)).map(l => {
  const c = l.split('|').slice(1, -1).map(x => x.trim());
  return {id: 'r' + c[0].padStart(2, '0'), n: +c[0], title: c[1], idea: c[2], where: c[3]};
});
if (roots.length < 20) throw new Error('не знайшов таблицю §9');

const DATA = {questions, spec, roots, tests, todo: [], activity: []};

// Сторінка.
let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const rep = (a, b) => {
  const n = html.split(a).length - 1;
  if (n !== 1) throw new Error(`очікував рівно 1 входження (${n}): ${a.slice(0, 70)}`);
  html = html.replace(a, () => b);
};
rep('<title>Тренажер C++ УКУ</title>', '<title>Тренажер C++ (неофіційний)</title>');
rep('<meta name="claude:viewport-fit-sides" content="cover">\n', '');
rep('Спільний банк тренувальних питань до опитувань і мідтерму курсу «Сучасний C++», УКУ. Кожне питання з ключем має пройти перевірку компілятором.',
    'Неофіційний студентський тренажер до опитувань, мідтерму й іспиту курсу «Сучасний C++» (УКУ). Не є матеріалом викладача. Кожне питання з ключем пройшло перевірку компіляторами GCC і Clang.');
rep('      <a href="#allstats">Загальна статистика</a>\n', '');
rep('      <a href="#todo">Що додати</a>\n', '');
rep('      <a href="#log">Зміни</a>\n', '');
rep('Пояснення «чому» перевіряє Claude.', 'Після відповіді відкрийте ключ і чесно оцініть себе.');
rep('Напишіть відповідь і коротке «чому» — Claude окремо перевірить відповідь і пояснення за правилами курсу. Результати йдуть у ваш приватний аналіз помилок, а знеособлено — у загальну статистику (вимикається на вкладці «Загальна статистика»).',
    'Напишіть відповідь і коротке «чому», потім відкрийте ключ і оцініть себе. Результати йдуть в аналіз помилок, який зберігається лише в цьому браузері.');
rep('🔒 Цей розділ бачите лише ви. Інші учасники й власник платформи його не бачать.',
    '🔒 Дані цього розділу зберігаються лише у вашому браузері (localStorage) і нікуди не надсилаються. В іншому браузері чи на іншому пристрої їх не буде.');
rep("'Режим перегляду: попросіть власника дати вам доступ на редагування, щоб додавати питання.'",
    "'Статична версія: банк питань лише для читання, ваш прогрес зберігається тільки в цьому браузері.'");
rep(", [open, 'задач «що додати»']", '');

const json = JSON.stringify(DATA).replace(/</g, '\\u003c');
const shim = `<script id="static-data" type="application/json">${json}</script>
<script>
// Заміна claude.use() для статичного хостингу: дані з вбудованого JSON, особисте — у localStorage.
(() => {
  const DATA = JSON.parse(document.getElementById('static-data').textContent);
  const LS = 'cppTrainer:';
  const listeners = {};
  const qsnap = docs => ({docs: docs.map(d => ({id: d.id, exists: true, data: () => { const {id, ...r} = d; return r; }})), size: docs.length, empty: !docs.length});
  const refused = () => Promise.reject(Object.assign(new Error('Статична версія: лише читання'), {code: 'not_granted'}));
  const read = k => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch (e) { return null; } };
  function docRef(col, id) {
    const priv = col.startsWith('data/users/');
    const key = LS + col + '/' + id;
    const ds = () => { const v = read(key); return {id, exists: !!v, data: () => v}; };
    const notify = () => (listeners[key] || []).forEach(f => f(ds()));
    return {
      id,
      onSnapshot(ok) { (listeners[key] = listeners[key] || []).push(ok); setTimeout(() => ok(ds()), 0); return () => {}; },
      get: () => Promise.resolve(ds()),
      set(d) { if (!priv) return refused(); localStorage.setItem(key, JSON.stringify(d)); notify(); return Promise.resolve(); },
      update(d) { if (!priv) return refused(); localStorage.setItem(key, JSON.stringify({...(read(key) || {}), ...d})); notify(); return Promise.resolve(); },
      delete() { if (!priv) return refused(); localStorage.removeItem(key); notify(); return Promise.resolve(); }
    };
  }
  function colRef(col) {
    const api = {
      orderBy: () => api, limit: () => api, where: () => api,
      onSnapshot(ok) { setTimeout(() => ok(qsnap(DATA[col] || [])), 0); return () => {}; },
      get: () => Promise.resolve(qsnap(DATA[col] || [])),
      add: () => Promise.resolve({id: 'local'}),
      doc: id => docRef(col, id || ('d' + Date.now().toString(36)))
    };
    return api;
  }
  const caps = {
    db: {collection: colRef, doc: p => { const i = p.lastIndexOf('/'); return docRef(p.slice(0, i), p.slice(i + 1)); }},
    user: {id: async () => 'local', can: async () => false, profiles: async () => ({})},
    downloads: {save: ({filename, data}) => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([data], {type: 'text/markdown;charset=utf-8'}));
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
      return Promise.resolve();
    }}
  };
  window.claude = {use: n => Promise.resolve(caps[n] || null)};
})();
</script>
`;
// Шім ставимо перед основним скриптом сторінки (другим <script>), після шаблонів.
const mainAt = html.indexOf('<script>\n{\nconst $ = s =>');
if (mainAt < 0) throw new Error('не знайшов основний скрипт');
html = html.slice(0, mainAt) + shim + html.slice(mainAt);

const doc = `<!doctype html>
<html lang="uk">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="description" content="Неофіційний тренажер з C++20: конспекти лекцій, тести за темами, варіанти іспиту, ключі з поясненнями, перевіреними компілятором.">
</head>
<body>
${html}
</body>
</html>
`;
const outDir = path.join(root, 'docs');
fs.mkdirSync(outDir, {recursive: true});
fs.writeFileSync(path.join(outDir, 'index.html'), doc);
fs.writeFileSync(path.join(outDir, '.nojekyll'), '');
// Окрема сторінка з автоперевіркою опитувань до лаб.
fs.copyFileSync(path.join(root, 'site', 'opytuvannya.html'), path.join(outDir, 'opytuvannya.html'));
console.log(`docs/index.html: ${questions.length} питань, ${spec.length} розділів правил, ${roots.length} коренів, ${tests.length} тестів, ${(doc.length / 1024).toFixed(0)} КБ`);
