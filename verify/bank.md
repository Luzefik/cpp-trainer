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
[Лекція 29, «Колапс посилань — посилання на посилання»], https://en.cppreference.com/w/cpp/language/reference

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
[Лекція 29, «Колапс посилань — посилання на посилання»], [Лекція 29, «Perfect forwarding»], https://en.cppreference.com/w/cpp/language/reference (forwarding references, reference collapsing), https://en.cppreference.com/w/cpp/utility/forward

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
