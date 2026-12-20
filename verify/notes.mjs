// Перевіряє конспекти notes/*.md і (з --inject) вбудовує їх в index.html.
// Запуск: node verify/notes.mjs [--only=slug] [--inject]
// Код: ```cpp run  — повна програма; наступний блок ```out має збігтися з виводом дослівно
//      ```cpp      — оголошення рівня файлу, лише компіляція;  ```cpp fn — інструкції в тілі функції
//      параметри: std=c++23, gcc (лише GCC), refl (рефлексія C++26, лише GCC), nosan (без санітайзерів),
//      noubsan (без UBSan: GCC 16 на macOS падає з ним на bad_variant_access / bad_any_cast; Clang ASan+UBSan той самий код проходить)
//      ```cpp mod run — кілька файлів, розділених рядками «// файл: ім'я»; збираються по черзі з -fmodules (лише GCC)
//      рядок із «// ✗» має НЕ компілюватися (кожен окремо); рядок із «// ⚠» — UB: компілюється, але не виконується
// Джерела: рядок «@ 29: назва слайда; 16: назва» звіряється з текстом PDF у ../lectures.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import {spawnSync, execFile} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '..');
const dir = path.join(root, 'notes'), lec = path.join(root, '..', 'lectures');
const only = (process.argv.find(a => a.startsWith('--only=')) || '').slice(7);
const GXX = process.env.GXX || 'g++-16', CLANG = process.env.CLANG || 'clang++';
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'notes-'));
const run = (c, a) => spawnSync(c, a, {encoding: 'utf8', timeout: 60000});
// Компіляції йдуть паралельно (JOBS); успішні результати кешуються за вмістом коду, прапорців і версією компілятора.
const JOBS = +process.env.JOBS || 6, waitq = [];
let active = 0;
const slot = () => active < JOBS ? (active++, Promise.resolve()) : new Promise(r => waitq.push(r));
const free = () => { const n = waitq.shift(); if (n) n(); else active--; };
async function runA(c, a, opt = {}) {
  await slot();
  try {
    return await new Promise(res => execFile(c, a, {encoding: 'utf8', timeout: 120000, ...opt}, (e, stdout, stderr) => res({status: e ? (typeof e.code === 'number' ? e.code : 1) : 0, stdout, stderr: stderr || (e && !stderr ? String(e.message) : '')})));
  } finally { free(); }
}
const VER = {};
for (const c of [process.env.GXX || 'g++-16', process.env.CLANG || 'clang++']) VER[c] = run(c, ['--version']).stdout.split('\n')[0];
const cacheFile = path.join(os.tmpdir(), 'cpp-notes-cache.json');
let cache = {};
try { if (!process.argv.includes('--fresh')) cache = JSON.parse(fs.readFileSync(cacheFile, 'utf8')); } catch (e) { /* кешу ще немає */ }
const hit = (...k) => { const h = crypto.createHash('sha1').update(k.join('\0')).digest('hex'); return {h, v: cache[h]}; };
async function syntax(cc, flags, code) { // → {status, stderr}
  const k = hit('syn', VER[cc], flags.join(' '), code);
  if (k.v) return k.v;
  const f = path.join(tmp, k.h + '.cpp');
  fs.writeFileSync(f, code);
  const r = await runA(cc, [...flags, '-pedantic-errors', '-fsyntax-only', f]);
  return cache[k.h] = {status: r.status, stderr: r.status ? errLine(r) : ''};
}
async function exec(cc, flags, code) { // → {build?, status, stdout, stderr}
  const k = hit('run', VER[cc], flags.join(' '), code);
  if (k.v) return k.v;
  const f = path.join(tmp, k.h + '.cpp'), exe = path.join(tmp, k.h + '.out');
  fs.writeFileSync(f, code);
  const c = await runA(cc, [...flags, '-pedantic-errors', '-O0', f, '-o', exe]);
  if (c.status) return {build: errLine(c)};
  const r = await runA(exe, []), out = {status: r.status, stdout: r.stdout, stderr: (r.stderr || '').slice(0, 300)};
  if (!r.status) cache[k.h] = out;
  return out;
}
async function modules(body) { // кілька файлів модуля
  const k = hit('mod', VER[GXX], body);
  if (k.v) return k.v;
  const d = path.join(tmp, k.h);
  fs.mkdirSync(d, {recursive: true});
  const parts = body.split(/^\/\/ файл: (.+)$/m).slice(1), files = [];
  for (let i = 0; i < parts.length; i += 2) { const n = parts[i].trim(); fs.writeFileSync(path.join(d, n), parts[i + 1]); files.push(n); }
  const base = ['-std=c++20', '-fmodules', '-x', 'c++'];
  for (const n of files) { const c = await runA(GXX, [...base, '-c', n, '-o', n + '.o'], {cwd: d}); if (c.status) return {build: n + ': ' + errLine(c)}; }
  const l = await runA(GXX, [...files.map(n => n + '.o'), '-o', 'app'], {cwd: d});
  if (l.status) return {build: errLine(l)};
  const r = await runA(path.join(d, 'app'), []), out = {status: r.status, stdout: r.stdout, stderr: r.stderr};
  if (!r.status) cache[k.h] = out;
  return out;
}
const INC = ['algorithm','any','array','atomic','cassert','chrono','concepts','condition_variable','coroutine','cstddef','cstdint','cstring','deque','expected','format','functional','future','iomanip','iostream','iterator','limits','list','map','memory','mutex','new','numeric','optional','ranges','set','span','sstream','stdexcept','string','string_view','thread','tuple','type_traits','typeinfo','unordered_map','utility','variant','vector'].map(x => `#include <${x}>`).join('\n') + '\n';

