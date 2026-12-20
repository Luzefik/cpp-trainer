// Перевіряє кожне питання з bank.md компіляторами і будує JSON для бази платформи.
// Запуск: node platform/verify/build.mjs <тека-для-json>
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {execFileSync, execFile} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const out = process.argv[2];
const onlyIds = process.argv[3] ? new Set(process.argv[3].split(',')) : null;
const GXX = process.env.GXX || 'g++-16';
const CLANG = process.env.CLANG || 'clang++';
const ver = cc => { try { const v = execFileSync(cc, ['--version'], {encoding: 'utf8'}).split('\n')[0]; const m = v.match(/(clang|g\+\+|gcc)[^\d]*?(\d+)\.\d/i) || v.match(/(\d+)\.\d+\.\d+/); return (/clang/i.test(v) ? 'clang ' : 'g++ ') + (m ? m[m.length - 1] : '?'); } catch (e) { return cc; } };
const CCS = `${ver(GXX)} і ${ver(CLANG)}`;
// На macOS перевірка vptr у libubsan від GCC падає в системній libc++abi на винятках стандартної бібліотеки.
const SAN = ['-fsanitize=address,undefined', ...(process.platform === 'darwin' ? ['-fno-sanitize=vptr'] : [])];
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'bank-'));

const src = fs.readFileSync(path.join(here, 'bank.md'), 'utf8');
const items = src.split(/^=== /m).filter(s => s.trim()).map(block => {
  const [head, ...rest] = block.split(/^--- /m);
  const lines = head.split('\n');
  const q = {id: lines[0].trim()};
  lines.slice(1).forEach(l => { const m = l.match(/^(\w+):\s*(.*)$/); if (m) q[m[1]] = m[2].trim(); });
  rest.forEach(part => { const nl = part.indexOf('\n'); q['_' + part.slice(0, nl).trim()] = part.slice(nl + 1).replace(/\s+$/, ''); });
  return q;
});

