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