const norm = s => s.toLowerCase().replace(/[’ʼ`']/g, "'").replace(/[”“«»"]/g, '').replace(/[–—−]/g, '-').replace(/[^\p{L}\p{N}<>:+'&*#=.\-]+/gu, '');
const lecText = {};
function lecture(n) {
  if (lecText[n] === undefined) {
    const f = fs.readdirSync(lec).find(f => f.startsWith(`cpp1_lecture${n}_`) && f.endsWith('.pdf'));
    lecText[n] = f ? norm(run('pdftotext', [path.join(lec, f), '-']).stdout) : '';
  }
  return lecText[n];
}
const errLine = r => (r.stderr || '').split('\n').find(l => /error|ERROR/.test(l)) || (r.stderr || '').slice(0, 300);

const notes = [];
let bad = 0, nrun = 0, ncomp = 0, nbad = 0, ncite = 0;
for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.md')).sort()) {
  const slug = f.replace(/^\d+-|\.md$/g, '');
  const src = fs.readFileSync(path.join(dir, f), 'utf8').replace(/\r/g, '');
  const cut = src.indexOf('\n---\n');
  const meta = Object.fromEntries(src.slice(0, cut).split('\n').filter(Boolean).map(l => { const i = l.indexOf(':'); return [l.slice(0, i).trim(), l.slice(i + 1).trim()]; }));
  const body = src.slice(cut + 5).trim();
  notes.push({slug, ...meta, body});
  if (only && slug !== only) continue;
  const errs = [];
  if ((body.match(/^:::\w/gm) || []).length !== (body.match(/^:::\s*$/gm) || []).length) errs.push('незакритий блок :::');
  if (!/^:::sum/m.test(body)) errs.push('немає підсумку');
  for (const m of body.matchAll(/^@ (.+)$/gm)) for (const c of m[1].split(';')) {
    const k = c.match(/^\s*([\d-]+):\s*(.+?)\s*$/);
    if (!k) { errs.push('джерело: ' + c); continue; }
    ncite++;
    if (!lecture(k[1]).includes(norm(k[2]))) errs.push(`немає в лекції ${k[1]}: «${k[2]}»`);
  }
  const blocks = [...body.matchAll(/^```(\w*)([^\n]*)\n([\s\S]*?)^```/gm)];
  const jobs = [];
  blocks.forEach((b, i) => {
    if (b[1] !== 'cpp') return;
    const opt = b[2].trim().split(/\s+/), std = '-std=' + ((opt.find(o => o.startsWith('std=')) || (opt.includes('refl') ? 'std=c++26' : 'std=c++20')).slice(4));
    const flags = [std, ...(opt.includes('refl') ? ['-freflection'] : [])];
    const ccs = opt.includes('gcc') || opt.includes('refl') ? [GXX] : [GXX, CLANG];
    const L = b[3].split('\n'), where = `блок ${i + 1} (${L.find(l => l.trim())?.trim().slice(0, 50)})`;
    const out = blocks[i + 1], want = out && out[1] === 'out' ? out[3].trimEnd() : null;
    const check = (cc, r) => {
      nrun++;
      if (r.build) errs.push(`${where} ${cc} збірка: ${r.build}`);
      else if (r.status || r.stdout.trimEnd() !== want) errs.push(`${where} ${cc}: вивід\n${r.stdout}\n--- очікував\n${want}\n${r.stderr || ''}`);
    };
    if (opt.includes('run') && want === null) { errs.push(where + ': немає блоку out'); return; }
    if (opt.includes('mod')) { jobs.push(modules(b[3]).then(r => check(GXX + ' -fmodules', r))); return; }
    const refl = opt.includes('refl') ? '#include <meta>\n' : '';
    const wrap = ls => INC + refl + (opt.includes('fn') ? `[[maybe_unused]] static void test_fn() {\n${ls.join('\n')}\n}\n` : ls.join('\n') + '\n');
    const ok = L.filter(l => !l.includes('// ✗'));
    for (const cc of ccs) {
      ncomp++;
      jobs.push(syntax(cc, flags, wrap(ok)).then(r => { if (r.status) errs.push(`${where} ${cc}: ${r.stderr}`); }));
      L.forEach((l, j) => {
        if (!l.includes('// ✗')) return;
        nbad++;
        jobs.push(syntax(cc, flags, wrap(L.filter((x, k) => k === j || !x.includes('// ✗')))).then(r => { if (!r.status) errs.push(`${where} ${cc}: мав не скомпілюватися: ${l.trim()}`); }));
      });
      if (opt.includes('run')) jobs.push(exec(cc, [...flags, ...(cc === GXX && !opt.includes('nosan') ? ['-fsanitize=address' + (opt.includes('noubsan') ? '' : ',undefined')] : [])], wrap(ok.filter(l => !l.includes('// ⚠')))).then(r => check(cc, r)));
    }
  });
  await Promise.all(jobs);
  bad += errs.length;
  console.log((errs.length ? 'FAIL ' : 'ok   ') + f + ` — ${body.split(/\s+/).length} слів`);
  errs.forEach(e => console.log('   ' + e));
}
fs.writeFileSync(cacheFile, JSON.stringify(cache));
console.log(`запусків: ${nrun}, компіляцій: ${ncomp}, рядків-помилок: ${nbad}, цитат слайдів: ${ncite}; проблем: ${bad}`);
if (process.argv.includes('--inject')) {
  if (bad) { console.log('не вбудовую: є проблеми'); process.exit(1); }
  const p = path.join(root, 'index.html'), h = fs.readFileSync(p, 'utf8');
  const a = h.indexOf('/*NOTES-START*/'), z = h.indexOf('/*NOTES-END*/');
  if (a < 0 || z < 0) throw new Error('немає міток NOTES');
  fs.writeFileSync(p, h.slice(0, a) + '/*NOTES-START*/\nwindow.CPP_NOTES = ' + JSON.stringify(notes).replace(/</g, '\\u003c') + ';\n' + h.slice(z));
  console.log('вбудовано в index.html');
}
process.exit(bad ? 1 : 0);
