# ER modelling, normalization and SQL

## Overview and key terms

This topic covers the whole path of **database design**, from an idea to a working database:

1. **Conceptual design.** We describe the real world with the **Entity-Relationship (ER) model**: things (entities), their properties (attributes) and the connections between them (relationships). The result is an **ER diagram**.
2. **Logical design.** We **transform the ER diagram into relations** (tables) with primary keys and foreign keys.
3. **Quality check.** We look for **redundancy** (the same fact stored many times). We use **functional dependencies** and **normal forms** (1NF, 2NF, 3NF, BCNF) to find bad tables, and we **decompose** them into better ones.
4. **Implementation.** We create and use the database with **SQL** (Structured Query Language).

Why does it matter? A badly designed database stores the same fact many times. Then an update changes one copy but not the others, and the data becomes inconsistent. Good design prevents this. It also makes queries simpler and keeps the data correct with constraints.

The exam text asks for: the ER model, the classification of relationships, the kinds of attributes (atomic, composite, single-valued, multi-valued, derived), ER diagrams and their transformation into relations, redundancy, decomposition, functional dependency, normal forms and SQL statements. Every one of these has its own section below.

### Key terms

| Term | Meaning |
|---|---|
| Entity | A "thing" of the real world that we want to store data about and that can be told apart from other things (a student, a course). |
| Entity set (entity type) | The collection of all entities of the same kind (all students). Drawn as a rectangle. |
| Attribute | A property of an entity or a relationship (name, credits, grade). |
| Key attribute | An attribute (or set of attributes) whose value identifies each entity uniquely. |
| Weak entity | An entity that has no key of its own; it is identified only together with an owner entity. |
| Relationship | An association between two or more entities (a student *enrolls in* a course). |
| Degree | The number of entity sets taking part in a relationship (unary, binary, ternary). |
| Cardinality ratio | The maximum number of relationship instances an entity can take part in: 1:1, 1:N, M:N. |
| Participation | Whether every entity must take part in the relationship (total) or not (partial). |
| Relation | A table: a set of tuples (rows) over a fixed set of attributes (columns). |
| Superkey | A set of attributes whose values are unique for every row. |
| Candidate key | A minimal superkey: no attribute can be removed from it. |
| Primary key (PK) | The candidate key chosen to identify rows. |
| Foreign key (FK) | Attributes that refer to the primary key of another (or the same) table. |
| Prime attribute | An attribute that belongs to at least one candidate key. |
| Functional dependency (FD) | $X \to Y$: rows that agree on $X$ must agree on $Y$. |
| Redundancy | The same fact is stored more than once. |
| Anomaly | A problem with insert, update or delete caused by redundancy. |
| Decomposition | Splitting one relation into several smaller ones. |
| Normal form | A rule that a relation satisfies (1NF, 2NF, 3NF, BCNF, 4NF); higher forms mean less redundancy. |
| SQL | The standard language of relational databases: DDL, DML, DCL, TCL and queries. |

### The running example

Most examples in this lesson use one small **university database**:

- A **department** has an id, a name and a building.
- A **student** has an id, a name and a year of study; each student majors in one department.
- A **course** has an id, a title and credits; each course is offered by one department.
- Students **enroll** in courses and get a **grade** (1 to 5).

> [!NOTE]
> The lesson uses the textbook terminology of Elmasri and Navathe (*Fundamentals of Database Systems*) and Chen's original ER notation. Some courses use slightly different words (for example "entity type" instead of "entity set"); the meaning is the same.

## Entities and attributes

### Entities and entity sets

**Definition.** An **entity** is an object of the real world that exists independently and can be distinguished from other objects. It can be physical (a student, a car, a room) or conceptual (a course, a bank account, a job). An **entity set** (or **entity type**) is the collection of entities that share the same attributes, for example all students of the university.

**Intuition.** An entity set will later become a **table**, and each entity will become a **row** of that table. So when you look for entities in a text, look for the **nouns** that have their own data: "student", "course", "department".

### Strong and weak entities

A **strong (regular) entity set** has its own **key**: an attribute whose value is different for every entity (for example `student_id`).

A **weak entity set** has **no key of its own**. Its entities can be identified only together with the entity they belong to, called the **owner** (or identifying entity).

- The relationship that connects the weak entity to its owner is the **identifying relationship**.
- The weak entity has a **partial key** (also called a *discriminator*): an attribute that is unique only **within one owner**.
- The full identifier of a weak entity = **owner's key + partial key**.
- A weak entity always has **total participation** in its identifying relationship (it cannot exist without its owner).

> [!EXAMPLE] A weak entity: rooms in buildings
> Room numbers repeat across buildings: building "IK" has room 101, and building "GTK" also has room 101. So `room_no` alone does not identify a room.
>
> - Owner (strong entity): **BUILDING** with key `building_code`.
> - Weak entity: **ROOM** with partial key `room_no` and attribute `capacity`.
> - Identifying relationship: **CONTAINS** (BUILDING 1 : N ROOM, ROOM has total participation).
> - A room is identified by (`building_code`, `room_no`), for example (IK, 101) and (GTK, 101) are two different rooms.
>
> Other classic weak entities: an employee's DEPENDENT (identified by employee + dependent's name), an ORDER_LINE (identified by order + line number), an installment of a loan.

### Kinds of attributes

An **attribute** is a property that describes an entity (or a relationship). Each attribute has a **domain**: the set of allowed values (for example, grades are integers 1 to 5). Attributes are classified in three independent ways.

**1. Simple (atomic) vs. composite**

- A **simple** or **atomic** attribute cannot be divided into meaningful smaller parts: `credits`, `year`, `grade`.
- A **composite** attribute is made of smaller parts that have their own meaning: `name` = (`first_name`, `last_name`); `address` = (`street`, `city`, `zip_code`). Composite attributes can be nested (`street` = (`street_name`, `house_no`)).

**2. Single-valued vs. multi-valued**

- A **single-valued** attribute has exactly one value for each entity: a student has one `birth_date`.
- A **multi-valued** attribute can have several values for the same entity: a student can have several `email` addresses or `phone` numbers; a course can have several `keywords`.

**3. Stored vs. derived**

