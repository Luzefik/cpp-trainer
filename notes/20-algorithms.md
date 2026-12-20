topic: Алгоритми STL (лаба 10)
lectures: 21, 22, 24
thesis: Алгоритм бачить лише пару ітераторів, а не контейнер. Тому він може переставити й записати елементи, але не може змінити розмір.
---
## Інтервал замість контейнера
@ 24: алгоритми в C++ відділені та незалежні від контейнерів; 22: Ітератори — узагальнення поняття вказівника

Алгоритм отримує напіввідкритий інтервал ==`[first, last)`==: `last` вказує **за** останній елемент. Порожній інтервал — це `first == last`.

```cpp run
int main() {
    std::vector<int> v{5, -2, 7, -2, 9};
    auto it = std::find(v.begin(), v.end(), 7);
    auto none = std::find(v.begin(), v.end(), 100);
    std::cout << it - v.begin() << ' ' << (none == v.end()) << ' ';
    std::cout << std::count_if(v.begin(), v.end(), [](int x) {
        return x < 0;
    });
}
```
```out
2 1 2
```

:::warn Не знайдено — це не −1
`find` повертає ==другий ітератор==. Перед розіменуванням завжди порівнюйте результат з `end()`: `*v.end()` — UB.
:::

## Категорії ітераторів
@ 22: В залежності від можливостей ітераторів, їх ділять на декілька категорій; 22: iterator_category

| Категорія | Що вміє | Хто має |
|---|---|---|
| Input | читати один раз, `++` | `istream_iterator` |
| Output | писати один раз, `++` | `back_inserter`, `ostream_iterator` |
| Forward | читати повторно | `forward_list`, `unordered_*` |
| Bidirectional | ще й `--` | `list`, `set`, `map` |
| Random access | `+ n`, `[]`, `<` | `deque` |
| Contiguous (C++20) | елементи поруч у пам'яті | `vector`, `array`, `string`, вказівник |

Алгоритм вимагає певної категорії. `std::sort` потребує довільного доступу, тому ==для `list` є власний метод `sort()`==.

```cpp fn
std::list<int> l{3, 1, 2};
l.sort();
std::sort(l.begin(), l.end()); // ✗
auto it = std::next(l.begin(), 2); // ++ двічі
auto bad = l.begin() + 2; // ✗
```

## Запис результату
@ 24: Алгоритми, що модифікують послідовність; 21: Генератори ітераторів — 1; 21: Генератори ітераторів — 2

`copy` і `transform` ==присвоюють у наявні елементи== й повертають ітератор за останнім записаним. Місце має існувати заздалегідь.

```cpp run
int main() {
    std::vector<int> src{1, 2, 3};
    std::vector<int> ready(3);
    std::copy(src.begin(), src.end(), ready.begin());
    std::vector<int> grow;
    std::transform(src.begin(), src.end(), std::back_inserter(grow), [](int x) {
        return x * x;
    });
    std::transform(src.begin(), src.end(), grow.begin(), src.begin(), std::plus<>{});
    std::cout << ready.size() << ' ' << grow[2] << ' ' << src[0] << src[1] << src[2];
}
```
```out
3 9 2612
```

| Куди писати | Чи працює |
|---|---|
| `out.begin()`, розмір достатній | так, значення замінено |
| `out.begin()` порожнього вектора | ==UB==: елементів немає |
| `out.begin()` після `out.reserve(n)` | ==теж UB==: пам'ять є, елементів немає |
| `std::back_inserter(out)` | так, кожен запис викликає `push_back` |

:::warn Інтервали, що перекриваються
`std::copy` не можна використовувати, якщо `d_first` лежить усередині `[first, last)`: для зсуву праворуч є `std::copy_backward`. Для `transform` на тому самому місці (`d_first == first`) усе гаразд.
:::

## remove нічого не видаляє
@ 24: Алгоритми, що модифікують послідовність; 21: erase

`remove` і `remove_if` ==зсувають потрібні елементи на початок== і повертають новий логічний кінець. Розмір вектора не змінюється, а вміст хвоста не визначено.

