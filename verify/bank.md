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
topic: Шаблони
lecture: 17
level: 4
kind: Понад іспит · згортки, ледаче інстанціювання, CTAD
root: 24
weight: 2.0
--- show
template <typename... Ts>
auto sub_right(Ts... xs) {
    return (xs - ...);
}
template <typename... Ts>
auto sub_left(Ts... xs) {
    return (... - xs);
}
template <typename... Ts>
constexpr int count_ints() {
    return (0 + ... + std::is_same_v<Ts, int>);
}
template <typename... Ts>
void print_all(const Ts&... xs) {
    ((std::cout << xs << ','), ...);
}
template <typename T>
struct Box {
    T value;
    int get() const {
        return value;
    }
    void bad() {
        value.no_such_member();
    }
};
--- code
#include <iostream>
#include <type_traits>
template <typename... Ts>
auto sub_right(Ts... xs) {
    return (xs - ...);
}
template <typename... Ts>
auto sub_left(Ts... xs) {
    return (... - xs);
}
template <typename... Ts>
constexpr int count_ints() {
    return (0 + ... + std::is_same_v<Ts, int>);
}
template <typename... Ts>
void print_all(const Ts&... xs) {
    ((std::cout << xs << ','), ...);
}
template <typename T>
struct Box {
    T value;
    int get() const {
        return value;
    }
    void bad() {
        value.no_such_member();
    }
};
int main() {
    Box b{'a'};
    static_assert(std::is_same_v<decltype(b), Box<char>>);
    std::cout << sub_right(10, 4, 3) << ' ' << sub_left(10, 4, 3) << ' ' << count_ints<int, const int, int&, long, int>() << ' ' << b.get() << ' ';
    print_all(1, "ab", 'c');
    std::cout << '\n';
}
--- expect
9 3 2 97 1,ab,c,
--- cases
ok|Box<int> b{5};\nint x = b.get();
err|Box<int> b{5};\nb.bad();
err|@template struct Box<int>;
err|int x = sub_left();
ok|int x = count_ints<>();
--- prompt
{{CODE}}

**А.** Чому дорівнюють `sub_right(10, 4, 3)` і `sub_left(10, 4, 3)`? Запишіть, у що розгортається кожна згортка.
**Б.** Чому дорівнює `count_ints<int, const int, int&, long, int>()`? Що повертає `count_ints<>()` і чому `sub_left()` без аргументів не компілюється, а `count_ints<>()` — компілюється?
**В.** Що виведе `print_all(1, "ab", 'c')`? Чи гарантовано, що елементи виводяться саме в такому порядку? Чому?
**Г.** Рядки розгляньте незалежно. Які з них синтаксично коректні? Поясніть, чому другий і третій поводяться по-різному, хоча `int` не має члена `no_such_member`.
1. `Box<int> b{5}; int x = b.get();`
2. `Box<int> b{5}; b.bad();`
3. `template struct Box<int>;` (на рівні простору імен)

**Д.** Який тип має `b` в оголошенні `Box b{'a'};` і що поверне `b.get()`?
--- answer
А: 9 і 3: (10 - (4 - 3)) та ((10 - 4) - 3). Б: 2 — лише два елементи пакета точно дорівнюють int; count_ints<>() = 0, бо бінарна згортка має початкове значення 0; унарна згортка з мінусом для порожнього пакета некоректна (дозволено лише для &&, || і коми). В: 1,ab,c, — згортка з комою обчислює операнди зліва направо, тож порядок гарантовано. Г: 1 — коректно; 2 — ні; 3 — ні. Метод шаблону класу інстанціюється лише тоді, коли його використано, тому рядок 1 компілюється; виклик bad() і явне інстанціювання класу інстанціюють тіло bad() з int — помилка. Д: Box<char> (виведення аргументів шаблону класу для агрегату, C++20); get() поверне 97.
--- explain
**Чому.** Права згортка `(xs - ...)` групує справа: `10 - (4 - 3) = 9`; ліва `(... - xs)` — зліва: `(10 - 4) - 3 = 3`. Для порожнього пакета унарна згортка має значення лише для `&&` (`true`), `||` (`false`) і `,` (`void()`), тому `sub_left()` — помилка, а бінарна `(0 + ... + E)` просто дає `0`.

`std::is_same_v` порівнює типи точно: `const int` і `int&` — не `int`. Оператор кома гарантує порядок обчислення зліва направо, тому `print_all` виводить аргументи по черзі.

Шаблон класу інстанціює **оголошення** членів одразу, а **визначення** методів — лише за потреби. Явне інстанціювання `template struct Box<int>;` інстанціює всі методи, тож помилка в `bad()` стає видимою.

**Перевірено:** вивід `9 3 2 97 1,ab,c,`; рядок 1 компілюється, рядки 2 і 3, `sub_left()` — помилки в GCC і Clang.

**Типова помилка:** вважати, що `Box<int>` не скомпілюється взагалі, «бо в класі є `value.no_such_member()`», або що `(xs - ...)` і `(... - xs)` дають однаковий результат.
--- sources
[Лекція 17, «C++17 – fold expression»], [Лекція 17, «Види згорток»], [Лекція 17, «Явне інстанціювання»], https://en.cppreference.com/w/cpp/language/fold, https://en.cppreference.com/w/cpp/language/class_template#Implicit_instantiation, https://en.cppreference.com/w/cpp/language/class_template_argument_deduction

=== q72
topic: Спеціалізація та перевантаження шаблонів
lecture: 17
level: 4
kind: Понад іспит · спеціалізація функції не бере участі у виборі перевантаження
root: 24
weight: 1.0
--- show
template <typename T>
const char* f(T) {                 // (A)
    return "A";
}
template <typename T>
const char* f(T*) {                // (B)
    return "B";
}
template <>
const char* f<int*>(int*) {        // (C)
    return "C";
}
template <>
const char* f(double*) {           // (D)
    return "D";
}
template <typename T>
struct S {
    int extra = 7;
    static int id() {
        return 1;
    }
};
template <>
int S<char>::id() {                // (E)
    return 2;
}
--- code
#include <iostream>
template <typename T>
const char* f(T) {
    return "A";
}
template <typename T>
const char* f(T*) {
    return "B";
}
template <>
const char* f<int*>(int*) {
    return "C";
}
template <>
const char* f(double*) {
    return "D";
}
template <typename T>
struct S {
    int extra = 7;
    static int id() {
        return 1;
    }
};
template <>
int S<char>::id() {
    return 2;
}
namespace v2 {
template <typename T>
const char* f(T) {
    return "A";
}
template <typename T>
const char* f(T*) {
    return "B";
}
template <>
const char* f<int*>(int*) {
    return "C";
}
const char* f(int*) {
    return "N";
}
}
int main() {
    int i = 0;
    double d = 0;
    std::cout << f(&i) << f(&d) << f(i) << f<int*>(&i) << ' ' << S<char>::id() << S<int>::id() << S<char>{}.extra << ' ' << v2::f(&i) << v2::f<int*>(&i) << '\n';
}
--- expect
BDAC 217 NC
--- prompt
{{CODE}}

**А.** Спеціалізацією якого шаблону — (A) чи (B) — є (C)? А (D)? Поясніть, як компілятор це визначає.
**Б.** Дано `int i; double d;`. Що повернуть виклики? Для кожного вкажіть, який первинний шаблон обрано.

| Виклик | Результат |
|---|---|
| `f(&i)` |  |
| `f(&d)` |  |
| `f(i)` |  |
| `f<int*>(&i)` |  |

**В.** Чому `f(&i)` не повертає `"C"`, хоча (C) написано саме для `int*`? Як переписати (C), щоб `f(&i)` повертало `"C"`?
**Г.** До цього набору додали звичайну функцію `const char* f(int*) { return "N"; }`. Що тепер повернуть `f(&i)` і `f<int*>(&i)`?
**Д.** (E) — це спеціалізація методу, а не всього класу. Чому дорівнюють `S<char>::id()`, `S<int>::id()` і `S<char>{}.extra`? Чим це відрізняється від `template <> struct S<char> { static int id() { return 2; } };`?
--- answer
А: (C) — спеціалізація (A) з T = int*: у (B) параметр T* для f<int*> мав би тип int**. (D) — спеціалізація (B) з T = double: аргумент шаблону виводиться з double*, і (B) вужчий за (A). Б: "B", "D", "A", "C". В: у виборі перевантаження беруть участь лише первинні шаблони; для &i перемагає (B) як більш спеціалізований, і лише потім шукають спеціалізації (B) — (C) належить до (A), тому не враховується. Щоб f(&i) давало "C", напишіть template <> const char* f<int>(int*) (спеціалізація B) або звичайну функцію f(int*). Г: f(&i) — "N": за однакової відповідності нешаблонна функція краща; f<int*>(&i) — "C": явні аргументи шаблону виключають нешаблонну функцію. Д: 2, 1, 7. Спеціалізація методу зберігає решту класу (extra лишається), а повна спеціалізація класу — окремий клас: у ньому не було б extra.
--- explain
**Чому.** Компілятор обирає перевантаження в два кроки: спершу серед **первинних** шаблонів і звичайних функцій, потім — чи має обраний шаблон явну спеціалізацію для виведених аргументів. Явна спеціалізація функції не є окремим перевантаженням.

Для `&i`: (A) дає `T = int*`, (B) — `T = int`. Обидва точні, але (B) приймає лише вказівники, тобто вужчий, — він і перемагає. Його спеціалізації для `int` немає, тому результат `"B"`. (C) належить до (A) і тут не враховується.

Явний аргумент `f<int*>` для (B) дає параметр `int**`, з `int*` він не підходить, лишається (A) і його спеціалізація (C).

**Перевірено:** вивід `BDAC 217 NC` (GCC і Clang).

**Типова помилка:** «(C) написано для `int*`, отже `f(&i)` поверне C». Саме тому спеціалізацію функцій радять замінювати перевантаженням.
--- sources
[Лекція 17, «Часткова спеціалізація»], [Лекція 17, «Спеціалізація ніяк не пов’язана з вихідним шаблоном»], https://en.cppreference.com/w/cpp/language/template_specialization, https://en.cppreference.com/w/cpp/language/function_template#Function_template_overloading

=== q74
topic: Концепції
lecture: 33
level: 4
kind: Понад іспит · підсумовування обмежень, requires requires
root: 24
weight: 1.0
--- show
template <typename T>
concept Arith = std::is_arithmetic_v<T>;
template <typename T>
concept SignedArith = Arith<T> && std::is_signed_v<T>;

template <typename T> requires Arith<T>
const char* h(T) { return "arith"; }
template <typename T> requires SignedArith<T>
const char* h(T) { return "signed"; }

template <typename T> requires std::is_arithmetic_v<T>
const char* k(T) { return "1"; }
template <typename T> requires (std::is_arithmetic_v<T> && std::is_signed_v<T>)
const char* k(T) { return "2"; }

template <typename T>
concept Big = requires { requires sizeof(T) > 4; };
template <typename T>
concept Odd = requires { sizeof(T) > 4; };
template <typename T>
concept Sizable = requires(T t) {
    typename T::value_type;
    { t.size() } -> std::convertible_to<std::size_t>;
};
--- code
#include <array>
#include <concepts>
#include <iostream>
#include <string>
#include <type_traits>
template <typename T>
concept Arith = std::is_arithmetic_v<T>;
template <typename T>
concept SignedArith = Arith<T> && std::is_signed_v<T>;
template <typename T> requires Arith<T>
const char* h(T) { return "arith"; }
template <typename T> requires SignedArith<T>
const char* h(T) { return "signed"; }
template <typename T> requires std::is_arithmetic_v<T>
const char* k(T) { return "1"; }
template <typename T> requires (std::is_arithmetic_v<T> && std::is_signed_v<T>)
const char* k(T) { return "2"; }
template <typename T>
concept Big = requires { requires sizeof(T) > 4; };
template <typename T>
concept Odd = requires { sizeof(T) > 4; };
template <typename T>
concept Sizable = requires(T t) {
    typename T::value_type;
    { t.size() } -> std::convertible_to<std::size_t>;
};
int main() {
    std::cout << h(5) << ' ' << h(5u) << ' ' << h(2.0) << ' ' << k(5u) << ' ' << Big<char> << Odd<char> << Big<double> << ' ' << Sizable<std::string> << Sizable<std::array<int, 3>> << Sizable<int[3]> << '\n';
}
--- expect
signed arith signed 1 011 110
--- cases
err|const char* r = k(5);
ok|const char* r = k(5u);
err|const char* r = h("text");
ok|const char* r = h('x');
--- prompt
Вважайте, що `sizeof(char) == 1`, а `sizeof(double) == 8`.

{{CODE}}

**А.** Що повернуть `h(5)`, `h(5u)` і `h(2.0)`? Чому для `h(5)` неоднозначності немає, хоча обидві версії придатні?
**Б.** Чи синтаксично коректні виклики `k(5u)` і `k(5)`? Поясніть різницю з `h`, хоча умови в `k` записано «тими самими словами».
**В.** Чому дорівнюють `Big<char>`, `Odd<char>` і `Big<double>`? Що саме перевіряє рядок `sizeof(T) > 4;` усередині `requires { }`?
**Г.** Заповніть таблицю (так / ні) і для кожного «ні» вкажіть, яка вимога не виконана.

| Тип | `Sizable` |
|---|---|
| `std::string` |  |
| `std::array<int, 3>` |  |
| `int[3]` |  |

**Д.** Чи коректні `h('x')` і `h("text")`? Чому?
--- answer
А: "signed", "arith", "signed" — double теж знаковий тип (is_signed_v<double> == true). SignedArith<T> містить Arith<T> як складову, тому версія з SignedArith підсумовує першу й вужча за неї. Б: k(5u) — коректно, придатна лише перша; k(5) — неоднозначність: is_arithmetic_v<T> у двох місцях — це різні атомарні обмеження (різні вирази в коді), і компілятор не бачить, що одне містить інше. В: 0, 1, 1. Простий вираз у requires-виразі перевіряє лише, що вираз коректний, а не його значення; для перевірки значення потрібен вкладений requires. Г: так; так; ні — int[3] не має ні value_type, ні методу size(). Д: h('x') — коректно, "signed" (char на x86-64 Linux знаковий — залежить від платформи); h("text") — ні: const char* не арифметичний тип, жодна версія не придатна.
--- explain
**Чому.** Компілятор порівнює обмеження, розкладаючи їх на атомарні частини. Іменовану концепцію він розгортає, тому `SignedArith<T>` = `Arith<T> ∧ is_signed_v<T>` і видно, що вона включає `Arith<T>`. Два однакові на вигляд вирази `std::is_arithmetic_v<T>`, записані в різних місцях, — **різні** атомарні обмеження, тож для `k(5)` жодна версія не вужча.

`requires { sizeof(T) > 4; }` — це вимога «вираз має бути коректним», вона виконується для будь-якого повного типу. `requires { requires sizeof(T) > 4; }` справді обчислює умову.

**Перевірено:** вивід `signed arith signed 1 011 110`; `k(5)` і `h("text")` — помилки в GCC і Clang.

**Типова помилка:** для `h(2.0)` відповісти `"arith"`, вважаючи `double` «не знаковим», або вважати, що `Odd<char>` — `false`.
--- sources
[Лекція 33, «Впорядкування перевантажень за допомогою концепцій»], [Лекція 33, «Створення концепцій»], [Лекція 33, «Нюанси require-clause»], https://en.cppreference.com/w/cpp/language/constraints#Partial_ordering_of_constraints, https://en.cppreference.com/w/cpp/language/requires

=== q76
topic: Успадкування й поліморфізм
lecture: 14, 15
level: 4
kind: Понад іспит · множинне успадкування, перетворення вказівників, приховування
root: 0
weight: 1.0
--- show
struct A {
    int a = 1;
    virtual ~A() = default;
    virtual const char* who() const { return "A"; }
};
struct B {
    int b = 2;
    virtual ~B() = default;
    const char* name() const { return "B"; }
};
struct C : A, B {
    int c = 3;
    const char* who() const override { return "C"; }
    const char* name() const { return "Cn"; }
};
struct D : C {
    const char* who(int) const { return "D"; }
};
--- code
#include <iostream>
struct A {
    int a = 1;
    virtual ~A() = default;
    virtual const char* who() const { return "A"; }
};
struct B {
    int b = 2;
    virtual ~B() = default;
    const char* name() const { return "B"; }
};
struct C : A, B {
    int c = 3;
    const char* who() const override { return "C"; }
    const char* name() const { return "Cn"; }
};
struct D : C {
    const char* who(int) const { return "D"; }
};
int main() {
    C obj;
    A* pa = &obj;
    B* pb = &obj;
    A copy = obj;
    std::cout << (pb == &obj) << (static_cast<void*>(pb) == static_cast<void*>(&obj)) << (static_cast<void*>(pa) == static_cast<void*>(&obj)) << ' ';
    std::cout << pb->name() << ' ' << static_cast<C*>(pb)->name() << ' ' << dynamic_cast<A*>(pb)->who() << ' ' << copy.who() << ' ' << pa->who() << '\n';
}
--- expect
101 B Cn C A C
--- cases
err|D d;\nconst char* s = d.who();
ok|D d;\nconst char* s = d.C::who();
ok|D d;\nA& r = d;\nconst char* s = r.who();
err|C obj;\nB* pb = &obj;\nA* pa = static_cast<A*>(pb);
ok|C obj;\nB* pb = &obj;\nA* pa = dynamic_cast<A*>(pb);
--- prompt
Платформа: x86-64, Linux (Itanium C++ ABI). Дано `C obj; A* pa = &obj; B* pb = &obj; A copy = obj;`

{{CODE}}

**А.** Чому дорівнюють `pb == &obj`, `(void*)pb == (void*)&obj` і `(void*)pa == (void*)&obj`? Як одне й те саме порівняння може дати різні відповіді?
**Б.** Що повернуть `pb->name()`, `static_cast<C*>(pb)->name()`, `pa->who()` і `copy.who()`? Для кожного коротко поясніть, від чого залежить вибір функції.
**В.** Яке перетворення з `B*` в `A*` коректне: `static_cast<A*>(pb)` чи `dynamic_cast<A*>(pb)`? Що поверне `dynamic_cast<A*>(pb)->who()`? Чому `reinterpret_cast<A*>(pb)->who()` не можна вважати правильним?
**Г.** Дано `D d;`. Які рядки синтаксично коректні? Чому?
1. `d.who()`
2. `d.C::who()`
3. `A& r = d; r.who()`
--- answer
А: 1, 0, 1. Підоб'єкт B лежить у C не з нульовим зсувом; у pb == &obj вказівник &obj спершу перетворюється на B* (зі зсувом), тож адреси збігаються; після приведення до void* зсуву вже немає, і адреси різні. Підоб'єкт A стоїть першим — його адреса збігається з адресою obj. Б: "B" — name() не віртуальна, вибір за статичним типом B*; "Cn" — статичний тип тепер C*; "C" — who() віртуальна, викликається версія динамічного типу; "A" — copy відсічено до A, його динамічний тип A. В: static_cast — помилка: A і B не пов'язані успадкуванням; dynamic_cast виконує перехресне перетворення через повний об'єкт і повертає "C". reinterpret_cast не зсуває адресу: вийде вказівник на B-підоб'єкт, витлумачений як A — невизначена поведінка. Г: 1 — ні: who(int) у D приховує всі who з базових класів; 2 — так, кваліфіковане ім'я; 3 — так, пошук у A знаходить віртуальну who(), викликається C::who().
--- explain
**Чому.** Перетворення похідного на базовий вказівник **змінює адресу** на зсув підоб'єкта. Порівняння `pb == &obj` спершу зводить обидва операнди до `B*`, тому дає `true`. Після `static_cast<void*>` порівнюються сирі адреси: у Itanium ABI першою стоїть база A (зсув 0), B — після неї.

Невіртуальна функція обирається за **статичним** типом виразу, віртуальна — за **динамічним** типом об'єкта. `A copy = obj;` копіює лише A-частину (відсікання).

`dynamic_cast` уміє перехресне перетворення `B* → A*`, бо знає повний об'єкт з RTTI. Оголошення `who(int)` у D приховує ім'я `who` з баз, хоча сигнатура інша, — допомагає `using C::who;`.

**Перевірено:** вивід `101 B Cn C A C`; `d.who()` і `static_cast<A*>(pb)` — помилки в GCC і Clang.

**Типова помилка:** відповісти, що `pb == &obj` — `false`, «бо адреси різні», або що `pb->name()` поверне `"Cn"`.
--- sources
[Лекція 14, «Принцип підстановки»], [Лекція 14, «Зрізка»], [Лекція 15, «Як працюють віртуальні функції»], https://en.cppreference.com/w/cpp/language/dynamic_cast, https://en.cppreference.com/w/cpp/language/unqualified_lookup

=== q78
topic: Віртуальні функції та vtable
lecture: 15
level: 4
kind: Понад іспит · виклики в конструкторі, аргументи за замовчуванням, розмір
root: 21
weight: 2.0
--- show
struct Base {
    Base() { std::cout << "B:" << name() << ' '; }
    virtual ~Base() { std::cout << "~B:" << name() << ' '; }
    virtual const char* name() const { return "base"; }
    virtual void show(int x = 1) const { std::cout << "Bs" << x << ' '; }
    void call() const { show(); }
};
struct Derived : Base {
    std::string tag = "der";
    Derived() { std::cout << "D:" << name() << ' '; }
    ~Derived() override { std::cout << "~D:" << name() << ' '; }
    const char* name() const override { return tag.c_str(); }
    void show(int x = 2) const override { std::cout << "Ds" << x << ' '; }
};
struct Plain { int x; void f() {} };
struct Poly  { int x; virtual void f() {} };
int main() {
    Derived d;
    const Base& b = d;
    b.show();
    d.show();
    d.call();
}
--- code
#include <iostream>
#include <string>
struct Base {
    Base() { std::cout << "B:" << name() << ' '; }
    virtual ~Base() { std::cout << "~B:" << name() << ' '; }
    virtual const char* name() const { return "base"; }
    virtual void show(int x = 1) const { std::cout << "Bs" << x << ' '; }
    void call() const { show(); }
};
struct Derived : Base {
    std::string tag = "der";
    Derived() { std::cout << "D:" << name() << ' '; }
    ~Derived() override { std::cout << "~D:" << name() << ' '; }
    const char* name() const override { return tag.c_str(); }
    void show(int x = 2) const override { std::cout << "Ds" << x << ' '; }
};
struct Plain { int x; void f() {} };
struct Poly  { int x; virtual void f() {} };
int main() {
    std::cout << sizeof(Plain) << ' ' << sizeof(Poly) << ' ';
    {
        Derived d;
        const Base& b = d;
        b.show();
        d.show();
        d.call();
    }
    std::cout << '\n';
}
--- expect
4 16 B:base D:der Ds1 Ds2 Ds1 ~D:der ~B:base 
--- prompt
Платформа: x86-64, Linux, `sizeof(int) == 4`, вказівник — 8 байтів.

{{CODE}}

**А.** Що виведе програма? Окремо поясніть, чому конструктор `Base` друкує `base`, а не `der`.
**Б.** Чому `b.show()` виводить `Ds1`, а не `Ds2` і не `Bs1`? Що виведе `d.call()`?
**В.** Що було б, якби `Base::name()` була чистою віртуальною (`= 0`) і її так само викликали з конструктора `Base`? Чому?
**Г.** Чому `sizeof(Plain)` і `sizeof(Poly)` різні? Що саме додано в `Poly` і де лежить таблиця віртуальних функцій?
**Д.** Під час роботи `~Base()` на який vtable вказує vptr об'єкта і чому це безпечно щодо `tag`?
--- answer
А: B:base D:der Ds1 Ds2 Ds1 ~D:der ~B:base. Під час конструктора Base об'єкт ще має тип Base (vptr вказує на vtable Base), поле tag ще не створене, тому викликається Base::name(). Б: функцію обирають динамічно (Derived::show), а аргумент за замовчуванням — статично, за типом виразу b (const Base&), тобто 1. d.call() викликає show() усередині Base з this типу const Base* — знову Ds1. В: невизначена поведінка (зазвичай аварійне завершення «pure virtual method called»): віртуальний виклик з конструктора йде до версії Base, а вона чиста. Г: 4 і 16: Poly отримує прихований вказівник vptr (8 байтів) і вирівнювання до 8; сама vtable одна на клас і лежить у ReadOnly Data, а не в об'єкті. Д: на vtable Base: деструктор Derived уже завершився, і vptr перевстановлено на Base, тому ~B викликає Base::name() і не торкається знищеного tag.
--- explain
**Чому.** Поки працює конструктор чи деструктор класу X, динамічний тип об'єкта — X. Компілятор перевстановлює vptr на початку кожного конструктора й деструктора, тож виклик `name()` у `Base()` і `~Base()` іде в `Base::name()`.

Аргументи за замовчуванням підставляються **під час компіляції** за статичним типом виразу виклику; віртуальність стосується лише вибору тіла функції. Тому `b.show()` → `Ds1`, `d.show()` → `Ds2`.

`Plain` — одне `int`, 4 байти. У `Poly` додано vptr; разом з `int` і вирівнюванням — 16 байтів на x86-64.

**Перевірено:** вивід `4 16 B:base D:der Ds1 Ds2 Ds1 ~D:der ~B:base` (GCC і Clang, x86-64 Linux).

**Типова помилка:** вважати, що конструктор `Base` уже «бачить» `Derived::name()`, або що `b.show()` виведе `Ds2`.
--- sources
[Лекція 15, «Віртуальні функції в конструкторах та деструкторах»], [Лекція 15, «Як працюють віртуальні функції»], [Лекція 15, «Ціна віртуальних функцій»], https://en.cppreference.com/w/cpp/language/virtual#During_construction_and_destruction, https://en.cppreference.com/w/cpp/language/default_arguments

=== q80
topic: Класи та час життя
lecture: 13, 29
level: 4
kind: Понад іспит · правило нуля/п'яти, noexcept і перевиділення vector
root: 27
weight: 2.0
--- show
struct Counter {   // рахує копіювання й переміщення
    static inline int copies = 0, moves = 0;
    Counter() = default;
    Counter(const Counter&) { ++copies; }
    Counter(Counter&&) noexcept { ++moves; }
};
struct P { Counter c; };                  // нічого не оголошено
struct Q { Counter c; ~Q() {} };           // лише деструктор
struct R {                                  // переміщення без noexcept
    Counter c;
    R() = default;
    R(const R&) = default;
    R(R&& o) : c(std::move(o.c)) {}
};
template <typename T>
void grow() {
    std::vector<T> v;
    v.reserve(4);
    for (int i = 0; i < 4; ++i) v.emplace_back();
    Counter::copies = Counter::moves = 0;
    v.emplace_back();            // місткості 4 вже не вистачає
    print(Counter::copies, Counter::moves);
}
--- code
#include <iostream>
#include <utility>
#include <vector>
struct Counter {
    static inline int copies = 0, moves = 0;
    Counter() = default;
    Counter(const Counter&) { ++copies; }
    Counter(Counter&&) noexcept { ++moves; }
};
struct P { Counter c; };
struct Q { Counter c; ~Q() {} };
struct R {
    Counter c;
    R() = default;
    R(const R&) = default;
    R(R&& o) : c(std::move(o.c)) {}
};
template <typename T>
void grow() {
    std::vector<T> v;
    v.reserve(4);
    for (int i = 0; i < 4; ++i) v.emplace_back();
    Counter::copies = Counter::moves = 0;
    v.emplace_back();
    std::cout << Counter::copies << Counter::moves << ' ';
}
int main() {
    grow<P>();
    grow<Q>();
    grow<R>();
    Counter::copies = Counter::moves = 0;
    Q a;
    Q b = std::move(a);
    P x;
    P y = std::move(x);
    std::cout << Counter::copies << Counter::moves << '\n';
}
--- expect
04 40 40 11
--- prompt
Функція `print(a, b)` виводить `a`, одразу `b` і пробіл.

{{CODE}}

