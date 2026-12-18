# Object-oriented programming

## Overview and key terms

**Object-oriented programming (OOP)** is a way of organising programs around **objects**: small units that bundle **data** (what the object knows) with the **operations** on that data (what the object can do). A program is a set of objects that cooperate by **sending messages** to each other, that is, by calling each other's methods.

The exam text asks for: the fundamentals of OOP, **class**, **object**, **encapsulation**, **data members**, **methods**, the **hierarchy tree**, **(multiple) inheritance** and **polymorphism**. Each of these has its own section below, with code you can trace line by line.

### Which languages this lesson uses

- **Java** is the main language. Every Java snippet is labelled `java`, and the outputs shown were produced by actually running the code (Java 23).
- **C++** appears where Java cannot show something: multiple inheritance of classes, the diamond problem with `virtual` inheritance, and the difference between virtual and non-virtual methods.
- **Python** appears briefly to compare how it resolves multiple inheritance (the MRO).

### Key terms

| Term | Meaning |
|---|---|
| Class | A blueprint (type) that describes the data and the behaviour of a kind of object. |
| Object (instance) | A concrete thing built from a class at run time, with its own state. |
| State | The current values of an object's data members (fields). |
| Behaviour | What an object can do: its methods. |
| Identity | What makes an object distinct from every other object, even one with equal state (in practice: its memory address / reference). |
| Data member (field, attribute) | A variable declared in a class. **Instance** fields exist once per object; **static (class)** fields exist once per class. |
| Method (member function) | A function declared in a class. Instance methods work on one object (`this`); static methods belong to the class. |
| Constructor | A special method that initialises a new object. It has the class's name and no return type. |
| Destructor / finaliser | Code that runs when an object is destroyed (C++ destructor `~Name()`); Java uses garbage collection instead. |
| Encapsulation | Bundling data with the methods that use it **and** hiding the internal details behind a public interface. |
| Information hiding | The principle that clients should depend only on *what* a class does, not *how* it does it. |
| Inheritance | Defining a new class (subclass) from an existing one (superclass), reusing and extending it: an **is-a** relation. |
| Hierarchy tree | The tree (or graph) formed by classes and their superclass/subclass links. |
| Multiple inheritance | A class with more than one direct superclass. Allowed in C++ and Python, not for classes in Java. |
| Polymorphism | "Many forms": one interface (a method call, a variable type) works with values of many types. |
| Overloading | Several methods with the same name but different parameter lists; chosen at **compile time**. |
| Overriding | A subclass redefines an inherited method with the same signature; chosen at **run time** (dynamic binding). |
| Abstract class | A class that cannot be instantiated and may contain abstract (body-less) methods. |
| Interface | A pure contract: a list of methods that implementing classes promise to provide. |

### The big picture

The four classic **pillars of OOP** are:

1. **Abstraction**: model only the properties that matter for the problem, and show a simple interface.
2. **Encapsulation**: keep data and code together and hide the internals.
3. **Inheritance**: build new classes from existing ones and form class hierarchies.
4. **Polymorphism**: let one piece of code work with objects of many different classes.

> [!NOTE]
> Different textbooks list "three pillars" (encapsulation, inheritance, polymorphism) or "four pillars" (adding abstraction). Both are accepted; if the exam asks for the "basic principles of OOP", naming all four and explaining each with an example is the safest answer.

## From procedural to object-oriented programming

