# Procedural programming

## Overview and key terms

**Procedural programming** is the style of programming in which a program is a sequence of **instructions** (statements) that change the **state** of the computer (the values stored in variables), organised into **procedures** (subprograms, functions) that call each other. It is the oldest mainstream paradigm and the base of almost every other one: object-oriented methods are procedures inside classes, and even functional languages run on procedural machines.

This lesson uses **C** as its main language, because C is the standard teaching language for procedural programming: it is small, it shows clearly what happens in memory, and almost every exam question on this topic is written in C or C-like pseudocode. Where another language explains an idea better, we compare with **Pascal** (the classic structured teaching language) or **Python**. Every code block says which language it is in. All C outputs stated in this lesson were checked with a C11 compiler on a typical 64-bit machine.

The exam text asks for: the fundamentals of procedural programming; data types, constants and variables; expressions and statements (declaration, assignment, operands and operators, precedence); control structures (two-way and multi-way decision); loops; subprograms (functions and procedures); evaluation of parameters and parameter passing methods; I/O and file management; and exception handling. Each has its own section below, in that order.

### Key terms

| Term | Meaning |
|---|---|
| Paradigm | A style or way of thinking about programs (procedural, object-oriented, functional, logic). |
| Imperative programming | Programs are commands that change the program state step by step. Procedural programming is imperative programming organised into procedures. |
| Structured programming | Programming using only sequence, selection and iteration (no arbitrary `goto`), with blocks that have one entry and one exit. |
| Data type | A set of values plus the operations allowed on them (`int`: whole numbers with `+ - * / %`). |
| Variable | A named storage location with a type, a value, an address, a scope and a lifetime. |
| Constant | A value that cannot change while the program runs: a literal (`42`), a named constant (`const int N = 5;`) or a macro (`#define N 5`). |
| Expression | A combination of operands and operators that produces a value (`a + b * 2`). |
| Operand / operator | Operands are the values (variables, literals, function results); operators are the actions on them (`+`, `<`, `&&`). |
| Precedence / associativity | Which operator is applied first (`*` before `+`), and in which direction equal-precedence operators group (`a - b - c` is `(a - b) - c`). |
| Statement | One complete instruction: declaration, assignment, function call, `if`, loop, `return`... |
| Control structure | A statement that decides which statements run next: selection (`if`, `switch`) and iteration (`while`, `do`, `for`). |
| Subprogram | A named block of code that can be called: a **function** returns a value, a **procedure** does not. |
| Formal / actual parameter | Formal: the name in the subprogram's definition. Actual (argument): the value or variable given at the call. |
| Parameter passing | How actual parameters are bound to formal ones: by value, by reference, by result, by value-result, by name. |
| Scope / lifetime | Scope: where in the source a name is visible. Lifetime: when, at run time, the storage exists. |
| Stream | A sequence of bytes flowing to or from a device or file (`stdin`, `stdout`, `stderr`). |
| Exception | An abnormal event during execution (division by zero, missing file) that interrupts the normal flow. |

### The big picture

| Exam keyword | One-line answer |
|---|---|
| Procedural paradigm | Program = data + procedures that operate on it; top-down design. |
| Data types | Simple (int, real, char, boolean, enum) and composite (array, record, string, pointer). |
| Expressions | Operands + operators, evaluated by precedence and associativity. |
| Two-way decision | `if (cond) ... else ...` |
| Multi-way decision | `else if` chain or `switch` |
| Loops | Pre-test (`while`), post-test (`do ... while`), counting (`for`). |
| Subprograms | Functions (return a value) and procedures (do not). |
| Parameter passing | By value (copy) vs by reference (alias), plus result, value-result, name. |
| I/O, files | Streams; `printf`/`scanf`; `fopen`, `fprintf`, `fscanf`, `fread`, `fwrite`, `fclose`. |
| Exceptions | C: return codes and `errno`. C++/Java/Python: `try` / `catch` / `finally`. |

> [!NOTE]
> Sizes of C types (how many bytes an `int` has) are **implementation-defined**: they depend on the compiler and the machine. When this lesson says "4 bytes" it means the common case on today's 64-bit Linux, macOS and Windows systems.

## The procedural paradigm and program structure

### Definition

In the **imperative** paradigm a program is a list of commands executed one after the other, and each command can change the **state** (the contents of memory). **Procedural programming** adds one idea: group the commands into named **procedures** (subprograms), each solving one sub-task, and build the program by calling them. The data and the procedures are separate: data is passed to procedures as parameters or kept in variables.

Typical procedural languages: **FORTRAN, ALGOL, COBOL, Pascal, C, BASIC, Ada**. Many modern languages (Python, Go, JavaScript) also support the procedural style.

Compare with other paradigms:

| Paradigm | Program is... | Example languages |
|---|---|---|
| Procedural (imperative) | a sequence of state-changing statements grouped into procedures | C, Pascal, FORTRAN |
| Object-oriented | objects that bundle data and methods and send messages | Java, C++, C# |
| Functional | evaluation of (mathematical) functions without changing state | Haskell, Lisp, F# |
| Logic (declarative) | facts and rules; the system searches for answers | Prolog |

### Top-down design and stepwise refinement

**Top-down design** (also called **stepwise refinement**, a term from Niklaus Wirth, the designer of Pascal) means: start with the whole problem stated in one sentence, split it into a few sub-problems, then split each sub-problem again, until every piece is simple enough to write directly as code. Each piece usually becomes a procedure.

**Intuition.** It is like writing the table of contents of a book first, then the chapters, then the paragraphs.

### The structured programming theorem

The **structured programming theorem** (Böhm and Jacopini, 1966) says that **every algorithm can be written using only three control structures**:

1. **Sequence**: do statement A, then statement B.
2. **Selection** (decision): do A or B depending on a condition.
3. **Iteration** (loop): repeat A while a condition holds.

Each structure has **one entry and one exit**, so they can be nested like boxes. This led Edsger Dijkstra to argue ("Go To Statement Considered Harmful", 1968) that the unrestricted `goto` makes programs hard to read ("spaghetti code") and should be avoided. C still has `goto`, but structured code does not need it.

```mermaid
flowchart LR
    subgraph SEQ["Sequence"]
        direction TB
        S1["statement A"] --> S2["statement B"]
    end
    subgraph SEL["Selection"]
        direction TB
        C1{"condition?"} -->|true| T1["A"]
        C1 -->|false| F1["B"]
        T1 --> J1(("join"))
        F1 --> J1
    end
    subgraph ITE["Iteration"]
        direction TB
        C2{"condition?"} -->|true| B2["loop body"]
        B2 --> C2
        C2 -->|false| E2["exit"]
    end
```

### Structure of a C program

A C program is a set of **functions**; execution starts at the function `main`. Before the functions come **preprocessor directives** (lines starting with `#`) and global declarations.

```c
/* C */
#include <stdio.h>          /* preprocessor directive: include the I/O library */
#define N 5                 /* named constant (macro) */

int square(int x);          /* function prototype (declaration) */

int main(void)              /* execution starts here */
{
    for (int i = 1; i <= N; i++)
        printf("%d ", square(i));
    printf("\n");
    return 0;               /* 0 = success, reported to the operating system */
}

int square(int x)           /* function definition */
{
    return x * x;
}
```

Output: `1 4 9 16 25`

The same program in Pascal shows the classic structure *program header → declarations → main block*:

```pascal
{ Pascal }
program Squares;
const N = 5;
var i: integer;

function Square(x: integer): integer;
begin
  Square := x * x         { the result is assigned to the function name }
end;

begin                     { main block }
  for i := 1 to N do
    write(Square(i), ' ');
  writeln
end.
```

### From source code to running program

C is a **compiled** language. The build has four stages:

```mermaid
flowchart LR
    A["source file prog.c"] --> B["preprocessor"]
    B --> C["compiler"]
    C --> D["assembler"]
    D --> E["object file prog.o"]
    E --> F["linker"]
    L["libraries, e.g. printf"] --> F
    F --> G["executable"]
```

1. **Preprocessor**: handles `#include`, `#define` and `#if`; it does plain text substitution.
2. **Compiler**: checks syntax and types, translates C into assembly. **Compile-time errors** (syntax, type errors) appear here.
3. **Assembler**: turns assembly into machine code (an **object file**).
4. **Linker**: joins object files and libraries (for example the code of `printf`) into an executable. "Undefined reference" errors appear here.

**Run-time errors** (division by zero, reading a missing file) happen only when the program runs. An **interpreted** language (classic BASIC, Python) is executed by an interpreter statement by statement instead of being translated in advance.

> [!EXAMPLE] Stepwise refinement: average of passed exams
> Task: "Read the exam grades (1 to 5) of a student and print the average of the passed ones (grade 2 or better)."
>
> **Level 1**: read grades → compute average of passed grades → print it.
>
> **Level 2**, refine "compute average":
> 1. set `sum = 0`, `count = 0`
> 2. for each grade: if `grade >= 2`, add it to `sum` and add 1 to `count`
> 3. if `count > 0`, average = `sum / count`, else report "no passed exams"
>
> **Level 3**: each step is now one or two C statements. Notice the three structures: step 1 is a *sequence*, step 2 is an *iteration* containing a *selection*, step 3 is a *selection*. Each level-1 step can become its own function: `read_grades`, `passed_average`, `print_result`.

> [!WATCH-OUT]
> - **Procedural is not the same as "no functions"**: the word comes from *procedure*. A program written as one giant `main` is imperative but poorly procedural.
> - The structured programming theorem talks about **three** structures: sequence, selection, iteration. Do not list "subprogram" or "goto" among them.
> - Compile-time vs run-time: a missing semicolon is a compile-time (syntax) error; dividing by a variable that happens to be 0 is a run-time error; a wrong formula that gives a wrong answer is a **logic error** that no tool reports.
> - The `#define` and `#include` lines are **not** C statements: they have no semicolon and are processed before compilation.

## Data types

### Definition

A **data type** defines (1) a **set of values**, (2) the **operations** allowed on those values, and (3) how the values are **represented in memory** (how many bytes, which encoding). For example `int` is a set of whole numbers, with `+ - * / %` and comparisons, usually stored in 4 bytes in two's complement.

**Intuition.** The type tells the compiler how to interpret a group of bits. The same 4 bytes can mean the integer 1078530000 or the `float` number 3.14159 depending on the type.

### Simple (scalar, elementary) types

Simple types hold **one indivisible value**.

| Kind | C | Pascal | Python | Typical values |
|---|---|---|---|---|
| Integer | `char`, `short`, `int`, `long`, `long long`, plus `unsigned` versions | `integer` | `int` (unbounded) | ..., -1, 0, 1, ... |
| Real (floating point) | `float`, `double`, `long double` | `real` | `float` | 3.14, -0.5, 1e-9 |
| Character | `char` (a small integer, holds one byte, e.g. ASCII code) | `char` | (string of length 1) | `'A'` = 65 |
| Logical (boolean) | `_Bool` / `bool` from `<stdbool.h>`; traditionally `int`: 0 is false, non-zero is true | `boolean` | `bool` | true, false |
| Enumeration | `enum color { RED, GREEN, BLUE };` | `(red, green, blue)` | `enum.Enum` | named integer constants |

