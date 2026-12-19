topic: Успадкування й поліморфізм
exam: 4
lectures: 14, 15
thesis: Публічний нащадок є різновидом предка. Працює це лише через вказівник або посилання: передача за значенням відрізає все, що додав нащадок.
---
## Що означає публічне успадкування
@ 14: Публічне успадкування; 14: Принцип підстановки

Об'єкт нащадка містить ==підоб'єкт предка== плюс власні поля. Тому всюди, де чекають предка, можна дати нащадка. Це принцип підстановки Лісков.

| Успадкування | `public`-члени предка стають | `protected` стають | Неявне `Derived* → Base*` зовні |
|---|---|---|---|
| `public` | `public` | `protected` | ✓ |
| `protected` | `protected` | `protected` | ✗ |
| `private` | `private` | `private` | ✗ |

Приватні члени предка ==є в об'єкті==, але нащадок до них доступу не має — лише через методи предка.

:::nuance struct і class
`struct D : B` успадковує публічно, `class D : B` — **приватно**. Забуте `public` у `class` — поширена причина помилки «inaccessible base».
:::

## Порядок створення
@ 14: Конструктори не успадковуються; 14: Деструктори не успадковуються

Предок → поля нащадка → тіло конструктора нащадка. Знищення — навпаки.

```cpp run
struct Log {
    char id;
    explicit Log(char c) : id(c) {
        std::cout << '+' << id << ' ';
    }
    ~Log() {
        std::cout << '-' << id << ' ';
    }
};
struct Base {
    Log b{'B'};
    Base() {
        std::cout << "Base ";
    }
    ~Base() {
        std::cout << "~Base ";
    }
};
struct Derived : Base {
    Log d{'D'};
    Derived() {
        std::cout << "Derived ";
    }
    ~Derived() {
        std::cout << "~Derived ";
    }
};
int main() {
    Derived x;
}
```
```out
+B Base +D Derived ~Derived -D ~Base -B 
```

Конструктори не успадковуються. Якщо предок не має конструктора за замовчуванням, нащадок ==мусить== викликати потрібний у списку ініціалізації або взяти всі через `using Base::Base;`.

## Перетворення вказівників і посилань
@ 14: Принцип підстановки; 16: dynamic_cast

| Напрям | Як | Перевірка |
|---|---|---|
| вгору `D* → B*` | неявно | не потрібна |
| вниз `B* → D*` | `static_cast` | ==немає==: помилився — UB |
| вниз `B* → D*` | `dynamic_cast` | під час виконання, потрібна віртуальна функція |

```cpp run
struct Animal {
    virtual ~Animal() = default;
};
struct Cat : Animal {
    int lives = 9;
};
struct Dog : Animal {
};
int main() {
    Cat cat;
    Animal* a = &cat;
    Cat* good = dynamic_cast<Cat*>(a);
    Dog* bad = dynamic_cast<Dog*>(a);
    std::cout << good->lives << ' ' << (bad == nullptr) << ' ';
    try {
        Dog& ref = dynamic_cast<Dog&>(*a);
        (void)ref;
    } catch (const std::bad_cast&) {
        std::cout << "bad_cast";
    }
    Cat* implicit = a; // ✗ вниз неявно не можна
}
```
```out
9 1 bad_cast
```

