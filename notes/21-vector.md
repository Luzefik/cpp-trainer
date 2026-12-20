topic: my_vector / my_array (лаби 5–6, 8–9)
lectures: 05, 18, 21, 29
thesis: Пам'ять і об'єкти — різні речі. У my_vector живі рівно size_ елементів, а решта до capacity_ — просто сирі байти.
---
## Інваріанти
@ 21: capacity — 1; 05: placement new

Три поля: `data_`, `size_`, `capacity_`. Завжди мають виконуватися умови:

- `size_ <= capacity_`;
- елементи `[0, size_)` ==живі==, комірки `[size_, capacity_)` — сира пам'ять;
- `data_` вказує на блок на `capacity_` елементів або дорівнює `nullptr`.

| Дія | Пам'ять | Об'єкт |
|---|---|---|
| `::operator new(n * sizeof(T))` | виділяє | — |
| `std::construct_at(p, x)` або `new (p) T(x)` | — | створює |
| `std::destroy_at(p)` | — | знищує |
| `::operator delete(p)` | звільняє | — |

:::warn Чому не new T[capacity]
Такий вираз одразу створить ==усі== елементи. Це зайва робота, і він не скомпілюється для типу без `T()`. Тому пам'ять виділяють окремо.
:::

## Мінімальний my_vector
@ 21: Модифікація вектора — 1; 18: Гарантії щодо виключень; 29: Реалізація переміщення

```cpp run
template <class T>
class my_vector {
    T* data_ = nullptr;
    std::size_t size_ = 0;
    std::size_t capacity_ = 0;
public:
    my_vector() = default;
    my_vector(const my_vector& o) : my_vector() {
        reserve(o.size_);
        for (; size_ < o.size_; ++size_) {
            std::construct_at(data_ + size_, o.data_[size_]);
        }
    }
    my_vector(my_vector&& o) noexcept {
        swap(o);
    }
    my_vector& operator=(my_vector o) noexcept {
        swap(o);
        return *this;
    }
    ~my_vector() {
        clear();
        ::operator delete(data_);
    }
    void swap(my_vector& o) noexcept {
        std::swap(data_, o.data_);
        std::swap(size_, o.size_);
        std::swap(capacity_, o.capacity_);
    }
    void clear() noexcept {
        std::destroy_n(data_, size_);
        size_ = 0;
    }
    void reserve(std::size_t n) {
        if (n <= capacity_) {
            return;
        }
        my_vector next;
        next.data_ = static_cast<T*>(::operator new(n * sizeof(T)));
        next.capacity_ = n;
        for (; next.size_ < size_; ++next.size_) {
            std::construct_at(next.data_ + next.size_, std::move_if_noexcept(data_[next.size_]));
        }
        swap(next);
    }
    void push_back(T x) {
        if (size_ == capacity_) {
            reserve(capacity_ == 0 ? 1 : 2 * capacity_);
        }
        std::construct_at(data_ + size_, std::move(x));
        ++size_;
    }
    void pop_back() {
        --size_;
        std::destroy_at(data_ + size_);
    }
    std::size_t size() const {
        return size_;
    }
    std::size_t capacity() const {
        return capacity_;
    }
    T& operator[](std::size_t i) {
        return data_[i];
    }
};
int main() {
    my_vector<std::string> v;
    v.push_back("a");
    v.push_back("b");
    v.push_back(v[0]);
    my_vector<std::string> w = v;
    w[0] = "z";
    my_vector<std::string> m = std::move(w);
    std::cout << v[0] << v[2] << m[0] << ' ' << v.size() << v.capacity() << ' ' << w.size();
}
```
```out
aaz 34 0
```

Код перевірено для вирівнювання не більшого за `__STDCPP_DEFAULT_NEW_ALIGNMENT__`. Для типів з більшим `alignas` операторам `new` і `delete` треба передати `std::align_val_t`.

:::key Порядок кроків
==Спершу створити елемент, потім збільшити `size_`.== Якщо конструктор кине, `size_` усе ще рахує лише живі елементи, і деструктор прибере рівно їх.
:::

## Реалокація і виключення
@ 18: Гарантії щодо виключень; 18: Рекомендації по використанню noexcept

Кроки: виділити новий блок → створити в ньому елементи → ==лише потім== знищити старі й звільнити старий блок.