**Definition.** In **procedural programming** (C, Pascal, early BASIC) a program is a sequence of **procedures** (functions) that operate on **data structures** that are passed around. Data and functions are separate. In **object-oriented programming** (Java, C++, C#, Python, Smalltalk) the data and the functions that work on it are packed together into **objects**, and the program is a collection of interacting objects.

**Intuition.** Procedural code asks "*what steps* must happen?" OOP asks "*which things* exist, what does each one know, and what can each one do?" In a library system, a procedural design has functions like `borrowBook(library, member, book)`. An OO design has `Member`, `Book` and `Loan` objects, and you call `member.borrow(book)`.

### Comparison

| Aspect | Procedural | Object-oriented |
|---|---|---|
| Basic unit | Procedure / function | Object (class) |
| Data and code | Separate; data passed to functions | Bundled together in objects |
| Data access | Often global or shared structures | Hidden behind methods (encapsulation) |
| Reuse | Function libraries, copy and paste | Inheritance, composition, polymorphism |
| Extending | Change existing functions (add `if`/`switch` cases) | Add a new subclass; existing code unchanged |
| Design approach | Top-down (split the task into steps) | Bottom-up / domain modelling (find the objects) |
| Typical languages | C, Pascal, Fortran | Java, C++, C#, Python, Smalltalk |

### The same task in both styles

The task: store rectangles and circles and print their total area.

```c
/* C: procedural */
enum Kind { RECT, CIRCLE };
struct Shape { enum Kind kind; double w, h, r; };

double area(struct Shape s) {
    switch (s.kind) {
        case RECT:   return s.w * s.h;
        case CIRCLE: return 3.14159 * s.r * s.r;
    }
    return 0;
}
```

```java
// Java: object-oriented
abstract class Shape { abstract double area(); }

class Rect extends Shape {
    private final double w, h;
    Rect(double w, double h) { this.w = w; this.h = h; }
    double area() { return w * h; }
}

class Circle extends Shape {
    private final double r;
    Circle(double r) { this.r = r; }
    double area() { return Math.PI * r * r; }
}
```

> [!EXAMPLE] Adding a new shape: what changes?
> Suppose we must add triangles.
>
> - **Procedural:** add `TRIANGLE` to the enum, add fields to the struct, and add a new `case` to **every** `switch` over `kind` (area, perimeter, draw, ...). Each change touches old, tested code.
> - **Object-oriented:** write one new class `Triangle extends Shape` with its own `area()`. No existing class changes; any code that loops over `Shape` objects automatically works with triangles, thanks to polymorphism.
>
> This is the **open/closed principle**: code should be *open for extension* but *closed for modification*.

### Benefits and costs of OOP

- **Benefits:** a natural mapping from real-world concepts to code; modularity (each class can be developed and tested on its own); reuse through inheritance and composition; easier maintenance because internals can change without affecting clients; extensibility through polymorphism.
- **Costs:** more design effort up front; deep hierarchies can become rigid and hard to understand; some run-time overhead (dynamic dispatch, many small objects); OOP is not always the best fit (for example, pure number crunching or simple scripts).

> [!WATCH-OUT] Common misconceptions
> - **"Using classes makes a program object-oriented."** A Java program with one class full of `static` methods and global data is still procedural in spirit. OOP is about objects that own their data and behaviour.
> - **OOP is not the opposite of structured programming.** Inside methods you still write sequences, selections and loops; OOP adds a way to organise those methods.
> - **Abstraction and encapsulation are not the same.** Abstraction decides *what* to show (the essential features); encapsulation decides *how to hide* the rest (access control). They work together.

## Classes and objects

**Definition.** A **class** is a user-defined type: a blueprint that declares **data members** (fields) and **methods**. An **object** is an **instance** of a class: a concrete entity created at run time that occupies memory and has its own values for the fields. One class can have any number of objects.

**Intuition.** A class is like the architectural plan of a house; objects are the houses built from it. All houses share the same layout, but each one has its own colour, owner and address.

### State, behaviour and identity

Every object has three characteristics (Booch):

- **State**: the values of its fields at a given moment (`balance = 120.0`).
- **Behaviour**: the methods it responds to (`deposit`, `withdraw`).
- **Identity**: what distinguishes it from all other objects, even one with exactly the same state. Two accounts can both hold 100 euros and still be two different accounts.

### Creating objects and the `this` reference

```java
public class Point {
    int x, y;                       // fields (state)

    Point(int x, int y) {           // constructor
        this.x = x;                 // this.x = the field, x = the parameter
        this.y = y;
    }

    double distanceTo(Point other) { // method (behaviour)
        int dx = this.x - other.x, dy = this.y - other.y;
        return Math.sqrt(dx * dx + dy * dy);
    }
}

Point p = new Point(3, 4);          // 1. allocate, 2. run constructor, 3. return reference
Point q = new Point(0, 0);
System.out.println(p.distanceTo(q)); // 5.0
```

`new Point(3, 4)` does three things: it **allocates memory** for a new object on the heap, **runs the constructor** to initialise the fields, and **returns a reference** to the object, which is stored in the variable `p`.

Inside an instance method, **`this`** refers to the object the method was called on. In `p.distanceTo(q)`, `this` is `p` and `other` is `q`. `this` is used to:

- tell a field apart from a parameter with the same name (`this.x = x`);
- pass the current object to another method (`list.add(this)`);
- call another constructor of the same class (`this(...)`, see the next section);
- return the current object for method chaining (`return this;`).

### References versus values

In Java, variables of primitive types (`int`, `double`, `boolean`, ...) hold **values**. Variables of class types hold **references** (think: the address of the object), not the object itself. Assigning a reference copies the **reference**, so two variables can point to the **same** object. This is called **aliasing**.

```java
// java
Point a = new Point(1, 2);
Point b = a;            // b refers to the SAME object as a
Point c = new Point(1, 2);
b.x = 10;
System.out.println(a);           // (10, 2)
System.out.println(a == b);      // true
System.out.println(a == c);      // false
c.x = 10;
System.out.println(a == c);      // false
System.out.println(a.equals(c)); // true
```

(For this run, `Point` overrides `toString()` to print `(x, y)` and `equals()` to compare `x` and `y`.)

> [!EXAMPLE] Tracing aliasing, `==` and `equals`
> | Step | Objects in memory | Note |
> |---|---|---|
> | `a = new Point(1, 2)` | P1 = (1, 2) | `a` → P1 |
> | `b = a` | P1 = (1, 2) | `b` → P1 as well (no new object) |
> | `c = new Point(1, 2)` | P1 = (1, 2), P2 = (1, 2) | `c` → P2 |
> | `b.x = 10` | P1 = (10, 2), P2 = (1, 2) | changes P1, so `a` sees it too |
>
> - `a == b` is `true`: both hold the same reference (identity).
> - `a == c` is `false`: different objects, even after `c.x = 10` makes their states equal.
> - `a.equals(c)` is `true`: `equals` was overridden to compare **state**.
>
> Output: `(10, 2)`, `true`, `false`, `false`, `true`.

### Java passes everything by value

Java always passes arguments **by value**. For an object, the value passed is the **reference**. So a method can change the object the reference points to, but it cannot make the caller's variable point to a different object.

```java
// java
static void change(int n, Box b) {
    n = n + 1;            // changes the local copy only
    b.value = b.value + 1; // changes the shared object
    b = new Box(100);     // local b now points elsewhere
    b.value = 200;        // changes the NEW object only
}

int n = 5;
Box box = new Box(5);
change(n, box);
System.out.println(n + " " + box.value);   // 5 6
```

> [!EXAMPLE] Why the output is `5 6`
> 1. `n` is a primitive; the method gets a copy, so the caller's `n` stays **5**.
> 2. `b` is a copy of the reference to the caller's box, so `b.value + 1` changes the caller's box: **6**.
> 3. `b = new Box(100)` only re-points the local copy; the caller's `box` still refers to the old object, which keeps value **6**.

> [!WATCH-OUT] Classes and objects pitfalls
> - **`==` on objects compares references (identity), not content.** Use `equals()` for content, and override `equals()` (together with `hashCode()`) in your own classes, otherwise `equals` falls back to `==` (inherited from `Object`).
> - **Strings:** `"java" == "java"` may be `true` because of the string pool, but `"java" == new String("java")` is `false`. Always compare strings with `equals`.
> - **Declaring a variable does not create an object.** `Point p;` creates only a reference (with value `null` for a field). Calling `p.distanceTo(q)` on `null` throws a `NullPointerException`.
> - **"Java passes objects by reference" is wrong.** It passes references by value, which is why reassigning a parameter has no effect outside the method.

## Data members and methods

**Definition.** **Data members** (fields) store an object's state. **Methods** define its behaviour. Both come in two kinds:

- **Instance members** belong to each object. Every object has its own copy of an instance field, and an instance method runs on a particular object (`this`).
- **Static (class) members**, marked `static`, belong to the **class itself**. There is **one** copy of a static field shared by all objects, and a static method has **no** `this`, so it cannot use instance fields directly.

**Intuition.** In a `Student` class, each student's `name` is an instance field. The number of students created so far is a property of the class as a whole, so it is a static field.

### A static counter

```java
// java
class Student {
    private static int count = 0;   // one copy for the whole class
    private final int id;           // one copy per object
    private String name;

    Student(String name) {          // constructor with a parameter
        this.name = name;
        count++;
        this.id = count;
    }
    Student() { this("Unknown"); }  // overloaded constructor, chains to the one above

    static int getCount() { return count; }      // static method
    public String toString() { return id + ":" + name; }
}

Student a = new Student("Anna");
Student b = new Student();
Student c = a;                      // no new object!
Student d = new Student("Dora");
System.out.println(a + " " + b + " " + c + " " + d);
System.out.println(Student.getCount());
```

Output:

```text
1:Anna 2:Unknown 1:Anna 3:Dora
3
```

> [!EXAMPLE] Trace of the static counter
> | Statement | `count` (static) | New object |
> |---|---|---|
> | `new Student("Anna")` | 1 | id 1, "Anna" |
> | `new Student()` → `this("Unknown")` | 2 | id 2, "Unknown" |
> | `c = a` | 2 | none (copies a reference) |
> | `new Student("Dora")` | 3 | id 3, "Dora" |
>
> `c` prints `1:Anna` because it is the same object as `a`. `Student.getCount()` is **3**: three `new` expressions ran three constructors. The default constructor ran the counting code only once because it delegates to the other constructor.

### Kinds of methods

| Kind | Purpose | Java example |
|---|---|---|
| Constructor | Initialise a new object; same name as the class, no return type | `Student(String name) { ... }` |
| Default (no-arg) constructor | Constructor without parameters | `Student() { ... }` |
| Accessor (getter) | Read a (private) field | `String getName() { return name; }` |
| Mutator (setter) | Change a field, usually with validation | `void setName(String n) { ... }` |
| Instance method | Behaviour of one object | `boolean withdraw(double amount)` |
| Static method | Behaviour that needs no object | `Math.sqrt(2)`, `Student.getCount()` |
| Destructor (C++) | Release resources when the object dies | `~Logger() { ... }` |

### Constructors: default, overloaded and chained

- If a class declares **no constructor at all**, the Java compiler adds a **default constructor** with no parameters that just calls `super()`. As soon as you write any constructor, this automatic one is **not** generated.
- A class can have several **overloaded constructors** with different parameter lists.
- One constructor can call another of the same class with **`this(...)`**, which must be the **first statement**. This avoids duplicated initialisation code.
- A constructor has **no return type**, not even `void`. `void Student() {}` is an ordinary method that happens to have the class's name.

### Destructors, finalisation and garbage collection

In **C++**, objects created on the stack are destroyed automatically when they go out of scope, and objects created with `new` must be destroyed with `delete`. Either way, the **destructor** `~ClassName()` runs. Objects are destroyed in **reverse order of construction**. Tying a resource (file, lock, connection) to an object's lifetime is called **RAII** (Resource Acquisition Is Initialisation).

```cpp
// C++
class Logger {
    string name;
public:
    Logger(string n) : name(n) { cout << "open " << name << "\n"; }
    ~Logger() { cout << "close " << name << "\n"; }
};

int main() {
    Logger a("A");
    {
        Logger b("B");
        Logger c("C");
    }                       // b and c die here, in reverse order
    cout << "end of main\n";
}                           // a dies here
```

Output: `open A`, `open B`, `open C`, `close C`, `close B`, `end of main`, `close A`.

**Java has no destructors.** The **garbage collector (GC)** automatically frees an object some time after it becomes **unreachable** (no live reference points to it). You cannot predict *when* this happens. The old `finalize()` method is deprecated (since Java 9) and should not be used; resources are released explicitly, usually with **try-with-resources** on objects that implement `AutoCloseable`:

```java
// java
try (BufferedReader in = new BufferedReader(new FileReader("data.txt"))) {
    System.out.println(in.readLine());
}   // in.close() is called here automatically, even if an exception occurs
```

> [!EXAMPLE] Getter and setter with validation
> ```java
> // java
> class Temperature {
>     private double celsius;                       // hidden field
>
>     public double getCelsius() { return celsius; }
>     public double getFahrenheit() { return celsius * 9 / 5 + 32; } // derived value
>
>     public void setCelsius(double c) {
>         if (c < -273.15) throw new IllegalArgumentException("below absolute zero");
>         celsius = c;
>     }
> }
> ```
> `t.setCelsius(25)` then `t.getFahrenheit()` returns `77.0`. `t.setCelsius(-300)` throws an exception, so the object can never hold an impossible temperature. The class could later store Kelvin internally without changing any caller: that is the point of hiding the field.

> [!WATCH-OUT] Data member and method pitfalls
> - **A static method cannot use instance fields or `this`.** Inside `static int getCount()`, writing `name` is a compile error: which student's name would it be?
> - **Static fields are shared.** Changing `count` through one object (or through the class) is seen by all objects. Accessing a static field through an object reference (`a.count`) compiles but is misleading; write `Student.count`.
> - **Writing one constructor removes the free default constructor.** After adding `Student(String name)`, `new Student()` no longer compiles unless you also write a no-arg constructor.
> - **Garbage collection is not deterministic.** Never rely on GC (or `finalize`) to close files or release locks in Java.
> - **Not every field needs a setter.** Generating getters and setters for every field "just because" breaks encapsulation almost as much as public fields. Offer only the operations clients really need.

## Encapsulation and information hiding

**Definition.** **Encapsulation** means two things: (1) **bundling** the data and the methods that operate on it in one unit (the class), and (2) **restricting direct access** to the internal state, so that it can only be changed through the class's methods. **Information hiding** (Parnas, 1972) is the design principle behind it: a module hides its design decisions (data representation, algorithms) behind a stable **interface**.

**Intuition.** You drive a car through the steering wheel, pedals and gear stick (the public interface). You do not adjust the fuel injection by hand. The manufacturer can change the engine completely and you can still drive the car the same way.

### Why hide data? Class invariants

An **invariant** is a condition that must be true for every object of the class at all times between method calls (for example, "balance is never negative"). If the field is public, any code anywhere can break the invariant (`acc.balance = -1000;`). If the field is private, only the class's own methods can change it, and they can check the rule. Benefits:

- **Validity:** the object can never get into an invalid state.
- **Flexibility:** the internal representation can change without changing the clients.
- **Maintainability:** a bug in the state can only come from the class's own code.
- **Reduced coupling:** clients depend only on the public interface.

### Access modifiers in Java

| Modifier | Same class | Same package | Subclass (other package) | Everyone |
|---|---|---|---|---|
| `private` | yes | no | no | no |
| *(none)*: package-private | yes | yes | no | no |
| `protected` | yes | yes | yes | no |
| `public` | yes | yes | yes | yes |

Rule of thumb: **fields `private`**, methods that form the interface `public`, helper methods `private`, and `protected` only for members that subclasses really need.

### Access specifiers in C++

C++ has `public`, `protected` and `private` (there is no "package" level). Members of a `class` are **private by default**, members of a `struct` are **public by default**. C++ also has **`friend`** functions and classes, which may access private members, and **inheritance modes** (`class D : public B`, `protected B`, `private B`) that limit how inherited members are visible through the derived class.

```cpp
// C++
class Account {
    double balance = 0;          // private (default for class)
public:
    void deposit(double a) { if (a > 0) balance += a; }
    double getBalance() const { return balance; }
};
```

### Worked example: a BankAccount

```java
// java
public class BankAccount {
    private final String owner;
    private double balance;   // invariant: balance >= 0

    public BankAccount(String owner, double initialDeposit) {
        if (initialDeposit < 0) throw new IllegalArgumentException("negative deposit");
        this.owner = owner;
        this.balance = initialDeposit;
    }
    public double getBalance() { return balance; }   // read-only access
    public String getOwner() { return owner; }

    public void deposit(double amount) {
        if (amount <= 0) throw new IllegalArgumentException("amount must be positive");
        balance += amount;
    }
    public boolean withdraw(double amount) {
        if (amount <= 0 || amount > balance) return false;  // keeps balance >= 0
        balance -= amount;
        return true;
    }
}
```

```java
// java
BankAccount acc = new BankAccount("Anna", 100);
acc.deposit(50);
System.out.println(acc.withdraw(30));
System.out.println(acc.withdraw(500));
System.out.println(acc.getBalance());
try { acc.deposit(-10); } catch (IllegalArgumentException e) { System.out.println("Error: " + e.getMessage()); }
System.out.println(acc.getBalance());
```

> [!EXAMPLE] Trace of the BankAccount
> | Call | Balance after | Printed |
> |---|---|---|
> | constructor (100) | 100.0 | |
> | `deposit(50)` | 150.0 | |
> | `withdraw(30)` | 120.0 | `true` |
> | `withdraw(500)` | 120.0 (refused: more than the balance) | `false` |
> | `getBalance()` | 120.0 | `120.0` |
> | `deposit(-10)` | 120.0 (exception thrown) | `Error: amount must be positive` |
> | `getBalance()` | 120.0 | `120.0` |
>
> Notice the design decisions: `owner` is `final` and has no setter (an account never changes owner); there is no `setBalance`, because the balance should only change through deposits and withdrawals, which enforce the invariant. And `acc.balance = -5;` outside the class does not compile, because `balance` is private.

> [!EXAM-TIP]
> When asked to "explain encapsulation with an example", write a small class with a **private field**, a **constructor** that validates, a **getter**, and a **method that changes the state only if a rule holds**. Then state the invariant in words and say what would go wrong if the field were public. That covers bundling, hiding and the reason for both.

> [!WATCH-OUT] Encapsulation pitfalls
> - **Private + trivial getter and setter is not real encapsulation.** `setBalance(double b) { balance = b; }` lets anyone set any value; it only hides the field's name, not the rule.
> - **Leaking a mutable internal object.** A getter that returns a private `List` lets callers modify the list directly. Return a copy or an unmodifiable view (`List.copyOf(items)`).
> - **`protected` is wider than it looks in Java.** It also gives access to every class in the same **package**, not only to subclasses.
> - **Package-private is the Java default**, not `private`. Forgetting a modifier makes a member visible to the whole package. (In C++ `class`, the default is `private`.)
> - **Private is per class, not per object.** A `BankAccount` method can read `other.balance` of another `BankAccount` object.

## Inheritance

**Definition.** **Inheritance** lets a new class (the **subclass**, derived class, child) be defined as an extension of an existing class (the **superclass**, base class, parent). The subclass **inherits** the superclass's fields and methods, can **add** new members and can **override** (redefine) inherited methods. In Java you write `class Dog extends Animal`.

**Intuition.** Inheritance models an **is-a** relationship: a dog *is an* animal, a savings account *is a* bank account. Everything true of every animal is true of a dog; a dog may also do more.

### Is-a versus has-a (inheritance versus composition)

- **Is-a → inheritance.** `Car extends Vehicle`: a car is a vehicle.
- **Has-a → composition.** A car *has an* engine, so `Car` has a field `private Engine engine;`. A car is not an engine, so `Car extends Engine` would be wrong.

```java
// java
class Engine {
    void start() { System.out.println("Engine started"); }
}
class Vehicle {
    void move() { System.out.println("Moving"); }
}
class Car extends Vehicle {          // is-a
    private final Engine engine = new Engine();   // has-a (composition)
    void drive() { engine.start(); move(); }
}
```

"**Favour composition over inheritance**" (Gang of Four) is a famous design rule: inheritance couples the subclass tightly to the superclass's implementation, while composition only uses the public interface of the part.

### `extends`, `super` and constructor chaining

- `super.method(...)` calls the superclass version of an overridden method.
- `super(...)` calls a superclass constructor. It must be the **first statement** of the constructor.
- If a constructor does not start with `super(...)` or `this(...)`, the compiler inserts **`super()`** automatically. If the superclass has no no-arg constructor, this is a compile error.
- Therefore constructors run **from the top of the hierarchy down**: the superclass part of an object is initialised before the subclass part.

```java
// java
class Animal {
    protected String name;
    Animal(String name) { this.name = name; System.out.println("Animal(" + name + ")"); }
    void speak() { System.out.println(name + " makes a sound"); }
}
class Dog extends Animal {
    Dog(String name) { super(name); System.out.println("Dog(" + name + ")"); }
    @Override void speak() { System.out.println(name + " barks"); }
    void fetch() { System.out.println(name + " fetches"); }
}
class Puppy extends Dog {
    Puppy(String name) { super(name); System.out.println("Puppy(" + name + ")"); }
    @Override void speak() { super.speak(); System.out.println(name + " yips"); }
}

Animal a = new Puppy("Rex");
a.speak();
```

Output:

```text
Animal(Rex)
Dog(Rex)
Puppy(Rex)
Rex barks
Rex yips
```

> [!EXAMPLE] Why this order?
> 1. `new Puppy("Rex")` calls the `Puppy` constructor, whose first statement is `super(name)` → `Dog` constructor → its first statement `super(name)` → `Animal` constructor. `Animal` (whose own implicit `super()` calls `Object()`) prints first, then control returns down the chain: `Dog`, then `Puppy`.
> 2. `a.speak()`: the variable's type is `Animal`, but the object is a `Puppy`, so `Puppy.speak()` runs (dynamic binding). It first calls `super.speak()`, which is `Dog.speak()` → `Rex barks`, then prints `Rex yips`.
> 3. `a.fetch()` would **not compile**: the compiler only allows methods declared in the variable's static type `Animal`.

### Initialisation order in detail

When an object is created, for each class from the top of the chain down: first the superclass constructor finishes, then the class's **field initialisers** run, then the rest of its constructor body.

```java
// java
class A { A() { System.out.println("A()"); } }
class B extends A {
    int x = init();
    int init() { System.out.println("B field"); return 1; }
    B() { System.out.println("B()"); }
    B(int v) { this(); System.out.println("B(int)"); }
}
class C extends B { C() { super(5); System.out.println("C()"); } }

new C();
```

Output: `A()`, `B field`, `B()`, `B(int)`, `C()`. `C()` calls `B(int)`, which calls `this()`, i.e. `B()`. `B()` implicitly calls `super()` → `A()` prints. Then B's field initialiser runs (`B field`), then the body of `B()`, then the rest of `B(int)`, then the rest of `C()`. In total **four** constructors ran (`A()`, `B()`, `B(int)`, `C()`, not counting `Object()`), and B's field initialiser ran **once**: it belongs to the object, not to each constructor, and `this()` delegation does not repeat it.

### Rules for overriding (Java)

A subclass method **overrides** a superclass method when it has the **same name and the same parameter list**. Then:

- the return type must be the same or a **subtype** (covariant return type, e.g. `B make()` overriding `A make()`);
- the access must be **the same or wider** (a `public` method cannot be overridden by a package-private one: compile error);
- it may not throw **new or broader checked exceptions**;
- **`final`** methods cannot be overridden (compile error), and a **`final` class** cannot be extended at all (`String` is final);
- **`static`** methods are not overridden but **hidden**: which one runs depends on the static type;
- **`private`** methods are not inherited and so cannot be overridden;
- use the **`@Override`** annotation: the compiler then reports an error if the method does not actually override anything (for example, because of a typo or a different parameter type).

### `Object`: the root of the Java hierarchy

Every Java class that does not say `extends` implicitly extends **`java.lang.Object`**. So every object has `toString()`, `equals(Object)`, `hashCode()`, `getClass()` and others, and every class hierarchy in Java is one big tree with `Object` at the root. (C++ has no common root class.)

> [!WATCH-OUT] Inheritance pitfalls
> - **Using inheritance for has-a.** `class Stack extends ArrayList` means a stack *is a* list, so clients can call `add(0, x)` and break the stack discipline. Java's own `java.util.Stack extends Vector` is a famous example of this mistake. Use a private list field instead.
> - **Private members are not accessible in the subclass.** A `Dog` object *contains* the private fields of `Animal`, but `Dog`'s code cannot name them; it must use `protected` members or public methods.
> - **Constructors are not inherited.** `Dog` must declare its own constructors, even if they just call `super(...)`.
> - **Calling an overridable method from a constructor is dangerous.** The superclass constructor runs before the subclass fields are initialised, so the overriding method sees default values (`0`, `null`).
> - **Overloading by accident.** `public boolean equals(Point p)` does **not** override `equals(Object o)`; it is a new overload, and collections will ignore it. `@Override` catches this.

## Hierarchy trees, abstract classes and interfaces

**Definition.** The **class hierarchy** (inheritance hierarchy, hierarchy tree) is the structure formed by classes and their generalisation links. With **single inheritance** each class has exactly one parent, so the hierarchy is a **tree** (in Java its root is `Object`). With **multiple inheritance** a class can have several parents, so the hierarchy becomes a **directed acyclic graph** (DAG). Moving **up** the tree is **generalisation** (more general, fewer details); moving **down** is **specialisation**.

**Intuition.** It is like a biological taxonomy: animal → mammal → dog. Common features are defined once, as high up as possible, and inherited by everything below.

### A hierarchy tree

```mermaid
classDiagram
    class Object
    class Animal {
        <<abstract>>
        #String name
        +speak()* String
        +getName() String
    }
    class Mammal {
        <<abstract>>
        +feed() String
    }
    class Bird {
        +layEggs() int
    }
    class Dog {
        +speak() String
        +fetch()
    }
    class Cat {
        +speak() String
    }
    class Eagle {
        +speak() String
    }
    Object <|-- Animal
    Animal <|-- Mammal
    Animal <|-- Bird
    Mammal <|-- Dog
    Mammal <|-- Cat
    Bird <|-- Eagle
```

Reading the tree:

- The arrows with a hollow triangle point **from the subclass to the superclass** (UML generalisation).
- `Dog` is a `Mammal`, an `Animal` and an `Object`; it has every member declared on that path.
- `Animal` and `Mammal` are abstract (marked `<<abstract>>`); `speak()` is abstract in `Animal` (shown in italics by Mermaid).
- Terms: the **depth** of `Dog` is 3 (Object → Animal → Mammal → Dog); `Dog` and `Cat` are **siblings**; `Dog`, `Cat` and `Eagle` are **leaf** classes.

### Abstract classes

An **abstract class** is declared with `abstract`. It **cannot be instantiated** (`new Animal()` is a compile error), but it can have constructors, fields, concrete methods and **abstract methods** (declared without a body). A class with at least one abstract method **must** be abstract. A concrete subclass must implement all inherited abstract methods, otherwise it must be abstract too.

```java
// java
abstract class Animal {
    protected final String name;
    Animal(String name) { this.name = name; }     // abstract classes can have constructors
    abstract String speak();                       // no body: subclasses decide
    String introduce() { return name + " says " + speak(); }  // concrete, uses the abstract one
}
class Dog extends Animal {
    Dog(String n) { super(n); }
    String speak() { return "Woof"; }
}
System.out.println(new Dog("Rex").introduce());   // Rex says Woof
```

`introduce()` is a **template method**: the general algorithm is fixed in the superclass, and a step (`speak()`) is filled in by each subclass.

### Interfaces

An **interface** is a pure **contract**: a named set of method signatures. A class **implements** an interface by providing all its methods. In Java:

- interface methods are implicitly `public abstract` (unless `default`, `static` or `private`);
- since Java 8, interfaces can contain **`default`** methods (with a body) and **`static`** methods;
- fields in an interface are implicitly `public static final` (constants); an interface has **no instance state** and **no constructors**;
- a class can **implement many interfaces** but **extend only one class**.

```java
// java
interface Payable { double amountDue(); }
interface Printable { default String print() { return "[" + this + "]"; } }

class Invoice implements Payable, Printable {
    private final double total;
    Invoice(double total) { this.total = total; }
    public double amountDue() { return total; }
    public String toString() { return "Invoice " + total; }
}

Payable p = new Invoice(250);
System.out.println(p.amountDue());              // 250.0
System.out.println(new Invoice(99).print());    // [Invoice 99.0]
```

### Abstract class or interface?

| | Abstract class | Interface |
|---|---|---|
| Instantiable? | No | No |
| Instance fields (state) | Yes | No (only constants) |
| Constructors | Yes | No |
| Method bodies | Yes (concrete and abstract) | Only `default`, `static`, `private` methods |
| A class can have... | one superclass | many interfaces |
| Models | "is-a" with shared code and state | "can do" capability (`Comparable`, `Runnable`) |

> [!EXAMPLE] Designing a small hierarchy
> A payroll system has salaried employees (fixed monthly pay), hourly employees (hours × rate) and contractors (an invoice amount, not employees at all). Everything must be payable.
>
> - `interface Payable { double pay(); }`: the capability shared by all three.
> - `abstract class Employee implements Payable`: shared state (`name`, `taxId`) and code (`toString`), but `pay()` stays abstract.
> - `class SalariedEmployee extends Employee` and `class HourlyEmployee extends Employee` each implement `pay()`.
> - `class Contractor implements Payable`: payable but **not** an employee, so it does not extend `Employee`.
>
> Monthly payroll is one loop: `for (Payable x : payees) total += x.pay();`. With a salaried employee at 3000, an hourly employee working 120 hours at 15, and a contractor invoice of 800, the total is 3000 + 1800 + 800 = **5600**.

> [!WATCH-OUT] Hierarchy pitfalls
> - **UML arrows point to the parent.** In a generalisation arrow, the hollow triangle touches the **superclass**. Drawing it the other way round reverses the meaning.
> - **Abstract classes can have constructors**, even though you cannot call `new` on them; the constructor is called through `super(...)` by subclasses.
> - **An interface is not a class.** You cannot write `new Payable()` (except as an anonymous class that implements it), and an interface cannot hold per-object state.
> - **Deep hierarchies are fragile.** A change high up the tree affects every class below it (the *fragile base class* problem). Shallow hierarchies plus interfaces are usually easier to maintain.

## Multiple inheritance

**Definition.** **Multiple inheritance** means a class has **more than one direct superclass** and inherits members from all of them. C++ and Python support it for classes. Java allows a class to extend **only one class** but to implement **any number of interfaces** (multiple inheritance of *type*, and since Java 8 limited multiple inheritance of *behaviour* through default methods, but never of *state*).

**Intuition.** A teaching assistant is both a student and an employee; a copier is both a scanner and a printer. Multiple inheritance models such combinations directly, but it raises a question: what happens when two parents provide the same thing?

### The diamond problem

```mermaid
classDiagram
    class Device {
        +int id
    }
    class Scanner
    class Printer
    class Copier
    Device <|-- Scanner
    Device <|-- Printer
    Scanner <|-- Copier
    Printer <|-- Copier
```

`Copier` inherits from `Scanner` and `Printer`, and both inherit from `Device`. The inheritance graph has the shape of a **diamond**. Two questions arise:

1. **How many `Device` parts does a `Copier` contain?** One per path (two), or one shared?
2. **Which version of a method is used** if `Scanner` and `Printer` both override a `Device` method differently?

### C++ without virtual inheritance: two copies

```cpp
// C++
struct Device {
    int id;
    Device(int i) : id(i) { cout << "Device(" << i << ")\n"; }
};
struct Scanner : Device {
    Scanner() : Device(1) { cout << "Scanner\n"; }
};
struct Printer : Device {
    Printer() : Device(2) { cout << "Printer\n"; }
};
struct Copier : Scanner, Printer {      // multiple inheritance
    Copier() { cout << "Copier\n"; }
};

int main() {
    Copier c;
    // cout << c.id;   // compile error: 'id' found in multiple base-class subobjects
    cout << c.Scanner::id << " " << c.Printer::id << "\n";
}
```

Output: `Device(1)`, `Scanner`, `Device(2)`, `Printer`, `Copier`, `1 2`.

The `Device` constructor runs **twice**, and a `Copier` holds **two** `id` fields. Writing `c.id` is **ambiguous** and does not compile; you must qualify it (`c.Scanner::id`). Base classes are constructed in the order they are listed (`Scanner` then `Printer`).

### C++ with virtual inheritance: one shared copy

```cpp
// C++
struct Scanner : virtual Device {
    Scanner() : Device(1) { cout << "Scanner\n"; }
};
struct Printer : virtual Device {
    Printer() : Device(2) { cout << "Printer\n"; }
};
struct Copier : Scanner, Printer {
    Copier() : Device(3) { cout << "Copier\n"; }  // most-derived class builds the shared base
};

int main() {
    Copier c;
    cout << c.id << "\n";    // OK: only one Device sub-object
}
```

Output: `Device(3)`, `Scanner`, `Printer`, `Copier`, `3`.

> [!EXAMPLE] What virtual inheritance changes
> - `virtual Device` tells the compiler that `Scanner` and `Printer` are willing to **share** one `Device` sub-object.
> - The shared virtual base is constructed **once**, **first**, and **by the most-derived class** (`Copier`). The `Device(1)` and `Device(2)` calls in the `Scanner` and `Printer` constructors are **ignored** when building a `Copier`; that is why `id` is 3.
> - `c.id` is no longer ambiguous.
> - Method conflicts still need resolving: if `Scanner` and `Printer` both override a virtual `Device::status()`, `Copier` must override it as well, otherwise the code does not compile ("more than one final overrider").

### Java: one class, many interfaces

Java avoids the state part of the diamond entirely: **interfaces have no instance fields**, so there is never more than one copy of any field. Since Java 8, two interfaces may supply **default methods with the same signature**. The rules are:

1. **Class wins:** a method from the superclass chain beats any interface default method.
2. **More specific interface wins:** if interface `B extends A` and both define the default, `B`'s version is used.
3. **Otherwise the class must override** the method itself; it can call a particular one with `InterfaceName.super.method()`.

```java
// java
interface Flyer   { default String move() { return "fly"; } }
interface Swimmer { default String move() { return "swim"; } }

class Duck implements Flyer, Swimmer {
    @Override public String move() {          // required: two defaults conflict
        return Flyer.super.move() + " and " + Swimmer.super.move();
    }
}
System.out.println(new Duck().move());         // fly and swim
```

Without the overriding method, the compiler reports: `types Flyer and Swimmer are incompatible` (the class inherits unrelated defaults for `move()`).

```java
// java: rule 1, class wins
interface Greeter { default String hello() { return "interface"; } }
class Base { public String hello() { return "class"; } }
class Child extends Base implements Greeter { }
System.out.println(new Child().hello());       // class
```

### Python: the method resolution order (MRO)

Python allows multiple inheritance and always keeps **one** shared copy of a common base (like C++ virtual inheritance). To find a method, it searches the classes in a fixed order, the **MRO**, computed with the **C3 linearisation** algorithm. The MRO keeps every class before its parents and keeps the left-to-right order of the base list.

```python
# Python
class Device:
    def info(self): return "Device"
class Scanner(Device):
    def info(self): return "Scanner -> " + super().info()
class Printer(Device):
    def info(self): return "Printer -> " + super().info()
class Copier(Scanner, Printer):
    pass

print([c.__name__ for c in Copier.__mro__])
print(Copier().info())
```

Output:

```text
['Copier', 'Scanner', 'Printer', 'Device', 'object']
Scanner -> Printer -> Device
```

Note that `super()` in `Scanner` calls **`Printer`**, not `Device`: `super()` means "the next class in the MRO of the actual object", so `Device.info()` runs only once. If no consistent order exists (for example `class C(A, B)` where `B` is a subclass of `A`), Python raises `TypeError: Cannot create a consistent method resolution order (MRO)`.

### Comparison

| Language | Multiple class inheritance? | Diamond handling |
|---|---|---|
| C++ | Yes | Two copies by default; one shared copy with `virtual` inheritance; ambiguous names must be qualified |
| Java | No (one class, many interfaces) | Interfaces have no state; default-method conflicts: class wins, then most specific interface, else must override |
| C# | No (one class, many interfaces) | Like Java |
| Python | Yes | Always one shared base; methods found by the C3 MRO |

> [!WATCH-OUT] Multiple inheritance pitfalls
> - **"Java has no multiple inheritance at all" is imprecise.** Java has no multiple inheritance of **classes** (state and implementation), but it has multiple inheritance of **types** through interfaces, and of behaviour through default methods.
> - **In C++ the duplicated base is the default.** Without `virtual`, a diamond gives two base sub-objects and ambiguous member access.
> - **With virtual inheritance, the most-derived class constructs the virtual base.** Intermediate classes' calls to the virtual base constructor are skipped.
> - **Python's `super()` is not "my parent".** It follows the MRO of the object's class, which may be a sibling class.
> - **Use multiple inheritance sparingly.** Many designs are clearer with one base class plus interfaces (or mixins), or with composition.

## Polymorphism

**Definition.** **Polymorphism** ("many forms") is the ability of one interface to work with values of different types. The classic classification (Cardelli and Wegner) is:

| Kind | Also called | How | Bound at |
|---|---|---|---|
| **Ad-hoc**: overloading | static polymorphism | Same method name, different parameter lists | **compile time** |
| **Ad-hoc**: coercion | implicit conversion | A value is converted automatically to the expected type | compile time |
| **Universal**: subtype (inclusion) | dynamic / runtime polymorphism | A subclass object is used where a superclass is expected; overridden methods chosen by the object's real class | **run time** |
| **Universal**: parametric | generics (Java), templates (C++) | Code written once for any type `T` | compile time |

When people say "polymorphism" in OOP without more detail, they usually mean **subtype polymorphism with method overriding**.

**Intuition.** You can tell any animal "speak!" and each one answers in its own way. The caller does not need to know whether it is a dog or a cat.

### Subtype polymorphism: the Shape example

```java
// java
abstract class Shape {
    abstract double area();
    String describe() { return getClass().getSimpleName() + " with area " + area(); }
}
class Circle extends Shape {
    private final double r;
    Circle(double r) { this.r = r; }
    @Override double area() { return Math.PI * r * r; }
}
class Rectangle extends Shape {
    protected final double w, h;
    Rectangle(double w, double h) { this.w = w; this.h = h; }
    @Override double area() { return w * h; }
}
class Square extends Rectangle {
    Square(double side) { super(side, side); }
}

List<Shape> shapes = List.of(new Circle(1), new Rectangle(2, 3), new Square(4));
double total = 0;
for (Shape s : shapes) {
    System.out.println(s.describe());
    total += s.area();
}
System.out.printf("Total: %.2f%n", total);
```

Output:

```text
Circle with area 3.141592653589793
Rectangle with area 6.0
Square with area 16.0
Total: 25.14
```

> [!EXAMPLE] Following the dynamic binding
> - The loop variable `s` has **static type** `Shape`, but each object has its own **dynamic type**: `Circle`, `Rectangle`, `Square`.
> - `s.area()` is resolved **at run time** from the object's class: πr² = π for the circle, 2 × 3 = 6 for the rectangle. `Square` does not override `area()`, so the inherited `Rectangle.area()` runs with w = h = 4: 16.
> - `describe()` is defined only in `Shape`, but inside it `area()` and `getClass()` also dispatch on the real object.
> - Total: 3.14159... + 6 + 16 = 25.14 (rounded to 2 decimals).
>
> The loop never mentions a concrete class. Adding `Triangle` needs no change to this code.

### Overloading: compile-time polymorphism

```java
// java
static int add(int a, int b) { return a + b; }
static double add(double a, double b) { return a + b; }
static String add(String a, String b) { return a + b; }
static int add(int a, int b, int c) { return a + b + c; }

System.out.println(add(2, 3));       // 5     (int, int)
System.out.println(add(2.5, 3));     // 5.5   (double, double): 3 is coerced to 3.0
System.out.println(add("2", "3"));   // 23    (String, String): concatenation
System.out.println(add(1, 2, 3));    // 6     three parameters
```

The compiler picks the overload from the **number and the static types of the arguments**. The **return type alone** cannot distinguish overloads: `int f()` and `double f()` in the same class is a compile error. The call `add(2.5, 3)` also shows **coercion**: the `int` 3 is converted to `double` automatically.

### Overriding versus overloading: a "what does this print?" trace

```java
// java
class Animal {
    String name = "animal";
    String sound() { return "..."; }
    static String kind() { return "Animal.kind"; }
}
class Cat extends Animal {
    String name = "cat";
    @Override String sound() { return "meow"; }
    static String kind() { return "Cat.kind"; }
}
static void greet(Animal a) { System.out.println("greet(Animal): " + a.sound()); }
static void greet(Cat c)    { System.out.println("greet(Cat): " + c.sound()); }

Animal a = new Cat();
Cat c = new Cat();
System.out.println(a.sound());
System.out.println(a.name);
System.out.println(a.kind());
greet(a);
greet(c);
```

> [!EXAMPLE] The output, line by line
> | Call | Output | Rule |
> |---|---|---|
> | `a.sound()` | `meow` | Instance method, overridden: the **dynamic type** (`Cat`) decides. |
> | `a.name` | `animal` | Fields are **not** polymorphic: the **static type** (`Animal`) decides. `Cat.name` only *hides* the field. |
> | `a.kind()` | `Animal.kind` | Static methods are **hidden**, not overridden: the static type decides. |
> | `greet(a)` | `greet(Animal): meow` | The **overload** is chosen at compile time from the static type `Animal`; inside, `sound()` still dispatches dynamically. |
> | `greet(c)` | `greet(Cat): meow` | Static type `Cat` → the more specific overload. |
>
> Short rule: **overloads by the declared type, overrides by the object's type.**

### Dynamic binding and virtual method tables

**Static (early) binding** means the method to call is fixed by the compiler. **Dynamic (late) binding** means it is looked up at run time from the object. In Java, every non-static, non-private, non-final instance method is bound dynamically. In C++, a method is bound dynamically **only if it is declared `virtual`** (and called through a pointer or reference).

Implementations usually use a **virtual method table (vtable)**: each class with virtual methods has a table of pointers to its method implementations, and each object holds a hidden pointer (**vptr**) to its class's table. A call `p->speak()` reads the vptr, finds the `speak` slot and jumps to that function. An overriding subclass simply puts its own function into the same slot.

```cpp
// C++
class Base {
public:
    void hello()         { cout << "Base::hello\n"; }   // non-virtual: static binding
    virtual void speak() { cout << "Base::speak\n"; }   // virtual: dynamic binding
    virtual ~Base()      { cout << "~Base\n"; }
};
class Derived : public Base {
public:
    void hello()          { cout << "Derived::hello\n"; }
    void speak() override { cout << "Derived::speak\n"; }
    ~Derived() override   { cout << "~Derived\n"; }
};

int main() {
    Base* p = new Derived();
    p->hello();      // Base::hello    (pointer type decides)
    p->speak();      // Derived::speak (object type decides)
    delete p;        // ~Derived then ~Base, because the destructor is virtual
    Derived d;
    Base b = d;      // object slicing: copies only the Base part
    b.speak();       // Base::speak
}
```

Output: `Base::hello`, `Derived::speak`, `~Derived`, `~Base`, `Base::speak`, and then, when `main` ends, `~Base` (for `b`), `~Derived`, `~Base` (for `d`).

- Polymorphic base classes in C++ need a **virtual destructor**. With a non-virtual destructor, `delete p` on a `Base*` pointing to a `Derived` is undefined behaviour (in practice usually only `~Base` runs, leaking whatever `Derived` owns).
- **Object slicing:** assigning a derived object to a base **object** (not pointer or reference) copies only the base part, so polymorphism is lost.

### Parametric polymorphism: generics and templates

```java
// java
class Box<T> {
    private T item;
    void put(T item) { this.item = item; }
    T get() { return item; }
}
static <T extends Comparable<T>> T max(List<T> list) {
    T best = list.get(0);
    for (T x : list) if (x.compareTo(best) > 0) best = x;
    return best;
}

Box<String> b = new Box<>();
b.put("hello");
System.out.println(b.get().length());                 // 5, no cast needed
System.out.println(max(List.of(3, 9, 4)));            // 9
System.out.println(max(List.of("pear", "apple", "plum"))); // plum
```

One `max` works for any type that is `Comparable`. In C++ the same idea is a **template** (`template <typename T> T max(T a, T b)`), which the compiler instantiates separately for each type used. Java generics are checked at compile time and **erased** at run time (type erasure).

> [!WATCH-OUT] Polymorphism pitfalls
> - **Overloading is resolved at compile time from the declared types**, even if the object's real type is more specific (`greet(a)` above calls `greet(Animal)`).
> - **Fields and static methods are not polymorphic** in Java; only instance methods are overridden.
> - **In C++, forgetting `virtual` silently gives static binding.** The code compiles and runs, but the base version is called. Use `override` so the compiler checks that you really override a virtual function.
> - **A different parameter type means overloading, not overriding.** `void speak(String s)` in a subclass does not override `void speak()`.
> - **Return type alone does not overload.** Two methods differing only in return type do not compile.

## Upcasting, downcasting and type checks

**Definition.** **Upcasting** converts a reference to a **superclass** (or interface) type: `Animal a = new Dog();`. It is always safe and implicit, because a dog is an animal. **Downcasting** converts a reference to a **subclass** type: `Dog d = (Dog) a;`. It needs an explicit cast and is checked **at run time**: if the object is not really a `Dog`, Java throws a **`ClassCastException`**. The **`instanceof`** operator tests the dynamic type before casting.

**Intuition.** Every dog can be treated as an animal (upcast). But an arbitrary animal can only be treated as a dog after you have checked that it really is one (downcast).

### Static type versus dynamic type

- The **static type** is the declared type of the variable (`Animal` in `Animal a`). The **compiler** uses it to decide which methods may be called.
- The **dynamic type** is the class of the object actually referenced (`Dog`). The **run time** uses it to pick overridden methods and to check casts.

```java
// java
class Animal { }
class Dog extends Animal { void bark() { System.out.println("Woof"); } }
class Cat extends Animal { }

Animal a = new Dog();          // upcast (implicit)
// a.bark();                   // compile error: Animal has no bark()
if (a instanceof Dog) {
    Dog d = (Dog) a;           // downcast (explicit), safe after the check
    d.bark();
}
if (a instanceof Dog d2) d2.bark();   // pattern matching, Java 16+
System.out.println(a instanceof Animal);
System.out.println(a instanceof Cat);
Animal b = new Cat();
try {
    Dog wrong = (Dog) b;       // compiles, but b is a Cat
} catch (ClassCastException e) {
    System.out.println("ClassCastException");
}
```

Output: `Woof`, `Woof`, `true`, `false`, `ClassCastException`.

> [!EXAMPLE] Which lines compile, and which fail at run time?
> Given `Animal x = new Cat();` and `Object o = "text";`:
>
> | Statement | Result | Why |
> |---|---|---|
> | `Animal y = new Dog();` | OK | Upcast, implicit. |
> | `Dog d = x;` | **Compile error** | Downcast needs an explicit cast. |
> | `Dog d = (Dog) x;` | Compiles, **ClassCastException** at run time | The object is a `Cat`. |
> | `Cat c = (Cat) x;` | OK | The object really is a `Cat`. |
> | `String s = (String) o;` | OK | The object is a `String`. |
> | `Integer i = (Integer) o;` | Compiles, **ClassCastException** | `o` refers to a `String`. |
> | `Dog d = (Dog) new Cat();` | **Compile error** | `Cat` and `Dog` are unrelated sibling classes; the compiler knows the cast can never succeed. |
> | `x instanceof Animal` | `true` | A cat is an animal. |
> | `null instanceof Animal` | `false` | `instanceof` is always false for `null`. |

### Downcasting is often a design smell

Code such as `if (s instanceof Circle) ... else if (s instanceof Rectangle) ...` re-creates the procedural `switch` on types. Usually the better solution is a polymorphic method (`s.area()`), so that each class answers for itself. Downcasts are legitimate in a few places, such as implementing `equals(Object o)`.

In C++, `dynamic_cast<Dog*>(p)` is the checked downcast: it returns `nullptr` (for pointers) if the object is not a `Dog`. `static_cast` does no run-time check.

> [!WATCH-OUT] Casting pitfalls
> - **A cast does not change the object.** `(Dog) a` only changes how the compiler sees the reference; the object stays what it was created as.
> - **Upcasting does not lose the overridden behaviour.** After `Animal a = new Dog();`, `a.speak()` still runs `Dog.speak()`; you only lose access to `Dog`-only methods through `a`.
> - **Compile-time versus run-time errors.** Missing explicit cast, or a cast between unrelated classes: compile error. Wrong downcast within the same hierarchy: `ClassCastException` at run time.
> - **`instanceof` is true for the class and all its superclasses and interfaces**, not just the exact class: `new Dog() instanceof Animal` and `instanceof Object` are both true.

## UML class diagrams and design principles

**Definition.** A **UML class diagram** shows the classes of a system, their attributes and operations, and the **relationships** between them. It is the standard way to draw an object-oriented design and the hierarchy tree.

**Intuition.** It is the "ER diagram" of object-oriented design: boxes for classes, lines for how they are connected, with symbols that tell what kind of connection it is.

### The class box

A class is a rectangle with three compartments: **name**, **attributes**, **operations**.

- Visibility markers: **`+`** public, **`-`** private, **`#`** protected, **`~`** package.
- Attribute syntax: `- balance : double`; operation syntax: `+ withdraw(amount : double) : boolean`.
- **Static** members are **underlined**; **abstract** classes and operations are written in *italics* (or marked `{abstract}` / `<<abstract>>`); interfaces are marked `<<interface>>`.

### Relationships

| Relationship | Meaning | UML symbol |
|---|---|---|
| Association | Objects of the classes are connected ("a student attends a course") | Solid line, optional arrow, multiplicities `1`, `0..1`, `*`, `1..*` |
| Aggregation | Whole/part, but the part can exist on its own (shared) | Solid line with a **hollow diamond** at the whole |
| Composition | Strong whole/part: the part belongs to one whole and dies with it | Solid line with a **filled diamond** at the whole |
| Generalisation | Inheritance (is-a) | Solid line with a **hollow triangle** at the superclass |
| Realisation | A class implements an interface | **Dashed** line with a hollow triangle at the interface |
| Dependency | One class uses another temporarily (parameter, local variable) | Dashed arrow |

```mermaid
classDiagram
    class Payable {
        <<interface>>
        +pay() double
    }
    class Employee {
        <<abstract>>
        -String name
        -int nextId$
        +getName() String
        +pay()* double
    }
    class HourlyEmployee {
        -double rate
        -int hours
        +pay() double
    }
    class Department {
        -String title
        +add(Employee e)
    }
    class Company {
        -String name
    }
    class Address {
        -String city
    }
    class Box~T~ {
        -T item
        +get() T
    }
    Payable <|.. Employee
    Employee <|-- HourlyEmployee
    Company "1" *-- "1..*" Department : consists of
    Department "1" o-- "*" Employee : employs
    Employee "1" --> "1" Address : lives at
```

Reading this diagram:

- `Employee` **realises** (implements) the interface `Payable` (dashed line, hollow triangle).
- `HourlyEmployee` **is an** `Employee` (generalisation).
- A `Company` is **composed** of one or more departments: if the company is deleted, its departments go too (filled diamond).
- A `Department` **aggregates** employees: an employee can exist without the department, for example after a reorganisation (hollow diamond).
- `Employee` has a directed **association** to `Address`. `nextId` is static (underlined); `pay()` in `Employee` is abstract (italic). `Box~T~` shows a generic class `Box<T>`.

> [!EXAMPLE] From code to UML
> ```java
> // java
> public class Car extends Vehicle implements Insurable {
>     private final Engine engine = new Engine();   // created and owned by the car
>     private Driver driver;                        // set from outside, shared
>     private static int built;
>     public void drive(Route r) { ... }            // uses Route only as a parameter
> }
> ```
> - `Car` → `Vehicle`: **generalisation** (solid line, hollow triangle at `Vehicle`).
> - `Car` → `Insurable`: **realisation** (dashed line, hollow triangle at `Insurable`).
> - `Car` ◆→ `Engine`: **composition** (filled diamond at `Car`): the car creates its engine and the engine's life is bound to the car.
> - `Car` ◇→ `Driver`: **aggregation** (or plain association): the driver exists independently.
> - `Car` ⇢ `Route`: **dependency** (dashed arrow): only used inside a method.
> - In the class box: `- engine : Engine`, `- driver : Driver`, `- built : int` (underlined, static), `+ drive(r : Route) : void`.

### SOLID, briefly

Five widely quoted principles of good OO design (Robert C. Martin):

| Letter | Principle | In one sentence |
|---|---|---|
| S | Single responsibility | A class should have only one reason to change. |
| O | Open/closed | Open for extension (new subclasses), closed for modification. |
| L | Liskov substitution | Objects of a subclass must be usable wherever the superclass is expected, without surprises. |
| I | Interface segregation | Many small, specific interfaces are better than one big one. |
| D | Dependency inversion | Depend on abstractions (interfaces), not on concrete classes. |

### The Liskov substitution principle (LSP)

The LSP (Barbara Liskov, 1987) makes "is-a" precise: a subclass must honour the superclass's **contract**. It may not require more (stronger preconditions) or promise less (weaker postconditions), and it must keep the superclass's invariants.

> [!EXAMPLE] The rectangle and square problem
> Mathematically a square is a rectangle, so `class Square extends Rectangle` looks natural. But suppose `Rectangle` has `setWidth` and `setHeight`, and `Square` overrides both to keep the sides equal.
>
> ```java
> // java
> static int test(Rectangle r) {
>     r.setWidth(5);
>     r.setHeight(4);
>     return r.area();      // a caller expects 5 * 4 = 20
> }
> ```
>
> With a `Rectangle` the result is **20**. With a `Square`, `setHeight(4)` also sets the width to 4, so the result is **16**. Code written for rectangles breaks when given a square, so this `Square` **violates the LSP**. Fixes: make the shapes immutable (no setters, as in the Shape example earlier), or do not make `Square` a subclass of a *mutable* `Rectangle`.

> [!WATCH-OUT] UML and design pitfalls
> - **The diamond goes on the "whole" side.** In `Company *-- Department`, the filled diamond is next to `Company`, not next to the part.
> - **Aggregation versus composition** is about **lifetime and ownership**: composition means the part cannot exist without (and is not shared by) the whole.
> - **Realisation is dashed, generalisation is solid**; both have a hollow triangle at the more general element.
> - **"Is-a" in the real world is not enough for inheritance.** The subclass must also behave like the superclass in every situation (LSP).

## Cheat sheet

### Core vocabulary

| Concept | One-line definition | Java keyword(s) |
|---|---|---|
| Class | Blueprint / type for objects | `class` |
| Object | Instance with state, behaviour, identity | `new` |
| Instance field | One copy per object | (no `static`) |
| Static field | One copy per class, shared | `static` |
| Constructor | Initialises a new object; no return type | `ClassName(...)`, `this(...)`, `super(...)` |
| Encapsulation | Bundle data + methods, hide internals | `private`, getters/setters |
| Inheritance | Subclass reuses and extends superclass (is-a) | `extends`, `super` |
| Abstract class | Not instantiable; may have abstract methods, state, constructors | `abstract` |
| Interface | Contract; no instance state; many per class | `interface`, `implements`, `default` |
| Overloading | Same name, different parameters; compile time | |
| Overriding | Same signature in subclass; run time | `@Override` |
| Prevent change | No overriding / no subclassing / no reassignment | `final` |

### Access modifiers (Java)

| | class | package | subclass | world |
|---|---|---|---|---|
| `private` | ✓ | | | |
| package-private | ✓ | ✓ | | |
| `protected` | ✓ | ✓ | ✓ | |
| `public` | ✓ | ✓ | ✓ | ✓ |

C++: `private` (default in `class`), `protected`, `public` (default in `struct`), plus `friend`.

### Kinds of polymorphism

| Kind | Mechanism | Binding |
|---|---|---|
| Ad-hoc | Overloading, coercion | Compile time |
| Subtype (inclusion) | Overriding + dynamic dispatch (vtable) | Run time |
| Parametric | Generics `<T>`, C++ templates | Compile time |

### What decides what (Java)

| Question | Decided by |
|---|---|
| Which methods may I call on `a`? | Static (declared) type |
| Which overload is chosen? | Static types of the arguments (compile time) |
| Which override runs? | Dynamic type of the object (run time) |
| Which field is read? | Static type |
| Which static method runs? | Static type (hiding) |
| Does a cast succeed? | Dynamic type (run time check, else `ClassCastException`) |

### Order of construction and destruction

- Java/C++ construction: **superclass first, then subclass** (in Java: superclass constructor → field initialisers → constructor body).
- C++ destruction: **reverse** order (subclass destructor, then superclass); stack objects die in reverse order of creation.
- C++ multiple bases: constructed in **declaration order**; a **virtual** base is constructed once, first, by the most-derived class.
- Java: no destructors; garbage collector frees unreachable objects; use try-with-resources for resources.

### Multiple inheritance at a glance

- **C++:** allowed; diamond → two base copies unless `virtual` inheritance; ambiguous names need `Base::member`.
- **Java:** one superclass, many interfaces; default conflict → class wins → more specific interface wins → else override (`X.super.m()`).
- **Python:** allowed; one shared base; C3 MRO, e.g. `Copier → Scanner → Printer → Device → object`.

### UML

`+` public, `-` private, `#` protected, `~` package; static underlined; abstract italic. Association: line. Aggregation: hollow diamond at whole. Composition: filled diamond at whole. Generalisation: solid line + hollow triangle at parent. Realisation: dashed line + hollow triangle at interface. Dependency: dashed arrow.

### SOLID

Single responsibility, Open/closed, Liskov substitution, Interface segregation, Dependency inversion.

## How it's asked in the exam

The oral exam (and written questions built from the same topic list) usually checks whether you can **define** each term precisely **and** illustrate it with a short code example. Typical questions:

1. **"What is object-oriented programming? Compare it with procedural programming."** Give the definition (objects bundle data and behaviour, communicate by messages), the four pillars, and the comparison table. An adding-a-new-shape example shows the advantage clearly.
2. **"Define class and object. What are data members and methods?"** Blueprint versus instance; state, behaviour, identity; instance versus static members; constructors (default, overloaded), destructors / garbage collection, getters and setters. A `Student` class with a static counter is a perfect example.
3. **"What is encapsulation? Why is it useful?"** Bundling plus information hiding; access modifiers table; invariant; the `BankAccount` example.
4. **"Explain inheritance and the class hierarchy."** Is-a, `extends`, `super`, constructor chaining order, overriding rules, `Object` as root, abstract classes and interfaces; draw a small hierarchy tree in UML.
5. **"What is multiple inheritance? What problem does it cause, and how do languages handle it?"** Definition, the diamond problem, C++ virtual inheritance, Java interfaces and default-method rules, Python MRO.
6. **"What is polymorphism? What kinds exist?"** Overloading (compile time) versus overriding (run time, dynamic binding, vtable), parametric polymorphism (generics); the Shape example; upcasting and downcasting.
7. **Code tracing.** "What does this program print?" with constructors, static fields, aliasing or overriding. Work step by step and keep a small table of variables and objects.

> [!EXAM-TIP]
> For a "what does this print?" question, first write down the **static type** and the **dynamic type** of every variable. Then apply the rules: overloads by static type, overrides by dynamic type, fields and static methods by static type, constructors from the top of the hierarchy down. Keep a separate line for every `static` field, because it is shared by all objects.

> [!EXAM-TIP]
> A frequent follow-up is "**What is the difference between overloading and overriding?**" Answer with four points: (1) same class or subclass versus always subclass; (2) different parameter list versus identical signature; (3) resolved at compile time versus run time; (4) ad-hoc versus subtype polymorphism. Then show one line of each.

> [!EXAM-TIP]
> When asked to "draw the class hierarchy", use UML: class boxes, generalisation arrows with hollow triangles pointing **up to the superclass**, abstract names in italics, and interfaces marked `<<interface>>` with dashed realisation arrows. Put the most general class at the top.

## Summary

- **OOP** organises a program as cooperating **objects** that bundle **data** and **behaviour**. Compared with procedural programming it gives modularity, reuse and easy extension. The four pillars are **abstraction, encapsulation, inheritance and polymorphism**.
- A **class** is a blueprint; an **object** is an instance with **state, behaviour and identity**. `new` allocates an object, runs a constructor and returns a **reference**. Assigning references creates **aliases**; `==` compares identity, `equals` compares content. Java passes everything by value (for objects, the reference).
- **Data members** are instance fields (one per object) or **static** fields (one per class). **Methods** include constructors (default, overloaded, chained with `this(...)`), getters, setters, instance and static methods. C++ has **destructors** (reverse order, RAII); Java uses **garbage collection** and try-with-resources.
- **Encapsulation** hides fields behind methods (`private`, package-private, `protected`, `public`) so that the class can protect its **invariants** and change its internals freely.
- **Inheritance** (`extends`) models **is-a**; use **composition** for has-a. Constructors run **superclass first** (`super(...)`). Overriding needs the same signature, same or wider access and a same or covariant return type; `final` blocks it. Java's hierarchy is a **tree rooted at `Object`**. **Abstract classes** share code and state; **interfaces** define contracts, and a class may implement many.
- **Multiple inheritance** (C++, Python) creates the **diamond problem**. C++ duplicates the common base unless it is inherited `virtual`; Java allows only one superclass plus many interfaces (default-method conflicts must be resolved); Python uses the **C3 MRO**.
- **Polymorphism**: **overloading** (compile time, ad-hoc), **overriding** with **dynamic binding** through vtables (run time, subtype), and **generics/templates** (parametric). In C++ only `virtual` methods bind dynamically. **Upcasting** is implicit and safe; **downcasting** needs a cast, is checked at run time and may throw `ClassCastException`; test with `instanceof`.
- **UML class diagrams** show visibility (`+ - # ~`), association, aggregation, composition, generalisation and realisation. Good designs follow **SOLID**, especially the **Liskov substitution principle**: a subclass must be usable wherever its superclass is.