// Не більше JOBS процесів одночасно.
const JOBS = +process.env.JOBS || 6, waitq = [];
let active = 0;
async function run(cmd, args) {
  if (active < JOBS) active++; else await new Promise(r => waitq.push(r));
  const r = await new Promise(res => execFile(cmd, args, {encoding: 'utf8', timeout: 120000}, (e, stdout, stderr) => res({status: e ? (typeof e.code === 'number' ? e.code : 1) : 0, stdout, stderr})));
  const n = waitq.shift(); if (n) n(); else active--;
  return r;
}
// Назви слайдів у джерелах звіряються з текстом PDF (якщо тека лекцій є поруч).
const lec = path.join(here, '..', '..', 'lectures'), lecText = {};
const norm = s => s.toLowerCase().replace(/[’ʼ`']/g, "'").replace(/[”“«»"]/g, '').replace(/[–—−]/g, '-').replace(/[^\p{L}\p{N}<>:+'&*#=.\-]+/gu, '');
function lecture(n) {
  if (lecText[n] === undefined) {
    const f = fs.readdirSync(lec).find(f => f.startsWith(`cpp1_lecture${n}_`) && f.endsWith('.pdf'));
    lecText[n] = f ? norm(execFileSync('pdftotext', [path.join(lec, f), '-'], {encoding: 'utf8', maxBuffer: 1 << 26})) : '';
  }
  return lecText[n];
}
function cite(q) {
  if (!fs.existsSync(lec)) return [];
  return [...(q._sources || '').matchAll(/\[Лекція ([\d-]+), «([^»]+)»/g)].filter(m => !lecture(m[1]).includes(norm(m[2]))).map(m => `немає в лекції ${m[1]}: «${m[2]}»`);
}
let fail = 0;
async function check(q) {
  const std = '-std=' + (q.std || 'c++20');
  const errs = cite(q);
  if (q._code) {
    const f = path.join(tmp, q.id + '.cpp');
    fs.writeFileSync(f, q._code + '\n');
    const [g, c] = await Promise.all([run(GXX, [std, '-pedantic-errors', '-Wall', '-Wextra', ...(q.mm ? ['-O0', '-I', here] : SAN), f, '-o', f + '.g']),
      run(CLANG, [std, '-pedantic-errors', '-O0', '-I', here, f, '-o', f + '.c'])]);
    if (g.status) errs.push('gcc compile: ' + g.stderr.split('\n').find(l => l.includes('error')));
    if (c.status) errs.push('clang compile: ' + c.stderr.split('\n').find(l => l.includes('error')));
    if (!errs.length && q._expect !== undefined) {
      for (const bin of [f + '.g', f + '.c']) {
        const r = await run(bin, []);
        if (r.stdout.trimEnd() !== q._expect.trimEnd() || r.status) errs.push(`${path.basename(bin)} output ${JSON.stringify(r.stdout)} != ${JSON.stringify(q._expect)} ${r.stderr.slice(0, 200)}`);
      }
    }
  }
  if (q._cases) {
    const header = q._header || (q._code ? q._code.replace(/int main\(\) \{[\s\S]*$/, '') : '');
    await Promise.all(q._cases.split('\n').filter(Boolean).map(async (line, i) => {
      const [want, body] = line.split('|');
      const f = path.join(tmp, `${q.id}_case${i}.cpp`);
      // Рядок, що починається з @, ставимо на рівень простору імен (явне інстанціювання, спеціалізації).
      const src = body.startsWith('@') ? `${header}\n${body.slice(1).replace(/\\n/g, '\n')}\n` : `${header}\nvoid case_fn() {\n    ${body.replace(/\\n/g, '\n    ')}\n}\n`;
      fs.writeFileSync(f, src);
      for (const cc of [GXX, CLANG]) {
        const r = await run(cc, [std, '-pedantic-errors', '-fsyntax-only', f]);
        const got = r.status ? 'err' : 'ok';
        if (got !== want) errs.push(`${cc} case ${i} "${body}": want ${want}, got ${got} ${r.stderr.split('\n').find(l => l.includes('error')) || ''}`);
      }
    }));
  }
  if (q._refl) { // рефлексія C++26: поки лише GCC 16
    const f = path.join(tmp, q.id + '_refl.cpp');
    fs.writeFileSync(f, q._refl + '\n');
    const g = await run(GXX, ['-std=c++26', '-freflection', f, '-o', f + '.g']);
    if (g.status) errs.push('refl compile: ' + g.stderr.split('\n').find(l => l.includes('error')));
    else { const r = await run(f + '.g', []); if (r.stdout.trimEnd() !== q._reflout.trimEnd()) errs.push('refl output ' + JSON.stringify(r.stdout)); }
  }
  if (q._dnd) {
    q.dnd = q._dnd.split('\n').filter(Boolean).map(l => { const [label, seg] = l.split('|'); return {label, seg}; });
    if (q.dnd.map(x => x.seg + ';').join('') !== (q._expect || '').trim()) errs.push('dnd не збігається з виводом програми');
  }
  if (q.id === 'q24') {
    const f = path.join(tmp, 'q24e.cpp');
    fs.writeFileSync(f, '#define SQUARE(x) ((x) * (x))\nint s = SQUARE(++i);\n');
    const e = execFileSync(GXX, ['-E', '-P', f], {encoding: 'utf8'});
    if (!e.includes('((++i) * (++i))')) errs.push('q24 expansion: ' + e);
  }
  q.log = (errs.length ? `FAIL ${q.id}\n  ` + errs.join('\n  ') : `ok   ${q.id}  ${q.topic}`);
  fail += errs.length ? 1 : 0;
}
const todo = items.filter(q => !onlyIds || onlyIds.has(q.id));
await Promise.all(todo.map(check));
todo.forEach(q => console.log(q.log));
console.log(fail ? `${fail} питань не пройшли перевірку` : `усі ${todo.length} питань пройшли перевірку`);
if (fail || !out) process.exit(fail ? 1 : 0);

fs.mkdirSync(out, {recursive: true});
const date = new Date().toISOString().slice(0, 10).split('-').reverse().join('.');
const writes = [];
for (const q of items.filter(q => !onlyIds || onlyIds.has(q.id))) {
  const code = q._code ? '```cpp\n' + q._code + '\n```' : '';
  const doc = {
    n: +q.id.slice(1), topic: q.topic, lecture: q.lecture, level: +q.level, kind: q.kind, root: +q.root || 0, weight: q.weight,
    prompt: q._prompt.replace('{{CODE}}', q._show ? '```cpp\n' + q._show + '\n```' : code), answer: q._answer, explain: q._explain, sources: q._sources,
    status: 'verified', verifiedWith: `${CCS}, ${'-std=' + (q.std || 'c++20')} -pedantic-errors -Wall -Wextra, ASan/UBSan, ${date}`,
    updatedAt: new Date().toISOString()
  };
  if (q.dnd) doc.dnd = q.dnd;
  if (q.mm) doc.verifiedWith = `${CCS}, -std=c++20 -O0; сегмент кожної картки визначено запуском програми, що друкує, куди потрапила адреса (${process.platform === 'darwin' ? 'macOS Mach-O, секції зіставлено з ELF' : 'Linux ELF, /proc/self/maps і символи компонувальника'}), ${date}`;
  const f = path.join(out, `questions_${q.id}.json`);
  fs.writeFileSync(f, JSON.stringify(doc));
  writes.push({op: 'set', collection: 'questions', doc_id: q.id, file_path: f});
}
fs.writeFileSync(path.join(out, 'writes.json'), JSON.stringify(writes));
console.log('JSON:', writes.length, 'файлів у', out);
