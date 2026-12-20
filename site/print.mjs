// Друковані варіанти іспиту й мідтерму з банку: node site/print.mjs <bankjson> <куди> [дата]
import fs from 'node:fs';
import path from 'node:path';
const [,, bank, out, day = new Date().toISOString().slice(0, 10)] = process.argv;
const here = path.dirname(new URL(import.meta.url).pathname);
const tests = JSON.parse(fs.readFileSync(path.join(decodeURIComponent(here), 'seed', 'tests.json'), 'utf8'));
fs.mkdirSync(out, {recursive: true});
const KINDS = [
  ['exam', 'іспит', 'Іспит C++ (тренувальний)', 'Шкалу взято за зразком мідтерму: в оголошенні про іспит названо лише 15 балів.\n'],
  ['midterm', 'мідтерм', 'Мідтерм C++ (тренувальний)', '']
];
for (const [format, file, name, note] of KINDS) tests.filter(t => t.format === format && t.id !== 't-midterm').sort((a, b) => a.title.localeCompare(b.title)).forEach((t, i) => {
  const qs = t.qids.map(id => JSON.parse(fs.readFileSync(path.join(bank, `questions_${id}.json`), 'utf8')));
  const sum = qs.reduce((s, q) => s + +q.weight, 0), n = i + 1;
  const head = (q, k) => `## №${k + 1}. ${q.topic}  [−${(2 * q.weight).toFixed(2)}…+${(+q.weight).toFixed(2)}]`;
  const v = `C++        Прізвище та ім'я: ____________________        Варіант ${n}\n\n# ${name} — ${qs.length} питань, −${2 * sum}…+${sum} балів\n\nБазовий рівень — до 0; обґрунтоване застосування — додатні бали. Коротко пояснюйте причини. Стандарт C++20; новіші дозволені.\n${note}\n---\n\n` + qs.map((q, k) => head(q, k) + '\n\n' + q.prompt).join('\n\n---\n\n') + '\n';
  const key = `# ${name}, варіант ${n} — ключ\n\nРівень ${t.level}. Кожен підпункт — рівна частка балів питання; помилка коштує вдвічі більше за правильну відповідь.\n\n---\n\n` + qs.map((q, k) => head(q, k) + `\n\n**Відповідь.**\n\n${q.answer.replace(/\s(?=[БВГД]: )/g, '\n').split('\n').map(x => '- ' + x).join('\n')}\n\n${q.explain}\n\n**Джерела:** ${q.sources}`).join('\n\n---\n\n') + '\n';
  fs.writeFileSync(path.join(out, `${day}_${file}_усі-теми_v${n}.md`), v);
  fs.writeFileSync(path.join(out, `${day}_${file}_усі-теми_v${n}_key.md`), key);
  console.log(`${file} ${n}: ${qs.length} питань, ${sum} балів`);
});
