// Шаблони питань з випадковими параметрами. Один і той самий файл:
//  - вбудовується в сторінку платформи (між маркерами TEMPLATES-BEGIN / TEMPLATES-END);
//  - використовується verify/templates.mjs, який компілює й запускає КОЖЕН варіант 1..SEEDS.
// Сторінка показує лише варіанти з номерами 1..SEEDS, тобто лише перевірені компілятором.
(function (root) {
const SEEDS = 40;
function mulberry(a) {
  return () => {
    a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
const hash = s => [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
const pick = (r, a) => a[Math.floor(r() * a.length)];
const int = (r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
const shuffle = (r, a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const sample = (r, a, k) => shuffle(r, a).slice(0, k);
const fmtG = v => Number.isInteger(v) ? String(v) : String(Number(v.toPrecision(6)));
const tbl = (head, rows) => `| ${head.join(' | ')} |\n|${head.map(() => '---').join('|')}|\n` + rows.map(r => `| ${r.join(' | ')} |`).join('\n');
const LONG = ['the quick brown fox jumps over the lazy dog', 'memory map question with a long text', 'this text is longer than any SSO buffer', 'heap allocated characters live elsewhere'];
const SHORT = ['abc', 'hi', 'ok', 'cpp'];

// Обчислення цілочисельного виразу з + - * / і дужками (для макросів).
function evalExpr(s) {
  const t = s.match(/\d+|[-+*/()]/g); let i = 0;
  const prim = () => { const x = t[i++]; if (x === '(') { const v = sum(); i++; return v; } return +x; };
  const prod = () => { let v = prim(); while (t[i] === '*' || t[i] === '/') { const o = t[i++]; const w = prim(); v = o === '*' ? v * w : Math.trunc(v / w); } return v; };
  const sum = () => { let v = prod(); while (t[i] === '+' || t[i] === '-') { const o = t[i++]; const w = prod(); v = o === '+' ? v + w : v - w; } return v; };
  return sum();
}

const T = [];

T.push({id:'order', topic:'Класи та час життя', root:1, level:2, kind:'Що виведе', weight:'0.5', lecture:'11', sources:'[Лекція 11, «Список ініціалізації»] — «ініціалізація членів … в порядку їх оголошення в класі», [Лекція 11, «Деструктори»], https://en.cppreference.com/w/cpp/language/constructor',
make(r) {
  const names = sample(r, ['x', 'y', 'z', 'u', 'v', 'w', 'm', 'n'], 3);
  const decl = shuffle(r, names); let init = shuffle(r, names);
  if (init.join() === decl.join()) init = init.slice().reverse();
  const body = pick(r, ['|', 'B', '!']), own = r() < 0.5, mark = pick(r, ['#', '%']);
  const L = n => n.toUpperCase();
  const code = `#include <iostream>
struct Tag {
    char c;
    explicit Tag(char ch) : c(ch) {
        std::cout << c;
    }
    ~Tag() {
        std::cout << '~' << c;
    }
};
struct Box {
${decl.map(n => `    Tag ${n};`).join('\n')}
    Box() : ${init.map(n => `${n}('${L(n)}')`).join(', ')} {
        std::cout << '${body}';
    }${own ? `
    ~Box() {
        std::cout << '${mark}';
    }` : ''}
};
int main() {
    Box b;
}`;
  const rev = decl.slice().reverse();
  const out = decl.map(L).join('') + body + (own ? mark : '') + rev.map(n => '~' + L(n)).join('');
  const wrong = init.map(L).join('') + body + (own ? mark : '') + init.slice().reverse().map(n => '~' + L(n)).join('');
  return {show:code, ask:'Конструктори й деструктори не кидають виключень.\n\n**А.** Що виведе програма?\n**Б.** Чому повідомлення конструкторів полів ідуть саме в такому порядку?',
    answer:`А: ${out}. Б: поля конструюються в порядку оголошення в класі (${decl.join(', ')}), а не в порядку списку ініціалізації; знищуються у зворотному порядку.`,
    explain:`**Чому.** Поля оголошено в порядку \`${decl.join(', ')}\`, тому вони конструюються саме так, хоч у списку ініціалізації стоїть \`${init.join(', ')}\`. Далі виконується тіло конструктора (\`${body}\`). ${own ? `Під час знищення спершу виконується тіло \`~Box\` (\`${mark}\`), потім поля` : 'Під час знищення поля'} знищуються у зворотному порядку: \`${rev.join(', ')}\`.\n\n**Типова помилка:** \`${wrong}\` — порядок за списком ініціалізації.`,
    run:{code, expect:out}};
}});

T.push({id:'signed', topic:'Фундаментальні типи та перетворення', root:11, level:2, kind:'Таблиця тип/значення', weight:'0.5', lecture:'16', sources:'[Лекція 16, «Коротко про перетворення типів»] (загально про неявні перетворення; окремого слайда про int + unsigned у лекціях немає), https://en.cppreference.com/w/cpp/language/operator_arithmetic',
make(r) {
  const op = pick(r, ['+', '-']); const A = int(r, 2, 9); const B = op === '+' ? int(r, 1, A - 1) : int(r, 1, 9);
  const Q = pick(r, [2, 4, 5, 8]); let P = int(r, 5, 19); if (P % Q === 0) P++;
  const xv = (2 ** 32 + (op === '+' ? -A + B : -A - B)) % 2 ** 32;
  const show = `int a = -${A};\nunsigned b = ${B};\nauto x = a ${op} b;\nauto y = ${P} / ${Q}.0;\nauto z = ${P} / ${Q};`;
  const code = `#include <iostream>\n#include <type_traits>\nint main() {\n${show.split('\n').map(l => '    ' + l).join('\n')}\n    static_assert(std::is_same_v<decltype(x), unsigned>);\n    static_assert(std::is_same_v<decltype(y), double>);\n    static_assert(std::is_same_v<decltype(z), int>);\n    std::cout << x << ' ' << y << ' ' << z << '\\n';\n}`;
  const y = fmtG(P / Q), z = Math.trunc(P / Q);
  return {show, ask:'Вважайте, що `unsigned int` має 32 біти. Заповніть таблицю.\n\n' + tbl(['Змінна', 'Тип', 'Значення'], [['`x`', '', ''], ['`y`', '', ''], ['`z`', '', '']]),
    answer:`x: unsigned int, ${xv}; y: double, ${y}; z: int, ${z}.`,
    explain:`**Чому.** У \`a ${op} b\` діють звичайні арифметичні перетворення: \`int\` і \`unsigned\` одного рангу, тому \`a\` стає \`unsigned\`: \`-${A}\` → \`2^32 − ${A}\`. Результат \`${op === '+' ? `−${A} + ${B} = −${A - B}` : `−${A} − ${B} = −${A + B}`}\` за модулем \`2^32\` дає \`${xv}\` — це не переповнення і не UB. \`${P} / ${Q}.0\` — дійсне ділення: \`${y}\`. \`${P} / ${Q}\` — цілочисельне, дробова частина відкидається: \`${z}\`.\n\n**Типова помилка:** \`x = ${op === '+' ? B - A : -A - B}\` типу \`int\`.`,
    run:{code, expect:`${xv} ${y} ${z}`}};
}});

T.push({id:'forward', topic:'Посилання, переміщення, forwarding', root:4, level:2, kind:'Що виведе', weight:'0.5', lecture:'29', sources:'[Лекція 29, «Колапс посилань — посилання на посилання»], [Лекція 29, «Perfect forwarding»], https://en.cppreference.com/w/cpp/utility/forward',
make(r) {
  const fwdFirst = r() < 0.5;
  const forms = [['s', 'l'], ['std::string("q")', 'r'], ['std::move(s)', 'r']];
  const calls = [pick(r, forms), pick(r, forms)];
  const body = fwdFirst ? ['use(std::forward<T>(x));', 'use(x);'] : ['use(x);', 'use(std::forward<T>(x));'];
  const code = `#include <iostream>
#include <string>
#include <utility>
void use(const std::string&) {
    std::cout << 'L';
}
void use(std::string&&) {
    std::cout << 'R';
}
template <typename T>
void relay(T&& x) {
    ${body[0]}
    ${body[1]}
}
int main() {
    std::string s = "abc";
    relay(${calls[0][0]});
    std::cout << ' ';
    relay(${calls[1][0]});
}`;
  const o = k => k === 'l' ? 'LL' : (fwdFirst ? 'RL' : 'LR');
  const out = o(calls[0][1]) + ' ' + o(calls[1][1]);
  const Tof = k => k === 'l' ? 'std::string&' : 'std::string';
  return {show:code, ask:`**А.** Що виведе програма?\n**Б.** Який тип \`T\` виводиться у виклику \`relay(${calls[0][0]})\`? Чому виклик \`use(x)\` завжди обирає ту саму перевантажену функцію?`,
    answer:`А: ${out}. Б: T = ${Tof(calls[0][1])}; x — ім'я змінної, отже lvalue, тому use(x) завжди обирає use(const std::string&).`,
    explain:`**Чому.** Для lvalue-аргументу (\`s\`) виводиться \`T = std::string&\`, і \`std::forward<T>(x)\` повертає lvalue → \`L\`. Для rvalue (тимчасовий рядок або \`std::move(s)\`) \`T = std::string\`, \`std::forward<T>(x)\` повертає xvalue → \`R\`. Вираз \`x\` — ім'я, тому завжди lvalue → \`L\`, хоч тип \`x\` може бути \`std::string&&\`. Сам \`std::move(s)\` нічого не переміщує: \`use(std::string&&)\` не забирає вміст.\n\n**Типова помилка:** вважати, що \`use(x)\` для rvalue-аргументу дає \`R\`.`,
    run:{code, expect:out}};
}});

const OVL = {
  long: {"'a'":'int', '3L':'long', '2.5':'amb', '7u':'amb', 'short(1)':'int', 'true':'int', '2.5f':'amb', '1LL':'amb'},
  double: {"'a'":'int', '3L':'amb', '2.5':'double', '7u':'amb', 'short(1)':'int', 'true':'int', '2.5f':'double', '1LL':'amb'}
};
const WHY = {
  "'a'":'char → int — цілочисельне просування, воно має вищий ранг за перетворення', 'short(1)':'short → int — просування', 'true':'bool → int — просування',
  '3L':{long:'точний збіг з f(long)', double:'long → int і long → double — обидва перетворення одного рангу'},
  '2.5':{long:'double → int і double → long — обидва перетворення одного рангу', double:'точний збіг з f(double)'},
  '2.5f':{long:'float → int і float → long — обидва перетворення', double:'float → double — просування з плаваючою комою'},
  '7u':'unsigned → int і unsigned → другий тип — обидва перетворення, не просування', '1LL':'long long → int і long long → другий тип — обидва перетворення'
};
T.push({id:'overload', topic:'Перевантаження та constexpr', root:7, level:3, kind:'Таблиця «перевантаження або причина некоректності»', weight:'1.0', lecture:'07', sources:'[Лекція 07, «Вибір перевантажених функцій»], [Лекція 07, «Неоднозначності»], https://en.cppreference.com/w/cpp/language/overload_resolution',
make(r) {
  const other = pick(r, ['long', 'double']);
  let calls = sample(r, Object.keys(OVL[other]), 4);
  if (!calls.some(c => OVL[other][c] !== 'amb')) calls[0] = "'a'";
  const head = `#include <iostream>\nvoid f(int) {\n    std::cout << "int";\n}\nvoid f(${other}) {\n    std::cout << "${other}";\n}`;
  const okc = calls.filter(c => OVL[other][c] !== 'amb');
  const code = `${head}\nint main() {\n${okc.map((c, i) => (i ? "    std::cout << ' ';\n" : '') + `    f(${c});`).join('\n')}\n}`;
  const res = c => OVL[other][c] === 'amb' ? 'неоднозначно' : 'f(' + OVL[other][c] + ')';
  const why = c => { const w = WHY[c]; return typeof w === 'string' ? w : w[other]; };
  return {show:head, ask:'Розгляньте виклики незалежно. Для кожного вкажіть, яке перевантаження буде обрано, або чому виклик некоректний.\n\n' + tbl(['Виклик', 'Перевантаження або причина некоректності'], calls.map(c => ['`f(' + c + ');`', ''])),
    answer:calls.map(c => `f(${c}) → ${res(c)}`).join('; ') + '.',
    explain:'**Чому.**\n' + calls.map(c => `- \`f(${c})\`: ${res(c)} — ${why(c)}.`).join('\n') + '\n\nНеявні перетворення ранжуються: точний збіг > просування > перетворення. Два кандидати з однаково найкращим рангом дають неоднозначність.\n\n**Типова помилка:** обирати «ближчий за розміром» тип.',
    run:{code, expect:okc.map(c => OVL[other][c]).join(' ')}, bad:calls.filter(c => OVL[other][c] === 'amb').map(c => ({head, body:`f(${c});`}))};
}});

T.push({id:'shared', topic:"Динамічна пам'ять і розумні вказівники", root:12, level:2, kind:'Стан після операції', weight:'0.75', lecture:'31', sources:'[Лекція 31, «std::shared_ptr»], [Лекція 31, «std::weak_ptr»], https://en.cppreference.com/w/cpp/memory/weak_ptr/lock',
make(r) {
  const V = int(r, 1, 9); const live = {p:true}; const free = ['q', 'r', 's', 't'];
  const ops = []; const marks = ['(I)', '(II)', '(III)', '(IV)'];
  const nops = int(r, 3, 4);
  for (let k = 0; k < nops; k++) {
    const owners = Object.keys(live).filter(n => live[n]);
    if (!owners.length) break;
    const kinds = ['copy', 'reset', 'move'].filter(x => x !== 'reset' || owners.length > 1 || k === nops - 1 || r() < 0.3);
    const kind = pick(r, kinds), X = pick(r, owners);
    if (kind === 'copy') { const N = free.shift(); ops.push({line:`auto ${N} = ${X};`}); live[N] = true; }
    else if (kind === 'move') { const N = free.shift(); ops.push({line:`auto ${N} = std::move(${X});`}); live[X] = false; live[N] = true; }
    else { ops.push({line:`${X}.reset();`}); live[X] = false; }
    ops[ops.length - 1].count = Object.values(live).filter(Boolean).length;
    ops[ops.length - 1].owners = Object.keys(live).filter(n => live[n]);
  }
  const a = ops.findIndex(o => o.owners.length);
  const ia = a >= 0 ? a : 0, Y = ops[ia].owners[0] || 'p';
  const ib = Math.min(1, ops.length - 1), ic = ops.length - 1;
  const show = `auto p = std::make_shared<int>(${V});\nstd::weak_ptr<int> w = p;\n` + ops.map((o, i) => o.line.padEnd(26) + '// ' + marks[i]).join('\n');
  const runLines = ops.map((o, i) => '    ' + o.line + (i === ia ? `\n    std::cout << ${Y}.use_count() << ' ';` : '') + (i === ib ? `\n    std::cout << (w.lock() != nullptr) << ' ';` : '') + (i === ic ? `\n    std::cout << (w.lock() != nullptr) << '\\n';` : '')).join('\n');
  const code = `#include <iostream>\n#include <memory>\n#include <utility>\nint main() {\n    auto p = std::make_shared<int>(${V});\n    std::weak_ptr<int> w = p;\n${runLines}\n}`;
  const yn = c => c > 0 ? 'так' : 'ні';
  return {show, ask:`**А.** Яке значення повертає \`${Y}.use_count()\` одразу після ${marks[ia]}?\n**Б.** Чи поверне \`w.lock()\` непорожній вказівник одразу після ${marks[ib]}?\n**В.** Чи поверне \`w.lock()\` непорожній вказівник одразу після ${marks[ic]}? Коротко чому.`,
    answer:`А: ${ops[ia].count}. Б: ${yn(ops[ib].count)}. В: ${yn(ops[ic].count)} — ${ops[ic].count ? 'об\'єктом ще володіє ' + ops[ic].owners.join(', ') : 'власників не лишилося, об\'єкт знищено'}.`,
    explain:`**Чому.** \`use_count\` рахує лише \`shared_ptr\`-власників; \`weak_ptr\` не рахується. Копіювання додає власника, \`reset()\` прибирає, переміщення передає володіння (джерело стає порожнім, лічильник не змінюється). Власники після кожного кроку:\n` + ops.map((o, i) => `- ${marks[i]} \`${o.line}\` → ${o.owners.length ? o.owners.join(', ') : 'нікого'} (${o.count})`).join('\n') + `\n\n\`w.lock()\` повертає непорожній \`shared_ptr\`, доки є хоч один власник.\n\n**Типова помилка:** рахувати \`weak_ptr\` у \`use_count\` або вважати, що \`std::move\` додає власника.`,
    run:{code, expect:`${ops[ia].count} ${ops[ib].count ? 1 : 0} ${ops[ic].count ? 1 : 0}`}};
}});

T.push({id:'macro', topic:'Препроцесор', root:15, level:2, kind:'Значення + чому', weight:'0.5', lecture:'08', sources:'[Лекція 08, «Макроси з аргументами»], https://en.cppreference.com/w/cpp/preprocessor/replace',
make(r) {
  const op = pick(r, ['+', '*']); const M = op === '+' ? pick(r, ['TWICE', 'DOUBLE']) : pick(r, ['SQUARE', 'SQ']);
  const K = int(r, 2, 5), N = int(r, 2, 5);
  const form = pick(r, [['K * M(N)', `${N}`], ['M(N) * K', `${N}`], ['K - M(N)', `${N}`], ['M(N + K)', `${N} + ${K}`]]);
  const arg = form[1];
  const expr = form[0].replace('K', K).replace(/M\([^)]*\)/, `${M}(${arg})`);
  const naive = form[0].replace('K', K).replace(/M\([^)]*\)/, `${arg} ${op} ${arg}`);
  const fixed = form[0].replace('K', K).replace(/M\([^)]*\)/, `((${arg}) ${op} (${arg}))`);
  const v1 = evalExpr(naive), v2 = evalExpr(fixed);
  const code = `#include <iostream>\n#define ${M}(x) x ${op} x\n#define ${M}_OK(x) ((x) ${op} (x))\nint main() {\n    int r = ${expr};\n    int ok = ${expr.replace(M + '(', M + '_OK(')};\n    std::cout << r << ' ' << ok << '\\n';\n}`;
  return {show:`#define ${M}(x) x ${op} x\nint r = ${expr};`, ask:'**А.** На що розгорнеться ініціалізатор `r` і яке значення отримає `r`?\n**Б.** Виправте макрос дужками. Яким тоді буде значення `r`?',
    answer:`А: ${naive}, r = ${v1}. Б: #define ${M}(x) ((x) ${op} (x)), r = ${v2}.`,
    explain:`**Чому.** Препроцесор підставляє текст: \`${expr}\` → \`${naive}\`. Далі діють звичайні пріоритети операторів, тому \`r = ${v1}\`. Дужки навколо кожного \`x\` і навколо всього тіла дають \`${fixed}\` = ${v2}. Навіть виправлений макрос обчислює аргумент двічі; без цього недоліку — \`constexpr auto ${M.toLowerCase()}(auto x)\`.\n\n**Типова помилка:** рахувати макрос як функцію: ${v2}.`,
    run:{code, expect:`${v1} ${v2}`}};
}});

T.push({id:'optional', topic:'my_optional (лаби 3–4)', root:9, level:2, kind:'Кількість викликів + результат', weight:'1.0', lecture:'лаба 3', std:'c++23', sources:'[Лекція 31, «Доступ до збереженого значення – 2»], [Лекція 31, «C++23»] (and_then, transform), https://en.cppreference.com/w/cpp/utility/optional/and_then, https://en.cppreference.com/w/cpp/utility/optional/value_or',
make(r) {
  const emptyO = r() < 0.5, V = int(r, 2, 9), D = int(r, 10, 19), cEmpty = r() < 0.35, C = int(r, 1, 5), k = int(r, 1, 3);
  const body = `    std::optional<int> o${emptyO ? '' : ' = ' + V};\n    int r = o ? deref(o) : o.value_or(${D});\n    std::optional<int> c${cEmpty ? '' : ' = ' + C};\n    int n = 0;\n    auto f = [&n](int x) {\n        ++n;\n        return std::optional<int>(x * 2);\n    };\n    auto d = c${'.and_then(f)'.repeat(k)};`;
  const head = `#include <iostream>\n#include <optional>\nint calls = 0;\nint deref(const std::optional<int>& o) {\n    ++calls;\n    return *o;\n}\nint main() {\n${body}`;
  const code = head + `\n    std::cout << r << ' ' << calls << ' ' << n << ' ' << d.has_value() << ' ' << d.value_or(-1) << '\\n';\n}`;
  const rv = emptyO ? D : V, cl = emptyO ? 0 : 1, n = cEmpty ? 0 : k, dv = cEmpty ? null : C * 2 ** k;
  return {show:head + '\n}', ask:'`and_then` — з C++23; для лаби контракт такий самий, як у `std::optional`.\n\n**А.** Значення `r` і скільки разів викликано `deref`?\n**Б.** Значення `n` і що містить `d`?',
    answer:`А: r = ${rv}, deref викликано ${cl} раз${cl ? '' : 'ів'}. Б: n = ${n}, d ${dv === null ? 'порожній' : 'містить ' + dv}.`,
    explain:`**Чому.** \`o\` ${emptyO ? 'порожній, тому умова хибна й обчислюється лише `value_or(' + D + ')`; `deref` не викликається' : 'має значення ' + V + ', тому обчислюється лише гілка `deref(o)` — один виклик'}: \`?:\` обчислює рівно одну гілку. \`and_then\` за наявного значення викликає \`f\` один раз і повертає її результат, на порожньому — не викликає \`f\` і повертає порожній \`optional\`. ${cEmpty ? '`c` порожній, тож жодного виклику: n = 0.' : `Ланцюжок: ${C}` + Array.from({length:k}, (_, i) => ' → ' + C * 2 ** (i + 1)).join('') + `, викликів ${k}.`}\n\n**Типова помилка:** «обидві гілки \`?:\` обчислюються» або «and_then на порожньому все одно викликає f».`,
    run:{code, expect:`${rv} ${cl} ${n} ${dv === null ? 0 : 1} ${dv === null ? -1 : dv}`}};
}});

const EXC = {logic_error:'exception', runtime_error:'exception', out_of_range:'logic_error', invalid_argument:'logic_error', overflow_error:'runtime_error', exception:null};
const isA = (t, h) => { for (let x = t; x; x = EXC[x]) if (x === h) return true; return false; };
const chain = t => { const c = []; for (let x = t; x; x = EXC[x]) c.push(x); return c.join(' → '); };
T.push({id:'catch', topic:'Виключення і RAII', root:0, level:2, kind:'Що виведе', weight:'0.5', lecture:'18', sources:'[Лекція 18, «Ієрархії виключень»], [Лекція 18, «Стандартні виключення»], https://en.cppreference.com/w/cpp/error/exception',
make(r) {
  const th = pick(r, ['out_of_range', 'invalid_argument', 'overflow_error', 'runtime_error', 'logic_error']);
  let hs = sample(r, Object.keys(EXC), 3);
  if (!hs.some(h => isA(th, h))) hs[2] = 'exception';
  const first = hs.find(h => isA(th, h));
  const code = `#include <iostream>\n#include <stdexcept>\nint main() {\n    try {\n        throw std::${th}("err");\n    }${hs.map(h => ` catch (const std::${h}&) {\n        std::cout << "${h}";\n    }`).join('')}\n    std::cout << '\\n';\n}`;
  return {show:code, ask:'Що виведе програма? Коротко поясніть, чому спрацьовує саме цей обробник.',
    answer:`${first} — перший за порядком обробник, тип якого є базовим для std::${th} (або збігається з ним).`,
    explain:`**Чому.** Ієрархія: \`${chain(th)}\`. Обробники перевіряються **згори донизу**, і спрацьовує перший, що підходить, а не найточніший. ${hs.map(h => `\`${h}\` — ${isA(th, h) ? 'підходить' : 'не підходить'}`).join('; ')}.\n\n**Типова помилка:** обирати найточніший обробник, як у перевантаженні функцій.`,
    run:{code, expect:first}};
}});

const LIT = [{t:'2', ty:'int', v:2}, {t:'7', ty:'int', v:7}, {t:'4L', ty:'long', v:4}, {t:'3.5', ty:'double', v:3.5}, {t:'1.5', ty:'double', v:1.5}, {t:'5u', ty:'unsigned int', v:5}];
T.push({id:'deduce', topic:'Шаблони', root:0, level:2, kind:'Таблиця «коректно? / T / значення»', weight:'1.0', lecture:'17', sources:'[Лекція 17, «Шаблон функції — приклад»], [Лекція 17, «Складніші випадки виведення типів»], https://en.cppreference.com/w/cpp/language/template_argument_deduction',
make(r) {
  const head = 'template <typename T>\nT choose(T a, T b) {\n    return a < b ? b : a;\n}';
  const rows = [0, 1, 2].map(() => {
    const a = pick(r, LIT), b = pick(r, LIT); const ex = r() < 0.35 ? pick(r, ['int', 'double', 'long']) : null;
    const call = `choose${ex ? '<' + ex + '>' : ''}(${a.t}, ${b.t})`;
    const ok = !!ex || a.ty === b.ty, T = ex || a.ty;
    const cv = x => T === 'double' ? x.v : Math.trunc(x.v);
    const val = ok ? (T === 'double' ? fmtG(Math.max(cv(a), cv(b))) : String(Math.max(cv(a), cv(b)))) : '';
    return {call, ok, T, val, a, b, ex};
  });
  const okr = rows.filter(x => x.ok);
  const code = `#include <iostream>\n${head}\nint main() {\n${okr.map((x, i) => (i ? "    std::cout << ' ';\n" : '') + `    std::cout << ${x.call};`).join('\n')}\n    std::cout << '\\n';\n}`;
  return {show:head, ask:'Рядки розглядайте незалежно.\n\n' + tbl(['Виклик', 'Синтаксично коректний?', 'T', 'Значення'], rows.map(x => ['`auto v = ' + x.call + ';`', '', '', ''])),
    answer:rows.map(x => `${x.call}: ${x.ok ? `так, T = ${x.T}, ${x.val}` : 'ні'}`).join('; ') + '.',
    explain:'**Чому.**\n' + rows.map(x => `- \`${x.call}\`: ${x.ex ? `T задано явно (\`${x.ex}\`), виведення немає, аргументи перетворюються до \`${x.ex}\`${x.ex !== 'double' && (x.a.ty === 'double' || x.b.ty === 'double') ? ' (дробова частина відкидається)' : ''}` : x.ok ? `з обох аргументів виводиться \`${x.T}\`` : `з першого аргументу виводиться \`${x.a.ty}\`, з другого — \`${x.b.ty}\`: суперечливе виведення, неявні перетворення під час виведення не застосовуються`}.`).join('\n') + '\n\n**Типова помилка:** вважати, що `choose(2, 3.5)` виведе `T = double`.',
    run:{code, expect:okr.map(x => x.val).join(' ')}, bad:rows.filter(x => !x.ok).map(x => ({head, body:`auto v = ${x.call};`}))};
}});

T.push({id:'accum', topic:'Алгоритми STL (лаба 10)', root:0, level:2, kind:'Таблиця тип/значення', weight:'0.5', lecture:'24', sources:'окремого слайда про std::accumulate у лекціях немає (лише приклад у Лекції 27); [Лекція 24, «Алгоритми, що не модифікують послідовність:»], https://en.cppreference.com/w/cpp/algorithm/accumulate',
make(r) {
  const vals = sample(r, [0.5, 0.75, 1.25, 1.5, 2.25, 0.25, 2.5], int(r, 3, 4));
  let acc = 0; const steps = []; for (const v of vals) { const s = acc + v; acc = Math.trunc(s); steps.push(`${acc - (acc - Math.trunc(s))} ← ${fmtG(s)}`); }
  const sum = vals.reduce((a, b) => a + b, 0);
  const show = `std::vector<double> d{${vals.join(', ')}};\nauto s1 = std::accumulate(d.begin(), d.end(), 0);\nauto s2 = std::accumulate(d.begin(), d.end(), 0.0);`;
  const code = `#include <iostream>\n#include <numeric>\n#include <type_traits>\n#include <vector>\nint main() {\n${show.split('\n').map(l => '    ' + l).join('\n')}\n    static_assert(std::is_same_v<decltype(s1), int>);\n    std::cout << s1 << ' ' << s2 << '\\n';\n}`;
  return {show, ask:'Вкажіть тип і значення `s1` та `s2`. Чому вони різні?',
    answer:`s1: int, ${acc}; s2: double, ${fmtG(sum)}. Тип акумулятора — тип початкового значення; з 0 кожна часткова сума обрізається до int.`,
    explain:`**Чому.** \`accumulate\` робить \`acc = acc + *it\`, де \`acc\` має тип третього аргументу. З \`0\` (int): ${vals.map(v => fmtG(v)).join(', ')} → часткові суми обрізаються до int: ${steps.map(s => s.split(' ← ')[0]).join(' → ')}. З \`0.0\` акумулятор \`double\`: ${fmtG(sum)}.\n\n**Типова помилка:** \`s1 = ${Math.trunc(sum)}\` (обрізати лише кінцеву суму).`,
    run:{code, expect:`${acc} ${fmtG(sum)}`}};
}});

// ---------- Карта пам'яті ----------
const MM_INTRO = "Платформа: x86-64, Linux/ELF. SSO не використовується, оптимізатор нічого не прибрав. Сегменти: **Stack, Heap, BSS, Data, ReadOnly Data, Text**.";
const MM_WHY = {
  'BSS':'глобальні та статичні об\'єкти без ініціалізатора або з динамічною ініціалізацією (конструктор) лежать у BSS — спершу обнуляються, а конструктор виконується під час запуску',
  'Data':'глобальні та статичні змінні з ненульовим константним ініціалізатором лежать у Data',
  'ReadOnly Data':'константи з константним ініціалізатором і рядкові літерали лежать у ReadOnly Data',
  'Text':'машинний код функцій — у Text',
  'Stack':'локальні (автоматичні) змінні й вказівники — у стеку',
  'Heap':'усе, що виділено new / make_unique або внутрішнім алокатором std::string і std::vector, — у купі'
};
const NAMES = ['total', 'limit', 'title', 'scores', 'table', 'label', 'counter', 'items', 'buf', 'msg', 'name', 'data', 'cache', 'values', 'text', 'hits'];
const fresh = (r, used) => { const n = pick(r, NAMES.filter(x => !used.has(x))); used.add(n); return n; };

T.push({id:'memmap', topic:"Карта пам'яті", root:13, level:2, kind:"Діаграма пам'яті", weight:'1.0', lecture:'04–05', sources:'[Лекція 05, «Керування динамічною памяттю»], [Лекція 06, «Статичні локальні змінні»], [Лекція 06, «Статичні функції та глобальні змінні»] (окремого слайда про сегменти ELF у лекціях немає), https://en.cppreference.com/w/cpp/language/storage_duration',
make(r) {
  const used = new Set(['next_id']);
  const G = [
    n => ({decl:`int ${n};`, rows:[[`\`${n}\``, 'BSS', `&${n}`]]}),
    n => { const k = int(r, 2, 99); return {decl:`int ${n} = ${k};`, rows:[[`\`${n}\``, 'Data', `&${n}`]]}; },
    n => { const k = int(r, 2, 99); return {decl:`const int ${n} = ${k};`, rows:[[`\`${n}\``, 'ReadOnly Data', `&${n}`]]}; },
    n => ({decl:`double ${n}[${int(r, 4, 64)}];`, rows:[[`\`${n}\``, 'BSS', `${n}`]]}),
    n => ({decl:`int ${n}[3] = {${int(r, 1, 9)}, ${int(r, 1, 9)}, ${int(r, 1, 9)}};`, rows:[[`\`${n}\``, 'Data', `${n}`]]}),
    n => { const s = pick(r, SHORT); return {decl:`const char* ${n} = "${s}";`, rows:[[`\`${n}\` (сам вказівник)`, 'Data', `&${n}`], [`символи \`"${s}"\``, 'ReadOnly Data', `${n}`]]}; },
    n => ({decl:`std::string ${n} = "${pick(r, LONG)}";`, rows:[[`об'єкт \`${n}\``, 'BSS', `&${n}`], [`символи \`${n}\``, 'Heap', `${n}.data()`]]}),
    n => ({decl:`std::vector<int> ${n}{${int(r, 1, 9)}, ${int(r, 1, 9)}, ${int(r, 1, 9)}};`, rows:[[`об'єкт \`${n}\``, 'BSS', `&${n}`], [`елементи \`${n}\``, 'Heap', `${n}.data()`]]})
  ];
  const Lc = [
    n => ({decl:`int ${n} = ${int(r, 1, 9)};`, rows:[[`\`${n}\``, 'Stack', `&${n}`]]}),
    n => ({decl:`std::vector<int> ${n}(${int(r, 3, 9)});`, rows:[[`об'єкт \`${n}\``, 'Stack', `&${n}`], [`елементи \`${n}\``, 'Heap', `${n}.data()`]]}),
    n => ({decl:`int* ${n} = new int(${int(r, 1, 9)});`, rows:[[`\`${n}\` (сам вказівник)`, 'Stack', `&${n}`], [`\`*${n}\``, 'Heap', `${n}`]], free:`delete ${n};`}),
    n => { const s = pick(r, SHORT); return {decl:`const char* ${n} = "${s}";`, rows:[[`\`${n}\` (сам вказівник)`, 'Stack', `&${n}`], [`символи \`"${s}"\``, 'ReadOnly Data', `${n}`]]}; },
    n => ({decl:`char ${n}[] = "${pick(r, SHORT)}";`, rows:[[`масив \`${n}\``, 'Stack', `${n}`]]}),
    n => ({decl:`std::string ${n} = "${pick(r, LONG)}";`, rows:[[`об'єкт \`${n}\``, 'Stack', `&${n}`], [`символи \`${n}\``, 'Heap', `${n}.data()`]]})
  ];
  const gs = sample(r, G, 3).map(f => f(fresh(r, used)));
  const ls = sample(r, Lc, 3).map(f => f(fresh(r, used)));
  const sn = fresh(r, used), sInit = r() < 0.5, sK = int(r, 1, 99);
  const st = {decl:`static int ${sn}${sInit ? ' = ' + sK : ''};`, rows:[[`\`${sn}\` (static у next_id)`, sInit ? 'Data' : 'BSS', `p_${sn}`]]};
  const fnRow = [['код функції `next_id`', 'Text', 'reinterpret_cast<const void*>(&next_id)']];
  const frees = ls.filter(x => x.free).map(x => '    ' + x.free);
  const show = `#include <string>\n#include <vector>\n${gs.map(g => g.decl).join('\n')}\nint next_id() {\n    ${st.decl}\n    return ++${sn};\n}\nint main() {\n${ls.map(l => '    ' + l.decl).join('\n')}\n    next_id();\n${frees.join('\n')}${frees.length ? '\n' : ''}}`;
  const rows = [...gs.flatMap(g => g.rows), ...st.rows, ...fnRow, ...ls.flatMap(l => l.rows)];
  const code = `#include "where.h"\n#include <iostream>\n#include <string>\n#include <vector>\nconst void* p_${sn} = nullptr;\n${gs.map(g => g.decl).join('\n')}\nint next_id() {\n    ${st.decl}\n    p_${sn} = &${sn};\n    return ++${sn};\n}\nint main() {\n    int anchor = 0;\n    where_stack_ref = &anchor;\n${ls.map(l => '    ' + l.decl).join('\n')}\n    next_id();\n${rows.map(x => `    std::cout << where(${x[2]}) << ';';`).join('\n')}\n${frees.join('\n')}\n}`;
  const segs = [...new Set(rows.map(x => x[1]))];
  return {show, ask:MM_INTRO + ' Для кожного рядка вкажіть сегмент. Для вказівників на папері домалюйте стрілку до того, на що вони вказують.\n\n' + tbl(['Що', 'Сегмент'], rows.map(x => [x[0], ''])),
    answer:rows.map(x => `${x[0].replace(/`/g, '')} — ${x[1]}`).join('; ') + '.',
    explain:'**Чому.**\n' + segs.map(s => `- **${s}**: ${MM_WHY[s]}.`).join('\n') + '\n\nКожен `std::string` чи `std::vector` — це два місця: сам об\'єкт (там, де оголошено) і окремий буфер у купі. Глобальний `std::string` ініціалізується динамічно (конструктором), тому сам об\'єкт — у BSS, а не в Data.\n\n**Типова помилка:** поставити глобальний `std::string` у Data, а символи рядка — разом з об\'єктом.',
    dnd:rows.map(x => ({label:x[0], seg:x[1]})),
    run:{code, expect:rows.map(x => x[1]).join(';') + ';', mm:true}};
}});

T.push({id:'memptr', topic:"Карта пам'яті", root:13, level:3, kind:"Діаграма пам'яті", weight:'1.0', lecture:'04–05', sources:'[Лекція 04, «Вказівник — змінна, що містить адресу іншої змінної»], [Лекція 05, «Вираз new та оператор new»], https://en.cppreference.com/w/cpp/language/storage_duration',
make(r) {
  const used = new Set(['base', 'limit', 'next']);
  const B = int(r, 2, 99), Lm = int(r, 2, 99);
  const P = [
    n => ({decl:`const char* ${n} = "${pick(r, SHORT)}";`, self:'Stack', to:'ReadOnly Data', self_e:`&${n}`, to_e:`${n}`}),
    n => ({decl:`int* ${n} = new int[${int(r, 2, 9)}];`, self:'Stack', to:'Heap', self_e:`&${n}`, to_e:`${n}`, free:`delete[] ${n};`}),
    n => ({decl:`int* ${n} = &base;`, self:'Stack', to:'Data', self_e:`&${n}`, to_e:`${n}`}),
    n => ({decl:`const int* ${n} = &limit;`, self:'Stack', to:'ReadOnly Data', self_e:`&${n}`, to_e:`${n}`}),
    n => ({decl:`int (*${n})(int) = &next;`, self:'Stack', to:'Text', self_e:`&${n}`, to_e:`reinterpret_cast<const void*>(${n})`}),
    n => ({decl:`auto ${n} = std::make_unique<int>(${int(r, 1, 9)});`, self:'Stack', to:'Heap', self_e:`&${n}`, to_e:`${n}.get()`}),
    n => ({decl:`int* ${n} = &anchor;`, self:'Stack', to:'Stack', self_e:`&${n}`, to_e:`${n}`}),
    n => ({decl:`static int* ${n} = &base;`, self:'Data', to:'Data', self_e:`&${n}`, to_e:`${n}`}),
    n => ({decl:`static const char* ${n} = "${pick(r, SHORT)}";`, self:'Data', to:'ReadOnly Data', self_e:`&${n}`, to_e:`${n}`})
  ];
  const ps = sample(r, P, 5).map(f => { const n = fresh(r, used); return {...f(n), n}; });
  const frees = ps.filter(x => x.free).map(x => '    ' + x.free);
  const show = `#include <memory>\nint base = ${B};\nconst int limit = ${Lm};\nint next(int x) {\n    return x + 1;\n}\nint main() {\n    int anchor = 0;\n${ps.map(p => '    ' + p.decl).join('\n')}\n${frees.join('\n')}${frees.length ? '\n' : ''}}`;
  const names = ps.map(p => p.n);
  const code = `#include "where.h"\n#include <iostream>\n#include <memory>\nint base = ${B};\nconst int limit = ${Lm};\nint next(int x) {\n    return x + 1;\n}\nint main() {\n    int anchor = 0;\n    where_stack_ref = &anchor;\n${ps.map(p => '    ' + p.decl).join('\n')}\n${ps.map(p => `    std::cout << where(${p.self_e}) << ';' << where(${p.to_e}) << ';';`).join('\n')}\n${frees.join('\n')}\n}`;
  return {show, ask:MM_INTRO + ' Для кожного вказівника вкажіть, де лежить він сам і в якому сегменті лежить те, на що він вказує (кінець стрілки).\n\n' + tbl(['Вказівник', 'Де лежить сам', 'Куди вказує'], names.map(n => ['`' + n + '`', '', ''])),
    answer:names.map((n, i) => `${n}: сам — ${ps[i].self}, вказує в ${ps[i].to}`).join('; ') + '.',
    explain:'**Чому.** Сам вказівник — звичайна змінна: локальна → Stack, `static` або глобальна з константним ініціалізатором → Data. Куди він вказує, залежить лише від цілі:\n' + ps.map((p, i) => `- \`${names[i]}\` → ${p.to}: ${p.to === 'ReadOnly Data' ? 'рядковий літерал або константа' : p.to === 'Heap' ? 'пам\'ять від new / make_unique' : p.to === 'Text' ? 'код функції' : p.to === 'Data' ? 'глобальна змінна з ініціалізатором' : 'локальна змінна'}.`).join('\n') + '\n\n**Типова помилка:** вважати, що `static` вказівник на купу чи літерал «сам у купі»; або що вказівник на функцію вказує в Data.',
    dnd:ps.flatMap(p => [{label:'`' + p.n + '` (сам вказівник)', seg:p.self}, {label:'те, на що вказує `' + p.n + '`', seg:p.to}]),
    run:{code, expect:ps.map(p => p.self + ';' + p.to + ';').join(''), mm:true}};
}});

T.push({id:'memrec', topic:"Карта пам'яті", root:13, level:3, kind:"Діаграма пам'яті", weight:'1.0', lecture:'05, 11', sources:'[Лекція 05, «Вираз new та оператор new»], [Лекція 06, «Статичні локальні змінні»], https://en.cppreference.com/w/cpp/language/storage_duration',
make(r) {
  const fields = shuffle(r, ['id', 'name', 'marks']);
  const decl = {id:'    int id;', name:'    std::string name;', marks:'    std::vector<int> marks;'};
  const init = f => f === 'id' ? String(int(r, 1, 99)) : f === 'name' ? `"${pick(r, LONG)}"` : `{${int(r, 1, 9)}, ${int(r, 1, 9)}}`;
  const where_ = sample(r, ['global', 'local', 'heap', 'static'], 3);
  const inst = {global:'g_rec', local:'rec', heap:'p', static:'s_rec'};
  const lines = {
    global:`Rec g_rec{${fields.map(init).join(', ')}};`,
    local:`    Rec rec{${fields.map(init).join(', ')}};`,
    heap:`    Rec* p = new Rec{${fields.map(init).join(', ')}};`,
    static:`    static Rec s_rec{${fields.map(init).join(', ')}};`
  };
  const objSeg = {global:'—', local:'Stack', heap:'Heap', static:'—'};
  const acc = w => w === 'heap' ? 'p->' : inst[w] + '.';
  const rows = [];
  for (const w of where_) {
    if (w === 'heap') rows.push(['`p` (сам вказівник)', 'Stack', '&p']);
    // Для глобального/static Rec сам об'єкт: GCC — Data (частково статична ініціалізація), Clang — BSS.
    // Розбіжність компіляторів (§10), тому про об'єкт і його поля тут не питаємо.
    const fs = w === 'global' || w === 'static' ? ['namebuf', 'marksbuf'] : sample(r, ['id', 'nameobj', 'namebuf', 'marksbuf'], 2);
    for (const f of fs) {
      if (f === 'id') rows.push([`\`${acc(w)}id\``, objSeg[w], `&${acc(w)}id`]);
      if (f === 'nameobj') rows.push([`об'єкт \`${acc(w)}name\``, objSeg[w], `&${acc(w)}name`]);
      if (f === 'namebuf') rows.push([`символи \`${acc(w)}name\``, 'Heap', `${acc(w)}name.data()`]);
      if (f === 'marksbuf') rows.push([`елементи \`${acc(w)}marks\``, 'Heap', `${acc(w)}marks.data()`]);
    }
  }
  const struct = `struct Rec {\n${fields.map(f => decl[f]).join('\n')}\n};`;
  const mainLines = ['local', 'heap', 'static'].filter(w => where_.includes(w)).map(w => lines[w]);
  const show = `#include <string>\n#include <vector>\n${struct}\n${where_.includes('global') ? lines.global + '\n' : ''}int main() {\n${mainLines.join('\n')}\n${where_.includes('heap') ? '    delete p;\n' : ''}}`;
  const code = `#include "where.h"\n#include <iostream>\n#include <string>\n#include <vector>\n${struct}\n${where_.includes('global') ? lines.global + '\n' : ''}int main() {\n    int anchor = 0;\n    where_stack_ref = &anchor;\n${mainLines.join('\n')}\n${rows.map(x => `    std::cout << where(${x[2]}) << ';';`).join('\n')}\n${where_.includes('heap') ? '    delete p;\n' : ''}}`;
  return {show, ask:MM_INTRO + ' Розгляньте стан одразу перед `delete p` (або перед виходом з `main`). Для кожного рядка вкажіть сегмент.\n\n' + tbl(['Що', 'Сегмент'], rows.map(x => [x[0], ''])),
    answer:rows.map(x => `${x[0].replace(/`/g, '')} — ${x[1]}`).join('; ') + '.',
    explain:`**Чому.** Поля лежать усередині об'єкта \`Rec\`, тому \`id\` і самі об'єкти \`name\`, \`marks\` — там само, де весь \`Rec\`: ${where_.filter(w => w === 'local' || w === 'heap').map(w => `\`${inst[w]}\` — ${objSeg[w]}`).join('; ') || 'тут таких рядків немає'}.${where_.some(w => w === 'global' || w === 'static') ? ` **Розбіжність компіляторів:** сам ${where_.filter(w => w === 'global' || w === 'static').map(w => '`' + inst[w] + '`').join(' і ')} у Clang лежить у BSS (уся ініціалізація динамічна), а GCC кладе його в Data, бо записує ненульове \`id\` статично ще під час компіляції. Тому про сам об'єкт тут не питаємо.` : ''} Символи \`std::string\` і елементи \`std::vector\` завжди в окремому буфері в купі, хоч би де лежав сам об'єкт. Вказівник \`p\` — локальна змінна в стеку, а \`*p\` — у купі.\n\n**Типова помилка:** покласти поля статичного чи глобального \`Rec\` у Data або «весь рядок разом з об'єктом».`,
    dnd:rows.map(x => ({label:x[0], seg:x[1]})),
    run:{code, expect:rows.map(x => x[1]).join(';') + ';', mm:true}};
}});

// ---------- Вказівники й масиви (Лекція 04) ----------
const ind = s => s.split('\n').map(l => '    ' + l).join('\n');
const L04 = '[Лекція 04, «Арифметика вказівників»], [Лекція 04, «Масиви і вказівники»]';

T.push({id:'ptrarith', topic:'Вказівники й масиви', root:0, level:2, kind:'Таблиця «вираз / значення»', weight:'1.0', lecture:'04',
sources:L04 + ', [Лекція 04, «Ініціалізація масивів»], https://en.cppreference.com/w/cpp/language/operator_arithmetic#Additive_operators',
make(r) {
  const N = int(r, 6, 8), K = int(r, N - 3, N - 1);
  const init = sample(r, Array.from({length:39}, (_, i) => i + 1), K);
  const a = init.concat(Array(N - K).fill(0));
  const nm = pick(r, ['arr', 'vals', 'data', 'nums']);
  const [P, Q] = pick(r, [['p', 'q'], ['first', 'second'], ['from', 'to'], ['p1', 'p2']]);
  const k = int(r, 2, N - 3); let m = int(r, 0, N - 2); if (m === k) m = k + 1 < N - 1 ? k + 1 : k - 1;
  const d = int(r, 1, N - 1 - k), d2 = int(r, 1, N - 1 - k), j = int(r, 1, k), t = int(r, K - 1, N - 1);
  const pool = [
    {e:`*${P} + ${d}`, v:a[k] + d, why:`\`*${P}\` — це \`${nm}[${k}]\` = ${a[k]}; розіменування має вищий пріоритет, ніж \`+\`, тому до значення додається ${d}`},
    {e:`*(${P} + ${d2})`, v:a[k + d2], why:`\`${P} + ${d2}\` зсуває вказівник на ${d2} елементи → \`${nm}[${k + d2}]\``},
    {e:`${P}[-${j}]`, v:a[k - j], why:`\`${P}[-${j}]\` ≡ \`*(${P} - ${j})\` → \`${nm}[${k - j}]\`; від'ємний індекс коректний, бо елемент лежить у тому самому масиві`},
    {e:`*(${nm} + ${t})`, v:a[t], why:`\`${nm}[${t}]\`${t >= K ? ` — для нього немає ініціалізатора, тому він нульовий` : ''}`},
    {e:`${nm} + ${N} - ${P}`, v:N - k, why:`\`${nm} + ${N}\` — вказівник на позицію за останнім елементом (його можна обчислювати й віднімати, але не розіменовувати); \`${N} − ${k}\``},
    {e:`${Q}[1]`, v:a[m + 1], why:`\`${Q}\` вказує на \`${nm}[${m}]\`, тож \`${Q}[1]\` — це \`${nm}[${m + 1}]\``},
  ];
  const rows = [{e:`${Q} - ${P}`, v:m - k, why:`різниця вказівників на елементи одного масиву — кількість **елементів** між ними: ${m} − ${k}`}].concat(sample(r, pool, 4));
  shuffle(r, rows);
  const show = `int ${nm}[${N}] = {${init.join(', ')}};\nint* ${P} = ${nm} + ${k};\nint* ${Q} = &${nm}[${m}];`;
  const code = `#include <cstddef>\n#include <iostream>\n#include <type_traits>\nint main() {\n${ind(show)}\n    static_assert(std::is_same_v<decltype(${Q} - ${P}), std::ptrdiff_t>);\n${rows.map(x => `    std::cout << (${x.e}) << ' ';`).join('\n')}\n    std::cout << '\\n';\n}`;
  return {show, ask:'Рядки розглядайте незалежно; жоден вираз не змінює змінних.\n\n**А.** Заповніть таблицю.\n\n' + tbl(['Вираз', 'Значення виразу'], rows.map(x => ['`' + x.e + '`', ''])) + `\n\n**Б.** Якого типу вираз \`${Q} - ${P}\` і що означає його значення?`,
    answer:'А: ' + rows.map(x => `${x.e} = ${x.v}`).join('; ') + `. Б: std::ptrdiff_t (знаковий; на x86-64 Linux — long), кількість елементів між вказівниками, а не байтів.`,
    explain:`**Масив:** \`{${a.join(', ')}}\` (${N - K} останні елементи — нулі: ініціалізаторів менше, ніж елементів). \`${P}\` → \`${nm}[${k}]\`, \`${Q}\` → \`${nm}[${m}]\`.\n\n` + rows.map(x => `- \`${x.e}\` = **${x.v}**: ${x.why}.`).join('\n') +
      `\n\nДодавання цілого до вказівника зсуває його на стільки **елементів**, а адреса змінюється на \`n * sizeof(*p)\` байтів. **Розбіжність:** на слайді «Арифметика вказівників» написано \`sizeof(ptr)\` — мається на увазі розмір елемента, \`sizeof(*ptr)\`, бо там же сказано, що вказівник переходить на наступний елемент свого типу.\n\n**Типова помилка:** \`*${P} + ${d}\` читати як \`*(${P} + ${d})\`; вважати, що \`${Q} - ${P}\` дає різницю адрес у байтах.`,
    run:{code, expect:rows.map(x => x.v).join(' ')}};
}});

const ESZ = {short:2, int:4, long:8, double:8};
T.push({id:'arrsize', topic:'Вказівники й масиви', root:0, level:2, kind:'Таблиця «вираз / значення»', weight:'1.0', lecture:'04',
sources:'[Лекція 04, «Доступ до елементів масиву» і наступний слайд — sizeof масиву], [Лекція 06, «Масиви як аргументи функцій»], [Лекція 04, «Спеціалізовані масиви — C-стрічки»], [Лекція 04, «Багатовимірні масиви»], https://en.cppreference.com/w/cpp/language/array#Array-to-pointer_decay',
make(r) {
  const ty = pick(r, Object.keys(ESZ)), s = ESZ[ty];
  const N = int(r, 3, 9), R = int(r, 2, 4), C = int(r, 2, 5), D = int(r, 2, N - 1);
  const [w1, w2] = sample(r, ['cat', 'hello', 'array', 'pointer', 'byte', 'stack', 'heap', 'linker'], 2);
  const pool = [
    {e:'sizeof(data)', v:N * s, why:`масив із ${N} елементів по ${s} байти`},
    {e:'sizeof(data) / sizeof(data[0])', v:N, why:'кількість елементів масиву'},
    {e:'sizeof(ptr)', v:8, why:'розмір самого вказівника, а не масиву'},
    {e:'sizeof(word)', v:w1.length + 1, why:`масив \`char[${w1.length + 1}]\`: ${w1.length} літер і завершальний \`'\\0'\``},
    {e:'std::strlen(word)', v:w1.length, why:'символи до `\'\\0\'`, без нього'},
    {e:'sizeof(text)', v:8, why:'`text` — вказівник, а не масив'},
    {e:'std::strlen(text)', v:w2.length, why:'довжина рядка, на який вказує `text`'},
    {e:'sizeof(grid[0])', v:C * s, why:`\`grid[0]\` — рядок \`${ty}[${C}]\``},
    {e:'sizeof(grid) / sizeof(grid[0])', v:R, why:'кількість рядків (перший вимір)'},
    {e:`reinterpret_cast<char*>(ptr + ${D}) - reinterpret_cast<char*>(ptr)`, v:D * s, why:`\`ptr + ${D}\` зсуває адресу на \`${D} * sizeof(${ty})\` байтів`},
  ];
  const rows = shuffle(r, [{e:'bytes(data)', v:8, why:`параметр \`${ty} items[${N}]\` насправді має тип \`${ty}*\``}].concat(sample(r, pool, 5)));
  const fn = `std::size_t bytes(${ty} items[${N}]) {\n    return sizeof(items);\n}`;
  const body = `${ty} data[${N}] = {};\n${ty}* ptr = data;\nchar word[] = "${w1}";\nconst char* text = "${w2}";\n${ty} grid[${R}][${C}] = {};`;
  const show = `${fn}\nint main() {\n${ind(body)}\n    // ...\n}`;
  const code = `#include <cstddef>\n#include <cstring>\n#include <iostream>\n${fn}\nint main() {\n${ind(body)}\n${rows.map(x => `    std::cout << (${x.e}) << ' ';`).join('\n')}\n    std::cout << '\\n';\n    (void)grid;\n    (void)text;\n}`;
  return {show, ask:'Платформа x86-64 Linux: `short` — 2 байти, `int` — 4, `long` і `double` — 8, вказівник — 8.\n\n**А.** Укажіть значення кожного виразу, обчисленого в `main` після наведених оголошень.\n\n' + tbl(['Вираз', 'Значення'], rows.map(x => ['`' + x.e + '`', ''])) + `\n\n**Б.** Чому \`bytes(data)\` не дорівнює \`sizeof(data)\`? Запропонуйте спосіб передати масив у функцію, не втративши його розмір.`,
    answer:'А: ' + rows.map(x => `${x.e} = ${x.v}`).join('; ') + `. Б: параметр «масив» автоматично стає вказівником (${ty}*), розмір ${N} у ньому ігнорується, а масив під час виклику перетворюється на вказівник на перший елемент; sizeof дає 8. Виправлення: std::span<${ty}> / std::array / посилання на масив ${ty} (&items)[${N}] / передати розмір окремим параметром.`,
    explain:rows.map(x => `- \`${x.e}\` = **${x.v}**: ${x.why}.`).join('\n') +
      `\n\n**Чому.** \`sizeof\` масиву — розмір усіх його елементів у байтах. Але масив неявно перетворюється на вказівник на свій перший елемент (array-to-pointer decay) майже скрізь, а оголошення параметра \`${ty} items[${N}]\` компілятор переписує на \`${ty}* items\` — число ${N} тут лише коментар. GCC навіть попереджає: \`-Wsizeof-array-argument\`. З C++17 для кількості елементів краще \`std::size(data)\` — для вказівника воно просто не скомпілюється.\n\n**Типова помилка:** \`bytes(data) = ${N * s}\`; \`sizeof(word) = ${w1.length}\` (забули \`'\\0'\`); \`sizeof(text) = ${w2.length + 1}\`.`,
    run:{code, expect:rows.map(x => x.v).join(' ')}};
}});

T.push({id:'ptrok', topic:'Вказівники й масиви', root:0, level:2, kind:'Таблиця «синтаксично коректне? / значення»', weight:'1.0', lecture:'04',
sources:'[Лекція 04, «Масиви і вказівники»], [Лекція 04, «Вказівники без типу — void»], [Лекція 04, «Нульовий вказівник в C++11»], [Лекція 04, «Посилання на константи»], [Лекція 04, «Спеціалізовані масиви — C-стрічки»]',
make(r) {
  const nums = sample(r, Array.from({length:30}, (_, i) => i + 2), 4), dv = pick(r, [1.5, 2.5, 3.25, 4.75, 0.5]);
  const w = pick(r, ['text', 'word', 'char', 'byte']), i = int(r, 0, 3), wi = int(r, 0, w.length - 1), cv = int(r, 3, 9);
  const head = `int nums[4] = {${nums.join(', ')}};\nint other[4] = {};\ndouble d = ${dv};\nvoid* vp = &d;`;
  const OK = [
    {s:`int* p = nums + ${i};`, x:'*p', v:nums[i], why:`\`nums + ${i}\` → \`&nums[${i}]\``},
    {s:`long n = &nums[3] - nums;`, x:'n', v:3, why:'різниця вказівників на один масив — кількість елементів між ними'},
    {s:`int x = ${i}[nums];`, x:'x', v:nums[i], why:`\`a[i]\` ≡ \`*(a + i)\` ≡ \`*(i + a)\` ≡ \`i[a]\``},
    {s:'double* dp = static_cast<double*>(vp);', x:'*dp', v:fmtG(dv), why:'`void*` → `double*` лише явним приведенням'},
    {s:`const char* t = "${w}";`, x:`t[${wi}]`, v:w[wi], why:'літерал має тип `const char[N]`, його можна присвоїти `const char*`'},
    {s:`const double& cr = ${cv};`, x:'cr', v:cv, why:'константне посилання можна зв\'язати з тимчасовим `double`, створеним із літерала'},
    {s:'int* e = nums + 4;', x:'e - nums', v:4, why:'вказівник за останній елемент коректний, поки його не розіменовують'},
  ];
  const BAD = [
    {s:`char* s = "${w}";`, why:'літерал має тип `const char[N]`; перетворення в `char*` заборонене з C++11'},
    {s:'nums = other;', why:'масиви не можна присвоювати'},
    {s:'int few[2] = {1, 2, 3};', why:'ініціалізаторів більше, ніж елементів'},
    {s:'double* dp = vp;', why:'`void*` не перетворюється неявно на інші вказівники'},
    {s:'int* s = nums + other;', why:'додавати вказівники заборонено'},
    {s:'int z = nullptr;', why:'`nullptr` не перетворюється на цілі типи'},
    {s:'int& ref;', why:'посилання треба одразу ініціалізувати'},
    {s:`double& rd = ${cv}.5;`, why:'неконстантне lvalue-посилання не зв\'язується з rvalue'},
    {s:'long& lr = nums[0];', why:'тип посилання має збігатися з типом об\'єкта (`int` ≠ `long`)'},
    {s:'*vp = 1.0;', why:'`void*` не можна розіменовувати'},
  ];
  const nok = int(r, 3, 4);
  const rows = shuffle(r, sample(r, OK, nok).map(x => ({...x, ok:true})).concat(sample(r, BAD, 7 - nok).map(x => ({...x, ok:false}))));
  const code = `#include <iostream>\n${head}\nint main() {\n${rows.filter(x => x.ok).map(x => `    {\n        ${x.s}\n        std::cout << (${x.x}) << ' ';\n    }`).join('\n')}\n    std::cout << '\\n';\n}`;
  return {show:head, ask:'Наведені оголошення — глобальні. Кожен рядок таблиці — окрема інструкція в тілі функції після них; рядки розглядайте незалежно. Для синтаксично коректних укажіть значення виразу з третього стовпця, для некоректних — коротко чому.\n\n' +
      tbl(['Інструкція', 'Синтаксично коректна?', 'Вираз', 'Значення виразу / чому ні'], rows.map(x => ['`' + x.s + '`', '', x.ok ? '`' + x.x + '`' : '—', ''])),
    answer:rows.map(x => `${x.s} — ${x.ok ? `так, ${x.x} = ${x.v}` : 'ні: ' + x.why.replace(/`/g, '')}`).join('; ') + '.',
    explain:rows.map(x => `- \`${x.s}\` — ${x.ok ? `**так**, \`${x.x}\` = **${x.v}**: ${x.why}` : `**ні**: ${x.why}`}.`).join('\n') +
      '\n\n**Перевірено:** коректні рядки скомпільовано й запущено, некоректні дають помилку компіляції в GCC і Clang з `-std=c++20 -pedantic-errors`. Без `-pedantic-errors` GCC пропускає `char* s = "…"` лише з попередженням — але стандарт це забороняє.\n\n**Типова помилка:** вважати, що масив можна присвоїти як вказівник, а `void*` — неявно перетворити, як у C.',
    run:{code, expect:rows.filter(x => x.ok).map(x => x.v).join(' ')}, bad:rows.filter(x => !x.ok).map(x => ({head, body:x.s}))};
}});

// ---------- Ініціалізація (Лекція 28) ----------
T.push({id:'init', topic:'Ініціалізація: агрегати, звуження', root:23, level:2, kind:'Таблиця «синтаксично коректне? / значення»', weight:'1.0', lecture:'28',
sources:'[Лекція 28, «Види ініціалізації – шпаргалка»], [Лекція 28, «Узагальнюючи — 1»], [Лекція 13, «explicit-конструктори»], https://en.cppreference.com/w/cpp/language/list_initialization#Narrowing_conversions',
make(r) {
  const [S, F1, F2] = pick(r, [['Pt', 'x', 'y'], ['Item', 'id', 'price'], ['Cell', 'row', 'weight'], ['Probe', 'tag', 'level']]);
  const [M] = pick(r, [['Meter'], ['Celsius'], ['Count'], ['Grams']]);
  const A = int(r, 2, 9), B = pick(r, [0.5, 1.5, 2.25, 0.75]), Cn = int(r, 2, 9), E = pick(r, [2.5, 3.7, 7.9, 4.2]);
  const head = `struct ${S} {\n    int ${F1};\n    double ${F2};\n};\nclass ${M} {\npublic:\n    explicit ${M}(int v) : v_(v) {\n    }\n    int get() const {\n        return v_;\n    }\nprivate:\n    int v_;\n};`;
  const OK = [
    {s:'int b{};', x:'b', v:0, why:'`{}` — ініціалізація значенням: нуль'},
    {s:`${S} p{${A}, ${B}};`, x:`p.${F2}`, v:fmtG(B), why:'агрегатна ініціалізація за порядком полів; конструктор не потрібен'},
    {s:`${S} h{${A}};`, x:`h.${F2}`, v:0, why:'поля без ініціалізатора в агрегатній ініціалізації — нулі'},
    {s:`${S} z{};`, x:`z.${F1}`, v:0, why:'`{}` для агрегата — усі поля нулі'},
    {s:`${M} m(${Cn});`, x:'m.get()', v:Cn, why:'пряма ініціалізація — `explicit` не заважає'},
    {s:`${M} n{${Cn}};`, x:'n.get()', v:Cn, why:'пряма list-ініціалізація — `explicit` не заважає'},
    {s:`int t(${E});`, x:'t', v:Math.trunc(E), why:'круглі дужки дозволяють звуження: дробова частина відкидається'},
    {s:`double w{${A}};`, x:'w', v:A, why:'`int` → `double` для константи, що точно представляється, — не звуження'},
    {s:`char ch{${65 + A}};`, x:'ch', v:String.fromCharCode(65 + A), why:'константа вміщується в `char` — не звуження'},
  ];
  const BAD = [
    {s:`${M} q = ${Cn};`, why:'копіювальна ініціалізація не може викликати `explicit`-конструктор'},
    {s:`${M} q2 = {${Cn}};`, why:'копіювальна list-ініціалізація теж не може викликати `explicit`-конструктор'},
    {s:`int k{${E}};`, why:'звуження `double` → `int` у фігурних дужках заборонене'},
    {s:`${S} e{${A}, ${B}, ${Cn}};`, why:'ініціалізаторів більше, ніж полів'},
    {s:`unsigned u{-${A}};`, why:'від\'ємна константа не вміщується в `unsigned` — звуження'},
    {s:'char c{300};', why:'300 не вміщується в `char` (−128…127) — звуження'},
    {s:`${S} f = ${A};`, why:'агрегат не ініціалізується одним `int` без фігурних дужок'},
  ];
  const nok = int(r, 4, 5), rows = shuffle(r, sample(r, OK, nok).map(x => ({...x, ok:true})).concat(sample(r, BAD, 7 - nok).map(x => ({...x, ok:false}))));
  const code = `#include <iostream>\n${head}\nint main() {\n${rows.filter(x => x.ok).map(x => `    {\n        ${x.s}\n        std::cout << (${x.x}) << ' ';\n    }`).join('\n')}\n    std::cout << '\\n';\n}`;
  return {show:head, ask:'Кожен рядок таблиці — окреме оголошення в тілі функції після наведених класів; рядки розглядайте незалежно. Для синтаксично коректних укажіть значення виразу з третього стовпця, для некоректних — коротко чому.\n\n' +
      tbl(['Оголошення', 'Синтаксично коректне?', 'Вираз', 'Значення виразу / чому ні'], rows.map(x => ['`' + x.s + '`', '', x.ok ? '`' + x.x + '`' : '—', ''])),
    answer:rows.map(x => `${x.s} — ${x.ok ? `так, ${x.x} = ${x.v}` : 'ні: ' + x.why.replace(/`/g, '')}`).join('; ') + '.',
    explain:rows.map(x => `- \`${x.s}\` — ${x.ok ? `**так**, \`${x.x}\` = **${x.v}**: ${x.why}` : `**ні**: ${x.why}`}.`).join('\n') +
      `\n\n**Правила.** Фігурні дужки забороняють лише **звуження** (дійсне → ціле, значення, що не вміщується), а не будь-які перетворення. \`explicit\` забороняє лише копіювальну ініціалізацію (\`= …\`, \`= {…}\`). \`${S}\` — агрегат: публічні поля, немає конструкторів, тому \`{…}\` заповнює поля за порядком, решта — нулі.\n\n**Типова помилка:** вважати, що \`double w{${A}}\` — звуження, або що \`int b;\` у функції дорівнює 0 (там значення невизначене).`,
    run:{code, expect:rows.filter(x => x.ok).map(x => x.v).join(' ')}, bad:rows.filter(x => !x.ok).map(x => ({head, body:x.s}))};
}});

