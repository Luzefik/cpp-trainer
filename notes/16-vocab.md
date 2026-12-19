topic: Словникові типи
exam: 8
lectures: 31
thesis: Кожен із цих типів відповідає на одне запитання про дані: «є чи немає?», «який із варіантів?», «значення чи помилка?», «чиї це байти?».
---
## Карта: який тип для чого
@ 31: vocabulary types

| Тип | Що означає | Володіє? | Стандарт |
|---|---|---|---|
| `std::tuple<A, B, C>` | ==усі== значення одразу, різних типів | так | C++11 |
| `std::optional<T>` | `T` або ==нічого== | так | C++17 |
| `std::variant<A, B>` | рівно ==один== із відомого списку | так | C++17 |
| `std::any` | один об'єкт ==будь-якого== типу | так | C++17 |
| `std::expected<T, E>` | результат або ==причина помилки== | так | C++23 |
| `std::string_view` | чужий рядок, лише читання | ==ні== | C++17 |
| `std::span<T>` | чужий неперервний масив | ==ні== | C++20 |
| `std::mdspan<T, …>` | чужий масив як ==багатовимірний== | ==ні== | C++23 |

:::key Перше запитання — хто власник
Верхня п'ятірка тримає об'єкт у собі. Нижня трійка — це вказівник і розмір. Вони нічого не звільняють і стають ==висячими==, коли власник зник або перемістив дані.
:::

## tuple
@ 31: кортежі; 31: Порівняння

```cpp run
int main() {
    std::tuple<int, std::string, double> t{1, "two", 3.5};
    auto [id, name, score] = t;
    std::get<0>(t) = 9;
    std::cout << std::get<0>(t) << ' ' << id << ' ' << std::get<std::string>(t) << ' ' << std::tuple_size_v<decltype(t)>;
    int a = 1;
    int b = 2;
    std::tie(a, b) = std::make_tuple(b, a);
    std::cout << ' ' << a << b << ' ' << (std::make_tuple(1, 5) < std::make_tuple(2, 0));
}
```
```out
9 1 two 3 21 1
```

- `std::get<I>`: індекс має бути ==константою часу компіляції==. `std::get<i>` зі змінною `i` не компілюється.
- `std::get<T>` працює, лише якщо тип `T` у кортежі трапляється один раз.
- `auto [a, b] = t;` копіює, `auto& [a, b] = t;` — посилається.
- Порівняння лексикографічне: спершу перші елементи, за рівності — другі.

:::nuance Краще структура
Лекція радить структури замість кортежів, де можливо: `user.age` зрозуміліше за `std::get<2>(user)`. Кортеж доречний в узагальненому коді, де кількість і типи полів невідомі.
:::

## optional
@ 31: std::optional; 31: Доступ до збереженого значення – 2

```cpp run std=c++23
std::optional<int> find_even(const std::vector<int>& v) {
    for (int x : v) {
        if (x % 2 == 0) {
            return x;
        }
    }
    return std::nullopt;
}
int main() {
    auto a = find_even({3, 4, 6});
    auto b = find_even({3, 5});
    std::cout << *a << ' ' << b.has_value() << ' ' << b.value_or(-1) << ' ';
    std::cout << a.transform([](int x) { return x * 10; }).value_or(0) << ' ';
    try {
        std::cout << b.value();
    } catch (const std::bad_optional_access&) {
        std::cout << "empty";
    }
}
```
```out
4 0 -1 40 empty
```

`*b` для порожнього — ==UB==, `b.value()` — виключення. Значення лежить усередині, без купи.

:::warn optional<bool> і optional<int>(0)
`if (opt)` перевіряє ==наявність==, а не значення. `std::optional<bool> f = false;` в умові дає `true`.
:::

## variant
@ 31: std::variant – використання; 31: Valueless by exception; 31: std::visit

Типобезпечне об'єднання: пам'яті стільки, скільки треба ==найбільшому== варіантові, плюс індекс.

```cpp run noubsan
template <class... Ts>
struct overloaded : Ts... {
    using Ts::operator()...;
};
template <class... Ts>
overloaded(Ts...) -> overloaded<Ts...>;
int main() {
    std::variant<int, std::string> v;
    std::cout << v.index() << std::get<int>(v) << ' ';
    v = "text";
    std::cout << v.index() << ' ' << std::holds_alternative<std::string>(v) << ' ' << (std::get_if<int>(&v) == nullptr) << ' ';
    auto show = overloaded{
        [](int n) { std::cout << "int " << n; },
        [](const std::string& s) { std::cout << "str " << s; }
    };
    std::visit(show, v);
    try {
        std::get<int>(v);
    } catch (const std::bad_variant_access&) {
        std::cout << " bad";
    }
}
```
```out
00 1 1 1 str text bad
```

| Дія | Якщо тип не той |
|---|---|
| `std::get<T>(v)` | кидає `std::bad_variant_access` |
| `std::get_if<T>(&v)` | повертає `nullptr` |
| `std::visit(f, v)` | ==не може статися==: `f` має вміти всі варіанти, інакше помилка компіляції |

:::nuance Порожнього variant не буває
Конструктор за замовчуванням створює ==перший== тип. Якщо той не має `T()`, першим ставлять `std::monostate`. Виняток — `valueless_by_exception()`: стан після того, як зміна типу кинула виключення.
:::

## any
@ 31: std::any – C++17; 31: std::any_cast