The **ordinal** types (integers, characters, booleans, enumerations) have a predecessor and a successor; reals do not.

### Composite (structured) types

Composite types are **built from other types**.

| Kind | Meaning | C example |
|---|---|---|
| Array | Fixed number of elements of the **same** type, accessed by index (0-based in C) | `int a[5];` |
| String | Sequence of characters; in C an array of `char` ended by the null character `'\0'` | `char s[] = "hello";` |
| Record (structure) | Fixed set of named fields of **possibly different** types | `struct student { char name[20]; int year; };` |
| Union | Fields share the same memory; only one is valid at a time | `union u { int i; float f; };` |
| Pointer | Holds the **address** of another variable | `int *p = &x;` |
| File | A stream connected to a file | `FILE *fp;` |

Pascal calls the record a `record` and supports **sets** (`set of char`); Python offers `list`, `tuple`, `dict` and `set` built in.

### Sizes are implementation-defined

The C standard only fixes **minimums and an order**: `sizeof(char)` is 1 by definition, and `char ≤ short ≤ int ≤ long ≤ long long`, with `int` at least 16 bits and `long` at least 32 bits. On a typical 64-bit Linux or macOS system:

```c
/* C */
#include <stdio.h>
int main(void) {
    printf("%zu %zu %zu %zu %zu %zu\n", sizeof(char), sizeof(short), sizeof(int),
           sizeof(long), sizeof(float), sizeof(double));
    return 0;
}
```

Output (64-bit Linux/macOS): `1 2 4 8 4 8`. On 64-bit Windows `long` is 4 bytes. A 4-byte signed `int` holds -2 147 483 648 to 2 147 483 647; going past the end is **overflow**.

### Type checking and conversion

- **Static typing**: types are known and checked at **compile time** (C, Pascal, Java). **Dynamic typing**: types belong to values and are checked at **run time** (Python, JavaScript).
- **Strong typing**: the language does not let a value be used as a different type without an explicit conversion (Pascal, Python, Ada). **Weak typing**: many implicit conversions happen silently (C: a `char` is used as an integer, a `double` is silently cut to `int`). C is statically but fairly weakly typed.
- **Implicit conversion** (coercion): done automatically. In an arithmetic expression the "smaller" operand is **promoted** to the "larger" type (`int + double` → `double`). In an assignment the value is converted to the type of the variable, possibly **losing information**.
- **Explicit conversion** (cast): written by the programmer: `(double)a`.

> [!EXAMPLE] What does this print? (conversions)
> ```c
> /* C */
> #include <stdio.h>
> int main(void) {
>     int a = 7, b = 2;
>     double x = a / b;          /* integer division first, then 3 -> 3.0 */
>     double y = (double)a / b;  /* explicit cast: 7.0 / 2 = 3.5 */
>     int c = 3.99;              /* implicit conversion truncates: 3 */
>     char ch = 'A' + 2;         /* characters are small integers: 'C' */
>     printf("%.1f %.1f %d %c %d\n", x, y, c, ch, ch);
>     return 0;
> }
> ```
> Output: `3.0 3.5 3 C 67`
>
> Step by step:
> 1. `a / b`: both operands are `int`, so this is **integer division**: 7 / 2 = 3. Only then is 3 converted to `double` for the assignment: `x` = 3.0.
> 2. `(double)a / b`: the cast makes the left operand 7.0, so `b` is promoted too and the division is real: 3.5.
> 3. Assigning 3.99 to an `int` **truncates toward zero** (it does not round): 3.
> 4. `'A'` is the integer 65; 65 + 2 = 67, which is the code of `'C'`. Printed with `%c` it is `C`, with `%d` it is `67`.

> [!EXAMPLE] Composite types in one program
> ```c
> /* C */
> #include <stdio.h>
> struct student {
>     char name[20];
>     int  year;
>     double avg;
> };
> enum color { RED, GREEN = 5, BLUE };
> int main(void) {
>     struct student s = {"Anna", 2, 4.5};
>     s.year++;
>     int a[5] = {1, 2, 3};      /* the missing elements become 0 */
>     char str[] = "hello";      /* 5 letters + '\0' = 6 bytes */
>     int *p = &a[1];            /* p points to the second element */
>     *p = 20;                   /* changes a[1] through the pointer */
>     printf("%s %d %.1f\n", s.name, s.year, s.avg);
>     printf("%d %d %d %d %d\n", a[0], a[1], a[2], a[3], a[4]);
>     printf("%zu %d\n", sizeof str, *(p + 1));
>     printf("%d %d %d\n", RED, GREEN, BLUE);
>     return 0;
> }
> ```
> Output:
> ```text
> Anna 3 4.5
> 1 20 3 0 0
> 6 3
> 0 5 6
> ```
> Notes: a partly initialised array gets zeros for the rest; the string literal needs one extra byte for `'\0'`; `*(p + 1)` is the element after `a[1]`, which is `a[2]` = 3; enumeration constants count from 0, and after an explicit value (`GREEN = 5`) they continue from it (`BLUE` = 6).

> [!WATCH-OUT]
> - **Integer division truncates**: `7 / 2` is 3, not 3.5, even when the result is stored in a `double`. Make at least one operand real: `7.0 / 2` or `(double)a / b`.
> - **Mixing signed and unsigned** is dangerous: in `-1 < 1u` the `-1` is converted to a huge unsigned value, so the comparison is **false**.
> - A C string needs room for the terminating `'\0'`: `char s[5] = "hello";` leaves no room for it, and string functions will then read past the end.
> - **Arrays are not bounds-checked in C**: `a[5]` in a 5-element array is undefined behaviour, not an error message. Pascal and Python check indexes at run time.
> - Do not say "an `int` is always 4 bytes": the size is implementation-defined; only the minimum range is guaranteed.

## Variables and constants

### Definition