// ---------- Контейнери й ітератори (Лекція 21) ----------
T.push({id:'iter', topic:'Контейнери й ітератори', root:0, level:2, kind:'Стан після операції', weight:'1.0', lecture:'21',
sources:'[Лекція 21, «insert»], [Лекція 21, «erase»], [Лекція 21, «Інвалідація ітераторів»], https://en.cppreference.com/w/cpp/container/vector/erase, https://en.cppreference.com/w/cpp/algorithm/remove',
make(r) {
  const Z = int(r, 1, 9);
  let base = sample(r, Array.from({length:30}, (_, i) => i + 10), int(r, 5, 6));
  const zc = int(r, 2, 3); for (let k = 0; k < zc; k++) base.splice(int(r, 0, base.length), 0, Z);
  const cand = base.map((x, i) => i).filter(i => base[i] !== Z && i < base.length - 1 && base[i + 1] !== Z);
  const xi = cand.length ? pick(r, cand) : base.findIndex((x, i) => x !== Z && i < base.length - 1), X = base[xi], Y = int(r, 40, 60);
  const v = base.slice(); v.splice(xi, 1); const afterErase = v[xi];
  v.splice(xi, 0, Y); const size3 = v.length;
  const removed = v.filter(x => x !== Z); const sizeNoErase = v.length;
  const nm = pick(r, ['v', 'xs', 'vals']);
  const show = `std::vector<int> ${nm}{${base.join(', ')}};\nauto it = std::find(${nm}.begin(), ${nm}.end(), ${X});   // (1)\nit = ${nm}.erase(it);                                   // (2)\nit = ${nm}.insert(it, ${Y});                             // (3)\n${nm}.erase(std::remove(${nm}.begin(), ${nm}.end(), ${Z}), ${nm}.end());   // (4)`;
  const code = `#include <algorithm>\n#include <iostream>\n#include <vector>\nint main() {\n    std::vector<int> ${nm}{${base.join(', ')}};\n    auto it = std::find(${nm}.begin(), ${nm}.end(), ${X});\n    it = ${nm}.erase(it);\n    std::cout << *it << ' ';\n    it = ${nm}.insert(it, ${Y});\n    std::cout << *it << ' ' << ${nm}.size() << ' ';\n    auto copy = ${nm};\n    std::remove(copy.begin(), copy.end(), ${Z});\n    std::cout << copy.size() << ' ';\n    ${nm}.erase(std::remove(${nm}.begin(), ${nm}.end(), ${Z}), ${nm}.end());\n    for (int x : ${nm}) {\n        std::cout << x << ',';\n    }\n    std::cout << '\\n';\n}`;
  const out = `${afterErase} ${Y} ${size3} ${sizeNoErase} ${removed.map(x => x + ',').join('')}`;
  return {show, ask:`**А.** Яке значення \`*it\` одразу після (2)? Чому результат \`erase\` присвоюють \`it\`?\n**Б.** Яке значення \`*it\` і \`${nm}.size()\` одразу після (3)?\n**В.** Який вміст \`${nm}\` після (4)?\n**Г.** Яким був би \`${nm}.size()\`, якби в (4) викликали лише \`std::remove(${nm}.begin(), ${nm}.end(), ${Z});\` без \`erase\`? Чому?`,
    answer:`А: ${afterErase}; erase інвалідує ітератор на видалений елемент (і всі після нього), а повертає ітератор на наступний. Б: *it = ${Y}, size = ${size3}. В: {${removed.join(', ')}}. Г: ${sizeNoErase} — std::remove лише переставляє елементи, що лишаються, на початок і повертає новий «кінець»; розмір контейнера змінює тільки erase.`,
    explain:`**Покроково.**\n- (1) \`it\` → елемент ${X} (індекс ${xi}).\n- (2) \`erase\` видаляє його, решта зсувається вліво; повертається ітератор на наступний елемент — **${afterErase}**. Старий \`it\` після \`erase\` недійсний (вектор інвалідує ітератори з позиції видалення до кінця), тому його й перезаписують.\n- (3) \`insert\` вставляє ${Y} **перед** \`it\` і повертає ітератор на вставлений елемент; розмір ${size3}.\n- (4) idiom erase–remove: \`std::remove\` зсуває всі не-${Z} на початок (порядок зберігається), повертає новий логічний кінець, \`erase\` відрізає хвіст → {${removed.join(', ')}}.\n\n**Г.** Алгоритми працюють з ітераторами й не знають про контейнер, тож \`std::remove\` не може змінити його розмір: лишається ${sizeNoErase}, а хвіст містить «залишки» у невизначеному (але дійсному) стані.\n\n**Типова помилка:** вважати, що \`std::remove\` видаляє елементи з вектора; використовувати старий \`it\` після \`erase\`.`,
    run:{code, expect:out}};
}});