- A **stored** attribute is saved in the database: `birth_date`.
- A **derived** attribute can be **calculated** from other data, so it does not need to be stored: `age` (from `birth_date` and today's date), `number_of_students` of a course (by counting enrollments), `total_price` of an order.

**Key attributes.** A **key attribute** has a unique value for each entity of the set, so it identifies the entity: `student_id`, `course_id`, `isbn`. A key can be **composite** (made of several attributes). In Chen notation the key attribute's name is **underlined**; the partial key of a weak entity is underlined with a **dashed** line.

**NULL values.** An attribute may have no value: the value is unknown (a phone number we do not know yet) or does not apply (a "maiden name" for someone who never married). Databases store this as **NULL**.

### Chen notation symbols for entities and attributes

| Concept | Chen symbol |
|---|---|
| Strong entity set | Rectangle |
| Weak entity set | Double rectangle |
| Simple (atomic) attribute | Ellipse (oval) connected to its entity |
| Key attribute | Ellipse with the name **underlined** |
| Partial key of a weak entity | Ellipse with a **dashed underline** |
| Composite attribute | Ellipse connected to further ellipses (its components) |
| Multi-valued attribute | **Double ellipse** |
| Derived attribute | **Dashed ellipse** |

> [!EXAMPLE] Classifying the attributes of STUDENT
> STUDENT has: `student_id`, `name` (first name, last name), `birth_date`, `age`, `emails`, `year`.
>
> | Attribute | Atomic or composite | Single- or multi-valued | Stored or derived | Chen symbol |
> |---|---|---|---|---|
> | `student_id` | atomic | single | stored | ellipse, underlined (key) |
> | `name` | composite (first, last) | single | stored | ellipse with two sub-ellipses |
> | `birth_date` | atomic | single | stored | ellipse |
> | `age` | atomic | single | **derived** from `birth_date` | dashed ellipse |
> | `emails` | atomic | **multi-valued** | stored | double ellipse |
> | `year` | atomic | single | stored | ellipse |
>
> Note that the three classifications are independent: `emails` is atomic *and* multi-valued; `age` is atomic, single-valued *and* derived.

> [!WATCH-OUT] Common mistakes with entities and attributes
> - **Composite is not multi-valued.** A composite attribute has *one* value made of *several parts* (one address = street + city). A multi-valued attribute has *several values* of the same kind (three phone numbers). An attribute can even be both (several addresses, each composite); Elmasri calls these *complex attributes*.
> - **Do not store derived attributes** without a reason. If you store `age`, it becomes wrong next year. Compute it in a query or a view.
> - **A weak entity is not "an entity with few attributes".** It is weak only because it has no key of its own and depends on an owner for identification.
> - **The partial key is not a key.** `room_no` is unique only inside one building.
> - A thing that has its own attributes and is connected to several other things is usually an **entity**, not an attribute. If "department" has a name, a building and a head, model it as an entity, not as a text attribute of STUDENT.

## Relationships and their classification

### Definition and intuition

**Definition.** A **relationship** is an association among entities, for example *Anna ENROLLS IN Databases*. A **relationship set** (relationship type) is the set of all such associations of the same kind. In Chen notation a relationship set is a **diamond** connected by lines to the entity sets that take part in it. The entity sets play **roles** in the relationship (in SUPERVISES, one lecturer plays the role "supervisor" and the other "supervisee").

**Intuition.** Entities are the **nouns** of the requirements text; relationships are the **verbs** that connect them: a student *enrolls in* a course, a department *offers* a course, a lecturer *heads* a department.

Relationships are classified by three main properties: **degree**, **cardinality ratio** and **participation**. In addition, a relationship can be **identifying** (it identifies a weak entity) or regular, and it can have its own **attributes**.

### Degree

The **degree** of a relationship is the number of entity sets that take part in it.

| Degree | Name | Example |
|---|---|---|
| 1 | **Unary** or **recursive** | LECTURER *mentors* LECTURER; EMPLOYEE *supervises* EMPLOYEE; COURSE *is a prerequisite of* COURSE |
| 2 | **Binary** (the most common) | STUDENT *enrolls in* COURSE |
| 3 | **Ternary** | LECTURER *teaches* COURSE *in* ROOM; SUPPLIER *supplies* PART *to* PROJECT |
| n | **n-ary** | rare in practice |

In a **recursive** relationship the same entity set appears twice, in different **roles**. Role names are essential here: "supervisor" and "subordinate".

A ternary relationship is **not** always the same as three binary relationships. "Supplier S supplies part P to project J" says more than "S supplies P", "P is used in J" and "S works for J" together: from the three binary facts we cannot tell which supplier delivered which part to which project.

### Cardinality ratio

The **cardinality ratio** of a binary relationship gives the **maximum** number of relationship instances an entity can take part in.

| Ratio | Meaning | Example |
|---|---|---|
| **1:1** (one-to-one) | One A is related to at most one B, and one B to at most one A. | LECTURER *heads* DEPARTMENT (a department has one head; a lecturer heads at most one department) |
| **1:N** (one-to-many) | One A can be related to many Bs, but each B to at most one A. | DEPARTMENT *offers* COURSE (a course belongs to one department) |
| **M:N** (many-to-many) | One A can be related to many Bs, and one B to many As. | STUDENT *enrolls in* COURSE |

In Chen notation the ratio is written as `1`, `N` or `M` on the lines next to the diamond.

### Participation (existence dependency)

The **participation constraint** gives the **minimum**: must every entity take part in the relationship?

- **Total participation** (mandatory, existence dependency): **every** entity of the set takes part at least once. Drawn as a **double line** between the entity and the diamond. Example: every COURSE must be offered by some department.
- **Partial participation** (optional): some entities may not take part. Drawn as a **single line**. Example: not every LECTURER heads a department.

Cardinality ratio (maximum) and participation (minimum) together are called the **structural constraints**. They can also be written in **(min, max) notation**: for example STUDENT (1, N) in ENROLLS means every student enrolls in at least one and possibly many courses.

### Relationship attributes

A relationship can have its **own attributes**: facts that describe the *association*, not either entity alone. `grade` belongs to ENROLLS: it is not a property of the student (who has many grades) or of the course (which gives many grades), but of the pair (student, course). `start_date` can belong to HEADS.

> [!EXAMPLE] Classifying the relationships of the university
> | Relationship | Degree | Ratio | Participation | Notes |
> |---|---|---|---|---|
> | STUDENT *majors in* DEPARTMENT | binary | N:1 | student total, department partial | every student has a major; a new department may have no students yet |
> | DEPARTMENT *offers* COURSE | binary | 1:N | course total, department partial | |
> | LECTURER *works for* DEPARTMENT | binary | N:1 | lecturer total | |
> | LECTURER *heads* DEPARTMENT | binary | 1:1 | department total, lecturer partial | attribute `start_date` |
> | STUDENT *enrolls in* COURSE | binary | M:N | both partial | attribute `grade` |
> | LECTURER *mentors* LECTURER | unary (recursive) | 1:N | partial | roles: mentor, mentee |
> | BUILDING *contains* ROOM | binary, **identifying** | 1:N | room total | ROOM is weak |
> | LECTURER *teaches* COURSE *in* ROOM | ternary | M:N:P | partial | |
>
> How do we decide the ratio of *majors in*? Ask the question twice. "How many departments can one student major in?" One. "How many students can one department have?" Many. So it is N:1 (many students, one department).

> [!WATCH-OUT] Common mistakes with relationships
> - **Ask the cardinality question in both directions.** Checking only one direction is the most common error. "A student takes many courses" alone does not tell you whether the relationship is 1:N or M:N.
> - **Cardinality ratio and participation are different things.** 1:N is about the *maximum*; total/partial is about the *minimum*. A 1:N relationship can have total, partial, or mixed participation.
> - **Place relationship attributes correctly.** If you put `grade` on STUDENT, a student could only have one grade in total.
> - **A recursive relationship is still binary in structure** (two roles) even though only one entity set is involved; its degree is 1 because one entity set participates. (Convention note: Elmasri and Navathe count the two roles and call it a binary relationship; other textbooks call it unary. Both mean the same thing.)
> - **Do not replace a ternary relationship by three binary ones** unless you have checked that no information is lost.

## ER diagrams: notation and the running example

### Chen notation

Chen's original notation (1976) is the one most textbooks and exams use:

| Element | Symbol |
|---|---|
| Entity set | Rectangle |
| Weak entity set | Double rectangle |
| Relationship set | Diamond |
| Identifying relationship | Double diamond |
| Attribute | Ellipse |
| Key attribute | Ellipse with underlined name |
| Partial key | Ellipse with dashed underline |
| Multi-valued attribute | Double ellipse |
| Derived attribute | Dashed ellipse |
| Composite attribute | Ellipse with its component ellipses attached |
| Total participation | Double line from entity to diamond |
| Partial participation | Single line |
| Cardinality ratio | `1`, `N`, `M` written on the lines |

### Crow's foot notation

Many tools (and the diagram below) use **crow's foot** notation. There are no diamonds: a relationship is a line between two rectangles, and the line ends show the minimum and maximum.

| Line end | Meaning |
|---|---|
| `\|\|` | exactly one (min 1, max 1) |
| `o\|` | zero or one (min 0, max 1) |
| `}\|` or `\|{` | one or more (min 1, max many) |
| `}o` or `o{` | zero or more (min 0, max many) |

The "o" means the minimum is 0 (partial participation); a bar as the inner symbol means the minimum is 1 (total). The "crow's foot" (three lines) means "many".

### The running example as a diagram

```mermaid
erDiagram
    DEPARTMENT ||--o{ STUDENT : "has major"
    DEPARTMENT ||--o{ COURSE : offers
    DEPARTMENT ||--|{ LECTURER : employs
    DEPARTMENT |o--|| LECTURER : "headed by"
    STUDENT }o--o{ COURSE : "enrolls in"
    LECTURER |o--o{ LECTURER : mentors
    BUILDING ||--|{ ROOM : contains
    DEPARTMENT {
        string dept_id PK
        string name
        string building
    }
    STUDENT {
        string student_id PK
        string first_name
        string last_name
        date birth_date
        int year
    }
    COURSE {
        string course_id PK
        string title
        int credits
    }
    LECTURER {
        string lecturer_id PK
        string name
        int salary
    }
    BUILDING {
        string building_code PK
        string address
    }
    ROOM {
        string room_no
        int capacity
    }
```

Reading the diagram: `DEPARTMENT ||--o{ STUDENT` means each student has exactly one department, and a department has zero or more students. `STUDENT }o--o{ COURSE` is the M:N enrollment. `DEPARTMENT |o--|| LECTURER : "headed by"` means a department has exactly one head (the `||` next to LECTURER), and a lecturer heads zero or one department (the `|o` next to DEPARTMENT): a 1:1 relationship. `LECTURER |o--o{ LECTURER` is the recursive *mentors* relationship.

Crow's foot diagrams usually cannot show multi-valued or derived attributes, relationship attributes on M:N lines, or weak entities directly. That is one reason exams still ask for Chen notation.

> [!EXAMPLE] Drawing a Chen diagram for "enrolls in" (described in words)
> - Draw a rectangle **STUDENT** and a rectangle **COURSE**.
> - Between them draw a diamond **ENROLLS_IN**. Write `M` on the student side and `N` on the course side.
> - Attach an ellipse **grade** to the **diamond** (it is a relationship attribute).
> - Attach ellipses to STUDENT: <u>student_id</u> (underlined), **name** with two sub-ellipses *first_name* and *last_name*, **birth_date**, a **dashed** ellipse *age*, a **double** ellipse *email*.
> - For the weak entity: a **double rectangle** ROOM, a **double diamond** CONTAINS, a **double line** from ROOM to CONTAINS (total participation), and `room_no` with a dashed underline.

> [!WATCH-OUT] Notation pitfalls
> - In Chen notation the `1` and `N` on the lines are easy to put on the wrong side. Read "DEPARTMENT 1 — OFFERS — N COURSE" as "one department offers N courses".
> - In crow's foot notation the symbol next to an entity describes **how many of that entity** relate to one entity on the other side. `DEPARTMENT ||--o{ STUDENT`: the `o{` near STUDENT says "zero or many students per department".
> - Do not mix the two notations in one exam diagram. Say which notation you use.

## Transforming ER diagrams into relations

### The mapping algorithm

The standard algorithm (Elmasri and Navathe) has seven steps. Primary keys are underlined in textbooks; here we mark them with **PK** and foreign keys with **FK**.

**Step 1: Strong entity sets.** For each strong entity set create a relation with all its **simple** attributes. For a **composite** attribute include only its **simple components** (`first_name`, `last_name`, not `name`). Choose one key as the **primary key**. Derived attributes are normally not stored.

**Step 2: Weak entity sets.** Create a relation with the weak entity's attributes **plus the primary key of the owner as a foreign key**. The primary key is **owner's key + partial key**. Usually `ON DELETE CASCADE` is used: deleting the owner deletes its weak entities.

**Step 3: Binary 1:1 relationships.** Three options:
- *Foreign key approach* (preferred): put the primary key of one side as a foreign key into the other. Choose the side with **total participation** to receive the FK (so the FK is never NULL). Add `UNIQUE` to keep it 1:1. Relationship attributes go into the same relation.
- *Merged relation*: if **both** sides have total participation, merge the two entity sets into one table.
- *Cross-reference*: a separate relation with both keys (rarely used).

**Step 4: Binary 1:N relationships.** Put the primary key of the **"1" side** as a foreign key into the relation of the **"N" side**. Relationship attributes also go to the N side. A **recursive 1:N** relationship becomes a foreign key that refers to the **same** table (`mentor_id` references `lecturer`).

**Step 5: Binary M:N relationships.** Create a **new relation** (a "junction", "bridge" or "associative" table). It contains the primary keys of both sides as foreign keys; **together they form the primary key**. Relationship attributes go into this new relation.

**Step 6: Multi-valued attributes.** Create a **new relation** with the multi-valued attribute and the primary key of the owner (as FK). The primary key is **both** together.

**Step 7: n-ary relationships (n > 2).** Create a **new relation** with the primary keys of **all** participating entity sets as foreign keys, plus the relationship's attributes. The primary key is usually the combination of all the foreign keys (if a participant has cardinality 1, its key can be left out of the PK).

```mermaid
flowchart TD
    A["ER diagram"] --> B["1. Strong entity: table, simple attributes, PK"]
    B --> C["2. Weak entity: table, PK = owner key + partial key"]
    C --> D["3. 1:1: FK on the total-participation side, UNIQUE"]
    D --> E["4. 1:N: FK on the N side"]
    E --> F["5. M:N: new table, PK = both FKs"]
    F --> G["6. Multi-valued attribute: new table"]
    G --> H["7. n-ary relationship: new table with all FKs"]
    H --> I["Relational schema"]
```

> [!EXAMPLE] Mapping the university ER diagram step by step
> **Step 1 (strong entities):**
> - DEPARTMENT(**dept_id** PK, name, building)
> - STUDENT(**student_id** PK, first_name, last_name, birth_date, year) — `name` is composite, so we store its parts; `age` is derived, so we do not store it.
> - COURSE(**course_id** PK, title, credits)
> - LECTURER(**lecturer_id** PK, name, salary)
> - BUILDING(**building_code** PK, address)
>
> **Step 2 (weak entity):**
> - ROOM(**building_code** PK, FK → BUILDING; **room_no** PK; capacity)
>
> **Step 3 (1:1 HEADS, department total):** add to DEPARTMENT the attributes `head_id` (FK → LECTURER, NOT NULL, UNIQUE) and `head_start_date`. We put the FK on DEPARTMENT because every department has a head; if we put it on LECTURER, most lecturers would have NULL there.
>
> **Step 4 (1:N):**
> - *majors in*: add `dept_id` (FK → DEPARTMENT) to STUDENT.
> - *offers*: add `dept_id` (FK → DEPARTMENT) to COURSE.
> - *works for*: add `dept_id` (FK → DEPARTMENT) to LECTURER.
> - *mentors* (recursive): add `mentor_id` (FK → LECTURER) to LECTURER.
>
> **Step 5 (M:N ENROLLS IN):**
> - ENROLLMENT(**student_id** PK, FK → STUDENT; **course_id** PK, FK → COURSE; grade)
>
> **Step 6 (multi-valued `email`):**
> - STUDENT_EMAIL(**student_id** PK, FK → STUDENT; **email** PK)
>
> **Step 7 (ternary TEACHES):**
> - TEACHES(**lecturer_id**, **course_id**, **building_code**, **room_no** — all four together are the PK; `lecturer_id` FK → LECTURER, `course_id` FK → COURSE, (`building_code`, `room_no`) FK → ROOM)
>
> **Result:** 9 relations: DEPARTMENT, STUDENT, COURSE, LECTURER, BUILDING, ROOM, ENROLLMENT, STUDENT_EMAIL, TEACHES.

### Summary table

| ER construct | Relational construct |
|---|---|
| Strong entity set | Relation with its own PK |
| Weak entity set | Relation; PK = owner PK + partial key; FK to owner |
| 1:1 relationship | FK (UNIQUE) on one side, preferably the total side; or merge |
| 1:N relationship | FK on the N side |
| M:N relationship | New relation; PK = the two FKs |
| n-ary relationship | New relation; PK = all FKs (usually) |
| Relationship attribute | Goes where the relationship goes (N side, or the new relation) |
| Simple attribute | Column |
| Composite attribute | One column per simple component |
| Multi-valued attribute | New relation; PK = owner PK + the value |
| Derived attribute | Usually not stored (computed in a query or view) |
| Recursive 1:N | FK referring to the same relation |

> [!WATCH-OUT] Mapping mistakes
> - **Putting the FK on the "1" side of a 1:N relationship.** DEPARTMENT cannot have a `student_id` column, because one department has many students and a cell holds one value. The FK always goes on the **N** side.
> - **Mapping an M:N relationship with a single FK.** It is impossible; M:N always needs a new relation.
> - **Forgetting the owner key in a weak entity's PK.** `room_no` alone is not unique.
> - **Keeping a multi-valued attribute as one column** (e.g. `emails = 'a@x.hu, b@y.hu'`). This violates 1NF.
> - **Forgetting relationship attributes** such as `grade`; they belong in the M:N relation, not in STUDENT or COURSE.

## Redundancy, anomalies and decomposition

### Redundancy and anomalies

**Definition.** **Redundancy** means the same fact is stored in more than one place. Redundancy wastes space, but the real problem is that it causes **anomalies**: situations where inserting, updating or deleting data is difficult or leads to inconsistency.

Look at this badly designed table, which mixes students, departments and enrollments:

| student_id | name | dept_id | dept_name | course_id | grade |
|---|---|---|---|---|---|
| S1 | Anna | D1 | Informatics | C1 | 5 |
| S1 | Anna | D1 | Informatics | C2 | 4 |
| S2 | Bence | D1 | Informatics | C1 | 3 |
| S3 | Csilla | D2 | Economics | C3 | 5 |

The name "Informatics" appears three times; Anna's name twice.

| Anomaly | What goes wrong | In the table above |
|---|---|---|
| **Update anomaly** | A fact stored many times must be changed everywhere; if one copy is missed, the data becomes inconsistent. | Renaming D1 to "Computer Science" requires changing 3 rows. If only 2 are changed, D1 has two names. |
| **Insertion anomaly** | We cannot insert one fact without another unrelated fact. | We cannot record a new department D3 "Mathematics" until some student of D3 enrolls in a course (the key `(student_id, course_id)` cannot be NULL). |
| **Deletion anomaly** | Deleting one fact accidentally deletes another. | If Csilla's only enrollment is deleted, we also lose the fact that D2 is called "Economics". |

### Decomposition

**Definition.** A **decomposition** of a relation $R$ replaces it by relations $R_1, R_2, \dots, R_n$ whose attributes together cover all attributes of $R$. The original data is recovered by **joining** the parts (natural join on the common attributes).

**Intuition.** Each table should describe **one thing**. Split the mixed table into STUDENT(student_id, name, dept_id), DEPARTMENT(dept_id, dept_name) and ENROLLMENT(student_id, course_id, grade). Now each fact is stored once, and all three anomalies disappear.

A good decomposition has two properties:

**1. Lossless join (non-additive join).** Joining the parts gives back **exactly** the original relation, with no extra (**spurious**) tuples. This property is **mandatory**.

*Test for a decomposition into two relations* $R_1$ and $R_2$: the decomposition is lossless if and only if the common attributes functionally determine all attributes of at least one side:

$$
(R_1 \cap R_2) \to (R_1 - R_2) \quad \text{or} \quad (R_1 \cap R_2) \to (R_2 - R_1)
$$

In simple words: **the common attributes must be a (super)key of at least one of the two parts.**

**2. Dependency preservation.** Every functional dependency of the original relation can be checked **inside one of the parts** (or follows from the dependencies that can be checked inside the parts). Formally, $(F_1 \cup F_2 \cup \dots \cup F_n)^+ = F^+$, where $F_i$ is the set of dependencies of $F^+$ that use only attributes of $R_i$. This property is **desirable**; without it, checking a constraint needs a join.

> [!EXAMPLE] A lossless and a lossy decomposition
> **Lossless.** STUDENT_DEPT(student_id, name, dept_id, dept_name) with FDs `student_id → name, dept_id` and `dept_id → dept_name`.
> Decompose into $R_1$ = (student_id, name, dept_id) and $R_2$ = (dept_id, dept_name).
> - Common attributes: $R_1 \cap R_2$ = {dept_id}.
> - $R_2 - R_1$ = {dept_name}. Does dept_id → dept_name hold? **Yes.** So dept_id is a key of $R_2$, and the decomposition is **lossless**.
> - Dependency preservation: `student_id → name, dept_id` lives in $R_1$; `dept_id → dept_name` lives in $R_2$. Both are **preserved**.
>
> **Lossy.** ENROLLMENT(student_id, course_id, grade) with rows (S1, C1, 5) and (S3, C3, 5). Decompose into $R_1$ = (student_id, grade) and $R_2$ = (course_id, grade).
>
> | $R_1$: student_id | grade |
> |---|---|
> | S1 | 5 |
> | S3 | 5 |
>
> | $R_2$: course_id | grade |
> |---|---|
> | C1 | 5 |
> | C3 | 5 |
>
> Joining on `grade` gives 4 rows: (S1, C1, 5), (S1, C3, 5), (S3, C1, 5), (S3, C3, 5). Two of them are **spurious**: S1 never took C3. The common attribute `grade` is not a key of either part, so the test fails. Note: a lossy join gives **more** rows, not fewer; the "loss" is a loss of information (we can no longer tell which rows are true).

> [!WATCH-OUT] Decomposition pitfalls
> - **"Lossy" means extra rows, not missing rows.** The natural join of the parts always contains all original rows; the danger is spurious rows.
> - **Lossless is required; dependency preservation is "nice to have".** BCNF decomposition is always lossless but sometimes cannot preserve all dependencies; 3NF synthesis can always achieve both.
> - **Do not over-decompose.** Splitting STUDENT(student_id, name, year) into (student_id, name) and (student_id, year) is lossless but gains nothing and adds joins.
> - **Redundancy is not the same as a repeated value.** Two students with the grade 5 is not redundancy; the fact "D1 is called Informatics" stored three times is.

## Functional dependencies, closures and keys

### Definition

Let $X$ and $Y$ be sets of attributes of a relation $R$. The **functional dependency** $X \to Y$ ("$X$ functionally determines $Y$", "$Y$ depends on $X$") holds if **any two rows that have the same values for $X$ also have the same values for $Y$**.

- $X$ is the **determinant** (left-hand side), $Y$ the **dependent** (right-hand side).
- An FD is a statement about **all possible** valid data (a rule of the real world), not just about the rows that happen to be in the table today. A table instance can **disprove** an FD (two rows with equal $X$ but different $Y$), but it can never prove one.
- An FD is **trivial** if $Y \subseteq X$ (for example $AB \to A$); trivial FDs always hold.
- $Y$ is **fully functionally dependent** on $X$ if $X \to Y$ holds but $Y$ does not depend on any proper subset of $X$. Otherwise the dependency is **partial**.
- $X \to Z$ is **transitive** if $X \to Y$ and $Y \to Z$ hold (and $Y$ does not determine $X$, $Z \not\subseteq Y$).

**Intuition.** $X \to Y$ means "if you know $X$, you can look up exactly one $Y$". `student_id → name`: one student id, one name. But `name → student_id` does not hold: two students can be called Anna.

**Keys in terms of FDs.** $K$ is a **superkey** of $R$ if $K \to R$ (all attributes). $K$ is a **candidate key** if it is a superkey and no proper subset of it is a superkey.

### Armstrong's axioms

From a set $F$ of FDs, other FDs follow. Armstrong's axioms are inference rules that are **sound** (they derive only valid FDs) and **complete** (they derive all FDs that follow from $F$). The set of all FDs that follow is the **closure** $F^+$.

| Rule | Statement |
|---|---|
| **Reflexivity** | If $Y \subseteq X$, then $X \to Y$. |
| **Augmentation** | If $X \to Y$, then $XZ \to YZ$. |
| **Transitivity** | If $X \to Y$ and $Y \to Z$, then $X \to Z$. |

Derived rules (provable from the three axioms):

| Rule | Statement |
|---|---|
| **Union** (additivity) | If $X \to Y$ and $X \to Z$, then $X \to YZ$. |
| **Decomposition** (projectivity) | If $X \to YZ$, then $X \to Y$ and $X \to Z$. |
| **Pseudotransitivity** | If $X \to Y$ and $WY \to Z$, then $WX \to Z$. |

Proof of the union rule: from $X \to Y$, augment with $X$: $X \to XY$. From $X \to Z$, augment with $Y$: $XY \to YZ$. By transitivity $X \to YZ$.

> [!WATCH-OUT] You cannot split the left side
> The decomposition rule works only on the **right** side. From $AB \to C$ you **cannot** conclude $A \to C$. Example: (student_id, course_id) → grade holds, but student_id → grade does not.

### Attribute closure

The **closure** of an attribute set $X$ under $F$, written $X^+$, is the set of **all attributes that $X$ determines**. Algorithm:

1. Start with $X^+ := X$.
2. Repeat: for every FD $Y \to Z$ in $F$, if $Y \subseteq X^+$, add $Z$ to $X^+$.
3. Stop when a full pass adds nothing new.

Uses of the closure:
- **Is $X \to Y$ implied by $F$?** Yes exactly when $Y \subseteq X^+$.
- **Is $X$ a superkey?** Yes exactly when $X^+$ contains all attributes of $R$.

> [!EXAMPLE] Computing a closure and the key
> $R(A, B, C, D, E)$ with $F = \{A \to B,\ B \to C,\ CD \to E\}$. Compute $\{A, D\}^+$.
>
> | Step | FD used | Why it fires | $X^+$ |
> |---|---|---|---|
> | start | — | — | {A, D} |
> | 1 | $A \to B$ | A is in $X^+$ | {A, B, D} |
> | 2 | $B \to C$ | B is in $X^+$ | {A, B, C, D} |
> | 3 | $CD \to E$ | C and D are in $X^+$ | {A, B, C, D, E} |
>
> $\{A, D\}^+$ contains every attribute, so AD is a **superkey**. Is it minimal? $A^+ = \{A, B, C\}$ and $D^+ = \{D\}$; neither is everything. So **AD is a candidate key**.
>
> Shortcut for finding all keys: an attribute that **never appears on a right-hand side** must be in **every** key (nothing can determine it). Here A and D never appear on the right, so every key contains AD, and since AD is already a key, it is the **only** candidate key.

> [!EXAMPLE] A relation with several candidate keys
> $R(A, B, C, D, E)$ with $F = \{A \to B,\ B \to C,\ CD \to E,\ E \to A\}$.
> - D is never on a right side, so D is in every key. $D^+ = \{D\}$, not a key.
> - Try D with one more attribute:
>   - $\{A,D\}^+$: A gives B, B gives C, CD gives E → {A, B, C, D, E}. Key.
>   - $\{B,D\}^+$: B gives C, CD gives E, E gives A → all. Key.
>   - $\{C,D\}^+$: CD gives E, E gives A, A gives B → all. Key.
>   - $\{D,E\}^+$: E gives A, A gives B, B gives C → all. Key.
> - Candidate keys: **AD, BD, CD, DE**. Every attribute is prime here.

### Minimal cover (briefly)

A **minimal (canonical) cover** of $F$ is an equivalent set of FDs where (1) every right side is a single attribute, (2) no left side has an extra attribute, and (3) no FD is redundant. It is used in the 3NF synthesis algorithm: one relation per FD group of the minimal cover, plus a relation containing a key if none does.

> [!WATCH-OUT] FD pitfalls
> - **FDs come from the meaning of the data**, not from one sample table. "In this table every name is unique" does not make name → student_id a valid FD.
> - **The direction matters.** student_id → dept_id is true; dept_id → student_id is false.
> - **A superkey is not automatically a candidate key**: {student_id, name} is a superkey but not minimal.
> - When computing a closure, **keep looping** until a whole pass adds nothing. An FD that could not fire in the first pass may fire later.

## Normal forms

### The idea

A **normal form** is a condition on a relation, defined with keys and FDs. Each higher normal form removes one kind of redundancy. They are nested: every BCNF relation is in 3NF, every 3NF relation is in 2NF, every 2NF relation is in 1NF.

```mermaid
flowchart LR
    U["Unnormalized"] --> N1["1NF: atomic values"]
    N1 --> N2["2NF: no partial dependency"]
    N2 --> N3["3NF: no transitive dependency"]
    N3 --> BC["BCNF: every determinant is a superkey"]
    BC --> N4["4NF: no multivalued dependency"]
```

### Definitions

**First normal form (1NF).** Every attribute value is **atomic**: no repeating groups, no lists, no nested tables, no composite values in one cell. (This is part of the definition of a relation.)

**Second normal form (2NF).** The relation is in 1NF and **every non-prime attribute is fully functionally dependent on every candidate key**. In other words, there is **no partial dependency**: no non-prime attribute depends on only a *part* of a candidate key. A relation whose candidate keys are all single attributes is automatically in 2NF.

**Third normal form (3NF).** The relation is in 2NF and **no non-prime attribute is transitively dependent on a candidate key**. The general definition (Zaniolo) is: for every non-trivial FD $X \to A$, **either $X$ is a superkey, or $A$ is a prime attribute**.

**Boyce-Codd normal form (BCNF).** For every non-trivial FD $X \to A$, **$X$ is a superkey**. In short: "every determinant is a (super)key". BCNF is stricter than 3NF: it removes the exception "or $A$ is prime".

**Fourth normal form (4NF), briefly.** It deals with **multivalued dependencies** (MVD) $X \twoheadrightarrow Y$: for one $X$ value there is a *set* of $Y$ values independent of the other attributes. Example: COURSE_INFO(course, lecturer, textbook), where a course's lecturers and its textbooks are independent lists; every lecturer must be stored with every textbook. A relation is in 4NF if it is in BCNF and for every non-trivial MVD $X \twoheadrightarrow Y$, $X$ is a superkey. Fix: split into (course, lecturer) and (course, textbook).

A memory aid for 1NF to 3NF: every non-key attribute must depend on **the key** (1NF), **the whole key** (2NF) **and nothing but the key** (3NF).

> [!EXAMPLE] Full normalization walkthrough
> **Unnormalized form.** A report of each student's courses, with a repeating group:
>
> | student_id | student_name | dept_id | dept_name | courses (course_id, title, credits, grade) |
> |---|---|---|---|---|
> | S1 | Anna | D1 | Informatics | (C1, Databases, 5, 5); (C2, Programming, 6, 4) |
> | S3 | Csilla | D2 | Economics | (C3, Microeconomics, 4, 5); (C1, Databases, 5, 2) |
>
> **Step 1: to 1NF.** Remove the repeating group: one row per (student, course).
>
> R(student_id, student_name, dept_id, dept_name, course_id, title, credits, grade)
>
> | student_id | student_name | dept_id | dept_name | course_id | title | credits | grade |
> |---|---|---|---|---|---|---|---|
> | S1 | Anna | D1 | Informatics | C1 | Databases | 5 | 5 |
> | S1 | Anna | D1 | Informatics | C2 | Programming | 6 | 4 |
> | S3 | Csilla | D2 | Economics | C3 | Microeconomics | 4 | 5 |
> | S3 | Csilla | D2 | Economics | C1 | Databases | 5 | 2 |
>
> **Find the FDs:**
> - FD1: student_id → student_name, dept_id
> - FD2: dept_id → dept_name
> - FD3: course_id → title, credits
> - FD4: student_id, course_id → grade
>
> **Find the key.** student_id and course_id never appear on a right side, so both are in every key. $\{\text{student\_id}, \text{course\_id}\}^+$: FD1 adds student_name, dept_id; FD2 adds dept_name; FD3 adds title, credits; FD4 adds grade → all attributes. Key = **(student_id, course_id)**. Prime attributes: student_id, course_id.
>
> **Step 2: to 2NF.** Partial dependencies (non-prime attributes depending on part of the key):
> - student_name, dept_id, dept_name depend on student_id alone (FD1, and FD2 via dept_id).
> - title, credits depend on course_id alone (FD3).
>
> Move each partial dependency to its own relation:
> - STUDENT(**student_id**, student_name, dept_id, dept_name)
> - COURSE(**course_id**, title, credits)
> - ENROLLMENT(**student_id**, **course_id**, grade)
>
> **Step 3: to 3NF.** In STUDENT, student_id → dept_id → dept_name is a **transitive** dependency (dept_id is not a key, dept_name is not prime). Split it:
> - STUDENT(**student_id**, student_name, dept_id FK)
> - DEPARTMENT(**dept_id**, dept_name)
>
> **Step 4: check BCNF.** In every final relation, the only non-trivial FDs have the key on the left:
>
> | Relation | Key | FDs | BCNF? |
> |---|---|---|---|
> | STUDENT | student_id | student_id → student_name, dept_id | yes |
> | DEPARTMENT | dept_id | dept_id → dept_name | yes |
> | COURSE | course_id | course_id → title, credits | yes |
> | ENROLLMENT | (student_id, course_id) | student_id, course_id → grade | yes |
>
> Every split was on a determinant that became a key of one part, so every step was **lossless**, and every FD lives in one relation, so dependencies are **preserved**. The result is the same schema we got from the ER mapping, which is a good sign.

> [!EXAMPLE] A relation in 3NF but not in BCNF
> TEACHING(student, course, lecturer). Rules: each lecturer teaches exactly one course (lecturer → course); for each course, a student has exactly one lecturer (student, course → lecturer).
> - Candidate keys: {student, course} and {student, lecturer} (check: $\{\text{student}, \text{lecturer}\}^+$ = {student, lecturer, course}).
> - Prime attributes: student, course, lecturer (all of them).
> - FD lecturer → course: lecturer is **not a superkey**, so the relation is **not in BCNF**. But course is **prime**, so it **is in 3NF**.
> - BCNF decomposition: (lecturer, course) and (student, lecturer). Lossless: the common attribute lecturer is the key of (lecturer, course). But the FD student, course → lecturer cannot be checked inside either part, so it is **not dependency preserving**. This is the classic trade-off between 3NF and BCNF.

### Testing the normal form of a relation (recipe)

1. Find all **candidate keys** (use closures) and mark the **prime** attributes.
2. For each non-trivial FD $X \to A$:
   - $X$ is a superkey → fine for every normal form.
   - $X$ is a **proper part of a candidate key** and $A$ is non-prime → **partial** dependency → not 2NF.
   - $X$ is not a superkey, not part of a key, and $A$ is non-prime → **transitive** dependency → not 3NF.
   - $X$ is not a superkey but $A$ is prime → 3NF is fine, **BCNF violated**.
3. The highest normal form is the highest one with no violation.

> [!EXAM-TIP]
> When you are asked "what is the highest normal form of R?", always show three things in writing: (1) the candidate keys with a closure calculation, (2) the list of prime attributes, (3) each FD with the reason it does or does not violate 2NF, 3NF and BCNF. The reasoning earns the points, not just the final answer.

> [!WATCH-OUT] Normal form pitfalls
> - **2NF is only about composite keys.** If every candidate key has a single attribute, there can be no partial dependency, and the relation is automatically in 2NF.
> - **Check against every candidate key**, not just the chosen primary key. An attribute that is part of *any* key is prime.
> - **3NF does not mean "no FD between non-key attributes" in all cases**; the "A is prime" exception exists, and it is exactly where 3NF and BCNF differ.
> - **Higher is not always better in practice.** Data warehouses deliberately **denormalize** for faster reads. But for an exam design question, aim for 3NF/BCNF.

## SQL: defining and changing data

**SQL** (Structured Query Language) is the standard, declarative language of relational databases: you describe **what** you want, and the database decides **how** to get it. SQL statements are grouped into sublanguages:

| Group | Purpose | Statements |
|---|---|---|
| **DDL** – Data Definition Language | Define the structure (schema) | `CREATE`, `ALTER`, `DROP`, `TRUNCATE` |
| **DML** – Data Manipulation Language | Change the data | `INSERT`, `UPDATE`, `DELETE` |
| **DQL** – Data Query Language | Read the data | `SELECT` (often counted as part of DML) |
| **DCL** – Data Control Language | Permissions | `GRANT`, `REVOKE` |
| **TCL** – Transaction Control Language | Transactions | `COMMIT`, `ROLLBACK`, `SAVEPOINT` |

SQL keywords are case-insensitive; text values are in single quotes (`'Anna'`).

### DDL: CREATE TABLE and constraints

```sql
CREATE TABLE department (
    dept_id   CHAR(2)      PRIMARY KEY,
    name      VARCHAR(40)  NOT NULL UNIQUE,
    building  VARCHAR(20)
);

CREATE TABLE student (
    student_id CHAR(3)     PRIMARY KEY,
    name       VARCHAR(40) NOT NULL,
    dept_id    CHAR(2)     NOT NULL,
    year       INT         CHECK (year BETWEEN 1 AND 4),
    FOREIGN KEY (dept_id) REFERENCES department(dept_id)
);

CREATE TABLE course (
    course_id CHAR(2)     PRIMARY KEY,
    title     VARCHAR(60) NOT NULL,
    credits   INT         NOT NULL CHECK (credits > 0),
    dept_id   CHAR(2)     REFERENCES department(dept_id)
);

CREATE TABLE enrollment (
    student_id CHAR(3),
    course_id  CHAR(2),
    grade      INT CHECK (grade BETWEEN 1 AND 5),
    PRIMARY KEY (student_id, course_id),
    FOREIGN KEY (student_id) REFERENCES student(student_id) ON DELETE CASCADE,
    FOREIGN KEY (course_id)  REFERENCES course(course_id)
);
```

| Constraint | Meaning |
|---|---|
| `PRIMARY KEY` | Unique and NOT NULL; one per table (can be composite, like in `enrollment`). |
| `FOREIGN KEY ... REFERENCES` | The value must exist in the referenced table (**referential integrity**), or be NULL. |
| `NOT NULL` | The column must have a value. |
| `UNIQUE` | No two rows have the same value (NULLs are usually allowed). Used for alternative candidate keys. |
| `CHECK (condition)` | Every row must satisfy the condition. |
| `DEFAULT value` | Value used when an `INSERT` does not give one. |

**Referential actions** say what happens to referencing rows when a referenced row is deleted or its key is updated: `ON DELETE CASCADE` (delete them too), `ON DELETE SET NULL` (set the FK to NULL), `ON DELETE RESTRICT` / `NO ACTION` (refuse the delete, the default).

**Changing and removing structure:**

```sql
ALTER TABLE student ADD COLUMN email VARCHAR(80);
ALTER TABLE student DROP COLUMN email;
ALTER TABLE course ADD CONSTRAINT credits_max CHECK (credits <= 30);

DROP TABLE enrollment;      -- removes the table: structure and data
TRUNCATE TABLE enrollment;  -- removes all rows, keeps the table
```

### DML: INSERT, UPDATE, DELETE

```sql
INSERT INTO department (dept_id, name, building)
VALUES ('D1', 'Informatics', 'IK'),
       ('D2', 'Economics',   'GTK'),
       ('D3', 'Mathematics', 'TTK');

INSERT INTO student VALUES ('S1', 'Anna', 'D1', 2);

-- Every Economics student moves up one year
UPDATE student
SET year = year + 1
WHERE dept_id = 'D2';

-- Remove failed enrollments
DELETE FROM enrollment
WHERE grade = 1;
```

### DCL: GRANT and REVOKE

```sql
GRANT SELECT, INSERT ON enrollment TO teaching_assistant;
GRANT SELECT ON student TO PUBLIC;
REVOKE INSERT ON enrollment FROM teaching_assistant;
```

`WITH GRANT OPTION` lets the receiver pass the privilege on to others.

### TCL: transactions

A **transaction** is a group of statements that must succeed or fail **as one unit** (ACID: atomicity, consistency, isolation, durability).

```sql
BEGIN;  -- START TRANSACTION in standard SQL
UPDATE account SET balance = balance - 100 WHERE id = 1;
UPDATE account SET balance = balance + 100 WHERE id = 2;
COMMIT;      -- make both changes permanent
-- or: ROLLBACK;  -- undo everything since BEGIN
```

`SAVEPOINT sp1` marks a point inside a transaction; `ROLLBACK TO sp1` undoes only the work after it.

> [!EXAMPLE] What do these statements do to the data?
> Start: `student` has rows S1 (Anna, D1, year 2), S3 (Csilla, D2, year 1), S4 (David, D2, year 3).
>
> ```sql
> UPDATE student SET year = year + 1 WHERE dept_id = 'D2';
> DELETE FROM student WHERE year > 3;
> ```
>
> 1. The `UPDATE` changes the D2 students: Csilla 1 → 2, David 3 → 4. Anna is not touched.
> 2. The `DELETE` removes rows with year greater than 3: David (year 4).
>
> | student_id | name | dept_id | year |
> |---|---|---|---|
> | S1 | Anna | D1 | 2 |
> | S3 | Csilla | D2 | 2 |
>
> If David had enrollments and the FK were defined without `ON DELETE CASCADE`, the `DELETE` would be **rejected** (referential integrity).
>
> And a constraint check: `INSERT INTO enrollment VALUES ('S1', 'C9', 4);` fails if course C9 does not exist (foreign key), and `INSERT INTO enrollment VALUES ('S1', 'C1', 6);` fails the `CHECK (grade BETWEEN 1 AND 5)`.

> [!WATCH-OUT] DDL and DML pitfalls
> - **`UPDATE` or `DELETE` without `WHERE` affects every row.** `DELETE FROM student;` empties the table.
> - **`DELETE` vs `DROP` vs `TRUNCATE`**: `DELETE` removes chosen rows (DML, can have WHERE); `TRUNCATE` removes all rows quickly (DDL); `DROP` removes the whole table including its structure.
> - **Order matters with foreign keys**: create (and insert into) the referenced table first (department before student); drop in the reverse order.
> - **A PRIMARY KEY cannot be NULL**, but a FOREIGN KEY can (unless declared NOT NULL); a NULL FK simply means "no related row".

## SQL queries

### The SELECT statement

```sql
SELECT [DISTINCT] columns or expressions
FROM table(s) and joins
WHERE row condition
GROUP BY grouping columns
HAVING group condition
ORDER BY columns [ASC | DESC];
```

**Logical order of evaluation** (different from the written order!):

1. `FROM` (and `JOIN`) – build the rows
2. `WHERE` – filter rows
3. `GROUP BY` – form groups
4. `HAVING` – filter groups
5. `SELECT` – compute the output columns (and `DISTINCT`)
6. `ORDER BY` – sort

This explains why `WHERE` cannot use an aggregate like `COUNT(*)` (groups do not exist yet) but `HAVING` can.

### The sample data

All results below come from these tables.

**department**

| dept_id | name | building |
|---|---|---|
| D1 | Informatics | IK |
| D2 | Economics | GTK |
| D3 | Mathematics | TTK |

**student**

| student_id | name | dept_id | year |
|---|---|---|---|
| S1 | Anna | D1 | 2 |
| S2 | Bence | D1 | 3 |
| S3 | Csilla | D2 | 1 |
| S4 | David | D2 | 3 |
| S5 | Eszter | D1 | 1 |

**course**

| course_id | title | credits | dept_id |
|---|---|---|---|
| C1 | Databases | 5 | D1 |
| C2 | Programming | 6 | D1 |
| C3 | Microeconomics | 4 | D2 |
| C4 | Statistics | 5 | D3 |
| C5 | Linear Algebra | 4 | D3 |

**enrollment**

| student_id | course_id | grade |
|---|---|---|
| S1 | C1 | 5 |
| S1 | C2 | 4 |
| S2 | C1 | 3 |
| S2 | C4 | 4 |
| S3 | C3 | 5 |
| S3 | C1 | 2 |
| S5 | C2 | 5 |

### Filtering and sorting

```sql
SELECT name, year
FROM student
WHERE dept_id = 'D1' AND year >= 2
ORDER BY name;
```

| name | year |
|---|---|
| Anna | 2 |
| Bence | 3 |

Useful `WHERE` operators: `=`, `<>`, `<`, `>=`, `AND`, `OR`, `NOT`, `BETWEEN 1 AND 4` (inclusive), `IN ('D1', 'D2')`, `LIKE 'A%'` (`%` = any characters, `_` = one character), `IS NULL`, `IS NOT NULL`.

`DISTINCT` removes duplicate rows from the result:

```sql
SELECT DISTINCT dept_id FROM student ORDER BY dept_id;
```

| dept_id |
|---|
| D1 |
| D2 |

(D3 has no students, so it does not appear.)

### Joins

An **inner join** (`JOIN ... ON`) keeps only the row combinations that match the condition.

```sql
SELECT s.name, c.title, e.grade
FROM student s
JOIN enrollment e ON s.student_id = e.student_id
JOIN course c     ON c.course_id  = e.course_id
WHERE e.grade >= 4
ORDER BY s.name, c.title;
```

| name | title | grade |
|---|---|---|
| Anna | Databases | 5 |
| Anna | Programming | 4 |
| Bence | Statistics | 4 |
| Csilla | Microeconomics | 5 |
| Eszter | Programming | 5 |

A **left (outer) join** keeps **all rows of the left table**, even those with no match; the missing right-side columns become NULL.

```sql
SELECT s.name, e.course_id
FROM student s
LEFT JOIN enrollment e ON s.student_id = e.student_id
ORDER BY s.name, e.course_id;
```

| name | course_id |
|---|---|
| Anna | C1 |
| Anna | C2 |
| Bence | C1 |
| Bence | C4 |
| Csilla | C1 |
| Csilla | C3 |
| David | NULL |
| Eszter | C2 |

David has no enrollment, so an inner join would drop him; the left join keeps him with NULL.

Other joins: `RIGHT JOIN` (keep all rows of the right table), `FULL OUTER JOIN` (keep all rows of both), `CROSS JOIN` (every combination: Cartesian product, 5 students × 5 courses = 25 rows), `NATURAL JOIN` (joins on all columns with the same name).

### Aggregates, GROUP BY and HAVING

**Aggregate functions** compute one value from many rows: `COUNT(*)` (number of rows), `COUNT(col)` (number of non-NULL values), `COUNT(DISTINCT col)`, `SUM`, `AVG`, `MIN`, `MAX`. Aggregates ignore NULLs (except `COUNT(*)`).

`GROUP BY` forms one group per distinct value; the aggregate is computed per group. `HAVING` filters the groups.

```sql
SELECT course_id, COUNT(*) AS students, AVG(grade) AS avg_grade
FROM enrollment
GROUP BY course_id
HAVING COUNT(*) >= 2;
```

| course_id | students | avg_grade |
|---|---|---|
| C1 | 3 | 3.33 |
| C2 | 2 | 4.50 |

Without the `HAVING` line, C3 (1 student, average 5.00) and C4 (1 student, 4.00) would also appear. C1's average: (5 + 3 + 2) / 3 = 3.33.

> [!EXAMPLE] Total credits per student, step by step
> ```sql
> SELECT s.name, SUM(c.credits) AS credits
> FROM student s
> JOIN enrollment e ON e.student_id = s.student_id
> JOIN course c     ON c.course_id  = e.course_id
> GROUP BY s.name
> HAVING SUM(c.credits) > 5
> ORDER BY credits DESC, s.name;
> ```
> 1. **FROM/JOIN**: 7 rows, one per enrollment, with the course's credits (David has no enrollment, so he disappears).
> 2. **GROUP BY s.name**: Anna {C1: 5, C2: 6}, Bence {C1: 5, C4: 5}, Csilla {C3: 4, C1: 5}, Eszter {C2: 6}.
> 3. **SUM**: Anna 11, Bence 10, Csilla 9, Eszter 6.
> 4. **HAVING > 5**: all four groups pass.
> 5. **ORDER BY credits DESC**:
>
> | name | credits |
> |---|---|
> | Anna | 11 |
> | Bence | 10 |
> | Csilla | 9 |
> | Eszter | 6 |

Counting with a left join, so that empty groups appear with 0:

```sql
SELECT d.name, COUNT(s.student_id) AS students
FROM department d
LEFT JOIN student s ON s.dept_id = d.dept_id
GROUP BY d.name
ORDER BY d.name;
```

| name | students |
|---|---|
| Economics | 2 |
| Informatics | 3 |
| Mathematics | 0 |

`COUNT(s.student_id)` counts non-NULL values, so Mathematics gets 0. `COUNT(*)` would give 1 for Mathematics, because the left join produces one row (with NULLs) for it.

### Subqueries, IN and EXISTS

A **subquery** is a `SELECT` inside another statement.

**With IN** – students enrolled in Databases (C1):

```sql
SELECT name
FROM student
WHERE student_id IN (SELECT student_id FROM enrollment WHERE course_id = 'C1')
ORDER BY name;
```

| name |
|---|
| Anna |
| Bence |
| Csilla |

**Scalar subquery** (returns one value) – students above the average year (the average is (2 + 3 + 1 + 3 + 1) / 5 = 2):

```sql
SELECT name FROM student
WHERE year > (SELECT AVG(year) FROM student);
```

| name |
|---|
| Bence |
| David |

**Correlated subquery with NOT EXISTS** – courses nobody takes. The inner query refers to the outer row `c`, so it is evaluated for each course:

```sql
SELECT title
FROM course c
WHERE NOT EXISTS (SELECT 1 FROM enrollment e WHERE e.course_id = c.course_id);
```

| title |
|---|
| Linear Algebra |

`EXISTS (subquery)` is true if the subquery returns at least one row; the selected columns do not matter.

Set operations combine query results with the same columns: `UNION` (removes duplicates), `UNION ALL` (keeps them), `INTERSECT`, `EXCEPT` (`MINUS` in Oracle).

A **view** is a stored query that behaves like a table: `CREATE VIEW good_grades AS SELECT * FROM enrollment WHERE grade >= 4;`. Views are a good home for derived attributes.

> [!WATCH-OUT] Query pitfalls
> - **`= NULL` never works.** Use `IS NULL`. Any comparison with NULL is *unknown*, and WHERE keeps only *true* rows.
> - **Aggregates in WHERE are an error.** Use `HAVING` for conditions on groups.
> - **Every non-aggregated column in SELECT must appear in GROUP BY** (standard SQL). `SELECT dept_id, name, COUNT(*) FROM student GROUP BY dept_id` is invalid.
> - **`COUNT(*)` vs `COUNT(col)`**: the first counts rows, the second only non-NULL values; this matters after outer joins.
> - **`NOT IN` with a NULL in the subquery returns no rows.** Prefer `NOT EXISTS`.
> - **An inner join drops unmatched rows.** If the question says "all students, including those without courses", you need a `LEFT JOIN`.
> - **A missing join condition** gives a Cartesian product (every row with every row).

## Formula and cheat sheet

### ER model

| Concept | Chen symbol | Maps to |
|---|---|---|
| Strong entity | rectangle | table with own PK |
| Weak entity | double rectangle | table, PK = owner PK + partial key |
| Relationship | diamond | FK or new table |
| Identifying relationship | double diamond | FK inside the weak entity's PK |
| Attribute / key | ellipse / underlined | column / PK |
| Composite attribute | ellipse with sub-ellipses | one column per component |
| Multi-valued attribute | double ellipse | new table (owner PK, value) |
| Derived attribute | dashed ellipse | not stored (query/view) |
| Total / partial participation | double / single line | NOT NULL FK / nullable FK |

| Relationship | Where the key goes |
|---|---|
| 1:1 | FK + UNIQUE on the total-participation side (or merge) |
| 1:N | FK on the N side |
| M:N | new table, PK = both FKs |
| n-ary | new table, PK = all FKs |
| recursive 1:N | FK to the same table |

### Functional dependencies

- $X \to Y$: equal $X$ values imply equal $Y$ values.
- Armstrong: reflexivity ($Y \subseteq X \Rightarrow X \to Y$), augmentation ($X \to Y \Rightarrow XZ \to YZ$), transitivity ($X \to Y, Y \to Z \Rightarrow X \to Z$).
- Derived: union, decomposition (right side only), pseudotransitivity ($X \to Y, WY \to Z \Rightarrow WX \to Z$).
- Closure $X^+$: start with $X$, add right sides of FDs whose left side is inside, repeat until no change.
- $X$ is a superkey $\iff X^+ = R$. Attributes never on a right side are in every key.
- Lossless binary decomposition $\iff (R_1 \cap R_2) \to R_1$ or $(R_1 \cap R_2) \to R_2$.

### Normal forms

| NF | Condition | Removes |
|---|---|---|
| 1NF | atomic values only | repeating groups, lists |
| 2NF | 1NF + no non-prime attribute depends on part of a candidate key | partial dependencies |
| 3NF | for every non-trivial $X \to A$: $X$ superkey **or** $A$ prime | transitive dependencies |
| BCNF | for every non-trivial $X \to A$: $X$ superkey | all FD-based redundancy |
| 4NF | BCNF + every non-trivial MVD has a superkey on the left | multivalued dependencies |

BCNF ⊂ 3NF ⊂ 2NF ⊂ 1NF. 3NF decomposition: lossless and dependency preserving always possible. BCNF: lossless always, dependency preservation not always.

### SQL

| Group | Statements |
|---|---|
| DDL | `CREATE TABLE`, `ALTER TABLE`, `DROP TABLE`, `TRUNCATE` |
| DML | `INSERT INTO ... VALUES`, `UPDATE ... SET ... WHERE`, `DELETE FROM ... WHERE` |
| Query | `SELECT ... FROM ... WHERE ... GROUP BY ... HAVING ... ORDER BY` |
| DCL | `GRANT ... ON ... TO`, `REVOKE ... ON ... FROM` |
| TCL | `COMMIT`, `ROLLBACK`, `SAVEPOINT` |

- Constraints: `PRIMARY KEY`, `FOREIGN KEY ... REFERENCES`, `NOT NULL`, `UNIQUE`, `CHECK`, `DEFAULT`.
- Evaluation order: FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY.
- `WHERE` filters rows; `HAVING` filters groups.
- `INNER JOIN` = matches only; `LEFT JOIN` = all left rows + NULLs.
- `COUNT(*)` counts rows; `COUNT(col)` skips NULLs; `IS NULL`, never `= NULL`.
- `IN` / `EXISTS` / `NOT EXISTS` for subqueries; `DISTINCT` removes duplicates.

## How it's asked in the exam

The final exam is oral or written. The examiner usually starts with a definition, asks you to explain it with an example, and then gives a small task. Typical questions:

1. **"Define the ER model. What are entities, attributes and relationships?"** Give the definitions, then the university example, then the Chen symbols.
2. **"Classify attributes."** Give the three pairs (atomic/composite, single/multi-valued, stored/derived) plus key attributes, each with an example and its symbol. Point out that the classifications are independent.
3. **"Classify relationships."** Degree (unary, binary, ternary), cardinality ratio (1:1, 1:N, M:N), participation (total, partial), identifying vs. regular. One example each.
4. **"Draw an ER diagram for this description and transform it into relations."** Find nouns (entities) and verbs (relationships); ask the cardinality question in both directions; then apply the seven mapping steps and mark PKs and FKs.
5. **"What is redundancy? Show the anomalies."** Use a mixed table and show one update, one insert and one delete anomaly.
6. **"What is a functional dependency? State Armstrong's axioms. Compute the closure of X."** Show the closure as a step table.
7. **"Find the keys of R and decide its highest normal form."** Closure-based key search, then check each FD against 2NF, 3NF, BCNF.
8. **"Normalize this table to 3NF/BCNF."** 1NF (remove repeating groups) → find FDs and key → 2NF (remove partial dependencies) → 3NF (remove transitive dependencies) → check BCNF.
9. **"Is this decomposition lossless? Is it dependency preserving?"** Apply the common-attribute test; list which FDs are inside which part.
10. **"Write SQL for…"** a `CREATE TABLE` with constraints, a join, a `GROUP BY`/`HAVING`, a subquery; or **"What does this query return?"** for given tables.

### How to structure an answer

- **Definition** in one or two precise sentences.
- **Explanation** (intuition, why it is needed).
- **Example** from one consistent scenario (the university works well).
- **Notation or formula** (Chen symbols, the FD rule, the SQL syntax).
- **Connection** to the rest of the topic: ER → relations → FDs → normal forms → SQL.

> [!EXAM-TIP]
> For an SQL "what does it return" question, evaluate in the **logical order**: FROM/JOIN first (write down the joined rows), then WHERE, then GROUP BY (write the groups), then HAVING, then SELECT, then ORDER BY. Writing the intermediate rows prevents most mistakes, especially with LEFT JOIN, COUNT and HAVING.

> [!EXAM-TIP]
> A strong design answer always says **why**: "the FK goes on STUDENT because one department has many students", "this is not 2NF because title depends only on course_id, which is part of the key". Examiners look for this reasoning.

## Summary

- The **ER model** describes data conceptually with **entities** (rectangles), **attributes** (ellipses) and **relationships** (diamonds).
- **Weak entities** (double rectangle) have only a **partial key**; they are identified by the owner's key plus the partial key through an **identifying relationship** (double diamond) with total participation.
- **Attributes** are atomic or composite, single- or multi-valued (double ellipse), stored or derived (dashed ellipse); **key attributes** are underlined.
- **Relationships** are classified by **degree** (unary/recursive, binary, ternary), **cardinality ratio** (1:1, 1:N, M:N) and **participation** (total = double line, partial = single line); they can have their own attributes.
- **ER → relations**: strong entity → table; weak entity → table with owner key in its PK; 1:1 → FK on the total side; 1:N → FK on the N side; M:N and n-ary → new table; multi-valued attribute → new table; composite → its components; derived → not stored.
- **Redundancy** causes **update, insertion and deletion anomalies**; **decomposition** fixes it. A decomposition must be **lossless** (common attributes are a key of one part) and should be **dependency preserving**.
- A **functional dependency** $X \to Y$ means equal $X$ forces equal $Y$. **Armstrong's axioms** (reflexivity, augmentation, transitivity) derive all implied FDs. The **closure** $X^+$ tests FDs and finds keys.
- **Normal forms**: 1NF atomic values; 2NF no partial dependencies; 3NF no transitive dependencies ($X$ superkey or $A$ prime); BCNF every determinant is a superkey; 4NF no non-trivial multivalued dependencies except on superkeys.
- **SQL**: DDL (`CREATE`, `ALTER`, `DROP` with PK, FK, NOT NULL, UNIQUE, CHECK), DML (`INSERT`, `UPDATE`, `DELETE`), queries (`SELECT`, `WHERE`, joins, `GROUP BY`/`HAVING`, aggregates, subqueries, `IN`/`EXISTS`, `DISTINCT`, `ORDER BY`), DCL (`GRANT`, `REVOKE`) and TCL (`COMMIT`, `ROLLBACK`).