**А.** Що виведуть `grow<P>()`, `grow<Q>()` і `grow<R>()`? Рахуйте лише перенесення чотирьох старих елементів (новий елемент створюється на місці).
**Б.** Чому для `Q` старі елементи копіюються, хоча `Counter` має переміщувальний конструктор? Які спеціальні методи компілятор оголошує для `Q`, а які — ні?
**В.** Чому для `R` vector копіює, хоча в `R` є власний переміщувальний конструктор? Як виправити `R` одним словом?
**Г.** Скільки копіювань і переміщень `Counter` дадуть рядки `Q a; Q b = std::move(a); P x; P y = std::move(x);` разом?
**Д.** Назвіть правило, яке порушує `Q`, і запропонуйте два виправлення.
--- answer
А: 04, 40, 40. Б: оголошений користувачем деструктор забороняє неявне оголошення переміщувальних конструктора й присвоєння; копіювальні оголошуються (застаріло, але досі). Тому std::move(q) обирає копіювання. В: при перевиділенні vector використовує move_if_noexcept: переміщувальний конструктор без noexcept може кинути й зламати строгу гарантію, тож обирається копіювання (воно доступне). Виправлення: R(R&& o) noexcept. Г: 1 копіювання (Q) і 1 переміщення (P) — 11. Д: правило п'яти/нуля: якщо оголошено деструктор, явно оголосіть і переміщення (Q(Q&&) = default; Q& operator=(Q&&) = default; плюс копіювання = default) або приберіть порожній деструктор (правило нуля).
--- explain
**Чому.** `P` дотримується правила нуля: усі п'ять методів неявні, переміщення — `noexcept`, бо такий конструктор у `Counter`. Тому при перевиділенні — 4 переміщення.

Деструктор, оголошений користувачем (навіть порожній), прибирає неявне переміщення. `std::move(q)` дає rvalue, але єдиний кандидат — копіювальний конструктор `Q(const Q&)`, який приймає rvalue.

Vector дає строгу гарантію безпеки для `push_back`/`emplace_back`: якщо під час перенесення щось кине, старий буфер має лишитися цілим. Тому він переміщує лише тоді, коли переміщення `noexcept` або копіювання недоступне.

**Перевірено:** вивід `04 40 40 11` (GCC і Clang).

**Типова помилка:** «у `Q` є поле з переміщенням, отже `Q` теж переміщується», або вважати, що vector завжди переміщує при перевиділенні.
--- sources
[Лекція 13, «Правило трьох/правило п’яти/правило нуля»], [Лекція 29, «Неявно генеровані методи і переміщення»], [Лекція 21, «capacity — 1»], https://en.cppreference.com/w/cpp/language/move_constructor, https://en.cppreference.com/w/cpp/utility/move_if_noexcept

=== q82
topic: Динамічна пам'ять і розумні вказівники
lecture: 31
level: 4
kind: Понад іспит · aliasing, цикли, shared_from_this
root: 12
weight: 2.0
--- show
struct Node {
    std::string name;
    std::shared_ptr<Node> next;
    std::weak_ptr<Node> prev;
    explicit Node(std::string n) : name(std::move(n)) {}
    ~Node() { std::cout << "~" << name << ' '; }
};
struct Pair { int x = 1; int y = 2; };
struct Self : std::enable_shared_from_this<Self> {};

int main() {
    {
        auto a = std::make_shared<Node>("a");
        auto b = std::make_shared<Node>("b");
        a->next = b;
        b->prev = a;                         // (I)
    }
    {
        auto c = std::make_shared<Node>("c");
        auto d = std::make_shared<Node>("d");
        c->next = d;
        d->next = c;                         // (II)
    }
    auto sp = std::make_shared<Pair>();
    std::shared_ptr<int> py(sp, &sp->y);     // (III)
    long n1 = sp.use_count();
    sp.reset();
    std::weak_ptr<int> w = py;
    int val = *py;
    py.reset();                              // (IV)
    Self s;
    try {
        auto p = s.shared_from_this();       // (V)
    } catch (const std::bad_weak_ptr&) {
        std::cout << "bad ";
    }
}
--- code
#include <iostream>
#include <memory>
#include <string>
#include <utility>
struct Node {
    std::string name;
    std::shared_ptr<Node> next;
    std::weak_ptr<Node> prev;
    explicit Node(std::string n) : name(std::move(n)) {}
    ~Node() { std::cout << "~" << name << ' '; }
};
struct Pair { int x = 1; int y = 2; };
struct Self : std::enable_shared_from_this<Self> {};
int main() {
    {
        auto a = std::make_shared<Node>("a");
        auto b = std::make_shared<Node>("b");
        a->next = b;
        b->prev = a;
    }
    std::cout << "| ";
    std::weak_ptr<Node> wc;
    {
        auto c = std::make_shared<Node>("c");
        auto d = std::make_shared<Node>("d");
        c->next = d;
        d->next = c;
        wc = c;
    }
    std::cout << "| " << wc.use_count() << ' ';
    auto sp = std::make_shared<Pair>();
    std::shared_ptr<int> py(sp, &sp->y);
    long n1 = sp.use_count();
    sp.reset();
    std::weak_ptr<int> w = py;
    int val = *py;
    long n2 = py.use_count();
    py.reset();
    std::cout << n1 << val << n2 << w.expired() << ' ';
    Self s;
    try {
        auto p = s.shared_from_this();
    } catch (const std::bad_weak_ptr&) {
        std::cout << "bad";
    }
    auto wcn = wc.lock();
    wcn->next->next.reset();
    wcn.reset();
    std::cout << '\n';
}
--- expect
~a ~b | | 1 2211 bad~c ~d 
--- prompt
Розгляньте фрагмент (у перевіреній версії між блоками друкується `| `).

{{CODE}}

**А.** Що виведе перший блок, що закінчується рядком (I)? Поясніть, у якому порядку лічильники доходять до нуля.
**Б.** Що виведе другий блок (II)? Чи звільниться пам'ять вузлів `c` і `d` після виходу з блоку? Яку одну зміну треба зробити, щоб звільнилася?
**В.** Після (III): чому дорівнює `sp.use_count()`? Чи живий об'єкт `Pair` після `sp.reset()`? Чому дорівнює `*py`?
**Г.** Після (IV): чи `w.expired()`? Коли саме знищено `Pair` і коли звільнено пам'ять блоку з `make_shared`?
**Д.** Що станеться в (V) і чому? Як правильно створити `Self`, щоб `shared_from_this()` працював?
--- answer
А: ~a ~b. Наприкінці блоку спершу знищується b (оголошений пізніше): його лічильник 2 → 1, бо a->next ще тримає b. Потім a: лічильник 1 → 0 (b->prev — weak, не рахується), друкується ~a, під час знищення полів a знищується next — лічильник b 1 → 0, друкується ~b. Б: нічого не виведе: c і d тримають один одного через shared_ptr, кожен лічильник лишається 1 — витік. Зробити одне з посилань weak_ptr (наприклад, d->prev = c замість d->next = c). В: 2 — py ділить контрольний блок із sp (aliasing-конструктор), хоча вказує на поле y. Об'єкт живий, *py = 2. Г: так; Pair знищено в py.reset(), коли лічильник сильних посилань став 0; блок make_shared (об'єкт і лічильники разом) звільниться, лише коли зникне й останній weak_ptr — тут w. Д: кидається std::bad_weak_ptr: s не належить жодному shared_ptr, слабке посилання всередині порожнє. Треба створювати через auto s = std::make_shared<Self>();
--- explain
**Чому.** `weak_ptr` не входить у лічильник сильних посилань, тому ланцюжок `a → b` з `b ⇢ a` (weak) розвалюється коректно. Цикл із двох `shared_ptr` ніколи не доходить до нуля: у перевіреній версії `wc.use_count()` після блоку дорівнює 1, а деструктори друкуються лише тоді, коли цикл розірвано вручну.

Aliasing-конструктор `shared_ptr<int>(sp, &sp->y)` ділить володіння всім `Pair`, а вказує на одне поле, тож `Pair` живе, поки живий `py`.

`make_shared` розміщує об'єкт і контрольний блок одним виділенням: деструктор викликається, коли сильних посилань 0, а пам'ять звільняється, коли 0 і слабких.

**Перевірено:** вивід `~a ~b | | 1 2211 bad~c ~d` (GCC і Clang, ASan без витоків після розриву циклу).

**Типова помилка:** очікувати `~d ~c` після другого блоку або вважати, що aliasing-вказівник «не володіє» об'єктом і `*py` після `sp.reset()` — висячий.
--- sources
[Лекція 31, «std::shared_ptr»], [Лекція 31, «std::weak_ptr»], https://en.cppreference.com/w/cpp/memory/shared_ptr/shared_ptr, https://en.cppreference.com/w/cpp/memory/enable_shared_from_this

=== q84
topic: Словникові типи
lecture: 31
level: 4
kind: Понад іспит · variant: вибір альтернативи, visit; optional<bool>; string_view
root: 0
weight: 1.0
--- show
template <class... F>
struct overloaded : F... { using F::operator()...; };

std::variant<int, double, std::string> v = "hi";       // (1)
std::variant<bool, std::string> w = "hi";              // (2)
auto kind = [](const auto& var) {
    return std::visit(overloaded{
        [](int) { return 'i'; },
        [](double) { return 'd'; },
        [](const std::string&) { return 's'; },
        [](bool) { return 'b'; }}, var);
};
v = 3.0f;                                               // (3)
char c = 'x';
v = c;                                                  // (4)
std::optional<bool> ob = false;                         // (5)
--- code
#include <iostream>
#include <optional>
#include <string>
#include <string_view>
#include <variant>
template <class... F>
struct overloaded : F... { using F::operator()...; };
int main() {
    std::variant<int, double, std::string> v = "hi";
    std::variant<bool, std::string> w = "hi";
    auto kind = [](const auto& var) {
        return std::visit(overloaded{
            [](int) { return 'i'; },
            [](double) { return 'd'; },
            [](const std::string&) { return 's'; },
            [](bool) { return 'b'; }}, var);
    };
    std::cout << v.index() << kind(v) << w.index() << kind(w) << ' ';
    v = 3.0f;
    std::cout << v.index() << kind(v) << ' ';
    char c = 'x';
    v = c;
    std::cout << v.index() << std::get<int>(v) << ' ';
    try {
        double d = std::get<double>(v);
        std::cout << d;
    } catch (const std::bad_variant_access&) {
        std::cout << "bva ";
    }
    std::optional<bool> ob = false;
    std::cout << (ob ? "has" : "empty") << *ob << ' ' << std::holds_alternative<int>(v) << '\n';
}
--- expect
2s1s 1d 0120 bva has0 1
--- cases
err|std::variant<int, double> x = 5L;
ok|std::variant<int, long> x = 5L;
err|std::variant<int, int> x = 5;
ok|std::variant<int, int> x{std::in_place_index<1>, 5};
--- prompt
Стандарт C++20.

{{CODE}}

**А.** Яку альтернативу (індекс і тип) містять `v` після (1) і `w` після (2)? Чому в (2) не обрано `bool`, хоча `const char*` неявно перетворюється на `bool`?
**Б.** Що повертає `kind(v)` після (3) і після (4)? Чому `char` у (4) не потрапив у `double`?
**В.** Що станеться, якщо після (4) виконати `std::get<double>(v)`? А `std::get_if<double>(&v)`?
**Г.** Після (5): що дасть `if (ob)` і чому дорівнює `*ob`? Чому `std::optional<bool>` вважають небезпечним типом?
**Д.** Які оголошення коректні? Для некоректних — причина.
1. `std::variant<int, double> x = 5L;`
2. `std::variant<int, long> x = 5L;`
3. `std::variant<int, int> x = 5;`

**Е.** Чому `std::string_view sv = std::string("temp"); std::cout << sv;` — помилка, хоча компілюється?
--- answer
А: v — індекс 2, std::string; w — індекс 1, std::string. З C++20 конвертувальний конструктор variant не розглядає альтернатив зі звужувальним перетворенням, а перетворення вказівника на bool вважається звужувальним — bool відкинуто. Б: 'd' (float → double без звуження, у int — звуження); після (4) — 'i': char → int — просування, а char → double для неконстантного значення — звужувальне (ціле → дійсне). В: get<double> кидає std::bad_variant_access, get_if повертає nullptr. Г: if (ob) — true, бо optional має значення; *ob = false. Легко сплутати «є значення» і «значення істинне». Д: 1 — ні: long → int і long → double обидва звужувальні, кандидатів немає; 2 — так, точна відповідність long; 3 — ні: дві однакові альтернативи — неоднозначно, треба std::in_place_index. Е: тимчасовий рядок знищується в кінці оголошення, і sv висить — невизначена поведінка.
--- explain
**Чому.** Конструктор `variant(T&&)` будує уявний набір функцій `F(T_i)` по одній на альтернативу і обирає найкращу, але з C++20 (P0608) відкидає ті `T_i`, у які `T` перетворюється лише звуженням (перевірка `T_i x[] = {t}`). Тому `"hi"` не стає `bool`, `3.0f` іде в `double`, а `char` — в `int`.

`std::get<T>` перевіряє активну альтернативу й кидає `bad_variant_access`; `get_if` не кидає. Перетворення `optional<bool>` на `bool` перевіряє наявність значення, а не саме значення.

**Перевірено:** вивід `2s1s 1d 0120 bva has0 1` (GCC і Clang, libstdc++ з C++20-правилами variant).

**Типова помилка:** відповісти, що `w` містить `bool` (так було до C++20), або що `if (ob)` — `false`.
--- sources
[Лекція 31, «std::variant – використання»], [Лекція 31, «std::visit»], [Лекція 31, «Небезпеки – 2»], https://en.cppreference.com/w/cpp/utility/variant/variant, https://en.cppreference.com/w/cpp/utility/optional/operator_bool

=== q86
topic: Контейнери й ітератори
lecture: 21, 23
level: 4
kind: Понад іспит · erase у циклі, map::operator[], vector<bool>, інвалідація
root: 19
weight: 2.0
--- show
std::vector<int> v{1, 2, 3, 4, 5, 6};
for (auto it = v.begin(); it != v.end(); ) {
    if (*it % 2 == 0) it = v.erase(it);
    else ++it;
}                                          // (1)
v.reserve(10);
int* p = &v[0];
std::size_t cap = v.capacity();
v.push_back(7);                            // (2)

std::map<std::string, int> m;
m["b"];
m["a"] = 2;
bool zero = (m["c"] == 0);                 // (3)
auto f = m.find("d");                      // (4)

std::vector<bool> vb{true, false};
auto x = vb[0];
x = false;                                 // (5)

std::deque<int> dq{1, 2, 3};
int& r = dq[1];
dq.push_front(0);                          // (6)
--- code
#include <deque>
#include <iostream>
#include <map>
#include <string>
#include <vector>
int main() {
    std::vector<int> v{1, 2, 3, 4, 5, 6};
    for (auto it = v.begin(); it != v.end(); ) {
        if (*it % 2 == 0) it = v.erase(it);
        else ++it;
    }
    for (int e : v) std::cout << e;
    v.reserve(10);
    int* p = &v[0];
    std::size_t cap = v.capacity();
    v.push_back(7);
    std::cout << ' ' << (cap >= 10) << (p == v.data()) << *p << ' ';
    std::map<std::string, int> m;
    m["b"];
    m["a"] = 2;
    bool zero = (m["c"] == 0);
    auto f = m.find("d");
    std::cout << zero << m.size() << (f == m.end());
    for (const auto& [k, val] : m) std::cout << k << val;
    std::vector<bool> vb{true, false};
    auto x = vb[0];
    x = false;
    std::cout << ' ' << vb[0];
    std::deque<int> dq{1, 2, 3};
    int& r = dq[1];
    dq.push_front(0);
    r = 20;
    std::cout << ' ' << dq[2] << '\n';
}
--- expect
135 111 131a2b0c0 0 20
--- cases
err|const std::map<std::string, int> cm{{"a", 1}};\nint z = cm["a"];
ok|const std::map<std::string, int> cm{{"a", 1}};\nint z = cm.at("a");
err|std::vector<bool> vb{true};\nbool& b = vb[0];
--- prompt
Рядки виконуються послідовно.

{{CODE}}

**А.** Що міститиме `v` після (1)? Чому в циклі не можна писати просто `v.erase(it); ++it;`?
**Б.** Після (2): чи дійсний `p` і чому дорівнює `*p`? Чи змінилася б відповідь без `v.reserve(10)`?
**В.** Після (3) і (4): чому дорівнюють `zero` і `m.size()`? Перелічіть вміст `m` у порядку обходу. Чи можна написати `cm["a"]` для `const std::map`?
**Г.** Після (5): чому дорівнює `vb[0]`? Який тип має `x` і чому не можна написати `bool& b = vb[0];`?
**Д.** Після (6) виконано `r = 20;`. Чи це коректно, і чому дорівнює `dq[2]`? Які ітератори `dq` стали недійсними?
--- answer
А: 1 3 5. erase робить недійсними ітератори на стерті й наступні елементи, зокрема it; erase повертає ітератор на наступний елемент — його й треба використати. Б: так, дійсний: size 4 < capacity ≥ 10, перевиділення немає; *p = 1. Без reserve відповідь залежала б від поточної місткості (після конструктора {1..6} вона 6, тому push_back у ній ще вмістився б, але це не гарантовано стандартом у загальному випадку). В: zero = true, size = 3: operator[] вставляє ключ "c" зі значенням 0, а find нічого не вставляє. Вміст: a 2, b 0, c 0 (map упорядкований за ключем). Для const map operator[] немає — треба at() або find(). Г: 0: x має тип std::vector<bool>::reference — проксі на біт, присвоєння змінює vb[0]. Посилання bool& на окремий біт неможливе — operator[] повертає проксі за значенням. Д: так: push_front у deque робить недійсними всі ітератори, але посилання на елементи лишаються дійсними. dq[2] = 20 (той самий елемент, тепер з індексом 2).
--- explain
**Чому.** `vector::erase` зсуває хвіст і інвалідує ітератори від місця стирання. Правильний шаблон — `it = v.erase(it)` або `std::erase_if(v, pred)` (C++20).

`push_back` інвалідує вказівники лише при перевиділенні, тобто коли `size() == capacity()`. Після `reserve(10)` місце є.

`map::operator[]` — це «знайди або встав значення за замовчуванням»; тому він неконстантний. `vector<bool>` зберігає біти, тож `operator[]` повертає проксі-об'єкт, і `auto` копіює проксі, а не `bool`.

`deque` при вставці на кінці інвалідує ітератори, але не посилання, бо елементи не переміщуються між блоками.

**Перевірено:** вивід `135 111 131a2b0c0 0 20` (GCC і Clang, ASan без помилок); `cm["a"]` і `bool& b = vb[0]` — помилки компіляції.

**Типова помилка:** вважати, що `m["c"] == 0` лише «перевіряє», або що `x = false` змінює копію, а `vb[0]` лишається `1`.
--- sources
[Лекція 21, «erase»], [Лекція 21, «Інвалідація ітераторів»], [Лекція 21, «vector<bool> — 1»], [Лекція 23, «Двохстороння черга — std::deque»], https://en.cppreference.com/w/cpp/container/map/operator_at, https://en.cppreference.com/w/cpp/container/deque/push_front

=== q88
topic: Ranges, модулі, рефлексія
lecture: 32
level: 4
kind: Понад іспит · лінивість views: скільки разів викликано предикат
root: 0
weight: 1.0
--- show
int nf = 0, nt = 0;
auto r = std::views::iota(1, 11)
       | std::views::filter([&](int x) { ++nf; return x % 3 == 0; })
       | std::views::transform([&](int x) { ++nt; return x * x; })
       | std::views::take(2);
// (I)
for (int x : r) print(x);
// (II)
for (int x : r) print(x);
// (III)
--- code
#include <algorithm>
#include <iostream>
#include <ranges>
#include <vector>
int main() {
    int nf = 0, nt = 0;
    auto r = std::views::iota(1, 11)
           | std::views::filter([&](int x) { ++nf; return x % 3 == 0; })
           | std::views::transform([&](int x) { ++nt; return x * x; })
           | std::views::take(2);
    std::cout << nf << nt << ' ';
    for (int x : r) std::cout << x << ' ';
    std::cout << nf << ' ' << nt << ' ';
    for (int x : r) std::cout << x << ' ';
    std::cout << nf << ' ' << nt << ' ';
    std::vector<int> w{5, 3, 8, 1};
    std::ranges::sort(w, std::ranges::greater{}, [](int a) { return a % 4; });
    for (int e : w) std::cout << e;
    std::cout << '\n';
}
--- expect
00 9 36 9 2 9 36 15 4 3518
--- cases
err|auto it = std::ranges::find(std::vector<int>{1, 2, 3}, 2);\nint x = *it;
ok|std::vector<int> v{1, 2, 3};\nauto it = std::ranges::find(v, 2);\nint x = *it;
err|std::vector<int> v{3, 1};\nstd::sort(v | std::views::reverse);
--- prompt
Функція `print(x)` виводить `x` і пробіл.

{{CODE}}

**А.** Чому дорівнюють `nf` і `nt` у точці (I)? Чому?
**Б.** Що виведе перший цикл і чому дорівнюють `nf`, `nt` у точці (II)? Поясніть, чому `nf` більше за 6, хоча останній знайдений елемент — 6.
**В.** Що виведе другий цикл і чому дорівнюють `nf`, `nt` у точці (III)? Чому приріст `nf` у другому проході менший, ніж у першому?
**Г.** Дано `std::vector<int> w{5, 3, 8, 1};` і `std::ranges::sort(w, std::ranges::greater{}, [](int a) { return a % 4; });`. Що міститиме `w`? Яку роль відіграє третій аргумент? Чи гарантовано порядок елементів з однаковим ключем?
**Д.** Чому не компілюється `auto it = std::ranges::find(std::vector<int>{1, 2, 3}, 2); int x = *it;`?
--- answer
А: 0 і 0 — views ліниві, побудова конвеєра нічого не обчислює. Б: 9 36; nf = 9, nt = 2. Пошук першого елемента перевіряє 1, 2, 3 (3 виклики), наступного — 4, 5, 6 (ще 3). take(2) не знає розміру фільтра, тож після другого елемента цикл ще робить ++it: ітератор фільтра шукає далі 7, 8, 9 (ще 3), і лише потім лічильник take показує кінець. transform викликається лише при розіменуванні — 2 рази. В: 9 36; nf = 15, nt = 4. filter_view кешує результат begin(), тому пошук першого елемента (1, 2, 3) не повторюється: +3 до 6 і +3 до 9 — разом +6. Г: 1 5 3 8 за ключами 1, 1, 3, 0 у спадному порядку ключів: спершу ключ 3 (3), потім ключ 1 (5 і 1), потім ключ 0 (8) — тобто 3, {5, 1}, 8. Третій аргумент — проєкція: порівнюються a % 4, а переставляються самі елементи. ranges::sort не стабільний: порядок 5 і 1 не гарантовано (для гарантії — ranges::stable_sort). Д: find з тимчасовим вектором повертає std::ranges::dangling замість ітератора — розіменувати його не можна, бо вектор уже знищено.
--- explain
**Чому.** Views описують обчислення, а не виконують його. Кожен крок `for` викликає `begin()`, `*it`, `++it`, `it != end`. Ітератор `filter_view` на `++` сам шукає наступний підхожий елемент — тому зайвий `++` після другого елемента коштує ще трьох викликів предиката.

`filter_view::begin()` кешується після першого виклику (щоб begin() був амортизовано O(1)), тому другий прохід починає одразу з 3.

Для проєкції ключі `5 % 4 = 1`, `3 % 4 = 3`, `8 % 4 = 0`, `1 % 4 = 1`; за спаданням ключів: 3, потім 5 і 1, потім 8. Перевірена реалізація дає `3518`, але порядок 5 і 1 стандарт не фіксує.

**Перевірено:** вивід `00 9 36 9 2 9 36 15 4 3518` (GCC і Clang з libstdc++); `ranges::find` з тимчасовим вектором — помилка компіляції.

**Типова помилка:** у точці (II) відповісти `nf = 6` або `nt = 10`; вважати, що в другому проході все обчислюється з нуля.
--- sources
[Лекція 32, «Ідея»], [Лекція 32, «Композиція»], [Лекція 32, «Projections»], https://en.cppreference.com/w/cpp/ranges/filter_view, https://en.cppreference.com/w/cpp/ranges/take_view, https://en.cppreference.com/w/cpp/ranges/dangling

=== q71
topic: Шаблони
lecture: 17
level: 3
kind: Таблиця «коректно? / T / значення»
root: 24
weight: 2.0
--- show
template <typename T>
T maxv(T a, T b) { return a > b ? a : b; }

template <typename T, typename U>
auto add(T a, U b) { return a + b; }

template <typename T, std::size_t N>
constexpr std::size_t len(T (&)[N]) { return N; }

template <auto N>
constexpr auto twice = N * 2;

template <typename T>
void byref(T& x);
--- code
#include <cstddef>
#include <iostream>
#include <type_traits>
template <typename T>
T maxv(T a, T b) { return a > b ? a : b; }
template <typename T, typename U>
auto add(T a, U b) { return a + b; }
template <typename T, std::size_t N>
constexpr std::size_t len(T (&)[N]) { return N; }
template <auto N>
constexpr auto twice = N * 2;
template <typename T>
int byref(T&) { return std::is_same_v<T, const int> ? 1 : 0; }
int main() {
    int arr[5]{};
    const int c = 4;
    static_assert(std::is_same_v<decltype(add(1u, -2)), unsigned>);
    static_assert(std::is_same_v<decltype(twice<'a'>), const int>);
    std::cout << maxv(3, 7) << ' ' << maxv<double>(3, 7.5) << ' ' << add('a', 1) << ' ' << add(1u, -2) << ' ' << len(arr) << ' ' << twice<'a'> << ' ' << byref(c) << '\n';
}
--- expect
7 7.5 98 4294967295 5 194 1
--- cases
err|auto x = maxv(3, 7.5);
ok|auto x = maxv<double>(3, 7.5);
err|int arr[5]{};\nint* p = arr;\nauto n = len(p);
err|int n = 3;\nauto x = twice<n>;
ok|const int c = 4;\nbyref(c);
--- prompt
Вважайте, що `unsigned int` має 32 біти.

{{CODE}}

**А.** Заповніть таблицю. Якщо рядок не компілюється, напишіть «помилка» і причину.

| Вираз | Коректно? | Виведені параметри | Значення |
|---|---|---|---|
| `maxv(3, 7)` |  |  |  |
| `maxv(3, 7.5)` |  |  |  |
| `maxv<double>(3, 7.5)` |  |  |  |
| `add('a', 1)` |  |  |  |
| `add(1u, -2)` |  |  |  |

**Б.** Дано `int arr[5]{}; int* p = arr;`. Чому дорівнює `len(arr)`? Чому `len(p)` не компілюється?
**В.** Чому дорівнює `twice<'a'>` і який у нього тип? Чи можна написати `int n = 3; twice<n>`?
**Г.** Дано `const int c = 4;`. Який `T` виведе `byref(c)`? Чи може `T&` прив'язатися до константи?
--- answer
А: 7 — T = int; помилка — конфлікт виведення: з 3 T = int, з 7.5 T = double, неявних перетворень під час виведення немає; 7.5 — T = double задано явно, 3 перетворюється на 3.0; 98 — T = char, U = int, результат int (char просувається); 4294967295 — T = unsigned, U = int, результат unsigned: −2 перетворюється на 2^32 − 2, сума 2^32 − 1. Б: 5 — N виводиться з типу int[5], бо масив передано за посиланням; p — вказівник, розміру в типі немає, шаблон T(&)[N] не підходить. В: 194, тип const int (N — char 'a' = 97, N * 2 — int; змінна constexpr — const). Ні: аргумент шаблону має бути константним виразом. Г: T = const int, параметр const int& — константність стає частиною T, тому прив'язка коректна.
--- explain
**Чому.** Під час виведення `T` не виконуються неявні перетворення: кожен аргумент дає свій варіант `T`, і вони мусять збігтися. Явно заданий `T` знімає проблему — далі звичайні перетворення аргументів.

`add` повертає тип виразу `a + b` після звичайних арифметичних перетворень: `char + int → int`, `unsigned + int → unsigned`.

Масив, переданий за посиланням `T (&)[N]`, не розпадається на вказівник, тому `N` відомий компілятору. Для `T&` з `const int` виводиться `T = const int` — так шаблон зберігає константність.

**Перевірено:** вивід `7 7.5 98 4294967295 5 194 1`; `maxv(3, 7.5)`, `len(p)`, `twice<n>` — помилки в GCC і Clang.

**Типова помилка:** для `maxv(3, 7.5)` відповісти «7.5, бо 3 перетвориться на double»; для `add(1u, -2)` — «−1».
--- sources
[Лекція 17, «Шаблон функції — приклад»], [Лекція 17, «Складніші випадки виведення типів»], [Лекція 16, «Коротко про перетворення типів»], https://en.cppreference.com/w/cpp/language/template_argument_deduction, https://en.cppreference.com/w/cpp/language/template_parameters

=== q73
topic: Спеціалізація та перевантаження шаблонів
lecture: 17
level: 3
kind: Часткова спеціалізація для масивів, вказівників і const
root: 24
weight: 1.0
--- show
template <typename T>
struct Rank { static constexpr int value = 0; };
template <typename T>
struct Rank<T[]> { static constexpr int value = 1 + Rank<T>::value; };
template <typename T, std::size_t N>
struct Rank<T[N]> { static constexpr int value = 1 + Rank<T>::value; };