// ---------- Успадкування й поліморфізм (Лекції 14–15) ----------
T.push({id:'virt', topic:'Успадкування й поліморфізм', root:0, level:2, kind:'Що виведе', weight:'1.0', lecture:'14–15',
sources:'[Лекція 15, «Як працюють віртуальні функції»], [Лекція 15, «Статичне зв’язування віртуальні функції в конструкторах і деструкторах»], [Лекція 14, «Зрізка»], https://en.cppreference.com/w/cpp/language/virtual',
make(r) {
  const [B, D] = pick(r, [['Shape', 'Circle'], ['Animal', 'Cat'], ['Device', 'Printer'], ['Unit', 'Archer']]);
  const [vf, nf] = shuffle(r, ['name', 'kind']), [Lb, Ld] = pick(r, [['B', 'D'], ['b', 'd'], ['A', 'Z'], ['p', 'q']]);
  const ctorCall = r() < 0.5;
  const pool = [
    {c:`ref.${vf}();`, o:Ld, why:`віртуальна функція через посилання на базу → динамічний тип \`${D}\``},
    {c:`ref.${nf}();`, o:Lb + Lb, why:`\`${nf}\` не віртуальна → обирається за статичним типом \`${B}&\``},
    {c:`ptr->${vf}();`, o:Ld, why:'віртуальна функція через вказівник на базу → версія нащадка'},
    {c:`ptr->${nf}();`, o:Lb + Lb, why:`невіртуальна → статичний тип \`${B}*\``},
    {c:`copy.${vf}();`, o:Lb, why:`\`copy\` — окремий об'єкт типу \`${B}\` (зрізка): частина \`${D}\` не скопійована, динамічний тип — \`${B}\``},
    {c:`obj.${nf}();`, o:Ld + Ld, why:`виклик через сам об'єкт \`${D}\` → \`${D}::${nf}\` (приховує базову)`},
    {c:`ptr->${B}::${vf}();`, o:Lb, why:'кваліфікований виклик вимикає віртуальний механізм'},
  ];
  const calls = sample(r, pool, 4);
  if (!calls.some(x => x.c.startsWith('copy'))) calls[3] = pool[4];
  shuffle(r, calls);
  const code = `#include <iostream>
struct ${B} {
    ${B}() {${ctorCall ? `\n        ${vf}();` : ''}
    }
    virtual ~${B}() = default;
    virtual void ${vf}() const {
        std::cout << '${Lb}';
    }
    void ${nf}() const {
        std::cout << "${Lb + Lb}";
    }
};
struct ${D} : ${B} {
    void ${vf}() const override {
        std::cout << '${Ld}';
    }
    void ${nf}() const {
        std::cout << "${Ld + Ld}";
    }
};
int main() {
    ${D} obj;
    std::cout << '|';
    ${B}& ref = obj;
    ${B}* ptr = &obj;
    ${B} copy = obj;
${calls.map(x => '    ' + x.c + "\n    std::cout << ' ';").join('\n')}
}`;
  const out = (ctorCall ? Lb : '') + '|' + calls.map(x => x.o + ' ').join('');
  const hard = ctorCall ? `Чому під час створення \`obj\` виводиться \`${Lb}\`, а не \`${Ld}\`?` : `Поясніть результат виклику \`copy.${vf}()\`.`;
  return {show:code, ask:`Копіювання \`${B} copy = obj;\` нічого не виводить.\n\n**А.** Що виведе програма?\n**Б.** ${hard}`,
    answer:`А: ${out.trimEnd()}. Б: ${ctorCall ? `під час виконання конструктора ${B} об'єкт ще має тип ${B} — частина ${D} не створена, тому віртуальний виклик іде до ${B}::${vf}` : `copy — об'єкт типу ${B}, скопійований з бази obj (зрізка), тому викликається ${B}::${vf}`}.`,
    explain:(ctorCall ? `- Конструктор \`${B}\` викликає \`${vf}()\` → **${Lb}**: поки працює конструктор бази, динамічний тип об'єкта — \`${B}\`; поля й vptr \`${D}\` ще не встановлено.\n` : '') + calls.map(x => `- \`${x.c}\` → **${x.o}**: ${x.why}.`).join('\n') +
      `\n\n**Чому.** Віртуальність вирішується за динамічним типом **лише** при виклику через посилання чи вказівник на базу. Невіртуальну функцію обирає компілятор за статичним типом виразу. Копіювання в об'єкт бази створює новий \`${B}\` — зрізка.\n\n**Типова помилка:** вважати, що \`copy.${vf}()\` дає \`${Ld}\`, бо \`copy\` скопійовано з \`${D}\`${ctorCall ? `; або що конструктор бази викликає \`${D}::${vf}\`` : ''}.`,
    run:{code, expect:out.trimEnd()}};
}});

// ---------- Спеціальні методи (формат опитування «спеціальні методи класів», Лекція 13) ----------
T.push({id:'specmem', topic:'Класи та час життя', root:5, level:2, kind:'Таблиця дій', weight:'1.0', lecture:'13',
sources:'[Лекція 13, «Неявно створювані методи класів»], [Лекція 13, «Правило трьох/правило п’яти/правило нуля»], https://en.cppreference.com/w/cpp/language/copy_elision',
make(r) {
  const C = pick(r, ['Pack', 'Node', 'Token', 'Frame']);
  const names = sample(r, ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'], 5);
  const [n0, n1, n2, n3, n4] = names;
  const pool = [
    {s:`${C} ${n1} = ${n0};`, v:2, why:'оголошення з `=` — це ініціалізація новоствореного об\'єкта копією'},
    {s:`${C} ${n2}(std::move(${n0}));`, v:3, why:'`std::move` дає rvalue → конструктор переміщення'},
    {s:`${C} ${n3}{${n0}};`, v:2, why:'`{lvalue}` — конструктор копіювання'},
    {s:`${C} ${n4} = ${C}();`, v:1, why:'з C++17 тимчасовий prvalue не створюється окремо (гарантоване уникнення копії): лише конструктор за замовчуванням'},
  ];
  const decls = sample(r, pool, 3).sort((x, y) => pool.indexOf(x) - pool.indexOf(y));
  const live = [n0].concat(decls.map(x => x.s.split(/[ ({=]/)[1]));
  const [t1, t2] = sample(r, live, 2);
  const asg = shuffle(r, [{s:`${t1} = ${t2};`, v:4, why:'обидва об\'єкти вже існують → присвоєння копіюванням'}, {s:`${t2} = std::move(${t1});`, v:5, why:'обидва існують, праворуч rvalue → присвоєння переміщенням'}]);
  const rows = [{s:`${C} ${n0};`, v:1, why:'без ініціалізатора → конструктор за замовчуванням'}].concat(decls, asg);
  const cls = `struct ${C} {\n    ${C}() {\n        std::cout << 1;\n    }\n    ${C}(const ${C}&) {\n        std::cout << 2;\n    }\n    ${C}(${C}&&) noexcept {\n        std::cout << 3;\n    }\n    ${C}& operator=(const ${C}&) {\n        std::cout << 4;\n        return *this;\n    }\n    ${C}& operator=(${C}&&) noexcept {\n        std::cout << 5;\n        return *this;\n    }\n};`;
  const code = `#include <iostream>\n#include <utility>\n${cls}\nint main() {\n${rows.map(x => `    ${x.s}\n    std::cout << ' ';`).join('\n')}\n    std::cout << '\\n';\n}`;
  return {show:rows.map(x => x.s).join('\n'), ask:`Тип \`${C}\` має всі спеціальні методи, кожен з них оголошено явно й реалізовано. Рядки виконуються послідовно в одній функції.\n\nСписок методів: **1** — конструктор за замовчуванням, **2** — конструктор копіювання, **3** — конструктор переміщення, **4** — присвоєння копіюванням, **5** — присвоєння переміщенням.\n\n` + tbl(['Рядок', 'Номер методу'], rows.map(x => ['`' + x.s + '`', ''])),
    answer:rows.map(x => `${x.s} → ${x.v}`).join('; ') + '.',
    explain:rows.map(x => `- \`${x.s}\` → **${x.v}**: ${x.why}.`).join('\n') + '\n\n**Правило.** Якщо в рядку оголошується **новий** об\'єкт — працює конструктор, навіть коли є знак `=`. Присвоєння буває лише для об\'єкта, що вже існує.\n\n**Перевірено:** кожен метод `' + C + '` виводить свій номер; вивід запуску збігся з таблицею.\n\n**Типова помилка:** ' + ((rows.find(x => x.v !== 4 && x.v !== 5 && x.s.includes(' = ')) || {}).s ? '`' + rows.find(x => x.v !== 4 && x.v !== 5 && x.s.includes(' = ')).s + '` → 4 (сплутати ініціалізацію з присвоєнням).' : 'вважати, що `T y = x;` — присвоєння (4), а не конструктор копіювання (2).'),
    run:{code, expect:rows.map(x => x.v).join(' ')}};
}});

