topic: Посилання, переміщення, forwarding
lectures: 29
thesis: std::move нічого не переміщує, а іменована змінна типу T&& — це lvalue. З цих двох фактів виводиться вся решта теми.
---
## Категорії значень
@ 29: Підтримка можливості переміщення

Категорію має **вираз**, а не змінна. Питань два: чи має він ідентичність (адресу) і чи можна з нього «вкрасти» стан.

| Категорія | Ідентичність | Можна переміщати | Приклади |
|---|---|---|---|
| **lvalue** | так | ні | `x`, `*p`, `v[0]`, `++i`, `"text"` |
| **xvalue** | так | так | `std::move(x)`, `std::move(x).field` |
| **prvalue** | ні | так | `5`, `a + b`, `i++`, `std::string("q")` |

==rvalue = xvalue або prvalue.== Саме rvalue приймає `T&&`.

:::key Тип і категорія — різні речі
`std::string&& r = …;` Тип змінної `r` — rvalue-посилання. Але вираз `r` — **lvalue**, бо в нього є ім'я. Ім'я завжди дає lvalue.
:::

## Хто до чого прив'язується
@ 29: Перевантаження для rvalue-посилань

| Параметр | lvalue | const lvalue | rvalue |
|---|---|---|---|
| `T&` | ✓ | — | — |
| `const T&` | ✓ | ✓ | ✓ (якщо немає кращого) |
| `T&&` | — | — | ✓ |

```cpp run
void use(const std::string&) {
    std::cout << 'L';
}
void use(std::string&&) {
    std::cout << 'R';
}
int main() {
    std::string s = "abc";
    const std::string c = "def";
    use(s);
    use(std::move(s));
    use(std::string("q"));
    use(std::move(c));
}
```
```out
LRRL
```

:::warn std::move від const
Останній виклик дав `L`. `std::move(c)` має тип `const std::string&&`; він не підходить до `std::string&&`, зате підходить до `const std::string&`. Результат — ==тихе копіювання== без жодного попередження.
:::

## Що робить `std::move`
@ 29: Фактично, move() здійснює перетворення

Це лише каст: `static_cast<std::remove_reference_t<T>&&>(x)`. Жодного байта він не рухає. ==Переміщує той, хто прийме rvalue==: конструктор переміщення або `operator=(T&&)`.

```cpp run
int main() {
    std::string a = "a long enough string to live in the heap";
    std::move(a);
    std::cout << a.size() << ' ';
    std::string b = std::move(a);
    std::cout << b.size() << '\n';
    int i = 5;
    int j = std::move(i);
    std::cout << i << ' ' << j;
}
```
```out
40 40
5 5
```

Після самого `std::move(a);` рядок цілий. Для `int` переміщення — це звичайна копія.

:::nuance Стан після переміщення
Об'єкт, з якого перемістили, лишається **коректним, але не визначеним** за вмістом: його можна знищити або присвоїти йому нове значення. Гарантію «порожній» дають лише окремі типи, наприклад `unique_ptr`.
:::

## Конструктор переміщення власника ресурсу
@ 29: Найпростіший приклад; 29: Неявно генеровані методи і переміщення

Два кроки: забрати вказівник, ==обнулити джерело==. Без другого кроку обидва деструктори звільнять ту саму пам'ять.

```cpp run
class Buf {
public:
    explicit Buf(std::size_t n) : data_(new int[n]{}), size_(n) {
    }
    Buf(Buf&& rhs) noexcept
        : data_(std::exchange(rhs.data_, nullptr)), size_(std::exchange(rhs.size_, 0)) {
    }
    Buf(const Buf&) = delete;
    Buf& operator=(const Buf&) = delete;
    ~Buf() {
        delete[] data_;
    }
    std::size_t size() const {
        return size_;
    }
private:
    int* data_;
    std::size_t size_;
};
int main() {
    Buf a(8);
    Buf b(std::move(a));
    std::cout << a.size() << ' ' << b.size();
}
```
```out
0 8
```

:::warn Члени теж треба переміщувати явно
У тілі `X(X&& rhs)` сам `rhs` — lvalue, бо має ім'я. Тому `name_(rhs.name_)` **копіює**. Потрібно `name_(std::move(rhs.name_))`.
:::

## Колапс посилань
@ 29: Колапс посилань

Посилання на посилання не існує, тому компілятор їх згортає. Правило одне: ==якщо є хоч один `&`, виходить `&`==.

| Запис | Результат |
|---|---|
| `T& &` | `T&` |
| `T& &&` | `T&` |
| `T&& &` | `T&` |
| `T&& &&` | `T&&` |

## Forwarding reference
@ 29: Forwarding reference; 29: Perfect forwarding

`T&&`, де `T` **виводиться** саме в цьому виклику, приймає все:

| Виклик | `T` | Тип параметра `x` |
|---|---|---|
| `relay(s)` | `std::string&` | `std::string&` |
| `relay(std::string("q"))` | `std::string` | `std::string&&` |
| `relay(c)` (`const`) | `const std::string&` | `const std::string&` |

```cpp run
void use(const std::string&) {
    std::cout << 'L';
}
void use(std::string&&) {
    std::cout << 'R';
}
template <typename T>
void relay(T&& x) {
    use(x);
    use(std::forward<T>(x));
}
int main() {
    std::string s = "abc";
    relay(s);
    std::cout << ' ';
    relay(std::string("q"));
}
```
```out
LL LR
```

- `use(x)` — завжди `L`: `x` має ім'я.
- `std::forward<T>(x)` повертає ту категорію, з якою аргумент прийшов: дивиться на `T`, а не на `x`.

:::key move чи forward
`std::move` — **безумовно** робить rvalue. `std::forward<T>` — **умовно**, лише якщо прийшов rvalue. У `T&&`-шаблоні вживайте `forward`, у `X(X&&)` — `move`.
:::

:::nuance Не кожне T&& — універсальне
У `template<class T> struct V { void push(T&& x); };` параметр `T` уже відомий з типу об'єкта, виведення немає. Це звичайне rvalue-посилання, lvalue туди не передати. Так само `const T&&` і `std::vector<T>&&`.
:::

## `return` і `std::move`
@ 29: Move() може інтерферувати із RVO

```cpp
std::string make() {
    std::string res = "abc";
    return res;
}
```

Писати `return std::move(res);` ==не треба==: це забороняє NRVO, і замість нуля операцій буде переміщення. Локальна змінна в `return` і так розглядається як rvalue.

:::exam Як це питають
Найчастіше — «що виведе `relay`» і «який `T`». Називайте **обидва** типи: `T = std::string&`, `x` має тип `std::string&`. І без зайвого `const`: з не-const lvalue він не з'являється.
:::

:::sum
- `std::move` — каст. Переміщення робить конструктор або присвоєння.
- Усе, що має ім'я, — lvalue, навіть якщо тип `T&&`.
- `const` + `std::move` = копія.
- Конструктор переміщення: забрати, обнулити джерело, `noexcept`.
- `relay(lvalue)`: `T = X&`; `relay(rvalue)`: `T = X`. Один `&` перемагає.
:::
