topic: Концепції
exam: 3
lectures: 33
thesis: Концепція — це іменований предикат над типами, який компілятор обчислює під час компіляції. Вона переносить вимоги шаблону з тіла в його оголошення.
---
## Навіщо
@ 33: Концепції; 33: На аргументи шаблонів накладаються обмеження кодом

Без концепцій вимоги до `T` сховані в тілі шаблону. Помилка з'являється десь у глибині бібліотеки, сотнями рядків. Концепція каже прямо: «`int` не задовольняє `random_access_iterator`».

```cpp run
template <typename T>
concept Number = std::integral<T> || std::floating_point<T>;
template <Number T>
T half(T x) {
    return x / 2;
}
int main() {
    std::cout << Number<int> << Number<std::string> << ' ' << half(9) << ' ' << half(9.0);
    half(std::string("9")); // ✗ обмеження не виконано
}
```
```out
10 4 4.5
```

`Number<int>` — звичайний вираз типу `bool`, відомий під час компіляції. Його можна друкувати, класти в `static_assert` та `if constexpr`.

## Чотири способи застосувати
@ 33: Способи застосувати концепції; 33: Можна також використовувати разом з auto

```cpp
template <std::integral T>
T a(T x);
template <typename T>
    requires std::integral<T>
T b(T x);
template <typename T>
T c(T x) requires std::integral<T>;
std::integral auto d(std::integral auto x);
```

Перші три рівнозначні. Четвертий коротший, але ==кожне `auto` — окремий параметр==: у `f(std::integral auto x, std::integral auto y)` типи `x` та `y` можуть різнитися.

:::key Перший аргумент підставляється сам
`template <std::convertible_to<double> T>` читаємо як `std::convertible_to<T, double>`. Тип, який перевіряємо, завжди стає ==на перше місце==, а решту аргументів пишемо ми.
:::

## requires: слово з двома ролями
@ 33: Створення концепцій; 33: requires requires

| Роль | Запис | Що дає |
|---|---|---|
| **requires-умова** (clause) | `requires Number<T>` | обмежує шаблон |
| **requires-вираз** (expression) | `requires(T a) { a + a; }` | обчислюється в `bool` |

Тому `requires requires(T a) { a + a; }` — не помилка: перше слово обмежує, друге починає вираз.

Усередині requires-виразу є чотири види вимог:

```cpp run
template <typename C>
concept Bag = requires(C c, typename C::value_type v) {
    typename C::iterator;
    c.size();
    { c.empty() } -> std::same_as<bool>;
    { c.size() } noexcept -> std::convertible_to<std::size_t>;
    requires sizeof(v) <= 64;
};
int main() {
    std::cout << Bag<std::vector<int>> << Bag<std::string> << Bag<int> << Bag<std::array<char, 3>>;
}
```
```out
1101
```

| Вимога | Запис | Перевіряє |
|---|---|---|
| проста | `c.size();` | вираз ==компілюється== |
| типу | `typename C::iterator;` | такий тип існує |
| складена | `{ вираз } noexcept -> Концепція;` | компілюється, не кидає, тип підходить |
| вкладена | `requires умова;` | умова ==істинна== |

:::warn Вираз не обчислюється
`sizeof(T) >= 4;` усередині `requires { … }` перевіряє лише, що цей вираз **можна написати**. Він істинний навіть для `char`. Щоб перевірити значення, потрібне вкладене ==`requires sizeof(T) >= 4;`==
:::

```cpp run
template <typename T>
concept LooksBig = requires { sizeof(T) >= 4; };
template <typename T>
concept ReallyBig = requires { requires sizeof(T) >= 4; };
int main() {
    std::cout << LooksBig<char> << ReallyBig<char> << ReallyBig<int>;
}
```
```out
101
```

:::nuance Стрілка приймає концепцію, а не тип
`{ a + b } -> int;` не компілюється. Пишіть `{ a + b } -> std::same_as<int>;`. Тип виразу береться як `decltype((вираз))`, тому для lvalue (наприклад, `{ c[0] }`) це ==посилання==: `std::same_as<int&>`.
:::

## Що означає «задовольняє»
@ 33: require перевіряє вимоги послідовно

Якщо підстановка `T` у вимогу дає некоректний вираз, це ==не помилка компіляції==, а відповідь `false`. Вимоги перевіряються по черзі й зупиняються на першій невиконаній.