const IMPL = {
  K:{decl:'', copy:'C', move:'M', why:'нічого не оголошено — компілятор створює і копіювання, і переміщення'},
  L:{decl:'    ~X() {\n    }\n', copy:'C', move:'C', why:'оголошений користувачем деструктор пригнічує неявне переміщення; rvalue приймає конструктор копіювання (`const X&`)'},
  P:{decl:'    X() = default;\n    X(const X&) = default;\n', copy:'C', move:'C', why:'оголошений (хоч і `=default`) конструктор копіювання пригнічує неявне переміщення → копія'},
  Q:{decl:'    X() = default;\n    X(X&&) = default;\n', copy:'–', move:'M', why:'оголошений конструктор переміщення робить неявний конструктор копіювання видаленим'},
  S:{decl:'    X() = default;\n    X(const X&) = default;\n    X(X&&) = delete;\n', copy:'C', move:'–', why:'видалений конструктор переміщення бере участь у виборі перевантаження й обирається для rvalue → помилка (до копії не «відкочується»)'},
  R:{decl:'    X() = default;\n    X& operator=(const X&) = default;\n', copy:'C', move:'C', why:'оголошене присвоєння копіюванням пригнічує неявне переміщення; неявний конструктор копіювання ще створюється (застаріло)'},
};
T.push({id:'implmove', topic:'Класи та час життя', root:0, level:3, kind:'Таблиця дій', weight:'1.0', lecture:'13',
sources:'[Лекція 13, «Неявно створювані методи класів»], [Лекція 13, «=default — C++11»], [Лекція 13, «Додатково про =delete — C++11+»], https://en.cppreference.com/w/cpp/language/move_constructor#Implicitly-declared_move_constructor',
make(r) {
  const keys = sample(r, Object.keys(IMPL), 4);
  const nm = sample(r, ['A', 'B', 'E', 'F', 'G', 'H', 'J', 'W'], 4);
  const tr = `struct Tr {\n    Tr() = default;\n    Tr(const Tr&) {\n        std::cout << 'C';\n    }\n    Tr(Tr&&) noexcept {\n        std::cout << 'M';\n    }\n};`;
  const st = keys.map((k, i) => `struct ${nm[i]} {\n    Tr t;\n${IMPL[k].decl.replace(/X/g, nm[i])}};`);
  const head = `#include <iostream>\n${tr}\n${st.join('\n')}`;
  const lines = [];
  keys.forEach((k, i) => {
    const N = nm[i];
    lines.push(`    {\n        ${N} a;\n${IMPL[k].copy !== '–' ? `        ${N} b(a);\n` : ''}${IMPL[k].move !== '–' ? `        ${N} c(std::move(a));\n` : ''}        std::cout << ' ';\n    }`);
  });
  const code = `${head}\n#include <utility>\nint main() {\n${lines.join('\n')}\n    std::cout << '\\n';\n}`;
  const expect = keys.map(k => (IMPL[k].copy === '–' ? '' : IMPL[k].copy) + (IMPL[k].move === '–' ? '' : IMPL[k].move)).join(' ');
  const bad = [];
  keys.forEach((k, i) => {
    const N = nm[i];
    if (IMPL[k].copy === '–') bad.push({head:head + '\n#include <utility>', body:`${N} a;\n    ${N} b(a);`});
    if (IMPL[k].move === '–') bad.push({head:head + '\n#include <utility>', body:`${N} a;\n    ${N} c(std::move(a));`});
  });
  return {show:`${tr}\n${st.join('\n')}`, ask:`Для кожного типу \`T\` розгляньте окремо інструкції \`T a;\`, потім \`T b(a);\` і \`T c(std::move(a));\`. Укажіть, що відбувається з полем \`t\`: **C** — копіювання, **M** — переміщення, **–** — інструкція синтаксично некоректна.\n\n` + tbl(['Тип', '`T b(a);`', '`T c(std::move(a));`'], nm.map(n => ['`' + n + '`', '', ''])),
    answer:keys.map((k, i) => `${nm[i]}: ${IMPL[k].copy} ${IMPL[k].move}`).join('; ') + '.',
    explain:keys.map((k, i) => `- \`${nm[i]}\`: **${IMPL[k].copy} ${IMPL[k].move}** — ${IMPL[k].why}.`).join('\n') +
      '\n\n**Правила неявних методів.** Неявний конструктор переміщення не створюється, якщо користувач оголосив хоч щось із: деструктор, копіювання (конструктор чи присвоєння), присвоєння переміщенням. Тоді rvalue приймає `const T&` — копія. Якщо оголошено переміщення (конструктор чи присвоєння), неявне копіювання стає **видаленим**. `= default` — це теж «оголошено користувачем».\n\n**Типова помилка:** вважати, що `X(X&&) = delete` змушує `std::move` «відкотитися» до копії.',
    run:{code, expect}, bad};
}});