| Що кинуло | Що прибрати | Старий вектор |
|---|---|---|
| виділення пам'яті | нічого | цілий |
| копіювання третього елемента | ==два нових== елементи й новий блок | цілий |
| переміщення третього елемента | те саме | ==уже пошкоджений==: два елементи спорожніли |

Останній рядок пояснює `std::move_if_noexcept`: він переміщує, якщо це не кине, а інакше копіює. Якщо тип не можна копіювати, його переміщують попри ризик.

У прикладі вище прибирає деструктор локального `next`: у ньому `size_` щоразу дорівнює кількості створених елементів.

## push_back власного елемента
@ 21: Модифікація вектора — 1; 21: Інвалідація ітераторів

У `v.push_back(v[0])` параметр `const T& x` посилається ==всередину самого вектора==. Якщо спершу звільнити старий блок, `x` стане висячим. Варіанти:

- приймати `T x` за значенням — копію зроблено до реалокації;
- створити новий елемент у новому блоці ==до== перенесення старих.

## Переміщення і присвоєння
@ 29: Реалізація переміщення; 13: swap

Конструктор переміщення забирає `data_`, а ==джерело лишає порожнім==: `nullptr, 0, 0`. Якщо не обнулити його, два деструктори звільнять той самий блок.

`operator=(my_vector o)` з обміном покриває копіювання й переміщення та не боїться `v = v`. Він дає сильну гарантію, бо копію зроблено до зміни `*this`.

## insert і erase
@ 21: insert; 21: erase; 21: Модифікація вектора — 2

`erase(pos)`: елементи після `pos` ==зсуваються присвоєнням== на одну комірку ліворуч, потім знищується ==останній==. Повертає ітератор на тому самому місці — тепер там наступний елемент.

```cpp run
int main() {
    std::vector<int> v{1, 2, 2, 3};
    for (auto it = v.begin(); it != v.end();) {
        if (*it == 2) {
            it = v.erase(it);
        } else {
            ++it;
        }
    }
    v.insert(v.begin() + 1, 9);
    std::cout << v[0] << v[1] << v[2] << ' ' << v.size();
}
```
```out
193 3
```

:::warn Мало зменшити size_
Якщо після зсуву лише виконати `--size_`, останній об'єкт лишиться живим, але його вже ніхто не знищить. Для `std::string` це витік.
:::

## Дійсність ітераторів
@ 21: Інвалідація ітераторів

| Операція | Що недійсне |
|---|---|
| `push_back` з реалокацією | усе |
| `push_back` без реалокації | лише старий ==`end()`== |
| `insert(pos)` без реалокації | від `pos` і далі |
| `erase(pos)` | від `pos` і далі |
| `clear()` | усе, але `capacity_` лишається |

## my_array
@ 23: array — C++11

`my_array<T, N>` зберігає `T data_[N]` просто в об'єкті: купи немає, розмір — частина типу. Усі `N` елементів ==живуть завжди==.

```cpp run
int main() {
    std::array<int, 4> a{1, 2};
    std::array<int, 4> b = a;
    b[0] = 9;
    std::cout << a[0] << a[3] << ' ' << sizeof(a) << ' ' << std::is_same_v<std::array<int, 3>, std::array<int, 4>>;
}
```
```out
10 16 0
```

Конструктор переміщення `array` переміщує ==кожен елемент==, тобто працює за O(N), а у `vector` — за O(1).

## Сумісність з STL і тести
@ 21: Генератори ітераторів — 1; 22: Ітератори стандартних контейнерів

- Потрібні `begin()`, `end()`, їхні `const`-версії, `value_type`, `size_type`. Вказівник `T*` — готовий ітератор.
- `std::back_inserter` вимагає `value_type` і ==`push_back`==.
- Тестів з `int` мало: пропущений деструктор для нього непомітний. Беріть `std::string`, тип з лічильником живих об'єктів, тип без `T()` і тип, чиє копіювання кидає. Запускайте з ASan.

:::exam Як це питають
Дають `size_`, `capacity_` і місце, де кинуло виключення. Рахуйте окремо: скільки об'єктів ==живе в новому блоці==, скільки в старому, який блок звільнити.
:::

:::sum
- Живі рівно `size_` елементів; решта блоку — сира пам'ять.
- Створити → `++size_`; `--size_` → знищити.
- Реалокація: старий блок чіпаємо лише після успіху.
- Після переміщення джерело порожнє; `noexcept` обов'язковий.
- `erase` зсуває й знищує останній елемент.
:::