- `A && B` (кон'юнкція): якщо `A` хибна, `B` не перевіряється.
- `A || B` (диз'юнкція): достатньо однієї.
- `!A` та складніші вирази в requires-умові беруть у дужки: `requires (!std::integral<T>)`.

:::nuance Синтаксис проти змісту
Компілятор перевіряє, що `a + b` **є**, але не що це додавання. `std::string` задовольнить `Addable`, хоча `+` там склеює. Змістові вимоги (асоціативність, порядок) лишаються на совісті автора.
:::

## Обмежені перевантаження
@ 33: Перевантаження із допомогою концепцій; 33: Впорядкування перевантажень за допомогою концепцій

```cpp run
template <typename It>
void step(It) {
    std::cout << "any ";
}
template <std::forward_iterator It>
void step(It) {
    std::cout << "forward ";
}
template <std::random_access_iterator It>
void step(It) {
    std::cout << "random ";
}
int main() {
    std::vector<int> v{1};
    std::list<int> l{1};
    step(v.begin());
    step(l.begin());
    step(5);
}
```
```out
random forward any 
```

Правила, якщо типи параметрів збігаються однаково:

1. Обмежений шаблон кращий за необмежений.
2. З двох обмежених кращий ==вужчий==: той, чия умова містить умову іншого.

Ітератор вектора задовольняє обидві концепції, але `random_access_iterator` побудовано як `bidirectional_iterator && …`, а той — як `forward_iterator && …`.

:::warn Вужчість видно лише крізь концепції
Компілятор розкладає умови на «атоми» й порівнює їх ==за походженням==, а не за змістом. Два однакові вирази `std::is_integral_v<T>` у двох шаблонах — **різні** атоми, і виклик буде неоднозначним. Винесіть спільну частину в концепцію.
:::

```cpp
template <typename T>
    requires std::is_integral_v<T>
void bad(T) {
}
template <typename T>
    requires (std::is_integral_v<T> && sizeof(T) == 4)
void bad(T) {
}
template <typename T>
concept Int = std::is_integral_v<T>;
template <typename T>
concept Int4 = Int<T> && sizeof(T) == 4;
template <Int T>
void good(T) {
}
template <Int4 T>
void good(T) {
}
void test() {
    good(5);
    bad(5); // ✗ неоднозначно: атоми різні
}
```

## Обмеження методів
@ 33: Концепції можна застосовувати до окремих методів шаблонів

```cpp run
template <typename T>
class Box {
public:
    explicit Box(T v) : value_(v) {
    }
    void print() const requires requires(std::ostream& os, const T& t) { os << t; } {
        std::cout << value_;
    }
private:
    T value_;
};
struct Raw {
};
template <typename B>
concept Printable = requires(const B& b) { b.print(); };
int main() {
    Box<int>(7).print();
    std::cout << ' ' << Printable<Box<int>> << Printable<Box<Raw>>;
}
```
```out
7 10
```

Без `requires` метод `Box<Raw>::print` формально існував би, і перевірка `Printable` дала б хибне `true`.

## Як написати свою концепцію
@ 33: Оголошувати концепції можна лише на рівні просторів імен

1. Почніть із коду: які вирази вам потрібні?
2. Запишіть їх у `requires(const T& a, const T& b) { … }`. Параметри ==ніхто не створює==, це лише імена.
3. Де важливий тип результату — додайте `-> концепція`.
4. Перевірте на типах, що мають і ==не мають== підходити, через `static_assert`.

```cpp
template <typename T>
concept Comparable = requires(const T& a, const T& b) {
    { a < b } -> std::convertible_to<bool>;
    { a == b } -> std::convertible_to<bool>;
};
struct Opaque {
};
static_assert(Comparable<int>);
static_assert(Comparable<std::string>);
static_assert(!Comparable<Opaque>);
template <std::integral T> concept Wrong = true; // ✗ концепцію не можна обмежити іншою
```

| Стандартна концепція | Смисл |
|---|---|
| `std::same_as<T, U>` | той самий тип |
| `std::derived_from<D, B>` | публічний нащадок |
| `std::convertible_to<From, To>` | неявно перетворюється |
| `std::integral`, `std::floating_point` | числові категорії |
| `std::invocable<F, Args...>` | можна викликати |
| `std::regular` | копіюється, порівнюється, має `T()` |
| `std::ranges::range` | має `begin` та `end` |

:::exam Як це питають
«Напишіть концепцію, якій відповідають типи з методом `area()`, що повертає щось перетворюване на `double`». Типові втрати: `-> double` замість `-> std::convertible_to<double>`; `sizeof(T) > 4;` без вкладеного `requires`; забута крапка з комою після `}`.
:::

:::sum
- Концепція — `constexpr bool` від типу. Невиконана вимога дає `false`, а не помилку.
- `requires` перед умовою — обмеження; `requires { … }` — вираз.
- Проста вимога: «компілюється». Значення перевіряє лише вкладене `requires`.
- Після `->` стоїть концепція; перевірюваний тип іде в неї першим аргументом.
- Обмежений кращий за необмежений, вужчий — за ширший, але лише якщо вужчість побудовано з ==концепцій==.
:::
