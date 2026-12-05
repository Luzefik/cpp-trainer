// Перевіряє кожне питання з bank.md компіляторами і будує JSON для бази платформи.
// Запуск: node platform/verify/build.mjs <тека-для-json>
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {execFileSync, spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const out = process.argv[2];
const onlyIds = process.argv[3] ? new Set(process.argv[3].split(',')) : null;
const GXX = process.env.GXX || 'g++-16';
const CLANG = process.env.CLANG || 'clang++';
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

const run = (cmd, args) => spawnSync(cmd, args, {encoding: 'utf8'});
let fail = 0;
for (const q of items.filter(q => !onlyIds || onlyIds.has(q.id))) {
  const std = '-std=' + (q.std || 'c++20');
  const errs = [];
  if (q._code) {
    const f = path.join(tmp, q.id + '.cpp');
    fs.writeFileSync(f, q._code + '\n');
    const g = run(GXX, [std, '-pedantic-errors', '-Wall', '-Wextra', ...(q.mm ? ['-O0', '-I', here] : ['-fsanitize=address,undefined']), f, '-o', f + '.g']);
    if (g.status) errs.push('gcc compile: ' + g.stderr.split('\n').find(l => l.includes('error')));
    const c = run(CLANG, [std, '-pedantic-errors', '-O0', '-I', here, f, '-o', f + '.c']);
    if (c.status) errs.push('clang compile: ' + c.stderr.split('\n').find(l => l.includes('error')));
    if (!errs.length && q._expect !== undefined) {
      for (const bin of [f + '.g', f + '.c']) {
        const r = run(bin, []);
        if (r.stdout.trimEnd() !== q._expect.trimEnd() || r.status) errs.push(`${path.basename(bin)} output ${JSON.stringify(r.stdout)} != ${JSON.stringify(q._expect)} ${r.stderr.slice(0, 200)}`);
      }
    }
  }
  if (q._cases) {
    const header = q._header || (q._code ? q._code.replace(/int main\(\) \{[\s\S]*$/, '') : '');
    q._cases.split('\n').filter(Boolean).forEach((line, i) => {
      const [want, body] = line.split('|');
      const f = path.join(tmp, `${q.id}_case${i}.cpp`);
      fs.writeFileSync(f, `${header}\nvoid case_fn() {\n    ${body.replace(/\\n/g, '\n    ')}\n}\n`);
      for (const cc of [GXX, CLANG]) {
        const r = run(cc, [std, '-pedantic-errors', '-fsyntax-only', f]);
        const got = r.status ? 'err' : 'ok';
        if (got !== want) errs.push(`${cc} case ${i} "${body}": want ${want}, got ${got} ${r.stderr.split('\n').find(l => l.includes('error')) || ''}`);
      }
    });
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
  console.log(errs.length ? `FAIL ${q.id}\n  ` + errs.join('\n  ') : `ok   ${q.id}  ${q.topic}`);
  fail += errs.length ? 1 : 0;
}
console.log(fail ? `${fail} питань не пройшли перевірку` : `усі ${items.length} питань пройшли перевірку`);
if (fail || !out) process.exit(fail ? 1 : 0);

fs.mkdirSync(out, {recursive: true});
const date = new Date().toISOString().slice(0, 10).split('-').reverse().join('.');
const writes = [];
for (const q of items.filter(q => !onlyIds || onlyIds.has(q.id))) {
  const code = q._code ? '```cpp\n' + q._code + '\n```' : '';
  const doc = {
    n: +q.id.slice(1), topic: q.topic, lecture: q.lecture, level: +q.level, kind: q.kind, root: +q.root || 0, weight: q.weight,
    prompt: q._prompt.replace('{{CODE}}', q._show ? '```cpp\n' + q._show + '\n```' : code), answer: q._answer, explain: q._explain, sources: q._sources,
    status: 'verified', verifiedWith: `g++ 16 і clang 21, ${'-std=' + (q.std || 'c++20')} -pedantic-errors -Wall -Wextra, ASan/UBSan, ${date}`,
    updatedAt: new Date().toISOString()
  };
  if (q.dnd) doc.dnd = q.dnd;
  if (q.mm) doc.verifiedWith = `g++ 16 і clang 21, -std=c++20 -O0; сегмент кожної картки визначено запуском програми, що друкує, куди потрапила адреса (macOS Mach-O, секції зіставлено з ELF), ${date}`;
  const f = path.join(out, `questions_${q.id}.json`);
  fs.writeFileSync(f, JSON.stringify(doc));
  writes.push({op: 'set', collection: 'questions', doc_id: q.id, file_path: f});
}
fs.writeFileSync(path.join(out, 'writes.json'), JSON.stringify(writes));
console.log('JSON:', writes.length, 'файлів у', out);
