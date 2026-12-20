=== q09
topic: Фундаментальні типи та перетворення
lecture: 16
level: 2
kind: Значення + чому
root: 11
weight: 0.5
--- code
#include <iostream>
int main() {
    unsigned u = 0;
    int i = -1;
    bool b1 = u - 1 > 0;
    bool b2 = i < u;
    std::cout << b1 << ' ' << b2 << '\n';
}
--- expect
1 0
--- prompt
Вважайте, що `unsigned int` має 32 біти.

{{CODE}}

**А.** Які значення мають `b1` і `b2`?
**Б.** Чому `b2` має саме таке значення, хоча −1 менше за 0?
--- answer
А: b1 = true (1), b2 = false (0). Б: у порівнянні i < u значення i перетворюється на unsigned і стає 4294967295, а це не менше за 0.
--- explain
**Чому.** `u - 1`: беззнакова арифметика за модулем 2^32, отже `0u - 1 = 4294967295`, і це більше за 0. У `i < u` діють звичайні арифметичні перетворення: `int` і `unsigned` одного рангу, тому `-1` перетворюється на `unsigned` — 4294967295. Порівнюється `4294967295 < 0` → `false`.

**Перевірено:** вивід `1 0` (GCC 16, Clang 21). GCC з `-Wextra` попереджає `-Wsign-compare`: «comparison of integer expressions of different signedness».

**Типова помилка:** `b2 = true`, бо «−1 < 0».
--- sources
[Лекція 16, «Коротко про перетворення типів»], https://en.cppreference.com/w/cpp/language/operator_arithmetic

=== q10
topic: Фундаментальні типи та перетворення
lecture: 16
level: 1
kind: Таблиця тип/значення
root: 0
weight: 0.5
--- code
#include <iostream>
#include <type_traits>
int main() {
    bool flag = -3;
    char c = 'A' + 2;
    int q = -7 / 2;
    int m = -7 % 2;
    auto d = 'A' + 2;
    static_assert(std::is_same_v<decltype(d), int>);
    std::cout << flag << ' ' << c << ' ' << q << ' ' << m << ' ' << d << '\n';
}
--- expect
1 C -3 -1 67
--- prompt
Пам'ятайте, що в ASCII код `'A'` дорівнює 65.

{{CODE}}

Що виведе програма? Окремо вкажіть тип змінної `d`.
--- answer
1 C -3 -1 67; d має тип int.
--- explain
**Чому.** Будь-яке ненульове значення при перетворенні на `bool` дає `true`, а `true` виводиться як `1`. `'A' + 2`: `char` просувається до `int`, сума 67; у `char c` це символ `C`. Цілочисельне ділення відкидає дробову частину в бік нуля (з C++11 гарантовано): `-7 / 2 = -3`, а остача має знак діленого: `-7 % 2 = -1`. `auto d = 'A' + 2` — тип виразу `int`, тому виводиться число 67, а не символ.

**Перевірено:** `static_assert(std::is_same_v<decltype(d), int>)` проходить; вивід `1 C -3 -1 67`.

**Типова помилка:** `d` виводиться як `C`, або `-7 / 2 = -4`.
--- sources
[Лекція 16, «Коротко про перетворення типів»], https://en.cppreference.com/w/cpp/language/operator_arithmetic

=== q11
topic: Класи та час життя
lecture: 13
level: 2
kind: Що виведе
root: 5
weight: 0.5
--- code
#include <iostream>
struct Part {
    char id;
    explicit Part(char c) : id(c) {
        std::cout << "C" << id << ' ';
    }
    Part(const Part& o) : id(o.id) {
        std::cout << "K" << id << ' ';
    }
    Part& operator=(const Part& o) {
        id = o.id;
        std::cout << "=" << id << ' ';
        return *this;
    }
    ~Part() {
        std::cout << "D" << id << ' ';
    }
};
int main() {
    Part p('a');
    Part q = p;
    Part r('b');
    r = p;
}
--- expect
Ca Ka Cb =a Da Da Da 
--- prompt
{{CODE}}

**А.** Що виведе програма?
**Б.** Рядок `Part q = p;` — це конструювання чи присвоєння? Коротко чому.
--- answer
А: Ca Ka Cb =a Da Da Da. Б: конструювання копіюванням — q створюється в цьому рядку, а знак = тут частина оголошення.
--- explain
**Чому.** `Part q = p;` оголошує новий об'єкт, тож викликається конструктор копіювання (`Ka`). `r = p;` — `r` уже існує, тому викликається `operator=` (`=a`), і `r.id` стає `'a'`. Об'єкти знищуються у зворотному порядку: `r`, `q`, `p` — у всіх `id == 'a'`, тому тричі `Da`.

**Перевірено:** вивід `Ca Ka Cb =a Da Da Da` (GCC 16, Clang 21).

**Типова помилка:** `Db` наприкінці — забути, що присвоєння змінило `r.id`; або `=a` замість `Ka` для `Part q = p;`.
--- sources
[Лекція 13, «Неявно створювані методи класів»], https://en.cppreference.com/w/cpp/language/copy_initialization

=== q12
topic: Класи та час життя
lecture: 18
level: 3
kind: Сценарій
root: 2
weight: 0.5
--- code
#include <iostream>
#include <stdexcept>
struct Part {
    char id;
    explicit Part(char c) : id(c) {
        if (c == 'E') {
            throw std::runtime_error("bad part");
        }
        std::cout << "+" << id;
    }
    ~Part() {
        std::cout << "-" << id;
    }
};
struct Pair {
    Part a;
    Part b;
    Part c;
    Pair() : c('F'), b('E'), a('D') {
        std::cout << "P";
    }
    ~Pair() {
        std::cout << "~P";
    }
};
int main() {
    try {
        Pair p;
    } catch (const std::exception&) {
        std::cout << " catch";
    }
}
--- expect
+D-D catch
--- prompt
{{CODE}}

**А.** Що виведе програма?
**Б.** Чому не виводяться `+F` і `~P`?
--- answer
А: +D-D catch. Б: поля створюються в порядку оголошення a, b, c; b кидає, тож c не створюється взагалі, а Pair не завершив конструктор — його деструктор не викликається. Знищується лише повністю створене a.
--- explain
**Чому.** Список ініціалізації записано як `c, b, a`, але поля конструюються в порядку оголошення: `a('D')` → `+D`, потім `b('E')` кидає. До `c('F')` справа не доходить. Об'єкт вважається створеним лише після завершення конструктора, тому `~Pair` не викликається. Уже створені підоб'єкти (`a`) знищуються → `-D`. Далі спрацьовує `catch`.

**Перевірено:** вивід `+D-D catch` (GCC 16 з ASan/UBSan, Clang 21). GCC попереджає `-Wreorder`.

**Типова помилка:** `+F+D-D-F catch` — читати порядок зі списку ініціалізації; або додати `~P`.
--- sources
[Лекція 11, «Список ініціалізації»], [Лекція 18, «Використання виключень»], https://en.cppreference.com/w/cpp/language/constructor

=== q13
topic: Посилання, переміщення, forwarding
lecture: 29
level: 2
kind: Так/ні + чому
root: 3
weight: 0.75
--- code
#include <iostream>
#include <string>
#include <utility>
int main() {
    std::string a = "move";
    std::string&& r = std::move(a);
    std::cout << a.size() << ' ';
    std::string b = r;
    std::cout << a.size() << ' ';
    std::string c = std::move(r);
    std::cout << b.size() << ' ' << c.size() << '\n';
}
--- expect
4 4 4 4
--- prompt
{{CODE}}

**А.** Що виведе програма?
**Б.** Чи змінює сам вираз `std::move(a)` рядок `a`? Коротко чому.
**В.** Чому рядок `std::string b = r;` копіює, а не переміщує, хоча `r` має тип `std::string&&`?
--- answer
А: 4 4 4 4. Б: ні — std::move лише перетворює вираз на xvalue (static_cast<std::string&&>), нічого не переміщуючи. В: r — ім'я змінної, тож вираз r є lvalue, і обирається конструктор копіювання.
--- explain
**Чому.** `std::move(a)` — це `static_cast<std::string&&>(a)`; посилання `r` лише прив'язується до `a`. Переміщує той, хто прийме rvalue: тут `std::string c = std::move(r);` — конструктор переміщення забирає буфер у `a`. До того `a.size()` двічі дорівнює 4. Стан `a` після переміщення коректний, але не визначений — тому програма його не виводить.

**Перевірено:** вивід `4 4 4 4` (GCC 16, Clang 21).

**Типова помилка:** «після `std::string&& r = std::move(a);` рядок `a` порожній».
--- sources
[Лекція 29, «std::move()»], https://en.cppreference.com/w/cpp/utility/move

=== q14
topic: Посилання, переміщення, forwarding
lecture: 29
level: 1
kind: Значення + чому
root: 0
weight: 0.25
--- code
#include <iostream>
void bump(int& x) {
    x += 10;
}
void bump_copy(int x) {
    x += 100;
}
int main() {
    int v = 1;
    int& r = v;
    r = 5;
    bump(v);
    bump_copy(r);
    std::cout << v << '\n';
}
--- expect
15
--- prompt
Пам'ятайте, що посилання — це інше ім'я того самого об'єкта.

{{CODE}}

Яке значення має змінна `v` в момент виведення? Коротко чому.
--- answer
15: r = 5 змінює v, bump(v) додає 10 через посилання, bump_copy змінює лише власну копію.
--- explain
**Чому.** `r` — псевдонім `v`, тож `r = 5` записує 5 у `v`. `bump(int&)` працює з самим `v` → 15. `bump_copy(int)` отримує копію значення, зміна копії не впливає на `v`.

**Перевірено:** вивід `15`.

**Типова помилка:** 115 — вважати, що передача `r` у `bump_copy` передає посилання.
--- sources
[Лекція 29, «Колапс посилань»], https://en.cppreference.com/w/cpp/language/reference

=== q15
topic: Ініціалізація: агрегати, звуження
lecture: 28
level: 1
kind: Значення + чому
root: 14
weight: 0.5
--- code
#include <iostream>
#include <vector>
int main() {
    std::vector<int> v1(3, 1);
    std::vector<int> v2{3, 1};
    int a{};
    std::cout << v1.size() << ' ' << v2.size() << ' ' << a << '\n';
}
--- expect
3 2 0
--- prompt
{{CODE}}

Що виведе програма? Чому розміри `v1` і `v2` різні?
--- answer
3 2 0. Дужки викликають конструктор (кількість, значення), фігурні дужки обирають конструктор з std::initializer_list — два елементи 3 і 1. int a{} — ініціалізація значенням, 0.
--- explain
**Чому.** Якщо в класу є конструктор з `std::initializer_list`, спискова ініціалізація `{...}` віддає йому перевагу. `v1(3, 1)` — три одиниці, `v2{3, 1}` — елементи 3 і 1. `int a{}` — value-initialization, нуль.

**Перевірено:** вивід `3 2 0`.

**Типова помилка:** `3 3 0`, тобто вважати `{}` і `()` однаковими для vector.
--- sources
[Лекція 28, «Види ініціалізації – шпаргалка»], [Лекція 28, «Узагальнюючи — 2»], https://en.cppreference.com/w/cpp/language/list_initialization

=== q16
topic: Ініціалізація: агрегати, звуження
lecture: 28
level: 2
kind: Значення + чому
root: 14
weight: 0.5
--- code
#include <iostream>
struct Cfg {
    int n;
    double k;
    bool on;
};
int main() {
    Cfg a{7};
    Cfg b{};
    std::cout << a.n << ' ' << a.k << ' ' << a.on << ' ' << b.n << '\n';
}
--- expect
7 0 0 0
--- prompt
{{CODE}}

**А.** Що виведе програма?
**Б.** Чи потрібен у `Cfg` конструктор або `std::initializer_list`, щоб рядок `Cfg a{7};` був синтаксично коректним? Коротко чому.
--- answer
А: 7 0 0 0. Б: ні — Cfg є агрегатом, а агрегатна ініціалізація заповнює поля по порядку; поля без ініціалізатора ініціалізуються значенням (нулем).
--- explain
**Чому.** `Cfg` не має конструкторів користувача, приватних полів і віртуальних функцій — це агрегат. `{7}` задає `n`, а `k` і `on` без ініціалізаторів отримують value-initialization: `0.0` і `false`. `Cfg b{}` обнуляє всі поля.

**Перевірено:** вивід `7 0 0 0`. GCC з `-Wextra` попереджає `-Wmissing-field-initializers` — це попередження, не помилка.

**Типова помилка:** «a.k і a.on — сміття», бо «не ініціалізовані».
--- sources
[Лекція 28, «Узагальнюючи — 1»], https://en.cppreference.com/w/cpp/language/aggregate_initialization

=== q17
topic: Перевантаження та constexpr
lecture: 27
level: 2
kind: Таблиця «синтаксично коректне?»
root: 7
weight: 1.0
--- header
constexpr int sq(int x) {
    return x * x;
}
int read();
--- cases
err|int n = 3;\nconstexpr int a = sq(n);
ok|const int m = 3;\nconstexpr int b = sq(m);
ok|int c = sq(read());
err|constexpr int d = sq(read());
--- prompt
```cpp
constexpr int sq(int x) {
    return x * x;
}
int read();   // визначена в іншому файлі, не constexpr
```

Рядки розглядайте незалежно, кожен — у тілі функції. Для кожного вкажіть, чи він синтаксично коректний, і для коректних — чи гарантовано обчислення під час компіляції.

| Рядки | Синтаксично коректні? | Обчислення під час компіляції? |
|---|---|---|
| `int n = 3;` ↵ `constexpr int a = sq(n);` |  |  |
| `const int m = 3;` ↵ `constexpr int b = sq(m);` |  |  |
| `int c = sq(read());` |  |  |
| `constexpr int d = sq(read());` |  |  |
--- answer
a: ні (n не є константним виразом). b: так, обчислення під час компіляції, b = 9. c: так, звичайний виклик під час виконання. d: ні (read() не constexpr).
--- explain
**Чому.** Ініціалізатор `constexpr`-змінної мусить бути константним виразом. `n` — звичайна змінна, її значення не можна використати в константному виразі. `const int m = 3` з константним ініціалізатором — можна. `constexpr`-функція може викликатися і під час виконання (`c`), але тоді обчислення не обов'язково відбувається під час компіляції. Виклик не-constexpr `read()` у константному виразі — помилка.

**Перевірено:** `-fsyntax-only -pedantic-errors` у GCC 16 і Clang 21: помилки рівно в рядках a і d.

**Типова помилка:** «constexpr-функція завжди обчислюється під час компіляції».
--- sources
[Лекція 27, «constexpr — узагальнені константні вирази»], [Лекція 27, «constexpr-функції»], https://en.cppreference.com/w/cpp/language/constexpr

=== q18
topic: Перевантаження та constexpr
lecture: 27
level: 3
kind: Значення + чому
root: 7
weight: 0.5
--- code
#include <iostream>
constexpr int g(int x) {
    return x + 1;
}
int g(long x) {
    return static_cast<int>(x) + 100;
}
int main() {
    std::cout << g(1) << ' ' << g(1L) << '\n';
}
--- cases
err|constexpr int k = g(1L);
--- expect
2 101
--- prompt
{{CODE}}

**А.** Що виведе програма?
**Б.** Чи синтаксично коректний рядок `constexpr int k = g(1L);` у тілі `main`? Чи впливає `constexpr` на вибір перевантаження?
--- answer
А: 2 101. Б: ні — для 1L точний збіг дає g(long), а вона не constexpr. constexpr не впливає на вибір перевантаження.
--- explain
**Чому.** Перевантаження обирається лише за відповідністю типів аргументів: `1` — точний збіг з `g(int)`, `1L` — з `g(long)`. Те, що одна з функцій `constexpr`, у ранжуванні не враховується. Тому `g(1L)` обирає не-constexpr функцію, і використати її в ініціалізації `constexpr`-змінної не можна.

**Перевірено:** вивід `2 101`; рядок з `k` дає помилку в GCC 16 і Clang 21.

**Типова помилка:** «компілятор обере constexpr g(int), щоб вийшло константне значення».
--- sources
[Лекція 07, «Вибір перевантажених функцій»], [Лекція 27, «constexpr-функції»], https://en.cppreference.com/w/cpp/language/overload_resolution

=== q19
topic: Динамічна пам'ять і розумні вказівники
lecture: 31
level: 2
kind: Стан після операції
root: 3
weight: 0.5
--- code
#include <iostream>
#include <memory>
#include <utility>
int main() {
    auto a = std::make_unique<int>(7);
    auto b = std::move(a);
    std::cout << (a == nullptr) << ' ' << *b << '\n';
}
--- cases
err|auto a = std::make_unique<int>(7);\nstd::unique_ptr<int> c = a;
--- prompt
{{CODE}}

**А.** Що виведе програма?
**Б.** Чи синтаксично коректний рядок `std::unique_ptr<int> c = a;` (замість переміщення)? Коротко чому.
--- expect
1 7
--- answer
А: 1 7. Б: ні — копіювальний конструктор unique_ptr видалено, бо власник може бути лише один.
--- explain
**Чому.** Конструктор переміщення `unique_ptr` передає володіння і гарантовано залишає джерело порожнім (`nullptr`) — на відміну від `std::string`, тут стан після переміщення визначений стандартом. Копіювання заборонене (`= delete`), інакше два власники звільнили б пам'ять двічі.

**Перевірено:** вивід `1 7` (GCC 16 з ASan, Clang 21); рядок з `c` — помилка «use of deleted function» в обох.

**Типова помилка:** «a після переміщення в невизначеному стані, значення невідоме».
--- sources
[Лекція 31, «std::unique_ptr»], https://en.cppreference.com/w/cpp/memory/unique_ptr/unique_ptr

=== q20
topic: Динамічна пам'ять і розумні вказівники
lecture: 31
level: 2
kind: Кількість викликів + результат
root: 12
weight: 0.5
--- code
#include <iostream>
#include <memory>
#include <utility>
void take(std::shared_ptr<int> s) {
    std::cout << s.use_count() << ' ';
}
int main() {
    auto p = std::make_shared<int>(1);
    take(p);
    take(std::move(p));
    std::cout << (p == nullptr) << '\n';
}
--- expect
2 1 1
--- prompt
{{CODE}}

Що виведе програма? Коротко поясніть кожне число.
--- answer
2 1 1: при копіюванні в параметр власників двоє; при переміщенні власник лише параметр s; після переміщення p порожній.
--- explain
**Чому.** `take(p)` копіює `shared_ptr` у параметр — лічильник 2. `take(std::move(p))` переміщує: `p` віддає володіння параметру, власник один. Переміщений `shared_ptr` гарантовано порожній. Коли `s` знищується наприкінці другого виклику, лічильник падає до нуля і `int` звільняється.

**Перевірено:** вивід `2 1 1` (GCC 16 з ASan, Clang 21).

**Типова помилка:** `2 2 0` — вважати, що `std::move` нічого не змінює для `shared_ptr`.
--- sources
[Лекція 31, «std::shared_ptr»], https://en.cppreference.com/w/cpp/memory/shared_ptr/use_count

=== q21
topic: my_optional (лаби 3–4)
lecture: лаба 3
level: 2
kind: Значення + чи обчислюється
root: 9
weight: 0.5
--- code
#include <iostream>
#include <optional>
int calls = 0;
int deref(const std::optional<int>& o) {
    ++calls;
    return *o;
}
int main() {
    std::optional<int> o;
    int r = o ? deref(o) : o.value_or(9);
    std::cout << r << ' ' << calls << '\n';
}
--- expect
9 0
--- prompt
Орієнтуйтеся на семантику `std::optional`.

{{CODE}}

**А.** Яке значення змінної `r`?
**Б.** Скільки разів викликається `deref`? Коротко чому.
--- answer
А: 9. Б: 0 разів — умовний оператор обчислює лише одну гілку, а o порожній.
--- explain
**Чому.** `o` порожній, тож `o` у контексті умови дає `false`. Оператор `?:` обчислює рівно один з двох операндів після умови, тому `deref(o)` (і `*o` в ньому) не обчислюється — розіменування порожнього `optional` не відбувається. `value_or(9)` повертає 9.

**Перевірено:** вивід `9 0` (GCC 16 з UBSan, Clang 21).

**Типова помилка:** «обидві гілки обчислюються, а потім обирається одна» — тоді було б розіменування порожнього optional.
--- sources
[Лекція 31, «Доступ до збереженого значення – 2»], https://en.cppreference.com/w/cpp/utility/optional/value_or

=== q22
topic: my_optional (лаби 3–4)
lecture: лаба 3
level: 3
kind: Кількість викликів + результат
root: 10
weight: 1.0
std: c++23
--- code
#include <iostream>
#include <optional>
int main() {
    std::optional<int> a;
    std::optional<int> b;
    std::optional<int> c = 3;
    int n = 0;
    auto f = [&n](int x) {
        ++n;
        return std::optional<int>(x * 2);
    };
    auto d = c.and_then(f).and_then(f);
    auto e = a.and_then(f);
    std::cout << (a == b) << ' ' << (a == c) << ' ' << n << ' ' << *d << ' ' << e.has_value() << '\n';
}
--- expect
1 0 2 12 0
--- prompt
`and_then` — з C++23; для лаби його контракт такий самий, як у `std::optional`.

{{CODE}}

**А.** Значення `a == b` і `a == c`. Коротко обґрунтуйте.
**Б.** Скільки разів викликано `f` (значення `n`) і яке значення `*d`?
**В.** Що повертає `a.and_then(f)`?
--- answer
А: a == b — true (обидва порожні), a == c — false (лише один має значення). Б: n = 2, *d = 12. В: порожній optional, f не викликається.
--- explain
**Чому.** Два `optional` рівні, якщо обидва порожні, або обидва мають значення і ці значення рівні. `and_then` за наявного значення викликає `f` рівно один раз і повертає його результат; на порожньому — не викликає `f` і повертає порожній `optional`. Ланцюжок: `3 → f → 6 → f → 12`, два виклики; `a.and_then(f)` викликів не додає.

**Перевірено:** вивід `1 0 2 12 0` (GCC 16 і Clang 21, `-std=c++23`).

**Типова помилка:** `a == b` — false «бо значень немає, порівнювати нічого».
--- sources
[Лекція 31, «C++23»], [Лекція 31, «Порівняння»] (розділ optional), https://en.cppreference.com/w/cpp/utility/optional/and_then, https://en.cppreference.com/w/cpp/utility/optional/operator_cmp

=== q23
topic: Препроцесор
lecture: 08
level: 2
kind: Що виведе
root: 15
weight: 0.5
--- code
#include <iostream>
#define MODE 0
int main() {
#ifdef MODE
    std::cout << "A";
#endif
#if MODE
    std::cout << "B";
#endif
    std::cout << '\n';
}
--- expect
A
--- prompt
{{CODE}}

Що виведе програма? Чим відрізняються умови `#ifdef MODE` і `#if MODE`?
--- answer
A. #ifdef перевіряє лише, чи макрос визначено (так, навіть зі значенням 0); #if обчислює значення виразу — 0, тож гілка вимкнена.
--- explain
**Чому.** `#define MODE 0` визначає макрос, тому `#ifdef MODE` істинне. `#if MODE` підставляє значення 0 і вимикає блок.

**Перевірено:** вивід `A`.

**Типова помилка:** порожній вивід — «MODE дорівнює 0, отже #ifdef не спрацює».
--- sources
[Лекція 08, «Умовна компіляція»], https://en.cppreference.com/w/cpp/preprocessor/conditional

=== q24
topic: Препроцесор
lecture: 08
level: 3
kind: Чому / виправлення
root: 15
weight: 0.75
--- code
#include <iostream>
#define SQUARE(x) ((x) * (x))
constexpr auto square(auto x) {
    return x * x;
}
int main() {
    int i = 3;
    int s = square(++i);
    std::cout << SQUARE(2 + 1) << ' ' << s << ' ' << i << '\n';
}
--- expect
9 16 4
--- prompt
```cpp
#define SQUARE(x) ((x) * (x))
int i = 3;
int s = SQUARE(++i);
```

**А.** На що розгорнеться ініціалізатор `s`?
**Б.** Чому цей рядок небезпечний, хоча макрос має всі дужки?
**В.** Запропонуйте заміну без подвійного обчислення аргументу і вкажіть значення `s` та `i` з нею.
--- answer
А: ((++i) * (++i)). Б: i змінюється двічі в одному виразі без упорядкування — невизначена поведінка. В: constexpr auto square(auto x) { return x * x; } — s = 16, i = 4.
--- explain
**Чому.** Макрос підставляє текст аргументу в кожне входження `x`, тому `++i` виконується двічі. Дві модифікації одного скалярного об'єкта, не впорядковані між собою, — UB. Функція обчислює аргумент рівно один раз: `++i` → 4, `square(4) = 16`.

**Перевірено:** розгортання підтверджено `g++ -E`; варіант з функцією виводить `16 4` (GCC 16, Clang 21). Сам UB-рядок не запускали (§7.4); Clang для нього попереджає `-Wunsequenced`.

**Типова помилка:** «з дужками макрос безпечний: 4 * 5 = 20».
--- sources
[Лекція 08, «Макроси з аргументами»], https://en.cppreference.com/w/cpp/language/eval_order

=== q25
topic: Шаблони
lecture: 17
level: 2
kind: Таблиця «коректно? / T / значення»
root: 0
weight: 1.0
--- code
#include <iostream>
template <typename T>
T choose(T a, T b) {
    return a < b ? b : a;
}
int main() {
    auto x = choose(2, 7);
    auto z = choose<double>(2, 3.5);
    std::cout << x << ' ' << z << '\n';
}
--- expect
7 3.5
--- header
template <typename T>
T choose(T a, T b) {
    return a < b ? b : a;
}
--- cases
ok|auto x = choose(2, 7);
err|auto y = choose(2, 3.5);
ok|auto z = choose<double>(2, 3.5);
--- prompt
```cpp
template <typename T>
T choose(T a, T b) {
    return a < b ? b : a;
}
```

Рядки розглядайте незалежно.

| Виклик | Синтаксично коректний? | T | Значення |
|---|---|---|---|
| `auto x = choose(2, 7);` |  |  |  |
| `auto y = choose(2, 3.5);` |  |  |  |
| `auto z = choose<double>(2, 3.5);` |  |  |  |

**Б.** Чому один з рядків некоректний? Запропонуйте ще одне виправлення, крім явного аргументу шаблону.
--- answer
x: так, T = int, 7. y: ні — суперечливе виведення T (int з першого аргументу, double з другого). z: так, T = double, 3.5. Б: виправлення — choose(2.0, 3.5) або два параметри шаблону.
--- explain
**Чому.** Під час виведення аргументів шаблону неявні перетворення не застосовуються: з `2` виводиться `int`, з `3.5` — `double`, і компілятор не обирає між ними. Коли `T` задано явно (`choose<double>`), виведення немає, і `2` перетворюється на `2.0` як звичайний аргумент.

**Перевірено:** GCC 16 і Clang 21 — помилка лише для `y` («deduced conflicting types for parameter 'T'»); вивід `7 3.5`.

**Типова помилка:** «T = double, бо int перетвориться на double».
--- sources
[Лекція 17, «Шаблон функції — приклад»], [Лекція 17, «Складніші випадки виведення типів»], https://en.cppreference.com/w/cpp/language/template_argument_deduction

=== q26
topic: Шаблони
lecture: 17
level: 2
kind: Значення + чому
root: 0
weight: 0.75
--- code
#include <iostream>
#include <type_traits>
template <typename T, int N>
struct Buffer {
    T data[N];
    int size() const {
        return N;
    }
};
int main() {
    Buffer<int, 3> a{};
    Buffer<int, 4> b{};
    std::cout << std::is_same_v<decltype(a), decltype(b)> << ' ' << sizeof(a) << ' ' << b.size() << '\n';
}
--- expect
0 12 4
--- prompt
Платформа: x86-64 Linux, `int` — 4 байти.

{{CODE}}

**А.** Що виведе програма?
**Б.** Чи можна передати `N` у `Buffer` як звичайний параметр конструктора замість параметра шаблону, зберігши масив `T data[N]`? Коротко чому.
--- answer
А: 0 12 4 — Buffer<int,3> і Buffer<int,4> — різні типи. Б: ні — розмір масиву-поля мусить бути відомий під час компіляції, а параметр конструктора відомий лише під час виконання.
--- explain
**Чому.** Кожен набір аргументів шаблону дає окреме інстанціювання — окремий тип. `Buffer<int, 3>` містить `int[3]` → 12 байтів. Нетиповий параметр `N` — константа часу компіляції, тому його можна використати як розмір масиву; значення, передане в конструктор, — ні.

**Перевірено:** вивід `0 12 4` (GCC 16, Clang 21).

**Типова помилка:** «типи однакові, бо обидва Buffer<int>».
--- sources
[Лекція 17, «Параметри шаблонів – не типи»], https://en.cppreference.com/w/cpp/language/template_parameters

=== q27
topic: Шаблони
lecture: 17
level: 3
kind: Що виведе
root: 0
weight: 0.5
--- code
#include <iostream>
template <typename T>
const char* kind(T) {
    return "any";
}
template <>
const char* kind<int>(int) {
    return "int";
}
int main() {
    std::cout << kind(1) << ' ' << kind(1L) << ' ' << kind('x') << '\n';
}
--- expect
int any any
--- prompt
{{CODE}}

Що виведе програма? Чому для `'x'` не обирається спеціалізація для `int`?
--- answer
int any any. Для 'x' виводиться T = char — просування char → int під час виведення шаблонних аргументів не застосовується, тож використовується загальний шаблон.
--- explain
**Чому.** Спершу виводиться `T` з типу аргументу: `int`, `long`, `char`. Явна спеціалізація підміняє тіло лише для `T = int`. Для `char` і `long` інстанціюється загальний шаблон. Просування `char → int` діяло б для звичайних перевантажень, але не впливає на виведення `T`.

**Перевірено:** вивід `int any any`.

**Типова помилка:** `int any int` — «char просувається до int».
--- sources
[Лекція 17, «Спеціалізація»], [Лекція 17, «Часткова спеціалізація»], https://en.cppreference.com/w/cpp/language/template_specialization

=== q28
topic: Виключення і RAII
lecture: 18
level: 2
kind: Що виведе
root: 2
weight: 1.0
--- code
#include <iostream>
#include <memory>
#include <stdexcept>
struct Guard {
    char id;
    explicit Guard(char c) : id(c) {
    }
    ~Guard() {
        std::cout << id;
    }
};
void g() {
    Guard b('b');
    throw std::runtime_error("boom");
    Guard c('c');
}
void f() {
    Guard a('a');
    auto p = std::make_unique<Guard>('p');
    g();
    std::cout << "after";
}
int main() {
    try {
        f();
    } catch (const std::runtime_error& e) {
        std::cout << " " << e.what();
    }
}
--- expect
bpa boom
--- prompt
{{CODE}}

**А.** Що виведе програма?
**Б.** Чому не виводиться `c`? У якому порядку знищуються об'єкти функції `f`?
**В.** Чи буде звільнено пам'ять, виділену для `Guard('p')`? Чи виведеться `after`?
--- answer
А: bpa boom. Б: c ще не створено, коли летить виключення; у f об'єкти знищуються у зворотному порядку створення: спершу p (тому 'p'), потім a. В: так, деструктор unique_ptr звільняє пам'ять під час розкручування стека; after не виводиться — виконання не повертається в f після g().
--- explain
**Чому.** Під час розкручування стека знищуються всі повністю створені автоматичні об'єкти кожного кадру у зворотному порядку: у `g` — лише `b`; у `f` — спершу `p` (його деструктор видаляє `Guard('p')`), потім `a`. Далі керування переходить до відповідного `catch` у `main`.

**Перевірено:** вивід `bpa boom` (GCC 16 з ASan — витоків немає, Clang 21).

**Типова помилка:** `bap boom` або `bcpa boom`.
--- sources
[Лекція 18, «Використання виключень»], [Лекція 18, «Синтаксис — 1»], https://en.cppreference.com/w/cpp/language/throw

=== q29
topic: Виключення і RAII
lecture: 18
level: 2
kind: Що виведе
root: 0
weight: 0.5
--- code
#include <iostream>
#include <stdexcept>
int main() {
    try {
        throw std::out_of_range("idx");
    } catch (const std::logic_error&) {
        std::cout << "logic";
    } catch (const std::out_of_range&) {
        std::cout << "range";
    }
    std::cout << '\n';
}
--- expect
logic
--- prompt
{{CODE}}

Що виведе програма? Як переставити обробники, щоб спрацював більш точний?
--- answer
logic — std::out_of_range є нащадком std::logic_error, а обробники перевіряються по черзі. Обробник для out_of_range треба поставити першим.
--- explain
**Чому.** Обирається **перший** `catch`, що підходить, а не найточніший. `std::out_of_range` успадковується від `std::logic_error`, тож перший обробник його приймає.

**Перевірено:** вивід `logic`; GCC 16 попереджає: «exception of type 'std::out_of_range' will be caught by earlier handler».

**Типова помилка:** `range` — «обирається найточніший обробник, як у перевантаженні».
--- sources
[Лекція 18, «Стандартні виключення»], [Лекція 18, «Ієрархії виключень»], https://en.cppreference.com/w/cpp/error/out_of_range

=== q30
topic: Виключення і RAII
lecture: 18
level: 3
kind: Що виведе
root: 0
weight: 0.5
--- code
#include <iostream>
#include <stdexcept>
void h(bool same) {
    try {
        throw std::out_of_range("idx");
    } catch (std::exception& e) {
        if (same) {
            throw;
        }
        throw e;
    }
}
int main() {
    for (bool same : {true, false}) {
        try {
            h(same);
        } catch (const std::out_of_range&) {
            std::cout << "range ";
        } catch (const std::exception&) {
            std::cout << "base ";
        }
    }
    std::cout << '\n';
}
--- expect
range base 
--- prompt
{{CODE}}

Що виведе програма? Чим `throw;` відрізняється від `throw e;`?
--- answer
range base. throw; повторно кидає той самий об'єкт виключення (out_of_range); throw e; кидає копію статичного типу std::exception — інформацію про out_of_range зрізано.
--- explain
**Чому.** `throw;` без операнда перекидає поточний об'єкт виключення без копіювання. `throw e;` створює новий об'єкт-виключення, копіюючи `e` за його **статичним** типом `std::exception` — відбувається зрізання (slicing), і `catch (const std::out_of_range&)` його вже не ловить.

**Перевірено:** вивід `range base` (GCC 16, Clang 21).

**Типова помилка:** `range range`.
--- sources
[Лекція 18, «Використання виключень»], https://en.cppreference.com/w/cpp/language/throw

=== q31
topic: Контейнери й ітератори
lecture: 24
level: 2
kind: Стан після операції
root: 0
weight: 0.75
--- code
#include <algorithm>
#include <iostream>
#include <vector>
int main() {
    std::vector<int> v{1, 2, 3, 2, 5};
    auto it = std::remove(v.begin(), v.end(), 2);
    std::cout << v.size() << ' ' << (it - v.begin()) << ' ';
    v.erase(it, v.end());
    std::cout << v.size() << ' ' << v[2] << '\n';
}
--- expect
5 3 3 5
--- prompt
{{CODE}}

**А.** Що виведе програма?
**Б.** Чому після `std::remove` розмір вектора не змінився?
--- answer
А: 5 3 3 5. Б: алгоритми працюють з ітераторами і не можуть змінити розмір контейнера; remove лише зсуває елементи, що лишаються, на початок і повертає новий логічний кінець. Видаляє erase.
--- explain
**Чому.** `std::remove` переставляє елементи `1 3 5` на початок і повертає ітератор на позицію 3; хвіст лишається у валідному, але не визначеному стані. Розмір змінює лише метод контейнера `erase` — ідіома erase–remove. З C++20 є `std::erase(v, 2)`.

**Перевірено:** вивід `5 3 3 5`.

**Типова помилка:** `3 3 3 5` — «remove видаляє елементи».
--- sources
[Лекція 24, «Алгоритми, що модифікують послідовність:»], https://en.cppreference.com/w/cpp/algorithm/remove

=== q32
topic: Контейнери й ітератори
lecture: 21
level: 1
kind: Значення + чому
root: 0
weight: 0.5
--- code
#include <iostream>
#include <vector>
int main() {
    std::vector<int> a;
    a.reserve(10);
    std::vector<int> b;
    b.resize(10);
    std::cout << a.size() << ' ' << (a.capacity() >= 10) << ' ' << b.size() << ' ' << b[9] << '\n';
}
--- expect
0 1 10 0
--- prompt
Пам'ятайте: `size` — кількість елементів, `capacity` — під скільки елементів уже виділено пам'ять.

{{CODE}}

Що виведе програма? Чи можна після `a.reserve(10)` записати `a[0] = 1;`?
--- answer
0 1 10 0. Ні — reserve не створює елементів, a порожній, a[0] — вихід за межі (UB).
--- explain
**Чому.** `reserve` лише виділяє пам'ять (capacity ≥ 10), елементів не додає. `resize(10)` створює 10 елементів, ініціалізованих значенням (нулями).

**Перевірено:** вивід `0 1 10 0`. Запис `a[0]` не запускали — це UB.

**Типова помилка:** `10 1 10 0` — вважати, що reserve змінює розмір.
--- sources
[Лекція 21, «capacity — 1»], https://en.cppreference.com/w/cpp/container/vector/reserve

=== q33
topic: Контейнери й ітератори
lecture: 23
level: 2
kind: Що виведе
root: 0
weight: 0.5
--- code
#include <iostream>
#include <map>
#include <string>
int main() {
    std::map<std::string, int> m{{"b", 2}, {"a", 1}};
    int x = m["c"];
    std::cout << m.size() << ' ' << x << ' ';
    for (const auto& [k, v] : m) {
        std::cout << k << v;
    }
    std::cout << '\n';
}
--- expect
3 0 a1b2c0
--- prompt
{{CODE}}

Що виведе програма? Чому розмір карти змінився після читання `m["c"]`?
--- answer
3 0 a1b2c0. operator[] вставляє ключ, якого немає, з value-initialized значенням (0); std::map зберігає ключі впорядкованими.
--- explain
**Чому.** `operator[]` повертає посилання на значення, тож для відсутнього ключа мусить спершу створити елемент `{"c", 0}`. Для читання без вставки — `find`, `contains` (C++20) або `at` (кидає `std::out_of_range`). Обхід `std::map` іде за зростанням ключів.

**Перевірено:** вивід `3 0 a1b2c0`.

**Типова помилка:** `2 0 b2a1` — «читання не змінює карту» і порядок вставки.
--- sources
[Лекція 23, «map::operator[]»], https://en.cppreference.com/w/cpp/container/map/operator_at

=== q34
topic: Алгоритми STL (лаба 10)
lecture: 24
level: 1
kind: Що виведе
root: 0
weight: 0.5
--- code
#include <algorithm>
#include <iostream>
#include <numeric>
#include <vector>
int main() {
    std::vector<int> v{1, 2, 3, 4};
    std::vector<int> out(v.size());
    std::transform(v.begin(), v.end(), out.begin(), [](int x) {
        return x * x;
    });
    int sum = std::accumulate(out.begin(), out.end(), 0);
    auto big = std::count_if(v.begin(), v.end(), [](int x) {
        return x > 2;
    });
    std::cout << sum << ' ' << big << '\n';
}
--- expect
30 2
--- prompt
{{CODE}}

Що виведе програма? Чому `out` створено з розміром `v.size()`?
--- answer
30 2. transform записує через ітератор out.begin() і не додає елементів, тож місце мусить уже існувати.
--- explain
**Чому.** `transform` дає `1 4 9 16`, сума 30. `count_if` рахує елементи > 2: 3 і 4. Вихідний ітератор лише присвоює елементам, на які вказує; якби `out` був порожнім, запис вийшов би за межі (UB). Альтернатива — `std::back_inserter(out)`.

**Перевірено:** вивід `30 2`.

**Типова помилка:** «transform сам розширить out».
--- sources
[Лекція 24, «Алгоритми, що модифікують послідовність:»], https://en.cppreference.com/w/cpp/algorithm/transform

=== q35
topic: Алгоритми STL (лаба 10)
lecture: 24
level: 2
kind: Таблиця тип/значення
root: 0
weight: 0.5
--- code
#include <iostream>
#include <numeric>
#include <type_traits>
#include <vector>
int main() {
    std::vector<double> d{0.5, 0.5, 0.5};
    auto s1 = std::accumulate(d.begin(), d.end(), 0);
    auto s2 = std::accumulate(d.begin(), d.end(), 0.0);
    static_assert(std::is_same_v<decltype(s1), int>);
    std::cout << s1 << ' ' << s2 << '\n';
}
--- expect
0 1.5
--- prompt
{{CODE}}

Вкажіть тип і значення `s1` та `s2`. Чому вони різні?
--- answer
s1: int, 0. s2: double, 1.5. Тип акумулятора й результату — тип початкового значення; з 0 (int) кожна часткова сума обрізається до int.
--- explain
**Чому.** `accumulate(first, last, init)` повертає тип `init` і на кожному кроці робить `acc = acc + *it`. `0 + 0.5 = 0.5` → у `int` це 0, і так тричі. З `0.0` акумулятор `double`.

**Перевірено:** `static_assert(std::is_same_v<decltype(s1), int>)` проходить; вивід `0 1.5`.

**Типова помилка:** `s1 = 1` або `s1 = 1.5`.
--- sources
окремого слайда про std::accumulate у лекціях немає, https://en.cppreference.com/w/cpp/algorithm/accumulate

=== q36
topic: Алгоритми STL (лаба 10)
lecture: 22
level: 2
kind: Стан після операції
root: 0
weight: 0.5
--- code
#include <algorithm>
#include <iostream>
#include <iterator>
#include <vector>
int main() {
    std::vector<int> src{4, 5, 6};
    std::vector<int> dst{1};
    std::copy(src.begin(), src.end(), std::back_inserter(dst));
    std::vector<int> fixed(2);
    auto end = std::copy_n(src.begin(), 2, fixed.begin());
    std::cout << dst.size() << ' ' << dst.front() << ' ' << (end == fixed.end()) << '\n';
}
--- expect
4 1 1
--- prompt
{{CODE}}

**А.** Що виведе програма?
**Б.** Що повертає `std::copy_n` і навіщо це потрібно в міні-бібліотеці алгоритмів?
--- answer
А: 4 1 1. Б: ітератор, що вказує за останній записаний елемент виходу — щоб продовжити запис з того місця або ланцюжити алгоритми.
--- explain
**Чому.** `back_inserter` перетворює присвоєння через ітератор на `push_back`, тож елементи дописуються після наявної `1`. `copy`/`copy_n` повертають вихідний ітератор після останнього записаного елемента: тут — `fixed.end()`.

**Перевірено:** вивід `4 1 1`.

**Типова помилка:** `3 4 1` — «copy перезаписує dst з початку».
--- sources
[Лекція 22, «<iterator> — допоміжні засоби роботи з ітераторами»], https://en.cppreference.com/w/cpp/algorithm/copy_n

=== q37
topic: Успадкування й поліморфізм
lecture: 15
level: 2
kind: Що виведе
root: 0
weight: 0.5
--- code
#include <iostream>
struct Base {
    virtual const char* name() const {
        return "Base";
    }
    virtual ~Base() = default;
};
struct Derived : Base {
    const char* name() const override {
        return "Derived";
    }
};
void by_ref(const Base& b) {
    std::cout << b.name() << ' ';
}
void by_val(Base b) {
    std::cout << b.name() << ' ';
}
int main() {
    Derived d;
    by_ref(d);
    by_val(d);
    const Base* p = &d;
    std::cout << p->name() << '\n';
}
--- expect
Derived Base Derived
--- prompt
{{CODE}}

Що виведе програма? Чому `by_val` дає інший результат?
--- answer
Derived Base Derived. by_val отримує копію лише частини Base (зрізання), динамічний тип копії — Base.
--- explain
**Чому.** Віртуальний виклик через посилання чи вказівник використовує динамічний тип об'єкта — `Derived`. Передача за значенням створює новий об'єкт типу `Base`, скопійований з базової частини `d` (slicing), тож викликається `Base::name`.

**Перевірено:** вивід `Derived Base Derived`.

**Типова помилка:** `Derived Derived Derived`.
--- sources
[Лекція 15, «Як працюють віртуальні функції»], https://en.cppreference.com/w/cpp/language/virtual

=== q38
topic: Успадкування й поліморфізм
lecture: 15
level: 3
kind: Що виведе
root: 0
weight: 0.5
--- code
#include <iostream>
struct Base {
    Base() {
        std::cout << who() << ' ';
    }
    virtual const char* who() const {
        return "base";
    }
    virtual ~Base() = default;
};
struct Kid : Base {
    Kid() {
        std::cout << who() << ' ';
    }
    const char* who() const override {
        return "kid";
    }
};
int main() {
    Kid k;
    std::cout << '\n';
}
--- expect
base kid 
--- prompt
{{CODE}}

Що виведе програма? Чому в конструкторі `Base` не викликається `Kid::who`?
--- answer
base kid. Під час роботи конструктора Base об'єкт ще має динамічний тип Base — частина Kid не створена, тож віртуальний виклик іде до Base::who.
--- explain
**Чому.** Під час конструювання (і знищення) базового підоб'єкта динамічний тип об'єкта — той клас, чий конструктор виконується. Це захищає від виклику методів `Kid`, які читали б ще не створені поля `Kid`.

**Перевірено:** вивід `base kid`.

**Типова помилка:** `kid kid`.
--- sources
[Лекція 15, «Статичне зв’язування віртуальні функції в конструкторах і деструкторах»], https://en.cppreference.com/w/cpp/language/virtual (розділ «During construction and destruction»)

=== q39
topic: Успадкування й поліморфізм
lecture: 14
level: 2
kind: Що виведе
root: 1
weight: 0.75
--- code
#include <iostream>
struct A {
    A() {
        std::cout << "A";
    }
    virtual ~A() {
        std::cout << "~A";
    }
};
struct B : A {
    B() {
        std::cout << "B";
    }
    ~B() override {
        std::cout << "~B";
    }
};
int main() {
    A* p = new B;
    delete p;
    std::cout << '\n';
}
--- expect
AB~B~A
--- prompt
{{CODE}}

**А.** Що виведе програма?
**Б.** Що зміниться, якщо прибрати `virtual` у деструкторі `A` (і `override` у `B`)?
--- answer
А: AB~B~A. Б: delete через вказівник на базу без віртуального деструктора — невизначена поведінка; на практиці зазвичай викликається лише ~A.
--- explain
**Чому.** Базовий підоб'єкт створюється перед похідним, знищується після нього. Віртуальний деструктор гарантує, що `delete p` почне з `~B`. Без `virtual` видалення об'єкта похідного класу через вказівник на базу — UB (C++ Core Guidelines C.35).

**Перевірено:** вивід `AB~B~A` (GCC 16 з ASan, Clang 21). Варіант без virtual не запускали — UB.

**Типова помилка:** `BA~A~B` або `AB~A~B`.
--- sources
[Лекція 15, «Віртуальні деструктори»], [Лекція 14, «Деструктори не успадковуються»], https://en.cppreference.com/w/cpp/language/destructor

=== q40
topic: Фундаментальні типи та перетворення
lecture: 16
level: 2
kind: Розбір помилок мідтерму · таблиця + оцініть відповідь
root: 11
weight: 1.0
--- show
int a = -6;
unsigned int b = 2;
auto x = a + b;
auto y = 7 / 2;
auto z = 7.0 / 2;
bool flag = -5;
--- code
#include <iostream>
#include <type_traits>
int main() {
    int a = -6;
    unsigned int b = 2;
    auto x = a + b;
    auto y = 7 / 2;
    auto z = 7.0 / 2;
    bool flag = -5;
    std::cout << x << ' ' << y << ' ' << z << ' ' << flag << '\n';
    std::cout << std::is_same_v<decltype(x), unsigned> << std::is_same_v<decltype(y), int> << std::is_same_v<decltype(z), double> << '\n';
}
--- expect
4294967292 3 3.5 1
111
--- prompt
Вважайте, що `unsigned int` має 32 біти. Для кожного виразу вкажіть тип і значення.

{{CODE}}

| Вираз | Тип | Значення |
|---|---|---|
| `x` |  |  |
| `y` |  |  |
| `z` |  |  |
| `flag` |  |  |

**А.** Чому `x` не дорівнює −4?
**Б.** Позначте **Г** (гарантовано стандартом) або **П** (може залежати від платформи): `sizeof(char) == 1`; `sizeof(int) == 4`; `sizeof(long) >= sizeof(int)`; `sizeof(void*) == sizeof(long)`.
**В.** Хтось відповів так: «`x` — `unsigned`, значення — щось більше за `INT_MAX`, бо сума переповнює `int`. `z` — `float`, 3.0. `flag` — `false`, бо −5 від'ємне. `sizeof(char) == 1` — П, `sizeof(void*) == sizeof(long)` — Г». Знайдіть усі хибні твердження й виправте їх.
--- answer
Таблиця: x — unsigned int, 4294967292; y — int, 3; z — double, 3.5; flag — bool, true. А: a перетворюється на unsigned до додавання (звичайні арифметичні перетворення), сума рахується за модулем 2^32: −4 + 2^32 = 4294967292. Б: Г, П, Г, П. В: хибно все, крім типу x: потрібне точне значення 4294967292; переповнення int немає — це перетворення на unsigned; z — double 3.5; flag — true; sizeof(char) == 1 — Г, sizeof(void*) == sizeof(long) — П.
--- explain
**Чому.** `int` і `unsigned int` мають однаковий ранг, тому за звичайними арифметичними перетвореннями `a` перетворюється на `unsigned`: −6 стає 2^32 − 6. Додавання 2 за модулем 2^32 дає 2^32 − 4 = 4294967292. Тип результату — `unsigned int`.
- `7 / 2` — обидва `int`, ділення націло: 3. `7.0 / 2` — `double`, 3.5 (літерал `7.0` має тип `double`, не `float`).
- `bool flag = -5`: будь-яке ненульове значення перетворюється на `true`.
- Г/П: `sizeof(char) == 1` — за означенням; `sizeof(long) >= sizeof(int)` — стандарт упорядковує ранги; `sizeof(int) == 4` і `sizeof(void*) == sizeof(long)` — так на x86-64 Linux, але стандарт цього не гарантує.

**Перевірено:** вивід `4294967292 3 3.5 1` і `111` (GCC 16, Clang 21).

**Типова помилка:** записати «> INT_MAX» замість точного значення або пояснити це «переповненням int». Беззнакова арифметика не переповнюється — вона за означенням за модулем 2^N.
--- sources
[Лекція 16, «Коротко про перетворення типів»], https://en.cppreference.com/w/cpp/language/operator_arithmetic, https://en.cppreference.com/w/cpp/language/sizeof, https://en.cppreference.com/w/cpp/language/types

=== q41
topic: Динамічна пам'ять і розумні вказівники
lecture: 05, 31
level: 2
kind: Розбір помилок мідтерму · сценарій (I)–(III) + оцініть відповідь
root: 12
weight: 1.0
--- show
int* arr = new int[4]{5, 6, 7, 8};
int* mid = arr + 2;
auto u = std::make_unique<int>(31);
int* observer = u.get();
auto owner = std::move(u);
auto s = std::make_shared<int>(44);
std::weak_ptr<int> w = s;
auto t = s;
s.reset(); // (I)
t.reset(); // (II)
delete[] arr; // (III)
--- code
#include <iostream>
#include <memory>
int main() {
    int* arr = new int[4]{5, 6, 7, 8};
    int* mid = arr + 2;
    auto u = std::make_unique<int>(31);
    int* observer = u.get();
    auto owner = std::move(u);
    auto s = std::make_shared<int>(44);
    std::weak_ptr<int> w = s;
    auto t = s;
    s.reset();
    std::cout << (u == nullptr) << ' ' << *owner << ' ' << *t << ' ' << t.use_count() << ' ' << (w.lock() != nullptr) << '\n';
    t.reset();
    std::cout << (w.lock() != nullptr) << ' ' << *observer << ' ' << w.expired() << ' ' << *mid << '\n';
    delete[] arr;
}
--- expect
1 31 44 1 1
0 31 1 7
--- prompt
**Довідка.** `unique_ptr` — єдиний власник, переміщення передає володіння; `shared_ptr` — спільне володіння (об'єкт знищується після останнього власника); `weak_ptr` не володіє, `lock()` створює власника, якщо об'єкт ще живий. `get()` повертає сирий вказівник без передавання володіння. `reset()` без аргументів робить розумний вказівник порожнім. Усі інструкції виконуються послідовно всередині однієї функції.

{{CODE}}

**А.** Після (I): хто володіє об'єктами з числами 31 і 44? Чи порожній `u`?
**Б.** Чи поверне `w.lock()` непорожній вказівник після (I) та, незалежно, після (II)? Поясніть обидва результати.
**В.** Чи придатні `mid` та `observer` до розіменування після (III)? Поясніть для кожного.
**Г.** Чи слід окремо звільняти пам'ять через `mid` або `observer`? Чому?
**Д.** Хтось відповів так: «Після (I) `u` володіє 31. `lock()` після (I) поверне порожній, бо `s` був головним власником, а після (II) — непорожній, бо `t` ще живий. `observer` непридатний: після `move` об'єкт переїхав. Після `delete[]` вказівник `mid` стає `nullptr`, а пам'ять через нього треба звільнити окремо». Знайдіть хибні твердження.
--- answer
А: 31 — owner, 44 — t; u порожній. Б: після (I) — непорожній (t ще власник); після (II) — порожній (власників не лишилося, 44 знищено). В: mid непридатний — масив звільнено, mid висячий; observer придатний — move лише передав володіння, 31 живе в owner. Г: ні: через mid — повторне звільнення (UB), observer не власник, 31 звільнить owner. Д: хибне все: володіє owner; після (I) lock() непорожній, після (II) порожній; observer придатний; delete[] не змінює значення ні arr, ні mid; звільняти через mid не можна.
--- explain
**Чому.**
- `std::move(u)` лише перетворює `u` на rvalue; володіння забирає конструктор `owner`, після чого `u` порожній. Сам об'єкт 31 не рухається в пам'яті, тому `observer` і далі вказує на живий об'єкт.
- `t = s` — два власники. `s.reset()` прибирає одного, `use_count() == 1`, об'єкт живий → `lock()` непорожній. `t.reset()` прибирає останнього: 44 знищено, `w.expired() == true`.
- `delete[] arr` звільняє весь масив, але не змінює значення жодного вказівника. `mid` вказує в середину звільненого блоку: розіменування — UB, `delete[] mid` — UB двічі (не початок блоку і повторне звільнення).

**Перевірено:** вивід `1 31 44 1 1` після (I) і `0 31 1 7` після (II), ще до (III) (GCC 16 з ASan/UBSan, Clang 21). Після (III) нічого не читаємо — це було б UB.

**Типова помилка:** «висячий вказівник — отже, його треба звільнити». Висячий вказівник нічим не володіє; звільняє лише власник.
--- sources
[Лекція 05, «Керування динамічною памяттю»], [Лекція 31, «std::shared_ptr»], [Лекція 31, «std::weak_ptr»], https://en.cppreference.com/w/cpp/memory/weak_ptr/lock, https://en.cppreference.com/w/cpp/language/delete

=== q42
topic: Карта пам'яті
lecture: 04–05
level: 2
kind: Розбір помилок мідтерму · карта пам'яті
root: 13
weight: 2.0
mm: 1
--- show
// ...
int limit = 64;
double factor = 0.0;
std::string banner{"a fairly long banner string"};
void step() {
    int local;
    // ...
}
int main() {
    std::string label{"another long label string"};
    std::vector<int> marks{9, 2, 5};
    std::vector<std::string> tags{
        "north wind is blowing hard",
        "south wind is blowing soft"};
    std::vector<int>* pv =
        new std::vector<int>{70, 80, 90};
    step();
    // ...
}
--- code
#include "where.h"
#include <iostream>
#include <string>
#include <vector>
int limit = 64;
double factor = 0.0;
std::string banner{"a fairly long banner string"};
const char* seg_local = "?";
void step() {
    int local;
    seg_local = where(&local);
}
int main() {
    int anchor = 0;
    where_stack_ref = &anchor;
    std::string label{"another long label string"};
    std::vector<int> marks{9, 2, 5};
    std::vector<std::string> tags{"north wind is blowing hard", "south wind is blowing soft"};
    std::vector<int>* pv = new std::vector<int>{70, 80, 90};
    step();
    std::cout << where(&limit) << ';' << where(&factor) << ';' << where(&banner) << ';' << where(banner.data()) << ';' << seg_local << ';';
    std::cout << where(&label) << ';' << where(label.data()) << ';' << where(&marks) << ';' << where(marks.data()) << ';';
    std::cout << where(&tags) << ';' << where(tags.data()) << ';' << where(tags[0].data()) << ';';
    std::cout << where(&pv) << ';' << where(pv) << ';' << where(pv->data()) << ';';
    std::cout << where("north wind is blowing hard") << ';' << where(reinterpret_cast<const void*>(&step)) << ';';
    delete pv;
}
--- expect
Data;BSS;BSS;Heap;Stack;Stack;Heap;Stack;Heap;Stack;Heap;Heap;Stack;Heap;Heap;ReadOnly Data;Text;
--- dnd
`limit`|Data
`factor`|BSS
об'єкт `banner`|BSS
символи `banner`|Heap
`local` (у `step`)|Stack
об'єкт `label`|Stack
символи `label`|Heap
об'єкт `marks`|Stack
елементи `marks`|Heap
об'єкт `tags`|Stack
блок двох об'єктів `std::string` з `tags`|Heap
символи `tags[0]`|Heap
`pv` (сам вказівник)|Stack
об'єкт `std::vector`, на який вказує `pv`|Heap
числа 70, 80, 90|Heap
рядкові літерали `"north wind…"` тощо|ReadOnly Data
машинний код `step` і `main`|Text
--- prompt
Платформа: x86-64, Linux/ELF. SSO не використовується, оптимізатор нічого не прибрав. Сегменти: **Stack, Heap, BSS, Data, ReadOnly Data, Text**. Стан — під час виконання `step()`, викликаної з `main()`.

{{CODE}}

На папері: зобразіть розташування всіх частин об'єктів; кожен об'єкт чи окремо виділений блок — прямокутником; від об'єкта, що містить вказівник, — стрілку до блоку.
--- answer
limit — Data; factor — BSS; об'єкт banner — BSS, його символи — Heap; local — Stack; об'єкти label, marks, tags і сам pv — Stack; символи label, елементи marks, блок рядків tags і символи кожного з них, об'єкт *pv і його числа — Heap; літерали — ReadOnly Data; код step і main — Text.
--- explain
**Чому.**
- Глобальна з ненульовим константним ініціалізатором → Data; ініціалізована нулем (`0.0`) → BSS.
- Глобальний `std::string` ініціалізується динамічно (конструктор працює до `main`), тому сам об'єкт — у BSS, а символи — в окремому буфері в купі.
- Неініціалізована локальна `local` — у стеку. «Без ініціалізатора» не означає BSS: це правило лише для статичного часу зберігання.
- `tags` — об'єкт у стеку → блок у купі з двох об'єктів `std::string` → у кожного свій буфер символів у купі. Це **не** вказівники на літерали: літерали лише скопіювали.
- `pv` (у стеку) → об'єкт `std::vector` у купі → окремий блок чисел у купі. Два рівні, не один.

**Типові хибні розкладки:** `local` у BSS, «бо не ініціалізована»; `factor` у Data, «бо є ініціалізатор»; глобальний `std::string` у стеку; елементи `tags` як стрілки на літерали; `pv` прямо на блок 70, 80, 90; забуті літерали чи код функцій.

**Перевірено:** програма друкує, куди насправді потрапила кожна адреса (GCC 16 і Clang 21, -O0, той самий результат). Перевірка йшла на macOS: Mach-O секції зіставлено з ELF (`__text` → Text, `__cstring`/`__const` → ReadOnly Data, `__data` → Data, `__bss`/`__common` → BSS).
--- sources
[Лекція 05, «Керування динамічною памяттю»], [Лекція 06, «Статичні локальні змінні»], [Лекція 06, «Статичні функції та глобальні змінні»] (окремого слайда про сегменти ELF у лекціях немає), https://en.cppreference.com/w/cpp/language/storage_duration, https://en.cppreference.com/w/cpp/language/initialization

=== q43
topic: Класи та час життя
lecture: 11–13, 18
level: 2
kind: Розбір помилок мідтерму · що виведе + оцініть відповідь
root: 1
weight: 2.0
--- show
struct Cell {
    char id;
    explicit Cell(char c) : id(c) {
        print("+", id);
    }
    Cell(const Cell& p) : id(p.id) {
        print("copy(", id, ")");
    }
    ~Cell() {
        print("-", id);
    }
};
struct Box {
    Cell left;
    Cell right;
    Box() : right('L'), left('K') {
        print("B");
    }
    ~Box() {
        print("~B");
    }
};
void demo() {
    Box x;
    {
        Cell p('R');
        Cell q = p;
    }
}
--- code
#include <iostream>
#include <stdexcept>
template<class... A> void print(const A&... a) {
    (std::cout << ... << a);
    std::cout << ' ';
}
char boom = 0;
struct Cell {
    char id;
    explicit Cell(char c) : id(c) {
        if (c == boom) {
            throw std::runtime_error("boom");
        }
        print("+", id);
    }
    Cell(const Cell& p) : id(p.id) {
        print("copy(", id, ")");
    }
    ~Cell() {
        print("-", id);
    }
};
struct Box {
    Cell left;
    Cell right;
    Box() : right('L'), left('K') {
        print("B");
    }
    ~Box() {
        print("~B");
    }
};
void demo() {
    Box x;
    {
        Cell p('R');
        Cell q = p;
    }
}
int main() {
    demo();
    std::cout << '\n';
    boom = 'L';
    try {
        Box y;
    }
    catch (const std::exception&) {
        std::cout << "caught";
    }
    std::cout << '\n';
}
--- expect
+K +L B +R copy(R) -R -R ~B -L -K 
+K -K caught
--- prompt
Конструктори й деструктори (окрім окремо зазначеного сценарію Г) не кидають виключень.

{{CODE}}

Умовна `print(...)` виводить усі аргументи підряд, без роздільників між ними; після кожного виклику додається один пробіл.

**А.** Запишіть послідовність повідомлень під час `demo()`.
**Б.** Чому члени `left` і `right` створюються саме в такому порядку?
**В.** `Cell q = p;` — конструювання чи присвоєння? Який метод викликається?
**Г.** В окремому сценарії конструктор `Cell('L')` кидає виключення до завершення. Які деструктори викличуться?
**Д.** Хтось відповів так: «`+L +K B …`, бо члени створюються в порядку списку ініціалізації; `~B` друкується в самому кінці, після знищення членів. У сценарії Г викличуться деструктори `left`, `right` і `~Box`, бо члени створені ще до тіла конструктора». Знайдіть хибні твердження.
--- answer
А: +K +L B +R copy(R) -R -R ~B -L -K. Б: члени створюються в порядку оголошення в класі (left, потім right), список ініціалізації порядок не змінює; тіло Box — після членів. В: конструювання, Cell(const Cell&). Г: лише -K: left створено повністю, right не завершив конструктор, Box теж — їхні деструктори не викликаються. Д: хибно: порядок задає оголошення, а не список (+K +L); тіло ~Box виконується до знищення членів (~B перед -L -K); у Г знищується лише left.
--- explain
**Чому.**
- Конструювання: спершу члени в порядку оголошення (`left('K')`, потім `right('L')`), потім тіло `Box()` → `B`. Порядок у списку ініціалізації ігнорується (GCC і Clang навіть попереджають `-Wreorder`).
- `Cell q = p;` — копіювальна ініціалізація нового об'єкта → конструктор копіювання. Присвоєння буває лише для вже існуючого об'єкта.
- Знищення — у зворотному порядку: спершу тіло `~Box()` (`~B`), потім члени: `right`, `left`.
- Виключення в конструкторі `right`: об'єкт вважається створеним лише після завершення конструктора. `right` і `Box` не створені — їхні деструктори не викликаються; вже створений `left` знищується.

**Перевірено:** вивід `+K +L B +R copy(R) -R -R ~B -L -K ` і для сценарію Г — `+K -K caught` (GCC 16 з ASan/UBSan, Clang 21).
--- sources
[Лекція 11, «Список ініціалізації»], [Лекція 11, «Деструктори»], [Лекція 13, «Неявно створювані методи класів»], [Лекція 18, «Використання виключень»], https://en.cppreference.com/w/cpp/language/constructor, https://en.cppreference.com/w/cpp/language/destructor

=== q44
topic: Посилання, переміщення, forwarding
lecture: 29
level: 2
kind: Розбір помилок мідтерму · що виведе + оцініть відповідь
root: 4
weight: 1.0
--- show
void use(const std::string&) {
    print("L");
}
void use(std::string&&) {
    print("R");
}
template<class T> void relay(T&& x) {
    use(x);
    use(std::forward<T>(x));
}
void demo() {
    int n = 8;
    int& alias = n;
    alias -= 3;
    std::string s = "abc";
    relay(s); // (1)
    relay(std::string{"xyz"}); // (2)
    use(std::move(s)); // (3)
}
--- code
#include <iostream>
#include <string>
#include <type_traits>
#include <utility>
void print(const char* s) {
    std::cout << s;
}
void use(const std::string&) {
    print("L");
}
void use(std::string&&) {
    print("R");
}
template<class T> void relay(T&& x) {
    std::cout << '[' << std::is_same_v<T, std::string&> << std::is_same_v<T, std::string> << std::is_same_v<decltype(x), std::string&> << std::is_same_v<decltype(x), std::string&&> << ']';
    use(x);
    use(std::forward<T>(x));
}
int main() {
    int n = 8;
    int& alias = n;
    alias -= 3;
    std::string s = "abc";
    std::cout << n << ' ';
    relay(s);
    std::cout << ' ';
    relay(std::string{"xyz"});
    std::cout << ' ';
    use(std::move(s));
    std::cout << '\n';
}
--- expect
5 [1010]LL [0101]LR R
--- prompt
{{CODE}}

Вважайте, що викликається `demo()`. Умовна `print(...)` виводить рядок без роздільників.

**А.** Чому дорівнює `n` після зміни `alias`?
**Б.** Що виведуть (1), (2), (3)?
**В.** Для (1) і (2) визначте виведений тип `T` та тип параметра `x` після підстановки. Поясніть причину відмінності.
**Г.** Чому `x` завжди lvalue-вираз? Навіщо потрібен `std::forward`?
**Д.** Хтось відповів так: «(1) — `L`, (2) — `R`, (3) — `LR`. У (1) `T = const std::string&`. `x` — lvalue, бо його передали через `&&`». Знайдіть хибні твердження.
--- answer
А: 5 — alias лише інше ім'я n. Б: (1) LL, (2) LR, (3) R. В: (1) T = std::string&, x: std::string& (згортання & && → &); (2) T = std::string, x: std::string&&; різниця — категорія аргументу: lvalue s чи тимчасовий об'єкт. Г: x має ім'я, а будь-який іменований вираз — lvalue; std::forward<T> повертає x як rvalue лише тоді, коли T не є посиланням, тобто зберігає категорію початкового аргументу. Д: хибно все: relay щоразу двічі викликає use (LL і LR), (3) — один виклик (R); у T немає const; x — lvalue, бо має ім'я, а не через &&.
--- explain
**Чому.** Для `T&&` у шаблоні (forwarding reference) з lvalue типу `std::string` виводиться `T = std::string&`, а `std::string& &&` згортається в `std::string&`. З тимчасовим об'єктом `T = std::string`, тип `x` — `std::string&&`. `const` з'явився б лише для `const`-аргументу. Всередині `relay` виклик `use(x)` завжди обирає `const std::string&` (L), а `use(std::forward<T>(x))` повторює категорію аргументу. `use(std::move(s))` — один прямий виклик з rvalue (R).

**Перевірено:** вивід `5 [1010]LL [0101]LR R` (GCC 16, Clang 21), де `[1010]` означає `T = std::string&`, `x: std::string&`, а `[0101]` — `T = std::string`, `x: std::string&&`.
--- sources
[Лекція 29, «Колапс посилань»], [Лекція 29, «Perfect forwarding»], https://en.cppreference.com/w/cpp/language/reference (forwarding references, reference collapsing), https://en.cppreference.com/w/cpp/utility/forward

=== q45
topic: Ініціалізація: агрегати, звуження
lecture: 28
level: 2
kind: Розбір помилок мідтерму · таблиця + оцініть відповідь
root: 14
weight: 2.0
--- show
struct Reading {
    int count;
    double gain;
};
struct Probe {
    explicit Probe(int id) : id(id) {}
    int id;
};
--- header
struct Reading {
    int count;
    double gain;
};
struct Probe {
    explicit Probe(int id) : id(id) {}
    int id;
};
--- cases
ok|int a;
ok|int b{};
ok|Reading m{11, 0.75};
ok|Reading z{};
ok|Probe x(9);
ok|Probe y{9};
err|Probe q = 9;
err|int k{3.7};
ok|int t(3.7);
--- code
#include <iostream>
struct Reading {
    int count;
    double gain;
};
struct Probe {
    explicit Probe(int id) : id(id) {}
    int id;
};
int main() {
    int b{};
    Reading m{11, 0.75};
    Reading z{};
    Probe x(9);
    Probe y{9};
    int t(3.7);
    std::cout << b << ' ' << m.count << ' ' << m.gain << ' ' << z.count << ' ' << z.gain << ' ' << x.id << ' ' << y.id << ' ' << t << '\n';
}
--- expect
0 11 0.75 0 0 9 9 3
--- prompt
Для кожного рядка визначте, чи оголошення синтаксично коректне за правилами C++20, і вкажіть значення змінної або її полів, якщо вони визначені. Рядки розглядайте незалежно, всередині функції (автоматичні локальні змінні). Не читайте неініціалізованих значень.

{{CODE}}

| Оголошення | Синтаксично коректне? | Значення (якщо визначені) |
|---|---|---|
| `int a;` |  |  |
| `int b{};` |  |  |
| `Reading m{11, 0.75};` |  |  |
| `Reading z{};` |  |  |
| `Probe x(9);` |  |  |
| `Probe y{9};` |  |  |
| `Probe q = 9;` |  |  |
| `int k{3.7};` |  |  |
| `int t(3.7);` |  |  |

**А.** Чим відрізняються `int a;` та `int b{};`? Чому читання `a` небезпечне?
**Б.** Чому `Reading` можна ініціалізувати переліком значень без власного конструктора?
**В.** Навіщо `explicit`? Яка відмінність між `Probe x(9)` та `Probe q = 9`?
**Г.** Що таке звуження (narrowing) і чому фігурні дужки корисні для його запобігання?
**Д.** Хтось відповів так: «`int a;` — 0. `Reading z{};` — некоректне: `gain` лишається невизначеним. `Probe x(9)` і `Probe y{9}` — некоректні через `explicit`. `Reading` можна ініціалізувати списком, бо компілятор генерує конструктор з `initializer_list`. Фігурні дужки забороняють будь-які неявні перетворення». Знайдіть хибні твердження.
--- answer
Таблиця: a — так, значення невизначене; b — так, 0; m — так, 11 і 0.75; z — так, 0 і 0.0; x — так, id 9; y — так, id 9; q — ні; k — ні; t — так, 3. А: a не ініціалізована (невизначене значення, читання — UB), b — value-ініціалізація нулем. Б: Reading — агрегат, працює агрегатна ініціалізація полів по черзі; жодного конструктора, тим більше з initializer_list, немає. В: explicit забороняє неявне перетворення int → Probe: x(9) — пряма ініціалізація (можна), q = 9 — копіювальна (не можна). Г: звуження — неявне перетворення з можливою втратою значення (double → int); {} забороняють саме звуження, а не всі перетворення (int → double у {} дозволено). Д: хибно все.
--- explain
**Чому.** `int a;` у функції — default-ініціалізація: значення невизначене, а не 0. `Reading z{}` — value-ініціалізація агрегата: усі поля нулі. `explicit` блокує лише копіювальну ініціалізацію (`= 9`) і неявні перетворення; пряма (`(9)`) і пряма списком (`{9}`) дозволені. `int k{3.7}` — звуження в списковій ініціалізації → помилка; `int t(3.7)` — звичайне перетворення з відкиданням дробової частини.

**Перевірено:** `-fsyntax-only -pedantic-errors` у GCC 16 і Clang 21 для кожного рядка; значення `0 11 0.75 0 0 9 9 3` отримано запуском.
--- sources
[Лекція 28, «Види ініціалізації – шпаргалка»], [Лекція 13, «explicit-конструктори»], https://en.cppreference.com/w/cpp/language/aggregate_initialization, https://en.cppreference.com/w/cpp/language/explicit, https://en.cppreference.com/w/cpp/language/list_initialization

=== q46
topic: Шаблони
lecture: 17
level: 2
kind: Розбір помилок мідтерму · таблиця + оцініть відповідь
root: 0
weight: 2.0
--- show
template<class T> T choose(T a, T b) {
    return a < b ? b : a;
}
template<class T, std::size_t N> struct Buffer {
    T data[N];
    T& first() {
        return data[0];
    }
};
auto a = choose(8, 3); // (1)
auto b = choose(8, 3.0); // (2)
auto c = choose<double>(8, 3.0); // (3)
Buffer<int, 2> x{{1, 2}};
Buffer<int, 5> y{{1, 2, 3, 4, 5}};
--- header
#include <cstddef>
template<class T> T choose(T a, T b) {
    return a < b ? b : a;
}
template<class T, std::size_t N> struct Buffer {
    T data[N];
    T& first() {
        return data[0];
    }
};
--- cases
ok|auto a = choose(8, 3);
err|auto b = choose(8, 3.0);
ok|auto c = choose<double>(8, 3.0);
err|Buffer<int, 2> x{{1, 2}};\nBuffer<int, 5> y{{1, 2, 3, 4, 5}};\nx = y;
--- code
#include <cstddef>
#include <iostream>
#include <type_traits>
template<class T> T choose(T a, T b) {
    return a < b ? b : a;
}
template<class T, std::size_t N> struct Buffer {
    T data[N];
    T& first() {
        return data[0];
    }
};
int main() {
    auto a = choose(8, 3);
    auto c = choose<double>(8, 3.0);
    Buffer<int, 2> x{{1, 2}};
    Buffer<int, 5> y{{1, 2, 3, 4, 5}};
    std::cout << a << ' ' << std::is_same_v<decltype(a), int> << ' ' << c << ' ' << std::is_same_v<decltype(c), double> << ' ' << std::is_same_v<decltype(x), decltype(y)> << ' ' << x.first() << '\n';
}
--- expect
8 1 8 1 0 1
--- prompt
Розгляньте виклики (1)–(3) незалежно.

{{CODE}}

**А.** Для (1)–(3) вкажіть, чи синтаксично коректний виклик, тип `T` та значення змінної.

| | Синтаксично коректний? | T | Значення |
|---|---|---|---|
| (1) |  |  |  |
| (2) |  |  |  |
| (3) |  |  |  |

**Б.** Чому (2) не компілюється? Запропонуйте виправлення.
**В.** Чи однакові типи `x` і `y`? Чи можна присвоїти `x = y`? Чому?
**Г.** Чим `N`, значення якого є аргументом шаблону, відрізняється від звичайного параметра `std::size_t n`, що передається функції під час виконання?
**Д.** Хтось відповів так: «(2) не компілюється, бо звуження `double` до `int` так само погане, як підвищення `int` до `double`, і компілятор не може обрати. `x` має тип `int[2]`, `y` — `int[5]`, тому `x = y` неможливе. Інстанціювання — це коли ми викликаємо шаблон і `T` замінюється на тип». Знайдіть хибні твердження.
--- answer
А: (1) так, int, 8; (2) ні; (3) так, double, 8.0. Б: T виводиться з кожного аргументу окремо: int з 8 і double з 3.0 — суперечність; під час виведення неявні перетворення не розглядаються. Виправлення: choose<double>(8, 3.0), choose(8.0, 3.0) або два параметри типу. В: ні: Buffer<int, 2> і Buffer<int, 5> — різні типи (N входить у тип), присвоєння між ними немає. Г: N — константа часу компіляції і частина типу (задає розмір масиву data); n відоме лише під час виконання. Д: хибно: причина — конфлікт виведення, а не ранги перетворень; типи — Buffer<int, 2> і Buffer<int, 5>, а не масиви; інстанціювання — породження компілятором конкретної спеціалізації (функції чи класу) для заданих аргументів шаблону, а не сам виклик.
--- explain
**Чому.** Перевантаження й ранги перетворень з'являються вже **після** виведення: для `choose(8, 3.0)` кандидата немає взагалі, бо `T` не вивівся. Для класу кожен набір аргументів шаблону дає окремий тип; `x = y` не компілюється.

**Перевірено:** вивід `8 1 8 1 0 1` (GCC 16, Clang 21); `choose(8, 3.0)` і `x = y` — помилки в обох компіляторах (`-fsyntax-only -pedantic-errors`).
--- sources
[Лекція 17, «Складніші випадки виведення типів»], [Лекція 17, «Параметри шаблонів – не типи»], [Лекція 17, «Явне інстанціювання»], https://en.cppreference.com/w/cpp/language/template_argument_deduction, https://en.cppreference.com/w/cpp/language/class_template

=== q47
topic: Перевантаження та constexpr
lecture: 07, 27
level: 2
kind: Розбір помилок мідтерму · таблиця + оцініть відповідь
root: 7
weight: 2.0
--- show
constexpr int adjust(int n) {
    return n + 1;
}
int adjust(long n) {
    return static_cast<int>(n) + 10;
}
int n = 4;
constexpr int a = adjust(4); // (1)
int b = adjust(n); // (2)
constexpr int c = adjust(4L); // (3)
auto d = adjust(4.0); // (4)
--- header
constexpr int adjust(int n) {
    return n + 1;
}
int adjust(long n) {
    return static_cast<int>(n) + 10;
}
--- cases
ok|constexpr int a = adjust(4);
ok|int n = 4;\nint b = adjust(n);
err|constexpr int c = adjust(4L);
err|auto d = adjust(4.0);
--- code
#include <iostream>
constexpr int adjust(int n) {
    return n + 1;
}
int adjust(long n) {
    return static_cast<int>(n) + 10;
}
int main() {
    int n = 4;
    constexpr int a = adjust(4);
    int b = adjust(n);
    std::cout << a << ' ' << b << ' ' << adjust(4L) << '\n';
}
--- expect
5 5 14
--- prompt
Розгляньте оголошення (1)–(4) незалежно.

{{CODE}}

**А.** Для (1)–(4) вкажіть обране перевантаження (або причину некоректності) і значення ініціалізованої змінної, якщо оголошення коректне.
**Б.** Чи зобов'язане обчислення (2) відбуватися під час компіляції? Чому?
**В.** Чому (3) некоректне, хоча аргумент відомий під час компіляції?
**Г.** Чому (4) неоднозначне? Чи надає `constexpr` пріоритет функції?
**Д.** Хтось відповів так: «(4) обирає `adjust(int)`, бо `4.0` звужується до `int`; `d = 5`. (3) некоректне, бо `long` не можна перетворити на `int`. `constexpr` надає функції пріоритет, коли аргумент відомий під час компіляції». Знайдіть хибні твердження.
--- answer
А: (1) adjust(int), 5; (2) adjust(int), 5; (3) некоректне: обрано adjust(long) (точний збіг), а вона не constexpr — у constexpr-ініціалізації її викликати не можна; (4) некоректне: неоднозначний виклик. Б: ні — n не константа, constexpr-функція може виконуватися під час виконання (обов'язкове обчислення під час компіляції дає лише consteval або константний контекст). В: див. (3): спершу вибір перевантаження за типом аргументу, і лише потім перевірка, чи можна обчислити константно. Г: double → int і double → long — перетворення однакового рангу, жодне не краще; constexpr у виборі перевантаження не бере участі. Д: хибно все: (4) не компілюється; long → int перетворити можна, просто adjust(long) — точний збіг; constexpr пріоритету не дає.
--- explain
**Чому.** Вибір перевантаження дивиться лише на типи аргументів: `4` → `int` (точний збіг з `adjust(int)`), `4L` → `long` (точний збіг з `adjust(long)`), `4.0` → два перетворення однакового рангу → неоднозначність. Після вибору `constexpr int c = …` вимагає константного виразу, а `adjust(long)` не `constexpr` → помилка.

**Перевірено:** вивід `5 5 14` (`adjust(4L)` під час виконання дає 14, тобто обрано `adjust(long)`); (3) і (4) — помилки в GCC 16 і Clang 21.
--- sources
[Лекція 07, «Вибір перевантажених функцій»], [Лекція 07, «Неоднозначності»], [Лекція 27, «constexpr-функції»], https://en.cppreference.com/w/cpp/language/overload_resolution, https://en.cppreference.com/w/cpp/language/constexpr

=== q48
topic: Виключення і RAII
lecture: 18
level: 2
kind: Розбір помилок мідтерму · що виведе + оцініть відповідь
root: 2
weight: 1.0
--- show
struct Guard {
    char id;
    explicit Guard(char c) : id(c) {}
    ~Guard() {
        print(id);
    }
};
void g() {
    Guard b{'Q'};
    throw std::runtime_error("failure");
}
void f() {
    auto p = std::make_unique<int>(7);
    Guard a{'W'};
    g();
    Guard c{'Z'};
}
int main() {
    try {
        Guard x{'H'};
        f();
    }
    catch (const std::runtime_error&) {
        print('!');
    }
}
--- code
#include <iostream>
#include <memory>
#include <stdexcept>
void print(char c) {
    std::cout << c;
}
struct Tracked {
    ~Tracked() {
        print('p');
    }
};
struct Guard {
    char id;
    explicit Guard(char c) : id(c) {}
    ~Guard() {
        print(id);
    }
};
void g() {
    Guard b{'Q'};
    throw std::runtime_error("failure");
}
void f() {
    auto p = std::make_unique<Tracked>();
    Guard a{'W'};
    g();
    Guard c{'Z'};
}
int main() {
    try {
        Guard x{'H'};
        f();
    }
    catch (const std::runtime_error&) {
        print('!');
    }
    print('\n');
}
--- expect
QWpH!
--- prompt
{{CODE}}

`print(c)` виводить один символ, без роздільників.

**А.** Вкажіть точний вивід.
**Б.** Чому деструктор `c` не викликається? Який порядок знищення інших `Guard`?
**В.** Чи звільниться ресурс `p`? Чому?
**Г.** Чи повернеться виконання в `g()` після `throw`?
**Д.** Хтось відповів так: «Вивід `QWH!Z` — `c` теж знищується під час розгортання стека. Ресурс `p` треба звільнити в `catch` вручну, бо `f()` не дійшла до кінця». Знайдіть хибні твердження.
--- answer
А: QWH!. Б: c ще не створено — виключення вилетіло раніше; знищуються лише створені об'єкти, у зворотному порядку: b (Q), a (W), x (H), потім catch (!). В: так — деструктор unique_ptr під час розгортання стека звільняє int (RAII). Г: ні: керування переходить до відповідного catch і не повертається. Д: хибно: Z не друкується (c не створено); вручну звільняти p не треба й неможливо — це робить unique_ptr.
--- explain
**Чому.** Під час розгортання стека викликаються деструктори всіх повністю створених автоматичних об'єктів на шляху від `throw` до `catch`, у зворотному порядку створення: спершу `g()` (b), потім `f()` (a, далі p), потім блок `try` (x). Лише після цього виконується `catch`.

**Перевірено:** у перевірочній програмі замість `int` під `unique_ptr` — тип, деструктор якого друкує `p`. Вивід `QWpH!` (GCC 16 з ASan/UBSan, Clang 21) показує і порядок, і те, що `p` звільнено. В оригінальному коді `p` нічого не друкує, отже вивід `QWH!`.
--- sources
[Лекція 18, «Використання виключень»], [Лекція 31, «std::unique_ptr»], https://en.cppreference.com/w/cpp/language/throw (stack unwinding), https://en.cppreference.com/w/cpp/memory/unique_ptr

=== q49
topic: Препроцесор
lecture: 08
level: 2
kind: Розбір помилок мідтерму · розгортання + оцініть відповідь
root: 15
weight: 1.0
--- show
#define SQUARE(x) x * x
#define MODE 0
#ifdef MODE
constexpr int branch = 1;
#else
constexpr int branch = 2;
#endif
int a = SQUARE(5 + 2);
--- header
#define SQP(x) (x)**2
--- cases
err|int w = SQP(5 + 2);
err|int a2 = [](int x) { return x * x; };
ok|auto sq = [](int x) { return x * x; };\nint i = 1;\nint a3 = sq(++i);
--- code
#include <iostream>
#define SQUARE(x) x * x
#define SQ2(x) (x) * (x)
#define SQ3(x) ((x) * (x))
#define MODE 0
#ifdef MODE
constexpr int branch = 1;
#else
constexpr int branch = 2;
#endif
#if MODE
constexpr int branch_if = 1;
#else
constexpr int branch_if = 2;
#endif
int a = SQUARE(5 + 2);
int main() {
    std::cout << a << ' ' << branch << ' ' << branch_if << ' ' << 100 / SQ2(5) << ' ' << 100 / SQ3(5) << '\n';
}
--- expect
17 1 2 100 4
--- prompt
{{CODE}}

**А.** Який вираз одержить компілятор після розгортання `SQUARE`? Яке значення `a`?
**Б.** Як переписати макрос, щоб цей випадок працював правильно?
**В.** Після оголошення `int i = 1;` розгляньте виклик `SQUARE(++i)`. Чому після деяких способів виправлення макроса він усе ще небезпечний? Наведіть приклад такого виправлення та поясніть причину. Числа не обчислюйте.
**Г.** Чому дорівнює `branch`? А якщо замінити `#ifdef MODE` на `#if MODE`?
**Д.** Хтось відповів так: «Виправлення: `#define SQUARE(x) (x)**2`; або `(x)*(x)` — цього досить завжди. `SQUARE(++i)` — просто помилка. Альтернатива без подвійного обчислення: `int a = [](int x) { return x * x; };`». Знайдіть хибні твердження.
--- answer
А: 5 + 2 * 5 + 2, a = 17. Б: #define SQUARE(x) ((x) * (x)). В: ((++i) * (++i)) — аргумент підставляється двічі, i змінюється двічі без упорядкування — UB (дужки цього не виправляють). Г: branch = 1 (#ifdef перевіряє лише, чи MODE визначено); з #if MODE — 2, бо MODE дорівнює 0. Д: хибно: у C++ немає оператора **; (x)*(x) без зовнішніх дужок ламається, напр. 100 / SQUARE(5) дає 100; «просто помилка» — без пояснення UB бал не дають; лямбду треба викликати, а не присвоювати int: constexpr int square(int x) { return x * x; } або auto sq = [](int x) { return x * x; }; sq(++i).
--- explain
**Чому.** Препроцесор підставляє текст, не значення: `5 + 2 * 5 + 2` → множення першим → 17. Зовнішні дужки потрібні через сусідні оператори: `100 / (5) * (5)` = 100, а `100 / ((5) * (5))` = 4. Подвійне обчислення аргументу не лікується жодними дужками — лише функцією, де аргумент обчислюється рівно раз.

**Перевірено:** вивід `17 1 2 100 4` (GCC 16, Clang 21); `(x)**2` і присвоєння лямбди змінній `int` — помилки компіляції в обох; виклик лямбди `sq(++i)` компілюється.
--- sources
[Лекція 08, «Макроси з аргументами»], [Лекція 08, «Умовна компіляція»], https://en.cppreference.com/w/cpp/preprocessor/replace, https://en.cppreference.com/w/cpp/preprocessor/conditional, https://en.cppreference.com/w/cpp/language/eval_order

=== q50
topic: Шаблони
lecture: 17
level: 2
kind: Іспит · виведення, згортки, інстанціювання
root: 24
weight: 2.0
--- show
template <typename T>
T larger(T a, T b) {
    return a < b ? b : a;
}
template <typename... Ts>
auto diff(Ts... xs) {
    return (xs - ...);
}
template <typename T>
struct Wrapper {
    T value{};
    void print() const {
        std::cout << value;
    }
};
struct Point {
    int x = 1;
};
--- code
#include <iostream>
template <typename T>
T larger(T a, T b) {
    return a < b ? b : a;
}
template <typename... Ts>
auto diff(Ts... xs) {
    return (xs - ...);
}
template <typename... Ts>
auto diff_left(Ts... xs) {
    return (... - xs);
}
template <typename T>
struct Wrapper {
    T value{};
    void print() const {
        std::cout << value;
    }
};
struct Point {
    int x = 1;
};
int main() {
    Wrapper<Point> w;
    std::cout << larger(6, 2) << ' ' << larger<int>(6, 2.5) << ' ' << diff(20, 5, 3) << ' ' << diff_left(20, 5, 3) << ' ' << diff(4) << ' ' << w.value.x << '\n';
}
--- expect
6 6 18 12 4 1
--- cases
ok|auto a = larger(6, 2);
err|auto a = larger(6, 2.5);
ok|auto a = larger<int>(6, 2.5);
ok|auto a = diff(20, 5, 3);
err|auto a = diff();
ok|Wrapper<Point> w;
err|Wrapper<Point> w;\nw.print();
--- prompt
Розгляньте рядки таблиці незалежно.

{{CODE}}

**А.** Заповніть таблицю. Якщо виклик синтаксично некоректний, решту клітинок залиште порожніми.

| Виклик | Синтаксично коректний? | `T` або кількість елементів пакета | Значення виразу |
|---|---|---|---|
| `larger(6, 2)` |  |  |  |
| `larger(6, 2.5)` |  |  |  |
| `larger<int>(6, 2.5)` |  |  |  |
| `diff(20, 5, 3)` |  |  |  |
| `diff()` |  |  |  |

**Б.** Запишіть `diff(20, 5, 3)` звичайним виразом із дужками. Яким буде значення, якщо у тілі написати `(... - xs)`?
**В.** Поясніть причину некоректності кожного некоректного рядка таблиці й запропонуйте виправлення.
**Г.** Чи синтаксично коректні `Wrapper<Point> w;` і `w.print();`? Що зміниться, якщо додати рядок `template struct Wrapper<Point>;`?
**Д.** Хтось відповів: «`larger(6, 2.5)` не компілюється, бо перетворення `int → double` і `double → int` рівноцінні». Що тут хибно?
--- answer
А: larger(6, 2) — так, int, 6; larger(6, 2.5) — ні; larger<int>(6, 2.5) — так, int, 6; diff(20, 5, 3) — так, 3, 18; diff() — ні. Б: 20 - (5 - 3) = 18; ліва згортка: (20 - 5) - 3 = 12. В: T виводиться окремо з кожного аргументу — int і double, конфлікт; виправлення larger<double>(6, 2.5) або два параметри типу. Унарна згортка для - не визначена для порожнього пакета; виправлення — бінарна форма (xs - ... - 0) або обов'язковий перший параметр. Г: перший рядок коректний, другий — ні: тіло print інстанціюється лише під час використання, а для Point немає operator<<. Явне інстанціювання породжує всі методи, тому помилка з'явиться одразу. Д: до ранжування перетворень справа не доходить: виведення T не вдалося, кандидата немає.
--- explain
**Чому.** Виведення йде окремо для кожного параметра й не враховує неявних перетворень. Коли `T` задано явно (`larger<int>`), виводити нічого: `2.5` звичайно перетворюється на `int` 2, більше з 6 і 2 — 6.

`(xs - ...)` — унарна **права** згортка: три крапки праворуч, групування справа. Для порожнього пакета унарна згортка дозволена лише з `&&`, `||` і комою.

Методи класу-шаблону інстанціюються за потреби. `Wrapper<Point>` як тип — коректний, і `w.value` можна читати; помилка виникає в момент використання `print`.

**Перевірено:** вивід `6 6 18 12 4 1` (GCC 16, Clang 21); некоректні рядки відхиляють обидва компілятори.

**Типова помилка:** порахувати `(xs - ...)` зліва направо (12) або назвати причиною конфлікту `T` «рівноцінні перетворення».
--- sources
[Лекція 17, «Складніші випадки виведення типів»], [Лекція 17, «Види згорток»], [Лекція 17, «Явне інстанціювання»], https://en.cppreference.com/w/cpp/language/fold, https://en.cppreference.com/w/cpp/language/template_argument_deduction

=== q51
topic: Спеціалізація та перевантаження шаблонів
lecture: 17
level: 2
kind: Іспит · яка версія спрацює
root: 24
weight: 1.0
--- show
template <typename T>
struct Tag {
    static constexpr char id = 'P';
};
template <typename T>
struct Tag<T*> {
    static constexpr char id = 'R';
};
template <>
struct Tag<int> {
    static constexpr char id = 'I';
};

template <typename T>
void info(T) {        // (1)
    print('A');
}
template <>
void info(int*) {     // (2)
    print('B');
}
template <typename T>
void info(T*) {       // (3)
    print('C');
}
void info(double) {   // (4)
    print('D');
}
--- code
#include <iostream>
void print(char c) {
    std::cout << c;
}
template <typename T>
struct Tag {
    static constexpr char id = 'P';
};
template <typename T>
struct Tag<T*> {
    static constexpr char id = 'R';
};
template <>
struct Tag<int> {
    static constexpr char id = 'I';
};
template <typename T>
void info(T) {
    print('A');
}
template <>
void info(int*) {
    print('B');
}
template <typename T>
void info(T*) {
    print('C');
}
void info(double) {
    print('D');
}
int main() {
    std::cout << Tag<int>::id << Tag<int*>::id << Tag<const int>::id << Tag<double**>::id << '\n';
    int x = 1;
    info(&x);
    info(2.5);
    info(2);
    info<>(2.5);
}
--- expect
IRPR
CDAA
--- prompt
`print(c)` виводить один символ.

{{CODE}}

**А.** Вкажіть значення `Tag<int>::id`, `Tag<int*>::id`, `Tag<const int>::id`, `Tag<double**>::id`.
**Б.** Дано `int x = 1;`. Що виведе кожен виклик: `info(&x);`, `info(2.5);`, `info(2);`, `info<>(2.5);`?
**В.** Поясніть, чому для `info(&x)` обрано саме цю версію. Чому версія (2) бере або не бере участі у виборі?
**Г.** Що написати замість (2), щоб `info(&x)` гарантовано виводив `B`? Чи можна зробити це частковою спеціалізацією функції?
--- answer
А: I, R, P, R. Б: C, D, A, A. В: порівнюються лише первинні шаблони (1) і (3) та звичайна функція (4). Обидва шаблони дають точний збіг, (3) більш спеціалізований. (2) — спеціалізація шаблону (1), у виборі перевантаження участі не бере; її розглянули б, лише якби обрали (1). Г: звичайну функцію void info(int*): за рівного збігу вона краща за шаблон. Часткової спеціалізації функцій у C++ немає.
--- explain
**Чому.** `Tag<const int>`: спеціалізація написана для точно `int`, тому `const int` іде в первинний шаблон. `double**` підходить під `T*` з `T = double*`.

`info(2)`: для (1) `T = int` — точний збіг, для (4) потрібне перетворення `int → double`. Точний збіг шаблону кращий за перетворення у звичайній функції. `info<>(2.5)`: дужки `<>` залишають лише шаблони.

**Перевірено:** вивід `IRPR` і `CDAA` (GCC 16, Clang 21).

**Типова помилка:** «`info(&x)` виведе `B`, бо (2) — найточніша версія для `int*`».
--- sources
[Лекція 17, «Спеціалізація»], [Лекція 17, «Часткова спеціалізація»], [Лекція 17, «Перевантаження шаблонів функцій»], https://en.cppreference.com/w/cpp/language/template_specialization, https://en.cppreference.com/w/cpp/language/function_template

=== q52
topic: Концепції
lecture: 33
level: 2
kind: Іспит · requires, обмежені перевантаження
root: 24
weight: 1.0
--- show
template <typename T>
concept Sized = requires(const T& x) {
    { x.size() } -> std::convertible_to<std::size_t>;
};
template <typename T>
concept Resizable = Sized<T> && requires(T& x) {
    x.resize(1);
};
template <typename T>
concept Wide = requires {
    sizeof(T) >= 8;
};

template <typename T>
void describe(const T&) {
    print("any ");
}
template <Sized T>
void describe(const T&) {
    print("sized ");
}
template <Resizable T>
void describe(const T&) {
    print("resizable ");
}
--- code
#include <array>
#include <concepts>
#include <iostream>
#include <string>
#include <vector>
void print(const char* s) {
    std::cout << s;
}
template <typename T>
concept Sized = requires(const T& x) {
    { x.size() } -> std::convertible_to<std::size_t>;
};
template <typename T>
concept Resizable = Sized<T> && requires(T& x) {
    x.resize(1);
};
template <typename T>
concept Wide = requires {
    sizeof(T) >= 8;
};
template <typename T>
concept WideFixed = requires {
    requires sizeof(T) >= 8;
};
template <typename T>
concept HasArea = requires(const T& x) {
    { x.area() } -> std::convertible_to<double>;
};
struct Square {
    float area() const {
        return 4;
    }
};
struct Mutating {
    double area() {
        return 4;
    }
};
template <HasArea T>
double twice(const T& x) {
    return 2 * x.area();
}
template <typename T>
void describe(const T&) {
    print("any ");
}
template <Sized T>
void describe(const T&) {
    print("sized ");
}
template <Resizable T>
void describe(const T&) {
    print("resizable ");
}
int main() {
    describe(5);
    describe(std::array<int, 3>{});
    describe(std::string("a"));
    describe(std::vector<int>{});
    std::cout << Wide<char> << WideFixed<char> << WideFixed<double> << ' ' << HasArea<Square> << HasArea<Mutating> << HasArea<int> << ' ' << twice(Square{});
}
--- expect
any sized resizable resizable 101 100 8
--- cases
err|twice(5);
--- prompt
`print(s)` виводить рядок.

{{CODE}}

**А.** Що виведе кожен виклик: `describe(5);`, `describe(std::array<int, 3>{});`, `describe(std::string("a"));`, `describe(std::vector<int>{});`?
**Б.** Для `std::string` обмеження виконані у двох шаблонів. Чому виклик не є неоднозначним?
**В.** Яке значення має `Wide<char>` і чому? Виправте концепцію так, щоб вона перевіряла розмір.
**Г.** Напишіть концепцію `HasArea`: метод `area()` можна викликати для константного об'єкта, а результат неявно перетворюється на `double`. Покажіть функцію `twice`, обмежену цією концепцією.
--- answer
А: any, sized, resizable, resizable. Б: Resizable побудовано як Sized && …, тож вона вужча (subsumes Sized); з двох обмежених шаблонів обирається більш обмежений. В: true: проста вимога перевіряє лише, що вираз sizeof(T) >= 8 компілюється, а не його значення. Потрібне вкладене requires sizeof(T) >= 8; або concept Wide = sizeof(T) >= 8;. Г: template <typename T> concept HasArea = requires(const T& x) { { x.area() } -> std::convertible_to<double>; }; template <HasArea T> double twice(const T& x) { return 2 * x.area(); }
--- explain
**Чому.** `int` не має `size()`, тож вимога не виконана, концепція — `false`, а не помилка: лишається необмежений шаблон. `std::array` має `size()`, але не має `resize`.

Вужчість компілятор доводить, розкладаючи концепції на атомарні умови. Це працює, бо `Resizable` використовує саме **концепцію** `Sized`, а не повторює її вираз.

`const T& x` у `requires` важливе: для класу, де `area()` не позначено `const`, концепція дасть `false`.

**Перевірено:** вивід `any sized resizable resizable 101 100 8` (GCC 16, Clang 21). Друга група — `Wide<char>`, виправлена для `char` і `double`.

**Типова помилка:** `{ x.area() } -> double;` — після стрілки має стояти концепція, а не тип.
--- sources
[Лекція 33, «Створення концепцій»], [Лекція 33, «Способи застосувати концепції»], [Лекція 33, «Впорядкування перевантажень за допомогою концепцій»], https://en.cppreference.com/w/cpp/language/constraints, https://en.cppreference.com/w/cpp/language/requires

=== q53
topic: Успадкування й поліморфізм
lecture: 14
level: 2
kind: Іспит · відсікання, приховування, перетворення
root: 0
weight: 1.0
--- show
struct Account {
    virtual ~Account() = default;
    virtual void print() const {
        out('A');
    }
    void fee(int) {
        out('i');
    }
};
struct Premium : Account {
    void print() const override {
        out('P');
    }
    void fee(double) {
        out('d');
    }
};
struct Frozen : Account {
};
void show(Account a) {
    a.print();
}
void inspect(const Account& a) {
    a.print();
}
--- code
#include <iostream>
void out(char c) {
    std::cout << c;
}
struct Account {
    virtual ~Account() = default;
    virtual void print() const {
        out('A');
    }
    void fee(int) {
        out('i');
    }
};
struct Premium : Account {
    void print() const override {
        out('P');
    }
    void fee(double) {
        out('d');
    }
};
struct Frozen : Account {
};
void show(Account a) {
    a.print();
}
void inspect(const Account& a) {
    a.print();
}
int main() {
    Premium p;
    Account copy = p;
    Account& ref = p;
    show(p);
    inspect(p);
    copy.print();
    ref.print();
    p.fee(1);
    ref.fee(1);
    std::cout << ' ' << (dynamic_cast<Premium*>(&ref) != nullptr) << (dynamic_cast<Frozen*>(&ref) != nullptr) << (dynamic_cast<Premium*>(&copy) != nullptr);
}
--- expect
APAPdi 100
--- cases
ok|Premium p;\nAccount* a = &p;
err|Account acc;\nPremium* q = &acc;
ok|Premium p;\nAccount& r = p;\nPremium& s = static_cast<Premium&>(r);\n(void)s;
--- prompt
`out(c)` виводить один символ.

{{CODE}}

Дано:

```cpp
Premium p;
Account copy = p;
Account& ref = p;
```

**А.** Що виведе кожен виклик: `show(p);`, `inspect(p);`, `copy.print();`, `ref.print();`, `p.fee(1);`, `ref.fee(1);`?
**Б.** Чому результати `show(p)` та `inspect(p)` саме такі?
**В.** Чому `p.fee(1)` обрав саме цю функцію, хоча аргумент має тип `int`? Як зробити доступними обидві?
**Г.** Вкажіть результат (нульовий чи ненульовий вказівник): `dynamic_cast<Premium*>(&ref)`, `dynamic_cast<Frozen*>(&ref)`, `dynamic_cast<Premium*>(&copy)`.
**Д.** Чи синтаксично коректний рядок `Premium* q = &copy;`? Чому?
--- answer
А: A, P, A, P, d, i. Б: show приймає за значенням — копіюється лише підоб'єкт Account (відсікання), новий об'єкт має тип Account. inspect приймає посилання, динамічний тип — Premium, працює віртуальний виклик. В: ім'я fee у Premium приховує всі fee з Account; кандидат лише один, int перетворюється на double. Додати using Account::fee;. Г: ненульовий, нульовий, нульовий. Д: ні: вниз по ієрархії неявного перетворення немає, бо не кожен Account є Premium.
--- explain
**Чому.** `Account copy = p;` викликає конструктор копіювання `Account`, який бачить лише частину `Account`. Тип `copy` — `Account` і статично, і динамічно, тому й `dynamic_cast<Premium*>(&copy)` дає нуль.

`fee` не віртуальна: `ref.fee(1)` обирається за статичним типом `Account`. Пошук імені для `p.fee` зупиняється в `Premium`, до `Account` він не доходить.

**Перевірено:** вивід `APAPdi 100` (GCC 16, Clang 21); `Premium* q = &acc;` — помилка в обох компіляторах.

**Типова помилка:** `copy.print()` → `P`: «бо копіювали Premium».
--- sources
[Лекція 14, «Зрізка»], [Лекція 14, «Принцип підстановки»], [Лекція 15, «Заміщення (override) віртуальних функцій»], https://en.cppreference.com/w/cpp/language/dynamic_cast, https://en.cppreference.com/w/cpp/language/derived_class

=== q54
topic: Віртуальні функції та vtable
lecture: 15
level: 2
kind: Іспит · vtable, vptr, розмір об'єкта
root: 0
weight: 2.0
--- show
struct Sensor {
    int id = 1;
    virtual ~Sensor() = default;
    virtual int read() const {
        return 10;
    }
    virtual char unit() const {
        return 's';
    }
    int twice() const {
        return 2 * read();
    }
};
struct Thermo : Sensor {
    int offset = 5;
    int read() const override {
        return 20 + offset;
    }
};
struct Silent : Thermo {
    char unit() const override {
        return '-';
    }
};
--- code
#include <iostream>
struct Sensor {
    int id = 1;
    virtual ~Sensor() = default;
    virtual int read() const {
        return 10;
    }
    virtual char unit() const {
        return 's';
    }
    int twice() const {
        return 2 * read();
    }
};
struct Thermo : Sensor {
    int offset = 5;
    int read() const override {
        return 20 + offset;
    }
};
struct Silent : Thermo {
    char unit() const override {
        return '-';
    }
};
struct Early {
    int seen;
    Early() : seen(read()) {
    }
    virtual ~Early() = default;
    virtual int read() const {
        return 10;
    }
};
struct Late : Early {
    int read() const override {
        return 25;
    }
};
int main() {
    Silent obj;
    const Sensor& s = obj;
    std::cout << sizeof(Sensor) << ' ' << s.read() << ' ' << s.unit() << ' ' << s.twice() << ' ' << s.Sensor::read() << ' ' << Late{}.seen << '\n';
}
--- expect
16 25 - 50 10 10
--- prompt
Платформа: x86-64, Linux, GCC або Clang; `int` — 4 байти, вказівник — 8.

{{CODE}}

**А.** Чому дорівнює `sizeof(Sensor)`? Розпишіть, з чого складається розмір. Як зміниться `sizeof(Sensor)`, якщо додати ще одну віртуальну функцію?
**Б.** Скільки таблиць віртуальних функцій має програма? Скільки `vptr` існує, якщо створено два об'єкти `Thermo` і один `Silent`? Заповніть таблицю: чию реалізацію записано у vtable кожного класу.

| Функція | vtable `Sensor` | vtable `Thermo` | vtable `Silent` |
|---|---|---|---|
| `read` |  |  |  |
| `unit` |  |  |  |

**В.** Дано `Silent obj; const Sensor& s = obj;`. Які значення мають вирази `s.read()`, `s.unit()`, `s.twice()`, `s.Sensor::read()`?
**Г.** З деструктора прибрали слово `virtual`. Що відбудеться при `Sensor* p = new Thermo; delete p;`?
**Д.** Конструктор `Sensor` викликає `read()`. Яка реалізація виконається під час створення `Thermo` і чому?
--- answer
А: 16 = 8 (vptr) + 4 (id) + 4 (вирівнювання до 8). Ще одна віртуальна функція не змінить розмір: росте таблиця, а не об'єкт. Б: три таблиці — по одній на клас; три vptr — по одному в об'єкті. read: Sensor, Thermo, Thermo; unit: Sensor, Sensor, Silent. В: 25, '-', 50, 10. Г: невизначена поведінка: видалення нащадка через вказівник на предка без віртуального деструктора. Д: Sensor::read: частини Thermo ще не існує, vptr указує на таблицю Sensor.
--- explain
**Чому.** Об'єкт зберігає лише адресу таблиці, тому кількість віртуальних функцій на його розмір не впливає. Нащадок успадковує `vptr`, а його конструктор записує туди адресу своєї таблиці.

`twice()` не віртуальна, але всередині `read()` означає `this->read()` — віртуальний виклик, 2 × 25 = 50. Кваліфіковане ім'я `s.Sensor::read()` вимикає віртуальність.

Для «Д» компілятор у конструкторі `Sensor` працює з об'єктом типу `Sensor`. Це не помилка й не UB, просто поліморфізму «вниз» немає.

**Перевірено:** вивід `16 25 - 50 10 10` (GCC 16, Clang 21); останнє число — аналог пункту Д.

**Типова помилка:** «у `Thermo` два `vptr`» або відповідь «витік пам'яті» замість UB у пункті Г.
--- sources
[Лекція 15, «Як працюють віртуальні функції»], [Лекція 15, «Ціна віртуальних функцій»], [Лекція 15, «Віртуальні деструктори»], https://en.cppreference.com/w/cpp/language/virtual, https://en.cppreference.com/w/cpp/language/destructor

=== q55
topic: Класи та час життя
lecture: 11, 13, 14
level: 2
kind: Іспит · порядок, копіювання, переміщення, ресурс
root: 1
weight: 2.0
--- show
struct Part {
    char id;
    explicit Part(char c) : id(c) {
        print('+', id);
    }
    Part(const Part& o) : id(o.id) {
        print('C', id);
    }
    Part(Part&& o) noexcept : id(o.id) {
        print('M', id);
    }
    ~Part() {
        print('-', id);
    }
};
struct Base {
    Part a;
    Base() : a('A') {
        print('b');
    }
};
struct Unit : Base {
    Part x;
    Part y;
    Unit() : y('Y'), x('X') {
        print('u');
    }
};
int main() {
    Unit first;                        // (I)
    Unit second = std::move(first);    // (II)
}                                      // (III)
--- code
#include <iostream>
#include <stdexcept>
#include <utility>
template <typename... Ts>
void print(Ts... xs) {
    (std::cout << ... << xs) << ' ';
}
struct Part {
    char id;
    explicit Part(char c) : id(c) {
        if (c == '!') {
            throw std::runtime_error("part");
        }
        print('+', id);
    }
    Part(const Part& o) : id(o.id) {
        print('C', id);
    }
    Part(Part&& o) noexcept : id(o.id) {
        print('M', id);
    }
    ~Part() {
        print('-', id);
    }
};
struct Base {
    Part a;
    Base() : a('A') {
        print('b');
    }
};
struct Unit : Base {
    Part x;
    Part y;
    Unit() : y('Y'), x('X') {
        print('u');
    }
};
struct WithDtor : Base {
    Part x{'X'};
    ~WithDtor() {
    }
};
struct Broken : Base {
    Part x{'X'};
    Part y{'!'};
};
int main() {
    {
        Unit first;
        std::cout << '\n';
        Unit second = std::move(first);
        std::cout << '\n';
    }
    std::cout << '\n';
    {
        WithDtor w;
        std::cout << "| ";
        WithDtor z = std::move(w);
        std::cout << '\n';
    }
    std::cout << '\n';
    try {
        Broken b;
    } catch (const std::exception&) {
        std::cout << "caught\n";
    }
}
--- expect
+A b +X +Y u 
MA MX MY 
-Y -X -A -Y -X -A 
+A b +X | CA CX 
-X -A -X -A 
+A b +X -X -A caught
--- prompt
`print(...)` виводить усі аргументи підряд, після кожного виклику — пробіл. Конструктори й деструктори (окрім сценарію Г) не кидають виключень.

{{CODE}}

**А.** Запишіть вивід програми окремо для (I), (II) і (III).
**Б.** Чому `x` і `y` створюються саме в такому порядку? У якому порядку знищуються `first` і `second`?
**В.** До `Unit` додали рядок `~Unit() {}`. Як зміниться вивід у (II)? Чому?
**Г.** В окремому сценарії конструктор `Part` для поля `y` кидає виключення. Які деструктори виконаються під час створення `Unit`?
**Д.** Клас `Raw` не має інших методів:

```cpp
struct Raw {
    int* p;
    explicit Raw(int v) : p(new int(v)) {
    }
    ~Raw() {
        delete p;
    }
};
```

У блоці створено `Raw r1(1);` і `Raw r2 = r1;`. Що станеться в кінці блоку? Які методи слід додати і що має робити кожен?
--- answer
А: (I) +A b +X +Y u; (II) MA MX MY; (III) -Y -X -A -Y -X -A. Б: поля створюються в порядку оголошення (x, потім y), список ініціалізації порядок не змінює. Спершу знищується second, потім first. В: CA CX CY: оголошений деструктор пригнічує неявне переміщення, std::move зв'язується з конструктором копіювання. Г: -X, потім -A: знищуються лише повністю створені підоб'єкти — поле x і база Base (її поле a); ~Unit не викликається. Д: обидва об'єкти мають ту саму адресу (поверхневе копіювання), другий delete — подвійне звільнення, UB. Додати конструктор копіювання і копіювальне присвоєння (новий блок + копія значення), конструктор переміщення і переміщувальне присвоєння (забрати адресу, у джерелі nullptr) або замінити int* на std::unique_ptr<int>.
--- explain
**Чому.** Порядок: база → поля за оголошенням → тіло конструктора. `Unit` не має власних копіювань чи деструктора, тому компілятор згенерував переміщення, яке переміщує базу й кожне поле. Переміщення **не знищує** джерело: `first` живе до кінця блоку, тож деструкторів шість.

Клас `Base` теж нічого не оголошує, крім звичайного конструктора, і має неявне переміщення. Якщо додати деструктор лише в `Unit`, копіюється **увесь** об'єкт, разом із базою.

**Перевірено:** наведений вивід отримано запуском (GCC 16, Clang 21); сценарії В і Г — окремими класами з тією самою будовою.

**Типова помилка:** у (III) написати лише три деструктори, бо «`first` вже переміщено».
--- sources
[Лекція 11, «Список ініціалізації»], [Лекція 13, «Неявно створювані методи класів»], [Лекція 14, «Деструктори не успадковуються»], https://en.cppreference.com/w/cpp/language/constructor, https://en.cppreference.com/w/cpp/language/move_constructor

=== q56
topic: Динамічна пам'ять і розумні вказівники
lecture: 31
level: 2
kind: Іспит · сценарій (I)–(IV), контрольний блок, цикл
root: 12
weight: 2.0
--- show
auto a = std::make_shared<int>(7);
std::weak_ptr<int> w = a;
int* raw = a.get();        // (I)
auto b = a;
auto c = std::move(a);     // (II)
b.reset();                 // (III)
c.reset();                 // (IV)
--- code
#include <iostream>
#include <memory>
struct Person {
    char id;
    std::shared_ptr<Person> partner;
    explicit Person(char c) : id(c) {
    }
    ~Person() {
        std::cout << '~' << id;
    }
};
struct Fixed {
    char id;
    std::weak_ptr<Fixed> partner;
    explicit Fixed(char c) : id(c) {
    }
    ~Fixed() {
        std::cout << '~' << id;
    }
};
int main() {
    auto a = std::make_shared<int>(7);
    std::weak_ptr<int> w = a;
    int* raw = a.get();
    std::cout << w.use_count() << (w.lock() != nullptr) << ' ';
    auto b = a;
    auto c = std::move(a);
    std::cout << w.use_count() << (a == nullptr) << *raw << ' ';
    b.reset();
    std::cout << w.use_count() << *raw << ' ';
    c.reset();
    std::cout << w.use_count() << (w.lock() != nullptr) << '\n';
    {
        auto x = std::make_shared<Fixed>('x');
        auto y = std::make_shared<Fixed>('y');
        x->partner = y;
        y->partner = x;
    }
    std::cout << '\n';
    Person* keep = nullptr;
    {
        auto x = std::make_shared<Person>('x');
        auto y = std::make_shared<Person>('y');
        x->partner = y;
        y->partner = x;
        keep = x.get();
    }
    std::cout << "alive " << keep->id << '\n';
    keep->partner->partner.reset();
}
--- expect
11 217 17 00
~y~x
alive x
~x~y
--- prompt
**Довідка.** `use_count()` — кількість власників; `lock()` повертає `shared_ptr`, порожній або ні.

{{CODE}}

**А.** Заповніть таблицю станом **після** кожного позначеного рядка.

| Після | Хто володіє об'єктом | `w.use_count()` | `w.lock()` непорожній? | `*raw` можна читати? |
|---|---|---|---|---|
| (I) |  |  |  |  |
| (II) |  |  |  |  |
| (III) |  |  |  |  |
| (IV) |  |  |  |  |

**Б.** Скільки контрольних блоків створено в цьому фрагменті? Що зберігає контрольний блок?
**В.** Після (I) додали рядок `std::shared_ptr<int> d(raw);`. До чого це призведе? Як правильно отримати ще одного власника?
**Г.** Клас `Person` має поле `std::shared_ptr<Person> partner;`. У блоці виконали:

```cpp
auto x = std::make_shared<Person>();
auto y = std::make_shared<Person>();
x->partner = y;
y->partner = x;
```

Чи виконаються деструктори об'єктів `Person` у кінці блоку? Запропонуйте мінімальне виправлення.
**Д.** Чи можна читати `*q` після цих рядків? Чому?

```cpp
auto p = std::make_unique<int>(3);
int* q = p.get();
auto r = std::move(p);
```
--- answer
А: (I) a; 1; так; так. (II) b і c; 2; так; так. (III) c; 1; так; так. (IV) ніхто; 0; ні; ні. Б: один — його створив make_shared; у ньому лічильник власників, слабкий лічильник, делетер. В: з'явиться другий незалежний контрольний блок, об'єкт знищать двічі — UB. Правильно: auto d = a;. Г: ні: кожен тримає іншого, лічильники лишаються 1 — витік. Виправлення: одне з посилань (або обидва, якщо об'єктами володіє хтось зовні) зробити std::weak_ptr<Person>. Д: так: переміщення unique_ptr передає право володіння, сам об'єкт лишається на місці й живий, доки живий r.
--- explain
**Чому.** Копіювання `shared_ptr` додає власника, переміщення — ні: після (II) `a` порожній, а власників двоє. `weak_ptr` об'єктом не володіє, тому після (IV) `lock()` дає порожній вказівник. `raw` про це не знає: його значення не змінилося, але розіменування — UB.

**Перевірено:** вивід `11 217 17 00` (GCC 16, Clang 21). Для циклу: після виходу з блоку об'єкт `x` ще живий; варіант із `weak_ptr` знищує обидва (`~y~x`).

**Типова помилка:** після `std::move(a)` записати `use_count()` 3 або вважати `raw` недійсним одразу після переміщення.
--- sources
[Лекція 31, «std::shared_ptr»], [Лекція 31, «std::weak_ptr»], [Лекція 31, «std::unique_ptr»], https://en.cppreference.com/w/cpp/memory/shared_ptr, https://en.cppreference.com/w/cpp/memory/weak_ptr

=== q57
topic: Словникові типи
lecture: 31
level: 2
kind: Іспит · вибір типу, значення, висячий string_view
root: 19
weight: 1.0
std: c++23
--- show
std::variant<int, std::string> v;
std::optional<bool> flag = false;
std::optional<int> none;
std::any box = 5;
std::string text = "alpha beta";
std::string_view word = std::string_view(text).substr(6);
--- code
#include <any>
#include <expected>
#include <iostream>
#include <optional>
#include <string>
#include <string_view>
#include <variant>
std::expected<int, std::string> parse(std::string_view s) {
    if (s.empty()) {
        return std::unexpected("empty");
    }
    return static_cast<int>(s.size());
}
int main() {
    std::variant<int, std::string> v;
    std::optional<bool> flag = false;
    std::optional<int> none;
    std::any box = 5;
    std::string text = "alpha beta";
    std::string_view word = std::string_view(text).substr(6);
    std::cout << v.index() << ' ' << (flag ? 1 : 0) << ' ' << none.value_or(8) << ' ' << (std::any_cast<long>(&box) != nullptr) << ' ' << word.size() << ' ';
    text[6] = 'B';
    std::cout << word << ' ' << parse("").error() << *parse("abc");
}
--- expect
0 1 8 0 4 Beta empty3
--- prompt
**А.** Для кожної ситуації оберіть **один** тип з переліку `tuple`, `optional`, `variant`, `any`, `expected`, `string_view`, `span` і коротко обґрунтуйте:
1. функція шукає користувача за номером; «не знайдено» — звичайний результат;
2. функція читає файл; викликачеві потрібна причина невдачі;
3. поле налаштування — число, рядок або прапорець, інших типів не буде;
4. функція лише читає елементи `std::vector<int>` або `int[N]`;
5. бібліотека зберігає дані користувача, типу яких вона не знає.

**Б.** Дано:

{{CODE}}

Вкажіть значення: `v.index()`; чи виконається тіло `if (flag)`; `none.value_or(8)`; чи нульовий вказівник `std::any_cast<long>(&box)`; `word.size()`.
**В.** Після цього виконали `text[6] = 'B';`. Що побачимо в `word`? Чому?
**Г.** Поясніть, що не так із функцією, і запропонуйте виправлення:

```cpp
std::string_view full_name(const std::string& a, const std::string& b) {
    std::string res = a + " " + b;
    return res;
}
```
--- answer
А: 1 — optional; 2 — expected; 3 — variant; 4 — span; 5 — any. Б: 0; так; 8; так, нульовий; 4. В: Beta: string_view не копіює літер, а дивиться в буфер text. Г: повертається string_view на локальний рядок res, який знищується на виході, — висячий вид, читання — UB. Виправлення: повертати std::string.
--- explain
**Чому.** `optional` не каже, **чому** значення немає, — для цього `expected`. `variant` доречний, коли список типів закритий: `std::visit` змусить обробити всі. `span` не володіє даними й однаково приймає вектор і масив.

`if (flag)` перевіряє наявність значення, а воно є — `false`. `std::any_cast<long>` потребує точного типу: у `box` лежить `int`. `v` за замовчуванням містить перший тип.

**Перевірено:** вивід `0 1 8 0 4 Beta empty3` (GCC 16, Clang 21, C++23). Фрагмент із пункту Г не запускали: це UB.

**Типова помилка:** «`if (flag)` не виконається, бо там `false`».
--- sources
[Лекція 31, «vocabulary types»], [Лекція 31, «std::variant – використання»], [Лекція 31, «Небезпеки – 2»], https://en.cppreference.com/w/cpp/utility/optional, https://en.cppreference.com/w/cpp/utility/expected, https://en.cppreference.com/w/cpp/string/basic_string_view

=== q58
topic: Контейнери й ітератори
lecture: 21, 23
level: 2
kind: Іспит · size/capacity, інвалідація, вибір контейнера
root: 19
weight: 2.0
--- show
std::vector<int> v;
v.reserve(4);              // (I)
v.push_back(10);
v.push_back(20);
v.push_back(30);
int* p = &v[1];            // (II)
v.push_back(40);           // (III)
v.erase(v.begin());        // (IV)
v.push_back(50);
v.push_back(60);           // (V)
--- code
#include <iostream>
#include <map>
#include <string>
#include <vector>
int main() {
    std::vector<int> v;
    v.reserve(4);
    const int* base = v.data();
    std::cout << v.size() << v.capacity() << ' ';
    v.push_back(10);
    v.push_back(20);
    v.push_back(30);
    int* p = &v[1];
    std::cout << v.size() << v.capacity() << ' ';
    v.push_back(40);
    std::cout << v.size() << v.capacity() << *p << (v.data() == base) << ' ';
    v.erase(v.begin());
    std::cout << v.size() << v.capacity() << v[1] << (v.data() == base) << ' ';
    v.push_back(50);
    v.push_back(60);
    std::cout << v.size() << (v.capacity() > 4) << (v.data() != base) << '\n';
    std::map<std::string, int> stock{{"pen", 3}};
    if (stock["ink"] == 0) {
        std::cout << stock.size();
    }
    std::vector<int> w{1, 2, 2, 5};
    for (auto it = w.begin(); it != w.end();) {
        if (*it == 2) {
            it = w.erase(it);
        } else {
            ++it;
        }
    }
    std::cout << w.size();
}
--- expect
04 34 44201 34301 511
22
--- cases
err|const std::map<std::string, int> m{{"a", 1}};\nint x = m["a"];
--- prompt
Вважайте, що `reserve(4)` дає місткість рівно 4.

{{CODE}}

**А.** Вкажіть `size()` і `capacity()` після (I), (II), (III), (IV). Що відомо про місткість після (V)?
**Б.** Чи можна розіменовувати `p` після (III), після (IV), після (V)? Обґрунтуйте кожну відповідь.
**В.** Оберіть контейнер і обґрунтуйте складністю операцій або правилами інвалідації:
1. мільйон пошуків за рядковим ключем, порядок неважливий;
2. черга, де додають у кінець і забирають з початку;
3. список завдань, на які інші об'єкти тримають вказівники, з частим видаленням із середини;
4. таблиця, яку друкують за зростанням ключа.

**Г.** Знайдіть помилку й запропонуйте виправлення:

```cpp
for (auto it = w.begin(); it != w.end(); ++it) {
    if (*it == 2) {
        w.erase(it);
    }
}
```

**Д.** `std::map<std::string, int> stock{{"pen", 3}};` Яким буде `stock.size()` після `if (stock["ink"] == 0) { … }`? Як перевірити наявність ключа правильно?
--- answer
А: (I) 0 і 4; (II) 3 і 4; (III) 4 і 4; (IV) 3 і 4. Після (V) size 5, місткість зросла — щонайменше 5, точне число залежить від реалізації. Б: після (III) — так, перевиділення не було, *p = 20. Після (IV) — вказівники на видалений елемент і все праворуч інвалідовано, p використовувати не можна. Після (V) — не можна: блок перевиділено, старий звільнено. В: 1 — unordered_map (O(1) у середньому); 2 — deque (або queue над ним): O(1) з обох боків; 3 — list: видалення O(1) за ітератором, інші елементи не рухаються; 4 — map: обхід упорядкований. Г: після erase(it) ітератор недійсний, ++it — UB; писати it = w.erase(it), а ++it лише в гілці else, або std::erase(w, 2). Д: 2 — operator[] додав "ink" зі значенням 0. Перевіряти contains або find.
--- explain
**Чому.** `reserve` змінює лише місткість. `erase` зсуває елементи ліворуч, місткості не чіпає. Після (III) елементів 4 з 4; після `erase` — 3, `push_back(50)` ще влазить, а `push_back(60)` уже ні — тут перевиділення.

Щодо (IV): фізично за адресою `p` лежить інший елемент (30), але за стандартом вказівники й посилання від місця видалення й далі інвалідовано, тож спиратися на них не можна.

**Перевірено:** `04 34 44201 34301 511` і `22` (GCC 16, Clang 21); `m["a"]` для `const`-map не компілюється.

**Типова помилка:** `reserve(4)` → `size() == 4`.
--- sources
[Лекція 21, «capacity — 1»], [Лекція 21, «Інвалідація ітераторів»], [Лекція 23, «Приклад map::operator[]»], https://en.cppreference.com/w/cpp/container/vector, https://en.cppreference.com/w/cpp/container

=== q59
topic: Ranges, модулі, рефлексія
lecture: 32, 34, 36
level: 2
kind: Іспит · оглядові питання
root: 0
weight: 1.0
--- show
std::vector<int> v{5, 2, 8, 3, 6};
int calls = 0;
auto r = v
    | std::views::filter([](int x) { return x > 2; })
    | std::views::transform([&calls](int x) {
          ++calls;
          return x * 10;
      })
    | std::views::take(2);     // (I)
for (int x : r) {
    print(x);
}                              // (II)
--- code
#include <iostream>
#include <ranges>
#include <vector>
int main() {
    std::vector<int> v{5, 2, 8, 3, 6};
    int calls = 0;
    auto r = v
        | std::views::filter([](int x) { return x > 2; })
        | std::views::transform([&calls](int x) {
              ++calls;
              return x * 10;
          })
        | std::views::take(2);
    std::cout << calls << '|';
    for (int x : r) {
        std::cout << x << ' ';
    }
    std::cout << calls << '|';
    for (int x : r) {
        std::cout << x << ' ';
    }
    std::cout << calls;
}
--- expect
0|50 80 2|50 80 4
--- refl
#include <meta>
#include <iostream>
struct Point {
    int x;
    double y;
};
int main() {
    constexpr auto ctx = std::meta::access_context::current();
    template for (constexpr auto m : std::define_static_array(std::meta::nonstatic_data_members_of(^^Point, ctx))) {
        std::cout << std::meta::identifier_of(m) << ' ';
    }
}
--- reflout
x y 
--- prompt
`print(x)` виводить число й пробіл.

{{CODE}}

**А.** Чому дорівнює `calls` у точці (I)? Що виведе цикл? Чому дорівнює `calls` у точці (II)?
**Б.** Той самий цикл виконали вдруге. Чому тепер дорівнює `calls`? Як уникнути повторного обчислення?
**В.** Модуль:

```cpp
export module shapes;
#define SIDE 4
int helper(int x) {
    return x * x;
}
export int area(int x) {
    return helper(x);
}
```

У файлі `main.cpp` написано `import shapes;`. Що з `helper`, `area`, `SIDE` можна там використати? Назвіть дві відмінності `import` від `#include`.
**Г.** Що таке статична рефлексія? Наведіть одну задачу, яку вона спрощує. Чим вона відрізняється від `dynamic_cast` і `typeid`?
--- answer
А: 0; 50 80; 2. Б: 4: вид нічого не зберігає й обчислює все знову. Зберегти результат у контейнер, наприклад через std::ranges::to<std::vector>() (C++23). В: лише area: helper не експортовано, макроси з модуля не виходять. Відмінності: import читає скомпільований інтерфейс, а не вставляє текст; макроси не протікають; видно лише export; порядок імпортів неважливий (досить двох). Г: засіб, яким програма під час компіляції отримує опис власних типів (поля, методи, імена) і генерує за ним код. Задачі: серіалізація, друк полів структури, enum ↔ рядок. typeid і dynamic_cast працюють під час виконання й знають лише динамічний тип, а не склад полів.
--- explain
**Чому.** Види ліниві: побудова конвеєра нічого не рахує. Під час обходу елемент проходить увесь ланцюжок: 5 проходить фільтр → 50; 2 відкинуто; 8 → 80; `take(2)` зупиняє обхід. Трійка й шістка до `transform` не доходять.

**Перевірено:** `0|50 80 2|50 80 4` (GCC 16, Clang 21). Приклад рефлексії, що друкує імена полів, — лише GCC 16 з `-std=c++26 -freflection`. У лекції 36 слайди про рефлексію поки порожні, тож відповідь Г спирається на C++26.

**Типова помилка:** `calls` = 4 після першого циклу: «transform пройшов усі елементи після фільтра».
--- sources
[Лекція 32, «Композиція»], [Лекція 32, «Ідея»], [Лекція 34, «Структура»], https://en.cppreference.com/w/cpp/ranges, https://en.cppreference.com/w/cpp/language/modules

=== q60
topic: Шаблони
lecture: 17
level: 3
kind: Іспит · пакети параметрів, виведення T, параметр-значення
root: 22
weight: 2.0
--- show
int square(int x) {
    return x * x;
}
int total() {
    return 0;
}
template <typename First, typename... Rest>
int total(First first, Rest... rest) {
    return first + total(rest...);
}
template <typename... Ts>
int squares(Ts... xs) {
    return total(square(xs)...);
}
template <typename... Ts>
int square_of_sum(Ts... xs) {
    return square(total(xs...));
}
template <typename T, int N>
struct Grid {
    T cells[N]{};
};
template <typename T>
void inspect(T&& x);
--- code
#include <iostream>
#include <type_traits>
int square(int x) {
    return x * x;
}
int total() {
    return 0;
}
template <typename First, typename... Rest>
int total(First first, Rest... rest) {
    return first + total(rest...);
}
template <typename... Ts>
int squares(Ts... xs) {
    return total(square(xs)...);
}
template <typename... Ts>
int square_of_sum(Ts... xs) {
    return square(total(xs...));
}
template <typename T, int N>
struct Grid {
    T cells[N]{};
};
template <typename T>
int inspect(T&&) {
    if constexpr (std::is_same_v<T, const int&>) {
        return 3;
    } else if constexpr (std::is_same_v<T, int&>) {
        return 2;
    } else if constexpr (std::is_same_v<T, int>) {
        return 1;
    } else {
        return 0;
    }
}
int main() {
    int n = 4;
    const int c = 5;
    std::cout << squares(1, 2, 3) << ' ' << square_of_sum(1, 2, 3) << ' ' << inspect(n) << inspect(c) << inspect(6) << ' ' << sizeof(Grid<char, 5>) << std::is_same_v<Grid<int, 2>, Grid<int, 1 + 1>> << '\n';
}
--- expect
14 36 231 51
--- cases
ok|Grid<int, 2> a;\nGrid<int, 1 + 1> b;\na = b;
err|Grid<int, 2> a;\nGrid<int, 3> b;\na = b;
err|int n = 4;\nGrid<int, n> a;
ok|const int n = 4;\nGrid<int, n> a;
--- prompt
{{CODE}}

**А.** Чому дорівнюють `squares(1, 2, 3)` і `square_of_sum(1, 2, 3)`? Запишіть, у що розгортається тіло кожної функції.
**Б.** Скільки різних спеціалізацій шаблону `total` породить виклик `total(1, 2, 3)`? Навіщо потрібна функція `total()` без параметрів?
**В.** Дано `int n = 4;` і `const int c = 5;`. Для кожного виклику вкажіть `T` і тип параметра `x`.

| Виклик | `T` | Тип `x` |
|---|---|---|
| `inspect(n)` |  |  |
| `inspect(c)` |  |  |
| `inspect(6)` |  |  |

**Г.** Розгляньте пари рядків незалежно. Які синтаксично коректні й чому?
1. `Grid<int, 2> a;` і `Grid<int, 1 + 1> b;`, далі `a = b;`
2. `Grid<int, 2> a;` і `Grid<int, 3> b;`, далі `a = b;`
3. `int n = 4;`, далі `Grid<int, n> a;`

**Д.** Перепишіть `total` одним виразом згортання, який працює і для порожнього пакета.
--- answer
А: 14 — total(square(1), square(2), square(3)); 36 — square(total(1, 2, 3)). Б: три: total<int, int, int>, total<int, int>, total<int>. Функція total() зупиняє рекурсію, коли пакет порожній. В: n — int&, int&; c — const int&, const int&; 6 — int, int&&. Г: 1 — коректно: 1 + 1 обчислено під час компіляції, це той самий тип; 2 — ні: різні типи, присвоєння між ними немає; 3 — ні: n не є константним виразом. Д: return (0 + ... + xs); або (xs + ... + 0).
--- explain
**Чому.** Три крапки повторюють усе, що стоїть **перед** ними. У `square(xs)...` повторюється виклик `square`, у `square(total(xs...))` — лише `xs`.

Для `T&&` з lvalue виводиться посилання: `T = int&`, і за правилом згортання `int& &&` → `int&`. З rvalue `6`: `T = int`, тип параметра `int&&`.

`const int n = 4;` з константним ініціалізатором, навпаки, підходить як аргумент шаблону.

**Перевірено:** вивід `14 36 231 51` (GCC 16, Clang 21); `inspect` повертає 2 для `int&`, 3 для `const int&`, 1 для `int`.

**Типова помилка:** для `inspect(n)` написати `T = int`, а про `x` — «`int&&`».
--- sources
[Лекція 17, «Технічні подробиці шаблонів із змінною кількістю аргументів»], [Лекція 17, «C++17 – fold expression»], [Лекція 29, «Forwarding reference»], https://en.cppreference.com/w/cpp/language/parameter_pack, https://en.cppreference.com/w/cpp/language/template_argument_deduction

=== q61
topic: Спеціалізація та перевантаження шаблонів
lecture: 17
level: 3
kind: Іспит · часткова спеціалізація, неоднозначність
root: 24
weight: 1.0
--- show
template <typename A, typename B>
struct Rel {                 // (1)
    static constexpr int id = 1;
    static int extra() {
        return 100;
    }
};
template <typename T>
struct Rel<T, T> {           // (2)
    static constexpr int id = 2;
};
template <typename A, typename B>
struct Rel<A*, B*> {         // (3)
    static constexpr int id = 3;
};
template <typename T>
struct Rel<T, int> {         // (4)
    static constexpr int id = 4;
};
--- code
#include <iostream>
template <typename A, typename B>
struct Rel {
    static constexpr int id = 1;
    static int extra() {
        return 100;
    }
};
template <typename T>
struct Rel<T, T> {
    static constexpr int id = 2;
};
template <typename A, typename B>
struct Rel<A*, B*> {
    static constexpr int id = 3;
};
template <typename T>
struct Rel<T, int> {
    static constexpr int id = 4;
};
template <typename T>
const char* kind(const T&) {
    return "c";
}
template <typename T>
const char* kind(T&&) {
    return "f";
}
int main() {
    int x = 1;
    const int y = 2;
    std::cout << Rel<char, double>::id << Rel<char, char>::id << Rel<char*, double*>::id << Rel<char, int>::id << ' ' << Rel<int, char>::extra() << ' ' << kind(x) << kind(y) << kind(3) << '\n';
}
--- expect
1234 100 fcf
--- cases
ok|int a = Rel<char*, double*>::id;
err|int a = Rel<int, int>::id;
err|int a = Rel<char*, char*>::id;
ok|int a = Rel<int, char>::extra();
err|int a = Rel<char, char>::extra();
--- prompt
{{CODE}}

**А.** Вкажіть, яку версію (1)–(4) обере компілятор, або напишіть «помилка».

| Тип | Версія |
|---|---|
| `Rel<char, double>` |  |
| `Rel<char, char>` |  |
| `Rel<char*, double*>` |  |
| `Rel<char, int>` |  |
| `Rel<int, int>` |  |
| `Rel<char*, char*>` |  |

**Б.** Для рядків із помилкою поясніть причину. Яку спеціалізацію треба додати, щоб `Rel<int, int>` став коректним?
**В.** Чи синтаксично коректний вираз `Rel<char, char>::extra()`? Чому?
**Г.** Дано `template <typename T> void kind(const T&);` (а) і `template <typename T> void kind(T&&);` (б). Яка функція буде обрана для `int x`, `const int y` і літерала `3`? Поясніть вибір для `x` та `y`.
--- answer
А: 1, 2, 3, 4, помилка, помилка. Б: Rel<int, int> підходить і до (2), і до (4); Rel<char*, char*> — до (2) і (3); жодна з пари не вужча за іншу — неоднозначність. Додати повну спеціалізацію template <> struct Rel<int, int>. В: ні: спеціалізація (2) — окремий клас, методів первинного шаблону вона не має. Г: x — (б): T = int&, параметр int& точніший за const int&; y — (а): обидві дають const int&, але const T& більш спеціалізований; 3 — (б): rvalue краще прив'язується до int&&.
--- explain
**Чому.** Компілятор шукає серед часткових спеціалізацій ту, що вужча за всі інші придатні. `<T, T>` і `<T, int>` перетинаються лише в точці `<int, int>`, і жодна не містить іншу.

Спеціалізація **не успадковує** нічого: якщо `extra()` потрібна, її пишуть знову або виносять у спільний базовий клас.

**Перевірено:** вивід `1234 100 fcf` (GCC 16, Clang 21); обидві неоднозначності й `Rel<char, char>::extra()` — помилки в обох компіляторах.

**Типова помилка:** для `Rel<int, int>` обрати (2), «бо вона написана першою». Порядок оголошення ні на що не впливає.
--- sources
[Лекція 17, «Часткова спеціалізація»], [Лекція 17, «Спеціалізація ніяк не пов’язана з вихідним шаблоном»], https://en.cppreference.com/w/cpp/language/partial_specialization, https://en.cppreference.com/w/cpp/language/overload_resolution

=== q62
topic: Концепції
lecture: 33
level: 3
kind: Іспит · знайти помилки в концепції, атомарні умови
root: 24
weight: 1.0
--- show
template <typename T>
concept Small = sizeof(T) <= 4;
template <typename T>
concept SmallInt = Small<T> && std::integral<T>;

template <Small T>
void store(T) {              // (1)
    print("small ");
}
template <SmallInt T>
void store(T) {              // (2)
    print("int ");
}
template <typename T>
    requires (!Small<T>)
void store(T) {              // (3)
    print("big ");
}
--- code
#include <concepts>
#include <iostream>
#include <string>
#include <vector>
void print(const char* s) {
    std::cout << s;
}
template <typename T>
concept Small = sizeof(T) <= 4;
template <typename T>
concept SmallInt = Small<T> && std::integral<T>;
template <Small T>
void store(T) {
    print("small ");
}
template <SmallInt T>
void store(T) {
    print("int ");
}
template <typename T>
    requires (!Small<T>)
void store(T) {
    print("big ");
}
template <typename C>
concept Stack = requires(C c, const C& cc, typename C::value_type v) {
    c.push_back(v);
    c.pop_back();
    { cc.back() } -> std::same_as<const typename C::value_type&>;
    { cc.empty() } -> std::convertible_to<bool>;
};
int main() {
    store('a');
    store(1.5f);
    store(2.5);
    store(7);
    std::cout << Stack<std::vector<int>> << Stack<std::string> << Stack<int>;
}
--- expect
int small big int 110
--- header
#include <concepts>
#include <type_traits>
template <typename T>
    requires std::is_integral_v<T>
void put(T) {
}
template <typename T>
    requires (std::is_integral_v<T> && std::is_signed_v<T>)
void put(T) {
}
template <typename T>
concept Int = std::is_integral_v<T>;
template <Int T>
void keep(T) {
}
template <Int T>
    requires std::is_signed_v<T>
void keep(T) {
}
--- cases
err|put(5);
ok|put(5u);
ok|keep(5);
--- prompt
`print(s)` виводить рядок. `float` — 4 байти, `double` — 8.

{{CODE}}

**А.** Що виведе кожен виклик: `store('a');`, `store(1.5f);`, `store(2.5);`, `store(7);`?
**Б.** Чому `store(7)` не є неоднозначним, хоча `int` задовольняє дві концепції?
**В.** Студент написав:

```cpp
template <typename C>
concept Stack = requires(C c, typename C::value_type v) {
    c.push_back(v);
    { c.back() } -> typename C::value_type&;
    sizeof(v) <= 16;
};
```

Знайдіть рядок, який не компілюється, і рядок, який компілюється, але не перевіряє того, що хотів автор. Виправте обидва.
**Г.** Дано два шаблони: перший має умову `requires std::is_integral_v<T>`, другий — `requires (std::is_integral_v<T> && std::is_signed_v<T>)`. Чому `put(5)` неоднозначний? Як це виправити?
--- answer
А: int, small, big, int. Б: SmallInt = Small && integral — вона вужча за Small, обирається більш обмежений шаблон (2). В: не компілюється { c.back() } -> typename C::value_type&; — після стрілки має бути концепція: { c.back() } -> std::same_as<typename C::value_type&>;. Не перевіряє значення sizeof(v) <= 16; — потрібно requires sizeof(v) <= 16;. Г: std::is_integral_v<T> у двох шаблонах — різні атомарні умови, компілятор не доводить, що одна містить іншу. Винести спільну частину в концепцію: concept Int = std::is_integral_v<T>; і вживати Int в обох.
--- explain
**Чому.** Атомарні умови порівнюються за місцем, де їх написано, а не за текстом. Коли обидва шаблони вживають концепцію `Int`, атом у них спільний, і другий шаблон стає вужчим.

`requires (!Small<T>)` потребує дужок: у requires-умові без дужок дозволені лише прості вирази.

**Перевірено:** вивід `int small big int 110` (GCC 16, Clang 21). `put(5)` — помилка, `put(5u)` (беззнаковий, підходить лише перший) — ні, `keep(5)` з концепцією — ні.

**Типова помилка:** вважати невиконану вимогу помилкою компіляції. `Stack<int>` — просто `false`.
--- sources
[Лекція 33, «Створення концепцій»], [Лекція 33, «Нюанси require-clause»], [Лекція 33, «Впорядкування перевантажень за допомогою концепцій»], https://en.cppreference.com/w/cpp/language/constraints

=== q63
topic: Успадкування й поліморфізм
lecture: 14, 15
level: 3
kind: Іспит · абстрактний клас, override, види успадкування
root: 0
weight: 1.0
--- show
struct Task {
    virtual ~Task() = default;
    void run() const {
        print('[');
        body();
        print(']');
    }
    virtual void body() const = 0;
    virtual int cost() const {
        return 1;
    }
};
struct Build : Task {
    void body() const override {
        print('B');
    }
    int cost() const override {
        return 5;
    }
};
struct Test : Build {
    void body() const override {
        Build::body();
        print('T');
    }
    int cost() {
        return 9;
    }
};
--- code
#include <iostream>
#include <memory>
#include <vector>
void print(char c) {
    std::cout << c;
}
struct Task {
    virtual ~Task() = default;
    void run() const {
        print('[');
        body();
        print(']');
    }
    virtual void body() const = 0;
    virtual int cost() const {
        return 1;
    }
};
struct Build : Task {
    void body() const override {
        print('B');
    }
    int cost() const override {
        return 5;
    }
};
struct Test : Build {
    void body() const override {
        Build::body();
        print('T');
    }
    int cost() {
        return 9;
    }
};
struct Hidden : private Build {
    using Build::run;
};
int main() {
    std::vector<std::unique_ptr<Task>> all;
    all.push_back(std::make_unique<Build>());
    all.push_back(std::make_unique<Test>());
    for (const auto& t : all) {
        t->run();
        std::cout << t->cost() << ' ';
    }
    Test own;
    std::cout << own.cost() << ' ';
    Hidden{}.run();
}
--- expect
[B]5 [BT]5 9 [B]
--- cases
err|Task t;
ok|Build b;\nconst Task& r = b;\nr.run();
err|std::vector<Task> v;\nv.push_back(Build{});
err|struct Wrong : Build {\n    int cost() override {\n        return 9;\n    }\n};
err|struct Closed : private Build {\n};\nClosed c;\nTask* t = &c;
--- prompt
`print(c)` виводить один символ.

{{CODE}}

**А.** У `std::vector<std::unique_ptr<Task>> all` лежать об'єкти `Build` і `Test`. Що виведе `run()` для кожного? Яке значення поверне `cost()`, викликаний через `std::unique_ptr<Task>`?
**Б.** Змінна `Test own;` дає `own.cost() == 9`. Чому через `Task` значення інше? Яке слово допомогло б помітити помилку і що сказав би компілятор?
**В.** Які рядки синтаксично коректні? Поясніть кожен некоректний.
1. `Task t;`
2. `Build b;`, далі `const Task& r = b;`
3. `std::vector<Task> v;`, далі `v.push_back(Build{});`
4. `struct Closed : private Build {};`, далі `Closed c;` і `Task* t = &c;`

**Г.** `run()` не віртуальна, але поводиться по-різному для різних нащадків. Поясніть, як це працює і чим корисний такий підхід.
--- answer
А: [B] і [BT]; cost() — 5 і 5. Б: cost() у Test не має const — це інша функція, вона приховує, а не перевизначає Task::cost() const; через Task викликається остання версія з const, тобто Build::cost. Слово override дало б помилку: функція нічого не перевизначає. В: 1 — ні, клас абстрактний; 2 — так; 3 — ні: вектор зберігав би об'єкти Task, а їх створити не можна; 4 — ні: за приватного успадкування перетворення до базового класу недоступне зовні. Г: у run() вираз body() означає this->body() — віртуальний виклик, тож крок алгоритму задає нащадок, а порядок кроків фіксує предок (Non-Virtual Interface).
--- explain
**Чому.** `const` — частина сигнатури. `int cost()` і `int cost() const` — різні функції, тому vtable класу `Test` на місці `cost` досі містить `Build::cost`.

`Build::body()` з кваліфікованим ім'ям викликає саме версію `Build` — звичайний прийом «доповнити, а не замінити».

**Перевірено:** вивід `[B]5 [BT]5 9 [B]` (GCC 16, Clang 21); усі некоректні рядки відхиляють обидва компілятори.

**Типова помилка:** написати 9 для `Test` через `Task`.
--- sources
[Лекція 15, «Абстрактні класи»], [Лекція 15, «Контроль заміщення віртуальних функцій»], [Лекція 14, «Закрите успадкування»], https://en.cppreference.com/w/cpp/language/abstract_class, https://en.cppreference.com/w/cpp/language/override

=== q64
topic: Віртуальні функції та vtable
lecture: 15
level: 3
kind: Іспит · конструктор, деструктор, clone, замовчування
root: 21
weight: 2.0
--- show
struct Shape {
    Shape() {
        hello();
    }
    virtual ~Shape() {
        print("~S");
    }
    virtual void hello() const {
        print("S");
    }
    virtual void scale(int k = 2) const {
        print("S", k);
    }
    virtual Shape* clone() const {
        return new Shape(*this);
    }
};
struct Circle : Shape {
    Circle() {
        hello();
    }
    ~Circle() override {
        print("~C");
    }
    void hello() const override {
        print("C");
    }
    void scale(int k = 3) const override {
        print("C", k);
    }
    Circle* clone() const override {
        return new Circle(*this);
    }
};
--- code
#include <iostream>
#include <memory>
template <typename... Ts>
void print(const Ts&... xs) {
    (std::cout << ... << xs) << ' ';
}
struct Shape {
    Shape() {
        hello();
    }
    Shape(const Shape&) = default;
    virtual ~Shape() {
        print("~S");
    }
    virtual void hello() const {
        print("S");
    }
    virtual void scale(int k = 2) const {
        print("S", k);
    }
    virtual Shape* clone() const {
        return new Shape(*this);
    }
};
struct Circle : Shape {
    Circle() {
        hello();
    }
    Circle(const Circle&) = default;
    ~Circle() override {
        print("~C");
    }
    void hello() const override {
        print("C");
    }
    void scale(int k = 3) const override {
        print("C", k);
    }
    Circle* clone() const override {
        return new Circle(*this);
    }
};
struct Flat {
    char tag;
};
struct Poly {
    char tag;
    virtual ~Poly() = default;
};
struct Two : Poly {
    int value;
};
int main() {
    {
        std::unique_ptr<Shape> p = std::make_unique<Circle>();
        std::cout << "| ";
        p->scale();
        Shape sliced = *p;
        sliced.scale();
        std::cout << "| ";
        std::unique_ptr<Shape> q(p->clone());
        q->hello();
        std::cout << "| ";
    }
    std::cout << '\n' << sizeof(Flat) << ' ' << sizeof(Poly) << ' ' << sizeof(Two);
}
--- expect
S C | C2 S2 | C | ~C ~S ~S ~C ~S 
1 16 16
--- prompt
`print(...)` виводить усі аргументи підряд, після кожного виклику — пробіл. Копіювальні конструктори — згенеровані.

{{CODE}}

```cpp
std::unique_ptr<Shape> p = std::make_unique<Circle>(); // (I)
p->scale();                                            // (II)
Shape sliced = *p;
sliced.scale();                                        // (III)
std::unique_ptr<Shape> q(p->clone());
q->hello();                                            // (IV)
```

**А.** Що буде виведено в рядках (I), (II), (III), (IV)?
**Б.** Поясніть вивід (I): чому `hello()` дає різні результати в двох конструкторах одного об'єкта?
**В.** Поясніть вивід (II): звідки взялося тіло функції і звідки — значення `k`?
**Г.** Блок завершився. У якому порядку виконаються деструктори `q`, `sliced`, `p` і що вони виведуть?
**Д.** `struct Flat { char tag; };` має розмір 1. Чому дорівнює `sizeof` того самого класу, якщо додати віртуальний деструктор? А якщо успадкувати від нього клас з полем `int value`?
--- answer
А: (I) S C; (II) C2; (III) S2; (IV) C. Б: під час конструктора Shape частини Circle ще немає, vptr указує на таблицю Shape; у конструкторі Circle — вже на таблицю Circle. В: тіло — за динамічним типом (Circle), аргумент за замовчуванням підставляє компілятор за статичним типом (Shape) — 2. Г: q: ~C ~S; sliced: ~S; p: ~C ~S. Д: 16: 8 (vptr) + 1 + 7 вирівнювання; нащадок — теж 16: value стає у вільні байти після tag.
--- explain
**Чому.** `clone()` викликається віртуально, тому `q` вказує на справжній `Circle`, без відсікання. Копіювальний конструктор згенеровано, він `hello()` не викликає.

`Shape sliced = *p;` копіює лише частину `Shape`. Об'єкт має тип `Shape`, тому `scale` — базова, з базовим `k`.

Локальні змінні знищуються у зворотному порядку створення: `q`, `sliced`, `p`.

**Перевірено:** вивід `S C | C2 S2 | C | ~C ~S ~S ~C ~S` та `1 16 16` (GCC 16, Clang 21).

**Типова помилка:** у (II) написати `C3`, а в (I) — `C C`.
--- sources
[Лекція 15, «Віртуальні функції в конструкторах та деструкторах»], [Лекція 15, «Коваріантність типів, що повертаються з віртуальних ф-цій»], [Лекція 15, «Віртуальні деструктори»], https://en.cppreference.com/w/cpp/language/virtual, https://en.cppreference.com/w/cpp/language/default_arguments

=== q65
topic: Класи та час життя
lecture: 13, 29
level: 3
kind: Іспит · C / M / –, правило п'яти, глибоке копіювання
root: 27
weight: 2.0
--- show
struct One {
    Probe p;
};
struct Two {
    Probe p;
    Two() = default;
    Two(const Two&) = default;
};
struct Three {
    Probe p;
    Three() = default;
    Three(Three&&) = default;
};
struct Four {
    Probe p;
    std::unique_ptr<int> u;
};
--- code
#include <algorithm>
#include <cstddef>
#include <iostream>
#include <memory>
#include <utility>
struct Probe {
    Probe() = default;
    Probe(const Probe&) {
        std::cout << 'C';
    }
    Probe(Probe&&) noexcept {
        std::cout << 'M';
    }
};
struct One {
    Probe p;
};
struct Two {
    Probe p;
    Two() = default;
    Two(const Two&) = default;
};
struct Three {
    Probe p;
    Three() = default;
    Three(Three&&) = default;
};
struct Four {
    Probe p;
    std::unique_ptr<int> u;
};
class Samples {
public:
    explicit Samples(std::size_t n) : size_(n), data_(new double[n]{}) {
    }
    Samples(const Samples& rhs) : size_(rhs.size_), data_(new double[rhs.size_]) {
        std::copy(rhs.data_, rhs.data_ + rhs.size_, data_);
    }
    Samples(Samples&& rhs) noexcept : size_(rhs.size_), data_(rhs.data_) {
        rhs.size_ = 0;
        rhs.data_ = nullptr;
    }
    Samples& operator=(Samples rhs) noexcept {
        std::swap(size_, rhs.size_);
        std::swap(data_, rhs.data_);
        return *this;
    }
    ~Samples() {
        delete[] data_;
    }
    double& operator[](std::size_t i) {
        return data_[i];
    }
    std::size_t size() const {
        return size_;
    }
private:
    std::size_t size_;
    double* data_;
};
int main() {
    One a;
    One a1(a);
    One a2(std::move(a));
    Two b;
    Two b1(b);
    Two b2(std::move(b));
    Three c;
    Three c2(std::move(c));
    Four d;
    Four d2(std::move(d));
    Samples s(2);
    s[0] = 1;
    Samples t = s;
    t[0] = 9;
    Samples m = std::move(t);
    s = s;
    std::cout << ' ' << s[0] << m[0] << t.size() << s.size();
}
--- expect
CMCCMM 1902
--- cases
err|Three c;\nThree c1(c);
err|Four d;\nFour d1(d);
--- prompt
`Probe` друкує **C** у конструкторі копіювання і **M** у конструкторі переміщення.

{{CODE}}

**А.** Що надрукує `Probe` у кожному випадку? Якщо рядок синтаксично некоректний, поставте «–».

| Клас `T` | `T b(a);` | `T c(std::move(a));` |
|---|---|---|
| `One` |  |  |
| `Two` |  |  |
| `Three` |  |  |
| `Four` |  |  |

**Б.** Поясніть клітинки для `Two` (другий стовпчик) і `Three` (перший стовпчик).
**В.** Клас `Samples` володіє масивом через `double* data_` і `std::size_t size_`. Напишіть конструктор копіювання (глибоке копіювання) і конструктор переміщення.
**Г.** Що зміниться для `std::vector<Samples>`, якщо конструктор переміщення не позначено `noexcept`?
**Д.** Чому присвоєння у вигляді `Samples& operator=(Samples rhs)` з обміном полів безпечне для `s = s`?
--- answer
А: One — C, M; Two — C, C; Three — –, M; Four — –, M. Б: Two: оголошений конструктор копіювання (навіть =default) пригнічує неявне переміщення, rvalue приймає const Two&. Three: оголошене переміщення робить копіювання видаленим. В: копіювання — size_(rhs.size_), data_(new double[rhs.size_]) і копіювання елементів; переміщення — забрати size_ і data_, у rhs записати 0 і nullptr, позначити noexcept. Г: під час перевиділення вектор копіюватиме елементи, а не переміщуватиме: так він зберігає сильну гарантію щодо виключень. Д: rhs — уже окрема копія, створена до входу в тіло; обмін не чіпає джерела, а якщо копіювання кине виключення, *this лишиться незмінним.
--- explain
**Чому.** `Four` не має власних методів, але поле `std::unique_ptr` не копіюється, тож копіювання всього класу видалене. Переміщення згенероване й переміщує кожне поле.

«Немає переміщення» і «переміщення видалене» — різні ситуації. У `Two` його просто немає, тому `std::move` тихо перетворюється на копію.

**Перевірено:** вивід `CMCCMM 1902` (GCC 16, Clang 21, ASan): після `t[0] = 9` значення `s[0]` лишилося 1 — копія глибока; `t.size()` після переміщення — 0.

**Типова помилка:** для `Three` у першому стовпчику написати `C`.
--- sources
[Лекція 13, «Неявно створювані методи класів»], [Лекція 13, «Правило трьох»], [Лекція 29, «Неявно генеровані методи і переміщення»], https://en.cppreference.com/w/cpp/language/rule_of_three, https://en.cppreference.com/w/cpp/language/move_constructor

=== q66
topic: Динамічна пам'ять і розумні вказівники
lecture: 31
level: 3
kind: Іспит · передавання володіння, дерево, чужі вказівники
root: 19
weight: 2.0
--- show
void read(const Doc& d);
void take(std::unique_ptr<Doc> d);
void share(std::shared_ptr<Doc> d);
std::unique_ptr<Doc> make() {
    return std::make_unique<Doc>(1);
}

auto u = make();
Doc* raw = u.get();
read(*u);                                // (I)
std::shared_ptr<Doc> s = std::move(u);   // (II)
share(s);                                // (III)
auto v = make();
take(std::move(v));                      // (IV)
--- code
#include <iostream>
#include <memory>
#include <utility>
#include <vector>
struct Doc {
    int id;
    explicit Doc(int n) : id(n) {
    }
    ~Doc() {
        std::cout << '~' << id << ' ';
    }
};
void read(const Doc& d) {
    std::cout << 'r' << d.id << ' ';
}
void take(std::unique_ptr<Doc> d) {
    std::cout << 't' << d->id << ' ';
}
void share(std::shared_ptr<Doc> d) {
    std::cout << 's' << d.use_count() << ' ';
}
std::unique_ptr<Doc> make() {
    return std::make_unique<Doc>(1);
}
struct Node {
    char id;
    std::vector<std::shared_ptr<Node>> children;
    std::weak_ptr<Node> parent;
    explicit Node(char c) : id(c) {
    }
    ~Node() {
        std::cout << '~' << id << ' ';
    }
};
int main() {
    {
        auto u = make();
        Doc* raw = u.get();
        read(*u);
        std::shared_ptr<Doc> s = std::move(u);
        std::cout << (u == nullptr) << raw->id << s.use_count() << ' ';
        share(s);
        std::cout << s.use_count() << ' ';
        auto v = make();
        take(std::move(v));
        std::cout << (v == nullptr) << " | ";
    }
    std::cout << '\n';
    {
        auto root = std::make_shared<Node>('r');
        auto leaf = std::make_shared<Node>('l');
        root->children.push_back(leaf);
        leaf->parent = root;
        std::cout << root.use_count() << leaf.use_count() << ' ';
        root.reset();
        std::cout << leaf.use_count() << leaf->parent.expired() << ' ';
    }
    std::cout << sizeof(std::unique_ptr<Doc>) << sizeof(std::shared_ptr<Doc>);
}
--- expect
r1 111 s2 1 t1 ~1 1 | ~1 
12 ~r 11 ~l 816
--- cases
err|auto u = make();\ntake(u);
ok|auto u = make();\nstd::shared_ptr<Doc> s = std::move(u);
err|auto s = std::make_shared<Doc>(1);\nstd::unique_ptr<Doc> u = s;
--- prompt
{{CODE}}

**А.** Хто володіє об'єктами `Doc` після (I), (II), (III), (IV)? Скільки власників буде **всередині** функції `share` під час виклику (III) і скільки після нього?
**Б.** Чи дійсний `raw` після (II)? Коли він стане недійсним?
**В.** Чи синтаксично коректні: `take(u);` для `std::unique_ptr<Doc> u`; створення `std::shared_ptr` із `std::move(u)`; створення `std::unique_ptr` із `std::shared_ptr`? Поясніть.
**Г.** У вузла дерева є `std::vector<std::shared_ptr<Node>> children;`. Якого типу має бути поле `parent` і чому не `std::shared_ptr<Node>`? Як безпечно звернутися до батька?
**Д.** Який тип параметра обрати для функції, що лише читає документ? Чому не `std::shared_ptr<Doc>`? Чому `sizeof(std::shared_ptr<Doc>)` удвічі більший за `sizeof(std::unique_ptr<Doc>)`?
--- answer
А: (I) u; (II) s; (III) s; (IV) перший об'єкт — s, другий (від v) уже знищено: ним володів параметр take. У share — 2 власники (s і параметр), після виклику — 1. Б: так, об'єкт не рухався, змінився лише власник; стане недійсним, коли зникне останній shared_ptr. В: take(u) — ні, копіювання unique_ptr видалене, треба std::move(u); shared_ptr із unique_ptr — так; unique_ptr із shared_ptr — ні: інших власників не можна позбавити права. Г: std::weak_ptr<Node> (або Node*, якщо батько гарантовано живе довше): shared_ptr утворив би цикл, і жоден вузол не звільнився б. Звертатися через if (auto p = parent.lock()). Д: const Doc&: функція не бере участі у володінні; shared_ptr за значенням змушує міняти лічильник і обмежує тих, хто має unique_ptr. shared_ptr зберігає два вказівники — на об'єкт і на контрольний блок.
--- explain
**Чому.** `take` приймає `unique_ptr` за значенням: після виклику об'єкт належить параметру й знищується разом із ним, ще до `;`. Тому після (IV) `v` порожній, а `~1` уже надруковано.

Перетворення `unique_ptr → shared_ptr` створює контрольний блок. Зворотного немає навіть за `use_count() == 1`.

**Перевірено:** вивід `r1 111 s2 1 t1 ~1 1 | ~1` і `12 ~r 11 ~l 816` (GCC 16, Clang 21, ASan). У дереві після `root.reset()` корінь знищено, бо `parent` — слабкий.

**Типова помилка:** сказати, що після (II) `raw` висить, «бо `u` обнулено».
--- sources
[Лекція 31, «std::unique_ptr»], [Лекція 31, «std::shared_ptr»], [Лекція 31, «std::weak_ptr»], https://en.cppreference.com/w/cpp/memory/unique_ptr, https://en.cppreference.com/w/cpp/memory/weak_ptr/lock

=== q67
topic: Словникові типи
lecture: 31
level: 3
kind: Іспит · visit, expected, span, mdspan
root: 0
weight: 1.0
std: c++23
--- show
using Value = std::variant<int, double, std::string>;
struct Size {
    std::size_t operator()(int) const {
        return 1;
    }
    std::size_t operator()(double) const {
        return 2;
    }
    std::size_t operator()(const std::string& s) const {
        return s.size();
    }
};
std::vector<Value> items{7, 2.5, "seven"};
--- code
#include <cstddef>
#include <iostream>
#include <mdspan>
#include <optional>
#include <span>
#include <string>
#include <tuple>
#include <variant>
#include <vector>
using Value = std::variant<int, double, std::string>;
struct Size {
    std::size_t operator()(int) const {
        return 1;
    }
    std::size_t operator()(double) const {
        return 2;
    }
    std::size_t operator()(const std::string& s) const {
        return s.size();
    }
};
void zero(std::span<int> s) {
    for (int& x : s) {
        x = 0;
    }
}
int main() {
    std::vector<Value> items{7, 2.5, "seven"};
    std::size_t sum = 0;
    for (const auto& v : items) {
        sum += std::visit(Size{}, v);
    }
    std::cout << sum << ' ' << items[2].index() << ' ' << (std::get_if<int>(&items[1]) == nullptr) << ' ';
    std::vector<int> flat{1, 2, 3, 4, 5, 6};
    std::mdspan grid(flat.data(), 2, 3);
    std::cout << grid[1, 2] << grid[0, 1] << ' ';
    zero(std::span(flat).subspan(1, 2));
    std::cout << flat[0] << flat[1] << flat[2] << flat[3] << ' ';
    auto [a, b] = std::tuple{1, 'x'};
    std::cout << a << b;
}
--- header
#include <span>
#include <string>
#include <variant>
#include <vector>
using Value = std::variant<int, double, std::string>;
struct Partial {
    int operator()(int) const {
        return 1;
    }
    int operator()(double) const {
        return 2;
    }
};
--- expect
8 2 1 62 1004 1x
--- cases
err|Value v = 7;\nint r = std::visit(Partial{}, v);
err|std::vector<int> w{1, 2};\nstd::span<const int> s = w;\ns[0] = 5;
ok|std::vector<int> w{1, 2};\nconst std::span<int> s = w;\ns[0] = 5;
--- prompt
{{CODE}}

**А.** Чому дорівнює сума `std::visit(Size{}, v)` за всіма елементами `items`? Чому дорівнює `items[2].index()`? Який результат `std::get_if<int>(&items[1])`?
**Б.** Із `Size` прибрали перевантаження для `std::string`. Що станеться: помилка компіляції, виключення чи UB? Порівняйте з `std::any`.
**В.** Дано `std::vector<int> flat{1, 2, 3, 4, 5, 6};` і `std::mdspan grid(flat.data(), 2, 3);`. Чому дорівнюють `grid[1, 2]` та `grid[0, 1]`? Хто володіє числами?
**Г.** Функція `zero(std::span<int> s)` записує нулі в усі елементи `s`. Яким стане `flat` після `zero(std::span(flat).subspan(1, 2));`? Чим відрізняються `const std::span<int>` і `std::span<const int>`?
**Д.** Функція розбору числа може отримати порожній рядок або не цифри. Порівняйте три варіанти результату: `std::optional<int>`, `std::expected<int, Error>`, виключення. Який оберете і чому?
--- answer
А: 1 + 2 + 5 = 8; 2; нульовий вказівник. Б: помилка компіляції: visit вимагає обробити всі варіанти. Для any такої перевірки немає — помилка типу проявиться під час виконання. В: 6 (елемент 1·3 + 2) і 2; числами володіє flat, mdspan лише дивиться. Г: {1, 0, 0, 4, 5, 6}; у const std::span<int> не можна переставити сам вид, але елементи міняти можна; std::span<const int> забороняє міняти елементи. Д: expected: помилка очікувана й часта, а викликач хоче знати причину; optional причину губить; виключення доречні для рідкісних збоїв, які обробляють далеко від місця виникнення.
--- explain
**Чому.** Літерал `"seven"` потрапляє в `std::string` (індекс 2): до `int` і `double` вказівник не перетворюється.

`std::mdspan` за замовчуванням розкладає рядок за рядком: індекс `[i, j]` → `i * 3 + j`.

**Перевірено:** вивід `8 2 1 62 1004 1x` (GCC 16, Clang 21, C++23); `visit` з неповним набором і запис у `std::span<const int>` — помилки компіляції.

**Типова помилка:** «`visit` кине `std::bad_variant_access`, якщо функції немає».
--- sources
[Лекція 31, «std::visit»], [Лекція 31, «std::span (C++20)»], [Лекція 31, «std::mdspan (C++23)»], [Лекція 31, «std::expected – C++23»], https://en.cppreference.com/w/cpp/utility/variant/visit, https://en.cppreference.com/w/cpp/container/span, https://en.cppreference.com/w/cpp/container/mdspan

=== q68
topic: Контейнери й ітератори
lecture: 21, 23
level: 3
kind: Іспит · таблиця інвалідації, remove, map
root: 19
weight: 2.0
--- show
std::vector<int> v{1, 2, 3};
std::deque<int> d{1, 2, 3};
std::list<int> l{1, 2, 3};
std::map<int, int> m{{1, 1}, {2, 2}, {3, 3}};
--- code
#include <algorithm>
#include <deque>
#include <iostream>
#include <iterator>
#include <list>
#include <map>
#include <string>
#include <unordered_map>
#include <vector>
int main() {
    std::deque<int> d{1, 2, 3};
    std::list<int> l{1, 2, 3};
    std::map<int, int> m{{1, 1}, {2, 2}, {3, 3}};
    int* pd = &d[1];
    d.push_front(0);
    d.push_back(4);
    auto il = std::next(l.begin());
    l.erase(l.begin());
    l.push_front(9);
    auto im = m.find(2);
    m.erase(1);
    m[10] = 10;
    std::cout << *pd << *il << im->second << ' ';
    std::vector<int> w{4, 7, 4, 1, 4};
    auto it = std::remove(w.begin(), w.end(), 4);
    std::cout << w.size() << (it - w.begin()) << w[0] << w[1] << ' ';
    w.erase(it, w.end());
    std::cout << w.size() << ' ';
    std::map<std::string, int> a;
    a["x"] = 1;
    a["x"] = 2;
    a.insert({"x", 3});
    a.insert({"y", 4});
    a.insert_or_assign("y", 5);
    std::cout << a.size() << a["x"] << a["y"] << ' ';
    std::vector<int> r(3);
    std::vector<int> q;
    q.reserve(3);
    std::cout << r.size() << q.size() << (r.capacity() >= 3) << (q.capacity() >= 3);
}
--- header
#include <algorithm>
#include <list>
#include <map>
#include <vector>
--- expect
222 5271 2 225 3011
--- cases
err|std::list<int> l{3, 1, 2};\nstd::sort(l.begin(), l.end());
ok|std::list<int> l{3, 1, 2};\nl.sort();
err|std::vector<bool> b(3);\nbool& r = b[0];
err|std::map<int, int> m{{1, 1}};\nm.begin()->first = 5;
--- prompt
{{CODE}}

**А.** У кожному контейнері взяли **вказівник** на елемент зі значенням 2. Чи гарантовано він дійсний після операції? Відповідайте «так» або «ні».

| Контейнер | Додали елемент у кінець (або новий ключ) | Видалили елемент 1 |
|---|---|---|
| `v` |  |  |
| `d` |  |  |
| `l` |  |  |
| `m` |  |  |

**Б.** Поясніть клітинку `v` / «додали в кінець». Який виклик перед цим зробив би відповідь «так»?
**В.** `std::vector<int> w{4, 7, 4, 1, 4};` Чому дорівнює `w.size()` після `std::remove(w.begin(), w.end(), 4);`? Як справді прибрати всі четвірки?
**Г.** Для порожнього `std::map<std::string, int> a` виконали по черзі: `a["x"] = 1;`, `a["x"] = 2;`, `a.insert({"x", 3});`, `a.insert({"y", 4});`, `a.insert_or_assign("y", 5);`. Який вміст `a`?
**Д.** Які рядки синтаксично коректні? Поясніть.
1. `std::sort(l.begin(), l.end());` для `std::list<int> l`
2. `bool& r = b[0];` для `std::vector<bool> b(3)`
3. `m.begin()->first = 5;` для `std::map<int, int> m`
--- answer
А: v — ні, ні; d — так, так; l — так, так; m — так, так. Б: push_back може перевиділити блок, якщо size() == capacity(). v.reserve(v.size() + 1) заздалегідь, до взяття вказівника. В: 5: remove лише зсуває потрібні елементи вперед і повертає новий логічний кінець. w.erase(std::remove(w.begin(), w.end(), 4), w.end()) або std::erase(w, 4). Г: x → 2, y → 5; insert не змінює наявний ключ. Д: усі три некоректні: sort потребує ітераторів довільного доступу, для списку є l.sort(); vector<bool> повертає об'єкт-посередник, а не bool&; ключ у map константний.
--- explain
**Чому.** Для `deque` вставка чи видалення **з краю** не рухає інших елементів: ітератори після вставки недійсні, а вказівники й посилання — дійсні. Елемент 1 стоїть на початку, тож його видалення теж не чіпає елемент 2. У `list` і `map` кожен елемент — окремий вузол.

У `vector` видалення першого елемента зсуває всі наступні — вказівник на елемент 2 інвалідовано.

**Перевірено:** вивід `222 5271 2 225 3011` (GCC 16, Clang 21, ASan): вказівники й ітератори для `deque`, `list`, `map` після операцій читають 2; усі три рядки з пункту Д відхилено.

**Типова помилка:** для `deque` відповісти «ні», згадавши правило про ітератори. У питанні — вказівник.
--- sources
[Лекція 21, «Інвалідація ітераторів»], [Лекція 23, «Двохстороння черга — std::deque»], [Лекція 23, «Вставка елементів — 1»], [Лекція 21, «vector<bool> — 1»], https://en.cppreference.com/w/cpp/container, https://en.cppreference.com/w/cpp/container/deque, https://en.cppreference.com/w/cpp/algorithm/remove

=== q69
topic: Ranges, модулі, рефлексія
lecture: 32, 34, 36
level: 3
kind: Іспит · проєкції, висячі види, структура модуля
root: 0
weight: 1.0
--- show
struct Book {
    std::string title;
    int year;
};
std::vector<Book> books{{"B", 2011}, {"A", 2020}, {"C", 1998}};
std::ranges::sort(books, std::ranges::greater{}, &Book::year);
auto titles = books
    | std::views::filter([](const Book& b) { return b.year > 2000; })
    | std::views::transform(&Book::title);
--- code
#include <algorithm>
#include <functional>
#include <iostream>
#include <list>
#include <ranges>
#include <string>
#include <vector>
struct Book {
    std::string title;
    int year;
};
std::vector<int> load() {
    return {1, 2, 3};
}
int main() {
    std::vector<Book> books{{"B", 2011}, {"A", 2020}, {"C", 1998}};
    std::ranges::sort(books, std::ranges::greater{}, &Book::year);
    auto titles = books
        | std::views::filter([](const Book& b) { return b.year > 2000; })
        | std::views::transform(&Book::title);
    for (const auto& t : titles) {
        std::cout << t << ' ';
    }
    for (int x : std::views::iota(1, 10) | std::views::drop(2) | std::views::filter([](int n) { return n % 3 == 0; }) | std::views::reverse) {
        std::cout << x << ' ';
    }
    std::cout << books.size();
}
--- expect
A B 9 6 3 3
--- header
#include <algorithm>
#include <list>
#include <ranges>
#include <vector>
std::vector<int> load() {
    return {1, 2, 3};
}
--- cases
err|auto it = std::ranges::find(load(), 2);\nint x = *it;
ok|auto v = load();\nauto it = std::ranges::find(v, 2);\nint x = *it;
err|std::list<int> l{2, 1};\nstd::ranges::sort(l);
--- refl
#include <meta>
#include <iostream>
struct Book {
    int pages;
    double price;
};
int main() {
    Book b{320, 9.5};
    constexpr auto r = ^^Book;
    typename [:r:] copy = b;
    std::cout << std::meta::identifier_of(r) << ' ' << copy.pages;
}
--- reflout
Book 320
--- prompt
{{CODE}}

**А.** Які рядки й у якому порядку дасть обхід `titles`? Що тут робить `&Book::year`? Чи зміниться `books.size()` після створення `titles`?
**Б.** Запишіть елементи діапазону: `std::views::iota(1, 10) | std::views::drop(2) | std::views::filter([](int n) { return n % 3 == 0; }) | std::views::reverse`.
**В.** Функція повертає вид:

```cpp
auto long_lines() {
    std::vector<int> data{1, 5, 9};
    auto big = data | std::views::filter([](int x) { return x > 3; });
    return big;
}
```

Чи можна обходити результат? Чому? Запропонуйте виправлення.
**Г.** Для чого призначено кожну частину модуля: `module;` на початку файлу; `export module store;`; `module store;` в окремому файлі; `import store;`? Чи замінює модуль простір імен?
**Д.** У C++26 вираз `^^Book` і запис `[: r :]` — протилежні операції. Що робить кожна? Чи має рефлексія ціну під час виконання?
--- answer
А: A, B: сортування за спаданням року (2020, 2011, 1998), фільтр лишає роки після 2000. &Book::year — проєкція: порівнюються не книжки, а їхні роки. Розмір не зміниться: вид нічого не копіює й не видаляє. Б: 9, 6, 3. В: ні: вид посилається на локальний вектор data, якого вже немає, — UB. Повертати контейнер (std::ranges::to<std::vector>() у C++23) або приймати дані ззовні. Г: module; — глобальний фрагмент для #include; export module store; — інтерфейс модуля; module store; — файл реалізації; import store; — використання експортованого. Ні: два модулі можуть експортувати однакові імена, простори імен потрібні далі. Д: ^^Book дає значення std::meta::info, що описує тип; [: r :] перетворює опис назад на код (тип, поле, значення). Усе відбувається під час компіляції, ціни під час виконання немає.
--- explain
**Чому.** Алгоритм `std::ranges::sort` змінює контейнер одразу, а `titles` — лінивий вид над уже впорядкованим `books`.

`iota(1, 10)` — числа 1…9 (правий край не входить), `drop(2)` прибирає 1 і 2, кратні трьом — 3, 6, 9, `reverse` розвертає.

Для тимчасового контейнера `std::ranges::find(load(), 2)` повертає `std::ranges::dangling`, тож `*it` не компілюється — ranges ловлять частину таких помилок. Випадок із пункту В компілятор **не** ловить.

**Перевірено:** вивід `A B 9 6 3 3` (GCC 16, Clang 21). Рефлексію перевірено лише GCC 16 з `-std=c++26 -freflection`; у лекції 36 слайди про неї поки порожні.

**Типова помилка:** вважати, що `filter` видаляє елементи з `books`.
--- sources
[Лекція 32, «Projections»], [Лекція 32, «Інвалідація»], [Лекція 34, «Global module»], [Лекція 34, «Блок реалізації модуля»], https://en.cppreference.com/w/cpp/ranges, https://en.cppreference.com/w/cpp/language/modules

=== q70
topic: Фундаментальні типи та перетворення
lecture: 16
level: 3
kind: Мідтерм · підвищення, змішані типи, порядок обчислення
root: 18
weight: 1.0
--- show
unsigned char a = 200;
unsigned char b = 100;
auto s = a + b;
unsigned char t = a + b;
int i = -1;
unsigned u = 1;
auto c = i < u;
auto r = -7 % 2;
long big = 3000000000;
auto e = big + (u - 2);
auto f = big + u - 2;
--- code
#include <iostream>
#include <type_traits>
#include <utility>
int main() {
    unsigned char a = 200;
    unsigned char b = 100;
    auto s = a + b;
    unsigned char t = a + b;
    int i = -1;
    unsigned u = 1;
    auto c = i < u;
    auto r = -7 % 2;
    long big = 3000000000;
    auto e = big + (u - 2);
    auto f = big + u - 2;
    static_assert(std::is_same_v<decltype(s), int>);
    static_assert(std::is_same_v<decltype(c), bool>);
    static_assert(std::is_same_v<decltype(r), int>);
    static_assert(std::is_same_v<decltype(e), long>);
    static_assert(std::is_same_v<decltype(f), long>);
    static_assert(-7 / 2 == -3);
    unsigned k = 0;
    --k;
    std::cout << s << ' ' << +t << ' ' << c << ' ' << r << ' ' << e << ' ' << f << ' ' << k << ' ' << std::cmp_less(i, u) << '\n';
}
--- expect
300 44 0 -1 7294967295 2999999999 4294967295 1
--- prompt
Вважайте, що `int` і `unsigned` мають 32 біти, `long` — 64 біти.

{{CODE}}

**А.** Заповніть таблицю. Для `t` вкажіть значення змінної після ініціалізації.

| Змінна | Тип | Значення |
|---|---|---|
| `s` |  |  |
| `t` |  |  |
| `c` |  |  |
| `r` |  |  |

**Б.** Чому дорівнюють `e` і `f`? Поясніть, чому дужки змінюють результат, хоча всі додавання «ті самі».
**В.** Скільки ітерацій виконає цикл `for (unsigned k = 3; k >= 0; --k)`? Поясніть і запропонуйте виправлення.
**Г.** Позначте **Г** (гарантовано стандартом) або **П** (залежить від платформи): `sizeof(long) == 8`; `sizeof(unsigned) == sizeof(int)`; `-7 / 2 == -3`; `char` — знаковий тип.
**Д.** Як порівняти `i` та `u` так, щоб результат відповідав математичному? Наведіть вираз.
--- answer
А: s — int, 300; t — unsigned char, 44 (300 − 256); c — bool, false; r — int, −1. Б: e = 7294967295, f = 2999999999. У дужках обчислюється unsigned: 1u − 2 = 4294967295, і лише потім воно стає long; без дужок big + u уже long, тож −2 віднімається звичайно. В: нескінченно: k >= 0 для unsigned завжди істинне, після 0 буде 4294967295. Виправлення: for (int k = 3; k >= 0; --k) або for (unsigned k = 4; k-- > 0;). Г: П, Г, Г, П. Д: std::cmp_less(i, u) (C++20, <utility>) або i < 0 || static_cast<unsigned>(i) < u.
--- explain
**Чому.** Операнди, вужчі за `int`, перед арифметикою підвищуються до `int`, тому `a + b` не переповнюється: це 300. Обрізання стається лише під час запису в `unsigned char`: 300 mod 256 = 44.

У `i < u` спільний тип — `unsigned`; −1 стає 4294967295, а 4294967295 < 1 — хибне.

Тип кожної операції визначають **її** операнди, а не весь вираз. Тому `(u - 2)` встигає «обернутися» в `unsigned`, перш ніж зустріне `long`.

Ділення цілих округлює до нуля, остача має знак діленого: −7 = 2·(−3) + (−1).

**Перевірено:** вивід `300 44 0 -1 7294967295 2999999999 4294967295 1` (GCC 16, Clang 21), типи — `static_assert`.

**Типова помилка:** написати, що `s` — `unsigned char` зі значенням 44.
--- sources
[Лекція 16, «Коротко про перетворення типів»], https://en.cppreference.com/w/cpp/language/implicit_conversion, https://en.cppreference.com/w/cpp/language/operator_arithmetic, https://en.cppreference.com/w/cpp/utility/intcmp

=== q71
topic: Динамічна пам'ять і розумні вказівники
lecture: 31
level: 3
kind: Мідтерм · сценарій (I)–(IV), чужий вказівник
root: 19
weight: 1.0
--- show
auto u = std::make_unique<std::string>("core");
std::string* raw = u.get();
std::shared_ptr<std::string> s = std::move(u);    // (I)
std::weak_ptr<std::string> w = s;
auto t = s;
s.reset();                                        // (II)
auto k = w.lock();
t = std::make_shared<std::string>("edge");        // (III)
k.reset();                                        // (IV)
--- code
#include <iostream>
#include <memory>
#include <string>
int main() {
    auto u = std::make_unique<std::string>("core");
    std::string* raw = u.get();
    std::shared_ptr<std::string> s = std::move(u);
    std::cout << (u == nullptr) << s.use_count() << (*raw == "core") << ' ';
    std::weak_ptr<std::string> w = s;
    auto t = s;
    s.reset();
    std::cout << w.use_count() << (*raw == "core") << (s == nullptr) << ' ';
    auto k = w.lock();
    t = std::make_shared<std::string>("edge");
    std::cout << w.use_count() << (*raw == "core") << *k << ' ';
    k.reset();
    std::cout << w.use_count() << w.expired() << *t << '\n';
}
--- expect
111 111 11core 01edge
--- cases
err|std::shared_ptr<std::string> s;\nstd::unique_ptr<std::string> q = s;
err|std::shared_ptr<std::string> s;\nstd::unique_ptr<std::string> q = std::move(s);
ok|std::unique_ptr<std::string> u;\nstd::shared_ptr<std::string> q = std::move(u);
err|std::unique_ptr<std::string> u;\nstd::shared_ptr<std::string> q = u;
--- prompt
{{CODE}}

**А.** Хто володіє рядком `"core"` одразу після (I), (II), (III), (IV)? Перелічіть імена власників або напишіть «ніхто».
**Б.** Після яких із точок (I)–(IV) вираз `*raw` має визначену поведінку? Поясніть, чому переміщення `u` не зробило `raw` недійсним.
**В.** Чому дорівнює `w.expired()` після (III) і після (IV)?
**Г.** Одразу після (I) студент додав `std::shared_ptr<std::string> x(raw);`. Це компілюється. Що піде не так і коли? Як правильно отримати ще одного власника?
**Д.** Які оголошення синтаксично коректні: `std::shared_ptr<std::string> q = std::move(u);` і `std::unique_ptr<std::string> q = std::move(s);`? Поясніть різницю.
--- answer
А: (I) — s; (II) — t; (III) — k; (IV) — ніхто, рядок знищено. Б: після (I), (II), (III); після (IV) — UB. Переміщення передає адресу іншому власникові, сам рядок лишається на місці. В: після (III) — false, після (IV) — true. Г: x створить другий контрольний блок із власним лічильником; обидва лічильники колись дійдуть до нуля, рядок звільнять двічі — UB. Правильно: auto x = s;. Д: перше коректне, друге — ні: shared_ptr може мати інших власників, тому одноосібне володіння з нього не забрати.
--- explain
**Чому.** `lock()` створює повноцінного власника `k`. Присвоєння `t = …` зменшує лічильник рядка `"core"`, але `k` ще тримає його живим.

Лічильник належить **контрольному блоку**, а не об'єкту. Конструктор від звичайного вказівника завжди створює новий блок і нічого не знає про наявний.

**Перевірено:** вивід `111 111 11core 01edge` (GCC 16, Clang 21, ASan). Чотири перетворення з пункту Д перевірено окремо, зокрема `shared_ptr q = u;` без `std::move` — помилка.

**Типова помилка:** після (III) написати «ніхто», забувши про `k`.
--- sources
[Лекція 31, «std::shared_ptr»], [Лекція 31, «std::weak_ptr»], [Лекція 31, «std::unique_ptr»], https://en.cppreference.com/w/cpp/memory/shared_ptr, https://en.cppreference.com/w/cpp/memory/weak_ptr/lock

=== q72
topic: Карта пам'яті
lecture: 04–05
level: 3
kind: Мідтерм · карта пам'яті з ланцюжком вузлів
root: 20
weight: 2.0
mm: 1
--- show
const char* title = "monthly report";
char stamp[] = "2026-12";
static int hits;
const int sizes[] = {3, 5, 8};
struct Node {
    int value;
    std::unique_ptr<Node> next;
    std::string name;
};
int* counter() {
    static int calls = 10;
    ++calls;
    return &calls;
}
int main() {
    Node first{1, std::make_unique<Node>(), "a rather long node name"};
    int* c = counter();
    char word[] = "local text";
    int* grid = new int[3]{};
    std::vector<std::unique_ptr<int>> cells;
    cells.push_back(std::make_unique<int>(7));
    // ... стан пам'яті тут
}
--- code
#include "where.h"
#include <iostream>
#include <memory>
#include <string>
#include <vector>
const char* title = "monthly report";
char stamp[] = "2026-12";
static int hits;
const int sizes[] = {3, 5, 8};
struct Node {
    int value;
    std::unique_ptr<Node> next;
    std::string name;
};
int* counter() {
    static int calls = 10;
    ++calls;
    return &calls;
}
int main() {
    int anchor = 0;
    where_stack_ref = &anchor;
    Node first{1, std::make_unique<Node>(), "a rather long node name"};
    int* c = counter();
    char word[] = "local text";
    int* grid = new int[3]{};
    std::vector<std::unique_ptr<int>> cells;
    cells.push_back(std::make_unique<int>(7));
    std::cout << where(&title) << ';' << where(title) << ';' << where(stamp) << ';' << where(&hits) << ';' << where(sizes) << ';';
    std::cout << where(&first.value) << ';' << where(&first.next) << ';' << where(first.next.get()) << ';' << where(first.name.data()) << ';' << where(&first.next->name) << ';';
    std::cout << where(&c) << ';' << where(c) << ';' << where(word) << ';' << where(&grid) << ';' << where(grid) << ';';
    std::cout << where(&cells) << ';' << where(cells.data()) << ';' << where(cells[0].get()) << ';' << where(reinterpret_cast<const void*>(&counter)) << ';';
    delete[] grid;
}
--- expect
Data;ReadOnly Data;Data;BSS;ReadOnly Data;Stack;Stack;Heap;Heap;Heap;Stack;Data;Stack;Stack;Heap;Stack;Heap;Heap;Text;
--- dnd
`title` (сам вказівник)|Data
символи `"monthly report"`|ReadOnly Data
масив `stamp`|Data
`hits`|BSS
масив `sizes`|ReadOnly Data
`first.value`|Stack
`first.next` (сам вказівник)|Stack
вузол, на який вказує `first.next`|Heap
символи `first.name`|Heap
поле `name` другого вузла|Heap
`c` (сам вказівник)|Stack
`calls`|Data
масив `word`|Stack
`grid` (сам вказівник)|Stack
три нулі, на які вказує `grid`|Heap
об'єкт `cells`|Stack
блок, де лежать `unique_ptr` з `cells`|Heap
число 7|Heap
машинний код `counter`|Text
--- prompt
Платформа: x86-64, Linux/ELF. SSO не використовується, оптимізатор нічого не прибрав. Сегменти: **Stack, Heap, BSS, Data, ReadOnly Data, Text**. Стан — у позначеному місці `main()`.

{{CODE}}

На папері: зобразіть розташування всіх частин об'єктів; кожен окремо виділений блок — окремим прямокутником; від кожного вказівника — стрілку до того, на що він вказує.
--- answer
title — Data, його символи — ReadOnly Data; stamp — Data; hits — BSS; sizes — ReadOnly Data; first цілком (value, next, сам об'єкт name) — Stack; другий вузол з усіма полями — Heap; символи first.name — Heap; c, grid, word, cells — Stack; calls — Data; три нулі, блок cells і число 7 — Heap; код counter — Text.
--- explain
**Чому.**
- `const char* title` — змінюваний вказівник на незмінні символи. `const` стосується символів, тому вказівник у Data, літерал у ReadOnly Data. А `char stamp[]` — власний змінюваний масив, куди літерал скопійовано.
- `hits` без ініціалізатора має статичний час зберігання → нуль → BSS. Слово `static` тут змінює лише зв'язування.
- `calls` видно тільки в `counter`, але живе він усю програму: Data. Тому `c` — дійсний вказівник зі стека в Data.
- Поля лежать там, де лежить увесь об'єкт: `first` — у стеку, другий `Node` — у купі, разом зі своїм `name`.
- `cells` — три рівні: об'єкт у стеку → блок із `unique_ptr` у купі → окремо число 7 у купі.

**Перевірено:** програма друкує, куди насправді потрапила кожна адреса (GCC 16 і Clang 21, -O0, результат однаковий). Перевірка йшла на macOS, секції Mach-O зіставлено з ELF.

**Типова помилка:** покласти `word` у ReadOnly Data, «бо це літерал». Масив у функції — копія в стеку.
--- sources
[Лекція 04, «Спеціалізовані масиви — C-стрічки»], [Лекція 05, «Керування динамічною памяттю»], [Лекція 06, «Статичні локальні змінні»] (окремого слайда про сегменти ELF у лекціях немає), https://en.cppreference.com/w/cpp/language/storage_duration

=== q73
topic: Класи та час життя
lecture: 11, 13, 29
level: 3
kind: Мідтерм · порядок полів + переміщення + виключення
root: 1
weight: 2.0
--- show
struct Tag {
    char c;
    explicit Tag(char x) : c(x) {
        print('+', c);
    }
    Tag(const Tag& o) : c(o.c) {
        print('c', c);
    }
    Tag(Tag&& o) noexcept : c(o.c) {
        o.c = '_';
        print('m', c);
    }
    ~Tag() {
        print('-', c);
    }
};
struct Box {
    Tag left;
    Tag right;
    explicit Box(Tag src)
        : right(std::move(src)), left(src) {
        print("box");
    }
    ~Box() {
        print("~box");
    }
};
int main() {
    Tag t('A');
    Box b(t);
    print("|");
}
--- code
#include <iostream>
#include <stdexcept>
#include <utility>
template <typename... Ts>
void print(Ts... xs) {
    ((std::cout << xs), ...);
    std::cout << ' ';
}
struct Tag {
    char c;
    explicit Tag(char x) : c(x) {
        print('+', c);
    }
    Tag(const Tag& o) : c(o.c) {
        print('c', c);
    }
    Tag(Tag&& o) noexcept : c(o.c) {
        o.c = '_';
        print('m', c);
    }
    ~Tag() {
        print('-', c);
    }
};
struct Box {
    Tag left;
    Tag right;
    explicit Box(Tag src)
        : right(std::move(src)), left(src) {
        print("box");
    }
    ~Box() {
        print("~box");
    }
};
struct Swapped {
    Tag right;
    Tag left;
    explicit Swapped(Tag src)
        : right(std::move(src)), left(src) {
    }
};
struct Bad {
    Tag left;
    Tag right;
    explicit Bad(Tag src)
        : left(src), right(std::move(src)) {
        throw std::runtime_error("bad");
    }
    ~Bad() {
        print("~bad");
    }
};
void first() {
    Tag t('A');
    Box b(t);
    print("|");
}
void copies() {
    Tag t('A');
    Box b(t);
    print("copy:");
    Box c = b;
    print("move:");
    Box d = std::move(b);
    print("end:");
}
int main() {
    first();
    std::cout << '\n';
    {
        Tag t('A');
        Swapped s(t);
        print("|", s.left.c, s.right.c);
    }
    std::cout << '\n';
    try {
        Tag t('A');
        Bad b(t);
    } catch (const std::runtime_error&) {
        print("catch");
    }
    std::cout << '\n';
    copies();
}
--- expect
+A cA cA mA box -_ | ~box -A -A -A 
+A cA mA c_ -_ |_A -_ -A -A 
+A cA cA mA -A -A -_ -A catch 
+A cA cA mA box -_ copy: cA cA move: cA cA end: ~box -A -A ~box -A -A ~box -A -A -A
--- cases
err|Tag t('A');\nBox e = t;
ok|Tag t('A');\nBox e{t};
--- prompt
`print(...)` виводить усі аргументи підряд, після кожного виклику — пробіл. Обов'язкового усунення копій (copy elision) у цьому коді немає: `t` — іменований об'єкт.

{{CODE}}

**А.** Запишіть повну послідовність повідомлень.
**Б.** Яке значення має `b.left.c` після конструювання — `'A'` чи `'_'`? Що зміниться, якщо поля оголосити в порядку `Tag right;`, `Tag left;`, а конструктор лишити без змін?
**В.** В окремому сценарії тіло конструктора `Box` замість `print("box")` кидає `std::runtime_error`. Які деструктори і в якому порядку спрацюють? Чи буде `~box`?
**Г.** Які конструктори `Tag` викличуть `Box c = b;` і `Box d = std::move(b);`? Чому результат другого рядка може здивувати?
**Д.** Чи синтаксично коректне оголошення `Box e = t;`? Чому?
--- answer
А: +A cA cA mA box -_ | ~box -A -A -A. Б: 'A': left оголошено першим, тому він копіюється з src ще до переміщення. За порядку right, left спершу переміститься right, і left скопіює вже '_'. В: right, left (зворотний порядок), потім параметр src (-_), потім t; ~box не буде: конструктор Box не завершився. Г: в обох рядках двічі копіювання (cA cA): оголошений деструктор ~Box пригнічує неявний конструктор переміщення, тож rvalue приймає копіювальний. Д: ні: конструктор Box(Tag) — explicit, а = потребує неявного перетворення.
--- explain
**Чому.** `t` копіюється в параметр `src` (`cA`). Далі поля ініціалізуються **в порядку оголошення**: `left(src)` — копія (`cA`), `right(std::move(src))` — переміщення (`mA`), після якого `src.c == '_'`. Потім тіло (`box`), знищення параметра (`-_`), вивід `|`, тіло деструктора, поля у зворотному порядку, і нарешті `t`.

Код працює «правильно» лише завдяки порядку оголошення. GCC і Clang попереджають про розбіжність (`-Wreorder`).

**Перевірено:** чотири рядки виводу програми (GCC 16, Clang 21, ASan/UBSan) — основний сценарій, переставлені поля, виключення, копії:
`+A cA mA c_ -_ |_A -_ -A -A`;
`+A cA cA mA -A -A -_ -A catch`.

**Типова помилка:** читати список ініціалізації зліва направо й отримати `left.c == '_'`.
--- sources
[Лекція 11, «Список ініціалізації»], [Лекція 11, «Деструктори»], [Лекція 29, «Неявно генеровані методи і переміщення»], [Лекція 13, «explicit-конструктори»], https://en.cppreference.com/w/cpp/language/constructor, https://en.cppreference.com/w/cpp/language/move_constructor

=== q74
topic: Посилання, переміщення, forwarding
lecture: 29
level: 3
kind: Мідтерм · forward проти move, const rvalue
root: 22
weight: 1.0
--- show
void use(std::string&) {
    print("L");
}
void use(const std::string&) {
    print("C");
}
void use(std::string&&) {
    print("R");
}
template <typename T>
void relay(T&& x) {
    use(std::forward<T>(x));
}
template <typename T>
void take(T&& x) {
    use(std::move(x));
}
template <typename T>
void keep(const T& x) {
    use(std::move(x));
}
std::string s = "one";
const std::string cs = "two";
--- code
#include <iostream>
#include <string>
#include <type_traits>
#include <utility>
#include <vector>
void print(const char* t) {
    std::cout << t;
}
void use(std::string&) {
    print("L");
}
void use(const std::string&) {
    print("C");
}
void use(std::string&&) {
    print("R");
}
template <typename T>
void relay(T&& x) {
    use(std::forward<T>(x));
}
template <typename T>
void take(T&& x) {
    use(std::move(x));
}
template <typename T>
void keep(const T& x) {
    use(std::move(x));
}
std::string make() {
    return "tmp";
}
int main() {
    std::string s = "one";
    const std::string cs = "two";
    relay(s);
    relay(cs);
    relay(std::move(s));
    print(" ");
    take(s);
    take(cs);
    print(" ");
    keep(s);
    auto&& a = s;
    auto&& b = make();
    auto&& c = cs;
    static_assert(std::is_same_v<decltype(a), std::string&>);
    static_assert(std::is_same_v<decltype(b), std::string&&>);
    static_assert(std::is_same_v<decltype(c), const std::string&>);
    std::vector<std::string> v;
    v.push_back(std::move(cs));
    std::cout << ' ' << cs << ' ' << b << '\n';
}
--- expect
LCR RC C two tmp
--- cases
err|std::string s;\nconst auto&& d = s;
err|std::string s;\nstd::string&& d = s;
ok|std::string s;\nauto&& d = s;
--- prompt
`print(t)` виводить рядок без пробілу.

{{CODE}}

**А.** Що виведе кожен виклик: `relay(s);`, `relay(cs);`, `relay(std::move(s));`, `take(s);`, `take(cs);`, `keep(s);`?
**Б.** Чому `take(cs)` не виводить `R`, хоча всередині є `std::move`?
**В.** Чим небезпечна `take` для того, хто викликає її з іменованим об'єктом? Який один виклик стандартної функції треба замінити?
**Г.** Вкажіть тип кожної змінної: `auto&& a = s;`, `auto&& b = make();` (`make` повертає `std::string`), `auto&& c = cs;`. Чи синтаксично коректне `const auto&& d = s;`?
**Д.** Що станеться з `cs` після `v.push_back(std::move(cs));` для `std::vector<std::string> v`? Поясніть.
--- answer
А: L, C, R, R, C, C. Б: std::move(x) дає const std::string&&; до std::string&& воно не прив'язується (відкинувся б const), тож обрано const std::string&. В: take може «спустошити» чужий lvalue без відома автора виклику; замінити std::move(x) на std::forward<T>(x). Г: a — std::string&, b — std::string&&, c — const std::string&. const auto&& d = s; некоректне: const робить його звичайним rvalue-посиланням. Д: cs не зміниться: push_back скопіює рядок, бо з const-об'єкта перемістити не можна.
--- explain
**Чому.** `std::forward<T>` повертає lvalue, якщо `T` — посилання, і rvalue, якщо ні. `std::move` перетворює **завжди**, незалежно від того, що передали.

Forwarding reference — лише `T&&` з виведеним `T` (або `auto&&`) і **без** `const`.

**Перевірено:** вивід `LCR RC C two tmp` (GCC 16, Clang 21); типи — `static_assert`; `const auto&& d = s;` — помилка в обох.

**Типова помилка:** «`std::move` гарантує переміщення». Він лише змінює категорію значення; `const` нікуди не зникає.
--- sources
[Лекція 29, «std::move()»], [Лекція 29, «Forwarding reference»], [Лекція 29, «const rvalue reference»], [Лекція 29, «Perfect forwarding»], https://en.cppreference.com/w/cpp/utility/forward, https://en.cppreference.com/w/cpp/language/reference

=== q75
topic: Ініціалізація: агрегати, звуження
lecture: 28, 13
level: 3
kind: Мідтерм · таблиця «синтаксично коректне? / значення»
root: 23
weight: 2.0
--- show
struct Point {
    int x = 5;
    int y;
};
class Meter {
public:
    explicit Meter(int v) : v_(v) {
    }
    Meter(int a, int b) : v_(a * b) {
    }
    int get() const {
        return v_;
    }
private:
    int v_;
};
--- code
#include <iostream>
#include <string>
#include <vector>
struct Point {
    int x = 5;
    int y;
};
class Meter {
public:
    explicit Meter(int v) : v_(v) {
    }
    Meter(int a, int b) : v_(a * b) {
    }
    int get() const {
        return v_;
    }
private:
    int v_;
};
int main() {
    Point a{};
    Point b{.y = 4};
    Point c(1, 2);
    std::vector<int> v(3, 1);
    std::vector<int> w{3, 1};
    std::vector<std::string> z{3};
    Meter m = {2, 3};
    Meter k(2.9);
    int arr[3]{1};
    std::cout << a.x << a.y << ' ' << b.x << b.y << ' ' << c.x << c.y << ' ' << v.size() << w.size() << z.size() << ' ' << m.get() << k.get() << ' ' << arr[0] << arr[2] << '\n';
}
--- expect
50 54 12 323 62 10
--- cases
ok|Point a{};
ok|Point b{.y = 4};
err|Meter n = {4};
ok|Meter m = {2, 3};
ok|Meter k(2.9);
err|Meter q{2.9};
err|const int r;
err|Point p();\np.x = 1;
err|long n = 7;\nint i{n};
ok|const long n = 7;\nint i{n};
--- prompt
Рядки розглядайте незалежно.

{{CODE}}

**А.** Заповніть таблицю. Якщо рядок синтаксично некоректний, у третьому стовпці назвіть причину.

| Оголошення | Синтаксично коректне? | Значення |
|---|---|---|
| `Point a{};` |  | `a.x`, `a.y` = |
| `Point b{.y = 4};` |  | `b.x`, `b.y` = |
| `Meter m = {2, 3};` |  | `m.get()` = |
| `Meter n = {4};` |  | `n.get()` = |
| `Meter k(2.9);` |  | `k.get()` = |
| `Meter q{2.9};` |  | `q.get()` = |

**Б.** Чому дорівнює `size()` кожного вектора: `std::vector<int> v(3, 1);`, `std::vector<int> w{3, 1};`, `std::vector<std::string> z{3};`? Поясніть третій випадок.
**В.** Студент написав `Point p();`, а потім `p.x = 1;`. Компілятор скаржиться на другий рядок. Що насправді оголошено в першому? Як виправити?
**Г.** Чому `int i{n};` некоректне для `long n = 7;`, але коректне для `const long n = 7;`?
**Д.** Чим відрізняються `Point s;` і `Point s{};` усередині функції? Вкажіть стан кожного поля.
--- answer
А: a — так, 5 і 0; b — так, 5 і 4; m — так, 6; n — ні: конструктор explicit, а це копіювальна ініціалізація списком; k — так, 2 (2.9 обрізається); q — ні: звуження double → int. Б: 3, 2, 3. Число 3 не перетворюється на std::string, тому конструктор зі списком не підходить і обирається vector(size_type): три порожні рядки. В: функцію p без параметрів, яка повертає Point. Point p; або Point p{};. Г: для константного виразу компілятор бачить, що 7 вміщується в int; для звичайної змінної — ні, це звуження. Д: в обох x = 5; у Point s; поле y не ініціалізоване, у Point s{}; y = 0.
--- explain
**Чому.** Фігурні дужки забороняють лише **звуження**. `Meter k(2.9)` обирає той самий конструктор, але круглі дужки звуження дозволяють.

`explicit` блокує форму зі знаком `=`, навіть зі списком. Конструктор із двома параметрами тут не `explicit`, тому `= {2, 3}` дозволено.

Для класу з конструктором від `std::initializer_list` список `{…}` спершу пробує саме його. Якщо він не підходить, розглядаються решта конструкторів.

**Перевірено:** вивід `50 54 12 323 62 10` (GCC 16, Clang 21); усі десять рядків на коректність — обома компіляторами.

**Типова помилка:** у `Point b{.y = 4};` написати `b.x = 0`. Для непоказаного поля спрацьовує ініціалізатор з оголошення класу, тобто 5.
--- sources
[Лекція 28, «Види ініціалізації – шпаргалка»], [Лекція 28, «initializer_list<T>»], [Лекція 28, «Designated Initializers»], [Лекція 13, «explicit-конструктори»], https://en.cppreference.com/w/cpp/language/list_initialization, https://en.cppreference.com/w/cpp/language/aggregate_initialization

=== q76
topic: Шаблони
lecture: 17
level: 3
kind: Мідтерм · статичні члени, ліниве інстанціювання
root: 24
weight: 2.0
--- show
template <typename T, int N = 2>
struct Pool {
    static inline int made = 0;
    T items[N]{};
    Pool() {
        ++made;
    }
    T sum() const {
        T s{};
        for (const T& x : items) {
            s += x;
        }
        return s;
    }
};
struct Plain {
    int id = 0;
};
template <typename T>
auto half(T x) {
    return x / 2;
}
template <typename R, typename T>
R as(T x) {
    return static_cast<R>(x);
}
--- code
#include <iostream>
#include <type_traits>
template <typename T, int N = 2>
struct Pool {
    static inline int made = 0;
    T items[N]{};
    Pool() {
        ++made;
    }
    T sum() const {
        T s{};
        for (const T& x : items) {
            s += x;
        }
        return s;
    }
};
struct Plain {
    int id = 0;
};
template <typename T>
auto half(T x) {
    return x / 2;
}
template <typename R, typename T>
R as(T x) {
    return static_cast<R>(x);
}
int main() {
    Pool<int> a;
    Pool<int, 2> b;
    Pool<int, 3> c;
    Pool<double> d;
    Pool<Plain> e;
    std::cout << Pool<int>::made << Pool<int, 3>::made << Pool<double>::made << ' ' << sizeof(a) << ' ' << sizeof(c) << ' ' << a.sum() << b.sum() << d.sum() << e.items[0].id << ' ';
    static_assert(std::is_same_v<decltype(half(7)), int>);
    static_assert(std::is_same_v<decltype(half(7.0)), double>);
    static_assert(std::is_same_v<decltype(half('a')), int>);
    std::cout << half(7) << ' ' << half(7.0) << ' ' << half<double>(7) << ' ' << as<int>(2.9) << '\n';
}
--- expect
211 8 12 0000 3 3.5 3.5 2
--- cases
ok|Pool<Plain> e;
err|Pool<Plain> e;\ne.sum();
err|as(2.9);
err|Pool<int> a;\nPool<int, 3> c;\na = c;
err|}\ntemplate struct Pool<Plain>;\nvoid other() {
ok|}\ntemplate struct Pool<int>;\nvoid other() {
--- prompt
{{CODE}}

У `main` створено: `Pool<int> a;`, `Pool<int, 2> b;`, `Pool<int, 3> c;`, `Pool<double> d;`.

**А.** Чому дорівнюють `Pool<int>::made`, `Pool<int, 3>::made`, `Pool<double>::made`? Скільки різних типів класу утворено?
**Б.** Чи синтаксично коректне `Pool<Plain> e;`? А `e.sum();`? Поясніть, чому відповіді різні.
**В.** Чи зміниться щось, якщо додати на рівні файлу `template struct Pool<Plain>;`? Як називається такий запис?
**Г.** Заповніть таблицю.

| Виклик | Синтаксично коректний? | Тип результату | Значення |
|---|---|---|---|
| `half(7)` |  |  |  |
| `half<double>(7)` |  |  |  |
| `as<int>(2.9)` |  |  |  |
| `as(2.9)` |  |  |  |

**Д.** Чому `as` має параметри саме в порядку `<R, T>`, а не `<T, R>`?
--- answer
А: 2, 1, 1; три типи: Pool<int> і Pool<int, 2> — один і той самий. Б: оголошення коректне, e.sum() — ні: метод шаблону класу інстанціюється лише тоді, коли його використано, а для Plain немає operator+=. В: так, помилка компіляції: явне інстанціювання породжує одразу всі методи, зокрема sum. Г: half(7) — так, int, 3; half<double>(7) — так, double, 3.5; as<int>(2.9) — так, int, 2; as(2.9) — ні: R не виводиться з аргументів. Д: явні аргументи задаються зліва направо; R треба вказувати завжди, а T можна вивести, тому R стоїть першим.
--- explain
**Чому.** Статичний член має кожна **спеціалізація** окремо. Аргумент за замовчуванням нового типу не створює: `Pool<int>` — просто інший запис `Pool<int, 2>`.

Неявне інстанціювання класу створює оголошення методів, але не їхні тіла. Тому шаблон можна вживати з типом, який підтримує лише частину операцій.

**Перевірено:** вивід `211 8 12 0000 3 3.5 3.5 2` (GCC 16, Clang 21). `e.sum()`, `as(2.9)`, присвоєння `Pool<int, 3>` → `Pool<int>` і явне інстанціювання `Pool<Plain>` — помилки в обох.

**Типова помилка:** порахувати `Pool<int>` і `Pool<int, 2>` як два типи, а `made` — як один спільний лічильник.
--- sources
[Лекція 17, «Статичні члени даних та методи»], [Лекція 17, «Явне інстанціювання»], [Лекція 17, «Параметри за замовчуванням»], [Лекція 17, «Складніші випадки виведення типів»], https://en.cppreference.com/w/cpp/language/class_template, https://en.cppreference.com/w/cpp/language/template_argument_deduction

=== q77
topic: Перевантаження та constexpr
lecture: 07, 27
level: 3
kind: Мідтерм · ранги перетворень, constexpr, consteval
root: 7
weight: 2.0
--- show
constexpr int f(int x) {
    return x + 1;
}
int f(double) {
    return 20;
}
int f(bool) {
    return 50;
}
int f(const std::string&) {
    return 60;
}
consteval int g(int x) {
    return x * 10;
}
--- code
#include <iostream>
#include <string>
constexpr int f(int x) {
    return x + 1;
}
int f(double) {
    return 20;
}
int f(bool) {
    return 50;
}
int f(const std::string&) {
    return 60;
}
consteval int g(int x) {
    return x * 10;
}
int main() {
    int n = 3;
    constexpr int a = f('a');
    std::cout << f('a') << ' ' << f(2.5f) << ' ' << f("x") << ' ' << f(std::string("x")) << ' ' << f(n) << ' ' << a << ' ' << g(4) << '\n';
}
--- expect
98 20 50 60 4 98 40
--- cases
err|f(7L);
ok|constexpr int a = f('a');
err|constexpr int b = f(2.5f);
err|constexpr int c = f("x");
err|constexpr int z = f(2147483647);
ok|int n = 3;\nint r = f(n);
err|int n = 3;\nint r = g(n);
err|int n = 3;\nconstexpr int r = f(n);
--- prompt
`'a'` має код 97.

{{CODE}}

**А.** Для кожного виклику вкажіть обране перевантаження або причину некоректності та повернуте значення.

| Виклик | Перевантаження або причина | Значення |
|---|---|---|
| `f('a')` |  |  |
| `f(2.5f)` |  |  |
| `f("x")` |  |  |
| `f(7L)` |  |  |

**Б.** Поясніть вибір для `f("x")`. Яке перевантаження треба додати, щоб літерал потрапляв туди, куди очікує автор?
**В.** Які оголошення синтаксично коректні? Для кожного некоректного назвіть причину.
1. `constexpr int a = f('a');`
2. `constexpr int b = f(2.5f);`
3. `constexpr int z = f(2147483647);`

**Г.** Дано `int n = 3;`. Чи синтаксично коректні `int r = f(n);` і `int r = g(n);`? Чим `consteval` відрізняється від `constexpr`?
**Д.** Чи зобов'язаний компілятор обчислити `int q = f(4);` під час компіляції?
--- answer
А: f(int), 98; f(double), 20; f(bool), 50; неоднозначно: long → int, double і bool — однаковий ранг. Б: const char* → bool — стандартне перетворення, а → std::string — визначене користувачем, воно завжди гірше. Додати int f(const char*). В: 1 — коректне; 2 — ні: обрано f(double), а вона не constexpr; 3 — ні: переповнення int — UB, у константному виразі заборонене. Г: f(n) — так, обчислення під час виконання; g(n) — ні: consteval-функцію можна викликати лише з константними аргументами. Д: ні, q — не constexpr; компілятор може, але не мусить.
--- explain
**Чому.** Порядок рангів: точний збіг → підвищення (`char → int`, `float → double`) → стандартне перетворення → перетворення, визначене користувачем.

`constexpr` не бере участі у виборі перевантаження. Спершу обирають функцію, і лише потім перевіряють, чи можна її викликати в константному виразі.

**Перевірено:** вивід `98 20 50 60 4 98 40` (GCC 16, Clang 21); усі вісім рядків на коректність — обома компіляторами.

**Типова помилка:** для `f("x")` обрати `f(const std::string&)`. На практиці саме так функція з параметром `bool` «краде» рядкові літерали.
--- sources
[Лекція 07, «Вибір перевантажених функцій»], [Лекція 07, «Неоднозначності»], [Лекція 27, «constexpr-функції»], [Лекція 27, «consteval (C++20)»], [Лекція 27, «constexpr та невизначена поведінка»], https://en.cppreference.com/w/cpp/language/overload_resolution, https://en.cppreference.com/w/cpp/language/consteval

=== q78
topic: Виключення і RAII
lecture: 18
level: 3
kind: Мідтерм · розкручування стека, throw; проти throw e;
root: 2
weight: 1.0
--- show
struct Guard {
    char id;
    explicit Guard(char c) : id(c) {
    }
    ~Guard() {
        print(id);
    }
};
void g() {
    Guard a('a');
    throw std::out_of_range("index");
}
void f() {
    Guard b('b');
    try {
        Guard c('c');
        g();
        Guard d('d');
    } catch (const std::runtime_error&) {
        print('R');
    } catch (const std::logic_error&) {
        print('L');
        throw;
    }
    print('F');
}
int main() {
    try {
        f();
    } catch (const std::out_of_range&) {
        print('O');
    } catch (const std::exception&) {
        print('E');
    }
    print('M');
}
--- code
#include <iostream>
#include <stdexcept>
#include <type_traits>
void print(char c) {
    std::cout << c;
}
struct Guard {
    char id;
    explicit Guard(char c) : id(c) {
    }
    ~Guard() {
        print(id);
    }
};
void g() {
    Guard a('a');
    throw std::out_of_range("index");
}
template <bool Same>
void f() {
    Guard b('b');
    try {
        Guard c('c');
        g();
        Guard d('d');
    } catch (const std::runtime_error&) {
        print('R');
    } catch (const std::logic_error& e) {
        print('L');
        if constexpr (Same) {
            throw;
        } else {
            throw e;
        }
    }
    print('F');
}
struct Holder {
    Guard part;
    Holder() : part('p') {
        throw std::runtime_error("ctor");
    }
    ~Holder() {
        print('H');
    }
};
template <bool Same>
void run() {
    try {
        f<Same>();
    } catch (const std::out_of_range&) {
        print('O');
    } catch (const std::exception&) {
        print('E');
    }
    print('M');
    print(' ');
}
int main() {
    run<true>();
    run<false>();
    try {
        Holder h;
    } catch (const std::exception&) {
        print('X');
    }
    static_assert(std::is_nothrow_destructible_v<Guard>);
}
--- expect
acLbOM acLbEM pX
--- prompt
`print(c)` виводить символ без пробілу. `std::out_of_range` — нащадок `std::logic_error`.

{{CODE}}

**А.** Запишіть точний вивід програми.
**Б.** Чому у виводі немає `d`, `F` і `R`? Відповідь дайте для кожної літери окремо.
**В.** Як зміниться вивід, якщо замість `throw;` написати `throw e;`, назвавши параметр `const std::logic_error& e`? Поясніть.
**Г.** Клас має поле `int* data;`, конструктор робить `data = new int[100];` і далі кидає виключення. Чи спрацює `delete[]` у деструкторі класу? Запропонуйте виправлення без `try`.
**Д.** Що станеться, якщо деструктор `Guard` сам кине виключення назовні? Чи потрібне для цього друге активне виключення?
--- answer
А: acLbOM. Б: d — g() кинула виключення раніше, об'єкт d не створено; F — після throw; функція f завершується через виключення; R — out_of_range не є нащадком runtime_error. В: acLbEM: throw e; створює нову копію статичного типу std::logic_error, тип out_of_range втрачено. Г: ні: об'єкт не завершив конструювання, його деструктор не викликається — витік. Зробити поле std::vector<int> або std::unique_ptr<int[]>: воно вже створене й звільниться саме. Д: std::terminate: деструктори за замовчуванням noexcept, друге виключення не потрібне.
--- explain
**Чому.** Під час розкручування стека знищуються всі **повністю створені** локальні об'єкти: `a`, потім `c`. Лише після цього виконується тіло обробника (`L`). `b` живе в тілі `f` поза `try`, тому знищується, коли виключення залишає `f`.

`throw;` продовжує кидати **той самий** об'єкт. `throw e;` кидає копію зрізаного базового типу.

**Перевірено:** вивід `acLbOM acLbEM pX` (GCC 16, Clang 21, ASan): два варіанти `f` і конструктор, що кидає (`p` — знищене поле, `H` немає). `std::is_nothrow_destructible_v<Guard>` — істина.

**Типова помилка:** написати `acbLOM` — знищити `b` до входу в обробник.
--- sources
[Лекція 18, «Використання виключень»], [Лекція 18, «Синтаксис — 3»], [Лекція 18, «Ієрархії виключень»], [Лекція 18, «noexcept — C++11»], https://en.cppreference.com/w/cpp/language/throw, https://en.cppreference.com/w/cpp/language/destructor

=== q79
topic: Препроцесор
lecture: 08
level: 3
kind: Мідтерм · розгортання, # і ##, макрос-блок
root: 26
weight: 1.0
--- show
#define MAX(a, b) ((a) > (b) ? (a) : (b))
#define LIMIT 10 + 5
#define STR(x) #x
#define XSTR(x) STR(x)
#define SWAP(a, b) { int t = a; a = b; b = t; }
int i = 5;
int j = 3;
int m = MAX(i++, j);
int n = LIMIT * 2;
--- code
#include <iostream>
#define MAX(a, b) ((a) > (b) ? (a) : (b))
#define LIMIT 10 + 5
#define STR(x) #x
#define XSTR(x) STR(x)
#define SWAP(a, b) { int t = a; a = b; b = t; }
#define SWAP2(a, b) do { int t = a; a = b; b = t; } while (0)
#define EMPTY
#if VERSION_X >= 2
#define OLD 0
#else
#define OLD 1
#endif
int main() {
    int i = 5;
    int j = 3;
    int m = MAX(i++, j);
    int n = LIMIT * 2;
    if (i > j)
        SWAP2(i, j);
    else
        i = 0;
    std::cout << m << ' ' << j << ' ' << i << ' ' << n << ' ' << STR(LIMIT) << ' ' << XSTR(LIMIT) << ' ' << OLD << '\n';
}
--- expect
6 7 3 20 LIMIT 10 + 5 1
--- cases
err|int i = 5;\nint j = 3;\nif (i > j)\n    SWAP(i, j);\nelse\n    i = 0;
ok|int i = 5;\nint j = 3;\nif (i > j)\n    SWAP2(i, j);\nelse\n    i = 0;
err|\n#if EMPTY\nint q = 1;\n#endif
ok|\n#ifdef EMPTY\nint q = 1;\n#endif
--- prompt
{{CODE}}

**А.** Запишіть, у що розгортаються `MAX(i++, j)` і `LIMIT * 2`. Чому дорівнюють `m`, `i` та `n`?
**Б.** Чи є в `MAX(i++, j)` невизначена поведінка? Порівняйте з `SQUARE(i++)`, де `SQUARE(x)` — це `((x) * (x))`.
**В.** Що виведуть `STR(LIMIT)` і `XSTR(LIMIT)`? Навіщо потрібен другий рівень?
**Г.** Фрагмент `if (i > j) SWAP(i, j); else i = 0;` не компілюється. Чому? Виправте макрос так, щоб його можна було вживати як звичайну інструкцію.
**Д.** Макрос `VERSION` ніде не визначено. Що дасть `#if VERSION >= 2` — помилку, істину чи хибу? А якщо написано `#define VERSION` без значення?
--- answer
А: ((i++) > (j) ? (i++) : (j)); 10 + 5 * 2. m = 6, i = 7, n = 20. Б: ні: у ?: умова повністю обчислена до вибраної гілки; i просто збільшується двічі. У (i++) * (i++) порядку між операндами немає — UB. В: LIMIT і 10 + 5. Оператор # не розгортає аргумент; XSTR спершу розгортає його, а потім передає в STR. Г: після } лишається крапка з комою — порожня інструкція, і else вже ні до чого не належить. Обгорнути тіло в do { … } while (0). Д: хибу: невідоме ім'я в #if замінюється на 0. З порожнім макросом — помилка: вираз стає >= 2.
--- explain
**Чому.** Препроцесор працює з лексемами до синтаксичного аналізу й не знає ні про пріоритети, ні про інструкції. `LIMIT * 2` — це буквально `10 + 5 * 2`.

Навіть без UB макрос `MAX` дає несподіваний результат: `m` дорівнює 6, а не 5, бо повертається вже друге `i++`.

**Перевірено:** вивід `6 7 3 20 LIMIT 10 + 5 1` (GCC 16, Clang 21; `i` та `j` наприкінці обміняно макросом із `do … while (0)`). `SWAP` у `if … else` і `#if` з порожнім макросом — помилки в обох.

**Типова помилка:** «подвійне обчислення — завжди UB». UB виникає лише тоді, коли дві зміни не впорядковані між собою.
--- sources
[Лекція 08, «Макроси з аргументами»], [Лекція 08, «Сюрпризи макросів – 2»], [Лекція 08, «Операції над аргументами – перетворення аргументу в»], [Лекція 08, «Умовна компіляція»], https://en.cppreference.com/w/cpp/preprocessor/replace, https://en.cppreference.com/w/cpp/preprocessor/conditional, https://en.cppreference.com/w/cpp/language/eval_order

=== q80
topic: Шаблони
lecture: 17
level: 3
kind: Іспит · згортки ліворуч і праворуч, CTAD, порожній пакет
root: 24
weight: 2.0
--- show
template <typename... Ts>
auto left(Ts... xs) {
    return (... - xs);
}
template <typename... Ts>
auto right(Ts... xs) {
    return (xs - ...);
}
template <typename T, typename... Rest>
constexpr bool all_same = (std::is_same_v<T, Rest> && ...);
template <typename T>
struct Box {
    T value;
    explicit Box(T v) : value(v) {
    }
};
--- code
#include <iostream>
#include <string>
#include <type_traits>
template <typename... Ts>
auto left(Ts... xs) {
    return (... - xs);
}
template <typename... Ts>
auto right(Ts... xs) {
    return (xs - ...);
}
template <typename... Ts>
auto total(Ts... xs) {
    return (0 + ... + xs);
}
template <typename T, typename... Rest>
constexpr bool all_same = (std::is_same_v<T, Rest> && ...);
template <typename T>
struct Box {
    T value;
    explicit Box(T v) : value(v) {
    }
};
template <typename... Ts>
void show(const Ts&... xs) {
    ((std::cout << xs << ','), ...);
}
int main() {
    std::cout << left(10, 3, 2) << ' ' << right(10, 3, 2) << ' ' << all_same<int, int, int> << all_same<int, int, long> << all_same<int> << ' ' << total() << total(1, 2) << ' ';
    show(1, 'x', "end");
    Box a("hi");
    Box b(a);
    Box c(2.5);
    Box<int> d(2.5);
    static_assert(std::is_same_v<decltype(a), Box<const char*>>);
    static_assert(std::is_same_v<decltype(b), Box<const char*>>);
    static_assert(std::is_same_v<decltype(c), Box<double>>);
    static_assert(std::is_same_v<decltype(left(1, 2.5)), double>);
    std::cout << ' ' << d.value << '\n';
}
--- expect
5 9 101 03 1,x,end, 2
--- cases
err|left();
ok|total();
err|Box<int> d{2.5};
err|Box e = 5;
ok|Box e(5);
--- prompt
{{CODE}}

**А.** Запишіть розставлення дужок і значення для `left(10, 3, 2)` та `right(10, 3, 2)`.
**Б.** Чому дорівнюють `all_same<int, int, int>`, `all_same<int, int, long>`, `all_same<int>`? Поясніть останнє.
**В.** Чи синтаксично коректний виклик `left()` без аргументів? Напишіть функцію `total`, яка для порожнього пакета повертає 0.
**Г.** Вкажіть тип змінної або причину некоректності.

| Оголошення | Тип або причина |
|---|---|
| `Box a("hi");` |  |
| `Box b(a);` |  |
| `Box<int> d{2.5};` |  |
| `Box e = 5;` |  |

**Д.** Напишіть тіло `show(const Ts&... xs)`, яке одним виразом згортання виводить кожен аргумент і кому після нього. У якому порядку будуть виведені аргументи і чи гарантовано він?
--- answer
А: left — (10 − 3) − 2 = 5; right — 10 − (3 − 2) = 9. Б: true, false, true: унарна згортка && для порожнього пакета дає true. В: ні: для порожнього пакета унарна згортка дозволена лише з операторами &&, || та комою. return (0 + ... + xs);. Г: a — Box<const char*>; b — Box<const char*> (копія, а не Box<Box<…>>); d — некоректне: звуження double → int; e — некоректне: конструктор explicit. Д: ((std::cout << xs << ','), ...); — зліва направо, порядок гарантує оператор «кома».
--- explain
**Чому.** `(... op pack)` групує зліва, `(pack op ...)` — справа. Для `+` різниці не видно, для `-` вона змінює результат.

Під час виведення аргументів шаблону класу (CTAD) рядковий літерал, переданий за значенням, стає `const char*`. Якщо аргумент — сам `Box<…>`, перевагу має копіювання.

**Перевірено:** вивід `5 9 101 03 1,x,end, 2` (GCC 16, Clang 21); типи — `static_assert`; п'ять рядків на коректність — обома компіляторами.

**Типова помилка:** обчислити обидві згортки зліва направо, «як у звичайному виразі».
--- sources
[Лекція 17, «C++17 – fold expression»], [Лекція 17, «Види згорток»], https://en.cppreference.com/w/cpp/language/fold, https://en.cppreference.com/w/cpp/language/class_template_argument_deduction

=== q81
topic: Спеціалізація та перевантаження шаблонів
lecture: 17
level: 3
kind: Іспит · спеціалізація не бере участі в перевантаженні
root: 24
weight: 1.0
--- show
namespace one {
template <typename T>
int f(T) {            // (1)
    return 1;
}
template <>
int f<int*>(int*) {   // (2)
    return 2;
}
template <typename T>
int f(T*) {           // (3)
    return 3;
}
}
--- code
#include <iostream>
namespace one {
template <typename T>
int f(T) {
    return 1;
}
template <>
int f<int*>(int*) {
    return 2;
}
template <typename T>
int f(T*) {
    return 3;
}
}
namespace two {
template <typename T>
int f(T) {
    return 1;
}
template <typename T>
int f(T*) {
    return 3;
}
template <>
int f(int*) {
    return 2;
}
}
namespace three {
template <typename T>
int f(T) {
    return 1;
}
template <typename T>
int f(T*) {
    return 3;
}
int f(int*) {
    return 4;
}
}
template <typename T>
struct Kind {
    static constexpr char id = 'g';
};
template <typename T>
struct Kind<T*> {
    static constexpr char id = 'p';
};
template <typename T>
struct Kind<const T> {
    static constexpr char id = 'c';
};
template <typename T, int N>
struct Kind<T[N]> {
    static constexpr char id = 'a';
};
int main() {
    int x = 0;
    int* p = &x;
    std::cout << one::f(p) << two::f(p) << three::f(p) << three::f<int>(p) << one::f(x) << ' ';
    std::cout << Kind<const int*>::id << Kind<int* const>::id << Kind<int[4]>::id << Kind<int&>::id << '\n';
}
--- expect
32431 pcag
--- cases
err|}\ntemplate <typename T>\nint h(T) {\n    return 1;\n}\ntemplate <typename T>\nint h<T*>(T*) {\n    return 2;\n}\nvoid other() {
err|char k = Kind<const int[4]>::id;
--- prompt
{{CODE}}

Далі скрізь `int x = 0;` і `int* p = &x;`.

**А.** Що поверне `one::f(p)`? Поясніть два кроки, за якими компілятор робить вибір.
**Б.** У просторі імен `two` ті самі три оголошення йдуть у порядку (1), (3), (2), причому остання має вигляд `template <> int f(int*)`. Що поверне `two::f(p)` і чому результат інший?
**В.** Замість спеціалізації додали звичайну функцію `int f(int*)`, що повертає 4. Що поверне `f(p)`? А `f<int>(p)`? Яке практичне правило звідси випливає?
**Г.** Чи може шаблон **функції** мати часткову спеціалізацію, як-от `template <typename T> int h<T*>(T*)`? Чим її замінюють?
**Д.** Є первинний `Kind<T>` (`'g'`) і часткові спеціалізації `Kind<T*>` (`'p'`), `Kind<const T>` (`'c'`), `Kind<T[N]>` (`'a'`). Що вибереться для `Kind<const int*>`, `Kind<int* const>`, `Kind<int[4]>`?
--- answer
А: 3. Спершу перевантаження обирає серед первинних шаблонів (1) і (3): T* вужчий, тому (3). Лише потім дивляться, чи є спеціалізації саме в обраного шаблону; (2) належить (1). Б: 2: на момент оголошення (2) уже видно (3), і спеціалізація стосується найвужчого придатного шаблону, тобто (3). В: 4: звичайна функція за однакового збігу краща за шаблон; f<int>(p) — 3, бо явні аргументи вимагають шаблон. Правило: для функцій писати перевантаження, а не спеціалізації. Г: ні, це помилка; використовують перевантаження або шаблон класу зі статичним методом. Д: 'p' (вказівник на const int), 'c' (сам вказівник константний), 'a'.
--- explain
**Чому.** Повна спеціалізація функції — не нове перевантаження, а інше тіло для вже наявного шаблону. Кандидатом вона не стає, тому її місце в коді й те, до якого шаблону вона «прикріпилася», змінюють результат.

`const int*` — це `T*` з `T = const int`; `int* const` — це `const T` з `T = int*`.

**Перевірено:** вивід `32431 pcag` (GCC 16, Clang 21). Часткова спеціалізація функції — помилка. `Kind<const int[4]>` теж помилка: підходять і `const T`, і `T[N]`, жодна не вужча.

**Типова помилка:** «(2) написана точно для `int*`, отже обере її».
--- sources
[Лекція 17, «Перевантаження шаблонів функцій»], [Лекція 17, «Спеціалізація»], [Лекція 17, «Часткова спеціалізація»], https://en.cppreference.com/w/cpp/language/template_specialization, https://en.cppreference.com/w/cpp/language/function_template

=== q82
topic: Концепції
lecture: 33
level: 3
kind: Іспит · перевірка інтерфейсу, уточнення концепцій, обмежені методи
root: 24
weight: 1.0
--- show
template <typename T>
concept Measured = requires(const T& t) {
    { t.area() } -> std::convertible_to<double>;
};
template <typename T>
concept Named = Measured<T> && requires(const T& t) {
    { t.name() } -> std::same_as<std::string>;
};
struct Square {
    double area() const;
    std::string name() const;
};
struct Circle {
    int area() const;
};
struct Draft {
    double area();
};
struct Label {
    double area() const;
    const char* name() const;
};
--- code
#include <concepts>
#include <iostream>
#include <string>
template <typename T>
concept Measured = requires(const T& t) {
    { t.area() } -> std::convertible_to<double>;
};
template <typename T>
concept Named = Measured<T> && requires(const T& t) {
    { t.name() } -> std::same_as<std::string>;
};
struct Square {
    double area() const {
        return 4;
    }
    std::string name() const {
        return "sq";
    }
};
struct Circle {
    int area() const {
        return 3;
    }
};
struct Draft {
    double area() {
        return 1;
    }
};
struct Label {
    double area() const {
        return 2;
    }
    const char* name() const {
        return "lb";
    }
};
template <typename T>
char pick(const T&) {
    return 'x';
}
template <Measured T>
char pick(const T&) {
    return 'M';
}
template <Named T>
char pick(const T&) {
    return 'N';
}
template <typename T>
struct Cell {
    T item;
    std::string title() const
        requires Named<T>
    {
        return item.name();
    }
};
template <typename T>
concept Addable = requires(T a, T b) {
    { a + b } -> std::same_as<T>;
};
int main() {
    std::cout << pick(Square{}) << pick(Circle{}) << pick(Draft{}) << pick(Label{}) << ' ';
    Cell<Square> s;
    Cell<Circle> c;
    std::cout << s.title() << c.item.area() << ' ' << Addable<int> << Addable<std::string> << Addable<char> << Addable<int*> << '\n';
}
--- expect
NMxM sq3 1100
--- cases
ok|Cell<Circle> c;
err|Cell<Circle> c;\nc.title();
--- prompt
{{CODE}}

Є три шаблони функції `pick(const T&)`: без обмежень (повертає `'x'`), з обмеженням `Measured` (`'M'`) і з обмеженням `Named` (`'N'`).

**А.** Що поверне `pick` для об'єкта кожного класу?

| Клас | Результат |
|---|---|
| `Square` |  |
| `Circle` |  |
| `Draft` |  |
| `Label` |  |

**Б.** Поясніть результат для `Draft` і для `Label`: яка саме вимога не виконана?
**В.** Чому `pick(Square{})` не є неоднозначним, хоча підходять усі три шаблони?
**Г.** У шаблоні `Cell<T>` метод оголошено як `std::string title() const requires Named<T>`. Чи синтаксично коректні `Cell<Circle> c;` і `c.title();`?
**Д.** Напишіть концепцію `Addable<T>`: два значення типу `T` можна додати, і результат має точно тип `T`. Чи задовольняє її `char`? Чому?
--- answer
А: N, M, x, M. Б: Draft::area() не const, а t — const T&, тож вираз t.area() некоректний. Label::name() повертає const char*, а same_as вимагає точно std::string. В: Named містить Measured (Measured<T> && …), тому вужча; обмежений шаблон завжди кращий за необмежений. Г: оголошення коректне, виклик — ні: обмеження методу перевіряється, коли метод вживають. Д: template <typename T> concept Addable = requires(T a, T b) { { a + b } -> std::same_as<T>; }; char — ні: char + char дає int.
--- explain
**Чому.** Невиконана вимога не є помилкою: концепція просто дає `false`, і шаблон зникає з набору кандидатів. Для `Draft` лишається тільки необмежений.

`convertible_to` допускає перетворення (`int area()` підходить), `same_as` — ні. Вибір між ними — рішення про те, наскільки суворим є інтерфейс.

**Перевірено:** вивід `NMxM sq3 1100` (GCC 16, Clang 21): `Addable` істинна для `int` і `std::string`, хибна для `char` та `int*`. `c.title()` для `Cell<Circle>` — помилка в обох.

**Типова помилка:** не помітити `const` у параметрі `requires`-виразу й записати для `Draft` результат `M`.
--- sources
[Лекція 33, «Створення концепцій»], [Лекція 33, «Способи застосувати концепції»], [Лекція 33, «Впорядкування перевантажень за допомогою концепцій»], https://en.cppreference.com/w/cpp/language/constraints, https://en.cppreference.com/w/cpp/language/requires

=== q83
topic: Успадкування й поліморфізм
lecture: 14, 15, 16
level: 3
kind: Іспит · статичний і динамічний тип, приховування, зрізка
root: 0
weight: 1.0
--- show
struct Base {
    virtual ~Base() = default;
    virtual std::string who() const {
        return "B";
    }
    std::string tag() const {
        return "b" + who();
    }
    void set(const std::string&) {
    }
};
struct Mid : Base {
    std::string who() const override {
        return "M";
    }
    std::string tag() const {
        return "m" + who();
    }
    void set(int) {
    }
};
struct Top final : Mid {
    std::string who() const override {
        return "T";
    }
};
--- code
#include <iostream>
#include <string>
#include <vector>
struct Base {
    virtual ~Base() = default;
    virtual std::string who() const {
        return "B";
    }
    std::string tag() const {
        return "b" + who();
    }
    void set(const std::string&) {
    }
};
struct Mid : Base {
    std::string who() const override {
        return "M";
    }
    std::string tag() const {
        return "m" + who();
    }
    void set(int) {
    }
};
struct Top final : Mid {
    std::string who() const override {
        return "T";
    }
};
struct Fixed : Base {
    using Base::set;
    void set(int) {
    }
};
struct Hidden : private Base {
};
int main() {
    Top t;
    Base& r = t;
    Base copy = t;
    std::vector<Base> v;
    v.push_back(t);
    std::cout << t.tag() << ' ' << r.tag() << ' ' << copy.tag() << ' ' << static_cast<Mid&>(r).tag() << ' ' << r.Base::who() << ' ' << v[0].who() << ' ';
    std::cout << (dynamic_cast<Mid*>(&r) != nullptr) << (dynamic_cast<Mid*>(&copy) != nullptr) << '\n';
}
--- expect
mT bT bB mT B B 10
--- cases
err|Top t;\nt.set("text");
ok|Top t;\nt.Base::set("text");
ok|Fixed f;\nf.set("text");
err|Hidden h;\nBase& b = h;
err|struct More : Top {};
err|Base b;\nMid m = b;
--- prompt
{{CODE}}

Дано `Top t;`, `Base& r = t;`, `Base copy = t;`.

**А.** Що поверне кожен вираз?

| Вираз | Результат |
|---|---|
| `t.tag()` |  |
| `r.tag()` |  |
| `copy.tag()` |  |
| `static_cast<Mid&>(r).tag()` |  |
| `r.Base::who()` |  |

**Б.** Поясніть різницю між `t.tag()` і `r.tag()`: що визначає статичний тип, а що — динамічний?
**В.** Чому `t.set("text");` синтаксично некоректне, хоча `Base` має `set(const std::string&)`? Запропонуйте виправлення в класі `Mid`.
**Г.** Що поверне `dynamic_cast<Mid*>(&r)` і `dynamic_cast<Mid*>(&copy)`: адресу чи `nullptr`? Чому?
**Д.** Для `struct Hidden : private Base { };` і `Hidden h;` — чи синтаксично коректне `Base& b = h;` у `main`? Яке відношення між класами виражає закрите успадкування?
--- answer
А: mT, bT, bB, mT, B. Б: tag не віртуальна, її обирає статичний тип (Mid::tag для t, Base::tag для r); who віртуальна, її обирає динамічний тип — Top в обох випадках. В: Mid::set(int) приховує всі set із Base: пошук імені зупиняється в Mid. Додати using Base::set;. Г: для r — адреса: справжній об'єкт — Top, нащадок Mid; для copy — nullptr: copy — справжній Base, решту зрізано. Д: ні: перетворення до закритої бази ззовні недоступне. «Реалізовано за допомогою», а не «є різновидом».
--- explain
**Чому.** `Base copy = t;` копіює лише частину `Base`. Новий об'єкт має власний `vptr`, що вказує на таблицю `Base`, тому й `who()` повертає `B`. Те саме робить `std::vector<Base>::push_back(t)`.

Кваліфікований виклик `r.Base::who()` вимикає віртуальну диспетчеризацію.

**Перевірено:** вивід `mT bT bB mT B B 10` (GCC 16, Clang 21); шість рядків на коректність — обома компіляторами (зокрема: від `final`-класу успадкувати не можна).

**Типова помилка:** для `r.tag()` написати `mT`, вважаючи, що перевизначено й невіртуальну функцію.
--- sources
[Лекція 14, «Зрізка»], [Лекція 14, «Закрите успадкування»], [Лекція 15, «Заміщення (override) віртуальних функцій»], [Лекція 16, «dynamic_cast – 1»], https://en.cppreference.com/w/cpp/language/virtual, https://en.cppreference.com/w/cpp/language/using_declaration

=== q84
topic: Віртуальні функції та vtable
lecture: 15
level: 3
kind: Іспит · const у сигнатурі, таблиця, замовчування, конструктор
root: 0
weight: 2.0
--- show
struct Shape {
    int id = 0;
    Shape() {
        describe();
    }
    virtual ~Shape() {
        describe();
    }
    virtual void describe() const {
        print("shape");
    }
    virtual void scale(int k = 2) {
        print("s", k);
    }
    void info() const {
        describe();
    }
};
struct Circle : Shape {
    double r = 1.5;
    void describe() const override {
        print("circle");
    }
    void scale(int k = 5) override {
        print("c", k);
    }
};
struct Ring : Circle {
    void describe() {
        print("ring");
    }
};
--- code
#include <iostream>
#include <memory>
#if defined(__GNUC__)
#pragma GCC diagnostic ignored "-Woverloaded-virtual"
#endif
template <typename... Ts>
void print(Ts... xs) {
    ((std::cout << xs), ...);
    std::cout << ' ';
}
struct Shape {
    int id = 0;
    Shape() {
        describe();
    }
    virtual ~Shape() {
        describe();
    }
    virtual void describe() const {
        print("shape");
    }
    virtual void scale(int k = 2) {
        print("s", k);
    }
    void info() const {
        describe();
    }
};
struct Circle : Shape {
    double r = 1.5;
    void describe() const override {
        print("circle");
    }
    void scale(int k = 5) override {
        print("c", k);
    }
};
struct Ring : Circle {
    void describe() {
        print("ring");
    }
};
struct Extra : Circle {
    virtual double area() const {
        return 0;
    }
};
int main() {
    {
        std::unique_ptr<Shape> p = std::make_unique<Ring>();
        print("|");
        p->describe();
        p->scale();
        p->info();
        print("|");
    }
    Ring ring;
    ring.describe();
    ring.scale();
    print(sizeof(Shape), '/', sizeof(Circle), '/', sizeof(Ring), '/', sizeof(Extra));
}
--- expect
shape | circle c2 circle | shape shape ring c5 16/24/24/24 shape
--- cases
err|struct Fixed : Circle {\n    void describe() override {\n    }\n};
ok|struct Fixed : Circle {\n    void describe() const override {\n    }\n};
err|Ring ring;\nconst Ring& cr = ring;\ncr.describe();
--- prompt
Платформа: x86-64, GCC або Clang. `print(...)` виводить усі аргументи підряд, після кожного виклику — пробіл.

{{CODE}}

**А.** Що виведе цей фрагмент? Запишіть усі повідомлення, зокрема ті, що виникають під час створення й знищення.

```cpp
Shape* p = new Ring;
p->describe();
p->scale();
p->info();
delete p;
```

**Б.** Заповніть таблицю віртуальних функцій класу `Ring`: чия реалізація стоїть у кожному рядку?

| Функція | Реалізація класу |
|---|---|
| `describe() const` |  |
| `scale(int)` |  |

**В.** Чому `p->scale()` викликає реалізацію `Circle`, але з аргументом 2?
**Г.** Автор хотів, щоб `Ring` перевизначав `describe`. Що не так у його оголошенні і яке одне слово змусило б компілятор показати помилку?
**Д.** Чому дорівнюють `sizeof(Shape)` і `sizeof(Circle)`? Чи зміниться розмір, якщо в клас-нащадок додати ще одну віртуальну функцію?
--- answer
А: shape circle c2 circle shape. Б: Circle; Circle. Функція Ring::describe() без const у цей рядок не потрапляє. В: реалізацію обирає динамічний тип (таблиця), а аргумент за замовчуванням підставляє компілятор за статичним типом Shape. Г: бракує const — це нова невіртуальна функція, що приховує базову. Слово override дало б помилку компіляції. Д: 16 і 24: vptr (8) + int (4) + вирівнювання (4), далі double (8). Ні: додається рядок у таблиці класу, а не в об'єкті.
--- explain
**Чому.** Під час роботи `Shape()` і `~Shape()` об'єкт має тип `Shape`: частини `Circle` ще або вже немає. Тому обидва рази викликано `Shape::describe`.

Віртуальну функцію перевизначає лише оголошення з **такою самою** сигнатурою, включно з `const`.

**Перевірено:** для фрагмента з пункту А — `shape circle c2 circle shape`, розміри `16/24/24/24` (GCC 16, Clang 21, ASan): останнє число — нащадок `Circle` з додатковою віртуальною функцією. `override` без `const` — помилка в обох; `cr.describe()` для `const Ring&` — теж, бо базова версія прихована.

**Типова помилка:** написати `ring` замість `circle`, не порівнявши сигнатури.
--- sources
[Лекція 15, «Як працюють віртуальні функції»], [Лекція 15, «Список аргументів віртуальних функцій має збігатися!»], [Лекція 15, «Контроль заміщення віртуальних функцій — C++11»], [Лекція 15, «Ціна віртуальних функцій»], https://en.cppreference.com/w/cpp/language/virtual, https://en.cppreference.com/w/cpp/language/default_arguments

=== q85
topic: Класи та час життя
lecture: 13, 29
level: 3
kind: Іспит · copy-and-swap, самоприсвоєння, стійкість до виключень
root: 28
weight: 2.0
--- show
class Text {
public:
    explicit Text(const char* s)
        : n_(std::strlen(s) + 1), data_(new char[n_]) {
        std::memcpy(data_, s, n_);
        print("n");
    }
    Text(const Text& o) : n_(o.n_), data_(new char[n_]) {
        std::memcpy(data_, o.data_, n_);
        print("c");
    }
    Text(Text&& o) noexcept
        : n_(std::exchange(o.n_, 0)),
          data_(std::exchange(o.data_, nullptr)) {
        print("m");
    }
    Text& operator=(Text o) noexcept {
        std::swap(n_, o.n_);
        std::swap(data_, o.data_);
        print("=");
        return *this;
    }
    ~Text() {
        print(data_ ? "d" : "e");
        delete[] data_;
    }
private:
    std::size_t n_;
    char* data_;
};
--- code
#include <cstddef>
#include <cstring>
#include <iostream>
#include <type_traits>
#include <utility>
void print(const char* s) {
    std::cout << s;
}
class Text {
public:
    explicit Text(const char* s)
        : n_(std::strlen(s) + 1), data_(new char[n_]) {
        std::memcpy(data_, s, n_);
        print("n");
    }
    Text(const Text& o) : n_(o.n_), data_(new char[n_]) {
        std::memcpy(data_, o.data_, n_);
        print("c");
    }
    Text(Text&& o) noexcept
        : n_(std::exchange(o.n_, 0)),
          data_(std::exchange(o.data_, nullptr)) {
        print("m");
    }
    Text& operator=(Text o) noexcept {
        std::swap(n_, o.n_);
        std::swap(data_, o.data_);
        print("=");
        return *this;
    }
    ~Text() {
        print(data_ ? "d" : "e");
        delete[] data_;
    }
private:
    std::size_t n_;
    char* data_;
};
struct Doc {
    Text title;
    const int id;
};
struct Two {
    Two() = default;
    Two(const Two&) = default;
    Two(Two&&) = default;
    Two& operator=(Two) {
        return *this;
    }
    Two& operator=(Two&&) {
        return *this;
    }
};
int main() {
    {
        Text a("one");
        print(" ");
        Text b = a;
        print(" ");
        b = std::move(a);
        print(" ");
        b = b;
        print(" ");
        a = Text("two");
        print(" ");
    }
    static_assert(std::is_copy_constructible_v<Doc>);
    static_assert(std::is_move_constructible_v<Doc>);
    static_assert(!std::is_copy_assignable_v<Doc>);
    static_assert(!std::is_move_assignable_v<Doc>);
}
--- expect
n c m=d c=d n=e dd
--- cases
err|Two a;\na = Two{};
ok|Two a;\nTwo b(a);
err|Doc x{Text("a"), 1};\nDoc y{Text("b"), 2};\nx = y;
--- prompt
`print(s)` виводить рядок без пробілу.

{{CODE}}

**А.** Що виведе кожен рядок? Параметр `o` знищується після виконання `operator=`.

```cpp
Text a("one");
Text b = a;
b = std::move(a);
b = b;
a = Text("two");
```

**Б.** Чому самоприсвоєння `b = b;` тут безпечне без перевірки `this != &o`? Якою ціною?
**В.** Студент написав інакше:

```cpp
Text& operator=(const Text& o) {
    delete[] data_;
    data_ = new char[o.n_];
    std::memcpy(data_, o.data_, o.n_);
    n_ = o.n_;
    return *this;
}
```

Знайдіть дві незалежні помилки й опишіть стан об'єкта, якщо `new` кине виключення.
**Г.** До класу з `operator=(Text)` додали ще `operator=(Text&&)`. Чому `a = Text("x");` перестане компілюватися?
**Д.** Дано `struct Doc { Text title; const int id; };`. Які з чотирьох операцій (копіювальний і переміщувальний конструктори, обидва присвоєння) доступні? Чому?
--- answer
А: n; c; m=d; c=d; n=e. Б: параметр o — уже окрема копія, обмін і знищення зачіпають лише її. Ціна — зайве виділення й копіювання. В: 1) самоприсвоєння: delete[] знищує дані, які потім читають; 2) порядок: якщо new кине, data_ — висячий вказівник, n_ старий, і деструктор звільнить пам'ять удруге. Спершу виділити й скопіювати, потім звільнити старе. Г: для rvalue обидві версії однаково добрі — неоднозначність. Д: обидва конструктори — так; обидва присвоєння — ні (видалені): константне поле не можна змінити.
--- explain
**Чому.** `b = std::move(a)`: параметр створено переміщенням (`m`), обмін (`=`), старі дані `b` гинуть разом із параметром (`d`). Після цього `a` порожній.

`a = Text("two")`: тимчасовий об'єкт створюється одразу як параметр (`n`, без `m` — гарантоване усунення копії). Після обміну параметр отримує порожній `data_` від `a`, тому `e`.

Виділення пам'яті відбувається **до** входу в `operator=`, тож присвоєння або завершується повністю, або не змінює об'єкт.

**Перевірено:** вивід `n c m=d c=d n=e dd` (GCC 16, Clang 21, ASan); властивості `Doc` — `static_assert`; неоднозначність із пункту Г — помилка в обох.

**Типова помилка:** у рядку `a = Text("two")` дописати зайве `m`.
--- sources
[Лекція 13, «Варіант операції присвоєння»], [Лекція 13, «swap»], [Лекція 13, «Правило трьох/правило п’яти/правило нуля»], [Лекція 29, «Реалізація переміщення»], https://en.cppreference.com/w/cpp/language/rule_of_three, https://en.cppreference.com/w/cpp/language/copy_elision

=== q86
topic: Динамічна пам'ять і розумні вказівники
lecture: 31
level: 3
kind: Іспит · псевдонім володіння, this, видалювач, цикл
root: 12
weight: 2.0
--- show
struct Engine {
    int power = 90;
    ~Engine() {
        print("~E");
    }
};
struct Car : std::enable_shared_from_this<Car> {
    Engine engine;
    ~Car() {
        print("~C");
    }
    std::shared_ptr<Car> self() {
        return shared_from_this();
    }
};
auto car = std::make_shared<Car>();
std::shared_ptr<Engine> eng(car, &car->engine);   // (I)
auto me = car->self();                            // (II)
car.reset();
me.reset();                                       // (III)
eng.reset();                                      // (IV)
--- code
#include <cstdio>
#include <iostream>
#include <memory>
void print(const char* s) {
    std::cout << s << ' ';
}
struct Engine {
    int power = 90;
    ~Engine() {
        print("~E");
    }
};
struct Car : std::enable_shared_from_this<Car> {
    Engine engine;
    ~Car() {
        print("~C");
    }
    std::shared_ptr<Car> self() {
        return shared_from_this();
    }
};
struct Person {
    std::shared_ptr<Person> partner;
    ~Person() {
        print("~P");
    }
};
struct Weakly {
    std::weak_ptr<Weakly> partner;
    ~Weakly() {
        print("~W");
    }
};
struct Closer {
    void operator()(int* p) const {
        print("close");
        delete p;
    }
};
void fn_closer(int* p) {
    delete p;
}
int main() {
    auto car = std::make_shared<Car>();
    std::shared_ptr<Engine> eng(car, &car->engine);
    std::cout << eng.use_count() << ' ';
    auto me = car->self();
    std::cout << car.use_count() << ' ';
    car.reset();
    me.reset();
    std::cout << eng.use_count() << eng->power << ' ';
    eng.reset();
    print("|");
    {
        auto a = std::make_shared<Person>();
        auto b = std::make_shared<Person>();
        a->partner = b;
        b->partner = a;
        std::cout << a.use_count() << ' ';
        a->partner.reset();
    }
    print("|");
    {
        auto a = std::make_shared<Weakly>();
        auto b = std::make_shared<Weakly>();
        a->partner = b;
        b->partner = a;
        std::cout << a.use_count() << ' ';
    }
    print("|");
    {
        std::unique_ptr<int, Closer> u(new int(1));
        std::unique_ptr<int, void (*)(int*)> f(new int(2), fn_closer);
        std::cout << sizeof(std::unique_ptr<int>) << ' ' << sizeof(u) << ' ' << sizeof(f) << ' ' << sizeof(std::shared_ptr<int>) << ' ';
    }
}
--- expect
2 3 190 ~C ~E | 2 ~P ~P | 1 ~W ~W | 8 8 16 16 close
--- prompt
Платформа: x86-64. `print(s)` виводить рядок і пробіл.

{{CODE}}

**А.** Вкажіть значення лічильника власників після (I), (II) та (III). На якому рядку знищується `Car` і що буде виведено?
**Б.** `eng` вказує на `Engine`, а не на `Car`. Чому після (III) вираз `eng->power` має визначену поведінку?
**В.** Чому в методі не можна написати `return std::shared_ptr<Car>(this);`? Що буде, якщо викликати `shared_from_this()` для об'єкта `Car`, створеного на стеку?
**Г.** Два об'єкти `Person` мають поле `std::shared_ptr<Person> partner` і вказують один на одного. Обидва зовнішні `shared_ptr` вийшли з області видимості. Скільки деструкторів виконається? Виправте клас.
**Д.** Розташуйте за зростанням `sizeof`: `std::unique_ptr<int>`; `std::unique_ptr<int, void (*)(int*)>`; `std::shared_ptr<int>`. Чому тип видалювача є частиною типу `unique_ptr`, але не `shared_ptr`?
--- answer
А: 2, 3, 1. Car знищується на рядку (IV): ~C ~E. Б: eng спільно володіє всім Car через той самий контрольний блок, хоча показує на поле; доки він живий, живий і Car. В: утвориться другий контрольний блок і подвійне звільнення. Для об'єкта на стеку shared_from_this() кине std::bad_weak_ptr. Г: жодного: кожен тримає інший, лічильники не впадуть до нуля — витік. Хоча б одне посилання зробити std::weak_ptr<Person>. Д: 8; 16 і 16 — однакові. unique_ptr зберігає видалювач у собі, тому його тип відомий під час компіляції; shared_ptr тримає його в контрольному блоці, і тип стерто.
--- explain
**Чому.** Конструктор `shared_ptr(owner, ptr)` створює «псевдонім»: володіння береться від `owner`, адреса — від `ptr`. Лічильник спільний, тому після (I) він дорівнює 2.

Спершу виконується тіло `~Car`, потім знищується поле `engine`.

Видалювач без стану (порожній клас `Closer`) місця не займає: 8 байтів. Вказівник на функцію треба зберігати: 16.

**Перевірено:** вивід `2 3 190 ~C ~E | 2 ~P ~P | 1 ~W ~W | 8 8 16 16 close` (GCC 16, Clang 21, ASan). Цикл `Person` у перевірці розірвано вручну, щоб не було витоку.

**Типова помилка:** вважати, що `Car` знищено після (III), бо «жодного `shared_ptr<Car>` уже немає».
--- sources
[Лекція 31, «std::shared_ptr»], [Лекція 31, «std::weak_ptr»], [Лекція 31, «std::unique_ptr»], https://en.cppreference.com/w/cpp/memory/shared_ptr/shared_ptr, https://en.cppreference.com/w/cpp/memory/enable_shared_from_this, https://en.cppreference.com/w/cpp/memory/unique_ptr

=== q87
topic: Словникові типи
lecture: 31
level: 3
kind: Іспит · пастки optional<bool>, variant, string_view, expected
root: 9
weight: 1.0
std: c++23
--- show
std::optional<bool> flag = false;
std::optional<int> zero = 0;
std::optional<int> none;
std::variant<int, std::string> v = "seven";
std::string_view sv = "key=value";
auto pos = sv.find('=');
auto key = sv.substr(0, pos);
sv.remove_prefix(pos + 1);
--- code
#include <any>
#include <expected>
#include <iostream>
#include <optional>
#include <span>
#include <string>
#include <string_view>
#include <tuple>
#include <variant>
#include <vector>
std::expected<int, std::string> parse(std::string_view s) {
    if (s.empty()) {
        return std::unexpected("empty");
    }
    return static_cast<int>(s.size());
}
int main() {
    std::optional<bool> flag = false;
    std::optional<int> zero = 0;
    std::optional<int> none;
    std::variant<int, std::string> v = "seven";
    std::string_view sv = "key=value";
    auto pos = sv.find('=');
    auto key = sv.substr(0, pos);
    sv.remove_prefix(pos + 1);
    std::cout << (flag ? 'T' : 'F') << (*flag ? 'T' : 'F') << ' ' << zero.value_or(7) << none.value_or(7) << ' ' << (none < zero) << (none == std::nullopt) << ' ' << v.index() << (std::get_if<int>(&v) == nullptr) << ' ' << key << ' ' << sv << ' ';
    v = 3;
    std::cout << v.index() << ' ';
    std::cout << parse("abc").value() << parse("").error() << parse("").value_or(-1) << ' ';
    int a = 1;
    int b = 2;
    std::tie(a, b) = std::make_tuple(b, a);
    std::vector<int> data{4, 5, 6, 7};
    std::span<int> mid = std::span(data).subspan(1, 2);
    mid[0] = 50;
    std::cout << a << b << ' ' << data[1] << mid.size() << sizeof(std::string_view) << '\n';
}
--- expect
TF 07 11 11 key value 0 3empty-1 21 50216
--- cases
err|std::optional<int&> r;
err|std::variant<int, std::string> v;\nauto x = std::get<double>(v);
ok|std::variant<int, std::string> v;\nauto x = std::get<int>(v);
--- prompt
{{CODE}}

**А.** Вкажіть значення кожного виразу.

| Вираз | Значення |
|---|---|
| `flag ? 1 : 2` |  |
| `zero.value_or(7)` |  |
| `none < zero` |  |
| `v.index()` |  |
| `key` |  |
| `sv` наприкінці |  |

**Б.** Чому `if (flag)` — пастка для `std::optional<bool>`? Як перевірити саме збережене значення?
**В.** Чим відрізняються `std::get<double>(v)` і `std::get<int>(v)` для наведеного `v`? Коли проявиться кожна проблема?
**Г.** Що не так у рядку `std::string_view name = std::string("user_") + "42";`? Чи побачить це компілятор?
**Д.** Функція розбору числа має повідомити, **чому** не вдалося. Оберіть між `std::optional<int>`, `std::variant<int, std::string>` і `std::expected<int, std::string>`, поясніть вибір.
--- answer
А: 1; 0; true; 1; key; value. Б: перевіряється наявність значення, а не саме значення: flag містить false, але в умові дає true. *flag після перевірки або flag == true, або flag.value_or(false). В: double немає серед альтернатив — помилка компіляції; int — є, але зараз зберігається std::string — std::bad_variant_access під час виконання. Г: тимчасовий std::string знищується наприкінці повного виразу, name — висячий, читання — UB. Помилки компіляції немає, можливе лише попередження. Д: std::expected: успіх і причина мають окремі ролі та інтерфейс (value, error). optional губить причину, а variant не каже, яка альтернатива є помилкою.
--- explain
**Чому.** Порожній `optional` вважається меншим за будь-який непорожній. `value_or(7)` повертає 7 лише за відсутності значення; нуль — повноцінне значення.

Літерал `"seven"` (`const char*`) перетворюється лише на `std::string`, тому `index()` дорівнює 1.

`remove_prefix` зсуває межі виду, самі символи не змінюються. `key` після цього лишається дійсним: обидва види дивляться на той самий літерал.

**Перевірено:** вивід `TF 07 11 11 key value 0 3empty-1 21 50216` (GCC 16, Clang 21, `-std=c++23`). `std::get<double>(v)` і `std::optional<int&>` у C++23 — помилки компіляції.

**Типова помилка:** у таблиці для `flag ? 1 : 2` написати 2.
--- sources
[Лекція 31, «std::optional – C++17»], [Лекція 31, «std::variant – використання»], [Лекція 31, «std::expected – C++23»], [Лекція 31, «Порівняння»], https://en.cppreference.com/w/cpp/utility/optional, https://en.cppreference.com/w/cpp/utility/variant/get, https://en.cppreference.com/w/cpp/string/basic_string_view, https://en.cppreference.com/w/cpp/utility/expected

=== q88
topic: Контейнери й ітератори
lecture: 21, 23
level: 3
kind: Іспит · перевиділення, видалення в циклі, map::operator[]
root: 19
weight: 2.0
--- show
struct A {
    A() = default;
    A(const A&) {
        print("c");
    }
    A(A&&) {
        print("m");
    }
};
struct B {
    B() = default;
    B(const B&) {
        print("c");
    }
    B(B&&) noexcept {
        print("m");
    }
};
std::vector<A> va(2);
va.reserve(10);
std::vector<B> vb(2);
vb.reserve(10);
--- code
#include <iostream>
#include <map>
#include <string>
#include <unordered_map>
#include <vector>
void print(const char* s) {
    std::cout << s;
}
struct A {
    A() = default;
    A(const A&) {
        print("c");
    }
    A(A&&) {
        print("m");
    }
};
struct B {
    B() = default;
    B(const B&) {
        print("c");
    }
    B(B&&) noexcept {
        print("m");
    }
};
int main() {
    std::vector<A> va(2);
    va.reserve(10);
    print(" ");
    std::vector<B> vb(2);
    vb.reserve(10);
    print(" ");
    vb.emplace_back();
    vb.push_back(B{});
    print(" ");
    std::vector<int> v{4, 6, 7, 8, 9};
    for (auto it = v.begin(); it != v.end();) {
        if (*it % 2 == 0) {
            it = v.erase(it);
        } else {
            ++it;
        }
    }
    std::cout << v.size() << v[0] << v[1] << ' ';
    std::map<std::string, int> m;
    if (m["key"] == 0) {
        print("zero");
    }
    std::cout << m.size() << m.count("other") << m.size() << ' ';
    std::unordered_map<int, int> h{{1, 10}};
    int* p = &h[1];
    for (int i = 2; i < 1000; ++i) {
        h[i] = i;
    }
    std::cout << *p << '\n';
}
--- expect
cc mm m 279 zero101 10
--- cases
err|const std::map<std::string, int> m;\nint x = m["key"];
ok|const std::map<std::string, int> m;\nbool b = m.contains("key");
--- prompt
`print(s)` виводить рядок без пробілу.

{{CODE}}

**А.** Що виведе кожен із двох викликів `reserve(10)`? Чому `vector` поводиться по-різному?
**Б.** Скільки повідомлень дадуть `vb.emplace_back();` і `vb.push_back(B{});` після `vb.reserve(10)`? Які саме?
**В.** Знайдіть дві помилки у видаленні парних чисел і виправте код.

```cpp
std::vector<int> v{4, 6, 7, 8};
for (auto it = v.begin(); it != v.end(); ++it) {
    if (*it % 2 == 0) {
        v.erase(it);
    }
}
```

**Г.** `std::map<std::string, int> m;` порожній. Чому дорівнює `m.size()` після `if (m["key"] == 0) { }`? Як перевірити наявність ключа без побічного ефекту і чи можна вжити `[]` для `const`-мапи?
**Д.** Після вставки багатьох елементів у `std::unordered_map` відбулося перехешування. Чи дійсні старий ітератор і старий вказівник на значення елемента?
--- answer
А: va — cc, vb — mm. Конструктор переміщення A не noexcept: якби він кинув посеред перенесення, відновити старий стан було б неможливо, тому vector копіює. Б: emplace_back — жодного, об'єкт створюється на місці; push_back(B{}) — одне m. В: 1) після erase(it) ітератор недійсний, далі ++it — UB; треба it = v.erase(it); 2) навіть якби він лишався дійсним, ++it пропустив би елемент, що став на місце видаленого (6). Збільшувати it лише в гілці else; або std::erase_if(v, pred). Г: 1: operator[] вставляє елемент із значенням 0. m.contains("key") або m.find("key") != m.end(); для const-мапи [] некоректне, є at(). Д: ітератор — ні, вказівник — так: вузли не переміщуються.
--- explain
**Чому.** `reserve` мусить перенести елементи в новий блок. Він обіцяє сильну гарантію: якщо щось піде не так, старий вміст лишиться. З переміщенням, яке може кинути виключення, цю обіцянку не виконати, якщо є копіювання — воно й використовується.

`noexcept` на конструкторі переміщення — не формальність: без нього кожне зростання вектора копіює всі елементи.

**Перевірено:** вивід `cc mm m 279 zero101 10` (GCC 16, Clang 21, ASan): після правильного видалення з `{4, 6, 7, 8, 9}` лишаються 7 і 9; вказівник у `unordered_map` читає 10 після 998 вставок. `const map` з `[]` — помилка в обох.

**Типова помилка:** думати, що `m["key"]` — лише читання.
--- sources
[Лекція 21, «capacity — 1»], [Лекція 21, «erase»], [Лекція 21, «Інвалідація ітераторів»], [Лекція 23, «Вставка елементів — 1»], https://en.cppreference.com/w/cpp/container/vector/reserve, https://en.cppreference.com/w/cpp/container/vector/erase, https://en.cppreference.com/w/cpp/container/unordered_map

=== q89
topic: Ranges, модулі, рефлексія
lecture: 32, 34, 36
level: 3
kind: Іспит · ліниві обчислення, видимість у модулях, опис типу
root: 0
weight: 1.0
--- show
int calls = 0;
auto squares = std::views::iota(1)
    | std::views::transform([&calls](int x) {
        ++calls;
        return x * x;
    });
auto odd = squares
    | std::views::filter([](int x) { return x % 2 == 1; })
    | std::views::take(3);
--- code
#include <algorithm>
#include <iostream>
#include <ranges>
#include <string>
#include <string_view>
#include <vector>
int main() {
    int calls = 0;
    auto squares = std::views::iota(1)
        | std::views::transform([&calls](int x) {
            ++calls;
            return x * x;
        });
    auto odd = squares
        | std::views::filter([](int x) { return x % 2 == 1; })
        | std::views::take(3);
    std::cout << calls << ' ';
    for (int x : odd) {
        std::cout << x << ' ';
    }
    std::cout << (calls > 5) << ' ';
    std::vector<int> v{1, 2, 3, 4};
    auto big = v | std::views::filter([](int x) { return x > 2; });
    v[0] = 10;
    for (int x : big) {
        std::cout << x << ' ';
    }
    for (int& x : v | std::views::take(2)) {
        x = 0;
    }
    std::cout << v[0] << v[1] << v[2] << '\n';
}
--- expect
0 1 9 25 1 10 3 4 003
--- cases
err|auto r = std::views::iota(1);\nauto n = r.size();
err|auto r = std::views::iota(1);\nstd::ranges::sort(r);
--- refl
#include <iostream>
#include <meta>
struct Point {
    int x;
    int y;
    double weight;
};
enum class Color { red, green };
int main() {
    constexpr auto ctx = std::meta::access_context::unchecked();
    constexpr auto count = std::meta::nonstatic_data_members_of(^^Point, ctx).size();
    constexpr auto second = std::meta::nonstatic_data_members_of(^^Point, ctx)[1];
    constexpr auto colors = std::meta::enumerators_of(^^Color).size();
    Point p{3, 4, 0.5};
    p.[:second:] = 40;
    std::cout << count << ' ' << std::meta::identifier_of(second) << ' ' << p.y << ' ' << colors << '\n';
}
--- reflout
3 y 40 2
--- prompt
{{CODE}}

**А.** Чому дорівнює `calls` одразу після оголошення `odd`? Які числа дасть обхід `odd`?
**Б.** `std::views::iota(1)` нескінченний. Чому обхід `odd` завершується? Що було б без `take(3)`?
**В.** Дано `std::vector<int> v{1, 2, 3, 4};` і `auto big = v | std::views::filter([](int x) { return x > 2; });`. **Після** цього виконали `v[0] = 10;`. Які числа дасть обхід `big`? Що змінилося б, якби замість цього виконали `v.push_back(5);`?
**Г.** Модуль містить `#define LIMIT 10`, `export int area(int);` і `int helper(int);`. Що з цього може використати файл, який робить `import`? Поясніть кожен випадок.
**Д.** У C++26 рефлексія дає список полів структури під час компіляції. Наведіть одне завдання, де це замінює ручний код або макроси, і поясніть, чому це не сповільнює програму.
--- answer
А: 0: створення виду нічого не обчислює. Обхід: 1, 9, 25. Б: елементи обчислюються на вимогу, take(3) зупиняє обхід після третього. Без нього цикл не завершився б (а згодом x * x переповнив би int — UB). В: 10, 3, 4: вид дивиться на той самий вектор і перевіряє умову під час обходу. push_back міг би перевиділити пам'ять: якщо вид уже обходили, filter може зберігати недійсний ітератор на перший елемент. Г: лише area. helper не експортовано — ім'я невидиме. Макрос не виходить за межі модуля: import не переносить директив препроцесора. Д: наприклад, автоматичний вивід чи серіалізація всіх полів або назва елемента enum рядком. Опис типу обробляє компілятор, у програмі лишається звичайний код.
--- explain
**Чому.** Вид зберігає посилання на джерело й функцію, а не результати. `transform` викликається щоразу, коли потрібне значення: і для перевірки у `filter`, і для самого елемента. Тому викликів більше, ніж виведених чисел.

`filter` запам'ятовує перший знайдений елемент під час першого `begin()`. Звідси правило: не змінювати структуру контейнера між обходами одного виду.

**Перевірено:** вивід `0 1 9 25 1 10 3 4 003` (GCC 16, Clang 21). Запис через `take(2)` змінює сам вектор. Рефлексію перевірено лише GCC 16 (`-std=c++26 -freflection`): `3 y 40 2` — кількість полів, ім'я другого, запис у нього, кількість елементів `enum`. У лекції 36 слайди про рефлексію поки порожні.

**Типова помилка:** відповісти, що `big` містить 3 і 4, «бо відфільтровано раніше».
--- sources
[Лекція 32, «Нескінчені діапазони»], [Лекція 32, «Інвалідація»], [Лекція 32, «Композиція»], [Лекція 34, «Що можна експортувати»], [Лекція 34, «Видимість»], https://en.cppreference.com/w/cpp/ranges, https://en.cppreference.com/w/cpp/language/modules

=== q90
topic: my_vector / my_array (лаби 5–6, 8–9)
lecture: 21, 05
level: 3
kind: Опитування · вибір варіанта
root: 28
weight: 0.5
--- show
struct Item {
    explicit Item(int);
    ~Item();
};
// (1)
T* data_ = new T[capacity];
// (2)
T* data_ = static_cast<T*>(::operator new(capacity * sizeof(T)));
// (3)
T data_[64];
--- code
#include <iostream>
#include <memory>
#include <new>
struct Item {
    static inline int alive = 0;
    int v;
    explicit Item(int x) : v(x) {
        ++alive;
    }
    ~Item() {
        --alive;
    }
};
int main() {
    Item* data = static_cast<Item*>(::operator new(8 * sizeof(Item)));
    std::cout << Item::alive;
    std::construct_at(data, 5);
    std::construct_at(data + 1, 6);
    std::cout << Item::alive << data[1].v;
    std::destroy_n(data, 2);
    std::cout << Item::alive;
    ::operator delete(data);
}
--- expect
0260
--- cases
err|int n = 8;\nItem* p = new Item[n];
ok|int n = 8;\nItem* p = static_cast<Item*>(::operator new(n * sizeof(Item)));
--- prompt
Клас `my_vector<T>` має відповідати контракту `std::vector`: `capacity()` може бути більшою за `size()`, а в зайвій пам'яті немає жодного створеного об'єкта.

{{CODE}}

**А.** Який із трьох незалежних способів зберігання дозволяє створити `my_vector<Item>` із `size() == 0` і `capacity() == 8`? Відповідь: [ ]
**Б.** Чому два інші не підходять? Назвіть окрему причину для кожного.
--- answer
А: (2). Б: (1) new T[capacity] одразу конструює всі елементи, а Item не має конструктора за замовчуванням — не компілюється; навіть якби мав, зайві об'єкти порушили б контракт. (3) місткість фіксована під час компіляції, рости нікуди, і поле T data_[64] теж вимагає T().
--- explain
**Чому.** `my_vector` розділяє дві дії: **виділити пам'ять** і **створити об'єкт**. `::operator new` робить лише перше. Об'єкти з'являються пізніше, по одному, через `std::construct_at` (або placement `new`).

Звідси й парність: `destroy_at` + `::operator delete`, а не `delete[]`.

**Перевірено:** вивід `0260` (GCC 16, Clang 21, ASan): після виділення 0 об'єктів, після двох конструювань — 2, після знищення — 0. `new Item[n]` — помилка в обох.

**Типова помилка:** пояснити лише «(1) повільніший». Для `Item` він узагалі не компілюється.
--- sources
[Лекція 05, «placement new»], [Лекція 05, «Вираз new та оператор new»], [Лекція 21, «capacity — 1»], https://en.cppreference.com/w/cpp/memory/construct_at, https://en.cppreference.com/w/cpp/container/vector

=== q91
topic: my_vector / my_array (лаби 5–6, 8–9)
lecture: 21, 18
level: 3
kind: Опитування · покрокова реалізація
root: 6
weight: 1.0
--- show
void grow() {
    std::size_t cap = capacity_ == 0 ? 1 : capacity_ * 2;
    T* fresh = allocate(cap);
    std::destroy_n(data_, size_);                       // (1)
    deallocate(data_);                                  // (2)
    std::uninitialized_copy_n(data_, size_, fresh);     // (3)
    data_ = fresh;                                      // (4)
    capacity_ = cap;                                    // (5)
}
--- code
#include <cstddef>
#include <iostream>
#include <memory>
#include <new>
#include <stdexcept>
struct Probe {
    static inline int alive = 0;
    static inline int copies = 0;
    static inline int fail_at = -1;
    int v;
    explicit Probe(int x) : v(x) {
        ++alive;
    }
    Probe(const Probe& o) : v(o.v) {
        if (++copies == fail_at) {
            throw std::runtime_error("copy");
        }
        ++alive;
    }
    ~Probe() {
        --alive;
    }
};
template <typename T>
class my_vector {
public:
    my_vector() = default;
    my_vector(const my_vector&) = delete;
    my_vector& operator=(const my_vector&) = delete;
    ~my_vector() {
        std::destroy_n(data_, size_);
        deallocate(data_);
    }
    void push(int x) {
        if (size_ == capacity_) {
            grow();
        }
        std::construct_at(data_ + size_, x);
        ++size_;
    }
    void grow() {
        std::size_t cap = capacity_ == 0 ? 1 : capacity_ * 2;
        T* fresh = allocate(cap);
        try {
            std::uninitialized_copy_n(data_, size_, fresh);
        } catch (...) {
            deallocate(fresh);
            throw;
        }
        std::destroy_n(data_, size_);
        deallocate(data_);
        data_ = fresh;
        capacity_ = cap;
    }
    std::size_t size() const {
        return size_;
    }
    std::size_t capacity() const {
        return capacity_;
    }
    const T& operator[](std::size_t i) const {
        return data_[i];
    }
private:
    static T* allocate(std::size_t n) {
        return static_cast<T*>(::operator new(n * sizeof(T)));
    }
    static void deallocate(T* p) {
        ::operator delete(p);
    }
    T* data_ = nullptr;
    std::size_t size_ = 0;
    std::size_t capacity_ = 0;
};
int main() {
    {
        my_vector<Probe> v;
        for (int i = 0; i < 4; ++i) {
            v.push(i);
        }
        std::cout << v.size() << v.capacity() << Probe::alive << ' ';
        Probe::copies = 0;
        Probe::fail_at = 3;
        try {
            v.push(9);
        } catch (const std::runtime_error&) {
            std::cout << "caught ";
        }
        std::cout << v.size() << v.capacity() << Probe::alive << v[3].v << ' ';
    }
    std::cout << Probe::alive;
}
--- expect
444 caught 4443 0
--- prompt
`grow()` збільшує місткість `my_vector<T>`. `allocate` повертає сиру пам'ять, `deallocate` її звільняє. Конструктор копіювання `T` може кинути виключення.

{{CODE}}

**А.** На якому кроці вперше відбувається звернення до вже знищених об'єктів?
**Б.** Запишіть правильний порядок кроків (1)–(5), за якого `grow()` працює для довільного `T`, якщо виключень немає.
**В.** За вашого порядку копіювання третього елемента кинуло виключення. У якому стані мають бути `data_`, `size_` і `capacity_`? Хто знищить дві вже створені копії?
**Г.** Який ресурс усе одно витече за сценарієм В? Допишіть мінімальне виправлення.
--- answer
А: на кроці (3): він читає об'єкти, знищені на (1), ще й зі звільненої на (2) пам'яті. Б: (3), (1), (2), (4), (5). В: без змін — старий блок, старі size_ і capacity_ (сильна гарантія). Дві копії знищить сама std::uninitialized_copy_n перед тим, як передати виключення далі. Г: блок fresh. Обгорнути (3) у try { … } catch (...) { deallocate(fresh); throw; } або тримати fresh у RAII-власнику.
--- explain
**Чому.** Правило зростання: спершу зробити **все, що може кинути**, збоку від старих даних, і лише потім змінювати стан класу діями, які не кидають (знищення, звільнення, присвоєння вказівника).

Стандартні `uninitialized_*` алгоритми прибирають за собою створені об'єкти, але про пам'ять нічого не знають: її виділяли ви.

**Перевірено:** `444 caught 4443 0` (GCC 16, Clang 21, ASan). Після виключення на третій копії розмір 4, місткість 4, живих об'єктів 4, останній елемент 3; наприкінці живих 0, витоку немає.

**Типова помилка:** поставити (4) перед (1): `data_` уже вказує на новий блок, і старий буде втрачено.
--- sources
[Лекція 18, «Гарантії щодо виключень»], [Лекція 21, «capacity — 1»], [Лекція 05, «placement new»], https://en.cppreference.com/w/cpp/memory/uninitialized_copy_n, https://en.cppreference.com/w/cpp/container/vector/push_back

=== q92
topic: my_vector / my_array (лаби 5–6, 8–9)
lecture: 21
level: 3
kind: Опитування · аргумент усередині контейнера
root: 19
weight: 0.5
--- show
void push_back(const T& value) {
    if (size_ == capacity_) {
        grow();                                  // (1)
    }
    std::construct_at(data_ + size_, value);     // (2)
    ++size_;                                     // (3)
}
--- code
#include <iostream>
#include <string>
#include <vector>
int main() {
    std::vector<std::string> v{"a fairly long first element"};
    v.shrink_to_fit();
    v.push_back(v[0]);
    std::cout << v.size() << (v[0] == v[1]) << ' ';
    std::vector<int> w{1, 2, 3};
    w.reserve(10);
    w.push_back(w[1]);
    std::cout << w.back();
}
--- expect
21 2
--- prompt
`grow()` переносить елементи в новий блок, а старий звільняє.

{{CODE}}

**А.** Для `my_vector<std::string> v` із `size() == capacity()` виконали `v.push_back(v[0]);`. На якому кроці виникає невизначена поведінка? Поясніть.
**Б.** Чи зобов'язаний `std::vector` правильно виконати такий виклик? Запропонуйте одне виправлення для `my_vector`.
--- answer
А: на кроці (2): value — посилання на елемент старого блоку, який grow() на кроці (1) уже звільнив. Б: так, зобов'язаний. Виправлення: скопіювати значення до зростання (T copy(value);) і конструювати з копії, або створити новий елемент у новому блоці ще до знищення старих.
--- explain
**Чому.** Посилання не продовжує життя об'єкта всередині контейнера. Після перевиділення воно висяче, хоча сама змінна `value` нікуди не зникла.

Якщо місця вистачає (`size() < capacity()`), помилка не проявиться. Тому такі дефекти живуть у коді роками: вони залежать від розміру.

**Перевірено:** `std::vector` із тим самим викликом дає `21 2` без зауважень ASan (GCC 16, Clang 21).

**Типова помилка:** назвати крок (1): саме зростання коректне, UB — читання через `value` після нього.
--- sources
[Лекція 21, «Інвалідація ітераторів»], [Лекція 21, «capacity — 1»], https://en.cppreference.com/w/cpp/container/vector/push_back

=== q93
topic: my_vector / my_array (лаби 5–6, 8–9)
lecture: 21, 11
level: 2
kind: Опитування · допишіть пропуски
root: 28
weight: 0.5
--- show
void pop_back() {
    ________;                        // (1)
    std::destroy_at(data_ + size_);
}
void clear() {
    std::destroy_n(data_, ____);     // (2)
    size_ = ____;                    // (3)
}
~my_vector() {
    clear();
    ::operator delete(____);         // (4)
}
--- code
#include <iostream>
#include <memory>
#include <string>
#include <vector>
int main() {
    std::vector<std::string> v{"one", "two", "three"};
    auto cap = v.capacity();
    v.pop_back();
    std::cout << v.size() << (v.capacity() == cap);
    v.clear();
    std::cout << v.size() << (v.capacity() == cap) << ' ';
    std::string* raw = static_cast<std::string*>(::operator new(3 * sizeof(std::string)));
    std::size_t size = 0;
    for (const char* s : {"a long enough string 1", "a long enough string 2"}) {
        std::construct_at(raw + size, s);
        ++size;
    }
    --size;
    std::destroy_at(raw + size);
    std::cout << size << ' ';
    std::destroy_n(raw, size);
    size = 0;
    std::cout << size;
    ::operator delete(raw);
}
--- expect
2101 1 0
--- prompt
Поля класу: `T* data_`, `std::size_t size_`, `std::size_t capacity_`. Пам'ять виділено через `::operator new`.

{{CODE}}

**А.** Заповніть чотири пропуски.
**Б.** Чому `clear()` не змінює `capacity_`? Чи буде витік, якщо в деструкторі прибрати виклик `clear()`, а `T` — це `std::string`?
--- answer
А: (1) --size_; (2) size_; (3) 0; (4) data_. Б: clear() лише знищує об'єкти, а блок лишається для повторного використання. Так: ::operator delete звільнить блок, але не викличе ~string, і буфери символів кожного рядка витечуть.
--- explain
**Чому.** Після `--size_` останній елемент має індекс `size_`, тому `destroy_at(data_ + size_)` стосується саме його. Знищувати треба рівно `size_` об'єктів: у решті `capacity_ - size_` комірок об'єктів немає, і виклик деструктора там — UB.

**Перевірено:** вивід `2101 1 0` (GCC 16, Clang 21, ASan без витоків): `std::vector` не змінює місткості ні після `pop_back`, ні після `clear`.

**Типова помилка:** у (2) написати `capacity_`.
--- sources
[Лекція 21, «Модифікація вектора — 1»], [Лекція 11, «Деструктори»], [Лекція 05, «Вираз new та оператор new»], https://en.cppreference.com/w/cpp/memory/destroy_n, https://en.cppreference.com/w/cpp/container/vector/clear

=== q94
topic: my_vector / my_array (лаби 5–6, 8–9)
lecture: 18, 29
level: 3
kind: Опитування · таблиця дій
root: 28
weight: 0.5
--- show
std::construct_at(fresh + i, std::move_if_noexcept(data_[i]));
--- code
#include <iostream>
#include <memory>
#include <type_traits>
#include <utility>
struct P {
    P() = default;
    P(const P&) {
        std::cout << 'c';
    }
    P(P&&) noexcept {
        std::cout << 'm';
    }
};
struct Q {
    Q() = default;
    Q(const Q&) {
        std::cout << 'c';
    }
    Q(Q&&) {
        std::cout << 'm';
    }
};
struct R {
    R() = default;
    R(const R&) = delete;
    R(R&&) {
        std::cout << 'm';
    }
};
struct S {
    S() = default;
    S(const S&) {
        std::cout << 'c';
    }
};
template <typename T>
void step() {
    T a;
    T b(std::move_if_noexcept(a));
    (void)b;
}
int main() {
    step<P>();
    step<Q>();
    step<R>();
    step<S>();
    static_assert(std::is_nothrow_move_constructible_v<std::unique_ptr<int>>);
}
--- expect
mcmc
--- prompt
Під час зростання `my_vector` переносить кожен елемент так:

{{CODE}}

**А.** Вкажіть, що буде викликано: копіювання (**C**) чи переміщення (**M**).

| Тип `T` | C чи M |
|---|---|
| `P(const P&)` і `P(P&&) noexcept` |  |
| `Q(const Q&)` і `Q(Q&&)` без `noexcept` |  |
| `R(const R&) = delete` і `R(R&&)` без `noexcept` |  |
| `S` лише з `S(const S&)` |  |

**Б.** Яку гарантію втрачає `grow()` для типу `R` і чому?
--- answer
А: M, C, M, C. Б: сильну: якщо переміщення кине посередині, частина елементів уже «спустошена» в старому блоці й відновити їх не можна. Лишається базова гарантія.
--- explain
**Чому.** `std::move_if_noexcept` повертає rvalue, якщо переміщення не кидає **або** якщо копіювання недоступне. Інакше повертає `const T&`.

Для `S` переміщення не оголошене (копіювання пригнічує неявне), тому rvalue однаково приймає конструктор копіювання.

**Перевірено:** вивід `mcmc` (GCC 16, Clang 21).

**Типова помилка:** для `R` написати «помилка компіляції». Тип, який лише переміщується, вектор переносить без гарантії.
--- sources
[Лекція 18, «Гарантії щодо виключень»], [Лекція 18, «Рекомендації по використанню noexcept»], [Лекція 29, «Неявно генеровані методи і переміщення»], https://en.cppreference.com/w/cpp/utility/move_if_noexcept

=== q95
topic: my_vector / my_array (лаби 5–6, 8–9)
lecture: 13, 29
level: 3
kind: Опитування · копіювання, переміщення, самоприсвоєння
root: 28
weight: 1.0
--- show
my_vector(my_vector&& o) noexcept
    : data_(o.data_), size_(o.size_), capacity_(o.capacity_) {
}
my_vector& operator=(my_vector&& o) noexcept {
    clear();                                    // (1)
    ::operator delete(data_);                   // (2)
    data_ = std::exchange(o.data_, nullptr);    // (3)
    size_ = std::exchange(o.size_, 0);          // (4)
    capacity_ = std::exchange(o.capacity_, 0);  // (5)
    return *this;
}
--- code
#include <iostream>
#include <string>
#include <utility>
#include <vector>
// Звільнення лише записується, щоб показати подвійне звільнення без UB.
int block[4] = {};
int released = 0;
void release(int* p) {
    if (p == block) {
        ++released;
    }
}
struct Sim {
    int* data_ = block;
    std::size_t size_ = 4;
    std::size_t capacity_ = 4;
    Sim() = default;
    Sim(const Sim&) = delete;
    Sim& operator=(Sim&& o) noexcept {
        size_ = 0;
        release(data_);
        data_ = std::exchange(o.data_, nullptr);
        size_ = std::exchange(o.size_, 0);
        capacity_ = std::exchange(o.capacity_, 0);
        return *this;
    }
    ~Sim() {
        release(data_);
    }
};
int main() {
    std::vector<std::string> a{"x", "y", "z"};
    const std::string* before = a.data();
    std::vector<std::string> b = std::move(a);
    std::cout << a.size() << b.size() << (b.data() == before) << ' ';
    std::vector<std::string> c = b;
    std::cout << (c.data() == b.data()) << (c == b) << ' ';
    {
        Sim m;
        Sim& same = m;
        m = std::move(same);
        std::cout << m.size_ << m.capacity_ << (m.data_ == block) << released << ' ';
    }
    std::cout << released;
}
--- expect
031 01 0411 2
--- prompt
Деструктор `my_vector` викликає `clear()` і звільняє `data_`. `clear()` знищує елементи й записує `size_ = 0`.

{{CODE}}

**А.** Що станеться після `my_vector<int> b = std::move(a);`, коли `a` і `b` вийдуть з області видимості? Виправте список ініціалізації.
**Б.** Непорожній `v` присвоїли самому собі: `v = std::move(v);`. Які значення матимуть `data_`, `size_` і `capacity_` після кроку (5)? Що станеться в деструкторі? Виправте оператор.
**В.** Скільки конструкторів `T` викличе правильне переміщення вектора з 1000 елементів? А копіювання?
**Г.** Чи лишиться дійсним вказівник `T* p = &a[0];` після `auto b = std::move(a);` з виправленим конструктором? А після `auto c = a;`?
--- answer
А: обидва вказують на той самий блок: елементи знищаться двічі й пам'ять звільниться двічі, UB. Треба data_(std::exchange(o.data_, nullptr)), size_(std::exchange(o.size_, 0)), capacity_(std::exchange(o.capacity_, 0)). Б: data_ — стара адреса вже звільненого блоку, size_ = 0, capacity_ — старе значення. Деструктор звільнить той самий блок удруге — UB. Додати if (this != &o) або обміняти поля з тимчасовим вектором. В: 0 — переходить лише адреса блоку; копіювання — 1000. Г: так, в обох випадках: після переміщення p вказує на елемент, яким володіє b; копіювання a не змінює.
--- explain
**Чому.** У самоприсвоєнні `data_` і `o.data_` — одне поле. На кроці (3) `std::exchange` читає стару адресу, записує в поле `nullptr` і повертає стару адресу. Потім присвоєння записує її **назад**. Те саме стається з `capacity_` на кроці (5). А `size_` обнулив ще `clear()`, тому там лишається 0.

Отже, обнулення джерела не рятує: блок звільнено на кроці (2), а поле знову показує на нього.

Переміщення коштує сталу кількість присвоєнь полів, бо елементи лишаються на місці й змінюють лише власника.

**Перевірено:** вивід `031 01 0411 2` (GCC 16, Clang 21). Передостання група: `size_` 0, `capacity_` 4, `data_` знову показує на старий блок, який уже звільнено один раз. Остання цифра — два звільнення того самого блоку. У перевірці звільнення лише рахується; зі справжнім `delete` ASan повідомляє про подвійне звільнення.

**Типова помилка:** «після `exchange` поле дорівнює `nullptr`, тож `v` просто порожній». Так було б, якби `*this` і `o` були різними об'єктами.
--- sources
[Лекція 29, «Реалізація переміщення»], [Лекція 13, «Варіант операції присвоєння»], https://en.cppreference.com/w/cpp/utility/exchange, https://en.cppreference.com/w/cpp/container/vector/operator%3D

=== q96
topic: my_vector / my_array (лаби 5–6, 8–9)
lecture: 21
level: 3
kind: Опитування · стан після операції
root: 0
weight: 0.5
--- show
my_vector<int> v;
v.reserve(8);        // (I)
v.resize(3);         // (II)
v.push_back(5);      // (III)
v.resize(2);         // (IV)
v.reserve(4);        // (V)
--- code
#include <iostream>
#include <vector>
struct NoDefault {
    explicit NoDefault(int) {
    }
};
int main() {
    std::vector<int> v;
    v.reserve(8);
    std::cout << v.size() << (v.capacity() >= 8) << ' ';
    v.resize(3);
    std::cout << v.size() << v[2] << ' ';
    v.push_back(5);
    std::cout << v.size() << v[3] << ' ';
    v.resize(2);
    std::cout << v.size() << (v.capacity() >= 8) << ' ';
    v.reserve(4);
    std::cout << v.size() << (v.capacity() >= 8) << ' ';
    std::vector<NoDefault> w;
    w.reserve(5);
    w.resize(2, NoDefault(1));
    std::cout << w.size();
}
--- expect
01 30 45 21 21 2
--- cases
err|std::vector<NoDefault> w;\nw.resize(2);
ok|std::vector<NoDefault> w;\nw.reserve(5);
--- prompt
Контракт `my_vector` такий самий, як у `std::vector`; `reserve(n)` виділяє рівно `n` місць, якщо їх бракує.

{{CODE}}

**А.** Заповніть таблицю.

| Після | `size()` | `capacity()` |
|---|---|---|
| (I) |  |  |
| (II) |  |  |
| (III) |  |  |
| (IV) |  |  |
| (V) |  |  |

**Б.** Тип `T` не має конструктора за замовчуванням. Який із методів, `reserve(5)` чи `resize(5)`, не скомпілюється? Чому?
--- answer
А: (I) 0, 8; (II) 3, 8; (III) 4, 8; (IV) 2, 8; (V) 2, 8. Б: resize(5): він має створити нові об'єкти через T(); reserve лише виділяє пам'ять і переносить наявні.
--- explain
**Чому.** `reserve` працює з **пам'яттю**, `resize` — з **кількістю об'єктів**. Жоден із них не зменшує місткості: для цього є `shrink_to_fit` (і той лише прохання).

Після (II) нові елементи дорівнюють 0: `resize` ініціалізує їх значенням.

**Перевірено:** вивід `01 30 45 21 21 2` для `std::vector` (GCC 16, Clang 21; місткість перевірено як «не менше 8», бо стандарт дозволяє більше). `resize(2)` для типу без `T()` — помилка, `resize(2, value)` — ні.

**Типова помилка:** після `reserve(8)` звернутися до `v[0]`: об'єкта там ще немає, це UB.
--- sources
[Лекція 21, «capacity — 1»], [Лекція 21, «Модифікація вектора — 1»], https://en.cppreference.com/w/cpp/container/vector/reserve, https://en.cppreference.com/w/cpp/container/vector/resize

=== q97
topic: my_vector / my_array (лаби 5–6, 8–9)
lecture: 23
level: 3
kind: Опитування · низькорівневі факти
root: 20
weight: 0.5
--- show
template <typename T, std::size_t N>
struct my_array {
    T data[N];
};
--- code
#include <array>
#include <cstddef>
#include <iostream>
#include <string>
#include <type_traits>
#include <utility>
template <typename T, std::size_t N>
struct my_array {
    T data[N];
    constexpr std::size_t size() const {
        return N;
    }
};
int main() {
    my_array<int, 6> a{{1, 2}};
    my_array<int, 6> b = a;
    b.data[0] = 9;
    static_assert(sizeof(my_array<int, 6>) == 24);
    static_assert(!std::is_same_v<my_array<int, 6>, my_array<int, 5>>);
    static_assert(my_array<int, 6>{}.size() == 6);
    my_array<std::string, 2> s{{"a fairly long string one", "a fairly long string two"}};
    const char* chars = s.data[0].data();
    auto t = std::move(s);
    std::cout << a.data[0] << a.data[1] << a.data[5] << b.data[0] << ' ' << (t.data[0].data() == chars) << (&t.data[0] == &s.data[0]);
}
--- expect
1209 10
--- cases
err|my_array<int, 3> a{};\nmy_array<int, 4> b = a;
--- prompt
Платформа: x86-64.

{{CODE}}

**А.** Вкажіть **так** чи **ні**:
1. `sizeof(my_array<int, 6>)` дорівнює 24;
2. елементи локального `my_array` лежать у купі;
3. копіювання `my_array<int, 6>` виконує лінійну кількість роботи;
4. переміщення `my_array<std::string, 100>` коштує стільки ж, скільки переміщення `my_vector<std::string>` зі 100 елементів.

**Б.** Чому `my_array` не потребує власного деструктора й конструктора копіювання, а `my_vector` потребує?
--- answer
А: 1 — так; 2 — ні; 3 — так; 4 — ні: my_array переміщує кожен із 100 рядків окремо, my_vector — лише вказівник і два числа. Б: елементи — частина самого об'єкта, компілятор сам копіює й знищує кожен (правило нуля). my_vector володіє блоком через вказівник, і неявна копія скопіювала б лише адресу.
--- explain
**Чому.** `my_array` — агрегат: розмір входить у тип, додаткових полів немає. Тому 6 × 4 = 24 байти, а `my_array<int, 5>` — інший тип.

**Перевірено:** вивід `1209 10` (GCC 16, Clang 21): зміна копії не зачіпає оригінал; символи рядка перейшли до нового власника, хоча самі об'єкти `std::string` мають інші адреси. Розмір — `static_assert`.

**Типова помилка:** у пункті 4 відповісти «так», бо «переміщення завжди O(1)».
--- sources
[Лекція 23, «array — C++11»], [Лекція 13, «Правило трьох/правило п’яти/правило нуля»], https://en.cppreference.com/w/cpp/container/array

=== q98
topic: Алгоритми STL (лаба 10)
lecture: 24, 22
level: 3
kind: Опитування · реалізація copy і transform
root: 0
weight: 1.0
--- show
template <typename In, typename Out>
Out my_copy(In first, In last, Out dest) {
    while (first != last) {
        *dest = *first;
        ++first;
        ++dest;
    }
    return ____;
}
--- code
#include <algorithm>
#include <iostream>
#include <iterator>
#include <string>
#include <vector>
template <typename In, typename Out>
Out my_copy(In first, In last, Out dest) {
    while (first != last) {
        *dest = *first;
        ++first;
        ++dest;
    }
    return dest;
}
template <typename In, typename Out, typename F>
Out my_transform(In first, In last, Out dest, F f) {
    while (first != last) {
        *dest = f(*first);
        ++first;
        ++dest;
    }
    return dest;
}
void show(const std::vector<int>& v) {
    for (int x : v) {
        std::cout << x;
    }
    std::cout << ' ';
}
int main() {
    std::vector<int> a{1, 2, 3, 4, 5};
    auto r = a;
    my_copy(r.begin(), r.begin() + 4, r.begin() + 1);
    show(r);
    auto l = a;
    my_copy(l.begin() + 1, l.end(), l.begin());
    show(l);
    auto b = a;
    std::copy_backward(b.begin(), b.begin() + 4, b.end());
    show(b);
    std::vector<int> out;
    my_copy(a.begin(), a.end(), std::back_inserter(out));
    show(out);
    my_transform(a.begin(), a.end(), a.begin(), [](int x) { return x * x % 10; });
    show(a);
    std::vector<int> two(5);
    auto end = my_copy(a.begin(), a.begin() + 2, two.begin());
    std::cout << end - two.begin();
}
--- expect
11111 23455 11234 12345 14965 2
--- cases
err|const std::vector<int> c(3);\nstd::vector<int> a(3);\nmy_copy(a.begin(), a.end(), c.begin());
ok|const std::vector<int> c(3);\nstd::vector<int> a(3);\nmy_copy(c.begin(), c.end(), a.begin());
--- prompt
Лабораторна вимагає власних `my_copy` і `my_transform`, сумісних з ітераторами STL.

{{CODE}}

**А.** Що має повертати `my_copy`? Яку задачу це дозволяє розв'язати тому, хто її викликав?
**Б.** `std::vector<int> out;` порожній. Чому `my_copy(a.begin(), a.end(), out.begin());` — UB, хоча компілюється? Як викликати правильно?
**В.** Дано `std::vector<int> v{1, 2, 3, 4, 5};`. Який вміст `v` після `my_copy(v.begin(), v.begin() + 4, v.begin() + 1);`? Чому? Який стандартний алгоритм дає очікуваний зсув?
**Г.** Чи можна викликати `my_transform(a.begin(), a.end(), a.begin(), f)`, тобто записувати результат поверх джерела? Поясніть за порядком дій у циклі.
--- answer
А: dest — ітератор за останнім записаним елементом: можна дописувати далі або дізнатися, скільки записано. Б: у порожньому векторі немає елементів, *dest пише за межі. my_copy(a.begin(), a.end(), std::back_inserter(out)); або заздалегідь out.resize(a.size()). В: 1 1 1 1 1: одиницю записано в другу комірку, звідки її прочитано на наступному кроці, і так далі. std::copy_backward (або std::move_backward / std::shift_right). Г: так: кожен елемент спершу читається, потім записується в ту саму комірку й більше не потрібен.
--- explain
**Чому.** Алгоритми працюють з ітераторами й нічого не знають про контейнер, тому не можуть його збільшити. `back_inserter` — ітератор, у якого запис означає `push_back`.

Під час копіювання з перекриттям важливий напрямок. Зсув **ліворуч** безпечний для `copy`, зсув **праворуч** — для `copy_backward`.

**Перевірено:** вивід `11111 23455 11234 12345 14965 2` (GCC 16, Clang 21, ASan): зсув праворуч через `my_copy`, зсув ліворуч, `copy_backward`, `back_inserter`, перетворення на місці, повернений ітератор.

**Типова помилка:** після `out.reserve(a.size())` писати через `out.begin()`. Пам'ять є, об'єктів немає, і `size()` лишиться 0.
--- sources
[Лекція 24, «Алгоритми, що модифікують послідовність:»], [Лекція 21, «Алгоритми із двома інтервалами»], [Лекція 22, «<iterator> — допоміжні засоби роботи з ітераторами»], https://en.cppreference.com/w/cpp/algorithm/copy, https://en.cppreference.com/w/cpp/algorithm/copy_backward, https://en.cppreference.com/w/cpp/iterator/back_inserter

=== q99
topic: Алгоритми STL (лаба 10)
lecture: 24, 21
level: 3
kind: Опитування · map-reduce, асоціативність, початкове значення
root: 18
weight: 1.0
--- show
template <typename It, typename R, typename Map, typename Red>
R map_reduce(It first, It last, R init, Map map, Red red) {
    for (; first != last; ++first) {
        init = red(init, map(*first));
    }
    return init;
}
--- code
#include <algorithm>
#include <functional>
#include <iostream>
#include <iterator>
#include <numeric>
#include <string>
#include <vector>
template <typename It, typename R, typename Map, typename Red>
R map_reduce(It first, It last, R init, Map map, Red red) {
    for (; first != last; ++first) {
        init = red(init, map(*first));
    }
    return init;
}
int main() {
    std::vector<double> v{0.5, 1.5, 2.5};
    auto same = [](double x) { return x; };
    std::cout << map_reduce(v.begin(), v.end(), 0, same, std::plus<>{}) << ' ' << map_reduce(v.begin(), v.end(), 0.0, same, std::plus<>{}) << ' ';
    std::vector<std::string> w{"map", "and", "reduce"};
    auto len = [](const std::string& s) { return s.size(); };
    std::cout << map_reduce(w.begin(), w.end(), std::size_t{0}, len, std::plus<>{}) << ' ';
    std::cout << map_reduce(w.begin(), w.end(), std::size_t{0}, len, [](std::size_t a, std::size_t b) { return std::max(a, b); }) << ' ';
    std::vector<int> n{20, 5, 3, 2};
    auto id = [](int x) { return x; };
    int whole = map_reduce(n.begin(), n.end(), 0, id, std::minus<>{});
    int left = map_reduce(n.begin(), n.begin() + 2, 0, id, std::minus<>{});
    int right = map_reduce(n.begin() + 2, n.end(), 0, id, std::minus<>{});
    std::cout << whole << ' ' << left - right << ' ';
    int ps = map_reduce(n.begin(), n.begin() + 2, 10, id, std::plus<>{}) + map_reduce(n.begin() + 2, n.end(), 10, id, std::plus<>{});
    std::cout << map_reduce(n.begin(), n.end(), 10, id, std::plus<>{}) << ' ' << ps << ' ';
    std::cout << std::transform_reduce(n.begin(), n.end(), 0, std::plus<>{}, [](int x) { return x * x; });
}
--- expect
3 4.5 12 6 -30 -20 40 50 438
--- prompt
{{CODE}}

**А.** Дано `std::vector<double> v{0.5, 1.5, 2.5};` і `map`, що повертає аргумент без змін. Чому дорівнює `map_reduce(v.begin(), v.end(), 0, map, std::plus<>{})`? Що змінити у виклику, щоб отримати 4.5?
**Б.** Для `std::vector<std::string> w{"map", "and", "reduce"};` запишіть виклик, який повертає довжину найдовшого рядка. Вкажіть `init`, `map` і `red`.
**В.** Щоб прискорити роботу, діапазон поділили навпіл, обидві частини обчислили окремо з тим самим `init`, а результати об'єднали через `red`. Чому для `std::minus<>` відповідь інша? Яку властивість повинна мати `red`?
**Г.** Для `std::plus<>` та `init = 10` поділ на дві частини теж дав неправильний результат: для `{20, 5, 3, 2}` вийшло 50 замість 40. Чому? Як виправити?
--- answer
А: 3: R = int, тому 0 + 0.5 → 0, 0 + 1.5 → 1, 1 + 2.5 → 3. Передати 0.0. Б: map_reduce(w.begin(), w.end(), std::size_t{0}, [](const std::string& s) { return s.size(); }, [](std::size_t a, std::size_t b) { return std::max(a, b); }) → 6. В: віднімання не асоціативне: (a − b) − (c − d) — не те саме, що ((a − b) − c) − d. Потрібна асоціативність (для довільного порядку частин ще й комутативність). Г: init додано двічі, по разу на кожну частину. Частини починати з нейтрального елемента (0 для +), а init додати один раз наприкінці.
--- explain
**Чому.** Тип накопичувача визначає `init`, а не елементи. Після **кожного** кроку результат перетворюється на `R`, тому дробова частина губиться щоразу, а не один раз наприкінці.

Паралельна згортка міняє розставлення дужок. Через те `std::reduce` і `std::transform_reduce` вимагають від операції асоціативності й комутативності, а `std::accumulate` — ні: він завжди йде зліва направо.

**Перевірено:** вивід `3 4.5 12 6 -30 -20 40 50 438` (GCC 16, Clang 21): зокрема −30 цілим проходом і −20 двома частинами для `std::minus`.

**Типова помилка:** у пункті А відповісти 4: «сума 4.5 обрізається до 4».
--- sources
[Лекція 24, «Алгоритми, що не модифікують послідовність:»], [Лекція 16, «Коротко про перетворення типів»] (окремого слайда про `accumulate` і `reduce` у лекціях немає), https://en.cppreference.com/w/cpp/algorithm/accumulate, https://en.cppreference.com/w/cpp/algorithm/reduce, https://en.cppreference.com/w/cpp/algorithm/transform_reduce

=== q100
topic: my_optional (лаби 3–4)
lecture: 31, 18
level: 3
kind: Опитування · присвоєння, чотири стани й виключення
root: 5
weight: 1.0
--- show
my_optional& operator=(const my_optional& o) {
    reset();                                   // (1)
    if (o.engaged_) {                          // (2)
        std::construct_at(ptr(), *o.ptr());    // (3)
        engaged_ = true;                       // (4)
    }
    return *this;
}
--- code
#include <iostream>
#include <optional>
#include <stdexcept>
#include <utility>
struct Loud {
    static inline bool fail = false;
    int v;
    explicit Loud(int x) : v(x) {
    }
    Loud(const Loud& o) : v(o.v) {
        if (fail) {
            throw std::runtime_error("copy");
        }
        std::cout << 'c';
    }
    Loud& operator=(const Loud& o) {
        v = o.v;
        std::cout << '=';
        return *this;
    }
    ~Loud() {
        std::cout << '~';
    }
};
int main() {
    {
        std::optional<Loud> full(std::in_place, 1);
        std::optional<Loud> other(std::in_place, 2);
        std::optional<Loud> empty;
        std::optional<Loud> none;
        full = other;
        std::cout << ' ';
        empty = full;
        std::cout << ' ';
        full = none;
        std::cout << ' ';
        none = none;
        std::cout << '|';
        std::optional<Loud> target;
        Loud::fail = true;
        try {
            target = other;
        } catch (const std::runtime_error&) {
            std::cout << target.has_value();
        }
        Loud::fail = false;
        auto& self = other;
        other = self;
        std::cout << other->v << '|';
    }
}
--- expect
= c ~ |0=2|~~
--- prompt
Поля: буфер (до нього звертається `ptr()`) і `bool engaged_`. `reset()` знищує значення, якщо воно є, і скидає прапорець.

{{CODE}}

**А.** `std::optional` обирає дію над `T` залежно від станів. Заповніть таблицю: конструктор копіювання, присвоєння, деструктор або «без дій».

| `dst` | `src` | Дія над `T` у `dst` |
|---|---|---|
| має значення | має значення |  |
| порожній | має значення |  |
| має значення | порожній |  |
| порожній | порожній |  |

**Б.** Що станеться з наведеною реалізацією після `a = a;`, якщо `a` має значення? Простежте за кроками (1)–(4).
**В.** `dst` і `src` мають значення, а конструктор копіювання на кроці (3) кинув виключення. У якому стані `dst`? Чим це гірше за варіант із присвоєнням `T`?
**Г.** Чому крок (4) стоїть після (3), а не перед ним?
--- answer
А: присвоєння; конструктор копіювання; деструктор; без дій. Б: (1) знищує значення і скидає прапорець — це той самий об'єкт, тож на (2) o.engaged_ уже false; a стане порожнім, дані втрачено. В: порожній: старе значення знищено на (1), нове не створено. Стан безпечний, але дані загублено; T::operator= міг би лишити старе значення. Г: якби прапорець став true до (3), після виключення обгортка вважала б, що має об'єкт, і деструктор знищив би неіснуючий T — UB.
--- explain
**Чому.** Схема «знищити й створити заново» проста, але робить зайву роботу й губить старі дані за виключення. Тому `std::optional` для двох непорожніх обгорток викликає `T::operator=`.

Для самоприсвоєння це теж розв'язує проблему: усе зводиться до присвоєння `T` самому собі.

**Перевірено:** вивід `= c ~ |0=2|~~` для `std::optional` (GCC 16, Clang 21, ASan): чотири рядки таблиці, порожній `target` після виключення, самоприсвоєння зі збереженим значенням 2.

**Типова помилка:** у першому рядку таблиці написати «деструктор, потім конструктор копіювання».
--- sources
[Лекція 31, «Зміна вмісту std::optional»], [Лекція 18, «Гарантії щодо виключень»], https://en.cppreference.com/w/cpp/utility/optional/operator%3D

=== q101
topic: my_optional (лаби 3–4)
lecture: 31, 29
level: 3
kind: Опитування · вкладені обгортки, value_or, стан після переміщення
root: 3
weight: 1.0
std: c++23
--- show
std::optional<std::string> a = "some long text value";
std::optional<std::string> b = std::move(a);          // (I)
std::optional<std::optional<int>> n1 = std::nullopt;
std::optional<std::optional<int>> n2 = std::optional<int>{};
int hits = 0;
auto costly = [&hits] {
    ++hits;
    return 7;
};
std::optional<int> x = 1;
int p = x.value_or(costly());                         // (II)
--- code
#include <iostream>
#include <optional>
#include <string>
#include <type_traits>
#include <utility>
std::optional<std::string> make() {
    return "temp";
}
int main() {
    std::optional<std::string> a = "some long text value";
    std::optional<std::string> b = std::move(a);
    std::cout << a.has_value() << b->size() << ' ';
    std::optional<std::optional<int>> n1 = std::nullopt;
    std::optional<std::optional<int>> n2 = std::optional<int>{};
    std::cout << n1.has_value() << n2.has_value() << n2->has_value() << ' ';
    int hits = 0;
    auto costly = [&hits] {
        ++hits;
        return 7;
    };
    std::optional<int> x = 1;
    int p = x.value_or(costly());
    std::cout << p << hits << ' ';
    int q = x ? *x : costly();
    auto r = x.or_else([&] { return std::optional<int>(costly()); });
    std::cout << q << *r << hits << ' ';
    const std::optional<std::string> c = "k";
    static_assert(std::is_same_v<decltype(*c), const std::string&>);
    static_assert(std::is_same_v<decltype(*b), std::string&>);
    static_assert(std::is_same_v<decltype(*std::move(b)), std::string&&>);
    auto t = x.transform([](int v) { return v + 0.5; });
    static_assert(std::is_same_v<decltype(t), std::optional<double>>);
    std::cout << *t;
}
--- expect
120 010 11 111 1.5
--- prompt
Вважайте, що контракт `my_optional` збігається з `std::optional`.

{{CODE}}

**А.** Чому дорівнює `a.has_value()` після (I)? Що саме перемістилося? Як зробити `a` справді порожнім?
**Б.** Заповніть таблицю.

| Вираз | Значення |
|---|---|
| `n1.has_value()` |  |
| `n2.has_value()` |  |
| `n2->has_value()` |  |

**В.** Чому дорівнюють `p` і `hits` після (II)? Запишіть вираз, у якому `costly` не викликається, коли `x` має значення.
**Г.** Вкажіть тип виразу: `*c` для `const std::optional<std::string> c`; `*b` для неконстантного `b`; `*std::move(b)`.
--- answer
А: true: переміщено збережений std::string, а прапорець a не змінюється; усередині лишається рядок у невизначеному, але придатному стані. a.reset() або a = std::nullopt. Б: false, true, false: n2 містить значення, і цим значенням є порожній optional. В: p = 1, hits = 1: аргумент value_or обчислюється завжди. x ? *x : costly() або x.or_else(...) (C++23). Г: const std::string&; std::string&; std::string&&.
--- explain
**Чому.** `value_or` — звичайна функція, тому її аргумент обчислюється до виклику. `?:` обчислює рівно одну гілку, `or_else` приймає функцію й викликає її лише для порожньої обгортки.

Переміщення обгортки переміщує **вміст**. Обидві обгортки лишаються непорожніми, хоча другий рядок спустошено.

**Перевірено:** вивід `120 010 11 111 1.5` (GCC 16, Clang 21, `-std=c++23`): після `?:` та `or_else` лічильник викликів не змінився. Типи — `static_assert`.

**Типова помилка:** «після `std::move(a)` обгортка `a` порожня».
--- sources
[Лекція 31, «Доступ до збереженого значення – 2»], [Лекція 31, «Конструювання»], [Лекція 31, «C++23»], https://en.cppreference.com/w/cpp/utility/optional/value_or, https://en.cppreference.com/w/cpp/utility/optional/or_else

=== q102
topic: Вказівники й масиви
lecture: 04
level: 3
kind: Мідтерм · двовимірний масив, типи виразів, вихід за межі
root: 0
weight: 1.0
--- show
int m[3][4] = {
    {1, 2, 3, 4},
    {5, 6, 7, 8},
    {9, 10, 11, 12}
};
int* p = m[1];
int (*row)[4] = m;
--- code
#include <cstddef>
#include <iostream>
#include <type_traits>
int total(int (*rows)[4], int n) {
    int s = 0;
    for (int i = 0; i < n; ++i) {
        for (int x : rows[i]) {
            s += x;
        }
    }
    return s;
}
int main() {
    int m[3][4] = {
        {1, 2, 3, 4},
        {5, 6, 7, 8},
        {9, 10, 11, 12}
    };
    int* p = m[1];
    int (*row)[4] = m;
    static_assert(std::is_same_v<decltype(m[1]), int (&)[4]>);
    static_assert(std::is_same_v<decltype(&m[1][2]), int*>);
    static_assert(std::is_same_v<decltype(m + 1), int (*)[4]>);
    static_assert(std::is_same_v<decltype(&m), int (*)[3][4]>);
    std::cout << p[2] << ' ' << *(*(m + 2) + 1) << ' ' << (*(row + 1))[3] << ' ' << p[-1 + 1] << ' ' << sizeof(m) << ' ' << sizeof(m[0]) << ' ' << sizeof(m + 1) << ' ' << &m[2][1] - &m[2][0] << ' ';
    std::cout << reinterpret_cast<char*>(row + 1) - reinterpret_cast<char*>(row) << ' ' << reinterpret_cast<char*>(p + 1) - reinterpret_cast<char*>(p) << ' ' << total(m, 3);
}
--- expect
7 10 8 5 48 16 8 1 16 4 78
--- cases
err|int m[3][4];\nint** q = m;
ok|int m[3][4];\nint (*q)[4] = m;
err|int m[3][4];\nint* q = m;
ok|int m[3][4];\nint* q = m[0];
err|int a[3];\nint b[3] = a;
--- prompt
Платформа: x86-64, `int` — 4 байти, вказівник — 8.

{{CODE}}

**А.** Вкажіть значення кожного виразу.

| Вираз | Значення |
|---|---|
| `p[2]` |  |
| `*(*(m + 2) + 1)` |  |
| `(*(row + 1))[3]` |  |
| `sizeof(m)` |  |
| `sizeof(m[0])` |  |
| `sizeof(m + 1)` |  |

**Б.** На скільки байтів збільшують адресу `p + 1` і `row + 1`? Чому по-різному?
**В.** Чому `int** q = m;` синтаксично некоректне? Запишіть правильний тип параметра функції, що приймає `m`.
**Г.** Елементи лежать у пам'яті підряд. Чи можна прочитати `m[2][0]` як `p[4]`, де `p = m[1]`? Що про це каже стандарт?
--- answer
А: 7; 10; 8; 48; 16; 8. Б: p + 1 — на 4 (один int), row + 1 — на 16 (цілий рядок із чотирьох int): крок дорівнює розміру типу, на який вказує вказівник. В: m перетворюється на вказівник на перший рядок, int (*)[4], а не на вказівник на вказівник: жодних збережених вказівників у масиві немає. int (*rows)[4] або int rows[][4]. Г: ні, це UB: p вказує на елемент масиву m[1] з чотирьох int; p + 4 можна утворити (позиція за кінцем), але не можна розіменувати, хоча за адресою справді лежить m[2][0].
--- explain
**Чому.** Двовимірний масив — масив масивів. На вказівник перетворюється лише **зовнішній** вимір. Компілятор мусить знати довжину рядка, щоб обчислити адресу `m[i][j]`.

У `sizeof(m)` масив на вказівник не перетворюється, а в `m + 1` — перетворюється, звідси 48 і 8.

**Перевірено:** вивід `7 10 8 5 48 16 8 1 16 4 78` (GCC 16, Clang 21, UBSan); типи `m[1]`, `m + 1`, `&m` — `static_assert`; `int** q = m;` — помилка в обох.

**Типова помилка:** для `sizeof(m + 1)` написати 32 — «масив без першого рядка».
--- sources
[Лекція 04, «Багатовимірні масиви»], [Лекція 04, «Масиви і вказівники»], [Лекція 04, «Арифметика вказівників»], https://en.cppreference.com/w/cpp/language/array, https://en.cppreference.com/w/cpp/language/operator_arithmetic

=== q103
topic: Вказівники й масиви
lecture: 04, 05, 07
level: 3
kind: Мідтерм · const, C-рядки, вказівники на функції
root: 0
weight: 1.0
--- show
char text[] = "data";
const char* a = text;
char* const b = text;
const char* words[] = {"map", "set", "list"};
const char** w = words;
int twice(int x) {
    return x * 2;
}
int apply(int (*f)(int), int x) {
    return f(f(x));
}
--- code
#include <cstddef>
#include <cstring>
#include <iostream>
int twice(int x) {
    return x * 2;
}
int apply(int (*f)(int), int x) {
    return f(f(x));
}
std::size_t length(const char* s) {
    const char* p = s;
    while (*p) {
        ++p;
    }
    return static_cast<std::size_t>(p - s);
}
int main() {
    char text[] = "data";
    const char* a = text;
    char* const b = text;
    const char* words[] = {"map", "set", "list"};
    const char** w = words;
    b[0] = 'D';
    ++a;
    std::cout << text << ' ' << a << ' ' << sizeof(text) << std::strlen(text) << ' ';
    std::cout << *(w + 1) << ' ' << *(*(w + 2) + 1) << ' ' << w[0] + 1 << ' ' << sizeof(words) / sizeof(words[0]) << ' ';
    std::cout << apply(twice, 3) << ' ' << length("pointer") << length("") << ' ';
    char gap[] = {'o', 'k', '\0', 'n', 'o', '\0'};
    std::cout << gap << std::strlen(gap) << sizeof(gap);
}
--- expect
Data ata 54 set i ap 3 12 70 ok26
--- cases
err|char text[] = "data";\nconst char* a = text;\n*a = 'D';
ok|char text[] = "data";\nconst char* a = text;\n++a;
ok|char text[] = "data";\nchar* const b = text;\n*b = 'D';
err|char text[] = "data";\nchar* const b = text;\n++b;
err|char* s = "data";
err|char text[4] = "data";
--- prompt
{{CODE}}

**А.** Які інструкції синтаксично коректні? Поясніть одним правилом читання оголошень.
1. `*a = 'D';`
2. `++a;`
3. `*b = 'D';`
4. `++b;`

**Б.** Чому дорівнюють `sizeof(text)` і `std::strlen(text)`? Чи синтаксично коректне `char t[4] = "data";`?
**В.** Вкажіть результат кожного виразу (для рядків — що буде виведено): `*(w + 1)`; `*(*(w + 2) + 1)`; `w[0] + 1`; `apply(twice, 3)`.
**Г.** Студент порівнює рядки так: `if (a == "data")`. Що порівнюється насправді? Як правильно?
**Д.** Функція містить `char buf[8]; std::strcpy(buf, "long text here"); return buf;`. Назвіть дві незалежні помилки.
--- answer
А: коректні 2 і 3. const ліворуч від * захищає символи (a), const праворуч — сам вказівник (b). Б: 5 (разом із '\0') і 4. Ні: для завершального нуля бракує місця. В: set; i; ap; 12. Г: адреси, а не символи: std::strcmp(a, "data") == 0 або std::string_view(a) == "data". Д: 1) рядок довший за буфер — запис за межі, UB; 2) повертається адреса локального масиву, який зникає після виходу, — висячий вказівник.
--- explain
**Чому.** Оголошення читають справа наліво: `char* const b` — «b — константний вказівник на char»; `const char* a` — «a — вказівник на char, який через нього змінювати не можна».

Сам масив `text` змінюваний, тому через `b` запис дозволено, і `a` побачить нове значення.

Виведення `const char*` друкує символи **від цієї адреси** до `'\0'`. Тому `w[0] + 1` дає `ap`.

**Перевірено:** вивід `Data ata 54 set i ap 3 12 70 ok26` (GCC 16, Clang 21, ASan); шість рядків на коректність — обома компіляторами з `-pedantic-errors`.

**Типова помилка:** написати, що `sizeof` для `gap = {'o','k','\0','n','o','\0'}` дорівнює 3. Розмір масиву 6, а `strlen` — 2.
--- sources
[Лекція 04, «Спеціалізовані масиви — C-стрічки»], [Лекція 04, «Арифметика вказівників»], [Лекція 07, «Вказівники на функції»], https://en.cppreference.com/w/cpp/language/pointer, https://en.cppreference.com/w/cpp/string/byte/strcmp

=== q104
topic: Лаба 2: раціональні числа
lecture: 13
level: 2
kind: Опитування · які оголошення дозволені
root: 29
weight: 0.5
--- show
class frac_t {
public:
    frac_t(int num, int den = 1);
    frac_t operator-(const frac_t& rhs) const;                        // (1)
    frac_t operator/(const frac_t& lhs, const frac_t& rhs) const;     // (2)
};
bool operator<(int lhs, int rhs);                                     // (3)
frac_t operator*(int lhs, const frac_t& rhs);                         // (4)
frac_t& operator=(frac_t& lhs, int rhs);                              // (5)
--- code
class frac_t {
public:
    frac_t(int num, int den = 1) : num_(num), den_(den) {
    }
    frac_t operator-(const frac_t& rhs) const {
        return frac_t(num_ * rhs.den_ - rhs.num_ * den_, den_ * rhs.den_);
    }
    int num_;
    int den_;
};
int main() {
    frac_t a(3, 4);
    frac_t b(1, 4);
    return (a - b).num_ == 8 ? 0 : 1;
}
--- cases
ok|struct X { X operator-(const X& rhs) const; };
err|struct X { X operator/(const X& lhs, const X& rhs) const; };
err|bool operator<(int lhs, int rhs);
ok|frac_t operator*(int lhs, const frac_t& rhs);
err|frac_t& operator=(frac_t& lhs, int rhs);
--- prompt
Розгляньте п'ять оголошень незалежно.

{{CODE}}

**А.** Які з оголошень (1)–(5) синтаксично коректні?
**Б.** Для кожного некоректного коротко вкажіть, яке правило перевантаження порушено.
--- answer
А: (1) і (4). Б: (2) — бінарний оператор-метод має рівно один явний параметр, лівим операндом є *this; (3) — хоча б один операнд має бути класом або переліком, змінювати зміст операцій над int не можна; (5) — operator= можна оголосити лише нестатичним методом класу.
--- explain
**Чому.** Вираз `a / b` для методу означає `a.operator/(b)`: лівий операнд уже передано через `this`. Тому другий явний параметр зайвий, а в (2) операндів вийшло б три.

Вільна функція отримує обидва операнди параметрами, тож (4) коректне. Клас у ній — лише правий операнд, і цього досить.

**Перевірено:** кожне оголошення окремо скомпільовано GCC 16 і Clang 21 з `-pedantic-errors`: приймаються лише (1) і (4).

**Типова помилка:** вважати (2) правильним, бо «ділення має два операнди».
--- sources
[Лекція 13, «Вимоги до перевантажених операторів»], [Лекція 13, «Перевантаження бінарних операторів»], https://en.cppreference.com/w/cpp/language/operators

=== q105
topic: Лаба 2: раціональні числа
lecture: 13, 11
level: 2
kind: Опитування · допишіть пропуски + ланцюжок присвоєнь
root: 30
weight: 0.5
--- show
____ operator-=(const frac_t& rhs) {
    num_ = num_ * rhs.den_ - rhs.num_ * den_;
    den_ = den_ * rhs.den_;
    normalize();
    return ____;
}
--- code
#include <iostream>
#include <numeric>
struct frac_t {
    int num_;
    int den_;
    frac_t(int n, int d) : num_(n), den_(d) {
        normalize();
    }
    void normalize() {
        int g = std::gcd(num_, den_);
        num_ /= g;
        den_ /= g;
    }
    frac_t& operator-=(const frac_t& rhs) {
        num_ = num_ * rhs.den_ - rhs.num_ * den_;
        den_ = den_ * rhs.den_;
        normalize();
        return *this;
    }
    frac_t minus_by_value(const frac_t& rhs) {
        *this -= rhs;
        return *this;
    }
};
void print(const frac_t& r) {
    std::cout << r.num_ << '/' << r.den_ << ' ';
}
int main() {
    {
        frac_t a(1, 1);
        frac_t b(1, 2);
        frac_t c(1, 4);
        a -= b -= c;
        print(a);
        print(b);
        print(c);
    }
    {
        frac_t a(1, 1);
        frac_t b(1, 2);
        frac_t c(1, 4);
        (a -= b) -= c;
        print(a);
    }
    {
        frac_t a(1, 1);
        frac_t b(1, 2);
        frac_t c(1, 4);
        a.minus_by_value(b).minus_by_value(c);
        print(a);
    }
}
--- expect
3/4 1/4 1/4 1/4 1/2
--- prompt
`normalize()` скорочує дріб.

{{CODE}}

**А.** Заповніть два пропуски так, щоб оператор поводився, як `-=` для `int`.
**Б.** Нехай `a` = 1/1, `b` = 1/2, `c` = 1/4. Вкажіть значення `a`, `b` і `c` після `a -= b -= c;`. Окремо, з тими самими початковими значеннями: чому дорівнюватиме `a` після `(a -= b) -= c;`, якщо тип результату замінити на `frac_t` (повернення за значенням)?
--- answer
А: frac_t& і *this. Б: a = 3/4, b = 1/4, c = 1/4. З поверненням за значенням a = 1/2: друге віднімання змінить тимчасову копію. З посиланням було б 1/4.
--- explain
**Чому.** Присвоєння виконуються справа наліво. Спершу `b -= c` змінює `b` на 1/4 і повертає посилання на `b`. Потім `a -= b` бере вже **нове** значення `b`: 1 − 1/4 = 3/4.

Дужки змінюють порядок: `(a -= b)` повертає посилання на `a`, і `-= c` діє на той самий об'єкт. Якщо повернути копію, друге віднімання змінить її, а `a` лишиться 1/2.

**Перевірено:** вивід `3/4 1/4 1/4 1/4 1/2` (GCC 16, Clang 21, ASan/UBSan): `a`, `b`, `c` після ланцюжка, потім `a` для посилання і для копії.

**Типова помилка:** порахувати `a` зі старим `b` і отримати 1/2.
--- sources
[Лекція 13, «Перевантаження бінарних операторів»], [Лекція 11, «Повернення посилання на себе»], https://en.cppreference.com/w/cpp/language/operator_assignment

=== q106
topic: Лаба 2: раціональні числа
lecture: 13, 04
level: 2
kind: Опитування · оператор через складене присвоєння, висяче посилання
root: 31
weight: 0.5
--- show
frac_t operator*(frac_t lhs, const frac_t& rhs) {
    ________________;
    ________________;
}
--- code
#include <iostream>
struct frac_t {
    int num_;
    int den_;
    frac_t& operator*=(const frac_t& rhs) {
        num_ *= rhs.num_;
        den_ *= rhs.den_;
        return *this;
    }
};
frac_t operator*(frac_t lhs, const frac_t& rhs) {
    lhs *= rhs;
    return lhs;
}
int main() {
    frac_t a{2, 3};
    frac_t b{5, 7};
    frac_t c = a * b * a;
    std::cout << c.num_ << '/' << c.den_ << ' ' << a.num_ << '/' << a.den_;
}
--- expect
20/63 2/3
--- prompt
Метод `frac_t& operator*=(const frac_t&)` уже реалізовано.

{{CODE}}

**А.** Допишіть тіло через `*=`. Чи зміниться `a` після `auto c = a * b;`?
**Б.** Студент замінив тип результату на `frac_t&`, а тіло лишив. Чому це помилка, хоча повертається об'єкт, який щойно обчислили? Чи виправить її параметр `frac_t& lhs` замість `frac_t lhs`?
--- answer
А: lhs *= rhs; return lhs; — a не зміниться, бо lhs — копія. Б: lhs — параметр за значенням, він знищується після виклику, тож посилання стає висячим, а звернення через нього — UB. Параметр frac_t& прибере висяче посилання, але a * b почне змінювати a і не прийматиме тимчасових, отже, a * b * a з поверненням за значенням не скомпілюється. Правильно — повертати за значенням.
--- explain
**Чому.** Вираз `a * b` для чисел дає **нове** значення й не чіпає операндів. Копія `lhs` саме для цього: її можна змінити і повернути. Повернення параметра за значенням — це переміщення, а не копіювання.

Час життя параметра закінчується разом із викликом, тому жодне посилання на нього назовні віддавати не можна.

**Перевірено:** вивід `20/63 2/3` (GCC 16, Clang 21, ASan/UBSan): ланцюжок працює, `a` не змінено.

**Типова помилка:** «посилання швидше, бо не копіює». Копія вже зроблена в параметрі, а посилання на неї нікому не потрібне після завершення виклику.
--- sources
[Лекція 13, «Реалізація та використання додавання»], [Лекція 04, «Dangling reference та продовження часу життя»], https://en.cppreference.com/w/cpp/language/operators, https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines (F.43)

=== q107
topic: Лаба 2: раціональні числа
lecture: 13
level: 2
kind: Опитування · таблиця, неявні перетворення і симетрія
root: 32
weight: 0.5
--- show
struct M {  // метод
    M(int n, int d = 1);
    M operator-(const M& rhs) const;
};
struct F {  // вільна функція
    F(int n, int d = 1);
};
F operator-(const F& lhs, const F& rhs);
struct E {  // вільна функція, explicit
    explicit E(int n, int d = 1);
};
E operator-(const E& lhs, const E& rhs);
--- code
struct M {
    M(int n, int d = 1) : num(n), den(d) {
    }
    M operator-(const M& rhs) const {
        return M(num * rhs.den - rhs.num * den, den * rhs.den);
    }
    int num;
    int den;
};
struct F {
    F(int n, int d = 1) : num(n), den(d) {
    }
    int num;
    int den;
};
F operator-(const F& lhs, const F& rhs) {
    return F(lhs.num * rhs.den - rhs.num * lhs.den, lhs.den * rhs.den);
}
struct E {
    explicit E(int n, int d = 1) : num(n), den(d) {
    }
    int num;
    int den;
};
E operator-(const E& lhs, const E& rhs) {
    return E(lhs.num * rhs.den - rhs.num * lhs.den, lhs.den * rhs.den);
}
int main() {
    F r(1, 2);
    return (3 - r).num == 5 && (r - 3).num == -5 ? 0 : 1;
}
--- cases
ok|M r(1, 2);\n(void)(r - 3);
err|M r(1, 2);\n(void)(3 - r);
ok|F r(1, 2);\n(void)(r - 3);
ok|F r(1, 2);\n(void)(3 - r);
err|E r(1, 2);\n(void)(r - 3);
err|E r(1, 2);\n(void)(3 - r);
--- prompt
Три незалежні класи дробів відрізняються лише способом оголошення оператора й конструктора. `r` — об'єкт відповідного класу.

{{CODE}}

**А.** Чи синтаксично коректні вирази? Впишіть **так** або **ні**.

| Клас | `r - 3` | `3 - r` |
|---|---|---|
| `M` |  |  |
| `F` |  |  |
| `E` |  |  |

**Б.** Чому для `M` два вирази поводяться по-різному? Що треба написати замість `3`, щоб `3 - r` працював для `E`?
--- answer
А: M — так, ні; F — так, так; E — ні, ні. Б: для методу лівий операнд мусить уже бути об'єктом M: неявне перетворення до *this не застосовується, а правий операнд — звичайний параметр, і 3 перетворюється конструктором M(int). Для E — явно: E(3) - r або E{3} - r.
--- explain
**Чому.** `r - 3` для методу — це `r.operator-(3)`, і `3` перетворюється на `const M&` через неявний конструктор. `3 - r` мало б бути `3.operator-(r)`, але в `int` методів немає.

У вільної функції обидва операнди — рівноправні параметри, тому перетворення діє з обох боків. `explicit` вимикає неявне перетворення для обох.

**Перевірено:** усі шість виразів окремо скомпільовано GCC 16 і Clang 21.

**Типова помилка:** для `M` написати «так, так», бо «компілятор переставить операнди». Для `-` він цього не робить. Перестановка є лише для `==` і `<=>` з C++20.
--- sources
[Лекція 13, «Перевантаження бінарних операторів»], [Лекція 13, «explicit-конструктори»], https://en.cppreference.com/w/cpp/language/operators, https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines (C.161)

=== q108
topic: Лаба 2: раціональні числа
lecture: 13, 19
level: 2
kind: Опитування · типи результатів потокових операторів
root: 33
weight: 0.5
--- show
____ operator<<(____ os, ____ r) {
    return os << r.num << '/' << r.den;
}
____ operator>>(____ is, ____ r) {
    char slash = 0;
    int n = 0;
    int d = 0;
    if (is >> n >> slash >> d && slash == '/' && d != 0) {
        r = frac_t{n, d};
    } else {
        is.setstate(std::ios::failbit);
    }
    return is;
}
--- code
#include <iostream>
#include <sstream>
struct frac_t {
    int num;
    int den;
};
std::ostream& operator<<(std::ostream& os, const frac_t& r) {
    return os << r.num << '/' << r.den;
}
std::istream& operator>>(std::istream& is, frac_t& r) {
    char slash = 0;
    int n = 0;
    int d = 0;
    if (is >> n >> slash >> d && slash == '/' && d != 0) {
        r = frac_t{n, d};
    } else {
        is.setstate(std::ios::failbit);
    }
    return is;
}
int main() {
    std::istringstream in("3/4 5:6");
    frac_t a{0, 1};
    frac_t b{9, 10};
    bool first = static_cast<bool>(in >> a);
    bool second = static_cast<bool>(in >> b);
    std::cout << first << second << ' ' << a << ' ' << b;
}
--- expect
10 3/4 9/10
--- cases
err|std::ostream os(nullptr);\nconst std::ostream& c = os;\nc << 1;
--- prompt
`frac_t` — структура з полями `int num` і `int den`.

{{CODE}}

**А.** Заповніть шість пропусків.
**Б.** Чому `operator<<` для `std::cout << r` не можна зробити методом `frac_t`? Що перестане компілюватися, якщо він повертатиме `void`?
--- answer
А: std::ostream&, std::ostream&, const frac_t&; std::istream&, std::istream&, frac_t&. Б: лівий операнд — потік, тож метод мав би належати std::ostream, а метод frac_t дав би запис r << std::cout. З void перестане працювати ланцюжок: у std::cout << a << b друге << отримало б void ліворуч.
--- explain
**Чому.** Потік не копіюється, тому його передають і повертають за посиланням. Він змінюється під час виводу (позиція, прапорці), отже, посилання неконстантне. `<<` дріб лише читає, а `>>` — змінює, тому `const` є тільки в першому.

Значення `r` записують лише після успішного розбору: інакше некоректний ввід зіпсував би старий дріб.

**Перевірено:** вивід `10 3/4 9/10` (GCC 16, Clang 21, ASan/UBSan): перше читання успішне, друге (`5:6`) — ні, і `b` зберіг старе значення.

**Типова помилка:** написати `const frac_t&` у `operator>>`.
--- sources
[Лекція 13, «Оператори вводу-виводу — 1»], [Лекція 13, «Оператори вводу-виводу — 2»], [Лекція 19, «Стан потоку»], https://en.cppreference.com/w/cpp/language/operators

=== q109
topic: Лаба 2: раціональні числа
lecture: 13
level: 2
kind: Опитування · унарний мінус і пріоритет операторів
root: 34
weight: 0.5
--- show
frac_t operator-();                   // (1)
frac_t operator-(frac_t r) const;     // (2)
frac_t operator-() const;             // (3)
frac_t& operator-() const;            // (4)
--- code
#include <iostream>
#include <string>
struct E {
    std::string s;
    E operator-() const {
        return E{"(-" + s + ")"};
    }
};
E operator^(const E& a, const E& b) {
    return E{"(" + a.s + "^" + b.s + ")"};
}
E operator+(const E& a, const E& b) {
    return E{"(" + a.s + "+" + b.s + ")"};
}
E operator*(const E& a, const E& b) {
    return E{"(" + a.s + "*" + b.s + ")"};
}
int main() {
    const E a{"a"};
    const E b{"b"};
    const E c{"c"};
    const E d{"d"};
    std::cout << (-a ^ b + c * d).s;
}
--- expect
((-a)^(b+(c*d)))
--- header
struct A { int n; A operator-() { return A{-n}; } };
struct B { int n; B operator-(B r) const { return B{n - r.n}; } };
struct C { int n; C operator-() const { return C{-n}; } };
--- cases
err|const A x{1};\n(void)(-x);
err|const B x{1};\n(void)(-x);
ok|const C x{1};\n(void)(-x);
--- prompt
Чотири незалежні оголошення методу класу `frac_t`:

{{CODE}}

**А.** Котре з них дозволяє обчислити `-r` для `const frac_t r(1, 2);` і повертає новий дріб, не змінюючи `r`? Коротко поясніть, чому не підходять інші три.
**Б.** У класі перевантажено `^` як піднесення до степеня. Розставте дужки у виразі `-a ^ b + c * d` так, як його розбере компілятор. Чи можна змінити цей порядок під час перевантаження?
--- answer
А: (3). (1) не викликається для константного об'єкта; (2) — це бінарне віднімання, бо має параметр; (4) обіцяє посилання, а новий дріб — локальний або тимчасовий об'єкт, тож посилання було б висячим (повернути *this не можна: він const і не змінений). Б: (-a) ^ (b + (c * d)). Ні: пріоритет, асоціативність і кількість операндів визначає мова.
--- explain
**Чому.** Унарний оператор-метод не має явних параметрів: єдиний операнд — `*this`. Щоб викликати його для константного дробу, метод мусить бути `const`.

У C++ `^` має нижчий пріоритет за `+` і `*`: це побітове виключне «або». Перевантаження змінює лише дію, а не місце в граматиці. Тому `^` — поганий вибір для степеня.

**Перевірено:** вивід `((-a)^(b+(c*d)))` (GCC 16, Clang 21): клас сам записує порядок обчислення. Оголошення (1) і (2) для `const`-об'єкта не компілюються, (3) — компілюється.

**Типова помилка:** прочитати вираз математично: `(-(a^b)) + c*d`.
--- sources
[Лекція 13, «Перевантаження унарних операторів»], [Лекція 13, «Вимоги до перевантажених операторів»], https://en.cppreference.com/w/cpp/language/operator_precedence

=== q110
topic: Лаба 2: раціональні числа
lecture: 13, 12
level: 3
kind: Опитування · інваріанти, порядок перевірок, самоприсвоєння
root: 0
weight: 1.0
--- show
frac_t(int n, int d) : num_(n), den_(d) {
    int g = std::gcd(num_, den_);    // (1)
    num_ /= g;                       // (2)
    den_ /= g;
    if (den_ == 0) {                 // (3)
        throw std::invalid_argument("zero denominator");
    }
}
frac_t& operator/=(const frac_t& rhs) {
    num_ *= rhs.den_;                // (4)
    den_ *= rhs.num_;                // (5)
    normalize();
    return *this;
}
--- code
#include <iostream>
#include <numeric>
#include <stdexcept>
struct frac_t {
    int num_;
    int den_;
    frac_t(int n, int d) : num_(n), den_(d) {
        int g = std::gcd(num_, den_);
        num_ /= g;
        den_ /= g;
        if (den_ == 0) {
            throw std::invalid_argument("zero denominator");
        }
    }
    void normalize() {
        int g = std::gcd(num_, den_);
        num_ /= g;
        den_ /= g;
    }
    frac_t& operator/=(const frac_t& rhs) {
        num_ *= rhs.den_;
        den_ *= rhs.num_;
        normalize();
        return *this;
    }
    bool operator==(const frac_t&) const = default;
};
int main() {
    frac_t a(6, -4);
    std::cout << a.num_ << '/' << a.den_ << (a == frac_t(-3, 2)) << ' ';
    try {
        frac_t bad(5, 0);
        std::cout << "made";
    } catch (const std::invalid_argument&) {
        std::cout << "caught ";
    }
    std::cout << std::gcd(0, 0) << ' ';
    frac_t r(2, 3);
    frac_t& self = r;
    r /= self;
    std::cout << r.num_ << '/' << r.den_;
}
--- expect
3/-20 caught 0 1/3
--- prompt
Інваріант класу: дріб нескоротний, знаменник додатний. `operator==` порівнює поля. `normalize()` ділить обидва поля на їхній НСД. `std::gcd(5, 0)` дорівнює 5.

{{CODE}}

**А.** Які поля матиме `frac_t(6, -4)`? Який результат `frac_t(6, -4) == frac_t(-3, 2)`?
**Б.** Що станеться для `frac_t(5, 0)` і для `frac_t(0, 0)`?
**В.** Виправте конструктор: запишіть правильний порядок кроків і крок, якого бракує.
**Г.** `r` дорівнює 2/3. Яке значення матиме `r` після `r /= r;`? Чому не 1? Як виправити `operator/=`?
--- answer
А: num_ = 3, den_ = -2; false, хоча числа рівні. Б: (5, 0): НСД 5, поля стануть 1 і 0, потім крок (3) кине std::invalid_argument — об'єкта немає. (0, 0): НСД 0, на кроці (2) ділення на нуль — UB ще до перевірки. В: спершу перевірити d == 0 і кинути; потім скоротити; потім, якщо den_ < 0, змінити знак обох полів. Г: 1/3: rhs — це той самий об'єкт, крок (4) змінює num_ на 6, і крок (5) множить den_ уже на нове значення: 3 * 6 = 18, 6/18 = 1/3. Зберегти rhs.num_ і rhs.den_ у локальних змінних до змін або прийняти rhs за значенням.
--- explain
**Чому.** Інваріант встановлює конструктор, тому перевірка даних має стояти **перед** першою дією, яка на них спирається. Знак `std::gcd` не виправляє: він завжди повертає невід'ємне число.

`const frac_t& rhs` означає лише «не змінюю через це ім'я». Якщо `rhs` — псевдонім `*this`, поле все одно зміниться через `num_`.

**Перевірено:** вивід `3/-20 caught 0 1/3` (GCC 16, Clang 21, ASan/UBSan). Перша група — поля `3/-2` і результат порівняння `0`; далі виключення, `gcd(0, 0)` і результат `r /= r`. Випадок `(0, 0)` не запускався: ділення на нуль — UB.

**Типова помилка:** у пункті Г відповісти 1, підставивши старі значення в обидва рядки.
--- sources
[Лекція 13, «Контроль за інваріантами»], [Лекція 12, «Когерентність (самоузгодженість) даних»], https://en.cppreference.com/w/cpp/numeric/gcd, https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines (C.40, C.62)

=== q111
topic: Лаба 2: раціональні числа
lecture: 13, 25
level: 3
kind: Опитування · порівняння, <=>, переповнення
root: 0
weight: 1.0
--- show
struct frac_t {
    int num;
    int den;
    frac_t(int n, int d = 1);
    std::strong_ordering operator<=>(const frac_t& o) const {
        return num * o.den <=> o.num * den;
    }
};
--- code
#include <compare>
#include <iostream>
struct D {
    int num;
    int den;
    auto operator<=>(const D&) const = default;
};
struct frac_t {
    int num;
    int den;
    frac_t(int n, int d = 1) : num(n), den(d) {
    }
    std::strong_ordering operator<=>(const frac_t& o) const {
        return static_cast<long long>(num) * o.den <=> static_cast<long long>(o.num) * den;
    }
};
int main() {
    std::cout << (D{1, 2} < D{1, 3}) << ' ';
    frac_t r(1, 2);
    std::cout << (r < frac_t(1, 3)) << (0 < r) << (r >= 1) << ' ';
    frac_t big(100000, 1);
    frac_t small(1, 100000);
    std::cout << (small < big);
}
--- expect
1 010 1
--- cases
err|frac_t a(1, 2);\nfrac_t b(1, 3);\n(void)(a == b);
err|frac_t a(1, 2);\nfrac_t b(1, 3);\n(void)(a != b);
ok|frac_t a(1, 2);\nfrac_t b(1, 3);\n(void)(a >= b);
ok|frac_t a(1, 2);\n(void)(0 < a);
--- prompt
Знаменники додатні, дроби нескоротні. `int` має 32 біти.

{{CODE}}

**А.** Колега замінив тіло на `auto operator<=>(const frac_t&) const = default;`. Який результат дасть `frac_t(1, 2) < frac_t(1, 3)` і чому?
**Б.** Для класу, наведеного вище, вкажіть, чи синтаксично коректні вирази: `a >= b`, `a == b`, `a != b`, `0 < a`.
**В.** Що не так із `frac_t(1, 100000) < frac_t(100000, 1)`? Чи допоможе `static_cast<long long>(num * o.den)`?
**Г.** `operator<=>` — метод. Чому `0 < a` усе одно працює, а для методу `operator-` вираз `0 - a` — ні?
--- answer
А: true, і це неправильно: порівняння полів по черзі дає 1 == 1, потім 2 < 3. Б: a >= b — так; a == b — ні; a != b — ні; 0 < a — так. В: добуток 100000 * 100000 не вміщується в int — знакове переповнення, UB. Не допоможе: множення вже виконано в int; треба перетворити один із множників до множення. Г: для <=> і == компілятор C++20 розглядає й переставлених кандидатів: 0 < a стає 0 < (a <=> frac_t(0)), тож лівим операндом знову є дріб. Для арифметичних операторів такої перестановки немає.
--- explain
**Чому.** `= default` порівнює поля в порядку оголошення, а це не числове порівняння дробів.

Оператори `<`, `>`, `<=`, `>=` компілятор виражає через `<=>`. А `==` і `!=` — лише через `operator==`. Він з'являється автоматично тільки разом з `operator<=>(…) = default`. Для власного `<=>` його оголошують окремо: `bool operator==(const frac_t&) const = default;` (для нескоротних дробів цього досить).

**Перевірено:** вивід `1 010 1` (GCC 16, Clang 21, UBSan). У перевірці множення виконується в `long long`. Чотири вирази з пункту Б скомпільовано окремо.

**Типова помилка:** «оголосив `<=>` — маю всі шість порівнянь». Власний `<=>` дає лише чотири.
--- sources
[Лекція 13, «Порівняння дробів — 1»], https://en.cppreference.com/w/cpp/language/default_comparisons, https://en.cppreference.com/w/cpp/language/operators (про операцію `<=>`)

=== q112
topic: my_vector / my_array (лаби 5–6, 8–9)
lecture: 21, 22
level: 3
kind: Опитування · erase, insert та ітератор-результат
root: 35
weight: 0.5
--- show
iterator erase(iterator pos) {
    std::move(pos + 1, end(), pos);      // (1)
    --size_;                             // (2)
    std::destroy_at(data_ + size_);      // (3)
    return ____;                         // (4)
}
--- code
#include <algorithm>
#include <iostream>
#include <memory>
#include <string>
#include <vector>
struct Live {
    static inline int count = 0;
    int v;
    explicit Live(int x) : v(x) {
        ++count;
    }
    Live(const Live& o) : v(o.v) {
        ++count;
    }
    Live& operator=(const Live&) = default;
    ~Live() {
        --count;
    }
};
int main() {
    std::vector<int> v{4, 8, 15, 16};
    auto it = v.erase(v.begin() + 1);
    std::cout << *it << ' ';
    it = v.insert(it, 23);
    for (int x : v) {
        std::cout << x << ',';
    }
    std::cout << *it << ' ';
    Live* raw = static_cast<Live*>(::operator new(3 * sizeof(Live)));
    for (int i = 0; i < 3; ++i) {
        std::construct_at(raw + i, i);
    }
    std::move(raw + 1, raw + 3, raw);
    std::cout << Live::count;
    std::destroy_at(raw + 2);
    std::cout << Live::count << raw[0].v << raw[1].v;
    std::destroy_n(raw, 2);
    ::operator delete(raw);
}
--- expect
15 4,23,15,16,23 3212
--- prompt
Ітератор `my_vector` — це `T*`. `std::move(first, last, dest)` присвоює елементи переміщенням, зліва направо.

{{CODE}}

**А.** Заповніть пропуск (4). Спочатку `v` містить 4, 8, 15, 16. Вкажіть вміст `v` і значення `*it` після виконання обох інструкцій:
```cpp
auto it = v.erase(v.begin() + 1);
it = v.insert(it, 23);
```
**Б.** Скільки живих об'єктів `T` лишається в буфері після кроку (1)? Що порушить реалізація без кроку (3), якщо `T` — клас із власним ресурсом?
--- answer
А: pos. Вміст: 4, 23, 15, 16; *it — 23. Б: стільки ж, скільки було до виклику: присвоєння не знищує об'єктів, останній просто «спустошено». Без (3) за межами size_ лишиться живий об'єкт: його деструктор ніхто не викличе (можливий витік), а наступний push_back сконструює новий об'єкт поверх нього.
--- explain
**Чому.** Після зсуву на місці `pos` стоїть елемент, який був наступним. Тому `erase` повертає ту саму позицію. `insert` повертає ітератор на **вставлений** елемент.

Зсув змінює значення об'єктів, але не їхню кількість. Зайвим стає останній, і знищити треба саме його, а не той, на який показував `pos`.

**Перевірено:** вивід `15 4,23,15,16,23 3212` (GCC 16, Clang 21, ASan/UBSan): після `erase` `*it` — 15; після зсуву живих об'єктів усе ще 3, після `destroy_at` — 2, і їхні значення 1 та 2.

**Типова помилка:** знищити елемент у `pos` і потім присвоювати в нього: об'єкта там уже немає.
--- sources
[Лекція 21, «erase»], [Лекція 21, «insert»], https://en.cppreference.com/w/cpp/container/vector/erase, https://en.cppreference.com/w/cpp/container/vector/insert

=== q113
topic: my_vector / my_array (лаби 5–6, 8–9)
lecture: 21
level: 2
kind: Опитування · дійсність ітераторів, старий end()
root: 36
weight: 0.5
--- show
std::vector<int> v;
v.reserve(4);
v.push_back(1);
v.push_back(2);
v.push_back(3);
auto it = v.begin();
auto last = v.end();
v.push_back(4);          // (I)
v.push_back(5);          // (II)
--- code
#include <iostream>
#include <vector>
int main() {
    std::vector<int> v;
    v.reserve(4);
    v.push_back(1);
    v.push_back(2);
    v.push_back(3);
    const int* data = v.data();
    v.push_back(4);
    std::cout << (v.data() == data) << (v.capacity() == 4) << ' ';
    v.push_back(5);
    std::cout << (v.capacity() > 4) << ' ';
    std::vector<int> w{1, 2, 3};
    const std::size_t n = w.size();
    for (std::size_t i = 0; i < n; ++i) {
        w.push_back(w[i]);
    }
    for (int x : w) {
        std::cout << x;
    }
}
--- expect
11 1 123123
--- prompt
Після `reserve(4)` місткість дорівнює 4.

{{CODE}}

**А.** Чи дійсні ітератори? Впишіть **так** або **ні**.

| Ітератор | після (I) | після (II) |
|---|---|---|
| `it` |  |  |
| `last` |  |  |

**Б.** Студент дублює вміст вектора: `for (int x : v) { v.push_back(x); }`. Чому це UB, навіть якщо місткості вистачає на всі нові елементи? Напишіть коректний цикл.
--- answer
А: it — так, ні; last — ні, ні. Б: цикл for обчислює v.end() один раз на початку, а кожен push_back робить старий end() недійсним, навіть без перевиділення. Коректно — за індексом і запам'ятованим розміром: const std::size_t n = v.size(); for (std::size_t i = 0; i < n; ++i) { v.push_back(v[i]); }
--- explain
**Чому.** Без перевиділення елементи лишаються на місці, тому ітератори на них дійсні. `end()` — виняток: це позиція **після останнього** елемента, а останній змінився. Крок (II) перевиділяє блок, і всі старі ітератори показують у звільнену пам'ять.

**Перевірено:** вивід `11 1 123123` (GCC 16, Clang 21, ASan/UBSan): на (I) адреса блоку не змінилася, на (II) місткість зросла, цикл за індексом дублює вміст. Правило про `end()` — з документації `push_back`; сам недійсний ітератор не використовувався.

**Типова помилка:** для `last` після (I) написати «так», бо «блок не перемістився».
--- sources
[Лекція 21, «Інвалідація ітераторів»], [Лекція 21, «capacity — 1»], https://en.cppreference.com/w/cpp/container/vector/push_back, https://en.cppreference.com/w/cpp/language/range-for

=== q114
topic: my_vector / my_array (лаби 5–6, 8–9)
lecture: 21, 24
level: 2
kind: Опитування · сумісність з STL і змістовні тести
root: 37
weight: 0.5
--- show
std::vector<int> src{3, 1, 2};
my_vector<int> a;
a.reserve(3);
std::copy(src.begin(), src.end(), a.begin());               // (1)
my_vector<int> b;
std::copy(src.begin(), src.end(), std::back_inserter(b));   // (2)
--- code
#include <algorithm>
#include <iostream>
#include <iterator>
#include <memory>
#include <string>
#include <vector>
struct Sink {
    using value_type = int;
    std::vector<int> got;
    int calls = 0;
    void push_back(const int& x) {
        ++calls;
        got.push_back(x);
    }
};
struct Counted {
    static inline int live = 0;
    Counted() {
        ++live;
    }
    Counted(const Counted&) {
        ++live;
    }
    ~Counted() {
        --live;
    }
};
int main() {
    std::vector<int> src{3, 1, 2};
    Sink s;
    std::copy(src.begin(), src.end(), std::back_inserter(s));
    std::cout << s.calls << s.got.size() << ' ';
    {
        std::vector<Counted> v(3);
        v.pop_back();
        std::cout << Counted::live;
    }
    std::cout << Counted::live;
}
--- expect
33 20
--- prompt
`my_vector` має `begin()`, `end()`, `reserve()` і `push_back()`.

{{CODE}}

**А.** Який із рядків (1), (2) коректно заповнює вектор? Який метод контейнера викликає `std::back_inserter` і скільки разів у (2)?
**Б.** Усі тести лаби написано лише для `my_vector<int>`, і всі проходять. Які дві помилки реалізації вони не помітять? Запропонуйте тип елемента і перевірку, яка їх виявить.
--- answer
А: (2). У (1) size() дорівнює 0: алгоритм присвоює в комірки, де об'єктів ще немає, а розмір лишається 0. back_inserter викликає push_back, 3 рази. Б: наприклад, пропущений виклик деструктора в pop_back, clear чи ~my_vector і присвоєння в неініціалізовану пам'ять замість конструювання: для int обидві непомітні. Тип із лічильником живих об'єктів (або std::string з довгими рядками під ASan): після pop_back лічильник дорівнює size(), після знищення вектора — 0.
--- explain
**Чому.** Алгоритми працюють з ітераторами й не вміють збільшувати контейнер. `std::back_inserter` дає ітератор, у якого `*it = x` означає `push_back(x)`.

Деструктор `int` нічого не робить, тому забутий виклик не видно. `int` не має й ресурсу, який можна втратити чи звільнити двічі.

**Перевірено:** вивід `33 20` (GCC 16, Clang 21, ASan): контейнеру, у якого є лише `value_type` і `push_back`, цього досить для `back_inserter`; лічильник після `pop_back` — 2, після знищення — 0.

**Типова помилка:** «`reserve(3)` створює три елементи». Він лише виділяє пам'ять.
--- sources
[Лекція 21, «Генератори ітераторів — 1»], [Лекція 21, «capacity — 2»], https://en.cppreference.com/w/cpp/iterator/back_inserter

=== q115
topic: Класи та час життя
lecture: 13, 29, 11
level: 2
kind: Опитування · ініціалізація чи присвоєння
root: 5
weight: 0.5
--- show
T a;                     // (1)
T b = a;                 // (2)
T c{std::move(a)};       // (3)
b = c;                   // (4)
b = T();                 // (5)
T d = T();               // (6)
T e();                   // (7)
--- code
#include <iostream>
#include <utility>
struct T {
    T() {
        std::cout << '1';
    }
    T(const T&) {
        std::cout << '2';
    }
    T(T&&) noexcept {
        std::cout << '3';
    }
    T& operator=(const T&) {
        std::cout << '4';
        return *this;
    }
    T& operator=(T&&) noexcept {
        std::cout << '5';
        return *this;
    }
    ~T() = default;
};
int main() {
    T a;
    std::cout << ' ';
    T b = a;
    std::cout << ' ';
    T c{std::move(a)};
    std::cout << ' ';
    b = c;
    std::cout << ' ';
    b = T();
    std::cout << ' ';
    T d = T();
    (void)d;
    std::cout << '|';
}
--- expect
1 2 3 4 15 1|
--- cases
ok|struct U { int n; };\nU e();
err|struct U { int n; };\nU e();\ne.n = 1;
--- prompt
Клас `T` має всі шість спеціальних методів. Номери: **1** — конструктор за замовчуванням, **2** — конструктор копіювання, **3** — конструктор переміщення, **4** — присвоєння копіюванням, **5** — присвоєння переміщенням.

{{CODE}}

**А.** Для кожного з рядків (1)–(7) впишіть номери методів у порядку виклику або «–», якщо жоден не викликається. Деструктори не враховуйте.
**Б.** Чому в (5) і (6) різна кількість викликів, хоча праворуч стоїть той самий вираз `T()`? Що оголошено в (7)?
--- answer
А: (1) 1; (2) 2; (3) 3; (4) 4; (5) 1, 5; (6) 1; (7) –. Б: у (5) b уже існує, тому тимчасовий об'єкт створюється окремо, а потім присвоюється переміщенням. У (6) вираз T() безпосередньо ініціалізує d: з C++17 проміжного об'єкта немає. (7) — оголошення функції e без параметрів, яка повертає T.
--- explain
**Чому.** Знак `=` в оголошенні означає ініціалізацію, а не присвоєння: об'єкта ще не існує, тож працює конструктор. Оператор присвоєння викликається лише для об'єкта, який уже живе.

Вираз `T()` — prvalue. Коли ним ініціалізують об'єкт того самого типу, C++17 гарантує, що він будується одразу на місці.

**Перевірено:** вивід `1 2 3 4 15 1|` (GCC 16, Clang 21): по групі на рядки (1)–(6). Для (7) окремо перевірено, що звернення до поля `e` не компілюється.

**Типова помилка:** у (6) написати «1, 3».
--- sources
[Лекція 13, «Неявно створювані методи класів»], [Лекція 11, «Створення об’єкту»], https://en.cppreference.com/w/cpp/language/copy_elision, https://en.cppreference.com/w/cpp/language/initialization

=== q116
topic: Класи та час життя
lecture: 05, 16, 13
level: 2
kind: Опитування · таблиця +/−, пам'ять і об'єкт
root: 28
weight: 0.5
--- show
::operator new(sizeof(T))      // (1)
std::construct_at(p)           // (2)
std::destroy_at(p)             // (3)
new T[2]                       // (4)
delete[] a                     // (5)
v.reserve(8)                   // (6)
v.clear()                      // (7)
--- code
#include <cstdlib>
#include <iostream>
#include <memory>
#include <new>
#include <vector>
int made = 0;
int dead = 0;
int got = 0;
int freed = 0;
void* operator new(std::size_t n) {
    ++got;
    return std::malloc(n);
}
void operator delete(void* p) noexcept {
    if (p != nullptr) {
        ++freed;
    }
    std::free(p);
}
void operator delete(void* p, std::size_t) noexcept {
    ::operator delete(p);
}
void* operator new[](std::size_t n) {
    return ::operator new(n);
}
void operator delete[](void* p) noexcept {
    ::operator delete(p);
}
void operator delete[](void* p, std::size_t) noexcept {
    ::operator delete(p);
}
struct T {
    T() {
        ++made;
    }
    T(const T&) {
        ++made;
    }
    ~T() {
        ++dead;
    }
};
void row() {
    int r[] = {got, made, dead, freed};
    got = made = dead = freed = 0;
    for (int x : r) {
        std::cout << (x > 0 ? '+' : '-');
    }
    std::cout << ' ';
}
int main() {
    row();
    T* p = static_cast<T*>(::operator new(sizeof(T)));
    row();
    std::construct_at(p);
    row();
    std::destroy_at(p);
    row();
    ::operator delete(p);
    got = made = dead = freed = 0;
    T* a = new T[2];
    row();
    delete[] a;
    row();
    std::vector<T> v;
    v.reserve(8);
    row();
    v.emplace_back();
    v.emplace_back();
    got = made = dead = freed = 0;
    v.clear();
    row();
}
--- expect
---- +--- -+-- --+- ++-- --++ +--- --+-
--- prompt
Операції незалежні. `T` не має власних ресурсів. Перед (2) `p` вказує на виділену вільну пам'ять, перед (3) — на живий об'єкт. `a` отримано з (4). Перед (6) `std::vector<T> v` порожній і без виділеної пам'яті, перед (7) містить 2 елементи.

{{CODE}}

**А.** Поставте **+**, якщо дія відбувається, і **−**, якщо ні.

| Операція | Виділення пам'яті | Конструювання | Знищення | Звільнення пам'яті |
|---|---|---|---|---|
| (1) |  |  |  |  |
| (2) |  |  |  |  |
| (3) |  |  |  |  |
| (4) |  |  |  |  |
| (5) |  |  |  |  |
| (6) |  |  |  |  |
| (7) |  |  |  |  |

**Б.** Які дві операції зі списку разом замінюють `delete p`, якщо додати до них `::operator delete(p)`? Чи достатньо однієї? Чому?
--- answer
А: (1) + − − −; (2) − + − −; (3) − − + −; (4) + + − −; (5) − − + +; (6) + − − −; (7) − − + −. Б: достатньо однієї — (3): delete p — це знищення об'єкта і звільнення пам'яті, тобто std::destroy_at(p), потім ::operator delete(p). Друга операція зі списку не потрібна.
--- explain
**Чому.** Пам'ять і об'єкт мають окремий час життя. Вираз `new` робить дві дії (виділення й конструювання), `delete` — дві зворотні. Решта операцій роблять рівно одну.

Вектор користується цим: `reserve` дає лише пам'ять, а `clear` лише знищує елементи й залишає блок для нових.

**Перевірено:** вивід `---- +--- -+-- --+- ++-- --++ +--- --+-` (GCC 16, Clang 21): перша група — контрольна, далі рядки (1)–(7). Підраховано власними `operator new`/`delete` і лічильниками в класі.

**Типова помилка:** поставити «+» за конструювання у (6): місце є, об'єктів немає.
--- sources
[Лекція 05, «Вираз new та оператор new»], [Лекція 05, «placement new»], [Лекція 16, «Час життя об’єктів»], https://en.cppreference.com/w/cpp/memory/construct_at, https://en.cppreference.com/w/cpp/language/delete

=== q117
topic: my_optional (лаби 3–4)
lecture: 10, 16, 31
level: 3
kind: Опитування · union, launder і живий об'єкт
root: 38
weight: 0.5
--- show
template <typename T>
union Slot {
    char dummy;
    T value;
    Slot() : dummy{} {
    }
    ~Slot() {
    }
};
--- code
#include <iostream>
#include <memory>
#include <new>
#include <string>
struct Loud {
    int n;
    explicit Loud(int x) : n(x) {
        std::cout << '+';
    }
    ~Loud() {
        std::cout << '-';
    }
};
template <typename T>
union Slot {
    char dummy;
    T value;
    Slot() : dummy{} {
    }
    ~Slot() {
    }
};
int main() {
    {
        Slot<Loud> s;
        std::cout << '|';
    }
    {
        Slot<Loud> s;
        std::construct_at(std::addressof(s.value), 6);
        std::cout << std::launder(std::addressof(s.value))->n;
        std::destroy_at(std::addressof(s.value));
        std::cout << '|';
    }
    std::cout << (sizeof(Slot<std::string>) == sizeof(std::string));
}
--- expect
|+6-|1
--- cases
err|union U {\n    char dummy;\n    std::string value;\n    U() : dummy{} {\n    }\n};\nU u;
ok|Slot<std::string> s;
--- prompt
Замість буфера байтів `my_optional` зберігає `Slot<T> slot_` і прапорець `engaged_`.

{{CODE}}

**А.** Скільки конструкторів і деструкторів `T` викличеться за весь час життя локального `Slot<T> s;`? Запишіть інструкцію, яка створює `T` у `s`, і ту, яка його знищує.
**Б.** Дайте відповідь **так** чи **ні** і коротко обґрунтуйте:
1. Чи можна прибрати `~Slot() {}`, якщо `T` — це `std::string`?
2. Чи створить виклик `std::launder(&s.value)` об'єкт `T`, якщо активний `dummy`?
--- answer
А: жодного: активний член — dummy. std::construct_at(std::addressof(s.value), аргументи) або new (&s.value) T(аргументи); std::destroy_at(std::addressof(s.value)). Б: 1 — ні: для члена з нетривіальним деструктором неявний деструктор union видалений, і об'єкт Slot<std::string> не можна буде знищити. 2 — ні: launder лише повертає вказівник на об'єкт, який уже живе; якщо його немає, умову порушено — UB.
--- explain
**Чому.** В `union` живе щонайбільше один член. Конструктор обрав `dummy`, тому `value` — це лише місце. Порожній деструктор потрібен, бо компілятор не знає, який член активний: рішення про знищення приймає `my_optional` за прапорцем.

`std::launder` не виконує коду на рівні процесора. Це підказка оптимізатору: «за цією адресою може бути інший об'єкт, ніж ти пам'ятаєш».

**Перевірено:** вивід `|+6-|1` (GCC 16, Clang 21, ASan/UBSan): порожній `Slot` не викликає нічого. Варіант без деструктора для `std::string` не компілюється.

**Типова помилка:** «у `union` усі члени живі, бо лежать за однією адресою».
--- sources
[Лекція 10, «Взаємодія із класами – 1»], [Лекція 16, «std::launder() – C++17»], https://en.cppreference.com/w/cpp/language/union, https://en.cppreference.com/w/cpp/utility/launder

=== q118
topic: my_optional (лаби 3–4)
lecture: 18, 31
level: 3
kind: Опитування · emplace, аргумент усередині обгортки, гарантія
root: 6
weight: 0.5
--- show
T& emplace(const T& x) {
    reset();                        // (1)
    std::construct_at(ptr(), x);    // (2)
    engaged_ = true;                // (3)
    return *ptr();
}
--- code
#include <iostream>
#include <memory>
#include <stdexcept>
#include <string>
#include <utility>
struct V {
    static inline bool fail = false;
    std::string s;
    explicit V(std::string t) : s(std::move(t)) {
    }
    V(const V& o) : s(o.s) {
        if (fail) {
            throw std::runtime_error("copy");
        }
    }
    V(V&&) noexcept = default;
};
template <typename T>
class Opt {
public:
    ~Opt() {
        reset();
    }
    void reset() noexcept {
        if (engaged_) {
            std::destroy_at(ptr());
            engaged_ = false;
        }
    }
    T& basic(const T& x) {
        reset();
        std::construct_at(ptr(), x);
        engaged_ = true;
        return *ptr();
    }
    T& strong(const T& x) {
        T tmp(x);
        reset();
        std::construct_at(ptr(), std::move(tmp));
        engaged_ = true;
        return *ptr();
    }
    bool has() const {
        return engaged_;
    }
    T* ptr() {
        return reinterpret_cast<T*>(buf_);
    }
private:
    alignas(T) std::byte buf_[sizeof(T)];
    bool engaged_ = false;
};
int main() {
    const V other("a replacement value that is long enough");
    Opt<V> a;
    Opt<V> b;
    a.basic(V("first"));
    b.strong(V("second"));
    V::fail = true;
    try {
        a.basic(other);
    } catch (const std::runtime_error&) {
        std::cout << a.has();
    }
    try {
        b.strong(other);
    } catch (const std::runtime_error&) {
        std::cout << b.has() << b.ptr()->s;
    }
    V::fail = false;
    b.strong(*b.ptr());
    std::cout << b.ptr()->s;
}
--- expect
01secondsecond
--- prompt
Обгортка `o` містить значення. `reset()` не кидає. Конструктор копіювання `T` може кинути виключення, переміщення `T` — `noexcept`.

{{CODE}}

**А.** Конструктор на кроці (2) кинув виключення. Який стан обгортки? Чи збереглося старе значення? Яку гарантію щодо виключень дає `emplace`?
**Б.** Поясніть, чому `o.emplace(*o);` — UB. Перепишіть тіло так, щоб цей виклик працював, а за виключення старе значення зберігалося.
--- answer
А: порожня, engaged_ == false; старе значення втрачено на кроці (1); базову — стан коректний, але не той, що був. Б: x посилається на об'єкт у буфері самої o, а крок (1) його знищує, тож (2) копіює з неживого об'єкта. Спершу копія: T tmp(x); reset(); std::construct_at(ptr(), std::move(tmp)); engaged_ = true; return *ptr();
--- explain
**Чому.** Усе, що може кинути, роблять **до** першої незворотної дії. Копія `tmp` або створиться, або виключення вилетить, коли обгортка ще не змінена. Далі лишаються тільки `reset()` і `noexcept`-переміщення.

Та сама копія рятує від псевдоніма: після неї `x` більше не потрібен.

**Перевірено:** вивід `01secondsecond` (GCC 16, Clang 21, ASan/UBSan): проста версія після виключення порожня, виправлена зберегла старе значення й пережила `emplace` від власного вмісту.

**Типова помилка:** «порожній стан безпечний, отже, гарантія сильна». Сильна гарантія вимагає, щоб стан **не змінився**.
--- sources
[Лекція 18, «Гарантії щодо виключень»], [Лекція 31, «Зміна вмісту std::optional»], https://en.cppreference.com/w/cpp/utility/optional/emplace

=== q119
topic: my_optional (лаби 3–4)
lecture: 31, 13, 16
level: 3
kind: Опитування · swap, чотири стани, побайтовий обмін
root: 16
weight: 0.5
--- show
struct Node {
    int v;
    int* self;
    explicit Node(int x) : v(x), self(&v) {
    }
    Node(const Node& o) : v(o.v), self(&v) {
    }
    Node& operator=(const Node& o) {
        v = o.v;
        return *this;
    }
};
--- code
#include <iostream>
#include <optional>
#include <type_traits>
#include <utility>
struct Node {
    int v;
    int* self;
    explicit Node(int x) : v(x), self(&v) {
    }
    Node(const Node& o) : v(o.v), self(&v) {
    }
    Node& operator=(const Node& o) {
        v = o.v;
        return *this;
    }
};
struct Loud {
    int n;
    explicit Loud(int x) : n(x) {
    }
    Loud(Loud&& o) noexcept : n(o.n) {
        std::cout << 'm';
    }
    Loud& operator=(Loud&& o) noexcept {
        n = o.n;
        std::cout << '=';
        return *this;
    }
    ~Loud() {
        std::cout << '~';
    }
};
int main() {
    static_assert(!std::is_trivially_copyable_v<Node>);
    std::optional<Node> a(std::in_place, 1);
    std::optional<Node> b(std::in_place, 2);
    a.swap(b);
    std::cout << a->v << b->v << (a->self == &a->v) << (b->self == &b->v) << ' ';
    {
        std::optional<Loud> x(std::in_place, 7);
        std::optional<Loud> y;
        x.swap(y);
        std::cout << x.has_value() << y.has_value() << ' ';
        std::optional<Loud> z(std::in_place, 8);
        y.swap(z);
        std::cout << y->n << z->n << ' ';
    }
}
--- expect
2111 m~01 m==~87 ~~
--- prompt
`self` завжди вказує на поле `v` **того самого** об'єкта.

{{CODE}}

**А.** Що має зробити `a.swap(b)` з об'єктами `T` у кожному випадку? Назвіть дії (обмін значень, конструювання, знищення) або «без дій».

| `a` | `b` | Дії над `T` |
|---|---|---|
| має значення | має значення |  |
| має значення | порожня |  |
| порожня | порожня |  |

**Б.** Студент реалізував `swap` для двох непорожніх обгорток через `std::memcpy` буферів. Розміри однакові. Куди вказуватиме `self` у `a` після такого обміну `my_optional<Node>`? Для яких `T` побайтове копіювання дозволене?
--- answer
А: обмін значень (swap(*a, *b)); сконструювати T у b переміщенням з *a, потім знищити T в a; без дій. Б: на поле v у буфері b, бо адреса скопійована без змін; об'єкт зламано. Лише для тривіально копійовних (std::is_trivially_copyable_v<T>).
--- explain
**Чому.** Байти об'єкта — це не завжди його значення. Якщо об'єкт знає власну адресу, перенести його може лише його конструктор. Так влаштовано, наприклад, короткий `std::string` у libstdc++: вказівник на символи показує всередину самого рядка.

У змішаному випадку кількість живих об'єктів не змінюється: один створено, один знищено, і прапорці міняються.

**Перевірено:** вивід `2111 m~01 m==~87 ~~` (GCC 16, Clang 21, ASan/UBSan) для `std::optional`: після обміну `self` обох вузлів показує на власне поле; для «повна — порожня» видно `m~`, для двох повних — обмін через тимчасовий об'єкт `m==~`.

**Типова помилка:** пояснити заборону «різним розміром значень». Розмір однаковий, проблема в часі життя і змісті.
--- sources
[Лекція 13, «swap»], [Лекція 16, «Час життя об’єктів»], https://en.cppreference.com/w/cpp/utility/optional/swap, https://en.cppreference.com/w/cpp/types/is_trivially_copyable

=== q120
topic: my_optional (лаби 3–4)
lecture: 31
level: 3
kind: Опитування · порівняння з порожньою обгорткою
root: 10
weight: 0.5
--- show
std::optional<int> a;
std::optional<int> b = 0;
std::optional<int> c = -5;
--- code
#include <iostream>
#include <optional>
int main() {
    std::optional<int> a;
    std::optional<int> b = 0;
    std::optional<int> c = -5;
    std::cout << (a == b) << (a < c) << (b == 0) << (a != 0) << (a == std::nullopt) << static_cast<bool>(b) << ' ';
    std::cout << (a < 10) << (a && *a < 10);
}
--- expect
011111 10
--- prompt
Порівняння `my_optional` визначено так само, як для `std::optional`.

{{CODE}}

**А.** Вкажіть значення кожного виразу (`true` або `false`).

| Вираз | Значення |
|---|---|
| `a == b` |  |
| `a < c` |  |
| `b == 0` |  |
| `a != 0` |  |
| `a == std::nullopt` |  |
| `static_cast<bool>(b)` |  |

**Б.** Умова `if (a < 10)` спрацювала, хоча значення немає. Чому? Запишіть умову «значення є і воно менше за 10».
--- answer
А: false, true, true, true, true, true. Б: порожня обгортка вважається меншою за будь-яке значення. if (a && *a < 10).
--- explain
**Чому.** Обгортки рівні, коли обидві порожні або обидві мають рівні значення. Порожня й нуль — різні стани. Для впорядкування порожню домовилися вважати найменшою: так обгортки можна сортувати й класти в `std::map`.

Перетворення на `bool` питає «чи є значення», а не «чи воно ненульове».

**Перевірено:** вивід `011111 10` (GCC 16, Clang 21): шість рядків таблиці, потім `a < 10` і виправлена умова.

**Типова помилка:** для `static_cast<bool>(b)` відповісти `false`, бо всередині 0.
--- sources
[Лекція 31, «Порівняння»], https://en.cppreference.com/w/cpp/utility/optional/operator_cmp

=== q121
topic: my_optional (лаби 3–4)
lecture: 31, 30
level: 3
kind: Опитування · розмір, вирівнювання, доповнення
root: 0
weight: 0.5
--- show
template <typename T>
class my_optional {
    alignas(T) std::byte storage_[sizeof(T)];
    bool engaged_ = false;
};
--- code
#include <cstddef>
#include <iostream>
#include <optional>
template <typename T>
class my_optional {
    alignas(T) std::byte storage_[sizeof(T)];
    bool engaged_ = false;
};
template <typename T>
class packed {
    std::byte storage_[sizeof(T)];
    bool engaged_ = false;
};
struct S {
    double d;
    char c;
};
int main() {
    std::cout << sizeof(my_optional<char>) << ' ' << sizeof(my_optional<int>) << ' ' << sizeof(my_optional<double>) << ' ' << sizeof(my_optional<S>) << ' ';
    std::cout << sizeof(std::optional<char>) << ' ' << sizeof(std::optional<int>) << ' ' << sizeof(std::optional<double>) << ' ' << sizeof(std::optional<S>) << ' ';
    std::cout << sizeof(packed<double>) << alignof(packed<double>);
}
--- expect
2 8 16 24 2 8 16 24 91
--- prompt
Платформа: x86-64. `struct S { double d; char c; };`

{{CODE}}

**А.** Заповніть таблицю.

| Тип | `sizeof` |
|---|---|
| `my_optional<char>` |  |
| `my_optional<int>` |  |
| `my_optional<double>` |  |
| `my_optional<S>` |  |

**Б.** Студент прибрав `alignas(T)`, і `sizeof(my_optional<double>)` зменшився до 9. Чому цією економією не можна скористатися?
--- answer
А: 2, 8, 16, 24. Б: вирівнювання класу стало 1, тож буфер може опинитися за адресою, не кратною 8. Створювати там double — UB: об'єкт вимагає вирівняної адреси.
--- explain
**Чому.** Розмір типу завжди кратний його вирівнюванню, інакше елементи масиву стояли б неправильно. Прапорець займає 1 байт, а решта до кратного — доповнення: 4 + 1 → 8, 8 + 1 → 16, 16 + 1 → 24.

У `S` уже є 7 вільних байтів після `c`, але буфер займає всі `sizeof(S)`, тому прапорець у них не потрапляє.

**Перевірено:** вивід `2 8 16 24 2 8 16 24 91` (GCC 16, Clang 21): розміри `my_optional`, такі самі розміри `std::optional`, потім розмір 9 і вирівнювання 1 без `alignas`.

**Типова помилка:** `sizeof(T) + 1` для всіх рядків.
--- sources
[Лекція 31, «Розміри std::optional»], [Лекція 30, «Вирівнювання»], https://en.cppreference.com/w/cpp/language/object (розділ про вирівнювання)

=== q122
topic: Посилання, переміщення, forwarding
lecture: 29, 26
level: 3
kind: Мідтерм · повернення з функції, RVO, decltype(auto)
root: 3
weight: 1.0
--- show
T f1() {
    return T();
}
T f2() {
    T t;
    return std::move(t);
}
T f3() {
    const T t;
    return std::move(t);
}
T f4(T p) {
    return p;
}
decltype(auto) f5() {
    static T t;
    return (t);
}
--- code
#include <iostream>
#include <type_traits>
#include <utility>
struct T {
    T() = default;
    T(const T&) {
        std::cout << 'C';
    }
    T(T&&) noexcept {
        std::cout << 'M';
    }
};
T f1() {
    return T();
}
T f2() {
    T t;
    return std::move(t);
}
T f3() {
    const T t;
    return std::move(t);
}
T f4(T p) {
    return p;
}
decltype(auto) f5() {
    static T t;
    return (t);
}
decltype(auto) f6() {
    static T t;
    return t;
}
int main() {
    T a = f1();
    std::cout << '|';
    T b = f2();
    std::cout << '|';
    T c = f3();
    std::cout << '|';
    T d = f4(T());
    std::cout << '|';
    T e = f4(a);
    std::cout << '|';
    static_assert(std::is_same_v<decltype(f5()), T&>);
    static_assert(std::is_same_v<decltype(f6()), T>);
    (void)b;
    (void)c;
    (void)d;
    (void)e;
}
--- expect
|M|C|M|CM|
--- prompt
Клас `T` має конструктори копіювання (**C**) і переміщення (**M**).

{{CODE}}

**А.** Запишіть послідовність конструкторів копіювання й переміщення (**C**, **M** або «–») для кожного рядка: `T a = f1();`, `T b = f2();`, `T c = f3();`, `T d = f4(T());`, `T e = f4(a);`.
**Б.** У `f2` колега хотів «допомогти» компілятору. Чому `return t;` краще? Чи гарантує стандарт нуль операцій для `return t;`?
**В.** Чому `std::move` у `f3` не дав переміщення?
**Г.** Який тип повертає `f5()`? Що зміниться, якщо написати `return t;` без дужок? Чому з дужками й нестатичним `t` функція була б помилковою?
--- answer
А: –; M; C; M; C M. Б: return t; дозволяє збудувати t одразу в місці результату (NRVO), а std::move(t) — уже не ім'я змінної, тож усунення неможливе й переміщення обов'язкове. Не гарантує: NRVO лише дозволено; якщо його немає, t повертається переміщенням. Гарантовано лише випадок f1 (prvalue, C++17). В: тип виразу — const T&&, конструктор переміщення приймає T&&, тому підходить лише const T&. Г: T&; без дужок — T. З нестатичним t поверталося б посилання на знищений локальний об'єкт.
--- explain
**Чому.** `std::move` — це перетворення типу. Воно не переміщує й не скасовує `const`. Для `const T` rvalue приймає лише конструктор копіювання.

Параметр `p` у `f4` не може збігтися з місцем результату, тому повертається переміщенням — без жодного `std::move` у коді. Аргумент `T()` створюється одразу в параметрі, а для `a` потрібна копія.

`decltype(t)` для імені дає оголошений тип `T`, а `decltype((t))` — тип lvalue-виразу, тобто `T&`.

**Перевірено:** вивід `|M|C|M|CM|` (GCC 16, Clang 21). Типи `f5()` і версії без дужок — `static_assert`.

**Типова помилка:** `return std::move(t);` «для швидкості».
--- sources
[Лекція 29, «RVO i move()»], [Лекція 29, «const rvalue reference»], https://en.cppreference.com/w/cpp/language/copy_elision, https://en.cppreference.com/w/cpp/language/decltype, https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines (F.48)

=== q123
topic: Фундаментальні типи та перетворення
lecture: 16
level: 3
kind: Мідтерм · спільний тип, пріоритет, дійсні числа
root: 11
weight: 1.0
--- show
short h = 7;
auto a = h + h;
auto b = 7 / 2 * 2.0;
auto c = 2.0 * 7 / 2;
auto d = true ? 1 : 2.5;
auto e = 5 & 3 == 3;
auto g = ~0u;
--- code
#include <climits>
#include <iostream>
#include <type_traits>
int main() {
    short h = 7;
    auto a = h + h;
    auto b = 7 / 2 * 2.0;
    auto c = 2.0 * 7 / 2;
    auto d = true ? 1 : 2.5;
    auto e = 5 & 3 == 3;
    auto g = ~0u;
    static_assert(std::is_same_v<decltype(a), int>);
    static_assert(std::is_same_v<decltype(b), double>);
    static_assert(std::is_same_v<decltype(c), double>);
    static_assert(std::is_same_v<decltype(d), double>);
    static_assert(std::is_same_v<decltype(e), int>);
    static_assert(std::is_same_v<decltype(g), unsigned>);
    std::cout << a << ' ' << b << ' ' << c << ' ' << d << ' ' << e << ' ' << g << ' ';
    float f = 0.1f;
    double x = 0.1;
    double y = 0.2;
    std::cout << (f == 0.1) << (f == 0.1f) << (x + y == 0.3) << ' ';
    unsigned top = UINT_MAX;
    std::cout << top + 1 << ' ';
    std::cout << static_cast<int>(-2.9) << ' ' << static_cast<int>(static_cast<unsigned char>(300)) << ' ' << static_cast<bool>(0.3);
}
--- expect
14 6 7 1 1 4294967295 010 0 -2 44 1
--- prompt
Вважайте, що `short` має 16 бітів, `int` і `unsigned` — 32 біти, дійсні типи відповідають IEEE 754.

{{CODE}}

**А.** Заповніть таблицю.

| Змінна | Тип | Значення |
|---|---|---|
| `a` |  |  |
| `b` |  |  |
| `c` |  |  |
| `d` |  |  |
| `e` |  |  |
| `g` |  |  |

**Б.** Чому `b` і `c` різні? Як компілятор розставив дужки у виразі для `e`?
**В.** `float f = 0.1f;`. Чому `f == 0.1` дає `false`? Як порівнювати результати обчислень з дійсними числами?
**Г.** Порівняйте `INT_MAX + 1` і `UINT_MAX + 1`. Який результат гарантує стандарт у кожному випадку?
**Д.** Вкажіть результат або «UB»: `static_cast<int>(-2.9)`, `static_cast<unsigned char>(300)`, `static_cast<bool>(0.3)`, `static_cast<int>(1e12)`.
--- answer
А: a — int, 14; b — double, 6; c — double, 7; d — double, 1; e — int, 1; g — unsigned, 4294967295. Б: операції виконуються зліва направо: у b спершу цілочислове 7 / 2 = 3, у c уже перше множення дає double. e — це 5 & (3 == 3), тобто 5 & 1. В: 0.1 не має точного двійкового запису; f зберігає його з точністю float, а літерал 0.1 — double, і після перетворення f на double значення різні. Порівнювати модуль різниці з допустимою похибкою. Г: INT_MAX + 1 — UB (знакове переповнення); UINT_MAX + 1 — рівно 0, арифметика за модулем 2^32. Д: -2 (дробова частина відкидається); 44 (300 mod 256); true; UB — значення не вміщується в int.
--- explain
**Чому.** Тип кожної операції визначають лише її власні операнди, а не те, що стоїть далі у виразі. Тому `7 / 2` нічого не знає про `2.0`.

Тернарний оператор має **один** тип для обох гілок. Спільний для `int` і `double` — `double`, навіть якщо обрано `1`.

Порівняння має вищий пріоритет за `&`, `^` і `|` — це історична особливість C.

**Перевірено:** вивід `14 6 7 1 1 4294967295 010 0 -2 44 1` (GCC 16, Clang 21, UBSan). Типи — `static_assert`. `INT_MAX + 1` і `static_cast<int>(1e12)` не запускалися: це UB.

**Типова помилка:** для `a` вказати `short`, для `d` — `int`.
--- sources
[Лекція 16, «Коротко про перетворення типів»], https://en.cppreference.com/w/cpp/language/implicit_conversion, https://en.cppreference.com/w/cpp/language/operator_precedence, https://en.cppreference.com/w/cpp/language/operator_other (умовний оператор)

=== q124
topic: Ініціалізація: агрегати, звуження
lecture: 28, 13, 06
level: 3
kind: Мідтерм · ініціалізатори полів, структуровані прив'язки, статичні змінні
root: 23
weight: 1.0
--- show
struct Cfg {
    int port = 80;
    int retries = port * 2;
    bool log;
};
int next() {
    static int n = 10;
    return ++n;
}
--- code
#include <iostream>
#include <string>
struct Cfg {
    int port = 80;
    int retries = port * 2;
    bool log;
};
int next() {
    static int n = 10;
    return ++n;
}
int main() {
    Cfg a{};
    Cfg b{.port = 10};
    Cfg c{1, 2, true};
    std::cout << a.port << ',' << a.retries << ',' << a.log << ' ' << b.port << ',' << b.retries << ',' << b.log << ' ' << c.port << ',' << c.retries << ',' << c.log << ' ';
    auto [p, r, l] = b;
    p = 99;
    std::cout << b.port << ' ';
    auto& [p2, r2, l2] = b;
    p2 = 99;
    std::cout << b.port << ',' << b.retries << ' ';
    (void)r;
    (void)l;
    (void)r2;
    (void)l2;
    int x = next();
    int y = next();
    std::cout << x << y << ' ';
    std::string s(3, 'a');
    std::string t{3, 'a'};
    std::cout << s.size() << t.size();
}
--- expect
80,160,0 10,20,0 1,2,1 10 99,20 1112 32
--- cases
ok|Cfg x{.port = 10};
ok|Cfg x{.port = 1, .log = true};
err|Cfg x{.log = true, .port = 1};
err|Cfg x(.port = 1);
err|Cfg x{1, 2, true, 4};
--- prompt
{{CODE}}

**А.** Вкажіть значення полів `port`, `retries`, `log` для `Cfg a{};`, `Cfg b{.port = 10};` і `Cfg c{1, 2, true};`. Чому `b.retries` не дорівнює 160?
**Б.** Які оголошення синтаксично некоректні й чому?
1. `Cfg x{.port = 1, .log = true};`
2. `Cfg x{.log = true, .port = 1};`
3. `Cfg x{1, 2, true, 4};`

**В.** `b` має `port` 10. Чому дорівнює `b.port` після `auto [p, r, l] = b; p = 99;`? А після `auto& [p, r, l] = b; p = 99;`?
**Г.** Які значення повернуть два послідовні виклики `next()`? Коли саме ініціалізується `n`? Чи безпечно це, якщо першими її одночасно викличуть два потоки?
**Д.** Яку довжину мають `std::string s(3, 'a');` і `std::string t{3, 'a'};`?
--- answer
А: a — 80, 160, false; b — 10, 20, false; c — 1, 2, true. Ініціалізатор retries обчислюється для конкретного об'єкта, коли port уже дорівнює 10. Б: 2 — порядок позначених полів має збігатися з порядком оголошення; 3 — значень більше, ніж полів. 1 — коректне. В: 10: auto прив'язує імена до копії; 99: auto& — до самого b. Г: 11 і 12; n ініціалізується один раз, коли виконання вперше проходить через оголошення; так, з C++11 ініціалізація статичної локальної змінної потокобезпечна (а от ++n — ні). Д: 3 і 2: у {} перевагу має конструктор зі списком символів, тому t містить символ з кодом 3 і 'a'.
--- explain
**Чому.** Поля агрегата ініціалізуються по черзі, в порядку оголошення. Для пропущеного поля береться його власний ініціалізатор, а якщо його немає — `{}`, тобто нуль. Тому ініціалізатор може спиратися на попередні поля.

Структурована прив'язка створює один прихований об'єкт, а `p`, `r`, `l` — імена його частин. `auto` робить цей об'єкт копією, `auto&` — посиланням.

**Перевірено:** вивід `80,160,0 10,20,0 1,2,1 10 99,20 1112 32` (GCC 16, Clang 21, ASan/UBSan). Варіанти з пункту Б скомпільовано окремо.

**Типова помилка:** у пункті В вважати, що прив'язка завжди змінює оригінал.
--- sources
[Лекція 28, «Structured Bindings – структуровані прив’язки, C++17»], [Лекція 28, «Designated Initializers (DRAFT!) – C++20»], [Лекція 06, «Статичні локальні змінні»], https://en.cppreference.com/w/cpp/language/aggregate_initialization, https://en.cppreference.com/w/cpp/language/structured_binding, https://en.cppreference.com/w/cpp/language/storage_duration

=== q125
topic: Виключення і RAII
lecture: 18
level: 3
kind: Мідтерм · try-блок конструктора, порядок знищення, terminate
root: 2
weight: 1.0
--- show
struct Part {
    char id;
    explicit Part(char c) : id(c) {
        if (c == 'X') {
            throw std::runtime_error("part");
        }
        print('+', id);
    }
    ~Part() {
        print('-', id);
    }
};
struct Unit {
    Part a;
    Part b;
    Unit() try : a('A'), b('X') {
        print("body");
    } catch (const std::runtime_error&) {
        print("handler");
    }
    ~Unit() {
        print("~Unit");
    }
};
int main() {
    Part first('F');
    try {
        Unit u;
        print("made");
    } catch (const std::exception&) {
        print("main");
    }
}
--- code
#include <iostream>
#include <stdexcept>
#include <type_traits>
template <typename... Ts>
void print(Ts... xs) {
    (std::cout << ... << xs) << ' ';
}
struct Part {
    char id;
    explicit Part(char c) : id(c) {
        if (c == 'X') {
            throw std::runtime_error("part");
        }
        print('+', id);
    }
    ~Part() {
        print('-', id);
    }
};
struct Unit {
    Part a;
    Part b;
    Unit() try : a('A'), b('X') {
        print("body");
    } catch (const std::runtime_error&) {
        print("handler");
    }
    ~Unit() {
        print("~Unit");
    }
};
int main() {
    Part first('F');
    try {
        Unit u;
        print("made");
    } catch (const std::exception&) {
        print("main");
    }
    static_assert(std::is_nothrow_destructible_v<Part>);
}
--- expect
+F +A -A handler main -F
--- prompt
`print(...)` виводить аргументи підряд і пробіл після кожного виклику.

{{CODE}}

**А.** Запишіть точний вивід програми.
**Б.** Обробник у `Unit()` не має `throw;`. Чому все одно виводиться `main`, а `made` — ні?
**В.** Чи можна в цьому обробнику прочитати `a.id`? Навіщо тоді try-блок конструктора?
**Г.** Деструктор `Part` кидає виключення назовні під час звичайного виходу з блоку. Чи спрацює `catch` у `main`? Що зміниться з `noexcept(false)`?
--- answer
А: +F +A -A handler main -F. Б: якщо конструктор не завершився, об'єкта немає, тож «проковтнути» виключення не можна: у кінці обробника try-блока конструктора воно автоматично кидається далі. В: ні: поля вже знищено до входу в обробник, звернення до них — UB. Обробник придатний, щоб записати повідомлення в журнал або замінити виключення іншим. Г: ні: деструктори неявно noexcept, тому викликається std::terminate. З noexcept(false) виключення вийде назовні й буде перехоплене, але якщо це станеться під час розкручування стека через інше виключення — знову std::terminate.
--- explain
**Чому.** Поле `a` створено, `b` кинуло. Знищується лише `a`, і це відбувається **до** обробника. `~Unit` не викликається: тіло конструктора не виконалося.

Звичайний `catch` завершує обробку виключення. Обробник try-блока конструктора — виняток із цього правила: інакше виклик `Unit u;` мав би дати об'єкт, якого не існує.

**Перевірено:** вивід `+F +A -A handler main -F` (GCC 16, Clang 21, ASan/UBSan). Те, що деструктор `Part` неявно `noexcept`, — `static_assert`.

**Типова помилка:** написати `handler` перед `-A`.
--- sources
[Лекція 18, «Function try-blocks»], [Лекція 18, «Try-blocks конструкторів»], [Лекція 18, «noexcept — C++11»], https://en.cppreference.com/w/cpp/language/try (try-блок функції), https://en.cppreference.com/w/cpp/language/destructor

=== q126
topic: Карта пам'яті
lecture: 05, 21, 31
level: 3
kind: Мідтерм · скільки блоків у купі
root: 20
weight: 2.0
--- show
std::string title{L1};                                   // глобальний
void work() {
    static std::vector<int> cache{1, 2, 3};              // (1)
    std::string local{L2};                               // (2)
    std::vector<std::string> rows;
    rows.reserve(2);                                     // (3)
    rows.push_back(title);                               // (4)
    rows.push_back(std::move(local));                    // (5)
    std::vector<std::string> names{L3, L4};              // (6)
    auto p = std::make_shared<std::vector<int>>(3);      // (7)
    auto q = p;                                          // (8)
    std::array<int, 3> arr{};                            // (9)
    // тут
}
--- code
#include <array>
#include <cstdlib>
#include <iostream>
#include <memory>
#include <new>
#include <string>
#include <utility>
#include <vector>
int blocks = 0;
int live = 0;
void* operator new(std::size_t n) {
    ++blocks;
    ++live;
    return std::malloc(n);
}
void operator delete(void* p) noexcept {
    if (p != nullptr) {
        --live;
    }
    std::free(p);
}
void operator delete(void* p, std::size_t) noexcept {
    ::operator delete(p);
}
constexpr const char* L1 = "the first literal, longer than any small buffer";
constexpr const char* L2 = "the second literal, longer than any small buffer";
constexpr const char* L3 = "the third literal, longer than any small buffer";
constexpr const char* L4 = "the fourth literal, longer than any small buffer";
std::string title{L1};
int out[9];
int at_end = 0;
void work() {
    blocks = 0;
    static std::vector<int> cache{1, 2, 3};
    out[0] = std::exchange(blocks, 0);
    std::string local{L2};
    out[1] = std::exchange(blocks, 0);
    std::vector<std::string> rows;
    rows.reserve(2);
    out[2] = std::exchange(blocks, 0);
    rows.push_back(title);
    out[3] = std::exchange(blocks, 0);
    rows.push_back(std::move(local));
    out[4] = std::exchange(blocks, 0);
    std::vector<std::string> names{L3, L4};
    out[5] = std::exchange(blocks, 0);
    auto p = std::make_shared<std::vector<int>>(3);
    out[6] = std::exchange(blocks, 0);
    auto q = p;
    out[7] = std::exchange(blocks, 0);
    std::array<int, 3> arr{};
    (void)arr;
    out[8] = std::exchange(blocks, 0);
    at_end = live;
}
int main() {
    live = 1;
    work();
    int after = live;
    for (int x : out) {
        std::cout << x;
    }
    std::cout << ' ' << at_end << ' ' << after;
}
--- expect
111105200 10 2
--- prompt
`L1`–`L4` — довгі рядкові літерали (SSO не використовується), вирівнювання й службові дані самої купи не враховуйте. Оптимізатор нічого не прибрав. `work()` викликано з `main()` уперше.

{{CODE}}

**А.** Скільки **нових** блоків у купі виділяє кожна з інструкцій (1)–(9)? Для (6) врахуйте й тимчасові об'єкти.
**Б.** Скільки блоків у купі живе в точці «тут» (разом із буфером `title`)?
**В.** Вкажіть область пам'яті (Stack, Heap, BSS/Data, ReadOnly Data) для: об'єкта `cache`; чисел `1, 2, 3`, якими володіє `cache`; об'єкта `rows[0]`; символів `rows[0]`; об'єкта `std::vector<int>`, на який вказує `p`; самого `p`; елементів `arr`; літерала `L3`.
**Г.** Скільки з цих блоків лишиться після виходу з `work()`? Чиї вони?
**Д.** Чому (4) виділяє блок, а (5) — ні?
--- answer
А: 1, 1, 1, 1, 0, 5, 2, 0, 0. Для (6): два тимчасові рядки списку ініціалізації (2), блок на два std::string (1) і буфери їхніх копій (2). Для (7): спільний блок «контрольний блок + вектор» і блок чисел. Б: 10: title, cache, буфер колишнього local (тепер rows[1]), блок rows, копія title, 3 блоки names, 2 блоки p. В: cache — BSS/Data; числа — Heap; rows[0] — Heap; його символи — Heap (інший блок); вектор — Heap; p — Stack; arr — Stack; L3 — ReadOnly Data. Г: 2: буфери title і cache — об'єктів зі статичним часом життя. Д: title — lvalue, копія отримує власний буфер; std::move(local) віддає вже наявний буфер, і rows[1] бере лише вказівник.
--- explain
**Чому.** Рахуйте за правилом: один власник динамічних даних — один блок. `std::vector<std::string>` із двома довгими рядками — це 1 + 2 блоки.

Список у (6) — це тимчасовий масив `const std::string[2]`. Перемістити з нього не можна (він `const`), тому вектор **копіює** рядки, а тимчасові буфери потім звільняються. Тому нових блоків 5, а живих після інструкції — 3.

`std::make_shared` об'єднує керований об'єкт і контрольний блок в одне виділення. `q = p` лише збільшує лічильник.

**Перевірено:** вивід `111105200 10 2` (GCC 16, Clang 21, ASan): виділення на кожну інструкцію, кількість живих блоків у точці «тут» і після виходу. Підраховано власним `operator new`.

**Типова помилка:** для (6) відповісти 3 або 2, для (7) — 1.
--- sources
[Лекція 05, «Вираз new та оператор new»], [Лекція 21, «capacity — 1»], [Лекція 28, «initializer_list<T>»], https://en.cppreference.com/w/cpp/memory/shared_ptr/make_shared, https://en.cppreference.com/w/cpp/utility/initializer_list

=== q127
topic: Перевантаження та constexpr
lecture: 07, 17, 11
level: 3
kind: Мідтерм · шаблон проти функції, приховування імен, ref-кваліфікатори
root: 7
weight: 1.0
--- show
void f(int) {
    print('i');
}
void f(double) {
    print('d');
}
template <typename T>
void f(T) {
    print('t');
}
namespace inner {
void f(double) {
    print('n');
}
void test() {
    f(1);
}
}
struct Text {
    void get() & {
        print('L');
    }
    void get() const & {
        print('C');
    }
    void get() && {
        print('R');
    }
};
--- code
#include <iostream>
#include <utility>
void print(char c) {
    std::cout << c;
}
void f(int) {
    print('i');
}
void f(double) {
    print('d');
}
template <typename T>
void f(T) {
    print('t');
}
namespace inner {
void f(double) {
    print('n');
}
void test() {
    f(1);
}
}
struct Text {
    void get() & {
        print('L');
    }
    void get() const & {
        print('C');
    }
    void get() && {
        print('R');
    }
};
int main() {
    f(1);
    f(1.5f);
    f('a');
    f(nullptr);
    f<>(1);
    std::cout << ' ';
    inner::test();
    std::cout << ' ';
    Text t;
    const Text c;
    t.get();
    c.get();
    Text().get();
    std::move(t).get();
    std::move(c).get();
}
--- expect
itttt n LCRRC
--- prompt
`print(c)` виводить один символ.

{{CODE}}

**А.** Що виведе кожен виклик: `f(1)`, `f(1.5f)`, `f('a')`, `f(nullptr)`, `f<>(1)`? Для `f(1.5f)` поясніть, чому не обрано `f(double)`.
**Б.** Що виведе `inner::test()`? Чому `f(int)`, який підходить точно, не розглядається? Як його повернути до розгляду, не змінюючи виклику?
**В.** `Text t; const Text c;`. Що виведуть `t.get()`, `c.get()`, `Text().get()`, `std::move(t).get()`, `std::move(c).get()`?
**Г.** Із `Text` прибрали метод `get() const &`. Які з п'яти викликів пункту В стануть синтаксично некоректними?
--- answer
А: i, t, t, t, t. Для 1.5f шаблон дає точний збіг f(float), а f(double) потребує підвищення float → double. Б: n: пошук імені зупиняється на найближчому просторі імен, де є f; зовнішні f приховано. Додати в inner: using ::f;. В: L, C, R, R, C. Г: c.get() і std::move(c).get(): обидва методи, що лишилися, вимагають неконстантного об'єкта.
--- explain
**Чому.** Спершу компілятор збирає кандидатів за іменем, потім порівнює перетворення. Звичайна функція перемагає шаблон лише тоді, коли перетворення **однаково добрі**, як у `f(1)`. Для `float`, `char` і `nullptr` шаблон точніший. Запис `f<>(1)` прямо вимагає шаблон.

Пошук імен не дивиться на типи. Тому ближчий `f(double)` ховає кращий `f(int)`.

Останній виклик має тип `const Text&&`. Метод `&&` вимагає неконстантного об'єкта, а `const &` приймає все.

**Перевірено:** вивід `itttt n LCRRC` (GCC 16, Clang 21).

**Типова помилка:** для `f('a')` вказати `f(int)`: так було б без шаблону.
--- cases
ok|struct Q {\n    void get() & {\n    }\n    void get() && {\n    }\n};\nQ t;\nconst Q c{};\n(void)t;\n(void)c;\nt.get();
err|struct Q {\n    void get() & {\n    }\n    void get() && {\n    }\n};\nQ t;\nconst Q c{};\n(void)t;\n(void)c;\nc.get();
ok|struct Q {\n    void get() & {\n    }\n    void get() && {\n    }\n};\nQ t;\nconst Q c{};\n(void)t;\n(void)c;\nQ().get();
ok|struct Q {\n    void get() & {\n    }\n    void get() && {\n    }\n};\nQ t;\nconst Q c{};\n(void)t;\n(void)c;\nstd::move(t).get();
err|struct Q {\n    void get() & {\n    }\n    void get() && {\n    }\n};\nQ t;\nconst Q c{};\n(void)t;\n(void)c;\nstd::move(c).get();
--- sources
[Лекція 07, «Вибір перевантажених функцій»], [Лекція 07, «Пошук кандидатів для перевантаження»], [Лекція 11, «Перевантаження за константністю та l/r-valueness»], https://en.cppreference.com/w/cpp/language/overload_resolution, https://en.cppreference.com/w/cpp/language/unqualified_lookup

=== q128
topic: Препроцесор
lecture: 08
level: 3
kind: Мідтерм · момент розгортання, NDEBUG, захист заголовків
root: 26
weight: 1.0
--- show
#define STEP 1
#define NEXT STEP + 1
#undef STEP
#define STEP 5
int x = NEXT * 2;

#define LEVEL 0
#if defined(LEVEL) && LEVEL > 0
int mode = 1;
#elif defined(LEVEL)
int mode = 2;
#else
int mode = 3;
#endif
--- code
#define NDEBUG
#include <cassert>
#include <iostream>
#define STEP 1
#define NEXT STEP + 1
#undef STEP
#define STEP 5
int x = NEXT * 2;
#define LEVEL 0
#if defined(LEVEL) && LEVEL > 0
int mode = 1;
#elif defined(LEVEL)
int mode = 2;
#else
int mode = 3;
#endif
#define LOG(fmt, ...) count(fmt __VA_OPT__(,) __VA_ARGS__)
template <typename... Ts>
int count(Ts...) {
    return sizeof...(Ts);
}
int main() {
    int n = 0;
    assert(++n > 0);
    std::cout << x << mode << n << ' ' << LOG("a") << LOG("a", 1, 2);
}
--- expect
720 13
--- cases
err|struct Vec {\n    int x;\n};\nstruct Vec {\n    int x;\n};
--- prompt
{{CODE}}

**А.** Чому дорівнює `x`? У що розгортається `NEXT * 2`? Чому `NEXT` «побачив» нове значення `STEP`?
**Б.** Чому дорівнює `mode`? Що було б, якби замість `#define LEVEL 0` написали `#define LEVEL`, а умови лишили ті самі?
**В.** Дано `int n = 0;` і `assert(++n > 0);`. Чому дорівнює `n`, якщо програму зібрано з `-DNDEBUG`? Сформулюйте правило.
**Г.** У двох різних заголовках `vec.h` і `mat.h` випадково однаковий захист `#ifndef GEOMETRY_H`. Файл включає обидва. Що станеться? А якщо захисту немає зовсім і `vec.h` включено двічі?
**Д.** Чим `static_assert` кращий за `assert` там, де його можна застосувати?
--- answer
А: 7; 5 + 1 * 2. Тіло макроса зберігається як текст і розгортається в місці використання, а тоді STEP уже 5. Б: 2. З порожнім LEVEL перша умова перетвориться на && > 0 — помилка препроцесора. В: 0: assert розгортається в порожню дію разом з аргументом. У assert не можна писати виразів із побічними ефектами. Г: уміст другого заголовка буде пропущено, і його оголошення «зникнуть»: помилка виникне в місці використання. Без захисту — повторне визначення тих самих класів, порушення ODR, помилка компіляції. Д: перевіряє під час компіляції, не залежить від NDEBUG і нічого не коштує під час виконання.
--- explain
**Чому.** Директива `#define` не обчислює нічого. Вона запам'ятовує послідовність лексем, а підстановка відбувається на кожному вживанні з **поточними** визначеннями. Дужок у `NEXT` немає, тому множення захоплює лише `1`.

**Перевірено:** вивід `720 13` (GCC 16, Clang 21): `x`, `mode`, `n` з `NDEBUG`; далі кількість аргументів макроса з `__VA_OPT__`. Повторне визначення класу не компілюється.

**Типова помилка:** `x = 4`, тобто взяти значення `STEP` на момент `#define NEXT`.
--- sources
[Лекція 08, «Прості макроси»], [Лекція 08, «Макрос assert»], [Лекція 08, «Умовна компіляція»], [Лекція 08, «static_assert»], https://en.cppreference.com/w/cpp/preprocessor/replace, https://en.cppreference.com/w/cpp/error/assert

=== q129
topic: Вказівники й масиви
lecture: 04
level: 2
kind: Опитування · арифметика вказівників, стан після операції
root: 0
weight: 0.5
--- show
int a[5] = {10, 20, 30, 40, 50};
int* p = a + 1;
int x = *p++;
int y = *++p;
int z = (*p)++;
auto d = p - a;
--- code
#include <iostream>
void show(int arr[5]) {
    std::cout << (sizeof(arr) == sizeof(int*));
}
int main() {
    int a[5] = {10, 20, 30, 40, 50};
    int* p = a + 1;
    int x = *p++;
    int y = *++p;
    int z = (*p)++;
    auto d = p - a;
    std::cout << x << ' ' << y << ' ' << z << ' ' << d << ' ' << a[3] << ' ' << *p << ' ' << (p == &a[3]) << ' ' << 1[a] << ' ';
    std::cout << sizeof(a) << sizeof(p);
    show(a);
}
--- expect
20 40 40 3 41 41 1 20 2081
--- prompt
Платформа: x86-64. Інструкції виконуються послідовно.

{{CODE}}

**А.** Вкажіть значення `x`, `y`, `z`, `d` і `a[3]` після всіх інструкцій. На який елемент вказує `p`?
**Б.** Чому дорівнюють `sizeof(a)` і `sizeof(p)`? Чому всередині функції `void show(int arr[5])` вираз `sizeof(arr)` не дорівнює 20?
--- answer
А: x = 20, y = 40, z = 40, d = 3, a[3] = 41; p вказує на a[3]. Б: 20 і 8. Параметр int arr[5] насправді має тип int*, розмір у дужках ігнорується, тому sizeof(arr) = 8.
--- explain
**Чому.** `*p++` — це `*(p++)`: читаємо старий елемент і зсуваємо вказівник. `*++p` спершу зсуває, потім читає. `(*p)++` змінює **елемент**, а вказівник лишається на місці.

Різниця вказівників — це кількість елементів, а не байтів.

**Перевірено:** вивід `20 40 40 3 41 41 1 20 2081` (GCC 16, Clang 21, ASan/UBSan): також `p == &a[3]` і `1[a] == a[1]`.

**Типова помилка:** `z = 41` (значення виразу постфіксного `++` — старе) або `d = 12`.
--- sources
[Лекція 04, «Арифметика вказівників»], [Лекція 04, «Масиви і вказівники»], https://en.cppreference.com/w/cpp/language/operator_arithmetic, https://en.cppreference.com/w/cpp/language/array

=== q130
topic: Конкурентність
lecture: 18
level: 2
kind: Мідтерм · потік, передавання аргументів, гонитва даних
root: 0
weight: 1.0
--- show
void add(int& n, int k) {
    n += k;
}
int main() {
    int total = 0;
    std::thread t(add, total, 5);    // (I)
    t.join();                        // (II)
    print(total);
}
--- code
#include <atomic>
#include <functional>
#include <iostream>
#include <mutex>
#include <thread>
#include <vector>
void add(int& n, int k) {
    n += k;
}
int main() {
    int total = 0;
    std::thread t(add, std::ref(total), 5);
    t.join();
    std::cout << total << ' ';
    int guarded = 0;
    std::atomic<int> counter = 0;
    std::mutex m;
    {
        auto job = [&] {
            for (int i = 0; i < 10000; ++i) {
                {
                    std::lock_guard lock(m);
                    ++guarded;
                }
                ++counter;
            }
        };
        std::vector<std::thread> pool;
        pool.emplace_back(job);
        pool.emplace_back(job);
        for (auto& x : pool) {
            x.join();
        }
    }
    std::cout << guarded << ' ' << counter << ' ' << t.joinable();
}
--- expect
5 20000 20000 0
--- header
#include <functional>
#include <thread>
void add(int& n, int k) {
    n += k;
}
--- cases
err|int total = 0;\nstd::thread t(add, total, 5);\nt.join();
ok|int total = 0;\nstd::thread t(add, std::ref(total), 5);\nt.join();
--- prompt
{{CODE}}

**А.** Рядок (I) синтаксично некоректний. Чому? Запишіть мінімальне виправлення. Яке значення виведе програма після нього?
**Б.** Що станеться, якщо прибрати рядок (II)? Яку дію для потоку треба виконати до знищення об'єкта `std::thread`?
**В.** Два потоки по 10000 разів виконують `++counter` для спільної `int counter`. Чому результат може бути не 20000? Чи це лише «неточне число»? Назвіть два способи виправити.
**Г.** Чи є гонитва даних (data race)? Впишіть **так** або **ні**. Синхронізації немає.

| Два потоки одночасно | Гонитва? |
|---|---|
| обидва читають ту саму `int` |  |
| один пише, інший читає ту саму `int` |  |
| пишуть у `v[0]` і `v[1]` одного `std::vector<int>` |  |
| обидва виконують `++n` для `std::atomic<int> n` |  |
| обидва викликають `push_back` для одного `std::vector<int>` |  |
--- answer
А: std::thread копіює аргументи у власну пам'ять і передає функції rvalue, а int& до rvalue не прив'язується. std::thread t(add, std::ref(total), 5); виведе 5. Б: деструктор std::thread, який ще joinable(), викликає std::terminate. Треба join() або detach() (чи узяти std::jthread, який робить join сам). В: ++ — це читання, додавання й запис; потоки перекривають запис один одного. Формально це гонитва даних, тобто UB, а не просто неточність. std::mutex з std::lock_guard або std::atomic<int>. Г: ні; так; ні; ні; так.
--- explain
**Чому.** Копія за замовчуванням захищає від висячих посилань: потік може пережити змінну. Якщо посилання справді потрібне, `std::ref` робить це видимим у коді — і тоді за час життя `total` відповідаєте ви.

Гонитва виникає, коли два потоки звертаються до **тієї самої** комірки пам'яті, хоча б один пише і немає синхронізації. Різні елементи `std::vector<int>` — різні комірки. `push_back` змінює спільні поля вектора.

**Перевірено:** вивід `5 20000 20000 0` (GCC 16, Clang 21, ASan/UBSan): `std::ref`, лічильник під м'ютексом, атомарний лічильник, `joinable()` після `join`. Варіант без `std::ref` не компілюється. Версія з гонитвою не запускалася: це UB.

**Типова помилка:** «читання без м'ютекса безпечне, бо я ж не пишу». Якщо інший потік пише, це гонитва.
--- sources
[Лекція 18, «Взаємодія із багатопоточністю — C++11»] (окремої лекції про потоки серед матеріалів курсу немає, тема — із силабусу), https://en.cppreference.com/w/cpp/thread/thread/thread, https://en.cppreference.com/w/cpp/language/multithread, https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines (CP.2, CP.25)

=== q131
topic: Конкурентність
lecture: 18
level: 3
kind: Мідтерм · взаємне блокування, умовна змінна, атомарність
root: 0
weight: 1.0
--- show
struct Account {
    std::mutex m;
    int money = 100;
};
void transfer(Account& from, Account& to, int sum) {
    std::lock_guard a(from.m);      // (1)
    std::lock_guard b(to.m);        // (2)
    from.money -= sum;
    to.money += sum;
}
--- code
#include <atomic>
#include <condition_variable>
#include <iostream>
#include <mutex>
#include <queue>
#include <thread>
struct Account {
    std::mutex m;
    int money = 100;
};
void transfer(Account& from, Account& to, int sum) {
    std::scoped_lock lock(from.m, to.m);
    from.money -= sum;
    to.money += sum;
}
int main() {
    Account x;
    Account y;
    {
        std::thread t1([&] {
            for (int i = 0; i < 1000; ++i) {
                transfer(x, y, 1);
            }
        });
        std::thread t2([&] {
            for (int i = 0; i < 1000; ++i) {
                transfer(y, x, 1);
            }
        });
        t1.join();
        t2.join();
    }
    std::cout << x.money << y.money << ' ';
    std::mutex m;
    std::condition_variable cv;
    std::queue<int> q;
    int sum = 0;
    std::thread consumer([&] {
        for (int i = 0; i < 3; ++i) {
            std::unique_lock lock(m);
            cv.wait(lock, [&] { return !q.empty(); });
            sum += q.front();
            q.pop();
        }
    });
    for (int i = 1; i <= 3; ++i) {
        {
            std::lock_guard lock(m);
            q.push(i);
        }
        cv.notify_one();
    }
    consumer.join();
    std::cout << sum << ' ';
    {
        std::lock_guard{m};
        bool free_now = m.try_lock();
        std::cout << free_now;
        if (free_now) {
            m.unlock();
        }
    }
    {
        std::lock_guard keep{m};
        std::thread probe([&] {
            bool got = m.try_lock();
            std::cout << got;
            if (got) {
                m.unlock();
            }
        });
        probe.join();
    }
}
--- expect
100100 6 10
--- prompt
{{CODE}}

**А.** Один потік виконує `transfer(x, y, 1)`, інший — `transfer(y, x, 1)`. Опишіть порядок кроків (1) і (2), за якого програма зависне. Виправте тіло однією інструкцією.
**Б.** Споживач чекає на дані так: `std::unique_lock lock(m); if (q.empty()) { cv.wait(lock); } use(q.front());`. Назвіть дві причини, чому `if` — помилка. Запишіть правильний виклик `wait`.
**В.** Студент написав `std::lock_guard{m};` без імені змінної. Скільки часу м'ютекс буде захоплено?
**Г.** `std::atomic<int> n` спільний для двох потоків. Чи рівноцінні `++n;` і `n = n + 1;`? Чи є в другому варіанті гонитва даних?
--- answer
А: перший потік захопив x.m, другий — y.m; тепер перший чекає на y.m, другий — на x.m, і жоден не відпустить свого. std::scoped_lock lock(from.m, to.m); замість обох рядків. Б: можливе хибне пробудження без сповіщення; між сповіщенням і повторним захопленням м'ютекса дані може забрати інший споживач. cv.wait(lock, [&] { return !q.empty(); }); або цикл while. В: лише до кінця цієї ж інструкції: створюється тимчасовий об'єкт, і деструктор одразу звільняє м'ютекс. Далі код не захищено. Г: ні: ++n — одна неподільна операція, а n = n + 1 — окремі читання й запис, між якими інший потік може змінити n, тож оновлення губляться. Гонитви даних (UB) немає, є логічна помилка.
--- explain
**Чому.** Взаємне блокування виникає, коли потоки захоплюють ті самі м'ютекси в різному порядку. `std::scoped_lock` захоплює всі разом за алгоритмом, що його уникає. Другий спосіб — завжди дотримуватися одного порядку.

`wait` з предикатом — це той самий `while (!pred()) wait(lock);`. Умову перевіряють щоразу після пробудження й під захопленим м'ютексом.

**Перевірено:** вивід `100100 6 10` (GCC 16, Clang 21, ASan/UBSan): 2000 зустрічних переказів завершуються й зберігають суму; споживач отримує всі дані; після безіменного `lock_guard` м'ютекс вільний, а з іменованим — зайнятий.

**Типова помилка:** «атомарна змінна робить атомарним увесь вираз».
--- sources
[Лекція 18, «Взаємодія із багатопоточністю — C++11»] (окремої лекції про потоки серед матеріалів курсу немає, тема — із силабусу), https://en.cppreference.com/w/cpp/thread/scoped_lock, https://en.cppreference.com/w/cpp/thread/condition_variable/wait, https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines (CP.21, CP.42, CP.44)

=== q132
topic: Конкурентність
lecture: 18
level: 3
kind: Мідтерм · async, future і виключення між потоками
root: 0
weight: 1.0
--- show
int risky(int x) {
    if (x < 0) {
        throw std::invalid_argument("negative");
    }
    return x * 10;
}
auto a = std::async(std::launch::async, risky, 4);       // (1)
auto b = std::async(std::launch::async, risky, -1);      // (2)
auto c = std::async(std::launch::deferred, risky, 5);    // (3)
--- code
#include <chrono>
#include <future>
#include <iostream>
#include <stdexcept>
#include <thread>
int risky(int x) {
    if (x < 0) {
        throw std::invalid_argument("negative");
    }
    return x * 10;
}
int main() {
    auto a = std::async(std::launch::async, risky, 4);
    auto b = std::async(std::launch::async, risky, -1);
    auto c = std::async(std::launch::deferred, risky, 5);
    std::cout << a.get() << ' ';
    try {
        b.get();
        std::cout << "none";
    } catch (const std::invalid_argument&) {
        std::cout << "caught ";
    }
    std::cout << (c.wait_for(std::chrono::seconds(0)) == std::future_status::deferred) << c.get() << ' ';
    auto who = std::async(std::launch::deferred, [] { return std::this_thread::get_id(); });
    auto other = std::async(std::launch::async, [] { return std::this_thread::get_id(); });
    std::cout << (who.get() == std::this_thread::get_id()) << (other.get() == std::this_thread::get_id()) << ' ';
    std::cout << a.valid();
}
--- expect
40 caught 150 10 0
--- prompt
{{CODE}}

**А.** У якому потоці й коли виконається `risky` для (1) і для (3)?
**Б.** Де і коли програма дізнається про виключення з (2)? Що було б, якби `risky(-1)` запустили через `std::thread`?
**В.** Чи можна викликати `a.get()` двічі? Що поверне `a.valid()` після першого виклику? Який тип узяти, якщо результат потрібен кільком потокам?
**Г.** Студент хоче виконати дві задачі паралельно:
```cpp
std::async(std::launch::async, load, 1);
std::async(std::launch::async, load, 2);
```
Чому вони виконаються по черзі? Виправте.
--- answer
А: (1) — в окремому потоці, починаючи з моменту виклику; (3) — у потоці, який викличе c.get() або c.wait(), і лише тоді. Б: у місці b.get(): виключення зберігається у спільному стані й кидається там. Через std::thread воно вийшло б за межі функції потоку — std::terminate. В: ні: get() забирає результат, повторний виклик для непридатного future — UB (реалізації зазвичай кидають std::future_error). valid() поверне false. std::shared_future. Г: async повертає тимчасовий future, і його деструктор чекає на завершення задачі. Зберегти обидва: auto f1 = …; auto f2 = …; і потім get().
--- explain
**Чому.** `std::future` — канал для одного результату: значення **або** виключення. `get()` переміщує вміст назовні, тому вдруге забирати нічого.

Деструктор `future`, отриманого від `std::async` з `launch::async`, блокує — це особливість саме `async`. Якщо не дати об'єктові імені, чекання відбувається вже в кінці інструкції.

**Перевірено:** вивід `40 caught 150 10 0` (GCC 16, Clang 21, ASan/UBSan): результат (1), виключення з (2), стан `deferred` і результат (3), порівняння потоків для `deferred` та `async`, `valid()` після `get()`.

**Типова помилка:** шукати виключення навколо виклику `std::async`, а не навколо `get()`.
--- sources
[Лекція 18, «Взаємодія із багатопоточністю — C++11»] (окремої лекції про потоки серед матеріалів курсу немає, тема — із силабусу), https://en.cppreference.com/w/cpp/thread/async, https://en.cppreference.com/w/cpp/thread/future/get

=== q133
topic: Корутини
lecture: 35
level: 2
kind: Мідтерм · порядок виконання генератора
root: 0
weight: 1.0
--- show
gen<int> numbers(int n) {
    print("start");
    for (int i = 1; i <= n; ++i) {
        co_yield i * i;
    }
    print("end");
}
int main() {
    auto g = numbers(2);
    print("made");
    while (g.next()) {
        print(g.value());
    }
}
--- code
#include <coroutine>
#include <exception>
#include <iostream>
#include <type_traits>
#include <utility>
template <typename T>
void print(T x) {
    std::cout << x << ' ';
}
template <typename T, bool Lazy>
class basic_gen {
public:
    struct promise_type {
        T value{};
        basic_gen get_return_object() {
            return basic_gen(std::coroutine_handle<promise_type>::from_promise(*this));
        }
        auto initial_suspend() noexcept {
            if constexpr (Lazy) {
                return std::suspend_always{};
            } else {
                return std::suspend_never{};
            }
        }
        std::suspend_always final_suspend() noexcept {
            return {};
        }
        std::suspend_always yield_value(T v) {
            value = v;
            return {};
        }
        void return_void() {
        }
        void unhandled_exception() {
            std::terminate();
        }
    };
    explicit basic_gen(std::coroutine_handle<promise_type> h) : h_(h) {
    }
    basic_gen(basic_gen&& o) noexcept : h_(std::exchange(o.h_, nullptr)) {
    }
    ~basic_gen() {
        if (h_) {
            h_.destroy();
        }
    }
    bool next() {
        h_.resume();
        return !h_.done();
    }
    T value() const {
        return h_.promise().value;
    }
private:
    std::coroutine_handle<promise_type> h_;
};
template <bool Lazy>
basic_gen<int, Lazy> numbers(int n) {
    print("start");
    for (int i = 1; i <= n; ++i) {
        co_yield i * i;
    }
    print("end");
}
int main() {
    {
        auto g = numbers<true>(2);
        print("made");
        while (g.next()) {
            print(g.value());
        }
    }
    std::cout << '|';
    {
        auto g = numbers<false>(2);
        print("made");
        while (g.next()) {
            print(g.value());
        }
    }
}
--- expect
made start 1 4 end |start made 4 end 
--- prompt
`print(x)` виводить значення і пробіл. Тип `gen<int>`: `next()` викликає `resume()` і повертає `!done()`, `value()` повертає останнє значення `co_yield`. `initial_suspend()` повертає `std::suspend_always`.

{{CODE}}

**А.** Запишіть точний вивід програми.
**Б.** Що виведе та сама програма, якщо `initial_suspend()` повертатиме `std::suspend_never`? Яке значення буде втрачено?
**В.** За якою ознакою компілятор визначає, що `numbers` — співпрограма? Де живе змінна `i` між викликами `next()`?
**Г.** Навіщо `final_suspend()` повертає `std::suspend_always`, якщо генератор далі викликає `done()` і `destroy()`?
--- answer
А: made start 1 4 end. Б: start made 4 end: тіло доходить до першого co_yield ще під час виклику numbers(2), а перший next() уже просуває його далі — втрачено 1. В: у тілі є co_yield, co_await або co_return. У кадрі співпрограми, який зазвичай розміщується в купі. Г: щоб кадр не знищився сам одразу після завершення: інакше done() і destroy() звернулися б до звільненої пам'яті — UB.
--- explain
**Чому.** Виклик співпрограми створює кадр і об'єкт результату. Чи піде тіло далі одразу, вирішує `initial_suspend()`. Ліниве тіло починається лише з першого `resume()`, тому `made` виводиться раніше за `start`.

Кожен `co_yield` зберігає значення в `promise` і призупиняє функцію. Локальні змінні лишаються в кадрі, тож цикл продовжується з того самого місця.

У генераторі з лекції використано `suspend_never`, і його `begin()` спершу читає готове перше значення. Тому там нічого не губиться: інтерфейс інший.

**Перевірено:** вивід `made start 1 4 end |start made 4 end ` (GCC 16, Clang 21, ASan/UBSan): до риски — ліниве тіло, після — `suspend_never`.

**Типова помилка:** написати `start` першим, як для звичайної функції.
--- sources
[Лекція 35, «Типи, пов’язані з співпрограмами»], [Лекція 35, «Реалізація власного генератора»], [Лекція 35, «Що таке співпрограми»], https://en.cppreference.com/w/cpp/language/coroutines

=== q134
topic: Корутини
lecture: 35, 04
level: 3
kind: Мідтерм · час життя параметрів і кадру співпрограми
root: 0
weight: 1.0
--- show
gen<char> by_ref(const std::string& s) {
    for (char c : s) {
        co_yield c;
    }
}
gen<char> by_value(std::string s) {
    for (char c : s) {
        co_yield c;
    }
}
--- code
#include <coroutine>
#include <exception>
#include <iostream>
#include <stdexcept>
#include <string>
#include <utility>
template <typename T>
class gen {
public:
    struct promise_type {
        T value{};
        std::exception_ptr error;
        gen get_return_object() {
            return gen(std::coroutine_handle<promise_type>::from_promise(*this));
        }
        std::suspend_always initial_suspend() noexcept {
            return {};
        }
        std::suspend_always final_suspend() noexcept {
            return {};
        }
        std::suspend_always yield_value(T v) {
            value = v;
            return {};
        }
        void return_void() {
        }
        void unhandled_exception() {
            error = std::current_exception();
        }
    };
    explicit gen(std::coroutine_handle<promise_type> h) : h_(h) {
    }
    gen(gen&& o) noexcept : h_(std::exchange(o.h_, nullptr)) {
    }
    ~gen() {
        if (h_) {
            h_.destroy();
        }
    }
    bool next() {
        h_.resume();
        if (h_.promise().error) {
            std::rethrow_exception(h_.promise().error);
        }
        return !h_.done();
    }
    T value() const {
        return h_.promise().value;
    }
private:
    std::coroutine_handle<promise_type> h_;
};
struct Mark {
    char c;
    explicit Mark(char x) : c(x) {
    }
    ~Mark() {
        std::cout << '~' << c;
    }
};
gen<char> by_ref(const std::string& s) {
    for (char c : s) {
        co_yield c;
    }
}
gen<char> by_value(std::string s) {
    for (char c : s) {
        co_yield c;
    }
}
gen<int> marked() {
    Mark a('a');
    co_yield 1;
    Mark b('b');
    co_yield 2;
}
gen<int> failing() {
    co_yield 1;
    throw std::runtime_error("inside");
}
int main() {
    std::string name = "xyz";
    auto r = by_ref(name);
    while (r.next()) {
        std::cout << r.value();
    }
    auto v = by_value(std::string("abc"));
    while (v.next()) {
        std::cout << v.value();
    }
    std::cout << ' ';
    {
        auto m = marked();
        m.next();
        std::cout << m.value();
    }
    std::cout << ' ';
    auto f = failing();
    f.next();
    try {
        f.next();
    } catch (const std::runtime_error& e) {
        std::cout << e.what();
    }
}
--- expect
xyzabc 1~a inside
--- prompt
`gen<T>` — ледачий генератор (`initial_suspend()` повертає `std::suspend_always`). Деструктор `gen` викликає `destroy()` для кадру.

{{CODE}}

**А.** Чи є UB в кожному випадку? Поясніть.
1. `auto g = by_ref(std::string("abc"));`, а в наступній інструкції `g.next();`
2. `auto g = by_value(std::string("abc"));`, а в наступній інструкції `g.next();`
3. `std::string name = "xyz"; auto g = by_ref(name); g.next();`

**Б.** Співпрограма створює локальний об'єкт `a`, виконує `co_yield 1;`, далі має створити `b`. Споживач забрав одне значення і знищив генератор. Чи викличуться деструктори `a` і `b`?
**В.** Чому `gen` не повинен мати неявного конструктора копіювання? Що треба написати замість нього?
**Г.** Тіло кинуло виключення після першого `co_yield`. Який метод `promise_type` його отримає? Як передати його споживачеві?
--- answer
А: 1 — так: у кадрі збережено лише посилання, тимчасовий рядок знищується в кінці інструкції. 2 — ні: параметр за значенням переміщується в кадр і живе разом з ним. 3 — ні, доки name живе довше за генератор. Б: ~a — так, destroy() знищує все, що живе в кадрі в точці призупинення; ~b — ні, бо b ще не створено. В: копія скопіювала б дескриптор, і два деструктори викликали б destroy() для одного кадру — UB. Заборонити копіювання, визначити переміщення, що обнуляє джерело: h_(std::exchange(o.h_, nullptr)). Г: unhandled_exception(). Зберегти std::current_exception() у promise, а в next() після resume() викликати std::rethrow_exception.
--- explain
**Чому.** Під час виклику параметри копіюються або переміщуються в кадр. Для посилання копіюється саме посилання, а не об'єкт. У звичайній функції тимчасовий аргумент живе до кінця виклику, і цього досить. Співпрограма повертає керування раніше, ніж закінчує роботу.

Генератор — власник ресурсу (кадру), тому для нього діють ті самі правила, що й для `std::unique_ptr`.

**Перевірено:** вивід `xyzabc 1~a inside` (GCC 16, Clang 21, ASan/UBSan без помилок і витоків): випадки 3 і 2, дострокове знищення кадру, передане споживачеві виключення. Випадок 1 не запускався: це UB.

**Типова помилка:** «`const std::string&` продовжує життя тимчасового рядка». Параметр-посилання цього не робить.
--- sources
[Лекція 35, «Реалізація власного генератора»], [Лекція 35, «Типи, пов’язані з співпрограмами»], [Лекція 04, «Dangling reference та продовження часу життя»], https://en.cppreference.com/w/cpp/language/coroutines, https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines (CP.51, CP.53)

=== q135
topic: Фундаментальні типи та перетворення
lecture: 16
level: 2
kind: Мідтерм · таблиця тип/значення, гарантії розмірів
root: 11
weight: 1.0
--- show
int a = -4;
unsigned int b = 3;
auto x = a * b;
auto y = 9 / 4;
auto z = 9 / 4.0f;
auto c = 'A' + 1;
bool f = 0.5;
--- code
#include <iostream>
#include <type_traits>
int main() {
    int a = -4;
    unsigned int b = 3;
    auto x = a * b;
    auto y = 9 / 4;
    auto z = 9 / 4.0f;
    auto c = 'A' + 1;
    bool f = 0.5;
    static_assert(std::is_same_v<decltype(x), unsigned int>);
    static_assert(std::is_same_v<decltype(y), int>);
    static_assert(std::is_same_v<decltype(z), float>);
    static_assert(std::is_same_v<decltype(c), int>);
    static_assert(sizeof(unsigned char) == 1 && sizeof(short) <= sizeof(int));
    std::cout << x << ' ' << y << ' ' << z << ' ' << c << ' ' << f << ' ' << (a < static_cast<int>(b)) << (static_cast<unsigned>(a) < b);
}
--- expect
4294967284 2 2.25 66 1 10
--- prompt
Вважайте, що `unsigned int` має 32 біти, а `'A'` — код 65.

{{CODE}}

**А.** Для кожної змінної вкажіть тип і значення.

| Змінна | Тип | Значення |
|---|---|---|
| `x` |  |  |
| `y` |  |  |
| `z` |  |  |
| `c` |  |  |
| `f` |  |  |

**Б.** Чому `x` не дорівнює −12? Поясніть, як отримано значення.
**В.** Позначте **Г** (гарантовано стандартом) або **П** (може залежати від платформи).

| Твердження | Г / П |
|---|---|
| `sizeof(unsigned char) == 1` |  |
| `sizeof(long) == 8` |  |
| `sizeof(short) <= sizeof(int)` |  |
| `sizeof(int*) == 8` |  |

**Г.** Який результат виразу `a < b`? Чому?
--- answer
А: x — unsigned int, 4294967284; y — int, 2; z — float, 2.25; c — int, 66; f — bool, true. Б: int і unsigned int мають однаковий ранг, тому a перетворюється на unsigned int: 2^32 − 4. Множення виконується за модулем 2^32: −12 стає 2^32 − 12. В: Г, П, Г, П. Г: false: a знову перетворюється на unsigned int і стає 4294967292, а це більше за 3.
--- explain
**Чому.** Перед арифметичною дією операнди зводять до спільного типу. За однакового рангу перемагає беззнаковий. Це не переповнення `int`: беззнакова арифметика завжди визначена.

`9 / 4` — цілочислове ділення. У `9 / 4.0f` спільний тип — `float`, а не `double`: літерал має суфікс `f`. `char` у додаванні підвищується до `int`. Будь-яке ненульове число дає `true`.

**Перевірено:** вивід `4294967284 2 2.25 66 1 10` (GCC 16, Clang 21, UBSan). Типи — `static_assert`. Передостання цифра — порівняння як `int`, остання — як `unsigned`.

**Типова помилка:** для `c` написати `char` і `'B'`, для `z` — `double`.
--- sources
[Лекція 16, «Коротко про перетворення типів»], https://en.cppreference.com/w/cpp/language/usual_arithmetic_conversions, https://en.cppreference.com/w/cpp/language/types

=== q136
topic: Динамічна пам'ять і розумні вказівники
lecture: 05, 31
level: 2
kind: Мідтерм · сценарій (I)–(IV)
root: 12
weight: 1.0
--- show
double* raw = new double(2.5);
auto first = std::make_shared<int>(10);
auto second = first;
std::weak_ptr<int> view = second;
auto solo = std::make_unique<int>(20);
int* peek = solo.get();
first = std::make_shared<int>(30);       // (I)
second.reset();                          // (II)
solo = std::make_unique<int>(40);        // (III)
delete raw;                              // (IV)
--- code
#include <iostream>
#include <memory>
struct Num {
    static inline int live = 0;
    int v;
    explicit Num(int x) : v(x) {
        ++live;
    }
    ~Num() {
        --live;
        std::cout << '~' << v;
    }
};
int main() {
    double* raw = new double(2.5);
    auto first = std::make_shared<Num>(10);
    auto second = first;
    std::weak_ptr<Num> view = second;
    auto solo = std::make_unique<Num>(20);
    first = std::make_shared<Num>(30);
    std::cout << first->v << first.use_count() << second->v << second.use_count() << (view.lock() != nullptr) << ' ';
    second.reset();
    std::cout << (view.lock() != nullptr) << ' ';
    solo = std::make_unique<Num>(40);
    std::cout << solo->v << ' ';
    delete raw;
    std::cout << Num::live << ' ';
}
--- expect
3011011 ~100 ~2040 2 ~40~30
--- prompt
**Довідка.** `unique_ptr` — єдиний власник. `shared_ptr` — спільне володіння, об'єкт знищується з останнім власником. `weak_ptr` не володіє; `lock()` створює власника, якщо об'єкт ще живий. `get()` повертає звичайний вказівник без передавання володіння. Результати викликів `lock()` не зберігаються.

Інструкції виконуються послідовно.

{{CODE}}

**А.** Хто володіє числами 10 і 30 після (I)? Чому дорівнює `use_count()` для `first` і `second`?
**Б.** Чи поверне `view.lock()` непорожній вказівник після (I)? А після (II)? Поясніть обидва результати.
**В.** Чи можна розіменувати `peek` після (III)? Чи змінилася б відповідь, якби замість (III) стояло `auto other = std::move(solo);`?
**Г.** Чому дорівнює `raw` після (IV)? Чи треба окремо звільняти пам'ять через `peek`?
--- answer
А: числом 10 володіє second, числом 30 — first; обидва use_count() дорівнюють 1. Б: після (I) — так: у 10 ще є власник second. Після (II) — ні: зник останній власник, число знищено. В: ні: присвоєння знищило 20, яким володів solo, і peek висячий. З std::move — можна: об'єкт лишився на місці, змінився лише власник. Г: raw зберігає стару адресу, delete її не обнуляє; вказівник висячий, розіменовувати його — UB. Ні: peek нічим не володіє, число 20 уже знищив solo; delete peek — повторне звільнення, UB.
--- explain
**Чому.** Присвоєння `shared_ptr` робить дві дії: відпускає старий об'єкт і бере новий. Число 10 після цього втратило одного власника з двох. `weak_ptr` стежить за **об'єктом**, а не за змінною `first`, тому не «перемикається» на 30.

Присвоєння `unique_ptr` знищує попередній об'єкт. Переміщення об'єкт не чіпає.

**Перевірено:** вивід `3011011 ~100 ~2040 2 ~40~30` (GCC 16, Clang 21, ASan/UBSan), де числа замінено класом, який повідомляє про знищення: 10 зникає на (II), 20 — на (III). Висячі вказівники не розіменовувалися.

**Типова помилка:** «після (I) `view.lock()` дасть 30, бо `first` тепер там».
--- sources
[Лекція 05, «Вираз new та оператор new»], https://en.cppreference.com/w/cpp/memory/shared_ptr/operator%3D, https://en.cppreference.com/w/cpp/memory/weak_ptr/lock, https://en.cppreference.com/w/cpp/memory/unique_ptr/operator%3D

=== q137
topic: Карта пам'яті
lecture: 04–05
level: 2
kind: Мідтерм · карта пам'яті
root: 20
weight: 2.0
mm: 1
--- show
int total;
long limits[2] = {5, 9};
const char* motto = "keep it simple";
std::vector<int> pool{4, 8, 12};
void audit() {
    static double rate = 0.5;
    std::string note{"a long note inside audit()"};
    // ... стан пам'яті тут
}
int main() {
    int count;
    std::array<int, 3> arr{1, 2, 3};
    int* one = new int(6);
    std::string* text = new std::string{"a long string created by new"};
    audit();
}
--- code
#include "where.h"
#include <array>
#include <iostream>
#include <string>
#include <vector>
int total;
long limits[2] = {5, 9};
const char* motto = "keep it simple";
std::vector<int> pool{4, 8, 12};
const char* seg_rate = "?";
const char* seg_note = "?";
const char* seg_chars = "?";
void audit() {
    static double rate = 0.5;
    std::string note{"a long note inside audit()"};
    seg_rate = where(&rate);
    seg_note = where(&note);
    seg_chars = where(note.data());
}
int main() {
    int count;
    where_stack_ref = &count;
    std::array<int, 3> arr{1, 2, 3};
    int* one = new int(6);
    std::string* text = new std::string{"a long string created by new"};
    audit();
    std::cout << where(&total) << ';' << where(limits) << ';' << where(&motto) << ';' << where(motto) << ';' << where(&pool) << ';' << where(pool.data()) << ';';
    std::cout << seg_rate << ';' << seg_note << ';' << seg_chars << ';';
    std::cout << where(&count) << ';' << where(arr.data()) << ';' << where(&one) << ';' << where(one) << ';' << where(&text) << ';' << where(text) << ';' << where(text->data()) << ';';
    std::cout << where(reinterpret_cast<const void*>(&audit)) << ';';
    delete one;
    delete text;
}
--- expect
BSS;Data;Data;ReadOnly Data;BSS;Heap;Data;Stack;Heap;Stack;Stack;Stack;Heap;Stack;Heap;Heap;Text;
--- dnd
`total`|BSS
масив `limits`|Data
`motto` (сам вказівник)|Data
символи `"keep it simple"`|ReadOnly Data
об'єкт `pool`|BSS
числа 4, 8, 12|Heap
`rate`|Data
об'єкт `note`|Stack
символи `note`|Heap
`count`|Stack
числа 1, 2, 3 (масив `arr`)|Stack
`one` (сам вказівник)|Stack
число 6|Heap
`text` (сам вказівник)|Stack
об'єкт `std::string`, на який вказує `text`|Heap
символи цього рядка|Heap
машинний код `audit()`|Text
--- prompt
Є фрагмент програми зі змінними й об'єктами різних видів. Розглядаємо типову для Linux/ELF організацію адресного простору. SSO не використовується, оптимізатор нічого не прибрав. Сегменти: **Stack, Heap, BSS, Data, ReadOnly Data, Text**. Зобразіть стан під час виконання `audit()`, викликаної з `main()`.

{{CODE}}

На папері: кожен об'єкт чи окремо виділений блок — прямокутник; іменований об'єкт підпишіть його ім'ям; до безіменного блоку проведіть стрілку від об'єкта, який містить вказівник на нього.
--- answer
total — BSS; limits — Data; motto — Data, його символи — ReadOnly Data; об'єкт pool — BSS, числа 4, 8, 12 — Heap; rate — Data; об'єкт note — Stack, його символи — Heap; count, arr (разом з числами), one, text — Stack; число 6 — Heap; об'єкт std::string за text — Heap, його символи — інший блок у Heap; код audit() і main() — Text.
--- explain
**Чому.**
- Статичний час життя мають усі глобальні змінні й `rate`. Без ненульового початкового значення — BSS (`total`), з ним — Data (`limits`, `motto`, `rate`).
- `pool` конструюється до `main()` під час виконання: у файлі програми його місце нульове, тому об'єкт лежить у BSS. Якщо у відповіді стоїть Data, це зараховують: головне, що об'єкт статичний, а числа — у купі.
- `count` не ініціалізовано, але це локальна змінна, тому Stack, а не BSS.
- `std::array` зберігає елементи в собі, `std::vector` — в окремому блоці купи.
- За `text` стоять **два** блоки купи: сам `std::string` і буфер його символів.

**Перевірено:** програма друкує сегмент кожної адреси (GCC 16 і Clang 21, -O0, результат однаковий). Перевірка йшла на macOS, секції Mach-O зіставлено з ELF.

**Типова помилка:** провести стрілку від `text` одразу до символів, пропустивши об'єкт `std::string`.
--- sources
[Лекція 04, «Спеціалізовані масиви — C-стрічки»], [Лекція 05, «Керування динамічною памяттю»], [Лекція 06, «Статичні локальні змінні»] (окремого слайда про сегменти ELF у лекціях немає), https://en.cppreference.com/w/cpp/language/storage_duration

=== q138
topic: Класи та час життя
lecture: 11, 13, 18
level: 2
kind: Мідтерм · послідовність повідомлень, сценарій з виключенням
root: 1
weight: 2.0
--- show
struct Unit {
    char id;
    explicit Unit(char c) : id(c) {
        print("+", id);
    }
    Unit(const Unit& u) : id(u.id) {
        print("copy(", id, ")");
    }
    Unit& operator=(const Unit& u) {
        id = u.id;
        print("=", id);
        return *this;
    }
    ~Unit() {
        print("-", id);
    }
};
struct Panel {
    Unit head;
    Unit tail;
    Panel() : tail('T'), head('H') {
        print("P");
    }
    ~Panel() {
        print("~P");
    }
};
void take(Unit u) {
    print("take");
}
void demo() {
    Panel x;
    Unit p('M');
    take(p);
    Unit q('N');
    q = p;
}
--- code
#include <iostream>
#include <stdexcept>
bool fail = false;
template <typename... Ts>
void print(Ts... xs) {
    (std::cout << ... << xs) << ' ';
}
struct Unit {
    char id;
    explicit Unit(char c) : id(c) {
        if (fail && c == 'T') {
            throw std::runtime_error("tail");
        }
        print("+", id);
    }
    Unit(const Unit& u) : id(u.id) {
        print("copy(", id, ")");
    }
    Unit& operator=(const Unit& u) {
        id = u.id;
        print("=", id);
        return *this;
    }
    ~Unit() {
        print("-", id);
    }
};
struct Panel {
    Unit head;
    Unit tail;
    Panel() : tail('T'), head('H') {
        print("P");
    }
    ~Panel() {
        print("~P");
    }
};
void take(Unit) {
    print("take");
}
void demo() {
    Panel x;
    Unit p('M');
    take(p);
    Unit q('N');
    q = p;
}
int main() {
    demo();
    std::cout << '|';
    fail = true;
    try {
        demo();
    } catch (const std::runtime_error&) {
        print("caught");
    }
}
--- expect
+H +T P +M copy(M) take -M +N =M -M -M ~P -T -H |+H -H caught 
--- prompt
Конструктори й деструктори (окрім окремо зазначеного сценарію Г) не кидають виключень. Умовна `print(...)` виводить усі аргументи підряд, після кожного виклику — пробіл.

{{CODE}}

**А.** Запишіть послідовність повідомлень під час `demo()`.
**Б.** Чому поля `head` і `tail` створюються саме в такому порядку? У якому порядку вони знищуються?
**В.** Назвіть метод `Unit`, який спрацьовує для `take(p)`, і метод для `q = p`. Чому вони різні?
**Г.** В окремому сценарії конструктор `Unit('T')` кидає виключення до виведення повідомлення, а `demo()` викликано в `try` з відповідним `catch`. Які деструктори викличуться? Чи буде `~P`?
--- answer
А: +H +T P +M copy(M) take -M +N =M -M -M ~P -T -H. Б: порядок визначає оголошення полів у класі (head, потім tail), а не список ініціалізації; знищуються у зворотному порядку: tail, потім head. В: конструктор копіювання Unit(const Unit&) — параметр u ще не існує і створюється як копія; operator=(const Unit&) — q уже створено, змінюється наявний об'єкт. Г: лише деструктор head: -H. tail не завершив конструювання, Panel теж, тому ~P немає; p і q ще не створено.
--- explain
**Чому.** Спершу створюються поля, потім виконується тіло конструктора (`P`). Під час знищення навпаки: тіло деструктора (`~P`), потім поля.

Параметр за значенням — окремий об'єкт. Він живе до завершення виклику, тому `-M` з'являється одразу після `take`. Після присвоєння `q` має `id` `'M'`, отже, наприкінці виводиться `-M` двічі: для `q` і для `p`.

**Перевірено:** вивід `+H +T P +M copy(M) take -M +N =M -M -M ~P -T -H |+H -H caught` (GCC 16, Clang 21, ASan/UBSan); після риски — сценарій Г.

**Типова помилка:** написати `-N` для `q`: після присвоєння `id` уже інший.
--- sources
[Лекція 11, «Список ініціалізації»], [Лекція 11, «Деструктори»], [Лекція 18, «Синтаксис — 3»], https://en.cppreference.com/w/cpp/language/constructor, https://en.cppreference.com/w/cpp/language/destructor

=== q139
topic: Посилання, переміщення, forwarding
lecture: 04, 29
level: 2
kind: Мідтерм · посилання, виведення T, forward
root: 22
weight: 1.0
--- show
void use(const std::string&) {
    print("L");
}
void use(std::string&&) {
    print("R");
}
template <class T>
void relay(T&& x) {
    use(std::forward<T>(x));
    use(x);
}
void demo() {
    int k = 4;
    int& r = k;
    int copy = r;
    r = 9;
    const std::string c = "abc";
    std::string s = "xyz";
    relay(c);               // (1)
    relay(std::move(s));    // (2)
    relay(s + "!");         // (3)
}
--- code
#include <iostream>
#include <string>
#include <type_traits>
#include <utility>
void print(const char* t) {
    std::cout << t;
}
void use(const std::string&) {
    print("L");
}
void use(std::string&&) {
    print("R");
}
template <class T>
void relay(T&& x) {
    use(std::forward<T>(x));
    use(x);
    std::cout << std::is_same_v<T, const std::string&> << std::is_same_v<T, std::string> << std::is_same_v<decltype(x), std::string&&> << ' ';
}
int main() {
    int k = 4;
    int& r = k;
    int copy = r;
    r = 9;
    std::cout << k << copy << ' ';
    const std::string c = "abc";
    std::string s = "xyz";
    relay(c);
    relay(std::move(s));
    relay(s + "!");
}
--- expect
94 LL100 RL011 RL011 
--- prompt
Умовна `print(...)` виводить рядок без роздільників.

{{CODE}}

**А.** Чому дорівнюють `k` і `copy` після `r = 9;`?
**Б.** Що виведе кожен з викликів (1), (2), (3)?
**В.** Для (1) і (2) вкажіть виведений тип `T` і тип параметра `x` після підстановки. Чому вони різні?
**Г.** Чому `use(x)` у другому рядку `relay` завжди обирає ту саму версію? Чим небезпечний саме такий порядок рядків, якщо `use(std::string&&)` справді забирає вміст?
--- answer
А: k = 9, copy = 4. Б: (1) LL; (2) RL; (3) RL. В: (1) T = const std::string&, x має тип const std::string&: аргумент — lvalue, і const& && згортається в const&. (2) T = std::string, x має тип std::string&&: аргумент — rvalue. Г: x має ім'я, тому вираз x — lvalue, навіть якщо його тип — std::string&&. Після forward об'єкт міг віддати вміст, і другий use отримає рядок у невизначеному, хоч і придатному стані. forward має бути останнім використанням.
--- explain
**Чому.** `r` — друге ім'я для `k`, а `copy` — окрема змінна, яка взяла значення на момент ініціалізації.

Для параметра `T&&` компілятор запам'ятовує категорію аргументу в самому `T`: для lvalue там посилання, для rvalue — звичайний тип. `std::forward<T>` за цим типом відновлює категорію. `const` аргументу теж зберігається в `T`.

**Перевірено:** вивід `94 LL100 RL011 RL011` (GCC 16, Clang 21). Цифри після літер показують: `T` — `const std::string&`; `T` — `std::string`; `x` — `std::string&&`.

**Типова помилка:** для (2) написати `RR`, бо «`x` — rvalue-посилання».
--- sources
[Лекція 29, «Perfect forwarding»], [Лекція 29, «forward<>()»], [Лекція 04, «Посилання (lvalue references)»], https://en.cppreference.com/w/cpp/language/reference, https://en.cppreference.com/w/cpp/utility/forward

=== q140
topic: Ініціалізація: агрегати, звуження
lecture: 28, 13
level: 2
kind: Мідтерм · таблиця «синтаксично коректне? / значення»
root: 23
weight: 2.0
--- show
struct Order {
    int id;
    double price;
    bool paid;
};
struct Shelf {
    explicit Shelf(int n) : size(n) {
    }
    int size;
};
--- code
#include <iostream>
struct Order {
    int id;
    double price;
    bool paid;
};
struct Shelf {
    explicit Shelf(int n) : size(n) {
    }
    int size;
};
int main() {
    double b{};
    Order m{3, 1.5};
    Order z = {};
    Shelf x(4);
    Shelf y{4};
    unsigned char t = 300;
    std::cout << b << ' ' << m.id << ',' << m.price << ',' << m.paid << ' ' << z.id << ',' << z.price << ',' << z.paid << ' ';
    std::cout << x.size << y.size << ' ' << static_cast<int>(t);
}
--- expect
0 3,1.5,0 0,0,0 44 44
--- cases
ok|int a;
ok|double b{};
ok|Order m{3, 1.5};
ok|Order z = {};
ok|Shelf x(4);
ok|Shelf y{4};
err|Shelf q = 4;
err|Shelf w = {4};
err|unsigned char k{300};
ok|unsigned char t = 300;
--- prompt
Рядки розглядайте незалежно, всередині функції (автоматичні локальні змінні). Не читайте неініціалізованих значень. `unsigned char` має 8 бітів.

{{CODE}}

Заповніть таблицю. Якщо значення не визначене, поставте «–».

| Оголошення | Синтаксично коректне? | Значення змінної або її полів |
|---|---|---|
| `int a;` |  |  |
| `double b{};` |  |  |
| `Order m{3, 1.5};` |  |  |
| `Order z = {};` |  |  |
| `Shelf x(4);` |  |  |
| `Shelf y{4};` |  |  |
| `Shelf q = 4;` |  |  |
| `Shelf w = {4};` |  |  |
| `unsigned char k{300};` |  |  |
| `unsigned char t = 300;` |  |  |

**А.** Чим відрізняються `int a;` та `double b{};`? Чому читання `a` небезпечне?
**Б.** Чому для `Order` достатньо переліку значень, хоча конструктора немає? Що отримує поле, для якого значення не вказано?
**В.** Чому некоректне `Shelf w = {4};`, хоча `Shelf y{4};` коректне?
**Г.** Що таке звуження? Чому `k` і `t` поводяться по-різному?
--- answer
Таблиця: a — так, –; b — так, 0; m — так, id = 3, price = 1.5, paid = false; z — так, 0, 0, false; x — так, size = 4; y — так, size = 4; q — ні; w — ні; k — ні; t — так, 44. А: b ініціалізовано нулем, a не ініціалізовано взагалі; читати невизначене значення — UB. Б: Order — агрегат: немає оголошених конструкторів і закритих полів, тож значення йдуть у поля по порядку. Пропущене поле ініціалізується порожнім {} — тут false. В: = {4} — копіювальна ініціалізація списком, вона не може використати explicit-конструктор; {4} без = — пряма. Г: перетворення, яке може втратити значення: 300 не вміщується в unsigned char. Фігурні дужки його забороняють, а запис з = дозволяє: 300 mod 256 = 44.
--- explain
**Чому.** Вирішальними є дві незалежні ознаки: чи є `=` (тоді `explicit` заважає) і чи є `{}` (тоді заборонено звуження).

Порожні дужки `{}` завжди дають визначене значення: нулі для простих типів і полів агрегата.

**Перевірено:** вивід `0 3,1.5,0 0,0,0 44 44` (GCC 16, Clang 21). Кожен рядок таблиці окремо скомпільовано обома з `-pedantic-errors`; для `t` вони лише попереджають.

**Типова помилка:** вважати `t` некоректним: заборона діє лише для `{}`.
--- sources
[Лекція 28, «Види ініціалізації – шпаргалка»], [Лекція 13, «explicit-конструктори»], https://en.cppreference.com/w/cpp/language/list_initialization, https://en.cppreference.com/w/cpp/language/aggregate_initialization

=== q141
topic: Шаблони
lecture: 17
level: 2
kind: Мідтерм · таблиця «коректно? / T / значення», інстанціювання
root: 24
weight: 2.0
--- show
template <class T>
T at_least(T value, T low) {
    return value < low ? low : value;
}
template <class T, std::size_t N>
struct Row {
    T cells[N];
    T last() const {
        return cells[N - 1];
    }
};
auto a = at_least(2, 6);             // (1)
auto b = at_least(2.5, 6);           // (2)
auto c = at_least<int>(2.9, 1);      // (3)
Row<int, 3> x{{1, 2, 3}};
Row<long, 3> y{{1, 2, 3}};
--- code
#include <cstddef>
#include <iostream>
#include <type_traits>
template <class T>
T at_least(T value, T low) {
    return value < low ? low : value;
}
template <class T, std::size_t N>
struct Row {
    T cells[N];
    T last() const {
        return cells[N - 1];
    }
};
struct Plain {
    int v;
};
int main() {
    auto a = at_least(2, 6);
    auto b = at_least<double>(2.5, 6);
    double raw = 2.9;
    auto c = at_least<int>(raw, 1);
    static_assert(std::is_same_v<decltype(a), int>);
    static_assert(std::is_same_v<decltype(b), double>);
    static_assert(std::is_same_v<decltype(c), int>);
    static_assert(!std::is_same_v<Row<int, 3>, Row<long, 3>>);
    Row<int, 3> x{{1, 2, 3}};
    std::cout << a << b << c << x.last();
}
--- expect
6623
--- cases
ok|auto a = at_least(2, 6);
err|auto b = at_least(2.5, 6);
ok|auto c = at_least<int>(2.9, 1);
ok|auto b = at_least(2.5, 6.0);
err|Row<int, 3> x{{1, 2, 3}};\nRow<long, 3> y{{1, 2, 3}};\nx = y;
err|std::size_t n = 3;\nRow<int, n> r{};
ok|constexpr std::size_t n = 3;\nRow<int, n> r{};
err|auto p = at_least(Plain{1}, Plain{2});
--- prompt
Розгляньте виклики (1)–(3) незалежно.

{{CODE}}

**А.** Заповніть таблицю.

| | Синтаксично коректно? | `T` | Значення |
|---|---|---|---|
| (1) |  |  |  |
| (2) |  |  |  |
| (3) |  |  |  |

**Б.** Чому (2) не компілюється? Запропонуйте два різні виправлення.
**В.** Чи однаковий тип мають `x` і `y`? Чи можна написати `x = y;`?
**Г.** Чому `std::size_t n = 3; Row<int, n> r{};` синтаксично некоректне? Яке одне слово це виправить?
**Д.** Що таке інстанціювання шаблону? Коли саме компілятор виявить помилку у виклику `at_least(Plain{1}, Plain{2})`, якщо `struct Plain { int v; };`?
--- answer
А: (1) так, int, 6; (2) ні, T не виводиться, –; (3) так, int, 2. Б: з першого аргументу T = double, з другого T = int — суперечність, а неявних перетворень під час виведення немає. Виправити: at_least<double>(2.5, 6); at_least(2.5, 6.0); або шаблон з двома параметрами типу. В: ні: Row<int, 3> і Row<long, 3> — різні, не пов'язані між собою класи; присвоїти не можна. Г: аргумент шаблону має бути відомий під час компіляції, а n — звичайна змінна; constexpr (або const). Д: породження компілятором конкретної функції чи класу з шаблону для заданих аргументів. Під час компіляції, коли тіло інстанціюється для T = Plain: для Plain немає operator<.
--- explain
**Чому.** Виведення аналізує кожен аргумент окремо й вимагає однакової відповіді. Коли `T` задано явно, виводити нічого не треба, і до аргументів застосовуються звичайні перетворення: у (3) `2.9` стає `2`.

Шаблон — це не клас і не функція, а заготовка. Об'єкти під час виконання створює вже інстанційований клас.

**Перевірено:** вивід `6623` (GCC 16, Clang 21): (1), виправлений (2), (3) і `x.last()`. Типи — `static_assert`. Усі коректні й некоректні рядки скомпільовано окремо.

**Типова помилка:** «інстанціювання — це створення об'єкта класу».
--- sources
[Лекція 17, «Шаблони»], https://en.cppreference.com/w/cpp/language/template_argument_deduction, https://en.cppreference.com/w/cpp/language/function_template

=== q142
topic: Перевантаження та constexpr
lecture: 07, 27
level: 2
kind: Мідтерм · таблиця «перевантаження або причина некоректності»
root: 25
weight: 2.0
--- show
constexpr int area(int side) {
    return side * side;
}
int area(long side) {
    return static_cast<int>(side) + 100;
}
int n = 5;
short s = 3;
constexpr int a = area(6);       // (1)
int b = area(n);                 // (2)
int c = area(s);                 // (3)
constexpr int d = area(6L);      // (4)
auto e = area(6.0f);             // (5)
--- code
#include <iostream>
constexpr int area(int side) {
    return side * side;
}
int area(long side) {
    return static_cast<int>(side) + 100;
}
int main() {
    int n = 5;
    short s = 3;
    constexpr int a = area(6);
    int b = area(n);
    int c = area(s);
    int d = area(6L);
    int e = area(static_cast<int>(6.0f));
    std::cout << a << ' ' << b << ' ' << c << ' ' << d << ' ' << e;
}
--- expect
36 25 9 106 36
--- cases
ok|constexpr int a = area(6);
ok|int n = 5;\nint b = area(n);
ok|short s = 3;\nint c = area(s);
err|constexpr int d = area(6L);
ok|int d = area(6L);
err|auto e = area(6.0f);
err|int n = 5;\nconstexpr int g = area(n);
--- prompt
Розгляньте оголошення (1)–(5) незалежно.

{{CODE}}

**А.** Вкажіть обране перевантаження (або причину некоректності) і значення змінної, якщо оголошення синтаксично коректне.

| | Перевантаження / причина | Значення |
|---|---|---|
| (1) |  |  |
| (2) |  |  |
| (3) |  |  |
| (4) |  |  |
| (5) |  |  |

**Б.** Чи зобов'язане обчислення (2) відбутися під час компіляції? А (1)? Чому?
**В.** Чому (4) некоректне, хоча `6L` відоме під час компіляції? Чи стане воно коректним без слова `constexpr` ліворуч, і яке тоді значення?
**Г.** Чому (5) неоднозначне? Чи допомагає тут те, що одна з функцій — `constexpr`? Запишіть виправлення.
--- answer
А: (1) area(int), 36; (2) area(int), 25; (3) area(int), 9; (4) обрано area(long), але вона не constexpr; (5) неоднозначний виклик. Б: (2) — ні: n не є константним виразом, а constexpr-функція лише може обчислюватися під час компіляції. (1) — так: цього вимагає constexpr-змінна. В: вибір перевантаження не враховує, де вжито результат: 6L точно збігається з long, а виклик не-constexpr функції — не константний вираз. Без constexpr — коректно, 106. Г: float → int і float → long — перетворення однакового рангу, жодне не краще. Ні, constexpr на вибір не впливає. area(static_cast<int>(6.0f)).
--- explain
**Чому.** Спершу компілятор обирає функцію лише за типами аргументів. І тільки потім перевіряє, чи годиться обрана функція для константного виразу.

`short → int` — це підвищення (promotion), і воно краще за перетворення `short → long`. Для `float` підвищення є лише до `double`, а такої функції тут немає.

**Перевірено:** вивід `36 25 9 106 36` (GCC 16, Clang 21): (1)–(3), (4) без `constexpr`, виправлений (5). Некоректні рядки скомпільовано окремо.

**Типова помилка:** для (5) написати `area(int)`, бо «вона `constexpr`» або «`int` ближчий».
--- sources
[Лекція 07, «Вибір перевантажених функцій»], [Лекція 07, «Неоднозначності»], [Лекція 27, «constexpr-функції»], https://en.cppreference.com/w/cpp/language/overload_resolution, https://en.cppreference.com/w/cpp/language/constexpr

=== q143
topic: Виключення і RAII
lecture: 18
level: 2
kind: Мідтерм · точний вивід, розкручування стека
root: 2
weight: 1.0
--- show
struct Guard {
    char id;
    explicit Guard(char c) : id(c) {
    }
    ~Guard() {
        print(id);
    }
};
void step(char name, bool bad) {
    Guard g(name);
    if (bad) {
        throw std::invalid_argument("bad step");
    }
    print('.');
}
void run() {
    auto data = std::make_unique<int[]>(3);
    Guard r('R');
    step('a', false);
    step('b', true);
    step('c', false);
    print('E');
}
int main() {
    try {
        run();
        print('N');
    } catch (const std::logic_error&) {
        print('!');
    }
    print('M');
}
--- code
#include <iostream>
#include <memory>
#include <stdexcept>
#include <type_traits>
void print(char c) {
    std::cout << c;
}
struct Guard {
    char id;
    explicit Guard(char c) : id(c) {
    }
    ~Guard() {
        print(id);
    }
};
void step(char name, bool bad) {
    Guard g(name);
    if (bad) {
        throw std::invalid_argument("bad step");
    }
    print('.');
}
void run() {
    auto data = std::make_unique<int[]>(3);
    Guard r('R');
    step('a', false);
    step('b', true);
    step('c', false);
    print('E');
}
int main() {
    static_assert(std::is_base_of_v<std::logic_error, std::invalid_argument>);
    static_assert(!std::is_base_of_v<std::runtime_error, std::invalid_argument>);
    try {
        run();
        print('N');
    } catch (const std::logic_error&) {
        print('!');
    }
    print('M');
}
--- expect
.abR!M
--- prompt
`print(c)` виводить один символ, без роздільників. `std::invalid_argument` — нащадок `std::logic_error`.

{{CODE}}

**А.** Вкажіть точний вивід програми.
**Б.** Чому у виводі немає `c`, `E` і `N`? У якому порядку знищуються `g`, `r` і `data`?
**В.** Чи звільниться масив, яким володіє `data`? Коли саме — до чи після виведення `!`?
**Г.** Що буде, якщо обробник приймає `const std::runtime_error&`, а інших обробників немає?
--- answer
А: .abR!M. Б: step('c', …) і print('E') стоять після виклику, який кинув, а print('N') — після run(); виконання туди не повертається. Порядок: g (b), потім r, потім data — зворотний до створення. В: так: деструктор unique_ptr спрацьовує під час розкручування стека, тобто до входу в обробник і до !. Г: тип не підходить, бо invalid_argument не є нащадком runtime_error. Відповідного обробника немає — викликається std::terminate; чи розкрутиться стек перед цим, залежить від реалізації.
--- explain
**Чому.** Перший `step` завершується звичайно: `.`, потім деструктор `a`. Другий кидає: керування шукає обробник, а всі повністю створені локальні об'єкти на шляху до нього знищуються.

Тіло `catch` починає виконуватися лише після розкручування, тому `!` — після `b` і `R`. Далі програма йде за `try`-блоком.

**Перевірено:** вивід `.abR!M` (GCC 16, Clang 21, ASan без витоків). Родинні зв'язки класів виключень — `static_assert`.

**Типова помилка:** поставити `!` перед `b` і `R`.
--- sources
[Лекція 18, «Використання виключень»], [Лекція 18, «Ієрархії виключень»], https://en.cppreference.com/w/cpp/language/throw (розкручування стека), https://en.cppreference.com/w/cpp/error/invalid_argument

=== q144
topic: Препроцесор
lecture: 08
level: 2
kind: Мідтерм · розгортання макроса, #ifdef проти #if
root: 15
weight: 1.0
--- show
#define HALF(x) x / 2
#define TRACE 0
#ifdef TRACE
constexpr int level = 1;
#else
constexpr int level = 2;
#endif
int a = HALF(6 + 4);
--- code
#include <iostream>
#define HALF(x) x / 2
#define HALF1(x) (x) / 2
#define HALF2(x) ((x) / 2)
#define TRACE 0
#ifdef TRACE
constexpr int level = 1;
#else
constexpr int level = 2;
#endif
#if TRACE
constexpr int other = 1;
#else
constexpr int other = 2;
#endif
template <class T>
constexpr T twice(T x) {
    return x + x;
}
int main() {
    int a = HALF(6 + 4);
    int b = 100 / HALF1(10);
    int c = 100 / HALF2(10);
    int i = 5;
    int d = twice(i++);
    std::cout << a << ' ' << b << ' ' << c << ' ' << level << other << ' ' << d << i;
}
--- expect
8 5 20 12 106
--- prompt
{{CODE}}

**А.** Який вираз отримає компілятор після розгортання `HALF(6 + 4)`? Чому дорівнює `a`?
**Б.** Студент переписав макрос так: `#define HALF(x) (x) / 2`. Чому дорівнює `100 / HALF(10)`? Запишіть повністю правильний макрос.
**В.** Дано `#define TWICE(x) ((x) + (x))` і `int i = 5;`. Чому `TWICE(i++)` небезпечний, хоча дужок достатньо?
**Г.** Чому дорівнює `level`? А якщо замінити `#ifdef TRACE` на `#if TRACE`?
**Д.** Запишіть альтернативу для `TWICE` без макроса, яка обчислює аргумент один раз і працює для різних типів.
--- answer
А: 6 + 4 / 2; a = 8. Б: 100 / (10) / 2 = 5, а не 20: ділення виконується зліва направо. #define HALF(x) ((x) / 2). В: аргумент підставляється двічі: ((i++) + (i++)) — дві непослідовні зміни i в одному виразі, UB. Г: 1: #ifdef перевіряє лише, чи макрос визначено. Зі #if — 2, бо значення 0. Д: template <class T> constexpr T twice(T x) { return x + x; } або constexpr auto twice(auto x) { return x + x; }
--- explain
**Чому.** Препроцесор замінює текст і нічого не знає про пріоритет операторів. Тому потрібні дужки навколо кожного параметра **і** навколо всього виразу.

Від подвійного обчислення дужки не рятують. Функція обчислює аргумент один раз — під час передавання параметра.

**Перевірено:** вивід `8 5 20 12 106` (GCC 16, Clang 21): `a`; вираз з пункту Б з неповними й повними дужками; обидва значення з пункту Г; `twice(i++)` дає 10 і збільшує `i` до 6. `TWICE(i++)` не запускався: це UB.

**Типова помилка:** у пункті Г вважати, що `#ifdef` для значення 0 хибний.
--- sources
[Лекція 08, «Макроси з аргументами»], [Лекція 08, «Умовна компіляція»], https://en.cppreference.com/w/cpp/preprocessor/replace, https://en.cppreference.com/w/cpp/preprocessor/conditional