```cpp run noubsan
int main() {
    std::any a = 5;
    std::cout << std::any_cast<int>(a) << ' ';
    a = std::string("text");
    std::cout << (a.type() == typeid(std::string)) << ' ' << (std::any_cast<int>(&a) == nullptr) << ' ';
    try {
        std::any_cast<long>(a);
    } catch (const std::bad_any_cast&) {
        std::cout << "bad_any_cast";
    }
}
```
```out
5 1 1 bad_any_cast
```

Тип треба назвати ==точно==: у `std::any a = 5;` лежить `int`, і `any_cast<long>` кине. Великі об'єкти зберігаються в купі. Тип має бути копійовним.

:::key variant чи any
Знаєте список типів — `variant`: компілятор перевірить, що всі оброблено. Не знаєте (плагіни, довільні дані користувача) — `any`. Якщо вагаєтеся, це ==майже завжди variant==.
:::

## expected
@ 31: std::expected – C++23

```cpp run std=c++23
enum class Error {
    empty,
    negative
};
std::expected<double, Error> root(std::optional<double> x) {
    if (!x) {
        return std::unexpected(Error::empty);
    }
    if (*x < 0) {
        return std::unexpected(Error::negative);
    }
    return *x / 2;
}
int main() {
    auto ok = root(9.0);
    auto bad = root(-1.0);
    std::cout << *ok << ' ' << bad.has_value() << ' ' << (bad.error() == Error::negative) << ' ' << bad.value_or(0);
}
```
```out
4.5 0 1 0
```

| | `optional` | `expected` | виключення |
|---|---|---|---|
| Причина відмови | втрачається | ==зберігається== | зберігається |
| Видно в сигнатурі | так | так | ні |
| Можна проігнорувати | випадково | випадково | ні |
| Коли брати | «не знайдено» — норма | помилка очікувана | помилка рідкісна |

## string_view
@ 31: std::string_view – C++17; 31: Небезпеки – 1; 31: Небезпеки – 2

Вказівник і довжина: 16 байтів. Приймає `std::string`, літерал і шматок рядка ==без копіювання==.

```cpp run
std::size_t words(std::string_view s) {
    std::size_t n = 0;
    while (!s.empty()) {
        auto pos = s.find(' ');
        ++n;
        s.remove_prefix(pos == std::string_view::npos ? s.size() : pos + 1);
    }
    return n;
}
int main() {
    std::string text = "one two three";
    std::string_view mid = std::string_view(text).substr(4, 3);
    std::cout << words(text) << words("a b") << ' ' << mid << ' ' << mid.size() << ' ' << (mid.data() == text.data() + 4);
}
```
```out
32 two 3 1
```

:::warn Дві пастки
1. ==Висіння.== `std::string_view v = std::string("tmp");` — тимчасовий рядок зник наприкінці рядка коду, `v` вказує в нікуди. Те саме — повернути `string_view` на локальний `std::string`.
2. ==Немає нуля в кінці.== `mid.data()`, передане в `printf("%s")`, надрукує `two three`.
:::

Приймати `string_view` параметром — добре. Зберігати в полі класу — лише якщо впевнені, що власник житиме довше.

## span і mdspan
@ 31: std::span (C++20); 31: std::mdspan (C++23)

```cpp run std=c++23
int total(std::span<const int> s) {
    return std::accumulate(s.begin(), s.end(), 0);
}
int main() {
    int raw[4] = {1, 2, 3, 4};
    std::vector<int> v{5, 6, 7};
    std::cout << total(raw) << ' ' << total(v) << ' ' << total(std::span(v).first(2)) << ' ';
    std::span<int> w = v;
    w[0] = 50;
    std::cout << v[0] << ' ' << sizeof(std::span<int>) << ' ' << sizeof(std::span<int, 4>);
}
```
```out
10 18 11 50 16 8
```

`std::span` замінює пару «вказівник + розмір». Якщо розмір є в типі (`std::span<int, 4>`), зберігається лише вказівник.

`std::mdspan` накладає на плаский масив індекси:

```cpp gcc std=c++23
#include <mdspan>
int at(const std::vector<int>& flat) {
    std::mdspan m(flat.data(), 2, 3);
    return m[1, 0];
}
```

Для `flat = {1, 2, 3, 4, 5, 6}` елемент `m[1, 0]` — це `flat[1 * 3 + 0]`, тобто 4: рядок за рядком.

:::nuance const навколо span
`const std::span<int>` — незмінний ==вид==, але елементи міняти можна. Щоб заборонити зміну елементів, потрібен `std::span<const int>`. Те саме розрізнення, що `int* const` і `const int*`.
:::

:::exam Як це питають
«Який тип оберете для…» з п'ятьма ситуаціями та «чому не інший». Обґрунтовуйте властивістю: список типів відомий → `variant`; потрібна причина → `expected`; не володіє → `string_view`/`span`. Друга частина — знайти висячий `string_view` у коді.
:::

:::sum
- `optional` — є чи немає; `expected` — значення чи причина; `variant` — один зі списку; `any` — будь-що; `tuple` — усе разом.
- `*opt` і `*exp` без перевірки — UB; `value()` кидає.
- `visit` змушує обробити всі варіанти; `get` кидає, `get_if` повертає `nullptr`.
- `any_cast` вимагає точного типу.
- `string_view`, `span`, `mdspan` не володіють: стежте за життям власника.
- `string_view` не гарантує нуля в кінці.
:::
