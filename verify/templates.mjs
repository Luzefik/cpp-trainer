// Компілює й запускає кожен варіант кожного шаблону (1..SEEDS) у GCC і Clang,
// звіряє вивід з відповіддю, яку рахує шаблон, і вбудовує templates.js у сторінку.
// Запуск: node platform/verify/templates.mjs [--inject]
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {spawn} from 'node:child_process';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const TPL = createRequire(import.meta.url)('./templates.js');
const GXX = process.env.GXX || 'g++-16';
const CLANG = process.env.CLANG || 'clang++';
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'tpl-'));
const only = process.argv.find(a => a.startsWith('--only='))?.slice(7);

const sh = (cmd, args) => new Promise(res => {
  const p = spawn(cmd, args); let out = '', err = '';
  p.stdout.on('data', d => out += d); p.stderr.on('data', d => err += d);
  p.on('close', code => res({code, out, err}));
});
async function pool(jobs, n) {
  const res = []; let i = 0;
  await Promise.all(Array.from({length:n}, async () => { while (i < jobs.length) { const k = i++; res[k] = await jobs[k](); } }));
  return res;
}

async function check(t, seed) {
  const q = TPL.build(t, seed);
  const base = path.join(tmp, `${t.id}_${seed}`);
  const errs = [];
  fs.writeFileSync(base + '.cpp', q.run.code + '\n');
  const common = ['-std=' + q.std, '-pedantic-errors', '-Wall', '-Wextra', '-I', here, base + '.cpp'];
  const san = q.run.mm ? ['-O0'] : ['-fsanitize=address,undefined'];
  for (const [cc, extra, bin] of [[GXX, san, base + '.g'], [CLANG, ['-O0'], base + '.c']]) {
    const c = await sh(cc, [...common, ...extra, '-o', bin]);
    if (c.code) { errs.push(`${cc}: ${c.err.split('\n').find(l => l.includes('error'))}`); continue; }
    const r = await sh(bin, []);
    if (r.code || r.out.trimEnd() !== q.run.expect.trimEnd()) errs.push(`${path.basename(bin)}: got ${JSON.stringify(r.out.trimEnd())} want ${JSON.stringify(q.run.expect)} ${r.err.slice(0, 160)}`);
  }
  if (q.dnd && q.dnd.map(x => x.seg + ';').join('') !== q.run.expect) errs.push('dnd не збігається з перевіреним виводом');
  for (const [i, b] of q.bad.entries()) {
    const f = `${base}_bad${i}.cpp`;
    fs.writeFileSync(f, `${b.head}\nvoid case_fn() {\n    ${b.body}\n}\n`);
    for (const cc of [GXX, CLANG]) {
      const r = await sh(cc, ['-std=' + q.std, '-pedantic-errors', '-fsyntax-only', f]);
      if (!r.code) errs.push(`${cc}: "${b.body}" компілюється, а має бути помилка`);
    }
  }
  return {t:t.id, seed, errs, answer:q.answer};
}

const jobs = [];
for (const t of TPL.list) if (!only || t.id === only) for (let s = 1; s <= TPL.SEEDS; s++) jobs.push(() => check(t, s));
const res = await pool(jobs, Math.max(4, os.cpus().length));
let bad = 0;
for (const t of TPL.list) {
  const rs = res.filter(x => x.t === t.id); if (!rs.length) continue;
  const fails = rs.filter(x => x.errs.length);
  const uniq = new Set(rs.map(x => x.answer)).size;
  console.log(`${fails.length ? 'FAIL' : 'ok  '} ${t.id.padEnd(9)} ${rs.length - fails.length}/${rs.length} варіантів, різних відповідей: ${uniq}`);
  fails.slice(0, 3).forEach(f => console.log(`     seed ${f.seed}: ${f.errs.join(' | ')}`));
  bad += fails.length;
}
console.log(bad ? `${bad} варіантів не пройшли` : `усі ${res.length} варіантів пройшли перевірку`);
if (!bad && process.argv.includes('--inject')) {
  const page = path.join(here, '..', 'index.html');
  const html = fs.readFileSync(page, 'utf8');
  const js = fs.readFileSync(path.join(here, 'templates.js'), 'utf8').replace(/<\/script/gi, '<\\/script');
  const next = html.replace(/\/\*TEMPLATES-BEGIN\*\/[\s\S]*?\/\*TEMPLATES-END\*\//, () => `/*TEMPLATES-BEGIN*/\n${js}\n/*TEMPLATES-END*/`);
  if (next === html && !html.includes('/*TEMPLATES-BEGIN*/')) { console.log('у сторінці немає маркерів TEMPLATES-BEGIN/END'); process.exit(1); }
  fs.writeFileSync(page, next);
  console.log('шаблони вбудовано в index.html');
}
process.exit(bad ? 1 : 0);