template <typename T>
struct Strip { using type = T; };                          // (1)
template <typename T>
struct Strip<const T> { using type = T; };                 // (2)
template <typename T>
struct Strip<T*> { using type = typename Strip<T>::type; }; // (3)
--- code
#include <cstddef>
#include <iostream>
#include <type_traits>
template <typename T>
struct Rank { static constexpr int value = 0; };
template <typename T>
struct Rank<T[]> { static constexpr int value = 1 + Rank<T>::value; };
template <typename T, std::size_t N>
struct Rank<T[N]> { static constexpr int value = 1 + Rank<T>::value; };
template <typename T>
struct Strip { using type = T; };
template <typename T>
struct Strip<const T> { using type = T; };
template <typename T>
struct Strip<T*> { using type = typename Strip<T>::type; };
template <typename A, typename B>
constexpr int same = std::is_same_v<A, B>;
int main() {
    std::cout << Rank<int[2][3]>::value << Rank<int[]>::value << Rank<int*>::value << Rank<int[][4]>::value << ' ';
    std::cout << same<Strip<const int*>::type, int> << same<Strip<int* const>::type, int*> << same<Strip<const int* const>::type, const int*> << same<Strip<int**>::type, int> << '\n';
}
--- expect
2102 1111
--- cases
err|int x = Rank<int[0]>::value;
ok|Strip<const volatile int>::type* p = nullptr;
--- prompt
{{CODE}}

**А.** Чому дорівнюють `Rank<int[2][3]>::value`, `Rank<int[]>::value`, `Rank<int*>::value` і `Rank<int[][4]>::value`? Опишіть ланцюжок спеціалізацій для першого.
**Б.** Яку версію (1)–(3) обере компілятор і який буде `type`?

| Тип | Версія | `type` |
|---|---|---|
| `Strip<const int*>` |  |  |
| `Strip<int* const>` |  |  |
| `Strip<const int* const>` |  |  |
| `Strip<int**>` |  |  |

**В.** Чому `Strip<int* const>` не обирає (3), хоча це вказівник? Чому `Strip<const int* const>::type` не дорівнює `int`?
**Г.** Чи коректне `Rank<int[0]>`? Чому?
--- answer
А: 2, 1, 0, 2. int[2][3] — масив з 2 елементів типу int[3]: Rank<int[3]> + 1 → (Rank<int> + 1) + 1 = 2. Вказівник — не масив, підходить лише первинний шаблон. Б: (3), int — T = const int, далі Strip<const int> → (2) → int; (2), int* — T = int*, const знято один раз; (2), const int* — знято лише верхній const, (2) не рекурсивна; (3), int — T = int*, далі знову (3) з T = int, далі (1). В: у int* const константний сам вказівник; шаблон T* зіставляється з типом без верхнього const, тому підходить лише const T з T = int*. (2) знімає const і зупиняється — рекурсії в ній немає. Г: ні: масив нульового розміру в стандартному C++ некоректний (з -pedantic-errors це помилка).
--- explain
**Чому.** Часткова спеціалізація — це зразок, з яким компілятор зіставляє тип. Кілька зразків можуть підійти, і тоді перемагає вужчий; тут для кожного типу підходить рівно один або (1) разом з одним вужчим.

`const int*` — «вказівник на const int» (const стосується `int`), `int* const` — «константний вказівник на int». Зразок `T*` не містить верхнього `const`, тому `int* const` до нього не підходить.

Рекурсія `Rank<T[N]>` → `Rank<T>` знімає по одному виміру масиву за крок.

**Перевірено:** вивід `2102 1111`; `Rank<int[0]>` — помилка в GCC і Clang з `-pedantic-errors`.

**Типова помилка:** вважати, що `Strip<int* const>` іде у (3) і дає `int`, або що `Rank<int*>` дорівнює 1.
--- sources
[Лекція 17, «Часткова спеціалізація»], https://en.cppreference.com/w/cpp/language/partial_specialization, https://en.cppreference.com/w/cpp/types/rank

=== q75
topic: Концепції
lecture: 33
level: 3
kind: Таблиця «задовольняє?» + обмежені перевантаження з auto
root: 0
weight: 1.0
--- show
template <typename T>
concept Printable = requires(std::ostream& os, T x) { os << x; };
template <typename T>
concept Incrementable = requires(T x) { ++x; x++; };
template <typename T>
concept HasBegin = requires(T& t) { t.begin(); };

const char* show(Printable auto) { return "P"; }
const char* show(auto) { return "any"; }
--- code
#include <concepts>
#include <iostream>
#include <string>
#include <vector>
template <typename T>
concept Printable = requires(std::ostream& os, T x) { os << x; };
template <typename T>
concept Incrementable = requires(T x) { ++x; x++; };
template <typename T>
concept HasBegin = requires(T& t) { t.begin(); };
const char* show(Printable auto) { return "P"; }
const char* show(auto) { return "any"; }
int main() {
    std::cout << show(1) << ' ' << show(std::vector<int>{}) << ' ' << show(std::string("s")) << ' ';
    std::cout << Incrementable<int*> << Incrementable<bool> << Incrementable<const int> << Incrementable<double> << ' ';
    std::cout << HasBegin<int[3]> << HasBegin<std::string> << HasBegin<const std::vector<int>> << ' ';
    std::cout << std::integral<bool> << std::integral<char> << std::floating_point<int> << '\n';
}
--- expect
P any P 1001 011 110
--- prompt
{{CODE}}

**А.** Що повернуть `show(1)`, `show(std::vector<int>{})` і `show(std::string("s"))`? Чому для `show(1)` немає неоднозначності?
**Б.** Заповніть таблицю «так / ні» і поясніть кожне «ні».

| Тип | `Incrementable` | `HasBegin` |
|---|---|---|
| `int*` |  | — |
| `bool` |  | — |
| `const int` |  | — |
| `double` |  | — |
| `int[3]` | — |  |
| `std::string` | — |  |
| `const std::vector<int>` | — |  |

**В.** Чи задовольняють `bool` і `char` концепцію `std::integral`? А `int` — `std::floating_point`?
**Г.** Перепишіть `show(Printable auto)` трьома іншими способами застосувати концепцію.
--- answer
А: "P", "any", "P". Обидві версії придатні для int, але обмежена версія більш спеціалізована (її обмеження підсумовує відсутні обмеження другої), тож вона краща. Для vector оператора << немає — придатна лише show(auto). Б: Incrementable: int* — так; bool — ні (++ для bool прибрано в C++17); const int — ні (не можна змінювати); double — так. HasBegin: int[3] — ні (у масиву немає методу begin(), лише вільна std::begin); std::string — так; const std::vector<int> — так (є const-перевантаження begin()). В: так, так; ні. Г: template <Printable T> const char* show(T); template <typename T> requires Printable<T> const char* show(T); template <typename T> const char* show(T) requires Printable<T>;
--- explain
**Чому.** `requires (T x) { ++x; }` перевіряє, чи коректний вираз для параметра типу `T`. Для `const int` змінювати `x` не можна; для `bool` інкремент заборонено з C++17.

Обмежений шаблон перемагає необмежений, якщо обидва однаково підходять за перетвореннями: «немає обмежень» підсумовується будь-яким обмеженням.

`std::integral` — це `std::is_integral_v`, і `bool`, і `char` — цілі типи.

**Перевірено:** вивід `P any P 1001 011 110` (GCC і Clang).

**Типова помилка:** вважати, що `bool` інкрементний, або що в масиву є `begin()`.
--- sources
[Лекція 33, «Способи застосувати концепції»], [Лекція 33, «Впорядкування перевантажень за допомогою концепцій»], https://en.cppreference.com/w/cpp/language/requires, https://en.cppreference.com/w/cpp/concepts/integral

=== q77
topic: Успадкування й поліморфізм
lecture: 14, 15
level: 3
kind: Доступ при успадкуванні, абстрактні класи, відсікання
root: 0
weight: 1.0
--- show
class Animal {
public:
    virtual ~Animal() = default;
    virtual std::string sound() const = 0;
    std::string twice() const { return sound() + sound(); }
};
class Dog : public Animal {
public:
    std::string sound() const override { return "w"; }
};
class Puppy : Dog {};
struct Cat : Animal {
    std::string sound() const override { return "m"; }
};
struct Lion : Cat {
    std::string sound() const override { return "r"; }
};
std::string by_value(Cat c) { return c.sound(); }
std::string by_ref(const Cat& c) { return c.sound(); }
--- code
#include <iostream>
#include <string>
class Animal {
public:
    virtual ~Animal() = default;
    virtual std::string sound() const = 0;
    std::string twice() const { return sound() + sound(); }
};
class Dog : public Animal {
public:
    std::string sound() const override { return "w"; }
};
class Puppy : Dog {};
struct Cat : Animal {
    std::string sound() const override { return "m"; }
};
struct Lion : Cat {
    std::string sound() const override { return "r"; }
};
std::string by_value(Cat c) { return c.sound(); }
std::string by_ref(const Cat& c) { return c.sound(); }
int main() {
    Lion l;
    const Animal& a = l;
    std::cout << a.twice() << ' ' << by_value(l) << ' ' << by_ref(l) << ' ' << Dog{}.twice() << '\n';
}
--- expect
rr m r ww
--- cases
err|Animal a;
err|Animal* p = new Puppy;
ok|Lion l;\nAnimal& r = l;
err|Puppy p;\nstd::string s = p.sound();
ok|Animal* p = new Dog;\ndelete p;
err|Cat c;\nLion* pl = &c;
--- prompt
{{CODE}}

**А.** Що повернуть `a.twice()` (де `const Animal& a = l;` для `Lion l;`), `by_value(l)`, `by_ref(l)` і `Dog{}.twice()`?
**Б.** Чому `by_value(l)` і `by_ref(l)` дають різне? Як називається те, що відбувається в `by_value`?
**В.** Які рядки синтаксично коректні? Поясніть кожен некоректний.
1. `Animal a;`
2. `Animal* p = new Puppy;`
3. `Lion l; Animal& r = l;`
4. `Puppy p; p.sound();`
5. `Cat c; Lion* pl = &c;`

**Г.** Невіртуальний метод `twice()` викликає віртуальний `sound()`. Чий `sound()` буде викликано для `Lion`? Як називається такий прийом?
--- answer
А: "rr", "m", "r", "ww". Б: by_value приймає Cat за значенням: з Lion копіюється лише частина Cat (відсікання, slicing), динамічний тип копії — Cat. by_ref працює з тим самим об'єктом Lion. В: 1 — ні: Animal абстрактний (чиста віртуальна sound); 2 — ні: class Puppy : Dog — закрите успадкування за замовчуванням, перетворення на базовий клас недоступне ззовні; 3 — так; 4 — ні: через закрите успадкування sound() у Puppy закритий; 5 — ні: базовий вказівник не перетворюється на похідний неявно. Г: Lion::sound() — виклик з невіртуального методу базового класу все одно віртуальний (через this). Прийом — «шаблонний метод» (non-virtual interface).
--- explain
**Чому.** Для `class` успадкування за замовчуванням закрите, для `struct` — відкрите. За закритого успадкування зв'язок «є» прихований від зовнішнього коду, тому `Puppy*` не перетворюється на `Animal*`.

Параметр за значенням створює новий об'єкт типу `Cat` копіювальним конструктором — частина `Lion` відкидається, vptr копії вказує на vtable `Cat`. Посилання зберігає динамічний тип.

**Перевірено:** вивід `rr m r ww`; рядки 1, 2, 4, 5 — помилки в GCC і Clang.

**Типова помилка:** `by_value(l)` → `r`, або вважати `class Puppy : Dog {}` відкритим успадкуванням.
--- sources
[Лекція 14, «Закрите успадкування»], [Лекція 14, «Зрізка»], [Лекція 15, «Абстрактні класи»], https://en.cppreference.com/w/cpp/language/derived_class, https://en.cppreference.com/w/cpp/language/abstract_class

=== q79
topic: Віртуальні функції та vtable
lecture: 15
level: 3
kind: Віртуальні деструктори, override/final
root: 0
weight: 2.0
--- show
struct Res { ~Res() { std::cout << "~Res "; } };
struct Base1 { ~Base1() { std::cout << "~B1 "; } };
struct Der1 : Base1 { Res r; ~Der1() { std::cout << "~D1 "; } };
struct Base2 { virtual ~Base2() { std::cout << "~B2 "; } };
struct Der2 : Base2 { Res r; ~Der2() override { std::cout << "~D2 "; } };

std::unique_ptr<Base2> p2 = std::make_unique<Der2>();
p2.reset();                                   // (1)
std::shared_ptr<Base1> s1 = std::make_shared<Der1>();
s1.reset();                                   // (2)
std::unique_ptr<Base1> u1 = std::make_unique<Der1>();
u1.reset();                                   // (3)
--- code
#include <iostream>
#include <memory>
struct Res { ~Res() { std::cout << "~Res "; } };
struct Base1 { ~Base1() { std::cout << "~B1 "; } };
struct Der1 : Base1 { Res r; ~Der1() { std::cout << "~D1 "; } };
struct Base2 { virtual ~Base2() { std::cout << "~B2 "; } };
struct Der2 : Base2 { Res r; ~Der2() override { std::cout << "~D2 "; } };
struct X { virtual void f(int) {} virtual void g() {} };
int main() {
    std::unique_ptr<Base2> p2 = std::make_unique<Der2>();
    p2.reset();
    std::cout << "| ";
    std::shared_ptr<Base1> s1 = std::make_shared<Der1>();
    s1.reset();
    std::cout << '\n';
}
--- expect
~D2 ~Res ~B2 | ~D1 ~Res ~B1 
--- cases
err|@struct Y : X { void f(long) override {} };
err|@struct Y : X { void f(int) const override {} };
ok|@struct Y : X { void f(int) override {} };
err|@struct Y final : X {};\nstruct Z : Y {};
err|@struct Y : X { void g() final {} };\nstruct Z : Y { void g() override {} };
--- prompt
{{CODE}}

**А.** Що виведуть рядки (1) і (2)?
**Б.** Чому (2) знищує `Der1` повністю, хоча деструктор `Base1` не віртуальний? Що можна сказати про (3)?
**В.** Дано `struct X { virtual void f(int); virtual void g(); };`. Які з оголошень у похідних класах коректні? Для некоректних — причина.
1. `struct Y : X { void f(long) override; };`
2. `struct Y : X { void f(int) const override; };`
3. `struct Y : X { void f(int) override; };`
4. `struct Y final : X {}; struct Z : Y {};`
5. `struct Y : X { void g() final; }; struct Z : Y { void g() override; };`

**Г.** Що змінилося б у рядку 1, якби `override` не було?
--- answer
А: (1) ~D2 ~Res ~B2; (2) ~D1 ~Res ~B1. Б: make_shared<Der1> створює контрольний блок, що пам'ятає справжній тип і викликає delete для Der1*, навіть коли shared_ptr перетворено на shared_ptr<Base1>. (3) — невизначена поведінка: unique_ptr<Base1> викликає delete через Base1*, а деструктор не віртуальний — ~D1 і ~Res не гарантовано. В: 1 — ні: f(long) нічого не заміщує (інша сигнатура); 2 — ні: const змінює сигнатуру; 3 — так; 4 — ні: від final-класу не можна успадковуватися; 5 — ні: final-метод не можна заміщувати. Г: компілювалося б, але f(long) стала б новою функцією, яка приховує X::f(int) — виклик через X& пішов би в X::f.
--- explain
**Чому.** Порядок знищення: тіло деструктора похідного класу, потім його поля у зворотному порядку, потім база. Якщо `delete` іде через вказівник на базу, без віртуального деструктора компілятор не знає справжнього типу — невизначена поведінка.

`shared_ptr` зберігає функцію видалення в контрольному блоці в момент створення з `Der1*`, тому знищує правильний тип. `unique_ptr<Base1>` за замовчуванням має `std::default_delete<Base1>` і цього не вміє.

`override` просить компілятор перевірити, що функція справді заміщує віртуальну; без нього помилка сигнатури тихо створює нову функцію.

**Перевірено:** вивід `~D2 ~Res ~B2 | ~D1 ~Res ~B1`; оголошення 1, 2, 4, 5 — помилки в GCC і Clang, 3 — коректне.

**Типова помилка:** вважати, що рядок (2) друкує лише `~B1`, або що `override` «необов'язковий і ні на що не впливає».
--- sources
[Лекція 15, «Віртуальні деструктори»], [Лекція 15, «Контроль заміщення віртуальних функцій»], [Лекція 14, «Деструктори не успадковуються»], https://en.cppreference.com/w/cpp/language/override, https://en.cppreference.com/w/cpp/memory/shared_ptr/shared_ptr

=== q81
topic: Класи та час життя
lecture: 11, 13, 18
level: 3
kind: Порядок полів, делегувальний конструктор, виключення
root: 1
weight: 2.0
--- show
struct Log {
    char c;
    explicit Log(char x) : c(x) { print('+', c); }
    ~Log() { print('-', c); }
};
struct Widget {
    Log b;
    Log a;
    int n;
    Widget() : Widget(3) { print("W0"); }
    Widget(int k) : a('a'), b('b'), n(k) {
        print('W', n);
        if (k < 0) throw 1;
    }
    Widget(char) : Widget(5) { throw 2; }
    ~Widget() { print("~W"); }
};
int main() {
    { Widget w; }
    print('|');
    try { Widget bad(-1); } catch (int) { print('c'); }
    print('|');
    try { Widget odd('x'); } catch (int) { print('c'); }
}
--- code
#include <iostream>
struct Log {
    char c;
    explicit Log(char x) : c(x) { std::cout << '+' << c; }
    ~Log() { std::cout << '-' << c; }
};
struct Widget {
    Log b;
    Log a;
    int n;
    Widget() : Widget(3) { std::cout << "W0"; }
    Widget(int k) : a('a'), b('b'), n(k) {
        std::cout << 'W' << n;
        if (k < 0) throw 1;
    }
    Widget(char) : Widget(5) { throw 2; }
    ~Widget() { std::cout << "~W"; }
};
int main() {
    { Widget w; }
    std::cout << '|';
    try { Widget bad(-1); } catch (int) { std::cout << 'c'; }
    std::cout << '|';
    try { Widget odd('x'); } catch (int) { std::cout << 'c'; }
    std::cout << '\n';
}
--- expect
+b+aW3W0~W-a-b|+b+aW-1-a-bc|+b+aW5~W-a-bc
--- prompt
Функція `print(...)` виводить аргументи підряд без пробілів.

{{CODE}}

**А.** Що виведе блок `{ Widget w; }`? Чому `b` створюється раніше за `a`, хоча в списку ініціалізації `a` стоїть першим?
**Б.** Що виведе `Widget bad(-1)`? Чому `~W` не друкується, а `-a-b` — друкуються?
**В.** Що виведе `Widget odd('x')`? Чому тут `~W` друкується, хоча конструктор теж кинув виключення?
**Г.** Яке попередження дасть GCC з `-Wall` для цього класу і як його прибрати?
--- answer
А: +b+aW3W0~W-a-b. Поля ініціалізуються в порядку оголошення в класі (b, потім a), порядок у списку ініціалізації ігнорується; делегувальний конструктор спершу повністю виконує Widget(3), потім своє тіло. Знищення — у зворотному порядку: тіло ~W, потім a, потім b. Б: +b+aW-1-a-bc. Конструктор не завершився — об'єкт не вважається створеним, його деструктор не викликається; але вже створені поля знищуються автоматично у зворотному порядку. В: +b+aW5~W-a-bc. Після завершення цільового конструктора Widget(5) об'єкт уже вважається створеним; якщо далі кидає тіло делегувального конструктора, викликається повний деструктор. Г: -Wreorder: «a буде ініціалізовано після b»; переставте ініціалізатори в порядку оголошення: b('b'), a('a'), n(k).
--- explain
**Чому.** Порядок ініціалізації визначає лише порядок оголошення полів — так деструктор може знищувати їх у точно зворотному порядку.

Якщо конструктор кидає, знищуються лише повністю створені підоб'єкти. Для делегувального конструктора стандарт вважає об'єкт створеним, щойно закінчився **цільовий** конструктор, тому виключення з тіла делегувального викликає `~Widget()`.

**Перевірено:** вивід `+b+aW3W0~W-a-b|+b+aW-1-a-bc|+b+aW5~W-a-bc` (GCC і Clang); GCC з `-Wall` попереджає `-Wreorder`.

**Типова помилка:** `+a+b…` за порядком у списку ініціалізації; `~W` у сценарії `bad(-1)`.
--- sources
[Лекція 11, «Список ініціалізації»], [Лекція 11, «Деструктори»], [Лекція 18, «Використання виключень»], https://en.cppreference.com/w/cpp/language/constructor#Delegating_constructor, https://en.cppreference.com/w/cpp/language/function-try-block

=== q83
topic: Динамічна пам'ять і розумні вказівники
lecture: 31
level: 3
kind: Стан після операції · unique_ptr: move, release, reset, масив, deleter
root: 28
weight: 2.0
--- show
struct T {
    int id;
    explicit T(int i) : id(i) { print('+', id); }
    ~T() { print('-', id); }
};
int main() {
    auto a = std::make_unique<T>(1);
    auto b = std::move(a);                     // (I)
    T* raw = b.release();                      // (II)
    std::unique_ptr<T> c(raw);
    c.reset(new T(2));                         // (III)
    std::unique_ptr<T[]> arr(new T[2]{T(3), T(4)});
    auto del = [](T* p) { print('D'); delete p; };
    std::unique_ptr<T, decltype(del)> d(new T(5), del);
}                                              // (IV)
--- code
#include <iostream>
#include <memory>
#include <utility>
struct T {
    int id;
    explicit T(int i) : id(i) { std::cout << '+' << id; }
    ~T() { std::cout << '-' << id; }
};
int main() {
    {
        auto a = std::make_unique<T>(1);
        auto b = std::move(a);
        std::cout << (a == nullptr);
        T* raw = b.release();
        std::cout << (b == nullptr);
        std::unique_ptr<T> c(raw);
        c.reset(new T(2));
        std::unique_ptr<T[]> arr(new T[2]{T(3), T(4)});
        auto del = [](T* p) { std::cout << 'D'; delete p; };
        std::unique_ptr<T, decltype(del)> d(new T(5), del);
        std::cout << '|';
    }
    std::cout << '\n';
}
--- expect
+111+2-1+3+4+5|D-5-4-3-2
--- cases
err|auto c = std::make_unique<T>(1);\nstd::unique_ptr<T> e = c;
ok|auto c = std::make_unique<T>(1);\nstd::unique_ptr<T> e = std::move(c);
ok|auto c = std::make_unique<T>(1);\nstd::shared_ptr<T> s = std::move(c);
err|std::unique_ptr<T> u = std::make_shared<T>(1);
--- prompt
Функція `print(...)` виводить аргументи підряд.

{{CODE}}

**А.** Хто володіє об'єктом `T(1)` після (I)? Після (II)? Чи знищено `T(1)` у (II)?
**Б.** Що виведе (III) і в якому порядку? Чому новий об'єкт створюється раніше, ніж знищується старий?
**В.** Що виведе (IV)? Поясніть порядок і чому для `arr` викликаються обидва деструктори.
**Г.** Які рядки коректні?
1. `std::unique_ptr<T> e = c;`
2. `std::unique_ptr<T> e = std::move(c);`
3. `std::shared_ptr<T> s = std::move(c);`
4. `std::unique_ptr<T> u = std::make_shared<T>(1);`

**Д.** Що сталося б, якби після (II) ми не створили `c` з `raw`?
--- answer
А: після (I) — b (a порожній); після (II) — ніхто: release() лише віддає сирий вказівник і обнуляє b, нічого не знищує. Б: +2-1: аргумент new T(2) обчислюється до виклику reset, потім reset зберігає новий вказівник і видаляє старий. В: |D-5-4-3-2: локальні змінні знищуються у зворотному порядку оголошення — d (deleter друкує D, потім ~T), arr (unique_ptr<T[]> викликає delete[] — елементи у зворотному порядку: -4-3), c (-2); b і a порожні. Г: 1 — ні: копіювання заборонене; 2 — так; 3 — так: shared_ptr приймає володіння з unique_ptr&&; 4 — ні: зі спільного володіння в одноосібне перетворення немає. Д: витік T(1): ніхто не викликав би delete.
--- explain
**Чому.** `unique_ptr` — єдиний власник: переміщення передає вказівник і обнуляє джерело. `release()` відмовляється від володіння без знищення — відповідальність переходить до того, хто взяв вказівник. `reset(p)` спершу запам'ятовує `p`, потім видаляє старий об'єкт.

Спеціалізація `unique_ptr<T[]>` викликає `delete[]`, який знищує всі елементи у зворотному порядку. Власний deleter входить у тип `unique_ptr`.

**Перевірено:** вивід `+111+2-1+3+4+5|D-5-4-3-2` (GCC і Clang, ASan без витоків).

**Типова помилка:** вважати, що `release()` знищує об'єкт, або писати `-3-4` для масиву.
--- sources
[Лекція 31, «std::unique_ptr»], [Лекція 31, «std::shared_ptr»], https://en.cppreference.com/w/cpp/memory/unique_ptr/release, https://en.cppreference.com/w/cpp/memory/unique_ptr/reset

=== q85
topic: Словникові типи
lecture: 31
level: 3
kind: tuple і структурні прив'язки, any, span, optional
root: 0
weight: 1.0
--- show
std::tuple<int, std::string, double> t{1, "x", 2.5};
auto [i, s, d] = t;
i = 10;                                    // (1)
auto& [ri, rs, rd] = t;
ri = 20;                                   // (2)
int a = 1, b = 2;
std::tie(a, b) = std::pair(b, a);          // (3)
std::any x = 5;                            // (4)
int arr[]{1, 2, 3, 4};
std::span<int> sp(arr, 3);
sp.subspan(1)[0] = 9;                      // (5)
std::optional<int> o;                      // (6)
--- code
#include <any>
#include <iostream>
#include <optional>
#include <span>
#include <string>
#include <tuple>
#include <utility>
int main() {
    std::tuple<int, std::string, double> t{1, "x", 2.5};
    auto [i, s, d] = t;
    i = 10;
    std::cout << std::get<0>(t) << ' ';
    auto& [ri, rs, rd] = t;
    ri = 20;
    std::cout << std::get<0>(t) << std::get<std::string>(t) << ' ';
    int a = 1, b = 2;
    std::tie(a, b) = std::pair(b, a);
    std::cout << a << b << ' ';
    std::any x = 5;
    std::cout << std::any_cast<int>(x);
    try {
        long l = std::any_cast<long>(x);
        std::cout << l;
    } catch (const std::bad_any_cast&) {
        std::cout << "bac";
    }
    int arr[]{1, 2, 3, 4};
    std::span<int> sp(arr, 3);
    sp.subspan(1)[0] = 9;
    std::cout << ' ' << sp.size() << sp.subspan(1).size() << arr[1] << ' ';
    std::optional<int> o;
    std::cout << o.value_or(7);
    try {
        std::cout << o.value();
    } catch (const std::bad_optional_access&) {
        std::cout << "boa";
    }
    std::cout << '\n';
}
--- expect
1 20x 21 5bac 329 7boa
--- cases
err|std::tuple<int, int> p{1, 2};\nint v = std::get<int>(p);
ok|std::tuple<int, long> p{1, 2};\nint v = std::get<int>(p);
err|std::tuple<int, int> p{1, 2};\nauto [m] = p;
--- prompt
Рядки виконуються послідовно.

{{CODE}}

**А.** Чому дорівнює `std::get<0>(t)` після (1)? Після (2)? Поясніть різницю між двома структурними прив'язками.
**Б.** Чому дорівнюють `a` і `b` після (3)? Чому це працює, хоча `std::tie` повертає кортеж посилань?
**В.** Після (4): що поверне `std::any_cast<int>(x)` і що станеться в `std::any_cast<long>(x)`?
**Г.** Після (5): чому дорівнюють `sp.size()`, `sp.subspan(1).size()` і `arr[1]`? Чи володіє `span` даними?
**Д.** Після (6): що повернуть `o.value_or(7)` і `o.value()`?
**Е.** Які рядки коректні: `std::get<int>(std::tuple<int, int>{})`; `std::get<int>(std::tuple<int, long>{})`; `auto [m] = std::tuple<int, int>{};`?
--- answer
А: 1, потім 20. auto [i, s, d] = t копіює кортеж у прихований об'єкт, і i — ім'я елемента копії; auto& [...] прив'язує імена до елементів самого t. Б: a = 2, b = 1: std::pair(b, a) спершу копіює значення (2, 1) у тимчасову пару, потім присвоюється через посилання в tie. В: 5; кидається std::bad_any_cast — any_cast вимагає точного типу, long ≠ int. Г: 3, 2, 9 — span лише вікно на чужий масив, зміна через span змінює arr. Д: 7; value() на порожньому optional кидає std::bad_optional_access. Е: 1 — ні: тип int зустрічається двічі — неоднозначно; 2 — так; 3 — ні: кількість імен мусить дорівнювати кількості елементів.
--- explain
**Чому.** Структурна прив'язка спершу створює прихований об'єкт `auto e = t;` (або `auto& e = t;`), а імена стають псевдонімами його елементів. Тому кваліфікатор біля `auto` визначає, копія це чи посилання.

