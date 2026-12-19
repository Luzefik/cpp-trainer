topic: my_optional (лаби 3–4)
lectures: 31, 05, 16, 18
thesis: Обгортка — це буфер і прапорець. Уся лаба зводиться до однієї умови: прапорець true тоді й лише тоді, коли в буфері живий об'єкт.
---
## Навіщо optional
@ 31: std::optional може містити або не містити значення; 31: std::nullopt

`std::optional<T>` — результат, якого може не бути: пошук, розбір, читання. Порожній стан — не «нульовий T», а ==відсутність об'єкта T==.

```cpp run
std::optional<int> parse(const std::string& s) {
    if (s.empty()) {
        return std::nullopt;
    }
    return static_cast<int>(s.size());
}
int main() {
    auto a = parse("four");
    auto b = parse("");
    std::cout << a.has_value() << *a << ' ' << b.has_value() << b.value_or(-1);
}
```
```out
14 0-1
```

## Спосіб зберігання
@ 31: Розміри std::optional; 05: placement new

| Поле | Чи підходить | Чому |
|---|---|---|
| `T value;` | ні | вимагає `T()` і створює об'єкт навіть у порожньому стані |
| `T* value = new T(…);` | ні | динамічна пам'ять заборонена контрактом |
| `alignas(T) std::byte storage_[sizeof(T)];` | **так** | пам'ять є, об'єкта немає |

`alignas(T)` обов'язковий: масив байтів сам по собі має вирівнювання 1.

:::key Інваріант
`engaged_ == true` ⇔ у `storage_` є живий `T`. ==Кожен метод, що завершився або кинув виключення, мусить лишити цю умову істинною.==
:::

:::nuance sizeof — не sizeof(T) + 1
Прапорець займає 1 байт, але розмір вирівнюється до `alignof(T)`. Для `double` виходить 16, для `char` — 2.
:::

```cpp run
int main() {
    std::cout << sizeof(std::optional<char>) << ' ' << sizeof(std::optional<int>) << ' ' << sizeof(std::optional<double>);
}
```
```out
2 8 16
```

## Повна мінімальна реалізація
@ 05: placement new; 16: std::launder()

```cpp run
template <typename T>
class my_optional {
public:
    my_optional() = default;
    my_optional(const my_optional& rhs) {
        if (rhs.engaged_) {
            emplace(*rhs);
        }
    }
    my_optional(my_optional&& rhs) noexcept(std::is_nothrow_move_constructible_v<T>) {
        if (rhs.engaged_) {
            emplace(std::move(*rhs));
        }
    }
    my_optional& operator=(const my_optional& rhs) {
        if (engaged_ && rhs.engaged_) {
            **this = *rhs;
        } else if (rhs.engaged_) {
            emplace(*rhs);
        } else {
            reset();
        }
        return *this;
    }
    ~my_optional() {
        reset();
    }
    template <typename... Args>
    T& emplace(Args&&... args) {
        reset();
        ::new (static_cast<void*>(storage_)) T(std::forward<Args>(args)...);
        engaged_ = true;
        return **this;
    }
    void reset() noexcept {
        if (engaged_) {
            std::destroy_at(ptr());
            engaged_ = false;
        }
    }
    bool has_value() const noexcept {
        return engaged_;
    }
    T& operator*() {
        return *ptr();
    }
    const T& operator*() const {
        return *ptr();
    }
    T* operator->() {
        return ptr();
    }
    const T* operator->() const {
        return ptr();
    }
private:
    T* ptr() {
        return std::launder(reinterpret_cast<T*>(storage_));
    }
    const T* ptr() const {
        return std::launder(reinterpret_cast<const T*>(storage_));
    }
    alignas(T) std::byte storage_[sizeof(T)];
    bool engaged_ = false;
};
int main() {
    my_optional<std::string> a;
    a.emplace(3, 'x');
    my_optional<std::string> b(a);
    a = a;
    b->push_back('y');
    my_optional<std::string> c;
    a = c;
    std::cout << a.has_value() << ' ' << *b << ' ' << b->size();
}
```
```out
0 xxxy 4
```

## `reset()` і деструктор
@ 11: Деструктори