// ---------- Відео CppCon «Back to Basics» (перевірено через YouTube oEmbed: посилання живе, назва й канал CppCon збігаються; 2026-12-02) ----------
const V = (title, id) => [title, 'https://www.youtube.com/watch?v=' + id];
const VIDEOS = {
  'Фундаментальні типи та перетворення':[V('Back to Basics: Casting — Brian Ruth, CppCon 2021', '2h2hdRqRIRk')],
  'Вказівники й масиви':[V('Back to Basics: Pointers — Mike Shah, CppCon 2021', '0zd8eznWv4k'), V('Back to Basics: Pointers and Memory — Ben Saks, CppCon 2020', 'rqVWj0aVSxg')],
  'Посилання, переміщення, forwarding':[V('Back to Basics: Understanding Value Categories — Ben Saks, CppCon 2019', 'XS2JddPq7GQ'), V('Back to Basics: Move Semantics — Nicolai Josuttis, CppCon 2021', 'Bt3zcJZIalk'), V('Back to Basics: Forwarding References — Mateusz Pusz, CppCon 2023', '0GXnfi9RAlU')],
  'Ініціалізація: агрегати, звуження':[V('Back to Basics: Initialization in C++ — Ben Saks, CppCon 2023', '_23qmZtDBxg'), V('Back to Basics: Declarations in C++ — Ben Saks, CppCon 2022', 'IK4GhjmSC6w')],
  'Перевантаження та constexpr':[V('Back To Basics: Overload Resolution — CppCon 2021', 'b5Kbzgx1w9A'), V('Back to Basics: Function Call Resolution in C++ — Ben Saks, CppCon 2024', 'ab_RzvGAS1Q'), V('Back to Basics: Master the static, inline, const, and constexpr C++ Keywords — Andreas Fertig', 'hLakx0KYiR0')],
  'Класи та час життя':[V('Back To Basics: The Special Member Functions — Klaus Iglberger, CppCon 2021', '9BM5LAvNtus'), V('Back to Basics: The Rule of Five in C++ — Andre Kostur, CppCon 2023', 'juAZDfsaMvY'), V('Back to Basics: Lifetime Management in C++ — Phil Nash, CppCon 2024', 'aMvIv6blzBs')],
  "Карта пам'яті":[V('Back to Basics: Pointers and Memory — Ben Saks, CppCon 2020', 'rqVWj0aVSxg')],
  "Динамічна пам'ять і розумні вказівники":[V('Back to Basics: C++ Smart Pointers — David Olsen, CppCon 2022', 'YokY6HzLkXs'), V('Back to Basics: RAII in C++ — Andre Kostur, CppCon 2022', 'Rfu06XAhx90')],
  'my_optional (лаби 3–4)':[V('Back to Basics: Lifetime Management in C++ — Phil Nash, CppCon 2024', 'aMvIv6blzBs'), V('Back to Basics: Move Semantics (part 1 of 2) — Klaus Iglberger, CppCon 2019', 'St0MNEU5b0o')],
  'my_vector / my_array (лаби 5–6, 8–9)':[V('Back to Basics: Almost Always Vector — Kevin Carpenter, CppCon 2024', 'VRGRTvfOxb4'), V('Back to Basics: The Rule of Five in C++ — Andre Kostur, CppCon 2023', 'juAZDfsaMvY'), V('Back to Basics: Exception Handling and Exception Safety — Ben Saks, CppCon 2019', 'W6jZKibuJpU')],
  'Успадкування й поліморфізм':[V('Back to Basics: Object-Oriented Programming in C++ — Amir Kirsh, CppCon 2022', '_go74QpFPAw'), V('Back to Basics: Object-Oriented Programming in C++ — Andreas Fertig, CppCon 2024', 'SuubuqI4gVA')],
  'Шаблони':[V('Back to Basics: Templates in C++ — Nicolai Josuttis, CppCon 2022', 'HqsEHG0QJXU'), V('Back to Basics: Templates (part 1 of 2) — Andreas Fertig, CppCon 2020', 'VNJ4wiuxJM4')],
  'Виключення і RAII':[V('Back to Basics: Exceptions — Klaus Iglberger, CppCon 2020', '0ojB8c0xUd8'), V('Back to Basics: Exception Handling and Exception Safety — Ben Saks, CppCon 2019', 'W6jZKibuJpU'), V('Back to Basics: RAII in C++ — Andre Kostur, CppCon 2022', 'Rfu06XAhx90')],
  'Контейнери й ітератори':[V('Back to Basics: Iterators in C++ — Nicolai Josuttis, CppCon 2023', '26aW6aBVpk0'), V('Back to Basics: Classic STL — Bob Steagall, CppCon 2021', 'tXUXl_RzkAk'), V('Back to Basics: Almost Always Vector — Kevin Carpenter, CppCon 2024', 'VRGRTvfOxb4')],
  'Алгоритми STL (лаба 10)':[V('Back to Basics: (Range) Algorithms in C++ — Klaus Iglberger, CppCon 2023', 'eJCA2fynzME'), V('Back to Basics: Classic STL — Bob Steagall, CppCon 2021', 'tXUXl_RzkAk')],
  'Ranges, модулі, рефлексія':[V('Back to Basics: C++ Ranges — Mike Shah, CppCon 2025', 'Q434UHWRzI0')],
  'Концепції':[V('Back to Basics: Concepts in C++ — Nicolai Josuttis, CppCon 2024', 'jzwqTi7n-rg')],
  'Спеціалізація та перевантаження шаблонів':[V('Back to Basics: Templates in C++ — Nicolai Josuttis, CppCon 2022', 'HqsEHG0QJXU'), V('Back To Basics: Overload Resolution — CppCon 2021', 'b5Kbzgx1w9A')],
  'Віртуальні функції та vtable':[V('Back to Basics: Object-Oriented Programming in C++ — Amir Kirsh, CppCon 2022', '_go74QpFPAw'), V('Back to Basics: Object-Oriented Programming in C++ — Andreas Fertig, CppCon 2024', 'SuubuqI4gVA')],
};

function build(t, seed) {
  const r = mulberry(hash(t.id) + seed * 7919);
  const v = t.make(r);
  return {id:'g:' + t.id, gen:true, tid:t.id, seed, topic:t.topic, root:t.root, level:t.level, kind:t.kind, weight:t.weight, lecture:t.lecture, sources:t.sources,
    prompt:'```cpp\n' + v.show + '\n```\n\n' + v.ask, answer:v.answer, explain:v.explain, status:'verified',
    verifiedWith:`варіант ${seed} з ${SEEDS}; кожен варіант шаблону скомпільовано й запущено GCC 16 і Clang 21`, run:v.run, bad:v.bad || [], std:t.std || 'c++20', dnd:v.dnd || null};
}
const API = {SEEDS, list:T, videos:VIDEOS, build, byId:id => T.find(t => t.id === id), random:(id, avoid) => { let s; do { s = 1 + Math.floor(Math.random() * SEEDS); } while (avoid && avoid.has(s) && avoid.size < SEEDS); return build(API.byId(id), s); }};
if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.CPP_TEMPLATES = API;
})(typeof window !== 'undefined' ? window : globalThis);