`std::any_cast<T>` не робить перетворень — лише перевіряє, що збережено саме `T`. `std::span` не володіє пам'яттю: це вказівник і розмір.

**Перевірено:** вивід `1 20x 21 5bac 329 7boa` (GCC і Clang); `get<int>` для `tuple<int, int>` і `auto [m]` — помилки компіляції.

**Типова помилка:** вважати, що `i = 10` змінює `t`, або що `any_cast<long>` поверне 5.
--- sources
[Лекція 31, «vocabulary types»], [Лекція 31, «std::span (C++20)»], [Лекція 31, «Доступ до збереженого значення – 2»], https://en.cppreference.com/w/cpp/language/structured_binding, https://en.cppreference.com/w/cpp/utility/any/any_cast

=== q87
topic: Контейнери й ітератори
lecture: 21, 23
level: 3
kind: Розмір і місткість, стабільність ітераторів, вибір контейнера
root: 19
weight: 2.0
--- show
std::vector<int> v;
v.reserve(8);
v.resize(3);                               // (1)
v.resize(5, 9);                            // (2)

std::list<int> l{1, 2, 3};
auto it = std::next(l.begin());
l.push_front(0);
l.erase(l.begin());                        // (3)

std::set<int> s{5, 1, 5, 3};
bool ins = s.insert(3).second;             // (4)

std::unordered_map<int, int> um;
um[1] = 10;
int& r = um[1];
for (int k = 2; k < 200; ++k) um[k] = k;   // (5)
--- code
#include <iostream>
#include <iterator>
#include <list>
#include <set>
#include <unordered_map>
#include <vector>
int main() {
    std::vector<int> v;
    v.reserve(8);
    v.resize(3);
    std::cout << v.size() << (v.capacity() >= 8) << ' ';
    v.resize(5, 9);
    for (int e : v) std::cout << e;
    std::list<int> l{1, 2, 3};
    auto it = std::next(l.begin());
    l.push_front(0);
    l.erase(l.begin());
    std::cout << ' ' << *it << ' ';
    std::set<int> s{5, 1, 5, 3};
    bool ins = s.insert(3).second;
    std::cout << s.size() << ins;
    for (int e : s) std::cout << e;
    std::unordered_map<int, int> um;
    um[1] = 10;
    std::size_t b0 = um.bucket_count();
    int& r = um[1];
    for (int k = 2; k < 200; ++k) um[k] = k;
    std::cout << ' ' << r << (um.bucket_count() > b0) << '\n';
}
--- expect
31 00099 2 30135 101
--- prompt
{{CODE}}