```cpp run
int main() {
    std::vector<int> v{1, 0, 2, 0, 3};
    auto last = std::remove(v.begin(), v.end(), 0);
    std::cout << v.size() << ' ' << last - v.begin() << ' ';
    v.erase(last, v.end());
    std::cout << v.size() << ' ';
    std::vector<int> w{4, 4, 5, 4};
    w.erase(std::unique(w.begin(), w.end()), w.end());
    std::cout << w.size() << ' ' << std::erase(w, 4);
}
```
```out
5 3 3 3 2
```

`unique` прибирає лише ==сусідні== повтори, тому перед ним зазвичай сортують. З C++20 замість ідіоми erase–remove досить `std::erase(v, 0)` або `std::erase_if(v, pred)`.

## Сортування й пошук
@ 24: Алгоритми, що модифікують послідовність; 21: Предикати

| Алгоритм | Що гарантує |
|---|---|
| `sort` | порядок; рівні елементи ==можуть== помінятися місцями |
| `stable_sort` | рівні лишаються у початковому порядку |
| `nth_element` | на місці `n` — правильний елемент, решта поділена навколо нього |
| `lower_bound` | перша позиція, де елемент `>= x`; інтервал ==має бути впорядкованим== |
| `binary_search` | лише `bool`, без позиції |

:::key Компаратор — строгий порядок
`comp(a, a)` має бути `false`. Тому беруть `<`, а не `<=`. З `<=` поведінка `sort` невизначена, навіть якщо тест пройшов.
:::

## Згортання: map-reduce
@ 22: <iterator> — допоміжні засоби роботи з ітераторами

`accumulate`, `reduce` і `transform_reduce` оголошено в `<numeric>`. Слайдів про них у лекціях немає, але лаба 10 — саме про map-reduce.

```cpp run
int main() {
    std::vector<double> v{0.5, 0.5, 1.5};
    std::cout << std::accumulate(v.begin(), v.end(), 0) << ' ';
    std::cout << std::accumulate(v.begin(), v.end(), 0.0) << ' ';
    std::vector<int> a{1, 2, 3};
    std::cout << std::transform_reduce(a.begin(), a.end(), 0, std::plus<>{}, [](int x) {
        return x * x;
    });
}
```
```out
1 2.5 14
```

:::warn Тип задає початкове значення
З `0` сума має тип `int`, і дробову частину відкидають ==на кожному кроці==. Для `double` пишіть `0.0`.
:::

`accumulate` іде строго зліва направо. `reduce` може групувати й переставляти доданки, тому операція має бути ==асоціативною й комутативною==: для віднімання результат не визначено.

## Своя реалізація для лаби
@ 22: std::iterator_traits; 21: Функтори

```cpp run
template <class In, class Out, class F>
Out my_transform(In first, In last, Out out, F f) {
    for (; first != last; ++first) {
        *out = f(*first);
        ++out;
    }
    return out;
}
int main() {
    std::list<int> src{1, 2, 3};
    std::vector<std::string> dst;
    my_transform(src.begin(), src.end(), std::back_inserter(dst), [](int x) {
        return std::string(static_cast<std::size_t>(x), '*');
    });
    std::cout << dst[2] << ' ' << dst.size();
}
```
```out
*** 3
```

- Порівнюйте ітератори через `!=`, а не `<`: оператор `<` є не в усіх.
- Повертайте `out`: за ним продовжують запис.
- Не припускайте, що тип входу й виходу однаковий.
- Перевірте порожній інтервал, `list`, вказівники на масив і `back_inserter`.

:::exam Як це питають
Часті пастки: `copy` у порожній вектор, забутий `erase` після `remove`, `accumulate` з цілим нулем, скільки разів викликано функцію. Відповідайте, що стається з ==розміром== контейнера: алгоритм його не змінює.
:::

:::sum
- Інтервал `[first, last)`; «не знайдено» = `last`.
- Алгоритм пише в наявні елементи; для росту — `back_inserter`.
- `remove` зсуває й повертає новий кінець, видаляє `erase`.
- `sort` — довільний доступ і строгий компаратор.
- Тип суми в `accumulate` — тип початкового значення.
:::
