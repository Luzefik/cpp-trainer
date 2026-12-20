topic: Корутини
lectures: 35
thesis: Корутина — функція, яка вміє призупинитися й продовжити. Її стан живе в окремому кадрі, а поведінку задає promise_type.
---
## Що це
@ 35: Що таке співпрограми; 35: Співпрограми C++20

Функцію робить корутиною ==одне з трьох слів у її тілі==:

| Слово | Що робить |
|---|---|
| `co_await x` | чекає на `x`, за потреби призупиняє корутину |
| `co_yield v` | віддає значення й призупиняє |
| `co_return` | завершує корутину |

За оголошенням відрізнити корутину від звичайної функції не можна. Звичайний `return` у ній заборонено. Не можуть бути корутинами `main`, конструктори, деструктори, `constexpr`-функції та функції з типом результату `auto`.

```cpp
std::suspend_always pause();
auto bad() { co_await pause(); } // ✗
struct S {
    S();
    ~S() { co_await pause(); } // ✗
};
```

## Корутина проти потоку
@ 35: Порівняння з іншими засобами; 35: Класифікація співпрограм

Корутини дають ==конкурентність, але не паралелізм==: перемикання відбувається лише там, де корутина сама призупинилася, і зазвичай у тому самому потоці. Це дешевше за потік і не потребує операційної системи.

Корутини C++20 — **stackless**: власного стеку немає, а локальні змінні зберігає ==кадр==, зазвичай у купі.

:::nuance Слайд і стандарт
Лекція називає корутини C++20 асиметричними: керування повертається тому, хто викликав. Водночас `await_suspend` може повернути дескриптор іншої корутини, і тоді керування перейде просто до неї. Це називають симетричною передачею.
:::

## Учасники
@ 35: Типи, пов’язані з співпрограмами; 35: Щодо гнучкості співпрограм

| Хто | Роль |
|---|---|
| **Кадр** | параметри, локальні змінні, місце зупинки, promise |
| **`promise_type`** | визначає поведінку на старті, на `co_yield` і в кінці |
| **`coroutine_handle`** | невласницький вказівник на кадр: `resume()`, `done()`, `destroy()` |
| **Тип результату** | те, що бачить користувач: зазвичай ==володіє кадром== |
| **Awaiter** | вирішує, чи зупинятися: `suspend_always`, `suspend_never` |

Стандартна бібліотека C++20 дає лише основу, тому тип результату пишуть самі. У C++23 з'явився готовий `std::generator`.

## Власний генератор
@ 35: Реалізація власного генератора

```cpp run
class Gen {
public:
    struct promise_type {
        int value = 0;
        Gen get_return_object() {
            return Gen(std::coroutine_handle<promise_type>::from_promise(*this));
        }
        std::suspend_always initial_suspend() {
            return {};
        }
        std::suspend_always final_suspend() noexcept {
            return {};
        }
        std::suspend_always yield_value(int v) {
            value = v;
            return {};
        }
        void return_void() {}
        void unhandled_exception() {
            throw;
        }
    };
    Gen(Gen&& o) noexcept : h_(std::exchange(o.h_, nullptr)) {}
    Gen& operator=(Gen&&) = delete;
    ~Gen() {
        if (h_) {
            h_.destroy();
        }
    }
    bool next() {
        h_.resume();
        return !h_.done();
    }
    int value() const {
        return h_.promise().value;
    }
private:
    explicit Gen(std::coroutine_handle<promise_type> h) : h_(h) {}
    std::coroutine_handle<promise_type> h_;
};
Gen squares(int n) {
    std::cout << "start ";
    for (int i = 1; i <= n; ++i) {
        co_yield i * i;
    }
    std::cout << "end ";
}
int main() {
    Gen g = squares(3);
    std::cout << "made ";
    while (g.next()) {
        std::cout << g.value() << ' ';
    }
    std::cout << "done";
}
```
```out
made start 1 4 9 end done
```

`made` стоїть раніше за `start`: виклик `squares(3)` лише ==створив кадр==. Тіло почалося з першого `resume()`.

:::key initial_suspend
- `suspend_always` — ==лінива==: чекає на перший `resume()`.
- `suspend_never` — тіло біжить одразу до першої зупинки. Саме так зроблено в генераторі з лекції.
:::

## Що компілятор додає
@ 35: Реалізація власного генератора; 35: Співпрограми C++20

Виклик корутини розгортається приблизно так:

1. створити кадр і скопіювати в нього ==параметри==;
2. створити promise, викликати `get_return_object()`;
3. `co_await initial_suspend()`;
4. тіло; `co_yield v` стає `co_await promise.yield_value(v)`;
5. `return_void()` або `return_value(x)`; якщо вилетіло виключення — `unhandled_exception()`;
6. знищити локальні змінні, потім `co_await final_suspend()`.

`final_suspend` має бути `noexcept`.

:::warn final_suspend і володіння
З `suspend_always` кадр лишається, і його ==має знищити власник== через `destroy()`. З `suspend_never` кадр зникає сам, тому дескриптор стає висячим, а `done()` чи `destroy()` через нього — UB.
:::

## Час життя

`destroy()` знищує локальні об'єкти, живі в точці зупинки, і звільняє кадр. Код після цієї точки ==не виконується==.

```cpp
struct Task {
    struct promise_type {
        Task get_return_object() {
            return {};
        }
        std::suspend_always initial_suspend() {
            return {};
        }
        std::suspend_never final_suspend() noexcept {
            return {};
        }
        void return_void() {}
        void unhandled_exception() {}
    };
};
Task print(const std::string& s) {
    std::cout << s;
    co_return;
}
```

:::warn Параметр-посилання
У кадр копіюється ==саме посилання==, а не рядок. Після `auto t = print("text");` тимчасовий `std::string` уже знищено, і пізніший `resume()` прочитає висяче посилання. Для лінивих корутин приймайте параметри ==за значенням==.
:::

Ще дві помилки: `resume()` після `done() == true` і `resume()` після `destroy()`. Обидві — UB.

## co_await

Вираз `co_await x` викликає в awaiter три методи:

| Метод | Коли |
|---|---|
| `await_ready()` | перший; `true` — ==не зупинятися== |
| `await_suspend(h)` | корутину вже призупинено; тут `h` можна зберегти, щоб продовжити згодом |
| `await_resume()` | після продовження; його результат — значення всього виразу `co_await` |

`suspend_always` повертає з `await_ready()` `false`, `suspend_never` — `true`.

## Коли вони зручні
@ 35: Порівняння з іншими засобами; 35: Приклад – 1

- Генератори: нескінченна послідовність, яку обчислюють на вимогу.
- Скінченні автомати: стан зберігається сам, у місці зупинки.
- Мережевий код: тисячі завдань, які переважно чекають.

:::exam Як це питають
Про корутини питають оглядово: чи є функція корутиною, що виведе генератор, хто звільняє кадр. Спершу подивіться на `initial_suspend` — від нього залежить, чи надрукує щось сам виклик.
:::

:::sum
- Корутина = `co_await`, `co_yield` або `co_return` у тілі.
- Стан — у кадрі; `coroutine_handle` ним не володіє.
- `initial_suspend` вирішує, лінива корутина чи ні; `final_suspend` — хто знищує кадр.
- `destroy()` прибирає живі локальні об'єкти, але не виконує решти тіла.
- Параметри лінивої корутини — за значенням.
:::