**А.** Після (1) і (2): чому дорівнюють `v.size()`, елементи `v` і що можна сказати про `v.capacity()`? Чим `reserve` відрізняється від `resize`?
**Б.** Після (3): чи дійсний `it` і чому дорівнює `*it`? Чи було б так само для `std::vector`?
**В.** Після (4): чому дорівнюють `s.size()`, `ins` і порядок обходу `s`?
**Г.** Після (5) таблиця `um` перехешувалась. Чи дійсне посилання `r` і чому дорівнює? А ітератори `um`?
**Д.** Оберіть контейнер і коротко обґрунтуйте: (а) часті вставки в середину зі збереженням ітераторів на інші елементи; (б) пошук за ключем з обходом у порядку зростання; (в) додавання й видалення з обох кінців з доступом за індексом.
--- answer
А: (1) size 3, елементи 0 0 0, capacity ≥ 8; (2) size 5: 0 0 0 9 9. reserve змінює лише місткість (виділяє пам'ять без створення елементів), resize змінює кількість елементів (нові ініціалізуються значенням). Б: так, *it = 2: у list вставка й видалення інших елементів не інвалідують ітератори. У vector push_front немає, а вставка на початок (insert(begin())) зсуває елементи — ітератор став би недійсним. В: 3, false, 1 3 5: set зберігає унікальні ключі в порядку зростання; insert повертає пару (ітератор, чи вставлено). Г: так, r = 10: перехешування інвалідує ітератори, але не посилання й вказівники на елементи. Д: (а) std::list; (б) std::map / std::set — упорядковані; (в) std::deque.
--- explain
**Чому.** `reserve(n)` гарантує місткість не менше `n` без зміни `size()`. Точне значення `capacity()` стандарт не фіксує — лише «не менше».

`list` — вузли, з'єднані вказівниками: вставка чи видалення змінює лише сусідні зв'язки, інші вузли не рухаються. У `unordered_map` вузли також окремі; перехешування переставляє лише списки кошиків, тому посилання лишаються дійсними, а ітератори — ні.

**Перевірено:** вивід `31 00099 2 30135 101` (GCC і Clang, ASan без помилок).

**Типова помилка:** після `reserve(8)` вважати `size() == 8`, або вважати, що перехешування робить недійсними посилання.
--- sources
[Лекція 21, «capacity — 1»], [Лекція 21, «Інвалідація ітераторів»], [Лекція 23, «Вставка елементів — 1»], https://en.cppreference.com/w/cpp/container#Iterator_invalidation, https://en.cppreference.com/w/cpp/container/unordered_map/rehash

=== q89
topic: Ranges, модулі, рефлексія
lecture: 32, 34
level: 3
kind: Конвеєри views + модулі оглядово
root: 0
weight: 1.0
--- show
std::map<std::string, int> m{{"b", 2}, {"a", 1}, {"c", 3}};
std::vector<int> v{4, 8, 15, 16, 23, 42};

auto r1 = m | std::views::keys | std::views::reverse;
auto r2 = v | std::views::take_while([](int x) { return x < 20; })
            | std::views::drop(1);
auto r3 = std::views::iota(1)
        | std::views::transform([](int x) { return x * x; })
        | std::views::filter([](int x) { return x % 2 == 1; })
        | std::views::take(3);
--- code
#include <iostream>
#include <map>
#include <ranges>
#include <string>
#include <vector>
int main() {
    std::map<std::string, int> m{{"b", 2}, {"a", 1}, {"c", 3}};
    std::vector<int> v{4, 8, 15, 16, 23, 42};
    auto r1 = m | std::views::keys | std::views::reverse;
    auto r2 = v | std::views::take_while([](int x) { return x < 20; }) | std::views::drop(1);
    auto r3 = std::views::iota(1) | std::views::transform([](int x) { return x * x; }) | std::views::filter([](int x) { return x % 2 == 1; }) | std::views::take(3);
    for (const auto& k : r1) std::cout << k;
    std::cout << ' ';
    for (int x : r2) std::cout << x << ',';
    std::cout << ' ';
    for (int x : r3) std::cout << x << ',';
    v[2] = 1;
    std::cout << ' ';
    for (int x : r2) std::cout << x << ',';
    std::cout << '\n';
}
--- expect
cba 8,15,16, 1,9,25, 8,1,16,
--- prompt
{{CODE}}

**А.** Що виведуть цикли по `r1`, `r2` і `r3`?
**Б.** `std::views::iota(1)` нескінченна. Чому цикл по `r3` завершується? Що сталося б, якби `take(3)` стояв перед `filter`?
**В.** Після `v[2] = 1;` знову обходимо `r2`. Що виведе цикл і чому view «бачить» зміну?
**Г.** Модулі (без коду). Для кожного твердження — «так» чи «ні»:
1. `import geometry;` робить видимими всі функції модуля, зокрема без `export`.
2. Макрос, визначений у звичайному модулі, не потрапляє до того, хто його імпортує.
3. `#include` можна писати в глобальному фрагменті модуля після `module;`.
4. Модулі замінюють простори імен: два модулі не можуть експортувати однакове ім'я.
5. Модулі пришвидшують виконання програми.
--- answer
А: cba; 8,15,16,; 1,9,25,. Б: take(3) зупиняє обхід після трьох елементів, а решту нескінченної послідовності ніхто не запитує — views ліниві. Якби take(3) стояв перед filter, бралися б 1, 4, 9, а з них лишилися б лише непарні: 1, 9. В: 8,1,16, — view не копіює дані, а щоразу читає v через ітератори. Г: 1 — ні, видно лише export; 2 — так; 3 — так; 4 — ні, простори імен лишаються потрібними; 5 — ні, пришвидшують лише збірку.
--- explain
**Чому.** `views::keys` бере перший елемент кожної пари (map упорядкований: a, b, c), `reverse` обходить навпаки. `take_while` зупиняється на першому елементі, що не задовольняє умову (23), `drop(1)` відкидає 4.

Views — ліниві «окуляри» на чужі дані: вони не зберігають елементів, тож бачать зміни контейнера (поки той живий і не інвалідовано ітератори).

Про модулі: `import` читає скомпільований інтерфейс, видно лише `export`, макроси не протікають; `#include` дозволено в глобальному фрагменті.

**Перевірено:** вивід `cba 8,15,16, 1,9,25, 8,1,16,` (GCC і Clang). Пункт Г — теорія за лекцією 34, без компіляції.

**Типова помилка:** вважати, що `iota(1)` спершу будує всю послідовність, або що `import` бачить усе.
--- sources
[Лекція 32, «Ідея»], [Лекція 32, «Композиція»], [Лекція 34, «Структура»], [Лекція 34, «Global module»], https://en.cppreference.com/w/cpp/ranges/take_while_view, https://en.cppreference.com/w/cpp/language/modules

=== q90
topic: Фундаментальні типи та перетворення
lecture: 16
level: 3
kind: Таблиця «Вираз / Тип / Значення» + Г/П
root: 18
weight: 1.0
--- show
unsigned char a = 200, b = 100;
short sh = -1;
unsigned short us = 65535;

auto s = a + b;
unsigned char c = a + b;
auto e = (sh == us);
auto f = (-1 < 0u);
auto g = 7 / 2 * 2.0;
auto k = 10 % -3;
auto n = -8 >> 1;
--- code
#include <iostream>
#include <type_traits>
int main() {
    unsigned char a = 200, b = 100;
    short sh = -1;
    unsigned short us = 65535;
    auto s = a + b;
    unsigned char c = a + b;
    auto e = (sh == us);
    auto f = (-1 < 0u);
    auto g = 7 / 2 * 2.0;
    auto k = 10 % -3;
    auto n = -8 >> 1;
    static_assert(std::is_same_v<decltype(s), int>);
    static_assert(std::is_same_v<decltype(g), double>);
    static_assert(std::is_same_v<decltype(e), bool>);
    std::cout << s << ' ' << +c << ' ' << e << f << ' ' << g << ' ' << k << ' ' << n << '\n';
}
--- expect
300 44 00 6 1 -4
--- cases
ok|static_assert(sizeof(char) == 1);
ok|static_assert(sizeof(short) <= sizeof(int) && sizeof(int) <= sizeof(long));
--- prompt
Вважайте, що `short` має 16 бітів, `int` — 32, `unsigned char` — 8.

{{CODE}}

**А.** Заповніть таблицю.

| Змінна | Тип | Значення |
|---|---|---|
| `s` |  |  |
| `c` |  |  |
| `e` |  |  |
| `f` |  |  |
| `g` |  |  |
| `k` |  |  |
| `n` |  |  |

**Б.** Чому `s` дорівнює 300, хоча обидва операнди — `unsigned char`? Чому `e` — `false`, хоча обидві змінні «складаються з одиниць»?
**В.** Чому `f` — `false`? Як переписати порівняння, щоб воно було математично правильним?
**Г.** Позначте **Г** (гарантовано стандартом) або **П** (залежить від платформи):
1. `sizeof(char) == 1`
2. `sizeof(int) == 4`
3. `char` — знаковий тип
4. `sizeof(short) <= sizeof(int)`
5. `int` має щонайменше 16 бітів
6. `sizeof(bool) == 1`
--- answer
А: s — int, 300; c — unsigned char, 44 (300 mod 256); e — bool, false; f — bool, false; g — double, 6 (7 / 2 = 3, потім 3 * 2.0); k — int, 1 (знак остачі — як у діленого); n — int, −4 (з C++20 зсув від'ємного вправо — арифметичний). Б: перед арифметикою типи, менші за int, просуваються до int: 200 + 100 = 300 без переповнення. У sh == us обидва операнди просуваються до int: −1 і 65535 — різні значення. В: −1 перетворюється на unsigned (4294967295), а це не менше за 0. Правильно: std::cmp_less(-1, 0u) (C++20) або порівнювати в знаковому типі. Г: 1 — Г; 2 — П; 3 — П; 4 — Г; 5 — Г; 6 — П.
--- explain
**Чому.** Цілочисельне просування: `bool`, `char`, `short` та їхні беззнакові варіанти, якщо всі їхні значення вміщуються в `int`, перетворюються на `int`. Тому `unsigned char + unsigned char` — `int`, а `unsigned short` (16 бітів) теж стає `int`, і −1 ≠ 65535.

`int` і `unsigned int` одного рангу — тоді знаковий операнд стає беззнаковим. Присвоєння 300 у `unsigned char` — за модулем 256.

З C++20 знакові цілі мають доповняльний код, і `>>` від'ємного числа визначено як арифметичний зсув.

**Перевірено:** вивід `300 44 00 6 1 -4`; `static_assert` на типи `s`, `g`, `e` проходять (GCC і Clang).

**Типова помилка:** `s = 44` («переповнення unsigned char»), `e = true`, `g = 7`.
--- sources
[Лекція 16, «Коротко про перетворення типів»], https://en.cppreference.com/w/cpp/language/implicit_conversion#Integral_promotion, https://en.cppreference.com/w/cpp/utility/intcmp, https://en.cppreference.com/w/cpp/language/types

=== q91
topic: Фундаментальні типи та перетворення
lecture: 16
level: 4
kind: Понад мідтерм · типи літералів, переповнення, дійсні числа
root: 18
weight: 1.0
--- show
std::uint16_t x = 65535;
auto y = x * x;                         // (1)
auto z = x * 1u * x;                    // (2)
auto lit = -2147483648;                 // (3)
auto w = 0x7FFFFFFF + 1u;               // (4)
auto sh = static_cast<unsigned>(-1) >> 28;   // (5)
bool f1 = (16777217.0f == 16777216.0f); // (6)
bool f2 = (0.1 + 0.2 == 0.3);           // (7)
int big = 2147483647;
int ov = big + 1;                       // (8)
--- code
#include <cstdint>
#include <iostream>
#include <type_traits>
int main() {
    std::uint16_t x = 65535;
    auto z = x * 1u * x;
    auto lit = -2147483648;
    auto w = 0x7FFFFFFF + 1u;
    auto sh = static_cast<unsigned>(-1) >> 28;
    bool f1 = (16777217.0f == 16777216.0f);
    bool f2 = (0.1 + 0.2 == 0.3);
    static_assert(std::is_same_v<decltype(x * x), int>);
    static_assert(std::is_same_v<decltype(z), unsigned>);
    static_assert(std::is_same_v<decltype(lit), long>);
    static_assert(std::is_same_v<decltype(w), unsigned>);
    static_assert(std::is_same_v<decltype(0x80000000), unsigned>);
    static_assert(std::is_same_v<decltype(2147483648), long>);
    std::cout << z << ' ' << lit << ' ' << w << ' ' << sh << ' ' << f1 << f2 << '\n';
}
--- expect
4294836225 -2147483648 2147483648 15 10
--- prompt
Платформа: x86-64 Linux: `int` — 32 біти, `long` — 64 біти, `float` і `double` — IEEE 754.

{{CODE}}

**А.** Який тип має `x * x` у (1)? Чи визначено значення `y`? Чому?
**Б.** Чому (2) — коректне і чому дорівнює `z`?
**В.** Який тип має `lit` у (3)? Чому не `int`, хоча −2147483648 — найменше значення `int`? А типи літералів `2147483648` і `0x80000000`?
**Г.** Чому дорівнюють `w` у (4) і `sh` у (5)?
**Д.** Чому дорівнюють `f1` у (6) і `f2` у (7)? Поясніть кожне.
**Е.** Що можна сказати про (8)? Чим вона відрізняється від `unsigned u = 4294967295u; u + 1`?
--- answer
А: int — uint16_t просувається до int; 65535 · 65535 = 4294836225 > INT_MAX, тож знакове переповнення — невизначена поведінка, значення y не визначено. Б: множення на 1u переводить обчислення в unsigned, де арифметика за модулем 2^32: 4294836225 вміщується, z = 4294836225. В: long. −2147483648 — це унарний мінус, застосований до літерала 2147483648; той не вміщується в int, тому десятковий літерал отримує наступний тип зі списку int → long → long long, тобто long. 0x80000000 — unsigned int: шістнадцяткові літерали можуть ставати беззнаковими. Г: w = 2147483648 (unsigned); sh = 15 (0xFFFFFFFF зсунуте на 28 — чотири одиниці). Д: f1 = true: float має 24 біти мантиси, 16777217 = 2^24 + 1 не зображується і округлюється до 16777216; f2 = false: 0.1, 0.2 і 0.3 не зображуються точно, сума дає 0.30000000000000004. Е: (8) — знакове переповнення, невизначена поведінка (компілятор може вважати, що його не буває); беззнакове u + 1 визначено й дорівнює 0.
--- explain
**Чому.** Просування до `int` відбувається й тоді, коли воно шкодить: `uint16_t * uint16_t` рахується в `int` і може переповнитися. Тип десяткового літерала без суфікса — перший з `int`, `long`, `long long`, що вміщує значення; для шістнадцяткових до списку додаються беззнакові типи. Мінус — окремий оператор, а не частина літерала.

`float` точно зображує цілі лише до 2^24. Двійкові дроби не зображують точно 0.1 — порівнювати `double` через `==` небезпечно.

**Перевірено:** вивід `4294836225 -2147483648 2147483648 15 10`; `static_assert` на типи `x * x` (int), `lit` (long), `0x80000000` (unsigned), `2147483648` (long) проходять у GCC і Clang. Рядки (1) і (8) у перевірену програму не входять: це невизначена поведінка (UBSan її фіксує).

**Типова помилка:** `x * x` — «unsigned, бо обидва беззнакові»; `lit` — `int`.
--- sources
[Лекція 16, «Коротко про перетворення типів»], https://en.cppreference.com/w/cpp/language/integer_literal, https://en.cppreference.com/w/cpp/language/operator_arithmetic#Overflows, https://en.cppreference.com/w/cpp/types/climits

=== q92
topic: Посилання, переміщення, forwarding
lecture: 29
level: 3
kind: Категорії значень і вибір перевантаження
root: 4
weight: 1.0
--- show
const char* f(int&)        { return "L"; }
const char* f(const int&)  { return "C"; }
const char* f(int&&)       { return "R"; }

int x = 1;
const int cx = 2;
int&& rr = 5;
auto&& a = x;
auto&& b = 5;
--- code
#include <iostream>
#include <string>
#include <type_traits>
#include <utility>
const char* f(int&) { return "L"; }
const char* f(const int&) { return "C"; }
const char* f(int&&) { return "R"; }
int main() {
    int x = 1;
    const int cx = 2;
    int&& rr = 5;
    auto&& a = x;
    auto&& b = 5;
    static_assert(std::is_same_v<decltype(a), int&>);
    static_assert(std::is_same_v<decltype(b), int&&>);
    static_assert(std::is_same_v<decltype((x)), int&>);
    static_assert(std::is_same_v<decltype(x), int>);
    std::cout << f(x) << f(cx) << f(5) << f(std::move(x)) << f(std::move(cx)) << f(x + 0) << f(rr) << f(static_cast<int&&>(rr)) << f(b) << '\n';
}
--- expect
LCRRCRLRL
--- prompt
{{CODE}}

**А.** Що поверне кожен виклик?

| Виклик | Результат |
|---|---|
| `f(x)` |  |
| `f(cx)` |  |
| `f(5)` |  |
| `f(std::move(x))` |  |
| `f(std::move(cx))` |  |
| `f(x + 0)` |  |
| `f(rr)` |  |
| `f(static_cast<int&&>(rr))` |  |

**Б.** Чому `f(rr)` обирає `int&`, хоча `rr` має тип `int&&`?
**В.** Чому `f(std::move(cx))` не обирає `f(int&&)`? Що саме робить `std::move`?
**Г.** Які типи мають `a` і `b` (`auto&& a = x; auto&& b = 5;`)? Що поверне `f(b)`?
**Д.** Чим відрізняються `decltype(x)` і `decltype((x))`?
--- answer
А: L, C, R, R, C, R, L, R. Б: іменована змінна — завжди lvalue, незалежно від того, що її тип — rvalue-посилання; тип і категорія значення — різні речі. В: std::move — лише static_cast до T&&; для const int виходить const int&&, а int&& не може прив'язатися до константи, тому краща const int&. Г: a — int& (з lvalue x), b — int&& (з rvalue 5); f(b) — "L", бо b — ім'я, тобто lvalue. Д: decltype(x) — оголошений тип int; decltype((x)) — тип виразу-lvalue, тобто int&.
--- explain
**Чому.** Категорія значення — властивість **виразу**: ім'я змінної — lvalue, результат `std::move` чи `static_cast<T&&>` — xvalue, `x + 0` чи літерал — prvalue. Перевантаження обирається за категорією й константністю аргументу.

`auto&&` — forwarding reference: з lvalue виводиться посилання на lvalue, з rvalue — на rvalue. `decltype` без дужок дає оголошений тип сутності, з дужками — тип виразу з урахуванням категорії.

**Перевірено:** вивід `LCRRCRLRL`; `static_assert` на типи `a`, `b`, `decltype((x))` проходять (GCC і Clang).

**Типова помилка:** `f(rr)` → `R`, `f(std::move(cx))` → `R`.
--- sources
[Лекція 29, «std::move()»], [Лекція 29, «Forwarding reference»], https://en.cppreference.com/w/cpp/language/value_category, https://en.cppreference.com/w/cpp/language/decltype

=== q93
topic: Посилання, переміщення, forwarding
lecture: 29
level: 4
kind: Понад мідтерм · forward vs move, копіювання й елізія
root: 3
weight: 1.0
--- show
struct S {
    S() {}
    S(const S&) { print('c'); }
    S(S&&) noexcept { print('m'); }
};
void sink(S) {}
template <typename T> void relay(T&& x)      { sink(std::forward<T>(x)); }
template <typename T> void relay_bad(T&& x)  { sink(x); }
template <typename T> void relay_move(T&& x) { sink(std::move(x)); }
S make() { return S{}; }

int main() {
    S a;
    relay(a);            // (1)
    relay(S{});          // (2)
    relay_bad(S{});      // (3)
    relay_move(a);       // (4)
    S b = make();        // (5)
    S c = std::move(make());   // (6)
    const S d;
    S e = std::move(d);  // (7)
}
--- code
#include <iostream>
#include <utility>
struct S {
    S() {}
    S(const S&) { std::cout << 'c'; }
    S(S&&) noexcept { std::cout << 'm'; }
};
void sink(S) {}
template <typename T> void relay(T&& x) { sink(std::forward<T>(x)); }
template <typename T> void relay_bad(T&& x) { sink(x); }
template <typename T> void relay_move(T&& x) { sink(std::move(x)); }
S make() { return S{}; }
int main() {
    S a;
    relay(a);
    std::cout << ' ';
    relay(S{});
    std::cout << ' ';
    relay_bad(S{});
    std::cout << ' ';
    relay_move(a);
    std::cout << ' ';
    S b = make();
    std::cout << '|';
    S c = std::move(make());
    std::cout << ' ';
    const S d;
    S e = std::move(d);
    std::cout << '\n';
}
--- expect
c m c m |m c
--- prompt
Функція `print(ch)` виводить символ. Між рядками у перевіреній версії друкується пробіл, перед (6) — `|`.

{{CODE}}

**А.** Що виведе кожен з рядків (1)–(4)? Для кожного вкажіть виведений `T`.
**Б.** Чим небезпечний `relay_move(a)` для викликача, хоча він «працює швидше»?
**В.** Що виведе (5)? Чому нічого не копіюється й не переміщується? Чи це оптимізація, на яку не можна покладатися?
**Г.** Що виведе (6) і чому `std::move` тут шкодить?
**Д.** Що виведе (7)? Чому `std::move` константного об'єкта копіює?
--- answer
А: (1) c — T = S&, forward повертає lvalue, sink копіює; (2) m — T = S, forward дає rvalue, переміщення; (3) c — x усередині — іменоване lvalue, без forward завжди копія; (4) m — T = S&, але std::move безумовно робить rvalue. Б: relay_move «краде» вміст a, хоча викликач передав lvalue і очікує, що a лишиться незмінним; після виклику a — у дійсному, але невизначеному стані. В: нічого: з C++17 повернення prvalue (return S{}) і ініціалізація з prvalue гарантовано без копії/переміщення — об'єкт створюється одразу в b; це правило мови, не оптимізація. Г: m: std::move(make()) перетворює prvalue на xvalue, і гарантована елізія зникає — потрібне переміщення. Д: c: std::move(d) дає const S&&, до S&& він не прив'язується, тож обирається S(const S&).
--- explain
**Чому.** `std::forward<T>(x)` повертає rvalue лише тоді, коли `T` — не посилання (тобто аргумент був rvalue). `std::move` перетворює на rvalue завжди. Тому в шаблонах з `T&&` для передачі далі пишуть `forward`, а `move` — лише для власних об'єктів, які більше не потрібні.

З C++17 prvalue не «копіюється» — він ініціалізує цільовий об'єкт напряму. Будь-яке перетворення на xvalue (`std::move`) цю гарантію ламає.

**Перевірено:** вивід `c m c m |m c` (GCC і Clang); у (5) конструктори копіювання й переміщення не викликаються.

**Типова помилка:** (3) → `m` («аргумент же тимчасовий»), (5) → `m`, (7) → `m`.
--- sources
[Лекція 29, «Perfect forwarding»], [Лекція 29, «std::move()»], [Лекція 29, «Forwarding reference»], https://en.cppreference.com/w/cpp/language/copy_elision, https://en.cppreference.com/w/cpp/utility/forward

=== q94
topic: Ініціалізація: агрегати, звуження
lecture: 28
level: 3
kind: Таблиця «Оголошення / Коректне? / Значення»
root: 23
weight: 2.0
--- show
std::vector<int> v1(3, 1);
std::vector<int> v2{3, 1};
std::vector<int> v3(3);
std::vector<int> v4{3};
std::string s1(3, 'a');
std::string s2{3, 'a'};
struct Agg { int a; double b; int c[2]; };
Agg g{1};
auto x1{5};
auto x2 = {5};
int w();
--- code
#include <initializer_list>
#include <iostream>
#include <string>
#include <type_traits>
#include <vector>
struct Agg { int a; double b; int c[2]; };
int main() {
    std::vector<int> v1(3, 1);
    std::vector<int> v2{3, 1};
    std::vector<int> v3(3);
    std::vector<int> v4{3};
    std::string s1(3, 'a');
    std::string s2{3, 'a'};
    Agg g{1};
    auto x1{5};
    auto x2 = {5};
    static_assert(std::is_same_v<decltype(x1), int>);
    static_assert(std::is_same_v<decltype(x2), std::initializer_list<int>>);
    std::cout << v1.size() << v2.size() << v3.size() << v4.size() << ' ' << v2[0] << v3[0] << ' ' << s1 << ' ' << s2.size() << int(s2[0]) << ' ' << g.b << g.c[1] << '\n';
}
--- expect
3231 30 aaa 23 00
--- cases
ok|Agg h{.a = 1, .b = 2};
err|Agg h{.b = 2, .a = 1};
err|int w();\nint z = w + 1;
ok|Agg h{1, 2.5, {3, 4}};
err|Agg h{1, 2.5, {3, 4, 5}};
--- prompt
{{CODE}}

**А.** Для кожного вектора вкажіть розмір і елементи: `v1(3, 1)`, `v2{3, 1}`, `v3(3)`, `v4{3}`. Яке правило вирішує різницю між `()` і `{}`?
**Б.** Що містять `s1(3, 'a')` і `s2{3, 'a'}`? Чому `s2` має розмір 2?
**В.** `Agg g{1};` — чому дорівнюють `g.b` і `g.c[1]`?
**Г.** Які типи мають `x1` і `x2`?
**Д.** Які рядки коректні? Поясніть некоректні.
1. `Agg h{.a = 1, .b = 2};`
2. `Agg h{.b = 2, .a = 1};`
3. `Agg h{1, 2.5, {3, 4, 5}};`
4. `int w(); int z = w + 1;`
--- answer
А: v1 — 3 елементи 1 1 1; v2 — 2 елементи 3 1; v3 — 3 елементи 0 0 0; v4 — 1 елемент 3. Якщо клас має конструктор з std::initializer_list, ініціалізація {} спершу пробує саме його. Б: s1 = "aaa"; s2 — два символи: '\3' (код 3) і 'a', бо {3, 'a'} іде в конструктор з initializer_list<char>. В: 0 і 0: елементи без ініціалізатора ініціалізуються значенням (нулем). Г: x1 — int (з C++17), x2 — std::initializer_list<int>. Д: 1 — так; 2 — ні: позначені ініціалізатори мають іти в порядку оголошення полів; 3 — ні: забагато ініціалізаторів для int[2]; 4 — ні: int w(); — оголошення функції (most vexing parse), а не змінної, і до функції не можна додати 1.
--- explain
**Чому.** Ініціалізація фігурними дужками для класу з конструктором `initializer_list` віддає йому перевагу, якщо елементи перетворюються без звуження. `3` і `'a'` обидва перетворюються на `char`, тож `s2` — `{'\3', 'a'}`.

В агрегаті поля без ініціалізатора отримують значення за замовчуванням (для `int`, `double` — нуль). `auto x{5}` з C++17 дає `int`; `auto x = {5}` — `initializer_list`. Порожні круглі дужки в оголошенні змінної перетворюють його на оголошення функції.

**Перевірено:** вивід `3231 30 aaa 23 00`; рядки 2–4 — помилки в GCC і Clang.

**Типова помилка:** `v2` — три одиниці, `s2` = `"aaa"`.
--- sources
[Лекція 28, «Види ініціалізації – шпаргалка»], [Лекція 28, «Узагальнюючи — 1»], https://en.cppreference.com/w/cpp/language/list_initialization, https://en.cppreference.com/w/cpp/language/aggregate_initialization

=== q95
topic: Ініціалізація: агрегати, звуження
lecture: 28
level: 4
kind: Понад мідтерм · агрегат чи ні, ініціалізація значенням, звуження констант
root: 14
weight: 2.0
--- show
struct A { int x; A() = default; };
struct B { int x; B(); };
B::B() = default;
struct Base { int k; };
struct D : Base { int y; };
struct E { int x; explicit E() = default; };

A a{};                         // (1)
D d{{1}, 2};                   // (2)
--- code
#include <iostream>
#include <type_traits>
struct A { int x; A() = default; };
struct B { int x; B(); };
B::B() = default;
struct Base { int k; };
struct D : Base { int y; };
int main() {
    static_assert(!std::is_aggregate_v<A>);
    static_assert(!std::is_aggregate_v<B>);
    static_assert(std::is_aggregate_v<D>);
    A a{};
    D d{{1}, 2};
    D d2{};
    std::cout << a.x << ' ' << d.k << d.y << ' ' << d2.k << d2.y << '\n';
}
--- expect
0 12 00
--- cases
err|A a{5};
ok|D d{1, 2};
err|char c{300};
ok|char c{65};
err|int n = 3;\nchar c{n};
ok|const int n = 3;\nchar c{n};
err|unsigned u{-1};
err|int n = 3;\ndouble d{n};
ok|float f{0.1};
err|int i{2.0};
ok|int i(2.9);
--- prompt
Стандарт C++20, `char` — 8 бітів зі знаком.

{{CODE}}

**А.** Які з типів `A`, `B`, `D` — агрегати? Чи коректне `A a{5};`? Чому в C++17 воно компілювалося, а в C++20 — ні?
**Б.** Чому дорівнює `a.x` після (1)? Чи можна те саме сказати про `B b{}; b.x`? Поясніть різницю між `= default` у класі й поза класом.
**В.** Після (2): чому дорівнюють `d.k` і `d.y`? Чи коректне `D d{1, 2};`?
**Г.** Позначте кожне оголошення «коректне» або «звуження — помилка».

| Оголошення | Відповідь |
|---|---|
| `char c{300};` |  |
| `char c{65};` |  |
| `int n = 3; char c{n};` |  |
| `const int n = 3; char c{n};` |  |
| `unsigned u{-1};` |  |
| `int n = 3; double d{n};` |  |
| `float f{0.1};` |  |
| `int i{2.0};` |  |
| `int i(2.9);` |  |

**Д.** Чому `float f{0.1}` дозволено, хоча 0.1 у `float` зображується неточно, а `int i{2.0}` — ні, хоча 2.0 зображується точно?
--- answer
А: агрегат лише D (C++17: допустимі відкриті бази без віртуальних функцій). У C++20 клас з будь-яким оголошеним користувачем конструктором, навіть = default, не агрегат, тому A a{5} — помилка (конструктора з int немає). Б: a.x = 0: A() = default у класі — не надано користувачем, тож A a{} ініціалізує значенням: спершу обнулення, потім тривіальний конструктор. B::B() = default поза класом — конструктор надано користувачем: B b{} просто викликає його, і x лишається невизначеним (читати не можна). В: 1 і 2 — {1} ініціалізує базу, 2 — поле y; D d{1, 2} теж коректне (дужки бази можна опустити). Г: помилка; коректне; помилка; коректне; помилка; помилка; коректне; помилка; коректне (круглі дужки не забороняють звуження, i = 2). Д: перетворення double → float — звуження, крім випадку, коли джерело — константний вираз і значення вміщується в діапазон (точність не вимагається). Дійсне → ціле — звуження завжди, незалежно від значення.
--- explain
**Чому.** Правило звуження в `{}`: забороняються перетворення, що можуть втратити значення. Для цілих і `double → float` є виняток для **константних** виразів, значення яких вміщується (`char c{65}`, `const int n = 3; char c{n}`, `float f{0.1}`). Дійсне → ціле і ціле → дійсне з неконстанти — завжди звуження; `-1` не вміщується в `unsigned`.

Ініціалізація значенням (`T t{}`) обнуляє об'єкт, якщо конструктор за замовчуванням не надано користувачем. `= default` у першому оголошенні не робить конструктор «наданим користувачем», а `= default` поза класом — робить.

**Перевірено:** вивід `0 12 00`; `static_assert` на `is_aggregate_v` проходять; таблицю звуження перевірено GCC і Clang з `-pedantic-errors`.

**Типова помилка:** `float f{0.1}` — «помилка, бо втрачається точність»; `const int n = 3; char c{n}` — «помилка, бо int → char».
--- sources
[Лекція 28, «Узагальнюючи — 1»], [Лекція 28, «Узагальнюючи — 2»], [Лекція 13, «=default — C++11»], https://en.cppreference.com/w/cpp/language/list_initialization#Narrowing_conversions, https://en.cppreference.com/w/cpp/language/value_initialization

=== q96
topic: Перевантаження та constexpr
lecture: 07, 27
level: 3
kind: Таблиця «перевантаження або причина некоректності»
root: 7
weight: 2.0
--- show
const char* g(int)    { return "int"; }
const char* g(long)   { return "long"; }
const char* g(double) { return "double"; }
const char* g(void*)  { return "void*"; }

constexpr int sq(int x) { return x * x; }
consteval int cube(int x) { return x * x * x; }
--- code
#include <iostream>
const char* g(int) { return "int"; }
const char* g(long) { return "long"; }
const char* g(double) { return "double"; }
const char* g(void*) { return "void*"; }
constexpr int sq(int x) { return x * x; }
consteval int cube(int x) { return x * x * x; }
int main() {
    short s = 1;
    std::cout << g('a') << ' ' << g(2.5f) << ' ' << g(3L) << ' ' << g(nullptr) << ' ' << g(0) << ' ' << g(s) << ' ' << g(true) << ' ';
    constexpr int a = sq(3);
    int n = 4;
    int c = sq(n);
    std::cout << a << ' ' << c << ' ' << cube(2) << '\n';
}
--- expect
int double long void* int int int 9 16 8
--- cases
err|const char* r = g(1u);
err|int n = 4;\nconstexpr int b = sq(n);
ok|const int n = 4;\nconstexpr int b = sq(n);
err|int n = 2;\nint r = cube(n);
ok|int r = cube(sq(2));
--- prompt
{{CODE}}

**А.** Яку функцію `g` буде обрано? Якщо виклик некоректний — причина.

| Виклик | Обрано / причина |
|---|---|
| `g('a')` |  |
| `g(2.5f)` |  |
| `g(3L)` |  |
| `g(nullptr)` |  |
| `g(0)` |  |
| `g(short(1))` |  |
| `g(true)` |  |
| `g(1u)` |  |

**Б.** Чому `g(2.5f)` обирає `double`, а не «найближчий» `long` чи `int`?
**В.** Дано `int n = 4;`. Які оголошення коректні: `constexpr int a = sq(3);`, `constexpr int b = sq(n);`, `int c = sq(n);`, `const int m = 4; constexpr int e = sq(m);`?
**Г.** Чим `consteval` відрізняється від `constexpr`? Чи коректні `cube(n)` і `cube(sq(2))`?
--- answer
А: int (просування char); double (просування float → double); long (точна відповідність); void* (nullptr → вказівник); int (0 — точно int; перетворення на void* теж можливе, але це конверсія); int (просування short); int (просування bool); помилка — неоднозначність: unsigned → int, long, double — усі рівноцінні перетворення. Б: float → double — просування (вищий ранг), float → int чи long — лише перетворення. В: так; ні — n не константний вираз, а constexpr-змінна вимагає обчислення під час компіляції; так — звичайний виклик під час виконання; так — const int з константним ініціалізатором придатний у константних виразах. Г: consteval-функцію обов'язково обчислюють під час компіляції; constexpr — може й під час виконання. cube(n) — помилка; cube(sq(2)) — коректно, sq(2) — константний вираз.
--- explain
**Чому.** Ранги: точна відповідність > просування > перетворення > перетворення користувача. Просування — лише фіксований список: малі цілі й `bool` → `int`, `float` → `double`. Якщо найкращий ранг мають кілька кандидатів — неоднозначність.

`constexpr`-функція — «може бути обчислена під час компіляції», якщо аргументи константні й цього вимагає контекст. `consteval` — «мусить».

**Перевірено:** вивід `int double long void* int int int 9 16 8`; `g(1u)`, `constexpr int b = sq(n)`, `cube(n)` — помилки в GCC і Clang.

**Типова помилка:** `g(1u)` → `int` («найближчий»), `g(2.5f)` → неоднозначно.
--- sources
[Лекція 07, «Вибір перевантажених функцій»], [Лекція 07, «Неоднозначності»], [Лекція 27, «constexpr-функції»], https://en.cppreference.com/w/cpp/language/overload_resolution, https://en.cppreference.com/w/cpp/language/consteval

=== q97
topic: Перевантаження та constexpr
lecture: 07
level: 4
kind: Понад мідтерм · перетворення користувача, шаблони, посилання, initializer_list
root: 7
weight: 2.0
--- show
struct Meter { Meter(double) {} };
const char* h(Meter) { return "M"; }
const char* h(bool)  { return "b"; }

const char* p(std::string) { return "s"; }
const char* p(bool)        { return "b"; }

template <typename T> const char* t(T) { return "T"; }
const char* t(int) { return "i"; }

const char* q(int&) { return "r"; }
const char* q(int)  { return "v"; }

const char* il(std::initializer_list<int>) { return "L"; }
const char* il(int, int) { return "P"; }
--- code
#include <initializer_list>
#include <iostream>
#include <string>
struct Meter { Meter(double) {} };
const char* h(Meter) { return "M"; }
const char* h(bool) { return "b"; }
const char* p(std::string) { return "s"; }
const char* p(bool) { return "b"; }
template <typename T> const char* t(T) { return "T"; }
const char* t(int) { return "i"; }
const char* q(int&) { return "r"; }
const char* q(int) { return "v"; }
const char* il(std::initializer_list<int>) { return "L"; }
const char* il(int, int) { return "P"; }
int main() {
    using namespace std::string_literals;
    std::cout << h(1.5) << h(Meter{1.5}) << ' ' << p("hi") << p("hi"s) << ' ' << t(1) << t(1L) << t('c') << t<>(1) << ' ' << q(1) << ' ' << il({1, 2}) << il(1, 2) << '\n';
}
--- expect
bM bs iTTT v LP
--- cases
err|int x = 1;\nconst char* r = q(x);
ok|int x = 1;\nconst char* r = q(+x);
err|const char* r = il({1, 2.5});
--- prompt
{{CODE}}

**А.** Що повернуть `h(1.5)` і `h(Meter{1.5})`? Чому `1.5` не потрапляє в `h(Meter)`, хоча `Meter` створюється з `double`?
**Б.** Що повернуть `p("hi")` і `p("hi"s)`? Чому перший результат дивує і як його уникнути?
**В.** Що повернуть `t(1)`, `t(1L)`, `t('c')` і `t<>(1)`? Чому `t('c')` не обирає `t(int)`?
**Г.** Дано `int x = 1;`. Чи коректні `q(x)`, `q(1)` і `q(+x)`? Чому?
**Д.** Що повернуть `il({1, 2})` та `il(1, 2)`? Чи коректне `il({1, 2.5})`?
--- answer
А: "b" і "M". double → bool — стандартне перетворення, а double → Meter — перетворення користувача (конструктор), воно гірше за будь-яке стандартне. Б: "b" і "s". "hi" — const char[3] → const char* → bool: стандартне перетворення вказівника на bool; до std::string — перетворення користувача. Уникнути: передавати std::string ("hi"s) або додати перевантаження p(const char*) / std::string_view. В: "i", "T", "T", "T". t('c'): шаблон дає точну відповідність T = char, а t(int) вимагає просування — точна відповідність краща; нешаблонна функція перемагає лише за рівної відповідності. t<>(1) явно вимагає шаблон. Г: q(x) — неоднозначно: прив'язка до int& і копіювання в int — обидва точна відповідність; q(1) — "v", до int& rvalue не прив'язується; q(+x) — "v", +x — prvalue. Д: "L" і "P"; il({1, 2.5}) — помилка: 2.5 → int — звуження в списку ініціалізації, а (int, int) з одним аргументом-списком не підходить.
--- explain
**Чому.** Послідовності перетворень порівнюються за рангом: точна відповідність (включно з array-to-pointer) > просування > стандартне перетворення > перетворення користувача. Тому `bool`, хоч і «дивний», перемагає `Meter` і `std::string`.

Шаблон і нешаблон конкурують за тими самими правилами; нешаблон виграє лише при однаковій якості. Передача за значенням і за посиланням на lvalue — обидві «точна відповідність», тому `q(x)` неоднозначний.

**Перевірено:** вивід `bM bs iTTT v LP`; `q(x)` і `il({1, 2.5})` — помилки в GCC і Clang.

**Типова помилка:** `p("hi")` → `s`; `t('c')` → `i`.
--- sources
[Лекція 07, «Вибір перевантажених функцій»], [Лекція 07, «Неоднозначності»], https://en.cppreference.com/w/cpp/language/overload_resolution#Ranking_of_implicit_conversion_sequences, https://en.cppreference.com/w/cpp/language/function_template#Function_template_overloading

=== q98
topic: Виключення і RAII
lecture: 18
level: 3
kind: Що виведе · відсікання виключень, throw; проти throw e;
root: 0
weight: 1.0
--- show
struct Base : std::exception {
    const char* what() const noexcept override { return "base"; }
};
struct Derived : Base {
    const char* what() const noexcept override { return "derived"; }
};
void f() { throw Derived{}; }

try {                                       // (1)
    try { f(); }
    catch (Base b) { print(b.what()); throw; }
} catch (Base& e) { print(e.what()); }

try {                                       // (2)
    try { f(); }
    catch (Base& b) { throw b; }
} catch (Derived&) { print("D"); }
  catch (Base& e) { print("B:", e.what()); }

try {                                       // (3)
    std::vector<int> v(3);
    v.at(10) = 1;
} catch (const std::logic_error& e) { print("logic"); }
  catch (const std::out_of_range&) { print("range"); }
--- code
#include <iostream>
#include <stdexcept>
#include <vector>
struct Base : std::exception {
    const char* what() const noexcept override { return "base"; }
};
struct Derived : Base {
    const char* what() const noexcept override { return "derived"; }
};
void f() { throw Derived{}; }
int main() {
    try {
        try { f(); }
        catch (Base b) { std::cout << b.what() << ' '; throw; }
    } catch (Base& e) { std::cout << e.what() << ' '; }
    std::cout << "| ";
    try {
        try { f(); }
        catch (Base& b) { throw b; }
    } catch (Derived&) { std::cout << "D "; }
    catch (Base& e) { std::cout << "B:" << e.what() << ' '; }
    std::cout << "| ";
    try {
        std::vector<int> v(3);
        v.at(10) = 1;
    } catch (const std::logic_error& e) { std::cout << "logic "; }
    catch (const std::out_of_range&) { std::cout << "range "; }
    std::cout << '\n';
}
--- expect
base derived | B:base | logic 
--- prompt
Функція `print(...)` виводить аргументи й пробіл.

{{CODE}}

**А.** Що виведе блок (1)? Чому внутрішній `catch` друкує `base`, а зовнішній — `derived`?
**Б.** Що виведе блок (2)? Чим `throw b;` відрізняється від `throw;`?
**В.** Що виведе блок (3)? Чому другий `catch` ніколи не спрацює? Яке попередження дасть компілятор?
**Г.** Запропонуйте правило: як ловити виключення і як перекидати їх далі.
--- answer
А: base derived. catch (Base b) ловить за значенням — копія відсікається до Base (його what() — "base"). throw; перекидає оригінальний об'єкт Derived, тому зовнішній catch (Base&) бачить "derived". Б: B:base. throw b; кидає нову копію статичного типу Base (відсікання), тому catch (Derived&) не підходить. throw; перекидає поточний об'єкт без копіювання й зі збереженням типу. В: logic: out_of_range — нащадок logic_error, а catch-блоки перевіряються по черзі, і перший придатний перемагає. GCC попереджає, що out_of_range буде спіймано раніше обробником для logic_error (-Wexceptions). Г: ловіть за посиланням на const (catch (const T&)), обробники — від вужчого до ширшого, перекидайте через throw; без імені.
--- explain
**Чому.** `catch (T x)` ініціалізує `x` копіюванням з об'єкта виключення — для похідного типу відбувається відсікання. `throw e;` створює **новий** об'єкт виключення зі статичним типом виразу `e`. `throw;` повторно кидає той самий об'єкт.

Обробники перевіряються зверху вниз, а не «найкращий збіг» як у перевантаженні.

**Перевірено:** вивід `base derived | B:base | logic` (GCC і Clang); GCC попереджає про обробник, що ніколи не спрацює.

**Типова помилка:** у (1) двічі `derived`, у (2) `D`.
--- sources
[Лекція 18, «Ієрархії виключень»], [Лекція 18, «Стандартні виключення»], [Лекція 18, «Синтаксис — 1»], https://en.cppreference.com/w/cpp/language/throw, https://en.cppreference.com/w/cpp/language/catch

=== q99
topic: Виключення і RAII
lecture: 18
level: 4
kind: Понад мідтерм · розкручування стеку в масиві, function-try-block, noexcept
root: 2
weight: 1.0
--- show
struct G {
    char c;
    explicit G(char x) : c(x) {
        if (x == 'X') throw std::runtime_error("X");
        print('+', c);
    }
    ~G() { print('-', c); }
};
void h() {
    G a('a');
    G arr[3]{G('1'), G('X'), G('3')};
}
struct H {
    G g;
    H() try : g('X') {
    } catch (...) {
        print('h');
    }
};
void k() noexcept { throw 1; }
int main() {
    try { h(); } catch (const std::exception& e) { print(e.what()); }   // (1)
    print('|');
    try { H obj; } catch (const std::exception& e) { print(e.what()); } // (2)
}
--- code
#include <iostream>
#include <stdexcept>
struct G {
    char c;
    explicit G(char x) : c(x) {
        if (x == 'X') throw std::runtime_error("X");
        std::cout << '+' << c;
    }
    ~G() { std::cout << '-' << c; }
};
void h() {
    G a('a');
    G arr[3]{G('1'), G('X'), G('3')};
}
struct H {
    G g;
    H() try : g('X') {
    } catch (...) {
        std::cout << 'h';
    }
};
void k() noexcept;
int main() {
    try { h(); } catch (const std::exception& e) { std::cout << e.what(); }
    std::cout << '|';
    try { H obj; } catch (const std::exception& e) { std::cout << e.what(); }
    static_assert(noexcept(k()));
    std::cout << '\n';
}
--- expect
+a+1-1-aX|hX
--- prompt
Функція `print(...)` виводить аргументи підряд.

{{CODE}}

**А.** Що виведе (1)? Перелічіть, які об'єкти встигли створитися і в якому порядку їх знищено.
**Б.** Що виведе (2)? Чому виключення потрапляє в `main`, хоча в конструкторі `H` є `catch (...)` без `throw`?
**В.** Що станеться при виклику `k()`? Чи можна спіймати це виключення в `main`?
**Г.** Деструктор `~G` кидає виключення, і це стається під час розкручування стеку через інше виключення. Що буде? Чому деструктори за замовчуванням `noexcept`?
**Д.** Як переписати `h()`, щоб `arr` не залежав від порядку конструювання і ресурси звільнялися автоматично навіть при помилці на будь-якому кроці?
--- answer
А: +a+1-1-aX: створено a, потім arr[0] ('1'); на arr[1] конструктор кидає. Знищуються вже створені елементи масиву у зворотному порядку (arr[0]), потім a; arr[2] не створювався. Потім main друкує what() — X. Б: hX: catch у function-try-block конструктора не може «врятувати» об'єкт — поле не створено, тож об'єкт не існує; після завершення такого обробника виключення автоматично перекидається далі. В: виключення з noexcept-функції не виходить назовні: викликається std::terminate, програма аварійно завершується, catch у main не спрацює. Г: std::terminate — два активні виключення одночасно неможливі. Тому деструктори неявно noexcept: виключення з деструктора майже завжди означає аварійне завершення. Д: RAII: кожен ресурс — у власному об'єкті з деструктором (std::vector<G>, std::unique_ptr, std::array), тоді вже створені частини звільняються автоматично при будь-якому виключенні.
--- explain
**Чому.** Масив і клас створюють елементи по черзі; при виключенні знищуються лише **повністю створені** підоб'єкти, у зворотному порядку. Function-try-block конструктора існує для логування й перетворення виключення: повернути керування нормально він не може, тож наприкінці обробника діє неявний `throw;`.

`noexcept` — обіцянка: порушення веде до `std::terminate`, без розкручування до `main`. Деструктори з C++11 неявно `noexcept(true)`.

**Перевірено:** вивід `+a+1-1-aX|hX` (GCC і Clang, ASan без помилок); `static_assert(noexcept(k()))` проходить. Виклик `k()` у перевірену програму не входить: він завершує її через `std::terminate`.

**Типова помилка:** у (1) додати `-3` або `-X`; у (2) вважати, що `catch (...)` «поглинає» виключення.
--- sources
[Лекція 18, «Використання виключень»], [Лекція 18, «Синтаксис — 1»], https://en.cppreference.com/w/cpp/language/function-try-block, https://en.cppreference.com/w/cpp/language/noexcept_spec, https://en.cppreference.com/w/cpp/language/throw#Stack_unwinding

=== q100
topic: Препроцесор
lecture: 08
level: 3
kind: Розгортання макросів · #, ##, подвійне обчислення
root: 26
weight: 1.0
--- show
#define STR(x) #x
#define XSTR(x) STR(x)
#define VERSION 3
#define CAT(a, b) a##b
#define MAX(a, b) ((a) > (b) ? (a) : (b))
#define DEBUG

int var1 = 10;
const char* s1 = STR(VERSION);     // (1)
const char* s2 = XSTR(VERSION);    // (2)
int v = CAT(var, 1);               // (3)
int i = 5;
int m = MAX(i++, 3);               // (4)
#if VERSION > 2                    // (5)
int level = 2;
#endif
--- code
#include <iostream>
#define STR(x) #x
#define XSTR(x) STR(x)
#define VERSION 3
#define CAT(a, b) a##b
#define MAX(a, b) ((a) > (b) ? (a) : (b))
#define DEBUG
int var1 = 10;
int main() {
    const char* s1 = STR(VERSION);
    const char* s2 = XSTR(VERSION);
    int v = CAT(var, 1);
    int i = 5;
    int m = MAX(i++, 3);
    int level = 0;
#if VERSION > 2
    level = 2;
#endif
#ifdef DEBUG
    level += 10;
#endif
    std::cout << s1 << ' ' << s2 << ' ' << v << ' ' << m << i << ' ' << level << ' ' << STR(a  +   b) << '\n';
}
--- cases
err|#if DEBUG\nint z = 1;\n#endif
ok|#ifdef DEBUG\nint z = 1;\n#endif
ok|#if defined(DEBUG) && VERSION >= 3\nint z = 1;\n#endif
--- expect
VERSION 3 10 67 12 a + b
--- prompt
{{CODE}}

**А.** У що розгорнуться (1), (2) і (3)? Чому (1) і (2) дають різні рядки?
**Б.** Після (4): чому дорівнюють `m` та `i`? Запишіть розгортання.
**В.** Чи коректні `#if DEBUG` і `#ifdef DEBUG` при `#define DEBUG` (без значення)? Чим вони відрізняються?
**Г.** У що розгорнеться `STR(a  +   b)` (з кількома пробілами)?
**Д.** Запропонуйте заміну для `MAX` без макроса, що обчислює аргументи рівно один раз.
--- answer
А: (1) "VERSION"; (2) "3"; (3) var1, тобто 10. Аргумент, що стоїть біля # чи ##, не розгортається заздалегідь; у XSTR аргумент спершу розгортається до 3 (бо в тілі XSTR він стоїть без #), а потім STR перетворює 3 на "3". Б: m = 6, i = 7: ((i++) > (3) ? (i++) : (3)) — перше i++ дає 5 (> 3), i = 6; друге i++ повертає 6, i = 7. В: #if DEBUG — помилка: DEBUG розгортається в порожнечу, і #if лишається без виразу; #ifdef DEBUG — коректно, перевіряє лише, чи визначено ім'я. Г: "a + b": послідовність пробілів між лексемами стає одним пробілом. Д: constexpr-функція або шаблон: template <typename T> constexpr const T& max_of(const T& a, const T& b) { return a > b ? a : b; } або std::max.
--- explain
**Чому.** Препроцесор спершу розгортає аргументи макроса, **крім** тих, що стоять біля `#` або `##`. Тому для «стрингізації значення» потрібен двоступеневий макрос `XSTR → STR`.

Макрос підставляє текст: аргумент `i++` з'являється в тілі двічі й обчислюється двічі, якщо обрано другу гілку.

`#if` вимагає константного виразу; порожній макрос дає порожній вираз. `#ifdef` і `defined(...)` перевіряють лише наявність визначення.

**Перевірено:** вивід `VERSION 3 10 67 12 a + b`; `#if DEBUG` — помилка в GCC і Clang.

**Типова помилка:** (1) → `"3"`, (4) → `m = 5, i = 6`.
--- sources
[Лекція 08, «Макроси з аргументами»], https://en.cppreference.com/w/cpp/preprocessor/replace#.23_and_.23.23_operators, https://en.cppreference.com/w/cpp/preprocessor/conditional

=== q101
topic: Препроцесор
lecture: 08
level: 4
kind: Понад мідтерм · do-while(0), коми в аргументах, нерекурсивність
root: 15
weight: 1.0
--- show
int N = 2;
#define N N + 1
#define SQR(x) x * x
#define FIRST(a, b) a
#define INC_BOTH(a, b) ++a; ++b
#define INC_SAFE(a, b) do { ++a; ++b; } while (0)

int r1 = SQR(1 + 2);                           // (1)
int r2 = N * 2;                                // (2)
int x = 0, y = 0;
if (false) INC_BOTH(x, y);                     // (3)
if (false) INC_SAFE(x, y); else x = 100;       // (4)
auto p = FIRST(std::pair<int, int>(1, 2), 0);  // (5)
--- code
#include <iostream>
#include <utility>
int N = 2;
#define N N + 1
#define SQR(x) x * x
#define FIRST(a, b) a
#define INC_BOTH(a, b) ++a; ++b
#define INC_SAFE(a, b) do { ++a; ++b; } while (0)
int main() {
    int r1 = SQR(1 + 2);
    int r2 = N * 2;
    int x = 0, y = 0;
    if (false) INC_BOTH(x, y);
    std::cout << r1 << ' ' << r2 << ' ' << x << y << ' ';
    if (false) INC_SAFE(x, y); else x = 100;
    auto p = FIRST((std::pair<int, int>(1, 2)), 0);
    std::cout << x << ' ' << p.second << '\n';
}
--- expect
5 4 01 100 2
--- cases
err|auto p = FIRST(std::pair<int, int>(1, 2), 0);
err|int x = 0, y = 0;\nif (true) INC_BOTH(x, y); else x = 5;
ok|int x = 0, y = 0;\nif (true) INC_SAFE(x, y); else x = 5;
err|int x = 0, y = 0;\nif (true) { ++x; ++y; }; else x = 5;
--- prompt
Змінна `int N = 2;` оголошена **до** `#define N`.

{{CODE}}

**А.** Чому дорівнює `r1` у (1)? Запишіть розгортання.
**Б.** У що розгортається `N * 2` у (2) і чому дорівнює `r2`? Чому препроцесор не зациклюється на `#define N N + 1`?
**В.** Після (3): чому дорівнюють `x` і `y`? Чому?
**Г.** Чому в (4) потрібен саме `do { … } while (0)`, а не просто `{ ++a; ++b; }`? Що сталося б з `INC_BOTH` на місці `INC_SAFE` у (4)?
**Д.** Чому (5) у такому вигляді не компілюється? Як виправити?
--- answer
А: 5: 1 + 2 * 1 + 2 = 1 + 2 + 2. Б: N + 1 * 2 = 2 + 2 = 4. Макрос не розгортається повторно всередині власного розгортання: N у тілі лишається ім'ям змінної. В: x = 0, y = 1: if охоплює лише ++x; друга інструкція ++y виконується завжди. Г: { ++a; ++b; }; — після блоку крапка з комою стає порожньою інструкцією, і else опиняється без if — помилка; do { } while (0) — одна інструкція, що вимагає ; після себе, тож else коректно належить до if. З INC_BOTH також помилка: if (false) ++x; ++y; else … — else без if. Д: препроцесор не знає про шаблони й ділить аргументи за комами поза круглими дужками: std::pair<int — перший аргумент, int>(1 — другий, 2) — третій; макрос приймає два — помилка. Виправлення: взяти аргумент у дужки FIRST((std::pair<int, int>(1, 2)), 0) або використати функцію.
--- explain
**Чому.** Макрос — підстановка лексем без урахування пріоритетів і синтаксису C++. Тому `x * x` з `1 + 2` дає `1 + 2 * 1 + 2`, а `N * 2` — `N + 1 * 2`.

Ім'я макроса, що трапляється в його власному розгортанні, позначається як «не розгортати» — так препроцесор захищається від нескінченної рекурсії.

Кома всередині `<>` для препроцесора — роздільник аргументів, бо кутові дужки для нього не дужки. Багатоінструкційні макроси загортають у `do { … } while (0)`, щоб вони поводилися як одна інструкція.

**Перевірено:** вивід `5 4 01 100 2`; `FIRST(std::pair<int, int>(1, 2), 0)` і `if … INC_BOTH … else` — помилки в GCC і Clang.

**Типова помилка:** `r1 = 9`, `r2 = 6`, `y = 0`.
--- sources
[Лекція 08, «Макроси з аргументами»], https://en.cppreference.com/w/cpp/preprocessor/replace, https://gcc.gnu.org/onlinedocs/cpp/Swallowing-the-Semicolon.html

=== q102
topic: Карта пам'яті
lecture: 04–05
level: 3
kind: Карта пам'яті · const, static, літерали, масиви
root: 20
weight: 2.0
mm: 1
--- show
const int limit = 10;
constexpr double table[3]{1.5, 2.5, 3.5};
static int counter;
char greeting[] = "hello";
const char* msg = "world";
int* gp = nullptr;
int next_id() {
    static int calls = 0;
    static int base = 7;
    return base + ++calls;
}
int main() {
    char local[] = "abc";
    const char* lit = "abc";
    int* arr = new int[4]{};
    auto up = std::make_unique<int>(5);
    next_id();
    // ...
}
--- code
#include "where.h"
#include <iostream>
#include <memory>
const int limit = 10;
constexpr double table[3]{1.5, 2.5, 3.5};
static int counter;
char greeting[] = "hello";
const char* msg = "world";
int* gp = nullptr;
int* p_calls = nullptr;
int* p_base = nullptr;
int next_id() {
    static int calls = 0;
    static int base = 7;
    p_calls = &calls;
    p_base = &base;
    return base + ++calls;
}
int main() {
    int anchor = 0;
    where_stack_ref = &anchor;
    char local[] = "abc";
    const char* lit = "abc";
    int* arr = new int[4]{};
    auto up = std::make_unique<int>(5);
    next_id();
    std::cout << where(&limit) << ';' << where(&table) << ';' << where(&counter) << ';' << where(&greeting) << ';' << where(&msg) << ';' << where(msg) << ';' << where(&gp) << ';';
    std::cout << where(p_calls) << ';' << where(p_base) << ';' << where(&local) << ';' << where(lit) << ';' << where(&arr) << ';' << where(arr) << ';' << where(&up) << ';' << where(up.get()) << ';' << where(reinterpret_cast<const void*>(&next_id)) << ';';
    delete[] arr;
}
--- expect
ReadOnly Data;ReadOnly Data;BSS;Data;Data;ReadOnly Data;BSS;BSS;Data;Stack;ReadOnly Data;Stack;Heap;Stack;Heap;Text;
--- dnd
`limit`|ReadOnly Data
масив `table`|ReadOnly Data
`counter`|BSS
масив `greeting` (символи "hello")|Data
`msg` (сам вказівник)|Data
символи `"world"`|ReadOnly Data
`gp`|BSS
`calls` (статична в `next_id`)|BSS
`base` (статична в `next_id`)|Data
масив `local` (символи "abc")|Stack
символи літерала `"abc"`, на які вказує `lit`|ReadOnly Data
`arr` (сам вказівник)|Stack
чотири `int` з `new int[4]{}`|Heap
об'єкт `up` (`std::unique_ptr`)|Stack
`int` зі значенням 5, яким володіє `up`|Heap
машинний код `next_id`|Text
--- prompt
Платформа: x86-64, Linux/ELF. Оптимізатор нічого не прибрав. Сегменти: **Stack, Heap, BSS, Data, ReadOnly Data, Text**. Стан — після виклику `next_id()` у `main()`.

{{CODE}}

**А.** Розкладіть картки за сегментами.
**Б.** Чому `limit` і `table` потрапляють у ReadOnly Data, а `greeting` — у Data, хоча всі три ініціалізовано константами?
**В.** Чому статичні змінні функції `calls` і `base` лежать не в Stack, а в різних статичних сегментах?
**Г.** `local` і `lit` обидва «містять» `"abc"`. Скільки копій символів `abc` існує під час роботи `main` і де вони?
--- answer
А: limit, table — ReadOnly Data; counter — BSS; greeting — Data; msg — Data, символи "world" — ReadOnly Data; gp — BSS; calls — BSS; base — Data; local — Stack; літерал "abc" — ReadOnly Data; arr — Stack, його блок — Heap; up — Stack, int 5 — Heap; next_id — Text. Б: limit і table — const (constexpr) зі сталим ініціалізатором, змінювати їх не можна — компілятор кладе їх у сегмент лише для читання. greeting — звичайний (неконстантний) масив з ненульовими значеннями — Data. В: статична локальна живе весь час роботи програми, як глобальна; ініціалізована нулем (calls) — у BSS, ненульовою константою (base) — у Data. Стек лише для автоматичних змінних. Г: дві: літерал "abc" у ReadOnly Data (на нього вказує lit, з нього ж копіюється local) і масив local — його власна копія на стеку.
--- explain
**Чому.** Сегмент визначає **тривалість зберігання** і можливість змінювати: автоматичні змінні — Stack; статичні (глобальні, `static`, статичні локальні) — BSS, якщо ініціалізовані нулем або нічим, Data — якщо ненульовою константою, ReadOnly Data — якщо `const`/`constexpr` зі сталим значенням; рядкові літерали — ReadOnly Data; динамічні об'єкти — Heap; код — Text.

`char local[] = "abc";` — масив, який **копіює** символи літерала; `const char* lit = "abc";` — лише вказівник на літерал.

**Перевірено:** вивід програми, що друкує сегмент кожної адреси (GCC і Clang, x86-64 Linux, `/proc/self/maps` і символи компонувальника `__data_start`, `edata`, `__bss_start`, `end`).

**Типова помилка:** статичні локальні — у Stack; `limit` — у Data; `msg` — у ReadOnly Data (константні символи, але сам вказівник змінний).
--- sources
[Лекція 04, «Вказівник — змінна, що містить адресу іншої змінної»], [Лекція 05, «Керування динамічною памяттю»], https://en.cppreference.com/w/cpp/language/storage_duration, https://en.cppreference.com/w/cpp/language/string_literal

=== q107
topic: Карта пам'яті
lecture: 04–05, 15
level: 4
kind: Понад мідтерм · vtable, placement new, статичні об'єкти класів
root: 20
weight: 2.0
mm: 1
--- show
struct Shape {
    virtual ~Shape() = default;
    virtual int area() const { return 0; }
};
struct Sq : Shape {
    int side = 3;
    int area() const override { return side * side; }
};
std::vector<int> nums{1, 2, 3};
alignas(int) unsigned char buf[16];
int (*fp)(int) = nullptr;
int twice(int x) { return 2 * x; }
const int zero_c = 0;
int zero_v = 0;
std::vector<int>& registry() {
    static std::vector<int> r{4, 5};
    return r;
}
int main() {
    Shape* s = new Sq;
    int* q = new (buf) int(42);
    fp = &twice;
    auto lam = [k = 5](int x) { return x + k; };
    registry();
    // ...
}
--- code
#include "where.h"
#include <iostream>
#include <new>
#include <vector>
struct Shape {
    virtual ~Shape() = default;
    virtual int area() const { return 0; }
};
struct Sq : Shape {
    int side = 3;
    int area() const override { return side * side; }
};
std::vector<int> nums{1, 2, 3};
alignas(int) unsigned char buf[16];
int (*fp)(int) = nullptr;
int twice(int x) { return 2 * x; }
const int zero_c = 0;
int zero_v = 0;
std::vector<int>& registry() {
    static std::vector<int> r{4, 5};
    return r;
}
int main() {
    int anchor = 0;
    where_stack_ref = &anchor;
    Shape* s = new Sq;
    int* q = new (buf) int(42);
    fp = &twice;
    auto lam = [k = 5](int x) { return x + k; };
    std::vector<int>& r = registry();
    const void* vptr = *reinterpret_cast<void* const*>(s);
    std::cout << where(s) << ';' << where(vptr) << ';' << where(&nums) << ';' << where(nums.data()) << ';' << where(q) << ';' << where(&fp) << ';' << where(reinterpret_cast<const void*>(fp)) << ';';
    std::cout << where(&zero_c) << ';' << where(&zero_v) << ';' << where(&r) << ';' << where(r.data()) << ';' << where(&lam) << ';';
    delete s;
    return lam(1) == 6 ? 0 : 1;
}
--- expect
Heap;ReadOnly Data;BSS;Heap;BSS;BSS;Text;ReadOnly Data;BSS;BSS;Heap;Stack;
--- dnd
об'єкт `Sq`, на який вказує `s` (разом із його vptr)|Heap
таблиця віртуальних функцій `Sq`, на яку вказує vptr|ReadOnly Data
об'єкт `nums`|BSS
елементи 1, 2, 3 з `nums`|Heap
`int` 42, створений `new (buf) int(42)`|BSS
`fp` (сам вказівник на функцію)|BSS
машинний код `twice`, на який вказує `fp`|Text
`zero_c`|ReadOnly Data
`zero_v`|BSS
об'єкт `r` (статичний у `registry`)|BSS
елементи 4, 5 з `r`|Heap
замикання `lam` (із захопленим `k`)|Stack
--- prompt
Платформа: x86-64, Linux/ELF (програма зібрана як PIE). Оптимізатор нічого не прибрав. Стан — після виклику `registry()` у `main()`.

{{CODE}}

**А.** Розкладіть картки за сегментами.
**Б.** Чому об'єкт `nums` лежить у BSS, хоча його ініціалізовано `{1, 2, 3}`? А чому `r` теж у BSS, хоча оголошений усередині функції?
**В.** Де лежить `int`, створений `new (buf) int(42)`? Чи треба для нього викликати `delete q`? Чому?
**Г.** Об'єкт `Sq` у купі. Де його vptr і де vtable? Скільки vtable існує, якщо створити тисячу об'єктів `Sq`?
**Д.** Чому `zero_c` і `zero_v` (обидва дорівнюють 0) — у різних сегментах? Чому `fp` у BSS, хоча після `fp = &twice` він ненульовий?
--- answer
А: об'єкт Sq — Heap; vtable — ReadOnly Data; nums — BSS; 1, 2, 3 — Heap; int 42 — BSS (усередині buf); fp — BSS; код twice — Text; zero_c — ReadOnly Data; zero_v — BSS; r — BSS; 4, 5 — Heap; lam — Stack. Б: std::vector має неconstexpr-конструктор, що виділяє пам'ять, тож статичний об'єкт на старті лише обнулюється (BSS), а конструктор запускається під час динамічної ініціалізації; елементи — у купі. Статична локальна r — той самий випадок: статична тривалість, конструктор викликається при першому виклику registry(). В: у buf, тобто в BSS: placement new не виділяє пам'ять, лише створює об'єкт у вже наявній. delete q — помилка (невизначена поведінка): пам'ять не з new; для нетривіального типу викликають лише деструктор (q->~T() або std::destroy_at). Г: vptr — у самому об'єкті (Heap), на початку; vtable одна на клас і лежить у ReadOnly Data. Одна — спільна для всіх об'єктів Sq. Д: сегмент визначається на етапі компіляції за ініціалізатором і const: zero_c — константа, тільки для читання; zero_v — змінна, ініціалізована нулем, — BSS. fp ініціалізовано nullptr (нулем) — BSS; присвоєння під час виконання не переносить змінну в інший сегмент.
--- explain
**Чому.** Сегмент статичного об'єкта — властивість його **початкового** образу у файлі програми: нулі не зберігаються у файлі (BSS), ненульові сталі байти — Data, незмінні — ReadOnly Data. Якщо ініціалізація потребує виконання коду (виклик неconstexpr-конструктора `vector`), у файлі лежать нулі, а конструктор працює на старті програми чи при першому проході через оголошення.

vtable — статична таблиця адрес функцій класу, одна на клас. У PIE вона потребує переміщень при завантаженні, тому лежить у `.data.rel.ro`, що після завантаження стає доступною лише для читання.

**Перевірено:** вивід програми, що друкує сегмент кожної адреси, зокрема прочитаного з об'єкта vptr (GCC і Clang, x86-64 Linux, PIE).

**Типова помилка:** `nums` — Data («бо ініціалізовано числами»); `int` 42 — Heap («бо `new`»); vtable — у кожному об'єкті.
--- sources
[Лекція 05, «Вираз new та оператор new»], [Лекція 15, «Як працюють віртуальні функції»], https://en.cppreference.com/w/cpp/language/initialization#Non-local_variables, https://en.cppreference.com/w/cpp/language/new#Placement_new

=== q103
topic: my_optional (лаби 3–4)
lecture: лаба 3
level: 3
kind: Стан після операції · placement new, destroy_at, присвоєння
root: 28
weight: 1.0
--- show
template <typename T>
class my_optional {
    alignas(T) unsigned char buf_[sizeof(T)];
    bool has_ = false;
    T* ptr() { return std::launder(reinterpret_cast<T*>(buf_)); }
    const T* ptr() const { return std::launder(reinterpret_cast<const T*>(buf_)); }
public:
    my_optional() = default;
    my_optional(const T& v) { new (buf_) T(v); has_ = true; }
    my_optional& operator=(const my_optional& o) {
        if (has_ && o.has_) *ptr() = *o.ptr();
        else if (o.has_) { new (buf_) T(*o.ptr()); has_ = true; }
        else if (has_) { std::destroy_at(ptr()); has_ = false; }
        return *this;
    }
    ~my_optional() { if (has_) std::destroy_at(ptr()); }
    template <typename... A>
    T& emplace(A&&... a) {
        if (has_) { std::destroy_at(ptr()); has_ = false; }
        new (buf_) T(std::forward<A>(a)...);
        has_ = true;
        return *ptr();
    }
    T value_or(const T& d) const { return has_ ? *ptr() : d; }
};
struct W {   // друкує: +c — конструктор, cc — копіювання, =c — присвоєння, -c — деструктор
    char c;
    W(char x) : c(x) { print('+', c); }
    W(const W& o) : c(o.c) { print('c', c); }
    W& operator=(const W& o) { c = o.c; print('=', c); return *this; }
    ~W() { print('-', c); }
};
int main() {
    my_optional<W> a;
    my_optional<W> b(W('x'));   // (1)
    a = b;                      // (2)
    a = b;                      // (3)
    my_optional<W> e;
    a = e;                      // (4)
    b.emplace('y');             // (5)
}                               // (6)
--- code
#include <cstddef>
#include <iostream>
#include <memory>
#include <new>
#include <utility>
template <typename T>
class my_optional {
    alignas(T) unsigned char buf_[sizeof(T)];
    bool has_ = false;
    T* ptr() { return std::launder(reinterpret_cast<T*>(buf_)); }
    const T* ptr() const { return std::launder(reinterpret_cast<const T*>(buf_)); }
public:
    my_optional() = default;
    my_optional(const T& v) { new (buf_) T(v); has_ = true; }
    my_optional& operator=(const my_optional& o) {
        if (has_ && o.has_) *ptr() = *o.ptr();
        else if (o.has_) { new (buf_) T(*o.ptr()); has_ = true; }
        else if (has_) { std::destroy_at(ptr()); has_ = false; }
        return *this;
    }
    ~my_optional() { if (has_) std::destroy_at(ptr()); }
    template <typename... A>
    T& emplace(A&&... a) {
        if (has_) { std::destroy_at(ptr()); has_ = false; }
        new (buf_) T(std::forward<A>(a)...);
        has_ = true;
        return *ptr();
    }
    T value_or(const T& d) const { return has_ ? *ptr() : d; }
};
struct W {
    char c;
    W(char x) : c(x) { std::cout << '+' << c; }
    W(const W& o) : c(o.c) { std::cout << 'c' << c; }
    W& operator=(const W& o) { c = o.c; std::cout << '=' << c; return *this; }
    ~W() { std::cout << '-' << c; }
};
int main() {
    {
        my_optional<W> a;
        my_optional<W> b(W('x'));
        std::cout << '|';
        a = b;
        std::cout << '|';
        a = b;
        std::cout << '|';
        my_optional<W> e;
        a = e;
        std::cout << '|';
        b.emplace('y');
        std::cout << '|';
    }
    int calls = 0;
    auto mk = [&calls] { ++calls; return 0; };
    my_optional<int> oi(5);
    int got = oi.value_or(mk());
    std::cout << ' ' << got << calls << ' ' << sizeof(my_optional<int>) << sizeof(my_optional<char>) << '\n';
}
--- expect
+xcx-x|cx|=x|-x|-x+y|-y 51 82
--- prompt
Платформа: x86-64 Linux, `sizeof(int) == 4`, `alignof(int) == 4`. Між кроками у перевіреній версії друкується `|`.

{{CODE}}

**А.** Що виведе кожен із кроків (1)–(6)? Для (2) і (3) поясніть, чому один і той самий рядок `a = b;` викликає різні методи `W`.
**Б.** Чому в (4) викликається деструктор `W`, хоча об'єкт `e` порожній? Чи звільняє `std::destroy_at` пам'ять буфера?
**В.** Дано `my_optional<int> oi(5);` і функцію `mk()`, що рахує свої виклики. Чому дорівнюють `oi.value_or(mk())` і кількість викликів `mk`? Чому?
**Г.** Чи `sizeof(my_optional<int>) == sizeof(int) + 1`? Чому дорівнюють `sizeof(my_optional<int>)` і `sizeof(my_optional<char>)`?
**Д.** Навіщо `alignas(T)` у буфера? Що могло б статися без нього?
--- answer
А: (1) +xcx-x — тимчасовий W('x'), копія в буфер, знищення тимчасового; (2) cx — a порожній: об'єкта ще немає, тому копіювальний конструктор через placement new; (3) =x — a уже містить об'єкт, тому присвоєння; (4) -x — a мав значення, e порожній: об'єкт у a знищено; (5) -x+y — emplace спершу знищує старе значення, потім будує нове на місці; (6) -y — деструктор b; a і e порожні — нічого. Б: a стає порожнім, тож його об'єкт треба знищити; destroy_at лише викликає деструктор, пам'ять буфера — частина самого my_optional і нікуди не дівається. В: 5, 1 — аргумент функції обчислюється до виклику завжди, навіть якщо значення є. Г: ні: 8 і 2 — до sizeof(T) + 1 додається вирівнювання до alignof(T) (для int — 4 байти). Д: буфер unsigned char має вирівнювання 1; розміщувати в ньому T з більшим вирівнюванням — невизначена поведінка (на деяких архітектурах — аварія, на x86 — повільніший доступ).
--- explain
**Чому.** У `my_optional` об'єкт або існує в буфері, або ні — прапорець `has_`. Присвоєння має чотири випадки: обидва з значенням — присвоєння `T`; лише праворуч — конструювання; лише ліворуч — знищення; обидва порожні — нічого.

`placement new` створює об'єкт у наявній пам'яті, `std::destroy_at` — лише викликає деструктор. Розмір класу — сума полів з урахуванням вирівнювання: `4 + 1` округлюється до 8.

**Перевірено:** вивід `+xcx-x|cx|=x|-x|-x+y|-y 51 82` (GCC і Clang, ASan/UBSan без помилок).

**Типова помилка:** у (2) писати `=x` («це ж присвоєння»), у (5) пропустити `-x`; вважати, що `value_or` обчислює аргумент лише за потреби.
--- sources
[Лекція 05, «Вираз new та оператор new»], [Лекція 31, «Доступ до збереженого значення – 2»], https://en.cppreference.com/w/cpp/memory/destroy_at, https://en.cppreference.com/w/cpp/language/new#Placement_new, https://en.cppreference.com/w/cpp/utility/optional/value_or

=== q104
topic: my_optional (лаби 3–4)
lecture: лаба 3
level: 4
kind: Понад рівень лаби · стан після move, порівняння з nullopt, вкладені optional, винятки в emplace
root: 10
weight: 2.0
std: c++23
--- show
std::optional<std::string> a = std::string(40, 'z');
auto b = std::move(a);                              // (1)

std::optional<int> e;
std::optional<int> three = 3;                       // (2)

std::optional<std::optional<int>> nn = std::optional<int>{};   // (3)

std::optional<int> o = 4;
auto t = o.transform([](int x) { return x * 1.5; });          // (4)

struct Boom {
    explicit Boom(int v) { if (v < 0) throw std::runtime_error("neg"); }
};
std::optional<Boom> ob{std::in_place, 1};
try { ob.emplace(-1); } catch (...) {}                         // (5)
--- code
#include <iostream>
#include <optional>
#include <stdexcept>
#include <string>
#include <type_traits>
#include <utility>
struct Boom {
    explicit Boom(int v) { if (v < 0) throw std::runtime_error("neg"); }
};
int main() {
    std::optional<std::string> a = std::string(40, 'z');
    auto b = std::move(a);
    std::cout << a.has_value() << b->size() << ' ';
    std::optional<int> e;
    std::optional<int> three = 3;
    std::cout << (e < 0) << (e == std::nullopt) << (three > 2) << (e < three) << (three == 3) << ' ';
    std::optional<std::optional<int>> nn = std::optional<int>{};
    std::cout << nn.has_value() << nn->has_value() << ' ';
    std::optional<int> o = 4;
    auto t = o.transform([](int x) { return x * 1.5; });
    static_assert(std::is_same_v<decltype(t), std::optional<double>>);
    std::cout << *t << ' ';
    std::optional<Boom> ob{std::in_place, 1};
    try { ob.emplace(-1); } catch (...) {}
    std::cout << ob.has_value() << '\n';
}
--- expect
140 11111 10 6 0
--- cases
err|int x = 1;\nstd::optional<int&> r = x;
ok|int x = 1;\nstd::optional<std::reference_wrapper<int>> r = x;
--- prompt
Стандарт C++23 (`transform`). Довжину 40 обрано, щоб рядок точно не вмістився в малий буфер (SSO).

{{CODE}}

**А.** Після (1): чи `a.has_value()`? Що можна сказати про `*a`? Чому дорівнює `b->size()`?
**Б.** Після (2): чому дорівнюють `e < 0`, `e == std::nullopt`, `three > 2`, `e < three`, `three == 3`? Сформулюйте правило порівняння порожнього optional.
**В.** Після (3): чому дорівнюють `nn.has_value()` і `nn->has_value()`? Чому зовнішній optional не порожній?
**Г.** Після (4): який тип має `t` і яке значення?
**Д.** Після (5): чи `ob.has_value()`? Яку гарантію дає `emplace`, якщо конструктор кидає?
**Е.** Чи коректне `std::optional<int&>` у C++23? Що використовують замість нього?
--- answer
А: так, true: переміщення з optional переміщує значення, але optional лишається «з значенням» — переміщеним рядком у дійсному, але невизначеному стані; b->size() = 40. Б: 1, 1, 1, 1, 1. Порожній optional рівний nullopt і менший за будь-яке значення; порівняння з T спершу перевіряє наявність значення. В: 1 і 0: зовнішній optional містить значення — порожній внутрішній optional, а це теж значення. Г: std::optional<double>, 6. Д: ні (0): emplace спершу знищує старе значення; якщо новий конструктор кидає, optional лишається порожнім — базова гарантія (старе значення втрачено). Е: ні: optional посилань у C++23 заборонено (дозволено лише з C++26); використовують std::optional<std::reference_wrapper<T>> або T*.
--- explain
**Чому.** Переміщувальний конструктор `optional` переміщує вміст, але не очищає джерело: `has_value()` джерела не змінюється. Для `my_optional` у лабі це правило зберігають, щоб поведінка збігалася з `std::optional`.

Порядок: `nullopt` менший за будь-яке значення; два порожні — рівні. `optional<optional<int>>` розрізняє «немає результату» і «є результат — порожній optional».

`emplace` не може дати строгої гарантії без зайвої копії: старе значення знищується до побудови нового.

**Перевірено:** вивід `140 11111 10 6 0` (GCC і Clang, `-std=c++23`); `std::optional<int&>` — помилка компіляції.

**Типова помилка:** після `std::move(a)` вважати `a` порожнім; `e < 0` — false.
--- sources
[Лекція 31, «Порівняння»], [Лекція 31, «C++23»], https://en.cppreference.com/w/cpp/utility/optional/optional, https://en.cppreference.com/w/cpp/utility/optional/operator_cmp, https://en.cppreference.com/w/cpp/utility/optional/emplace

=== q105
topic: Алгоритми STL (лаба 10)
lecture: 24
level: 3
kind: remove/erase, unique, accumulate, бінарний пошук
root: 0
weight: 1.0
--- show
std::vector<int> v{3, 1, 4, 1, 5, 9, 2, 6};
auto it = std::remove(v.begin(), v.end(), 1);       // (1)
v.erase(it, v.end());                               // (2)

std::vector<int> u{1, 1, 2, 1, 1, 3};
u.erase(std::unique(u.begin(), u.end()), u.end());  // (3)

std::vector<double> d{0.5, 0.5, 0.5};
auto s1 = std::accumulate(d.begin(), d.end(), 0);   // (4)
auto s2 = std::accumulate(d.begin(), d.end(), 0.0);

std::vector<int> w{1, 2, 2, 2, 5};                  // (5)
--- code
#include <algorithm>
#include <iostream>
#include <numeric>
#include <type_traits>
#include <vector>
int main() {
    std::vector<int> v{3, 1, 4, 1, 5, 9, 2, 6};
    auto it = std::remove(v.begin(), v.end(), 1);
    std::cout << v.size() << (it - v.begin()) << ' ';
    v.erase(it, v.end());
    for (int e : v) std::cout << e;
    std::vector<int> u{1, 1, 2, 1, 1, 3};
    u.erase(std::unique(u.begin(), u.end()), u.end());
    std::cout << ' ';
    for (int e : u) std::cout << e;
    std::vector<double> d{0.5, 0.5, 0.5};
    auto s1 = std::accumulate(d.begin(), d.end(), 0);
    auto s2 = std::accumulate(d.begin(), d.end(), 0.0);
    static_assert(std::is_same_v<decltype(s1), int>);
    std::cout << ' ' << s1 << ' ' << s2 << ' ';
    std::vector<int> w{1, 2, 2, 2, 5};
    auto lo = std::lower_bound(w.begin(), w.end(), 2) - w.begin();
    auto hi = std::upper_bound(w.begin(), w.end(), 2) - w.begin();
    auto l3 = std::lower_bound(w.begin(), w.end(), 3) - w.begin();
    std::cout << lo << hi << l3 << std::binary_search(w.begin(), w.end(), 3) << ' ' << std::count_if(v.begin(), v.end(), [](int x) { return x % 2 == 0; }) << '\n';
}
--- expect
86 345926 1213 0 1.5 1440 3
--- prompt
{{CODE}}

**А.** Після (1): чому дорівнюють `v.size()` і `it - v.begin()`? Чому `remove` не зменшив вектор?
**Б.** Що міститиме `v` після (2)?
**В.** Що міститиме `u` після (3)? Чому одиниці лишилися двічі? Як прибрати всі повтори?
**Г.** Чому дорівнюють `s1` і `s2` у (4)? Який тип у `s1`?
**Д.** Для `w{1, 2, 2, 2, 5}` знайдіть індекси `lower_bound(2)`, `upper_bound(2)`, `lower_bound(3)` і значення `binary_search(3)`. Що поверне `equal_range(2)`?
**Е.** Скільки парних чисел у `v` після (2)?
--- answer
А: 8 і 6. Алгоритми працюють з ітераторами й не можуть змінити розмір контейнера: remove зсуває «залишені» елементи на початок і повертає новий логічний кінець; хвіст має невизначені значення. Б: 3 4 5 9 2 6. В: 1 2 1 3: unique прибирає лише сусідні повтори. Щоб прибрати всі — спершу sort, потім unique + erase (або std::set). Г: s1 = 0 (тип int — за типом початкового значення: 0 + 0.5 → 0 на кожному кроці), s2 = 1.5. Д: 1, 4, 4, false; equal_range(2) — пара ітераторів [1, 4), тобто три двійки. Е: 3 (4, 2, 6).
--- explain
**Чому.** `std::remove` — «ущільнення» за значенням: збережені елементи переписуються вперед у тому самому порядку. Розмір змінює лише метод контейнера `erase` (або `std::erase(v, 1)` з C++20).

`std::accumulate` накопичує в змінній **типу початкового значення**: з `0` (int) кожна сума `0 + 0.5` перетворюється назад на `int`.

`lower_bound` — перший елемент, не менший за значення; `upper_bound` — перший, більший за значення. Обидва вимагають відсортованого діапазону.

**Перевірено:** вивід `86 345926 1213 0 1.5 1440 3`; `static_assert` на тип `s1` проходить (GCC і Clang).

**Типова помилка:** після `remove` вважати розмір 6; `s1 = 1.5`; `u` — `1 2 3`.
--- sources
[Лекція 24, «Алгоритми, що модифікують послідовність:»], [Лекція 24, «Алгоритми, що не модифікують послідовність:»], https://en.cppreference.com/w/cpp/algorithm/remove, https://en.cppreference.com/w/cpp/algorithm/accumulate, https://en.cppreference.com/w/cpp/algorithm/lower_bound

=== q106
topic: Алгоритми STL (лаба 10)
lecture: 22, 24
level: 4
kind: Понад рівень лаби · стабільність, nth_element, minmax, перекриття, вставні ітератори
root: 0
weight: 2.0
--- show
auto even = [](int x) { return x % 2 == 0; };
std::vector<int> v{5, 1, 4, 2, 3, 6};
std::stable_partition(v.begin(), v.end(), even);              // (1)

std::vector<int> w{7, 3, 9, 1, 5};
std::nth_element(w.begin(), w.begin() + 2, w.end());          // (2)

std::vector<int> m{3, 9, 1, 9, 1};
auto mx = std::max_element(m.begin(), m.end());
auto [mn2, mx2] = std::minmax_element(m.begin(), m.end());    // (3)

std::vector<int> src{1, 2, 3, 4, 5};
std::copy_backward(src.begin(), src.begin() + 3, src.begin() + 4);   // (4)

std::vector<int> out;
std::transform(src.begin(), src.end(), std::back_inserter(out),
               [](int x) { return x * 10; });                 // (5)
--- code
#include <algorithm>
#include <iostream>
#include <iterator>
#include <numeric>
#include <string>
#include <vector>
int main() {
    auto even = [](int x) { return x % 2 == 0; };
    std::vector<int> v{5, 1, 4, 2, 3, 6};
    std::stable_partition(v.begin(), v.end(), even);
    for (int e : v) std::cout << e;
    std::vector<int> w{7, 3, 9, 1, 5};
    std::nth_element(w.begin(), w.begin() + 2, w.end());
    bool ok = std::all_of(w.begin(), w.begin() + 2, [&](int x) { return x <= w[2]; }) && std::all_of(w.begin() + 3, w.end(), [&](int x) { return x >= w[2]; });
    std::cout << ' ' << w[2] << ok << ' ';
    std::vector<int> m{3, 9, 1, 9, 1};
    auto mx = std::max_element(m.begin(), m.end());
    auto [mn2, mx2] = std::minmax_element(m.begin(), m.end());
    std::cout << (mx - m.begin()) << (mn2 - m.begin()) << (mx2 - m.begin()) << ' ';
    std::vector<int> src{1, 2, 3, 4, 5};
    std::copy_backward(src.begin(), src.begin() + 3, src.begin() + 4);
    for (int e : src) std::cout << e;
    std::vector<int> out;
    std::transform(src.begin(), src.end(), std::back_inserter(out), [](int x) { return x * 10; });
    std::cout << ' ' << out.size() << out.back() << ' ';
    std::vector<std::string> words{"a", "b", "c"};
    std::cout << std::accumulate(words.begin(), words.end(), std::string("-")) << '\n';
}
--- expect
426513 51 123 11235 550 -abc
--- cases
err|std::vector<std::string> words{"a"};\nauto s = std::accumulate(words.begin(), words.end(), "");
ok|std::vector<std::string> words{"a"};\nauto s = std::accumulate(words.begin(), words.end(), std::string());
--- prompt
{{CODE}}

**А.** Що міститиме `v` після (1)? Чим `stable_partition` відрізняється від `partition`?
**Б.** Після (2): що гарантовано про `w[2]` і про інші елементи? Чи гарантовано, що `w` повністю відсортований?
**В.** Після (3): індекси `mx`, `mn2`, `mx2`. Чому `max_element` і `minmax_element` показують на різні дев'ятки?
**Г.** Що міститиме `src` після (4)? Чому тут не можна використати `std::copy(src.begin(), src.begin() + 3, src.begin() + 1)`?
**Д.** Після (5): чому дорівнюють `out.size()` і `out.back()`? Що сталося б, якби замість `std::back_inserter(out)` передали `out.begin()`?
**Е.** Чому `std::accumulate(words.begin(), words.end(), "")` не компілюється, а з `std::string("-")` дає `-abc`?
--- answer
А: 4 2 6 5 1 3: парні на початку, непарні в кінці; stable_partition зберігає відносний порядок усередині груп, partition — ні. Б: w[2] = 5 — той елемент, що стояв би там після сортування; ліворуч — не більші, праворуч — не менші; повного сортування не гарантовано. В: 1, 2, 3: max_element повертає першу з рівних максимальних, а minmax_element — першу мінімальну й останню максимальну. Г: 1 1 2 3 5: copy_backward копіює з кінця, тож перекриття з зсувом праворуч безпечне. std::copy вимагає, щоб початок призначення не лежав у вихідному діапазоні, — інакше вона перезаписала б ще не скопійовані елементи (вийшло б 1 1 1 1 5), стандарт вважає це невизначеною поведінкою. Д: 5 і 50. out.begin() у порожньому векторі — запис за межі: алгоритми не додають елементів, невизначена поведінка. Е: з "" тип накопичувача — const char*, а const char* + std::string дає std::string, який не присвоюється назад у const char*. З std::string накопичувач — рядок, конкатенація працює.
--- explain
**Чому.** Алгоритми працюють через ітератори й ніколи не змінюють розмір контейнера; додавати елементи вміють лише вставні ітератори (`back_inserter`, `inserter`).

`nth_element` — часткове впорядкування за O(n): гарантується лише позиція n-го елемента й розбиття відносно нього. `minmax_element` повертає останній максимум, щоб пара узгоджувалася зі стабільним сортуванням.

**Перевірено:** вивід `426513 51 123 11235 550 -abc`; перевірка розбиття після `nth_element` проходить; `accumulate` з `""` — помилка в GCC і Clang.

**Типова помилка:** `mx2 = 1`; після `copy_backward` — `1 2 3 4 5`; вважати, що `std::transform` у `out.begin()` «додасть» елементи.
--- sources
[Лекція 24, «Алгоритми, що модифікують послідовність:»], [Лекція 22, «<iterator> — допоміжні засоби роботи з ітераторами»], https://en.cppreference.com/w/cpp/algorithm/stable_partition, https://en.cppreference.com/w/cpp/algorithm/minmax_element, https://en.cppreference.com/w/cpp/algorithm/copy_backward

=== q108
topic: Динамічна пам'ять і розумні вказівники
lecture: 31
level: 3
kind: Мідтерм · хто володіє, lock(), дійсність сирих вказівників
root: 12
weight: 1.0
--- show
auto sp = std::make_shared<int>(7);
std::weak_ptr<int> wp = sp;
int* raw = sp.get();
auto sp2 = sp;                              // (I)
sp.reset();                                 // (II)
auto up = std::make_unique<int>(3);
int* r2 = up.get();
std::shared_ptr<int> sp3 = std::move(up);   // (III)
sp2.reset();                                // (IV)
--- code
#include <iostream>
#include <memory>
#include <utility>
int main() {
    auto sp = std::make_shared<int>(7);
    std::weak_ptr<int> wp = sp;
    int* raw = sp.get();
    auto sp2 = sp;
    std::cout << sp.use_count() << ' ';
    sp.reset();
    std::cout << sp2.use_count() << (wp.lock() != nullptr) << *raw << ' ';
    auto up = std::make_unique<int>(3);
    int* r2 = up.get();
    std::shared_ptr<int> sp3 = std::move(up);
    std::cout << (up == nullptr) << sp3.use_count() << *r2 << ' ';
    sp2.reset();
    std::cout << wp.expired() << (wp.lock() == nullptr) << '\n';
}
--- expect
2 117 113 11
--- prompt
**Довідка.** `std::unique_ptr` — єдиний власник; `std::shared_ptr` — спільне володіння з лічильником; `std::weak_ptr` — спостерігач, що не впливає на лічильник; `lock()` повертає непорожній `shared_ptr`, лише якщо об'єкт ще живий.

{{CODE}}

**А.** Хто володіє `int` зі значенням 7 після (I)? Чому дорівнює `sp.use_count()`?
**Б.** Чи поверне `wp.lock()` непорожній вказівник після (II)? Після (IV)?
**В.** Чи можна розіменувати `raw` після (II)? Після (IV)? А `r2` після (III)?
**Г.** Хто володіє `int` зі значенням 3 після (III)? Чи треба окремо викликати `delete raw` або `delete r2`?
--- answer
А: sp і sp2, use_count = 2. Б: після (II) — так: sp2 ще володіє; після (IV) — ні: останній власник звільнив об'єкт, wp.expired() == true. В: raw після (II) — так (*raw = 7), після (IV) — ні: висячий вказівник, розіменування — невизначена поведінка; r2 після (III) — так (*r2 = 3): володіння перейшло до sp3, адреса не змінилася. Г: sp3 (up порожній). Ні: обома об'єктами керують розумні вказівники; delete на тих самих адресах — подвійне звільнення.
--- explain
**Чому.** Сирий вказівник, отриманий через `get()`, лише спостерігає: він дійсний, поки живий об'єкт, тобто поки існує хоча б один `shared_ptr`-власник. `weak_ptr` дозволяє перевірити це безпечно через `lock()` чи `expired()`.

`shared_ptr` можна створити з `unique_ptr&&`: володіння переходить, адреса об'єкта лишається тією самою.

**Перевірено:** вивід `2 117 113 11` (GCC і Clang, ASan без помилок). Розіменування `raw` після (IV) у програму не входить — це невизначена поведінка.

**Типова помилка:** після (II) вважати, що `raw` висячий, бо «`sp` скинуто»; після (III) — що `r2` став недійсним.
--- sources
[Лекція 31, «std::shared_ptr»], [Лекція 31, «std::weak_ptr»], [Лекція 31, «std::unique_ptr»], https://en.cppreference.com/w/cpp/memory/weak_ptr/lock

=== q109
topic: Динамічна пам'ять і розумні вказівники
lecture: 05, 31
level: 4
kind: Понад мідтерм · масиви в розумних вказівниках, aliasing, подвійне володіння
root: 28
weight: 1.0
--- show
std::unique_ptr<int[]> ua(new int[3]{1, 2, 3});          // (I)
std::shared_ptr<int> bad(new int[3]);                    // (II)
std::shared_ptr<int[]> sa(new int[3]{4, 5, 6});          // (III)
auto ms = std::make_shared<int[]>(4);                    // (IV)
std::shared_ptr<int> third(sa, &sa[2]);                  // (V)
int* p = ua.get();
ua.reset();                                              // (VI)
std::unique_ptr<int> u2(new int(1));
std::unique_ptr<int> u3(u2.get());                       // (VII)
--- code
#include <iostream>
#include <memory>
int main() {
    std::unique_ptr<int[]> ua(new int[3]{1, 2, 3});
    std::cout << ua[1] << ' ';
    std::shared_ptr<int[]> sa(new int[3]{4, 5, 6});
    auto ms = std::make_shared<int[]>(4);
    std::shared_ptr<int> third(sa, &sa[2]);
    std::cout << sa[1] << ms[3] << ' ' << *third << sa.use_count() << ' ';
    int* p = ua.get();
    ua.reset();
    std::cout << (ua == nullptr) << (p != nullptr) << ' ' << sizeof(std::unique_ptr<int>) << sizeof(std::shared_ptr<int>) << '\n';
}
--- expect
2 50 62 11 816
--- cases
err|std::unique_ptr<int[]> ua(new int[3]);\nint x = *ua;
ok|std::unique_ptr<int[]> ua(new int[3]);\nint x = ua[0];
err|std::unique_ptr<int> u(new int(1));\nint x = u[0];
--- prompt
Платформа: x86-64 Linux, вказівник — 8 байтів.

{{CODE}}

**А.** Чому (I) коректний, а (II) — помилка, хоча обидва компілюються? Що саме піде не так у (II)?
**Б.** Чому дорівнюють `sa[1]` після (III) і `ms[3]` після (IV)? Чим ініціалізовано елементи `make_shared<int[]>(4)`?
**В.** Після (V): чому дорівнюють `*third` і `sa.use_count()`?
**Г.** Після (VI): чи `ua` порожній? Чи `p` ненульовий? Чи можна читати `p[0]`?
**Д.** Що станеться наприкінці області видимості через (VII)?
**Е.** Чому `sizeof(std::unique_ptr<int>)` дорівнює 8, а `sizeof(std::shared_ptr<int>)` — 16? Чи можна написати `*ua` для `unique_ptr<int[]>` і `u[0]` для `unique_ptr<int>`?
--- answer
А: unique_ptr<int[]> викликає delete[], а shared_ptr<int> за замовчуванням — delete для пам'яті з new[]: невизначена поведінка. Виправлення: shared_ptr<int[]> (C++17) або власний deleter. Б: 5 і 0: make_shared<int[]>(N) (C++20) ініціалізує елементи значенням — нулями. В: 6 і 2: aliasing-конструктор ділить лічильник з sa, а вказує на третій елемент. Г: так; так — p не обнуляється, але став висячим: читати p[0] — невизначена поведінка. Д: два unique_ptr вважають себе власниками однієї адреси — подвійне звільнення (delete двічі), невизначена поведінка. Е: unique_ptr з типовим deleter зберігає лише вказівник (deleter порожній); shared_ptr — вказівник на об'єкт і вказівник на контрольний блок. *ua — помилка: для масиву є лише operator[]; u[0] — помилка: для одиночного об'єкта operator[] немає.
--- explain
**Чому.** Форма звільнення мусить відповідати формі виділення: `new` → `delete`, `new[]` → `delete[]`. Спеціалізації `unique_ptr<T[]>` і `shared_ptr<T[]>` викликають `delete[]` і мають `operator[]`, а не `*` чи `->`.

Будь-який сирий вказівник має потрапити під володіння розумного вказівника **рівно один раз**; другий власник з того самого `get()` — гарантоване подвійне звільнення.

**Перевірено:** вивід `2 50 62 11 816` (GCC і Clang, ASan без помилок); `*ua` для масиву і `u[0]` для одиночного — помилки компіляції. Рядки (II) і (VII) у програму не входять — це невизначена поведінка.

**Типова помилка:** вважати (II) коректним, «бо shared_ptr сам знає, що звільняти»; вважати, що після `reset()` `p` стає `nullptr`.
--- sources
[Лекція 05, «Вираз new та оператор new»], [Лекція 31, «std::unique_ptr»], [Лекція 31, «std::shared_ptr»], https://en.cppreference.com/w/cpp/memory/shared_ptr/make_shared, https://en.cppreference.com/w/cpp/memory/unique_ptr

=== q110
topic: my_optional (лаби 3–4)
lecture: лаба 3
level: 2
kind: Опитування лаби 3 · №1 спосіб зберігання
root: 28
weight: 0.5
--- code
#include <iostream>
#include <memory>
#include <new>
struct T {
    explicit T(int v) : v(v) {}
    int v;
};
template <typename U>
struct Opt3 {
    union { U value; };
    bool has = false;
    Opt3() {}
    ~Opt3() { if (has) std::destroy_at(&value); }
};
int main() {
    Opt3<T> o;
    std::cout << o.has << '\n';
}
--- expect
0
--- cases
err|struct Opt1 { T value; bool has = false; };\nOpt1 o;
ok|struct Opt2 { alignas(T) unsigned char buf[sizeof(T)]; bool has = false; };\nOpt2 o;
ok|Opt3<T> o;
--- prompt
Тип `T` має лише конструктор `T(int)`. Обгортка `my_optional<T>` не повинна виділяти пам'ять динамічно.

**А.** Який із незалежних варіантів полів дозволяє створити **порожню** обгортку? Може бути кілька.
1. `T value; bool has = false;`
2. `std::unique_ptr<T> p;`
3. `alignas(T) unsigned char buf[sizeof(T)]; bool has = false;`
4. `union { T value; }; bool has = false;` (з власними конструктором і деструктором обгортки)

**Б.** Чому не підходять інші? Коротко, по одному реченню на кожен.
--- answer
А: 3 і 4. Б: 1 — член T value треба сконструювати разом з обгорткою, а конструктора T() немає (і порожнього стану не буде); 2 — вимагає динамічного виділення (new T), що заборонено умовою.
--- explain
**Чому.** Порожня обгортка — це місце під `T` без живого `T`. Сирий буфер з `alignas(T)` і анонімне об'єднання (`union`) дають саме це: пам'ять є, об'єкта немає, поки його не створять через placement new (для `union` — явно). Поле `T value;` створюється разом з обгорткою, тож або потрібен `T()`, або обгортка ніколи не порожня.

**Перевірено:** `struct { T value; }` без ініціалізатора не компілюється; варіанти з буфером і з `union` компілюються (GCC і Clang).

**Типова помилка:** назвати лише варіант 3 і забути про `union`; або пояснити варіант 2 лише «повільно», а не «заборонено умовою».
--- sources
[Лекція 05, «Вираз new та оператор new»], https://en.cppreference.com/w/cpp/language/union, https://en.cppreference.com/w/cpp/language/new#Placement_new

=== q111
topic: my_optional (лаби 3–4)
lecture: лаба 3
level: 2
kind: Опитування лаби 3 · №2 копіювальний конструктор
root: 28
weight: 0.5
--- show
my_optional(const my_optional& o) {
    if (________) {
        new (storage_) T(________);
        engaged_ = true;
    }
}
--- code
#include <iostream>
#include <memory>
#include <new>
template <typename T>
class my_optional {
    alignas(T) std::byte storage_[sizeof(T)];
    bool engaged_ = false;
    T* ptr() { return std::launder(reinterpret_cast<T*>(storage_)); }
    const T* ptr() const { return std::launder(reinterpret_cast<const T*>(storage_)); }
public:
    my_optional() = default;
    explicit my_optional(const T& v) { new (storage_) T(v); engaged_ = true; }
    my_optional(const my_optional& o) {
        if (o.engaged_) {
            new (storage_) T(*o.ptr());
            engaged_ = true;
        }
    }
    ~my_optional() { if (engaged_) std::destroy_at(ptr()); }
    bool has_value() const { return engaged_; }
};
struct W {
    W() = default;
    W(const W&) { std::cout << 'c'; }
    ~W() { std::cout << 'd'; }
};
int main() {
    {
        my_optional<W> a;
        my_optional<W> b = a;
        std::cout << b.has_value() << ' ';
    }
    {
        W w;
        my_optional<W> c(w);
        my_optional<W> d = c;
        std::cout << d.has_value() << ' ';
    }
    std::cout << '\n';
}
--- expect
0 cc1 ddd
--- prompt
Поля: `alignas(T) std::byte storage_[sizeof(T)]; bool engaged_ = false; T* ptr();`. Конструктор за замовчуванням створює порожню обгортку.

{{CODE}}

**А.** Допишіть два пропуски.
**Б.** Чому в копіювальному конструкторі не можна написати `*ptr() = *o.ptr();` замість placement new?
--- answer
А: o.engaged_; *o.ptr(). Б: у новій обгортці в storage_ ще немає живого T, а присвоєння (operator=) викликається лише для вже існуючого об'єкта — присвоїти «в нікуди» означає невизначену поведінку.
--- explain
**Чому.** Конструктор обгортки створює новий об'єкт: якщо джерело порожнє — нічого не робимо, інакше створюємо `T` копіювальним конструктором прямо в буфері. Присвоєння `T::operator=` очікує живий лівий операнд, а тут лише сирі байти.

**Перевірено:** копія порожньої обгортки — порожня (жодного виклику `W`); копія непорожньої викликає копіювальний конструктор `W` один раз; кожен живий `W` знищено рівно раз — вивід `0 cc1 ddd` (GCC і Clang, ASan/UBSan).

**Типова помилка:** у першому пропуску написати `engaged_` (свій прапорець, а не джерела) — у новому об'єкті він завжди `false`.
--- sources
[Лекція 05, «Вираз new та оператор new»], [Лекція 13, «Неявно створювані методи класів»], https://en.cppreference.com/w/cpp/language/copy_constructor

=== q112
topic: my_optional (лаби 3–4)
lecture: лаба 3
level: 3
kind: Опитування лаби 3 · №3 emplace і виключення
root: 2
weight: 1.0
--- show
void emplace(int x) {
    new (storage_) T(x);   // (1)
    reset();               // (2)
    engaged_ = true;       // (3)
}
--- code
#include <iostream>
#include <memory>
#include <new>
#include <stdexcept>
template <typename T>
class my_optional {
    alignas(T) std::byte storage_[sizeof(T)];
    bool engaged_ = false;
    T* ptr() { return std::launder(reinterpret_cast<T*>(storage_)); }
public:
    void reset() noexcept { if (engaged_) { std::destroy_at(ptr()); engaged_ = false; } }
    void emplace(int x) {
        reset();
        new (storage_) T(x);
        engaged_ = true;
    }
    bool has_value() const { return engaged_; }
    ~my_optional() { reset(); }
};
struct T {
    int v;
    explicit T(int x) : v(x) {
        if (x < 0) throw std::runtime_error("neg");
        std::cout << '+' << v;
    }
    ~T() { std::cout << '-' << v; }
};
int main() {
    my_optional<T> o;
    o.emplace(1);
    o.emplace(2);
    try { o.emplace(-1); } catch (const std::exception&) { std::cout << '!'; }
    std::cout << o.has_value() << '\n';
}
--- expect
+1-1+2-2!0
--- prompt
Перед викликом `emplace()` обгортка містить значення. Конструктор `T(int)` може кинути виключення; `reset()` не кидає і знищує живий `T`, якщо він є. Розгляньте запропоновану реалізацію:

{{CODE}}

**А.** Що станеться з попереднім `T`? Чи викличеться його деструктор?
**Б.** Який `T` знищить крок (2)?
**В.** Якщо конструктор у (1) кине виключення, який стан прапорця й буфера? Чи безпечна обгортка?
**Г.** Запропонуйте правильний порядок кроків і поясніть, чому після виключення обгортка в ньому коректна.
--- answer
А: його деструктор не викличеться ніколи: крок (1) будує новий T поверх живого — старий просто перезаписано (витік ресурсів старого). Б: щойно створений новий T — після emplace обгортка «містить» знищений об'єкт, а engaged_ = true. В: engaged_ лишається true, а в буфері немає коректного живого T — небезпечно: деструктор обгортки знищить те, чого немає. Г: reset(); new (storage_) T(x); engaged_ = true; — якщо конструктор кине, старий T уже коректно знищено, engaged_ = false, обгортка просто порожня (базова гарантія).
--- explain
**Чому.** Інваріант обгортки: `engaged_ == true` ⇔ у буфері живий `T`. Кожен крок має зберігати його навіть при виключенні: спершу знищити старе й скинути прапорець, потім будувати нове, і лише після успіху ставити `true`.

**Перевірено:** правильна реалізація: `+1-1+2-2!0` — кожен `T` знищено рівно раз, після невдалого `emplace(-1)` обгортка порожня (GCC і Clang, ASan/UBSan). Неправильну реалізацію не запускали: читання й знищення в ній — невизначена поведінка.

**Типова помилка:** вважати, що placement new поверх живого об'єкта «сам знищить» старий.
--- sources
[Лекція 18, «Використання виключень»], https://en.cppreference.com/w/cpp/utility/optional/emplace, https://en.cppreference.com/w/cpp/memory/destroy_at

=== q113
topic: my_optional (лаби 3–4)
lecture: лаба 3
level: 3
kind: Опитування лаби 3 · №4 переміщувальне присвоєння
root: 3
weight: 1.0
--- code
#include <iostream>
#include <optional>
#include <utility>
struct W {
    W() = default;
    W(const W&) { std::cout << "cc "; }
    W(W&&) noexcept { std::cout << "mc "; }
    W& operator=(const W&) { std::cout << "ca "; return *this; }
    W& operator=(W&&) noexcept { std::cout << "ma "; return *this; }
    ~W() { std::cout << "d "; }
};
int main() {
    std::optional<W> e1, e2, f1{std::in_place}, f2{std::in_place};
    std::cout << "| ";
    e1 = std::move(e2);
    std::cout << "| ";
    e1 = std::move(f1);
    std::cout << "| ";
    f2 = std::move(e2);
    std::cout << "| ";
    e1 = std::move(f1);
    std::cout << "| " << f1.has_value() << " |";
}
--- expect
| | mc | d | ma | 1 |d d 
--- prompt
Для `dst = std::move(src)` двох `my_optional<T>` діє семантика `std::optional`; `T` має переміщувальні конструктор і присвоєння.

**А.** Впишіть дію над `T` у `dst` (або «без дій»), не описуючи змін прапорця.

| `dst` до присвоєння | `src` | Дія над `T` у `dst` |
|---|---|---|
| порожнє | порожнє |  |
| порожнє | зі значенням |  |
| зі значенням | порожнє |  |
| зі значенням | зі значенням |  |

**Б.** Чи стає `src` порожнім після `dst = std::move(src)`? Коротко чому.
**В.** Чим відрізняється рядок «зі значенням / зі значенням» від копіювального присвоєння?
--- answer
А: без дій; переміщувальне конструювання T (у dst ще немає об'єкта); деструкція T у dst; переміщувальне присвоєння T (обидва об'єкти живі). Б: ні: src і далі has_value() == true, у ньому лежить переміщений T у дійсному, але невизначеному стані; std::move лише дозволяє перемістити, нічого не очищає. В: лише тим, що викликається operator=(T&&) замість operator=(const T&); дія та сама — присвоєння живому об'єкту, не конструювання.
--- explain
**Чому.** Вибір дії залежить від того, чи є живий `T` у кожній обгортці: немає ліворуч — треба **створити** (конструктор), є з обох боків — **присвоїти**, є лише ліворуч — **знищити**. Переміщення — це ті самі чотири випадки, лише з `&&`-версіями методів `T`.

**Перевірено:** на `std::optional<W>`: `|` порожнє ← порожнє — нічого; порожнє ← повне — `mc`; повне ← порожнє — `d`; повне ← повне — `ma`; після переміщення `f1.has_value()` = 1 (GCC і Clang).

**Типова помилка:** для «зі значенням / зі значенням» написати «переміщення/копіювання» без уточнення, що це **присвоєння**; вважати джерело порожнім після `std::move`.
--- sources
[Лекція 29, «std::move()»], [Лекція 29, «Неявно генеровані методи і переміщення»], https://en.cppreference.com/w/cpp/utility/optional/operator%3D

=== q114
topic: my_optional (лаби 3–4)
lecture: лаба 3
level: 2
kind: Опитування лаби 3 · №5 доступ і обчислення в ?:
root: 9
weight: 0.5
--- code
#include <iostream>
#include <optional>
#include <type_traits>
int main() {
    int calls = 0;
    auto f = [&calls] { ++calls; return 9; };
    std::optional<int> o;
    int r1 = o ? *o : f();
    int r2 = o.value_or(f());
    std::optional<int> p{4};
    int r3 = p ? *p : f();
    int r4 = p.value_or(f());
    const std::optional<int> c{1};
    static_assert(std::is_same_v<decltype(c.operator->()), const int*>);
    static_assert(std::is_same_v<decltype(*c), const int&>);
    std::cout << r1 << r2 << r3 << r4 << ' ' << calls << '\n';
}
--- expect
9944 3
--- prompt
Дано `int calls = 0; auto f = [&calls] { ++calls; return 9; };`, порожній `my_optional<int> o;` і `my_optional<int> p` зі значенням 4. Семантика — як у `std::optional`.

**А.** Вкажіть типи результату const-перевантажень: `operator->() const` і `operator*() const&`.
**Б.** Обчисліть `r1 = o ? *o : f();`, `r2 = o.value_or(f());`, `r3 = p ? *p : f();`, `r4 = p.value_or(f());`. Чи обчислюється `*o` у `r1`? Скільки разів разом викликано `f`?
--- answer
А: const T* і const T&. Б: r1 = 9, r2 = 9, r3 = 4, r4 = 4. *o не обчислюється: ?: обчислює рівно одну гілку. f викликано 3 рази: у r1 (гілка «ні»), у r2 і r4 — бо аргумент value_or обчислюється до виклику завжди; у r3 — ні.
--- explain
**Чому.** Умовний оператор обчислює умову, потім **лише одну** з гілок — тому `o ? *o : …` безпечний для порожньої обгортки. А аргументи функції обчислюються до входу в неї, тож `value_or(f())` викликає `f` навіть тоді, коли значення є.

**Перевірено:** вивід `9944 3`; `static_assert` на типи `const int*` і `const int&` проходять (GCC і Clang).

**Типова помилка:** вважати, що `*o` у `?:` обчислюється («а отже UB»), або що `value_or` викликає `f` лише за потреби.
--- sources
[Лекція 31, «Доступ до збереженого значення – 2»], https://en.cppreference.com/w/cpp/language/operator_other#Conditional_operator, https://en.cppreference.com/w/cpp/utility/optional/value_or

=== q115
topic: my_optional (лаби 3–4)
lecture: лаба 3
level: 2
kind: Опитування лаби 3 · №6 swap і нетривіальні T
root: 16
weight: 0.5
--- code
#include <iostream>
#include <optional>
#include <string>
int main() {
    std::optional<std::string> a{"long enough string to live on the heap"};
    std::optional<std::string> b;
    a.swap(b);
    std::cout << a.has_value() << b.has_value() << ' ' << b->size() << ' ';
    std::optional<std::string> c{"x"}, d{"yz"};
    c.swap(d);
    std::cout << *c << *d << '\n';
}
--- expect
01 38 yzx
--- prompt
`my_optional<std::string> a` містить рядок, `b` порожній; далі `a.swap(b);`. Окремо `c` містить `"x"`, `d` — `"yz"`, далі `c.swap(d);`.

**А.** Які стани матимуть `a`, `b`, `c`, `d`? Опишіть, які операції над `std::string` знадобляться в кожному з двох випадків.
**Б.** Чи можна реалізувати `swap` для довільного `T` обміном байтів буферів через `memcpy`? Наведіть конкретну причину на прикладі `std::string`.
--- answer
А: a — порожній, b — з рядком; c = "yz", d = "x". Перший випадок: переміщувальне конструювання рядка в буфер b і деструкція рядка в a; другий: обмін двох живих рядків (std::swap / переміщувальне присвоєння). Б: ні: memcpy копіює байти, а не об'єкт. Нетривіальний T може зберігати вказівник на власний буфер (std::string у режимі SSO вказує сам на себе) або бути зареєстрованим деінде; після копіювання байтів вказівник лишиться на старе місце. Для таких T час життя починається конструктором, а не копією байтів.
--- explain
**Чому.** Обмін обгорток — ті самі чотири випадки, що й у присвоєнні: обидві порожні — нічого; одна порожня — перемістити об'єкт і знищити джерело; обидві повні — обміняти значення. `memcpy` дозволений лише для тривіально копійованих типів.

**Перевірено:** вивід `01 38 yzx` (GCC і Clang, ASan).

**Типова помилка:** відповідь «лише для POD» без причини — потрібно назвати, що ламається: внутрішні вказівники, час життя, конструктори.
--- sources
[Лекція 31, «vocabulary types»], https://en.cppreference.com/w/cpp/utility/optional/swap, https://en.cppreference.com/w/cpp/types/is_trivially_copyable

=== q116
topic: my_optional (лаби 3–4)
lecture: лаба 3
level: 2
kind: Опитування лаби 3 · №7 порівняння й and_then
root: 10
weight: 0.5
std: c++23
--- code
#include <iostream>
#include <optional>
int main() {
    std::optional<int> c{4}, d, e;
    int calls = 0;
    auto f = [&calls](int n) { ++calls; return std::optional<int>(n + 3); };
    std::optional<int> x;
    auto y = x.and_then(f);
    std::optional<int> z{2};
    auto w = z.and_then(f).and_then(f);
    std::cout << (c == d) << (d == e) << (c != std::nullopt) << ' ' << calls << y.has_value() << *w << '\n';
}
--- expect
011 208
--- prompt
Порівняння й `and_then` — як у `std::optional`. `c` містить 4, `d` і `e` порожні. `auto f = [&calls](int n) { ++calls; return my_optional<int>(n + 3); };`

**А.** Обчисліть `c == d`, `d == e`, `c != std::nullopt`. Для `d == e` обґрунтуйте одним реченням.
**Б.** `x` порожній, `z` містить 2. Скільки разів викликано `f` у `auto y = x.and_then(f);` і `auto w = z.and_then(f).and_then(f);` разом? Що міститимуть `y` і `w`?
--- answer
А: false, true, true. Порожні обгортки рівні: рівність — це «обидві порожні або обидві мають рівні значення». Б: 2 рази (лише для z: 2 → 5 → 8); y — порожній, w — 8.
--- explain
**Чому.** Дві обгортки рівні, якщо стан однаковий **і** (для повних) значення рівні. `and_then` викликає `f` рівно раз за наявного значення й повертає результат `f`; на порожній — не викликає, повертає порожню.

**Перевірено:** вивід `011 208` (GCC і Clang, `-std=c++23`).

**Типова помилка:** обґрунтувати рівність повних обгорток лише тим, що «обидві мають значення» — потрібно, щоб збігалися ще й значення.
--- sources
[Лекція 31, «Порівняння»], [Лекція 31, «C++23»], https://en.cppreference.com/w/cpp/utility/optional/and_then

=== q117
topic: my_optional (лаби 3–4)
lecture: лаба 3
level: 2
kind: Опитування лаби 3 · №8 розмір і пам'ять буфера
root: 18
weight: 0.5
--- code
#include <cstddef>
#include <iostream>
#include <memory>
#include <new>
#include <string>
template <typename T>
struct my_optional {
    alignas(T) std::byte storage_[sizeof(T)];
    bool engaged_ = false;
};
int main() {
    alignas(std::string) std::byte buf[sizeof(std::string)];
    auto* s = new (buf) std::string("first, a long string past SSO");
    std::destroy_at(s);
    s = new (buf) std::string("second");
    std::cout << sizeof(my_optional<char>) << ' ' << sizeof(my_optional<double>) << ' ' << *s << '\n';
    std::destroy_at(s);
}
--- expect
2 16 second
--- prompt
Платформа: x86-64 Linux. Поля: `alignas(T) std::byte storage_[sizeof(T)]; bool engaged_;`.

**А.** Чому дорівнюють `sizeof(my_optional<char>)` і `sizeof(my_optional<double>)`? Звідки різниця з `sizeof(T) + 1`?
**Б.** Після `std::destroy_at(p)` для `T` у буфері: чи звільнено пам'ять буфера? Чи можна одразу створити в тому самому буфері новий `T`?
--- answer
А: 2 і 16: розмір класу округлюється до його вирівнювання — для char це 1 (1 + 1 = 2), для double — 8 (8 + 1 → 16). Б: ні, пам'ять — частина самої обгортки, destroy_at лише викликає деструктор; так, у тому самому буфері можна створити новий T через placement new.
--- explain
**Чому.** `sizeof` класу кратний його `alignof`, щоб елементи масиву таких класів були вирівняні. Тому «+1 байт на прапорець» перетворюється на «+alignof(T)».

`std::destroy_at` завершує час життя об'єкта; пам'ять звільняє власник пам'яті — тут сама обгортка, коли її знищать.

**Перевірено:** вивід `2 16 second`: після `destroy_at` у тому самому буфері створено новий рядок (GCC і Clang, ASan без витоків).

**Типова помилка:** вважати `sizeof(T) + 1` обов'язковим, або що `destroy_at` «звільняє» буфер.
--- sources
[Лекція 05, «Вираз new та оператор new»], https://en.cppreference.com/w/cpp/language/object#Alignment, https://en.cppreference.com/w/cpp/memory/destroy_at

=== q118
topic: my_vector (лаба 4)
lecture: лаба 4
level: 2
kind: Опитування лаби 4 · №1 інваріанти й сире сховище
root: 28
weight: 0.5
--- code
#include <iostream>
#include <memory>
#include <new>
struct T {
    explicit T(int v) : v(v) { ++alive; }
    ~T() { --alive; }
    int v;
    static inline int alive = 0;
};
int main() {
    std::allocator<T> a;
    T* data = a.allocate(8);
    std::size_t size = 0;
    for (int i = 0; i < 3; ++i) std::construct_at(data + size++, i);
    std::cout << size << ' ' << T::alive << ' ';
    std::destroy(data, data + size);
    a.deallocate(data, 8);
    std::cout << T::alive << '\n';
}
--- expect
3 3 0
--- cases
err|T* p = new T[8];
--- prompt
Поля `my_vector<T>`: `T* data_; std::size_t size_, capacity_;`. Тип `T` має лише конструктор `T(int)`. Зараз `size_ = 3; capacity_ = 8;`.

**А.** Скільки живих об'єктів `T` має бути в сховищі? Що лежить у позиціях `[size_, capacity_)`?
**Б.** Чому сховище не можна виділити як `new T[capacity_]`? Чим його виділяють і як створюють елементи?
--- answer
А: 3 живі T; у [3, 8) — сира пам'ять без об'єктів. Б: new T[8] конструює всі 8 об'єктів через T(), а його немає (і навіть якби був — це зайві об'єкти, які size_ не враховує). Пам'ять виділяють без конструювання (std::allocator<T>::allocate або ::operator new), а елементи створюють по одному через placement new / std::construct_at.
--- explain
**Чому.** Інваріант вектора: рівно `size_` живих об'єктів на початку буфера, решта до `capacity_` — сира пам'ять. Тому виділення пам'яті й створення об'єктів розділено: `allocate` / `construct_at` / `destroy` / `deallocate`.

**Перевірено:** після створення трьох елементів у буфері на 8 живих рівно 3, після `destroy` — 0; `new T[8]` без `T()` не компілюється (GCC і Clang, ASan).

**Типова помилка:** відповісти лише «буде помилка конструктора» без того, чим замінити, або вважати, що в `[size_, capacity_)` лежать «порожні» `T`.
--- sources
[Лекція 05, «Вираз new та оператор new»], [Лекція 21, «capacity — 1»], https://en.cppreference.com/w/cpp/memory/allocator, https://en.cppreference.com/w/cpp/memory/construct_at

=== q119
topic: my_vector (лаба 4)
lecture: лаба 4
level: 2
kind: Опитування лаби 4 · №2 розмір, resize, знищення
root: 19
weight: 0.5
--- show
std::vector<T> v;
v.reserve(10);
v.emplace_back(1);
v.emplace_back(2);
v.emplace_back(3);
v.resize(6);      // T() для нових
v.pop_back();
v.pop_back();
v.resize(2);
v.clear();
--- code
#include <iostream>
#include <vector>
struct T {
    T() : v(0) {}
    explicit T(int x) : v(x) {}
    T(const T& o) : v(o.v) {}
    ~T() { ++dtors; }
    int v;
    static inline int dtors = 0;
};
int main() {
    std::vector<T> v;
    v.reserve(10);
    v.emplace_back(1);
    v.emplace_back(2);
    v.emplace_back(3);
    v.resize(6);
    v.pop_back();
    v.pop_back();
    std::size_t s1 = v.size();
    v.resize(2);
    std::size_t s2 = v.size();
    v.clear();
    std::cout << s1 << ' ' << s2 << ' ' << v.size() << ' ' << T::dtors << ' ' << (v.capacity() >= 10) << '\n';
}
--- expect
4 2 0 6 1
--- prompt
Тип `T` має `T()` і `T(int)`; операції йдуть без виключень і без реалокацій після `reserve`.

{{CODE}}

**А.** Чому дорівнює `size()` після двох `pop_back()`, після `resize(2)` і після `clear()`?
**Б.** Скільки об'єктів `T` знищено всіма цими викликами разом? Чи змінює `clear()` місткість?
--- answer
А: 4, 2, 0 (resize(6) збільшує розмір з 3 до 6, створюючи три T()). Б: 6: два pop_back + два в resize(2) + два в clear — кожен живий об'єкт знищено рівно раз. clear() не звільняє резерв: capacity лишається ≥ 10.
--- explain
**Чому.** `resize(n)` встановлює розмір рівно `n`: більший — добудовує елементи, менший — знищує зайві з кінця. `pop_back` знищує один останній елемент, `clear` — усі. Місткість змінюють лише `reserve`, реалокація і `shrink_to_fit`.

**Перевірено:** вивід `4 2 0 6 1` (GCC і Clang).

**Типова помилка:** вважати, що `resize(6)` після трьох елементів дає 5 чи «додає 6 штук»; рахувати лише знищення в `clear`.
--- sources
[Лекція 21, «capacity — 1»], https://en.cppreference.com/w/cpp/container/vector/resize, https://en.cppreference.com/w/cpp/container/vector/clear

=== q120
topic: my_vector (лаба 4)
lecture: лаба 4
level: 3
kind: Опитування лаби 4 · №3 реалокація й відкат
root: 2
weight: 1.0
--- code
#include <iostream>
#include <stdexcept>
#include <vector>
struct T {
    int v;
    explicit T(int x) : v(x) {}
    T(const T& o) : v(o.v) {
        if (++copies == 4) throw std::runtime_error("copy");
        ++alive_copies;
    }
    ~T() { if (in_new) --alive_copies; }
    static inline int copies = 0, alive_copies = 0;
    static inline bool in_new = false;
};
int main() {
    std::vector<T> v;
    v.reserve(5);
    for (int i = 0; i < 5; ++i) v.emplace_back(i);
    T::in_new = true;
    try {
        v.reserve(10);
    } catch (const std::exception&) {
        std::cout << "caught ";
    }
    T::in_new = false;
    std::cout << T::copies << ' ' << T::alive_copies << ' ' << v.size() << v[4].v << ' ' << (v.capacity() == 5) << '\n';
}
--- expect
caught 4 0 54 1
--- prompt
У старому буфері 5 живих `T`. `reserve(10)` виділяє новий буфер і **копіює** туди елементи, не змінюючи старих. Копіювання може кинути; деструктор не кидає. Три копії вдалися, четверта кинула виключення; старий буфер ще не чіпали.

**А.** Скільки живих `T` у новому буфері одразу після виключення, до відкату?
**Б.** Що саме треба знищити під час відкату і в якому порядку?
**В.** Яку пам'ять звільнити, а яку залишити?
**Г.** Що побачить користувач у векторі після виключення (розмір, значення, місткість)? Чому старий буфер не можна було звільнити раніше?
--- answer
А: 3. Б: три вже скопійовані T у новому буфері — у зворотному порядку створення. В: звільнити новий буфер; старий з його 5 елементами залишити. Г: вектор як до виклику: size 5, ті самі значення, capacity 5 (строга гарантія). Старий буфер — єдине місце, де ще живуть дані; якщо звільнити його до успіху копіювання, при виключенні дані буде втрачено.
--- explain
**Чому.** Строга гарантія `reserve`: або успіх, або стан як до виклику. Тому новий буфер будується «осторонь», і лише після повного успіху виконується обмін вказівників і звільнення старого. При виключенні прибираємо лише те, що встигли створити, і звільняємо новий буфер.

**Перевірено:** на `std::vector` з копіюванням, що кидає на 4-й копії: виключення спіймано, усі 3 створені копії знищено (`alive_copies` = 0), вектор лишився з 5 елементами й місткістю 5 (GCC і Clang, ASan без витоків).

**Типова помилка:** знищити «останній, що кинув» (його не було створено), або звільнити старий буфер.
--- sources
[Лекція 21, «capacity — 1»], [Лекція 18, «Використання виключень»], https://en.cppreference.com/w/cpp/container/vector/reserve

=== q121
topic: my_vector (лаба 4)
lecture: лаба 4
level: 3
kind: Опитування лаби 4 · №4 аргумент з власного вектора
root: 19
weight: 1.0
--- code
#include <iostream>
#include <string>
#include <vector>
int main() {
    std::vector<std::string> v;
    v.reserve(2);
    v.push_back("first long string, definitely not in SSO");
    v.push_back("second");
    v.push_back(v.front());
    v.push_back(v[1]);
    std::cout << v.size() << ' ' << v[2].substr(0, 5) << ' ' << v[3] << '\n';
}
--- expect
4 first second
--- prompt
Безпосередньо перед третім `push_back` виконується `size() == capacity()`. `push_back(const T&)` має додати копію аргументу.

```cpp
my_vector<std::string> v;
v.reserve(2);
v.push_back("first long string");
v.push_back("second");
v.push_back(v.front());
```

**А.** Які значення мають бути у векторі після успішного третього `push_back`?
**Б.** На який елемент посилається аргумент третього виклику?
**В.** Чому небезпечно спочатку перенести елементи в новий буфер і звільнити старий, а вже потім скопіювати аргумент?
**Г.** Назвіть один спосіб реалізації без цієї проблеми (не приймаючи аргумент завжди за значенням).
--- answer
А: "first long string", "second", "first long string". Б: на v[0] у старому буфері. В: після переміщення/звільнення старого буфера посилання висить — копіюємо з переміщеного або вже звільненого рядка (невизначена поведінка). Г: спершу сконструювати новий елемент у новому буфері з аргументу (поки старий живий), потім перенести старі елементи, і лише після цього звільнити старий буфер; або заздалегідь зробити тимчасову копію аргументу до реалокації.
--- explain
**Чому.** Аргумент `const T&` може вказувати всередину самого вектора. Реалокація інвалідує всі посилання на елементи, тож кожен крок, що читає аргумент, має відбутися до звільнення чи переміщення старого буфера. `std::vector` зобов'язаний коректно обробляти такий виклик.

**Перевірено:** на `std::vector<std::string>`: `push_back(v.front())` і `push_back(v[1])` під час реалокації дають правильні копії (GCC і Clang, ASan без помилок).

**Типова помилка:** у пункті Г лише повторити, що «буде помилка», без конкретного порядку кроків.
--- sources
[Лекція 21, «Інвалідація ітераторів»], [Лекція 21, «insert»], https://en.cppreference.com/w/cpp/container/vector/push_back

=== q122
topic: my_vector (лаба 4)
lecture: лаба 4
level: 2
kind: Опитування лаби 4 · №5 копіювання й переміщення
root: 28
weight: 0.5
--- code
#include <iostream>
#include <utility>
#include <vector>
int main() {
    std::vector<int> a{1, 2, 3};
    std::vector<int> b = a;
    b[0] = 100;
    const int* old = a.data();
    std::vector<int> c = std::move(a);
    std::cout << a.size() << b[0] << c[0] << (c.data() == old) << '\n';
}
--- expect
010011
--- prompt
**А.** Спрощений копіювальний конструктор копіює лише поля `data_`, `size_`, `capacity_`. Які дві небезпечні помилки це спричинить?
**Б.** Що має робити правильний копіювальний конструктор? Яку місткість достатньо виділити?
**В.** Після переміщувального конструктора, що забирає буфер, у якому стані має бути `src` і чому?
--- answer
А: два вектори володіють одним буфером: зміна через один видна в іншому, і при знищенні обох — подвійне звільнення (double free) та подвійна деструкція елементів. Б: виділити власний буфер (достатньо size_ місця), скопіювати-сконструювати туди size_ елементів, встановити size_ і capacity_. В: data_ = nullptr, size_ = capacity_ = 0 — порожній, але коректний: його деструктор нічого не знищить і не звільнить, а сам об'єкт можна знову використовувати.
--- explain
**Чому.** Вектор володіє буфером, тож копія мусить бути глибокою. Переміщення передає володіння: новий об'єкт забирає вказівник, а джерело стає порожнім, інакше обидва деструктори звільнять ту саму пам'ять.

**Перевірено:** зміна копії не впливає на оригінал; після переміщення джерело порожнє, а новий вектор отримав той самий буфер (`c.data() == old`) — вивід `010011` (GCC і Clang).

**Типова помилка:** назвати лише «виділимо нову пам'ять, не звільнивши стару» замість спільного володіння й double free.
--- sources
[Лекція 13, «Правило трьох/правило п’яти/правило нуля»], [Лекція 29, «Неявно генеровані методи і переміщення»], https://en.cppreference.com/w/cpp/language/copy_constructor

=== q123
topic: my_vector (лаба 4)
lecture: лаба 4
level: 2
kind: Опитування лаби 4 · №6 insert і erase
root: 19
weight: 0.5
--- code
#include <iostream>
#include <string>
#include <vector>
int main() {
    std::vector<std::string> v{"A", "B", "C", "D"};
    v.reserve(12);
    auto it = v.insert(v.begin() + 1, std::string("Y"));
    for (auto& s : v) std::cout << s;
    std::cout << ' ' << *it << ' ';
    auto e = v.erase(v.begin() + 3);
    for (auto& s : v) std::cout << s;
    std::cout << ' ' << *e << ' ' << v.size() << '\n';
}
--- expect
AYBCD Y AYBD D 4
--- prompt
```cpp
my_vector<std::string> v{"A", "B", "C", "D"};
v.reserve(12);
auto it = v.insert(v.begin() + 1, std::string("Y"));
auto e = v.erase(v.begin() + 3);
```

**А.** Які значення міститиме `v` після `insert` і чому дорівнює `*it`? А після `erase` — `v` і `*e`?
**Б.** Чому для `insert` недостатньо збільшити `size_` і записати значення на місце? Що відбувається з елементами праворуч?
--- answer
А: після insert — A Y B C D, *it = "Y" (insert повертає ітератор на вставлений елемент); після erase — A Y B D, *e = "D" (erase повертає ітератор на наступний за видаленим). Б: елементи праворуч від позиції треба зсунути на одну вправо: останній переміщується в сиру пам'ять за кінцем (конструюванням), решта — переміщувальним присвоєнням справа наліво, лише потім у звільнене місце присвоюється нове значення; у кінці буфера з'являється новий живий об'єкт — без конструювання там була б сира пам'ять.
--- explain
**Чому.** Між `[size_, capacity_)` немає об'єктів, тому крайній правий елемент можна лише **сконструювати** на новому місці, а не присвоїти. `erase` навпаки: зсуває хвіст ліворуч присвоєнням і **знищує** останній, що став зайвим.

**Перевірено:** вивід `AYBCD Y AYBD D 4` (GCC і Clang).

**Типова помилка:** вважати, що `insert` повертає ітератор на наступний елемент, або що «старий» `C` лишається на місці.
--- sources
[Лекція 21, «insert»], [Лекція 21, «erase»], https://en.cppreference.com/w/cpp/container/vector/insert

=== q124
topic: my_vector (лаба 4)
lecture: лаба 4
level: 2
kind: Опитування лаби 4 · №7 ітератори й інвалідація
root: 19
weight: 0.5
--- code
#include <iostream>
#include <vector>
int main() {
    std::vector<int> v{1, 2, 3, 4};
    v.reserve(10);
    auto it = v.begin() + 1;
    v.push_back(5);
    std::cout << *it << ' ';
    auto first = v.begin();
    v.erase(v.begin() + 2);
    std::cout << *first << ' ' << v.size() << '\n';
}
--- expect
2 1 4
--- prompt
```cpp
my_vector<int> v{1, 2, 3, 4};
v.reserve(10);
auto it = v.begin() + 1;
auto old_end = v.end();
v.push_back(5);          // (1)
auto first = v.begin();
v.erase(v.begin() + 2);  // (2)
```

**А.** Чи можна після (1) розіменувати `it`? Чи дійсний `old_end`? Коротко чому.
**Б.** Після (2): чи дійсний `first`? А ітератори на позиції 2 і далі? Поясніть правило.
--- answer
А: так, *it = 2: реалокації немає (5 ≤ 10), елементи не переїхали. old_end — ні: він указував на кінець, а кінець після push_back змістився, на його місці тепер елемент — стандарт вважає старий end() інвалідованим. Б: first дійсний: erase інвалідує лише ітератори на видалений елемент і праворуч від нього (вони зсунулися), а все ліворуч лишається.
--- explain
**Чому.** Для `vector`: реалокація інвалідує все; без реалокації `push_back` інвалідує лише `end()`; `erase(pos)` інвалідує `pos` і все праворуч, включно з `end()`.

**Перевірено:** вивід `2 1 4` (GCC і Clang, ASan без помилок). Розіменування старого `end()` у програму не входить.

**Типова помилка:** вважати, що будь-який `push_back` інвалідує всі ітератори, або що `erase` інвалідує й ітератори ліворуч.
--- sources
[Лекція 21, «Інвалідація ітераторів»], https://en.cppreference.com/w/cpp/container#Iterator_invalidation

=== q125
topic: my_vector (лаба 4)
lecture: лаба 4
level: 2
kind: Опитування лаби 4 · №8 сумісність зі STL і тести
root: 0
weight: 0.5
--- code
#include <algorithm>
#include <iostream>
#include <iterator>
#include <string>
#include <vector>
template <typename T>
struct mini_vec {
    using value_type = T;
    std::vector<T> impl;
    void push_back(const T& x) { std::cout << 'p'; impl.push_back(x); }
};
int main() {
    std::vector<int> src{9, 10};
    mini_vec<int> dst;
    std::copy(src.begin(), src.end(), std::back_inserter(dst));
    std::vector<std::string> a{"deep copy check: long string beyond SSO"};
    auto b = a;
    b[0][0] = 'D';
    std::cout << ' ' << dst.impl.size() << ' ' << a[0][0] << b[0][0] << '\n';
}
--- expect
pp 2 dD
--- prompt
```cpp
std::vector<int> src{9, 10};
my_vector<int> dst;
std::copy(src.begin(), src.end(), std::back_inserter(dst));
```

**А.** Який метод `dst` викликає `std::back_inserter(dst)` під час запису чергового значення? Що ще потрібно в класі, щоб `back_inserter` компілювався?
**Б.** Чому тестів лише з `my_vector<int>` недостатньо? Назвіть один змістовний додатковий тест.
--- answer
А: push_back(const value_type&) (або push_back(value_type&&) для rvalue); у класі потрібен псевдонім value_type. Б: int — тривіальний тип: помилки в конструюванні, деструкції, глибокому копіюванні й переміщенні на ньому непомітні. Тест: my_vector<std::string> з довгими рядками — скопіювати, змінити копію й перевірити, що оригінал не змінився; або тип-лічильник, що перевіряє, що кожен створений T знищено рівно раз.
--- explain
**Чому.** `std::back_insert_iterator<C>` при присвоєнні викликає `container->push_back(value)` і оголошує `typename C::value_type`. Для `int` неправильний час життя не дає видимих симптомів, тому лабу перевіряють на нетривіальних типах і під ASan.

**Перевірено:** `back_inserter` на мінімальному класі з `value_type` і `push_back` викликає `push_back` двічі; глибока копія `std::vector<std::string>` не змінює оригіналу — вивід `pp 2 dD` (GCC і Clang).

**Типова помилка:** залишити пункт порожнім — назва методу тут один рядок і майже гарантовані бали.
--- sources
[Лекція 22, «<iterator> — допоміжні засоби роботи з ітераторами»], https://en.cppreference.com/w/cpp/iterator/back_insert_iterator