Деструктор не може знищувати `T` ==без перевірки прапорця==: у порожній обгортці об'єкта немає, а виклик `~T()` для неіснуючого об'єкта — UB. `std::destroy_at` викликає деструктор, але ==пам'ять не звільняє==: буфер є частиною самої обгортки.

## `emplace()` і виключення
@ 18: Гарантії щодо виключень

| Порядок кроків | Якщо `T(...)` кине | Стан |
|---|---|---|
| `reset(); engaged_ = true; new T` | прапорець `true`, об'єкта немає | ==зламано==, UB у деструкторі |
| `reset(); new T; engaged_ = true` | прапорець `false` | порожня, коректна |

:::warn Прапорець — після конструювання
Старий об'єкт знищує саме `reset()`, тобто перший крок. Якщо конструктор кинув, старого значення вже немає. Це базова гарантія, і `std::optional` поводиться так само.
:::

## Присвоєння: чотири випадки
@ 31: Зміна вмісту std::optional

| `dst` | `src` | Дія над T у `dst` |
|---|---|---|
| порожній | порожній | без дій |
| порожній | повний | **конструктор** копіювання |
| повний | порожній | деструктор |
| повний | повний | **`T::operator=`** |

:::warn Самоприсвоєння
Реалізація «`reset()`, потім копія з `rhs`» ламається на `a = a`: спершу знищується значення, яке ми збирались скопіювати.
:::

## `std::move` обгортки
@ 29: Стан об'єктів, із яких перемістили; 31: Зміна вмісту std::optional

```cpp run
int main() {
    std::optional<std::string> a = std::string(30, 'a');
    auto b = std::move(a);
    std::cout << a.has_value() << ' ' << b->size();
}
```
```out
1 30
```

Переміщується ==вміст, а не наявність==. `a` далі «повний»: у ньому живий `std::string`, лише в переміщеному стані. А сам вираз `std::move(a)` без приймача не змінює нічого.

## Доступ до значення
@ 31: Доступ до збереженого значення – 1; 31: Доступ до збереженого значення – 2

| Виклик | Порожня обгортка |
|---|---|
| `*o`, `o->` | UB, перевірки немає |
| `o.value()` | кидає `std::bad_optional_access` |
| `o.value_or(x)` | повертає `x` (аргумент обчислюється завжди) |

У `o ? *o : 9` обчислюється ==рівно одна гілка==, тож для порожнього `o` розіменування не відбувається.

Для `const`-обгортки: `const T& operator*() const` і `const T* operator->() const`.

## Порівняння, `swap`, `and_then`
@ 31: monadic composition; 31: Порівняння

```cpp run std=c++23
int main() {
    std::optional<int> a = 3;
    std::optional<int> b;
    std::optional<int> c;
    int calls = 0;
    auto twice = [&calls](int x) -> std::optional<int> {
        ++calls;
        return 2 * x;
    };
    std::cout << (b == c) << (a == b) << (b < a) << ' ';
    auto r = a.and_then(twice);
    auto e = b.and_then(twice);
    std::cout << *r << e.has_value() << calls << ' ';
    a.swap(b);
    std::cout << a.has_value() << *b;
}
```
```out
101 601 03
```

- Рівні, якщо ==обидві порожні== або обидві повні й значення рівні. Порожня менша за будь-яку повну.
- `and_then` викликає `f` один раз за наявного значення і жодного разу — за порожнього.

:::nuance memcpy для swap
Обмінювати буфери через `memcpy` можна лише для тривіально копійовних `T`. Для `std::string` це не починає й не завершує час життя, а коротке (SSO) значення тримає вказівник на **власний** буфер.
:::

:::sum
- Буфер `alignas(T) std::byte[sizeof(T)]` плюс прапорець; без `T()` і без купи.
- Інваріант: прапорець `true` ⇔ об'єкт живий. Прапорець ставимо **після** конструювання.
- `destroy_at` знищує об'єкт, пам'ять не звільняє.
- Повний ← повний: `operator=`; порожній ← повний: конструктор.
- Після `std::move` обгортка лишається «повною».
- `*o` не перевіряє, `value()` кидає, `value_or` підставляє.
:::