:::key Статичний і динамічний тип
`Animal* a = &cat;` — статичний тип `*a` завжди `Animal` (його бачить компілятор), динамічний — `Cat` (те, що насправді в пам'яті). Доступні **члени** визначає ==статичний==, а реалізацію **віртуальної** функції — ==динамічний==.
:::

## Відсікання
@ 14: Зрізка

Коли нащадка копіюють у змінну типу предка, копіюється лише підоб'єкт предка. Це object slicing, у лекції — «зрізка». Новий об'єкт ==справді є `Base`==: і поля, і віртуальні функції в нього базові.

```cpp run
struct Shape {
    virtual ~Shape() = default;
    virtual const char* name() const {
        return "shape";
    }
};
struct Circle : Shape {
    double r = 2;
    const char* name() const override {
        return "circle";
    }
};
void by_value(Shape s) {
    std::cout << s.name() << ' ';
}
void by_ref(const Shape& s) {
    std::cout << s.name() << ' ';
}
int main() {
    Circle c;
    by_value(c);
    by_ref(c);
    std::vector<Shape> v;
    v.push_back(c);
    std::cout << v[0].name() << ' ';
    std::vector<std::unique_ptr<Shape>> p;
    p.push_back(std::make_unique<Circle>());
    std::cout << p[0]->name();
}
```
```out
shape circle shape circle
```

:::warn Де ховається відсікання
Передача за значенням, `return` за значенням, `std::vector<Base>`, `catch (std::exception e)` замість `catch (const std::exception& e)`. Код компілюється ==без попереджень==.
:::

:::nuance Присвоєння через посилання
`Shape& s = circle1; s = circle2;` копіює лише поля `Shape`. Об'єкт `circle1` лишається колом, але з половиною чужих даних. Тому в поліморфних ієрархіях копіювання часто забороняють.
:::

## Приховування проти перевизначення
@ 14: вона приховує всі функції; 15: Список аргументів віртуальних функцій має збігатися

Ім'я в нащадку ==приховує всі== функції предка з цим ім'ям, навіть з іншими параметрами.

```cpp run
struct Base {
    void set(int) {
        std::cout << "Base::int ";
    }
    void set(const char*) {
        std::cout << "Base::text ";
    }
};
struct Hidden : Base {
    void set(double) {
        std::cout << "double ";
    }
};
struct Open : Base {
    using Base::set;
    void set(double) {
        std::cout << "double ";
    }
};
int main() {
    Hidden h;
    h.set(1);
    h.Base::set(1);
    Open o;
    o.set(1);
    o.set("x");
    h.set("x"); // ✗ Base::set приховано
}
```
```out
double Base::int Base::int Base::text 
```

| | Перевантаження | Приховування | Перевизначення (override) |
|---|---|---|---|
| Де | одна область видимості | нащадок і предок | нащадок і предок |
| Параметри | різні | будь-які | ==однакові== |
| `virtual` у предка | байдуже | байдуже | обов'язково |
| Обирає | компілятор | статичний тип | динамічний тип |

## override і final
@ 15: Контроль заміщення віртуальних функцій

```cpp
struct Base {
    virtual ~Base() = default;
    virtual void draw() const;
    virtual void move(int dx);
};
struct Good : Base {
    void draw() const override;
    void move(int dx) final;
};
struct Typo : Base {
    void draw() override; // ✗ немає const — інша функція
    void move(long dx) override; // ✗ інший параметр
};
struct Last : Good {
    void move(int dx) override; // ✗ move позначено final
};
```

:::key Завжди пишіть override
Без нього помилка в `const` чи типі параметра створить ==нову== функцію, а виклик через предка піде в стару. Жодної діагностики не буде.
:::

## Абстрактні класи
@ 15: Абстрактні класи; 15: Реалізація чисто віртуальних функцій

`virtual double area() const = 0;` — чисто віртуальна функція. Клас з хоч однією такою ==створити не можна==, але вказівники й посилання на нього — можна. Нащадок лишається абстрактним, доки не перевизначить **усі** такі функції.

```cpp run
struct Figure {
    virtual ~Figure() = default;
    virtual double area() const = 0;
    void report() const {
        std::cout << area() << ' ';
    }
};
struct Square : Figure {
    explicit Square(double s) : side(s) {
    }
    double area() const override {
        return side * side;
    }
    double side;
};
struct Blob : Figure {
};
int main() {
    std::vector<std::unique_ptr<Figure>> all;
    all.push_back(std::make_unique<Square>(3));
    for (const auto& f : all) {
        f->report();
    }
    Figure f; // ✗ абстрактний клас
    Blob b; // ✗ area() не реалізовано
}
```
```out
9 
```

`report()` — невіртуальний метод предка, але викликає версію нащадка: усередині методу `area()` означає `this->area()`.

:::nuance Чиста функція з тілом
`= 0` не забороняє мати реалізацію. Її пишуть поза класом і викликають явно: `Figure::area()`. Клас від цього не перестає бути абстрактним. Для чисто віртуального деструктора тіло ==обов'язкове==.
:::

:::exam Як це питають
Код з `Base`/`Derived`, п'ять викликів: через об'єкт, посилання, вказівник, копію та кваліфіковане ім'я. Для кожного запитайте себе: це ==копія чи посилання==? функція віртуальна? сигнатури збігаються? Найдорожча помилка — не помітити, що параметр передано за значенням.
:::

:::sum
- Вгору — неявно, вниз — `dynamic_cast` (`nullptr` або `std::bad_cast`) чи неперевірений `static_cast`.
- Копія в `Base` відсікає нащадка разом із його віртуальною поведінкою.
- Ім'я в нащадку приховує всі однойменні функції предка; повертає їх `using`.
- `override` перевіряє сигнатуру, `final` забороняє перевизначати далі.
- Абстрактний клас: об'єкта немає, вказівник і посилання — є.
- Предок → поля → тіло; знищення навпаки.
:::