A **variable** is a named memory location whose value can change. Every variable has six attributes (the classic list from Sebesta's *Concepts of Programming Languages*):

| Attribute | Meaning | Example for `int count = 3;` |
|---|---|---|
| Name | The identifier used in the source | `count` |
| Address | Where it is stored in memory (its *l-value*) | `&count`, e.g. 0x7ffe... |
| Value | The current contents (its *r-value*) | 3 |
| Type | Allowed values and operations | `int` |
| Scope | The part of the program where the name is visible | the enclosing block |
| Lifetime | The time during execution when the storage exists | while the block runs |

**Declaration** introduces a name and its type (`int count;`); **definition** also allocates storage; **initialisation** gives the first value (`int count = 3;`). In C a local variable without initialisation contains **garbage** (an indeterminate value).

Identifiers in C: letters, digits and `_`, not starting with a digit, case-sensitive (`Sum` and `sum` differ), and not a keyword (`int`, `while`...). Pascal identifiers are not case-sensitive.

### Scope

- **Block (local) scope**: a variable declared inside `{ }` is visible from its declaration to the end of the block.
- **File (global) scope**: a variable declared outside every function is visible in the whole file after the declaration.
- **Shadowing (hiding)**: an inner declaration with the same name hides the outer one inside the inner block.
- C uses **static (lexical) scoping**: what a name refers to is decided by the program text, not by the order of calls. (Some old languages such as early Lisp used dynamic scoping.)

### Lifetime and storage classes

| Storage | Created | Destroyed | Where | C example |
|---|---|---|---|---|
| Automatic (stack) | when the block is entered | when the block exits | call stack | ordinary local variable `int x;` |
| Static | when the program starts | when the program ends | static data area | global variable, or `static int n;` inside a function |
| Dynamic (heap) | by explicit request (`malloc`) | by explicit release (`free`) or garbage collection | heap | `int *v = malloc(4 * sizeof *v);` |

A `static` local variable has **local scope but static lifetime**: only its own function can see it, but it keeps its value between calls.

### Constants

- **Literals**: values written directly: `42` (int), `42L` (long), `3.14` (double), `3.14f` (float), `'A'` (char), `"text"` (string), `0x1F` (hexadecimal = 31), `017` (octal = 15).
- **Named constants** with `const`: `const double PI = 3.14159;`. A typed variable that the compiler refuses to change.
- **Macros** with `#define`: `#define MAX 100`. The preprocessor replaces every `MAX` with the text `100` before compilation. There is no type and no scope.
- **Enumeration constants**: `enum { MON, TUE, WED };` gives named integers 0, 1, 2.
- Pascal: `const Max = 100;`. Python has no true constants; by convention UPPER_CASE names are not changed.

Why use named constants? **Readability** (`MAX_STUDENTS` instead of a "magic number" 30) and **maintainability** (change it in one place).

> [!EXAMPLE] What does this print? (static vs automatic)
> ```c
> /* C */
> #include <stdio.h>
> void counter(void) {
>     static int calls = 0;   /* initialised once, keeps its value */
>     int local = 0;          /* created again on every call */
>     calls++;
>     local++;
>     printf("calls=%d local=%d\n", calls, local);
> }
> int main(void) {
>     counter();
>     counter();
>     counter();
>     return 0;
> }
> ```
> Output:
> ```text
> calls=1 local=1
> calls=2 local=1
> calls=3 local=1
> ```
> `calls` is static: its initialisation happens once, before the program starts, and the value survives between calls. `local` is automatic: it is created and set to 0 on every call, then destroyed when the function returns.

> [!EXAMPLE] What does this print? (scope and shadowing)
> ```c
> /* C */
> #include <stdio.h>
> int x = 10;                     /* global: file scope, static lifetime */
> int main(void) {
>     printf("%d\n", x);          /* the global: 10 */
>     int x = 20;                 /* local x hides the global one */
>     {
>         int x = 30;             /* block scope */
>         printf("%d\n", x);      /* 30 */
>     }
>     printf("%d\n", x);          /* the block's x is gone: 20 */
>     return 0;
> }
> ```
> Output: `10`, `30`, `20` (one per line). Each `x` refers to the **nearest enclosing declaration** that is visible at that point of the text.

> [!EXAMPLE] Dynamic (heap) storage
> ```c
> /* C */
> #include <stdio.h>
> #include <stdlib.h>
> int main(void) {
>     int n = 4;
>     int *v = malloc(n * sizeof *v);   /* dynamic (heap) storage */
>     if (v == NULL) { fprintf(stderr, "out of memory\n"); return 1; }
>     for (int i = 0; i < n; i++) v[i] = i * i;   /* 0, 1, 4, 9 */
>     int sum = 0;
>     for (int i = 0; i < n; i++) sum += v[i];
>     printf("%d\n", sum);
>     free(v);       /* give the memory back */
>     v = NULL;      /* avoid a dangling pointer */
>     return 0;
> }
> ```
> Output: `14` (0 + 1 + 4 + 9). The array lives on the heap until `free`; the pointer `v` itself is an automatic variable on the stack.

> [!WATCH-OUT]
> - **Scope is about the text, lifetime is about time.** A `static` local has a small scope (one function) but the longest lifetime (the whole run).
> - **Uninitialised locals contain garbage** in C. Globals and statics are automatically set to 0.
> - **Macros are text substitution.** With `#define SQUARE(a) a * a`, the expression `SQUARE(1 + 2)` becomes `1 + 2 * 1 + 2` = **5**, not 9. Write `#define SQUARE(a) ((a) * (a))`, or use a function or `const`.
> - **Memory leaks and dangling pointers**: forgetting `free` leaks heap memory; using a pointer after `free`, or returning the address of a local variable, is undefined behaviour.
> - `const int N = 5;` in C is a read-only variable; `#define N 5` is a textual replacement with no type. Both stop you from writing magic numbers, but only `const` is type-checked.

## Expressions and operators

### Definition

An **expression** is a combination of **operands** (variables, literals, function calls) and **operators** that the program **evaluates** to produce a value. `a + b * 2` has the operands `a`, `b`, `2` and the operators `+`, `*`.

Operators are classified by **arity** (number of operands):

- **Unary**: one operand: `-x`, `!flag`, `++i`, `&x`, `*p`, `sizeof x`.
- **Binary**: two operands: `a + b`, `a < b`, `a && b`.
- **Ternary**: three operands: C has exactly one, the conditional operator `cond ? a : b`.

and by **position**: **prefix** (`-x`, `++i`), **infix** (`a + b`), **postfix** (`i++`).

### Operator groups in C

| Group | Operators | Result |
|---|---|---|
| Arithmetic | `+ - * / %` | number; `/` on two integers is integer division, `%` is the remainder (integers only) |
| Relational | `< <= > >= == !=` | `int` 1 (true) or 0 (false) |
| Logical | `&&` (and), `\|\|` (or), `!` (not) | 1 or 0; `&&` and `\|\|` short-circuit |
| Bitwise | `&` (and), `\|` (or), `^` (xor), `~` (not), `<<`, `>>` (shifts) | integer, bit by bit |
| Assignment | `=`, `+= -= *= /= %=` and others | the assigned value |
| Increment / decrement | `++`, `--` (prefix or postfix) | new value (prefix) or old value (postfix) |
| Conditional | `? :` | one of two values |
| Other | `sizeof`, `(type)` cast, `&` address, `*` dereference, `[]`, `.`, `->`, `,` | |

**Prefix vs postfix increment.** `++i` increments `i` and the expression's value is the **new** value. `i++` increments `i` but the expression's value is the **old** value. As standalone statements (`i++;`) they do the same thing.

**Compound assignment** `x op= e` means `x = x op (e)`: the **whole** right side is evaluated first. So `x *= 2 + 3` is `x = x * 5`, not `x * 2 + 3`.

### Precedence and associativity

**Precedence** decides which operator binds its operands first when different operators meet: in `2 + 3 * 4` the `*` binds first, so the value is 14. **Associativity** decides the grouping among operators of the **same** precedence: `-` is left-associative, so `10 - 4 - 3` is `(10 - 4) - 3` = 3; `=` is right-associative, so `a = b = 5` is `a = (b = 5)`.

C precedence, from highest to lowest:

| Level | Operators | Associativity |
|---|---|---|
| 1 | `()` call, `[]`, `.`, `->`, postfix `++ --` | left to right |
| 2 | unary `+ -`, `!`, `~`, prefix `++ --`, `*` (dereference), `&` (address), `sizeof`, `(type)` | right to left |
| 3 | `* / %` | left to right |
| 4 | `+ -` | left to right |
| 5 | `<< >>` | left to right |
| 6 | `< <= > >=` | left to right |
| 7 | `== !=` | left to right |
| 8 | `&` (bitwise and) | left to right |
| 9 | `^` | left to right |
| 10 | `\|` | left to right |
| 11 | `&&` | left to right |
| 12 | `\|\|` | left to right |
| 13 | `? :` | right to left |
| 14 | `= += -= *= /= %= &= ^= \|= <<= >>=` | right to left |
| 15 | `,` (comma) | left to right |

Memory aid: **unary > arithmetic > shift > relational > equality > bitwise > logical > conditional > assignment > comma**. When in doubt, use parentheses.

> [!NOTE]
> **Pascal is different**: `and` and `or` have **higher** precedence than the relational operators (`and` is grouped with `*`, `or` with `+`). So in Pascal `if a > 0 and b > 0 then` is a compile error; you must write `if (a > 0) and (b > 0) then`. Pascal also uses `:=` for assignment, `=` for comparison, `div` for integer division and `mod` for remainder.

### Integer division and remainder

For integers, `/` gives the quotient **truncated toward zero** (since C99) and `%` gives the remainder, so that `(a / b) * b + a % b == a` always holds. The sign of `%` follows the **dividend** (the left operand).

| Expression | Value | Why |
|---|---|---|
| `17 / 5` | 3 | 3.4 truncated |
| `17 % 5` | 2 | 17 = 3·5 + 2 |
| `-17 / 5` | -3 | -3.4 truncated toward zero |
| `-17 % 5` | -2 | -17 = (-3)·5 + (-2) |
| `7 / 2 * 2` | 6 | left to right: (7 / 2) · 2 = 3 · 2 |
| `2 * 7 / 2` | 7 | (2 · 7) / 2 = 14 / 2 |

(Python is different: `//` rounds toward minus infinity, so `-17 // 5` is -4 and `-17 % 5` is 3.)

### Short-circuit evaluation

`&&` and `||` evaluate their **left operand first** and evaluate the right one **only if needed**:

- `A && B`: if A is false (0), the result is 0 and **B is not evaluated**.
- `A || B`: if A is true (non-zero), the result is 1 and **B is not evaluated**.

This is useful for guards: `if (p != NULL && p->value > 0)` never dereferences a null pointer; `if (n != 0 && total / n > 5)` never divides by zero.

### Side effects and evaluation order

A **side effect** is any change of state caused by evaluating an expression: assignment, `++`, `--`, a function call that prints or changes a global. In C, the **order in which operands are evaluated is mostly unspecified**: in `f() + g()` either function may run first. Only a few operators fix the order (they contain a **sequence point**): `&&`, `||`, `?:` and the comma operator, plus the end of every full expression (`;`).

Modifying the same variable twice without a sequence point in between, or reading it while modifying it, is **undefined behaviour**: `i = i++ + 1;`, `a[i] = i++;`, `printf("%d %d", i, i++);`. The compiler may produce any result. Java and Python, in contrast, guarantee left-to-right evaluation.

> [!EXAMPLE] What does this print? (precedence and integer arithmetic)
> ```c
> /* C */
> #include <stdio.h>
> int main(void) {
>     printf("%d %d %d\n", 2 + 3 * 4, (2 + 3) * 4, 10 - 4 - 3);
>     printf("%d %d %d %d\n", 17 / 5, 17 % 5, -17 / 5, -17 % 5);
>     printf("%d %d\n", 7 / 2 * 2, 2 * 7 / 2);
>     printf("%d %d %d %d %d\n", 5 & 3, 5 | 3, 5 ^ 3, 1 << 4, 20 >> 2);
>     printf("%d %d %d\n", !5, !0, 5 && 0);
>     int a, b;
>     a = b = 5;
>     printf("%d %d\n", a, b);
>     return 0;
> }
> ```
> Output:
> ```text
> 14 20 3
> 3 2 -3 -2
> 6 7
> 1 7 6 16 5
> 0 1 0
> 5 5
> ```
> The bitwise line in binary: 5 = `101`, 3 = `011`. AND = `001` = 1, OR = `111` = 7, XOR = `110` = 6. `1 << 4` shifts 1 left by four places: 16 (multiplying by 2⁴). `20 >> 2` is 20 / 4 = 5. Logical `!` turns any non-zero value into 0 and 0 into 1.

> [!EXAMPLE] What does this print? (increments, compound assignment, precedence traps)
> ```c
> /* C */
> int a = 5, b = 2;
> int r = a++ * 2 + --b;
> printf("r=%d a=%d b=%d\n", r, a, b);   /* r=11 a=6 b=1 */
>
> int x = 6;
> printf("%d\n", x & 1 == 0);            /* 0 */
> printf("%d\n", (x & 1) == 0);          /* 1 */
>
> int n = 4;
> n += 3 * 2;                            /* n = 4 + 6 */
> printf("%d\n", n);                     /* 10 */
> int m = 10;
> m *= 2 + 3;                            /* m = 10 * 5 */
> printf("%d\n", m);                     /* 50 */
> ```
> 1. `a++` gives the **old** value 5 (then `a` becomes 6); 5 · 2 = 10. `--b` makes `b` 1 and gives the **new** value 1. So r = 10 + 1 = 11. (This is well defined because each variable is changed only once.)
> 2. `==` has **higher** precedence than `&`, so `x & 1 == 0` means `x & (1 == 0)` = `6 & 0` = 0. With parentheses, `(6 & 1) == 0` is `0 == 0` = 1, which is the intended "is x even?" test.
> 3. Compound assignment evaluates the whole right side first.

> [!EXAMPLE] What does this print? (short circuit)
> ```c
> /* C */
> int i = 0, j = 0;
> if (i != 0 && ++j > 0) printf("first\n");
> printf("j=%d\n", j);      /* j=0: ++j never ran */
> if (i == 0 || ++j > 0) printf("second\n");
> printf("j=%d\n", j);      /* j=0 again: left side was already true */
> if (i == 0 && ++j > 0) printf("third\n");
> printf("j=%d\n", j);      /* j=1: now the right side had to be evaluated */
> ```
> Output: `j=0`, `second`, `j=0`, `third`, `j=1`. Count side effects only for the operands that are actually evaluated.

> [!WATCH-OUT]
> - **`=` is assignment, `==` is comparison.** `if (x = 0)` assigns 0 and is always false; it compiles in C (with a warning).
> - **Chained comparisons do not work like maths**: `3 > 2 > 1` is `(3 > 2) > 1` = `1 > 1` = **0** (false). Write `a < b && b < c`. Modern compilers flag this.
> - **Bitwise vs logical**: `&` and `|` always evaluate both sides and work bit by bit; `&&` and `||` short-circuit and work on truth values. `2 & 1` is 0 but `2 && 1` is 1.
> - `%` works only on integers in C (use `fmod` for doubles), and the result has the sign of the left operand.
> - **Never modify a variable twice in one expression** (`i = i++`, `f(i++, i++)`): it is undefined behaviour in C, not a puzzle with a fixed answer.
> - Integer **overflow** of a signed `int` is undefined behaviour; it does not reliably "wrap around".

## Statements and two-way decision

### Kinds of statements

A **statement** is a complete instruction. In C most statements end with `;`.

| Statement | Purpose | C example |
|---|---|---|
| Declaration | Introduces a variable (and optionally initialises it) | `int count = 0;` |
| Assignment (expression statement) | Evaluates an expression for its side effect | `count = count + 1;` |
| Function call | Runs a subprogram | `printf("hi\n");` |
| Compound statement (block) | Groups statements so they act as one; may hold its own declarations | `{ int t = a; a = b; b = t; }` |
| Empty (null) statement | Does nothing; just `;` | `while (*p++ != '\0') ;` |
| Selection | `if`, `if-else`, `switch` | |
| Iteration | `while`, `do-while`, `for` | |
| Jump | `break`, `continue`, `return`, `goto` | `return 0;` |

**Assignment** stores the value of the right side (an **r-value**) into the location named on the left (an **l-value**). `x = x + 1` is not an equation; it means "take the current value of `x`, add 1, store it back into `x`". The left side must be something with an address: `5 = x` and `a + b = 3` are errors. In C an assignment is itself an expression with a value (that is why `a = b = 5` works); in Pascal (`x := x + 1`) it is only a statement.

### Two-way decision: if and if-else

```c
/* C */
if (condition)
    statement1;          /* runs when condition is non-zero (true) */
else
    statement2;          /* runs when condition is zero (false) */
```

- The `else` branch is **optional** (one-way decision).
- Each branch is **one** statement; to run several, use a **block** `{ ... }`.
- In C the condition is any expression: **0 is false, anything else is true**. Pascal requires a `boolean` expression: `if x > 0 then ... else ...` (no semicolon before `else` in Pascal!).
- The **conditional operator** is an expression version of if-else: `max = (a > b) ? a : b;`

### The dangling else problem

When `if` statements are nested and there is only one `else`, which `if` does it belong to? The rule in C, Pascal, Java and most languages: **an `else` belongs to the nearest preceding `if` that does not yet have an `else`**, whatever the indentation suggests.

> [!EXAMPLE] What does this print? (dangling else)
> ```c
> /* C */
> int x = 5, y = -1;
> if (x > 0)
>     if (y > 0)
>         printf("A\n");
> else                       /* misleading indentation! */
>     printf("B\n");
>
> x = -5;
> if (x > 0)
>     if (y > 0)
>         printf("A\n");
> else
>     printf("B\n");
> printf("end\n");
> ```
> Output: `B` then `end`.
>
> The `else` belongs to the **inner** `if (y > 0)`. So the code really means:
> ```c
> if (x > 0) {
>     if (y > 0) printf("A\n");
>     else       printf("B\n");
> }
> ```
> First block: x > 0 is true, y > 0 is false → `B`. Second block: x > 0 is false, so the whole inner `if`/`else` is skipped and **nothing** is printed (not `B`, as the indentation suggests). To attach the `else` to the outer `if`, use braces: `if (x > 0) { if (y > 0) printf("A\n"); } else printf("B\n");`

> [!EXAMPLE] Absolute value and maximum, three ways
> ```c
> /* C */
> int a = -7, b = 3, abs_a, max;
>
> /* one-way decision */
> abs_a = a;
> if (abs_a < 0) abs_a = -abs_a;        /* 7 */
>
> /* two-way decision */
> if (a > b) max = a;
> else       max = b;                   /* 3 */
>
> /* conditional expression */
> max = (a > b) ? a : b;                /* 3 */
> ```

> [!WATCH-OUT]
> - **A stray semicolon** ends the `if`: `if (x > 0); printf("positive");` always prints, because the `if` controls the empty statement `;`.
> - **Missing braces**: in `if (ok) a++; b++;` only `a++` is conditional; `b++` always runs. Always using braces avoids this and the dangling else.
> - `if (x = 5)` assigns and is always true; you meant `if (x == 5)`.
> - Comparing floating-point numbers with `==` is unreliable (`0.1 + 0.2 == 0.3` is false); compare with a tolerance: `fabs(a - b) < 1e-9`.
> - In Pascal, a `;` before `else` is a syntax error, because `if ... then ... else ...` is one statement.

## Multi-way decision

### Definition

A **multi-way decision** chooses **one of several** alternatives. There are two forms:

1. the **else-if chain** (a sequence of two-way decisions), which can test **any conditions**, including ranges;
2. the **switch (case) statement**, which compares **one integer expression** against **constant** values.

### The else-if chain

```c
/* C */
int grade(int points) {
    if (points >= 85)      return 5;
    else if (points >= 70) return 4;
    else if (points >= 55) return 3;
    else if (points >= 40) return 2;
    else                   return 1;
}
```

The conditions are tested **from top to bottom** and the **first** true one wins; the rest are skipped. So the order matters: because the `>= 85` test comes first, the `>= 70` branch is reached only by points 70 to 84. The final `else` catches everything else (the default case). `grade(72)` = 4, `grade(85)` = 5, `grade(55)` = 3, `grade(39)` = 1.

### The switch statement

```c
/* C */
switch (expression) {        /* must be an integer type: int, char, enum */
    case CONST1:
        statements;
        break;               /* leave the switch */
    case CONST2:
    case CONST3:             /* several labels share one branch */
        statements;
        break;
    default:                 /* optional: no label matched */
        statements;
}
```

Rules in C:

- The expression and the labels must be **integers** (including `char` and `enum`); labels must be **constant** and **distinct**. No ranges, no strings, no doubles.
- Control jumps to the matching `case` label and then runs **all following statements** until a `break` (or the end of the switch). This is called **fall-through**.
- `default` is optional and can be anywhere; it runs when no label matches.

Other languages: Pascal's `case x of 1: ...; 2, 3: ...; else ... end` (the `else` part is a Turbo/Free Pascal extension) has **no fall-through** and allows lists and ranges (`1..5`). Java and C# also have switch (C# forbids accidental fall-through). Python 3.10+ has `match`/`case`; older Python uses `if`/`elif`/`else`.

> [!EXAMPLE] What does this print? (switch with fall-through)
> ```c
> /* C */
> int f(int n) {
>     int total = 0;
>     switch (n) {
>         case 1: total += 1;
>         case 2: total += 2;
>         case 3: total += 3; break;
>         case 4: total += 4;
>         default: total += 100;
>     }
>     return total;
> }
> /* printf("%d %d %d %d %d\n", f(1), f(2), f(3), f(4), f(7)); */
> ```
> Output: `6 5 3 104 100`
>
> | Call | Entry label | Statements executed | Result |
> |---|---|---|---|
> | `f(1)` | `case 1` | +1, +2, +3, break | 6 |
> | `f(2)` | `case 2` | +2, +3, break | 5 |
> | `f(3)` | `case 3` | +3, break | 3 |
> | `f(4)` | `case 4` | +4, falls into default +100 | 104 |
> | `f(7)` | `default` | +100 | 100 |

> [!EXAMPLE] Intentional fall-through: days in a month
> ```c
> /* C */
> int days_in_month(int month, int leap) {
>     switch (month) {
>         case 4: case 6: case 9: case 11:
>             return 30;
>         case 2:
>             return leap ? 29 : 28;
>         default:
>             return 31;
>     }
> }
> ```
> Several labels in a row share one branch. `return` leaves the function, so no `break` is needed.

```mermaid
flowchart TD
    S["switch on n"] --> C1{"n == 1?"}
    C1 -->|yes| A1["total += 1"]
    C1 -->|no| C2{"n == 2?"}
    A1 --> A2["total += 2"]
    C2 -->|yes| A2
    C2 -->|no| C3{"n == 3?"}
    A2 --> A3["total += 3"]
    C3 -->|yes| A3
    A3 --> BR["break: leave switch"]
    C3 -->|no| C4{"n == 4?"}
    C4 -->|yes| A4["total += 4"]
    C4 -->|no| D["default: total += 100"]
    A4 --> D
    D --> END["after switch"]
    BR --> END
```

> [!WATCH-OUT]
> - **Forgetting `break`** is the classic switch bug: execution falls into the next case.
> - `switch` cannot test **ranges or conditions** (`case points >= 85:` is illegal in C); use an else-if chain for that.
> - `switch` cannot compare **strings** in C (`case "yes":` is illegal); use `strcmp` in an else-if chain.
> - In an else-if chain, **order matters**: putting `if (points >= 40)` first would give every passing student a 2.
> - A missing final `else` / `default` means some inputs do nothing at all; decide whether that is intended.

## Loops

### Definition

A **loop** (iteration) repeats a statement, the **loop body**, while a condition holds. Each repetition is one **iteration**. Loops are classified by **where the condition is tested**:

| Kind | C | Pascal | Condition tested | Minimum runs |
|---|---|---|---|---|
| Pre-test (entry-controlled) | `while (cond) body` | `while cond do body` | **before** each iteration | 0 |
| Post-test (exit-controlled) | `do body while (cond);` | `repeat body until cond` | **after** each iteration | 1 |
| Counting | `for (init; cond; step) body` | `for i := 1 to n do body` | before each iteration | 0 |

Note: C's `do ... while` repeats **while** the condition is **true**; Pascal's `repeat ... until` repeats **until** the condition becomes true (it stops when the condition is true).

### The for loop

```c
/* C */
for (init; condition; step)
    body;
/* is equivalent to */
init;
while (condition) {
    body;
    step;
}
```

All three parts are optional: `for (;;)` is an **infinite loop** (as is `while (1)`). The loop variable keeps its last value after the loop if it was declared outside. Since C99 it can be declared inside: `for (int i = 0; i < n; i++)`, then it exists only inside the loop.

A Pascal `for` loop counts by exactly 1 (`to`) or -1 (`downto`), and the number of iterations is fixed when the loop starts. A C `for` loop is just a compact `while`, so anything can change during the loop.

### Loop control: break and continue

- `break` leaves the **innermost** loop (or switch) immediately.
- `continue` skips the rest of the current iteration and goes to the next one (in a `for` loop, the step expression still runs).

### Counting iterations

For `for (i = a; i < b; i += s)` with positive step `s`, the number of iterations is the number of values a, a + s, a + 2s, ... that are below b: that is ⌈(b − a) / s⌉ when b > a. For `i <= b` it is ⌊(b − a) / s⌋ + 1.

- `for (i = 0; i < n; i++)` runs **n** times (0 ... n−1).
- `for (i = 1; i <= n; i++)` runs **n** times (1 ... n).
- `for (i = 0; i <= n; i++)` runs **n + 1** times: the classic **off-by-one** error.

### Loop invariants (briefly)

A **loop invariant** is a statement that is true before the loop starts and after every iteration. It helps to prove that a loop is correct. For "find the maximum": *after processing elements 0 ... i−1, `max` is the largest of them*. When the loop ends with i = n, the invariant says `max` is the largest of all n elements. To prove a loop **terminates**, show that some quantity (for example n − i) decreases every iteration and cannot go below a bound.

> [!EXAMPLE] What does this print? (loop traces)
> ```c
> /* C */
> int i, sum = 0;
> for (i = 1; i <= 10; i += 3)
>     sum += i;
> printf("%d %d\n", sum, i);         /* 22 13 */
>
> int n = 100, steps = 0;
> while (n > 1) { n /= 2; steps++; }
> printf("%d %d\n", n, steps);       /* 1 6 */
>
> int k = 10;
> do { k++; } while (k < 5);
> printf("%d\n", k);                 /* 11 */
> ```
> **Trace 1**: i takes the values 1, 4, 7, 10 (each ≤ 10), so sum = 1 + 4 + 7 + 10 = 22. Then i becomes 13, the test 13 ≤ 10 fails and the loop stops: i = **13** after the loop.
>
> **Trace 2** (integer halving):
>
> | Iteration | n before | n after | steps |
> |---|---|---|---|
> | 1 | 100 | 50 | 1 |
> | 2 | 50 | 25 | 2 |
> | 3 | 25 | 12 | 3 |
> | 4 | 12 | 6 | 4 |
> | 5 | 6 | 3 | 5 |
> | 6 | 3 | 1 | 6 |
>
> Then `1 > 1` is false, so the loop ends.
>
> **Trace 3**: `do ... while` is a post-test loop, so the body runs **once** even though 10 < 5 is false from the start: k = 11. The same code with `while (k < 5) k++;` would leave k = 10.

> [!EXAMPLE] What does this print? (break, continue, nested loops)
> ```c
> /* C */
> int s = 0;
> for (int t = 1; t <= 10; t++) {
>     if (t % 2 == 0) continue;   /* skip even numbers */
>     if (t > 7) break;           /* stop completely after 7 */
>     s += t;
> }
> printf("%d\n", s);              /* 16 */
>
> int count = 0;
> for (int a = 0; a < 4; a++)
>     for (int b = a; b < 4; b++)
>         count++;
> printf("%d\n", count);          /* 10 */
> ```
> **First loop**: t = 1 → add (s = 1); 2 → skip; 3 → add (4); 4 → skip; 5 → add (9); 6 → skip; 7 → add (16); 8 → skip (it is even, so `continue` fires before the break test); 9 → 9 > 7, **break**. Result 16.
>
> **Nested loop**: for a = 0, b runs 0..3 (4 times); a = 1: 3 times; a = 2: 2 times; a = 3: once. Total 4 + 3 + 2 + 1 = 10.

> [!EXAMPLE] Maximum with an invariant, and a Pascal repeat-until loop
> ```c
> /* C */
> int a[] = {3, 8, 1, 6};
> int n = 4, max = a[0];
> /* invariant: max is the largest of a[0..i-1] */
> for (int i = 1; i < n; i++)
>     if (a[i] > max) max = a[i];
> printf("%d\n", max);            /* 8 */
> ```
> ```pascal
> { Pascal: post-test loop with repeat-until }
> i := 0;
> repeat
>   i := i + 1;
>   writeln(i)
> until i >= 3;     { prints 1, 2, 3; stops when the condition is TRUE }
> ```

> [!WATCH-OUT]
> - **Off-by-one**: `<` vs `<=` changes the count by one. Check the first and the last iteration explicitly.
> - **Semicolon after the header**: `for (i = 0; i < 5; i++);` has an **empty body**. The next line runs once, after the loop, with i = 5.
> - **Infinite loops**: forgetting to change the loop variable (`while (i < 10) sum += i;`), or a condition that can never become false. A `float` counter compared with `!=` (`for (x = 0; x != 1.0; x += 0.1)`) may never hit 1.0 exactly because of rounding.
> - `break` leaves only the **innermost** loop, not all nested loops.
> - `do ... while` needs a **semicolon** after the condition and always runs at least once; `while` may run zero times.
> - Do not confuse C `do-while` (continue while true) with Pascal `repeat-until` (stop when true): the conditions are logical opposites.

## Subprograms: functions and procedures

### Definition

A **subprogram** is a named, reusable block of code with its own local variables, which is **called** from other parts of the program and **returns** control to the caller when finished.

- A **function** computes and **returns a value**, and is used inside an expression: `y = square(x) + 1;`
- A **procedure** performs an action and **returns no value**; it is called as a statement: `print_report(data);`

In **Pascal** the two are different keywords: `function` and `procedure`. In **C** everything is a function; a procedure is a function with return type `void`. In Python every function returns something (`None` if there is no `return`).

**Why subprograms?** Decomposition (top-down design), **reuse** (write once, call many times), **abstraction** (callers need to know *what* it does, not *how*), easier testing and maintenance, and smaller programs.

### Parts of a subprogram

```c
/* C */
double average(const int a[], int n);    /* prototype (declaration): name, return type, parameter types */

double average(const int a[], int n)     /* header: return type, name, FORMAL parameters */
{                                        /* body */
    int sum = 0;                         /* local variable */
    for (int i = 0; i < n; i++)
        sum += a[i];
    return (double)sum / n;              /* return statement: ends the call, gives back the value */
}

/* call with ACTUAL parameters (arguments): */
int grades[] = {5, 4, 4, 3};
double avg = average(grades, 4);         /* 4.0 */
```

- **Formal parameters** are the names in the definition (`a`, `n`); they behave like local variables of the subprogram.
- **Actual parameters** (arguments) are the expressions given at the call (`grades`, `4`).
- Actuals are matched to formals **by position** in C and Pascal. Python also allows **keyword arguments** (`average(n=4, a=grades)`) and **default values** (`def f(x, y=0)`).
- The number and types of actual parameters must match the prototype; C converts types where possible (an `int` argument to a `double` parameter).
- A **prototype** lets the compiler check calls of a function defined later in the file or in another file.

### What happens at a call: the call stack

Each call creates an **activation record** (**stack frame**) on the **call stack**. It holds the parameters, the local variables, the **return address** (where to continue in the caller) and saved registers. When the subprogram returns, its frame is popped, and its local variables cease to exist. This is why local variables are "automatic" and why a function must never return the address of a local variable.

### Recursion

A subprogram is **recursive** if it calls itself (directly, or indirectly through other subprograms). Every recursive definition needs:

1. a **base case** that is answered without recursion, and
2. a **recursive case** that moves **closer to the base case**.

The classic example is the factorial: $n! = n \cdot (n-1)!$ with $0! = 1! = 1$.

```c
/* C */
long factorial(int n) {
    if (n <= 1) return 1;          /* base case */
    return n * factorial(n - 1);   /* recursive case */
}
/* factorial(5) = 120, factorial(10) = 3628800 */
```

Trace of `factorial(3)`: each call waits for the one below it; the results come back in reverse order.

```mermaid
flowchart TD
    M["main calls factorial(3)"] --> F3["frame n=3: return 3 * factorial(2)"]
    F3 --> F2["frame n=2: return 2 * factorial(1)"]
    F2 --> F1["frame n=1: base case, return 1"]
    F1 -. "returns 1" .-> R2["n=2 computes 2 * 1 = 2"]
    R2 -. "returns 2" .-> R3["n=3 computes 3 * 2 = 6"]
    R3 -. "returns 6" .-> M2["main receives 6"]
```

| Step | Call stack (top on the right) | Action |
|---|---|---|
| 1 | main, f(3) | 3 ≤ 1? no → needs f(2) |
| 2 | main, f(3), f(2) | 2 ≤ 1? no → needs f(1) |
| 3 | main, f(3), f(2), f(1) | base case → returns 1 |
| 4 | main, f(3), f(2) | 2 · 1 = 2 → returns 2 |
| 5 | main, f(3) | 3 · 2 = 6 → returns 6 |
| 6 | main | receives 6 |

**Recursion vs iteration.** Every recursive algorithm can be rewritten with loops (and a stack if needed). Recursion is often shorter and closer to the mathematical definition (trees, divide and conquer), but each call costs a stack frame: very deep recursion causes a **stack overflow**, and naive recursion can repeat work (the naive Fibonacci makes an exponential number of calls).

> [!EXAMPLE] What does this print? (recursion traces)
> ```c
> /* C */
> void f(int n) {
>     if (n == 0) return;
>     printf("%d ", n);    /* before the recursive call: on the way down */
>     f(n - 1);
>     printf("%d ", n);    /* after the recursive call: on the way back up */
> }
> int g(int n) {
>     if (n <= 1) return 1;
>     return n + g(n / 2);
> }
> int digitsum(int n) {
>     if (n < 10) return n;
>     return n % 10 + digitsum(n / 10);
> }
> /* f(3); prints: 3 2 1 1 2 3      g(10) = 18      digitsum(1234) = 10 */
> ```
> - **f(3)**: prints 3, calls f(2): prints 2, calls f(1): prints 1, calls f(0) which returns at once. Then f(1) prints 1, f(2) prints 2, f(3) prints 3. Output `3 2 1 1 2 3`. Statements before the recursive call run in the order of the calls; statements after it run in **reverse** order.
> - **g(10)** = 10 + g(5) = 10 + 5 + g(2) = 15 + 2 + g(1) = 17 + 1 = **18** (integer division: 5 / 2 = 2).
> - **digitsum(1234)** = 4 + digitsum(123) = 4 + 3 + digitsum(12) = 7 + 2 + digitsum(1) = 9 + 1 = **10**.

> [!EXAMPLE] Counting calls of naive Fibonacci
> ```c
> /* C */
> int calls = 0;
> int fib(int n) {
>     calls++;
>     if (n < 2) return n;
>     return fib(n - 1) + fib(n - 2);
> }
> ```
> `fib(4)` = 3 and makes **9** calls: fib(4) → fib(3), fib(2); fib(3) → fib(2), fib(1); each fib(2) → fib(1), fib(0). Counting the nodes of that call tree: 1 + 2 + 4 + 2 = 9. `fib(5)` makes 15 calls and `fib(6)` (= 8) makes 25. The call count C(n) = C(n−1) + C(n−2) + 1 grows exponentially, which is why the iterative version is preferred.

> [!WATCH-OUT]
> - **Missing or unreachable base case** → infinite recursion → stack overflow (the program crashes).
> - A function whose return type is not `void` must `return` a value on **every** path; falling off the end and using the result is undefined behaviour in C.
> - **Formal vs actual**: formal parameters are in the definition, actual parameters at the call. Exam questions often swap them.
> - Calling a function **before its prototype or definition** is an error in modern C.
> - Local variables of a function do not survive the call (unless `static`); never return a pointer to a local array.
> - A procedure (`void` function) cannot be used inside an expression: `x = print_report(d);` is a compile error.

## Parameter evaluation and parameter passing methods

### Evaluation of parameters

Before a subprogram starts, its **actual parameters must be evaluated** and bound to the formal parameters. Two questions matter:

1. **When** is an argument evaluated?
   - **Eager (strict, applicative-order) evaluation**: every argument is evaluated **once, before** the call. C, Pascal, Java, Python all do this.
   - **Lazy (normal-order) evaluation**: an argument is evaluated only **when** (and if) the subprogram uses it. This is the idea behind ALGOL 60's call by name and Haskell's lazy evaluation.
2. **In what order** are the arguments evaluated?
   - In **C and C++ the order is unspecified**. In `printf("%d\n", g() + h());` or `f(g(), h())` either `g` or `h` may run first, so if both print something, the output order is not guaranteed. `f(i++, i++)` is undefined behaviour.
   - **Java, C# and Python** guarantee **left-to-right** evaluation.

Argument evaluation also involves **type conversion** to the formal parameter's type (an `int` actual is converted to a `double` formal) and checking the **number** of arguments. C supports a **variable number of arguments** (variadic functions, declared with `...`, like `printf`).

### Parameter passing methods

The **semantic models** are: **in mode** (data flows from caller to subprogram), **out mode** (data flows back to the caller) and **in-out mode** (both). The implementation methods:

| Method | What is passed | Effect of changing the formal | Mode | Languages |
|---|---|---|---|---|
| **By value** | A **copy** of the actual's value | Only the copy changes; the caller's variable is unchanged | in | C (always), Pascal default, Java primitives |
| **By reference** | The **address** of the actual (the formal becomes an alias) | The caller's variable changes **immediately** | in-out | Pascal `var`, C++ `&`, Fortran; C emulates with pointers |
| **By result** | Nothing goes in; the formal is a local without an initial value | Its final value is **copied back** to the actual at return | out | Ada `out`, C# `out` |
| **By value-result** (copy-in copy-out) | A copy in; the final value copied back at return | The caller sees the change only **after** the return | in-out | Ada `in out` (for scalars), some Fortran compilers |
| **By name** | The **unevaluated expression** (re-evaluated at every use, in the caller's environment) | Depends on the expression; behaves like textual substitution | in-out | ALGOL 60 (also C macros behave similarly) |

### By value and by reference in C

**C passes every argument by value.** To let a function change the caller's variable, the caller passes the **address** of the variable (`&x`) and the function receives a **pointer** and works through it (`*p`). This **emulates** pass by reference: technically the pointer itself is still passed by value.

**Arrays** are the important special case: an array name used as an argument is converted to a **pointer to its first element**. So a function that receives an array **can modify the caller's elements**, and inside it `sizeof` gives the size of a pointer, not of the array (pass the length separately).

C++ has true references: `void swap(int &a, int &b)`. Pascal has `var` parameters: `procedure Swap(var a, b: integer);`.

**Python and Java (objects)** use **call by sharing** (pass object reference by value): the function receives a reference to the same object, so it can **mutate** a mutable object (append to a list), but **rebinding** the parameter (`lst = [0]`) does not affect the caller.

> [!EXAMPLE] What does this print? (the swap example)
> ```c
> /* C */
> #include <stdio.h>
> void swap_wrong(int a, int b) { int t = a; a = b; b = t; }      /* by value */
> void swap(int *a, int *b)     { int t = *a; *a = *b; *b = t; }  /* via pointers */
> void inc(int x)   { x = x + 1; }
> void incp(int *x) { *x = *x + 1; }
> void zero_first(int arr[]) { arr[0] = 0; }                      /* array -> pointer */
>
> int main(void) {
>     int x = 1, y = 2;
>     swap_wrong(x, y);
>     printf("%d %d\n", x, y);        /* 1 2 : only the copies were swapped */
>     swap(&x, &y);
>     printf("%d %d\n", x, y);        /* 2 1 : swapped through the addresses */
>     int a = 5;
>     inc(a);   printf("%d\n", a);    /* 5 */
>     incp(&a); printf("%d\n", a);    /* 6 */
>     int v[3] = {7, 8, 9};
>     zero_first(v);
>     printf("%d %d %d\n", v[0], v[1], v[2]);   /* 0 8 9 */
>     return 0;
> }
> ```
> `swap_wrong` gets copies of 1 and 2 in its own stack frame; swapping them does not touch `main`'s variables. `swap` gets the addresses of `x` and `y`, and `*a = *b` writes into `main`'s memory. The array `v` was passed as a pointer to its first element, so `zero_first` changed the caller's array.
>
> The same swap in Pascal with reference parameters:
> ```pascal
> { Pascal }
> procedure Swap(var a, b: integer);   { var = pass by reference }
> var t: integer;
> begin
>   t := a; a := b; b := t
> end;
> ```

> [!EXAMPLE] One procedure, four passing methods (aliasing)
> Pseudocode: `procedure p(x, y) { x := x + 1; y := y + 1; }`, with `a := 1` and the call `p(a, a)`. What is `a` afterwards?
>
> | Method | What happens | Final a |
> |---|---|---|
> | By value | x and y are copies (both 1) and change to 2; nothing is copied back | **1** |
> | By reference | x and y are both **aliases of a**: a becomes 2, then 3 | **3** |
> | By value-result | x = 1, y = 1 are copied in; both become 2; at return 2 is copied back to a (twice) | **2** |
> | By result | x and y start without a value, so `x + 1` reads an undefined value | undefined |
>
> The by-reference result can be checked in C with pointers:
> ```c
> /* C */
> void twice(int *x, int *y) { *x = *x + 1; *y = *y + 1; }
> int z = 1;
> twice(&z, &z);
> printf("%d\n", z);      /* 3 */
> ```
> **Aliasing** (two names for one location) is exactly where reference and value-result give different answers.

> [!EXAMPLE] Call by name vs call by reference
> Pseudocode (indexes from 1): `i := 1; a[1] := 10; a[2] := 20;` and
> `procedure q(x) { i := i + 1; x := x + 5; }`, called as `q(a[i])`.
>
> - **By value**: x is a copy of 10, the array does not change: a = (10, 20).
> - **By reference**: the address of `a[1]` is fixed **at the call**, so `a[1]` becomes 15: a = (15, 20).
> - **By name**: `x` is replaced by the text `a[i]`, re-evaluated at each use. When `x := x + 5` runs, i is already 2, so it means `a[2] := a[2] + 5`: a = (10, 25).
>
> Call by name is powerful (Jensen's device) but confusing and slow (each use re-evaluates a "thunk"), which is why later languages dropped it.

> [!EXAMPLE] Python: call by sharing
> ```python
> # Python
> def change(lst, n):
>     lst.append(4)    # mutates the caller's list object
>     n = n + 1        # rebinds the local name only
>     lst = [0]        # rebinds the local name only
>
> nums = [1, 2, 3]
> k = 10
> change(nums, k)
> print(nums, k)       # [1, 2, 3, 4] 10
> ```

> [!WATCH-OUT]
> - **C has only pass by value.** Passing a pointer *simulates* pass by reference; do not say "C passes by reference".
> - **Arrays in C look like pass by reference** because the array decays to a pointer: the callee can change the elements. Use `const int a[]` to promise not to change them.
> - Forgetting `&` in a call to a pointer parameter (`swap(x, y)` instead of `swap(&x, &y)`) or to `scanf` is a classic bug.
> - **Value-result and reference differ only with aliasing** (or when the caller's variable is read during the call). Without aliasing they give the same final values.
> - The **order of argument evaluation in C is unspecified**; do not write code whose output depends on it.
> - By reference requires an actual parameter that has an address (a variable); you cannot pass the literal `5` to a Pascal `var` parameter.

## Input/output and file management

### Streams

In C, all I/O goes through **streams**: sequences of bytes connected to a device or a file, used through a `FILE *` pointer declared in `<stdio.h>`. Three streams are opened automatically when a program starts:

| Stream | Meaning | Default device | Used by |
|---|---|---|---|
| `stdin` | standard input | keyboard | `scanf`, `getchar`, `fgets(..., stdin)` |
| `stdout` | standard output | screen | `printf`, `putchar`, `puts` |
| `stderr` | standard error | screen (unbuffered) | `fprintf(stderr, ...)`, `perror` |

The operating system can **redirect** them: `./prog < in.txt > out.txt` reads from a file and writes to a file; error messages on `stderr` still appear on the screen. That is why errors should go to `stderr`.

### Formatted console I/O

`printf(format, args...)` prints; `scanf(format, addresses...)` reads. The **format string** contains **conversion specifiers**:

| Specifier | Type | Example output |
|---|---|---|
| `%d`, `%i` | `int` (decimal) | `42` |
| `%u` | `unsigned int` | `42` |
| `%ld`, `%lld` | `long`, `long long` | `42` |
| `%f` | `double` in `printf` (`float` in `scanf`; use `%lf` for `double` in `scanf`) | `3.141593` |
| `%.2f` | 2 decimals | `3.14` |
| `%e` | scientific notation | `1.234568e+04` |
| `%c` | `char` | `A` |
| `%s` | string (`char *`) | `hello` |
| `%x`, `%o` | hexadecimal, octal | `ff`, `10` |
| `%p` | pointer (address) | `0x7ffd...` |
| `%zu` | `size_t` (result of `sizeof`) | `4` |
| `%%` | a literal percent sign | `%` |

Width and flags: `%5d` right-aligns in 5 columns, `%-5d` left-aligns, `%05d` pads with zeros, `%8.3f` uses 8 columns with 3 decimals.

`scanf` needs the **address** of each variable (`&x`), because it must store into it: pass by reference through a pointer. (Arrays, such as a `char name[20]`, are already addresses: `scanf("%19s", name);`.) `scanf` **returns the number of items successfully read**, or `EOF` at end of input; check it.

> [!EXAMPLE] What does this print? (format specifiers)
> ```c
> /* C */
> printf("[%5d][%-5d][%05d][%.2f][%8.3f]\n", 42, 42, 42, 3.14159, 3.14159);
> printf("[%c][%s][%x][%o][%e][%%]\n", 'A', "hi", 255, 8, 12345.678);
> ```
> Output:
> ```text
> [   42][42   ][00042][3.14][   3.142]
> [A][hi][ff][10][1.234568e+04][%]
> ```
> 255 in hexadecimal is `ff`; 8 in octal is `10`; `%.2f` rounds 3.14159 to `3.14`; `%8.3f` gives `3.142` padded to 8 characters with three spaces.

### File management

Working with a file always follows the same pattern: **open → check → read/write → close**.

```c
/* C */
FILE *fp = fopen("name.txt", "r");   /* open: returns NULL on failure */
if (fp == NULL) { perror("name.txt"); return 1; }
/* ... read or write ... */
fclose(fp);                          /* close: flushes buffers, frees the handle */
```

`fopen` modes:

| Mode | Meaning | If the file exists | If it does not exist |
|---|---|---|---|
| `"r"` | read | read from the start | **fails** (returns `NULL`) |
| `"w"` | write | **truncated** (contents erased) | created |
| `"a"` | append | writes go to the end | created |
| `"r+"` | read and write | kept, start at the beginning | fails |
| `"w+"` | read and write | truncated | created |
| `"a+"` | read and append | kept, writes go to the end | created |

Add `b` for **binary** mode: `"rb"`, `"wb"`, `"ab"`, `"r+b"`.

| Function | Purpose |
|---|---|
| `fprintf(fp, fmt, ...)` / `fscanf(fp, fmt, ...)` | formatted write / read (like printf/scanf on a file) |
| `fputs(s, fp)` / `fgets(buf, size, fp)` | write a string / read one line (at most size−1 chars, keeps the `'\n'`, returns `NULL` at end of file) |
| `fputc(c, fp)` / `fgetc(fp)` | write / read one character (`fgetc` returns `EOF` at the end) |
| `fwrite(ptr, size, count, fp)` / `fread(ptr, size, count, fp)` | write / read `count` blocks of `size` bytes (binary); return the number of blocks transferred |
| `fseek(fp, offset, origin)` | move the file position; origin is `SEEK_SET` (start), `SEEK_CUR` (current), `SEEK_END` (end) |
| `ftell(fp)` / `rewind(fp)` | current position in bytes / back to the start |
| `feof(fp)` / `ferror(fp)` | was end of file / an error reached by the last operation? |
| `fclose(fp)` | close the file |

**Text vs binary files.**

- A **text file** stores characters (human-readable, lines ended by `'\n'`); numbers are written as digit characters with `fprintf`. Portable and readable, but larger and needs conversion.
- A **binary file** stores the **raw bytes** of the data as in memory, with `fwrite`/`fread`. Compact and fast, exact for doubles, but not human-readable and not portable between machines with different type sizes or byte order.

**Sequential vs random (direct) access.**

- **Sequential access**: read or write from the beginning to the end, in order (typical for text files).
- **Random access**: jump directly to any position with `fseek` (typical for binary files of fixed-size records: record k starts at byte k · sizeof(record)).

> [!EXAMPLE] Writing and reading a text file
> ```c
> /* C */
> #include <stdio.h>
> int main(void) {
>     FILE *fp = fopen("numbers.txt", "w");
>     if (fp == NULL) { perror("numbers.txt"); return 1; }
>     for (int i = 1; i <= 3; i++)
>         fprintf(fp, "%d\n", i * 10);       /* writes 10, 20, 30 on three lines */
>     fclose(fp);
>
>     fp = fopen("numbers.txt", "r");
>     if (fp == NULL) { perror("numbers.txt"); return 1; }
>     int x, sum = 0;
>     while (fscanf(fp, "%d", &x) == 1)      /* stop when no number could be read */
>         sum += x;
>     fclose(fp);
>     printf("sum=%d\n", sum);
>     return 0;
> }
> ```
> Output: `sum=60`. The loop is controlled by the **return value of `fscanf`**, which is 1 while a number is read and `EOF` at the end of the file.

> [!EXAMPLE] Binary file with random access
> ```c
> /* C */
> int data[5] = {11, 22, 33, 44, 55};
> FILE *fp = fopen("data.bin", "wb");
> if (fp == NULL) return 1;
> size_t written = fwrite(data, sizeof(int), 5, fp);   /* 5 blocks */
> fclose(fp);
>
> fp = fopen("data.bin", "rb");
> if (fp == NULL) return 1;
> fseek(fp, 0, SEEK_END);
> long size = ftell(fp);                    /* file size in bytes */
> int value;
> fseek(fp, 3 * sizeof(int), SEEK_SET);     /* jump to element index 3 */
> fread(&value, sizeof(int), 1, fp);
> fclose(fp);
> printf("%zu %ld %d\n", written, size, value);
> ```
> Output (4-byte `int`): `5 20 44`. Five ints of 4 bytes give a 20-byte file. Element index 3 starts at byte 3 · 4 = 12, and contains 44. We read it directly, without reading the first three elements: that is random access.

> [!EXAMPLE] Reading lines, and appending
> ```c
> /* C */
> char line[100];
> FILE *fp = fopen("names.txt", "w");
> fputs("Anna\nBence\n", fp);
> fclose(fp);
>
> fp = fopen("names.txt", "r");
> int n = 0;
> while (fgets(line, sizeof line, fp) != NULL) {
>     n++;
>     printf("%d: %s", n, line);   /* line already ends with '\n' */
> }
> fclose(fp);
>
> fp = fopen("names.txt", "a");    /* "a" keeps the old contents */
> fputs("Csilla\n", fp);
> fclose(fp);
> ```
> Output: `1: Anna` and `2: Bence`. After the append the file has 3 lines. Had we opened it with `"w"` the second time, it would contain only `Csilla`.

> [!WATCH-OUT]
> - **Always check `fopen` for `NULL`** (missing file, no permission, wrong path). Using a `NULL` pointer crashes the program.
> - **`"w"` erases** an existing file. Use `"a"` to add to the end.
> - **The `while (!feof(fp))` trap**: `feof` becomes true only **after** a read has failed. The loop below reads the file `1 2 3` and prints **9**, not 6, because the last failed `fscanf` leaves `x` = 3, which is added again:
>   ```c
>   while (!feof(fp)) { fscanf(fp, "%d", &x); sum += x; }   /* WRONG */
>   ```
>   Control the loop with the return value of the read function instead: `while (fscanf(fp, "%d", &x) == 1)`, `while (fgets(...) != NULL)`, `while ((c = fgetc(fp)) != EOF)`.
> - `fgetc` returns an `int`, not a `char`, so that `EOF` (usually -1) can be told apart from every real character. Store it in an `int`.
> - Forgetting `&` in `scanf("%d", x)` is undefined behaviour; `scanf("%s", name)` with no width can overflow the buffer; `gets` is so unsafe it was removed from C11.
> - Forgetting `fclose` can lose data still in the output buffer and leaks file handles.

## Exception handling

### Definition

An **exception** is an unusual event, detected at run time, that prevents the normal continuation of the program: division by zero, a file that cannot be opened, running out of memory, an invalid index, bad user input. **Exception handling** is the set of language mechanisms for **detecting** such events, **transferring control** to code that deals with them (the **handler**), and **cleaning up** resources.

**Intuition.** Without exception handling, every call must be followed by an `if` that checks for errors, and the normal logic drowns in error checks. Exception handling separates the "happy path" from the error handling.

### Error handling in C: return codes and errno

C has **no built-in exception mechanism**. The conventions are:

1. **Special return values**: `fopen` returns `NULL`, `malloc` returns `NULL`, `scanf` returns fewer items than requested or `EOF`, many functions return -1 or a non-zero error code. The caller must check.
2. **`errno`** (from `<errno.h>`): a global error number set by library functions on failure (for example `ENOENT` = no such file). `perror("msg")` prints the message plus the description of `errno` to `stderr`; `strerror(errno)` returns the description as a string.
3. **Status parameters**: return a status code and deliver the real result through a pointer parameter.
4. **Exit status**: `return 1;` from `main` or `exit(EXIT_FAILURE)` reports failure to the operating system.
5. (Advanced: `setjmp`/`longjmp` can jump out of nested calls, a primitive form of exception, and `assert` stops the program when a condition the programmer believes always holds is false.)

```c
/* C */
#include <stdio.h>
int main(void) {
    FILE *fp = fopen("missing.txt", "r");
    if (fp == NULL) {
        perror("missing.txt");     /* stderr: missing.txt: No such file or directory */
        return 1;                  /* non-zero exit status = failure */
    }
    fclose(fp);
    return 0;
}
```

### Exception handling in C++, Java and Python

Modern languages provide structured exception handling with these parts:

| Part | C++ | Java | Python | Meaning |
|---|---|---|---|---|
| Protected block | `try { }` | `try { }` | `try:` | code that may fail |
| Signal an error | `throw` | `throw` | `raise` | create and **throw** an exception object |
| Handler | `catch (T e)` | `catch (T e)` | `except T as e:` | runs if an exception of type T (or a subtype) was thrown |
| Always runs | (no `finally`; destructors / RAII) | `finally { }` | `finally:` | cleanup, runs whether or not an exception occurred |
| Runs if no exception | | | `else:` | Python only |

**How it works.**

1. When an exception is **thrown (raised)**, normal execution stops immediately; the rest of the `try` block is skipped.
2. The handlers of the enclosing `try` are checked **in order**; the **first** one whose type matches (the same class or a superclass) runs.
3. If no handler matches in this subprogram, the subprogram is **terminated** and the exception **propagates** to its caller, and so on up the **call stack** (stack unwinding).
4. If it reaches the top (`main`) without being handled, the program terminates with an error message.
5. The `finally` block runs in every case, even after a `return` in the `try`.

**Custom exceptions** are classes derived from the language's exception base class (`Exception` in Python and Java, `std::exception` in C++), so that callers can catch exactly the errors of your module. Java also distinguishes **checked** exceptions (must be declared with `throws` or caught, e.g. `IOException`) from **unchecked** ones (`RuntimeException` subclasses such as `ArithmeticException`, `NullPointerException`).

> [!EXAMPLE] What does this print? (try / except / else / finally in Python)
> ```python
> # Python
> def f(x):
>     try:
>         print("start")
>         r = 10 // x
>         print("result", r)
>     except ZeroDivisionError:
>         print("division by zero")
>     else:
>         print("no error")
>     finally:
>         print("cleanup")
>
> f(2)
> f(0)
> ```
> Output:
> ```text
> start
> result 5
> no error
> cleanup
> start
> division by zero
> cleanup
> ```
> For `f(2)` no exception occurs: the `try` block finishes, then `else`, then `finally`. For `f(0)` the division raises `ZeroDivisionError`, so `print("result", r)` is **skipped**, the matching `except` runs, then `finally`. `finally` runs both times.

> [!EXAMPLE] What does this print? (propagation through the call stack)
> ```python
> # Python
> def c():
>     print("c starts")
>     raise ValueError("bad value")
>     print("c ends")          # never runs
>
> def b():
>     print("b starts")
>     c()                      # no handler here: b is terminated too
>     print("b ends")          # never runs
>
> def a():
>     try:
>         b()
>     except ValueError as e:
>         print("a caught:", e)
>     print("a ends")
>
> a()
> ```
> Output: `b starts`, `c starts`, `a caught: bad value`, `a ends`. The exception leaves `c`, then `b` (neither has a handler, so their remaining lines never run), and is caught in `a`, after which `a` continues normally.

```mermaid
flowchart TD
    A["a: try block calls b"] --> B["b calls c"]
    B --> C["c: raise ValueError"]
    C -->|"no handler in c"| B2["c terminated, back to b"]
    B2 -->|"no handler in b"| A2["b terminated, back to a"]
    A2 --> H["a: except ValueError runs"]
    H --> N["a continues after try"]
```

> [!EXAMPLE] C++ throw/catch and a custom Python exception
> ```cpp
> // C++
> #include <iostream>
> #include <stdexcept>
> double divide(double a, double b) {
>     if (b == 0) throw std::invalid_argument("division by zero");
>     return a / b;
> }
> int main() {
>     try {
>         std::cout << divide(10, 4) << "\n";     // 2.5
>         std::cout << divide(1, 0) << "\n";      // throws
>         std::cout << "not reached\n";
>     } catch (const std::invalid_argument &e) {
>         std::cout << "caught: " << e.what() << "\n";
>     }
>     std::cout << "done\n";
>     return 0;
> }
> ```
> Output: `2.5`, `caught: division by zero`, `done`.
>
> ```python
> # Python
> class InsufficientFunds(Exception):     # custom exception
>     pass
>
> def withdraw(balance, amount):
>     if amount > balance:
>         raise InsufficientFunds(f"need {amount - balance} more")
>     return balance - amount
>
> try:
>     withdraw(100, 150)
> except InsufficientFunds as e:
>     print("error:", e)                  # error: need 50 more
> ```

> [!EXAMPLE] The C way: status codes
> ```c
> /* C */
> /* Returns 0 on success, -1 on error; the result goes through a pointer. */
> int safe_div(int a, int b, int *result) {
>     if (b == 0) return -1;
>     *result = a / b;
>     return 0;
> }
>
> int r;
> if (safe_div(17, 5, &r) == 0) printf("17/5 = %d\n", r);          /* 17/5 = 3 */
> if (safe_div(1, 0, &r) != 0) fprintf(stderr, "error: division by zero\n");
> ```
> The error is reported through the **return value**, and the caller must remember to check it. Nothing forces the check; that is the main weakness compared with exceptions, which cannot be silently ignored.

> [!WATCH-OUT]
> - **C has no try/catch.** Do not write `try` in a C answer; describe return codes, `errno`, `perror` and checking every call.
> - **Order of handlers matters**: put specific exception types before general ones. A `catch (Exception e)` (Java) or bare `except Exception` placed first would catch everything and the specific handlers would never run.
> - **Swallowing exceptions** (an empty `catch {}` or `except: pass`) hides bugs. Handle, log, or re-throw.
> - `finally` runs even when the `try` block executes `return`; it is the place for cleanup (closing files), not for normal logic.
> - Exceptions are for **exceptional** situations, not for normal control flow (do not use them to leave a loop).
> - Integer division by zero in C is **undefined behaviour**, not an exception that can be caught; you must test the divisor first.

## Cheat sheet

### Paradigm and structure

- Procedural = imperative statements grouped into procedures; data separate from code.
- Top-down design = stepwise refinement (Wirth). Böhm–Jacopini: **sequence, selection, iteration** suffice.
- Build: preprocessor → compiler → assembler → linker. Errors: compile-time, link-time, run-time, logic.

### Types, variables, constants

| Simple | Composite |
|---|---|
| integer, real, char, boolean, enumeration | array, string, record (`struct`), union, pointer, file |

- Sizes are implementation-defined (typically char 1, short 2, int 4, long 8 on 64-bit Linux, double 8).
- Static typing = checked at compile time; strong typing = no silent unsafe conversions. C: static, weak.
- Variable attributes: **name, address, value, type, scope, lifetime**.
- Storage: automatic (stack, block), static (whole run), dynamic (heap, `malloc`/`free`).
- Constants: literals, `const`, `#define` (text substitution, parenthesise macro arguments), `enum`.

### Operators (C, high → low)

postfix `() [] -> . ++ --` → unary `! ~ ++ -- + - * & sizeof (type)` (R→L) → `* / %` → `+ -` → `<< >>` → `< <= > >=` → `== !=` → `&` → `^` → `|` → `&&` → `||` → `?:` (R→L) → `= += ...` (R→L) → `,`

- Integer division truncates toward zero; `a % b` has the sign of `a`; `(a/b)*b + a%b == a`.
- `&&`, `||` short-circuit. `i++` gives the old value, `++i` the new one.
- `x op= e` means `x = x op (e)`. `==` binds tighter than `&`, `^`, `|`.
- Operand evaluation order mostly unspecified; modifying a variable twice in one expression is undefined.

### Control structures

| Structure | C | Pascal |
|---|---|---|
| Two-way | `if (c) s1; else s2;` | `if c then s1 else s2` |
| Multi-way | `else if` chain; `switch` (integer constants, fall-through without `break`) | `case x of ... end` (no fall-through) |
| Pre-test loop (0+ runs) | `while (c) s;` | `while c do s` |
| Post-test loop (1+ runs) | `do s; while (c);` (repeat while true) | `repeat s until c` (repeat until true) |
| Counting loop | `for (init; c; step) s;` | `for i := a to b do s` |

- Dangling else: `else` pairs with the **nearest unmatched `if`**.
- `break` leaves the innermost loop/switch; `continue` jumps to the next iteration.
- `for (i = 0; i < n; i++)` → n runs; `i <= n` → n + 1 runs.

### Subprograms and parameters

- Function returns a value (used in expressions); procedure does not (`void` in C).
- Formal = in the definition; actual = at the call. Matched by position.
- Each call pushes a stack frame (parameters, locals, return address).
- Recursion = base case + recursive case moving toward it. factorial(5) = 120.

| Method | Passes | Caller sees changes? |
|---|---|---|
| By value | copy | no |
| By reference | address (alias) | yes, immediately |
| By result | nothing in, copy out | yes, at return |
| By value-result | copy in, copy out | yes, at return |
| By name | unevaluated expression | re-evaluated at each use |

- C: always by value; emulate reference with pointers (`swap(&x, &y)`); arrays decay to pointers.
- Pascal `var` and C++ `&` = by reference. Python/Java objects = call by sharing.
- C argument evaluation order is unspecified; Java/Python left to right.

### I/O and files

- Streams `stdin`, `stdout`, `stderr`. `printf("%d %f %c %s %x %%")`; `scanf("%d", &x)` returns items read.
- `fopen(name, mode)` → `NULL` on failure. Modes `r` (must exist), `w` (truncate/create), `a` (append/create), `+` read and write, `b` binary.
- Text: `fprintf`, `fscanf`, `fgets`, `fputs`, `fgetc`. Binary: `fwrite`, `fread`. Position: `fseek` (`SEEK_SET`, `SEEK_CUR`, `SEEK_END`), `ftell`, `rewind`. Always `fclose`.
- Loop on the read function's return value, not on `feof`.

### Exceptions

- C: return codes, `NULL`, `errno`, `perror`, `strerror`, exit status.
- C++/Java/Python: `try` → `throw`/`raise` → `catch`/`except` (first matching type) → `finally` (always). Unhandled exceptions propagate up the call stack.
- Custom exceptions derive from `Exception` / `std::exception`. Java: checked vs unchecked.

## How it's asked in the exam

The exam is oral or written. The examiner typically asks for definitions, wants a small code example for each, and often gives a short program to trace. Typical questions:

1. **"What is procedural programming? What are its basic control structures?"** Define it (imperative statements organised into procedures), mention top-down design / stepwise refinement, and state the structured programming theorem: sequence, selection, iteration. Draw the three flowcharts.
2. **"Classify the data types."** Simple (integer, real, character, boolean, enumeration) vs composite (array, string, record, pointer). Mention that sizes are implementation-defined, and explain static/dynamic and strong/weak typing with implicit and explicit conversion.
3. **"What is a variable? What is a constant?"** List the attributes (name, address, value, type, scope, lifetime); explain storage classes; show `const`, `#define` and literals.
4. **"Explain expressions, operators and precedence."** Operator groups, arity, the precedence table, associativity, short-circuit evaluation, then a worked expression such as `2 + 3 * 4 - 6 / 4` (= 13).
5. **"What is the difference between two-way and multi-way decisions?"** `if`/`else` (and the dangling else), the else-if chain and `switch` with `break` and fall-through.
6. **"Compare the loops."** Pre-test vs post-test vs counting; minimum number of iterations; `break`/`continue`; a loop-count question.
7. **"Function vs procedure; formal vs actual parameters."** Define, give a C (or Pascal) example, explain the call stack and recursion (factorial trace).
8. **"Explain the parameter passing methods."** Value, reference, result, value-result, name, with the swap example and how C emulates reference with pointers.
9. **"How do you handle files?"** Open (modes) → check `NULL` → read/write (text vs binary, sequential vs random access) → close.
10. **"What is exception handling?"** C error codes and `errno` vs `try`/`catch`/`finally`, propagation, custom exceptions.
11. **"What does this program print?"** Integer division, precedence, `++`, short circuit, switch fall-through, loop traces, recursion, pass by value vs pointer.

### How to structure an answer

- **Definition** in one or two precise sentences.
- **Intuition**: why the concept exists, what problem it solves.
- **Code example** (a few lines of C, labelled), with its output.
- **Pitfalls**: the classic mistake for that concept (missing `break`, `=` vs `==`, off-by-one, `feof` loop).
- **Comparison** with another language when it helps (Pascal `var`, `repeat-until`, Python `try`/`except`).

> [!EXAM-TIP]
> For "what does this print?" questions, **trace with a table**: one column per variable, one row per step (or per loop iteration / recursive call). Write down the value after each statement. Check specifically for: integer division and `%`, prefix vs postfix `++`, short-circuited operands, a missing `break`, the loop variable's value **after** the loop, and whether a function received a copy or a pointer.

> [!EXAM-TIP]
> When asked about parameter passing, always give the **swap** example: by value it does not swap, by reference (Pascal `var`, C++ `&`, C pointers) it does. Then add the aliasing example `p(a, a)` to show how reference and value-result differ. Examiners like hearing the precise statement "C passes everything by value; pointers emulate pass by reference".

> [!EXAM-TIP]
> If an expression modifies the same variable twice (`i = i++ + 1`) or depends on the order of argument evaluation in C, the correct answer is "**undefined** (or unspecified) behaviour", not a number. Saying so shows real understanding.

## Summary

- **Procedural programming** is imperative programming organised into **procedures**; programs are designed **top-down by stepwise refinement**, and by the **structured programming theorem** every algorithm needs only **sequence, selection and iteration**. C programs are preprocessed, compiled, assembled and linked; execution starts in `main`.
- **Data types** define values, operations and representation: **simple** (integer, real, char, boolean, enumeration) and **composite** (array, string, record/struct, union, pointer). C type **sizes are implementation-defined**. C is **statically** and fairly **weakly** typed; conversions are **implicit** (promotion, truncation on assignment) or **explicit** (casts).
- A **variable** has a name, address, value, type, **scope** (where visible) and **lifetime** (automatic, static or dynamic heap storage). **Constants** are literals, `const` variables, `#define` macros (text substitution) and enumeration constants.
- **Expressions** combine operands and operators (arithmetic, relational, logical, bitwise, assignment, increment). **Precedence** and **associativity** decide grouping; integer `/` truncates toward zero and `%` follows the dividend; `&&`/`||` **short-circuit**; side effects plus unspecified evaluation order can give **undefined behaviour**.
- **Statements**: declaration, assignment, compound block, empty statement, selection, iteration, jumps. **Two-way decision**: `if`/`else`, with the **dangling else** rule (else pairs with the nearest unmatched if). **Multi-way decision**: else-if chain (any conditions, first true wins) or `switch` (integer constants, **fall-through** until `break`).
- **Loops**: pre-test `while` (0+ runs), post-test `do-while` / Pascal `repeat-until` (1+ runs), counting `for`; `break`, `continue`; watch for off-by-one and infinite loops; **invariants** help prove correctness.
- **Subprograms**: **functions** return a value, **procedures** do not; **formal** parameters are in the definition, **actual** parameters at the call; each call has a **stack frame**; **recursion** needs a base case.
- **Parameters** are evaluated before the call (eager), in unspecified order in C. Passing methods: **by value** (copy), **by reference** (alias; Pascal `var`, C++ `&`, emulated in C with pointers), **by result**, **by value-result** (copy in/out) and **by name** (re-evaluated expression). C always passes by value; arrays decay to pointers.
- **I/O** uses streams (`stdin`, `stdout`, `stderr`) with `printf`/`scanf` format specifiers. **Files**: `fopen` (modes r/w/a/+/b) → check `NULL` → `fprintf`/`fscanf`/`fgets` (text) or `fwrite`/`fread` (binary) → `fclose`; **sequential** vs **random** access with `fseek`; loop on read results, not `feof`.
- **Exception handling**: C uses return codes, `NULL`, `errno` and `perror`; C++/Java/Python use `try`, `throw`/`raise`, `catch`/`except` and `finally`, with **propagation** up the call stack and **custom exception** classes.
