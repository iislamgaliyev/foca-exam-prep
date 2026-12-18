# Database systems and the relational model

## Overview and key terms

This topic has three parts, exactly as in the official exam text:

1. **Database management systems (DBMS)**: what tasks a DBMS performs and which components it is built from.
2. **The relational data model**: relations and their properties, schemas, integrity constraints and keys (superkey, key, primary key, foreign key).
3. **Relational algebra**: the formal query language of the relational model.

A **database** is a shared, integrated collection of logically related data, together with a description of that data. A **database management system (DBMS)** is the software that lets users define, create, query, update and protect a database. PostgreSQL, Oracle, MySQL, Microsoft SQL Server and SQLite are DBMSs. The database plus the DBMS plus the applications that use them is called a **database system**.

The **relational model** was proposed by E. F. Codd in 1970. It stores all data in **tables** (formally: *relations*). It has a clean mathematical basis (set theory and first-order logic), and that is why almost every business database today is relational. **Relational algebra** is a set of operations that take relations as input and produce a new relation as output. SQL is the practical language; relational algebra is the theory under it. The DBMS translates every SQL query into an algebra-like expression before running it.

### Key terms

| Term | Meaning |
|---|---|
| DBMS | Software that defines, stores, retrieves, updates and protects a database |
| Data independence | Changing one level of the schema without having to change the level above it |
| Relation | A table: a set of tuples over a relation schema |
| Tuple | A row of a relation |
| Attribute | A named column of a relation |
| Domain | The set of allowed (atomic) values of an attribute |
| Degree (arity) | Number of attributes of a relation |
| Cardinality | Number of tuples in a relation |
| Relation schema | Name + list of attributes, e.g. Student(sid, name, major, year) |
| Relation instance (state) | The set of tuples stored at one moment |
| Integrity constraint | A rule that every valid database state must satisfy |
| Superkey | A set of attributes whose values identify a tuple uniquely |
| Candidate key (key) | A minimal superkey |
| Primary key | The candidate key chosen as the main identifier |
| Foreign key | Attributes that refer to the primary key of another (or the same) relation |
| Relational algebra | Procedural query language: operators on relations returning relations |

### The running example

We use one small university database through the whole lesson. Learn it now; most examples refer to it.

**Student**

| sid | name | major | year |
|---|---|---|---|
| S1 | Anna | BI | 2 |
| S2 | Bence | CS | 3 |
| S3 | Csilla | BI | 3 |
| S4 | David | Econ | 1 |

**Course**

| cid | title | credits | dept |
|---|---|---|---|
| C1 | Databases | 5 | IT |
| C2 | Statistics | 4 | MATH |
| C3 | Accounting | 3 | ECON |

**Enrolment**

| sid | cid | grade |
|---|---|---|
| S1 | C1 | 5 |
| S1 | C2 | 4 |
| S1 | C3 | 3 |
| S2 | C1 | 3 |
| S2 | C2 | 5 |
| S3 | C1 | 4 |
| S3 | C3 | 2 |

Grades use the Hungarian 1–5 scale (5 is best, 1 is a fail). Primary keys: Student(**sid**), Course(**cid**), Enrolment(**sid, cid**). In Enrolment, `sid` is a foreign key to Student and `cid` is a foreign key to Course. Notice that student S4 (David) has no enrolments; this will matter for outer joins and for the difference operator.

```mermaid
erDiagram
    STUDENT ||--o{ ENROLMENT : "has"
    COURSE ||--o{ ENROLMENT : "has"
    STUDENT {
        string sid PK
        string name
        string major
        int year
    }
    COURSE {
        string cid PK
        string title
        int credits
        string dept
    }
    ENROLMENT {
        string sid FK
        string cid FK
        int grade
    }
```

## Tasks of a database management system

### Definition

The **tasks (functions) of a DBMS** are the services it provides so that many users and programs can work with the same data correctly, safely and efficiently. Before DBMSs, each program kept its own files. This caused **redundancy** (the same data stored many times), **inconsistency** (copies that disagree), **program–data dependence** (changing a file format breaks every program) and poor sharing and security. A DBMS solves these problems by putting one piece of software between the data and all programs.

### The main tasks

| Task | What it means | Example |
|---|---|---|
| **Data definition** | Describe the structure of the data (tables, types, constraints) with a DDL | `CREATE TABLE Student (...)` |
| **Data manipulation** | Insert, update, delete and query data with a DML | `SELECT name FROM Student` |
| **Data storage and access** | Store data efficiently on disk; use indexes and buffers to find it fast | B+ tree index on `sid` |
| **Query optimisation** | Choose the cheapest way to execute a declarative query | Do the selection before the join |
| **Transaction management and concurrency control** | Let many users work at the same time without corrupting data; guarantee ACID | Two clerks booking the last seat |
| **Recovery** | Restore a consistent state after a crash or failure, using logs and backups | Power failure in the middle of a transfer |
| **Security and authorisation** | Control who can see or change which data | `GRANT SELECT ON Student TO tutor` |
| **Integrity enforcement** | Reject changes that violate constraints | A grade of 7 is refused |
| **Data independence** | Hide storage details so programs do not break when the storage or the logical schema changes | Adding an index needs no program change |
| **Data dictionary (catalog) management** | Store metadata: the description of all schemas, users, indexes | `information_schema` in SQL |

**ACID** is the set of properties a transaction must have:

- **Atomicity**: all of the transaction happens, or none of it.
- **Consistency**: a transaction moves the database from one valid state to another valid state.
- **Isolation**: concurrent transactions do not see each other's half-finished work.
- **Durability**: once committed, the changes survive crashes.

### Intuition

Think of a DBMS as a very careful librarian. You do not walk into the store room yourself. You tell the librarian *what* you want ("all books by Codd"). The librarian decides *how* to find it (query optimisation), lets many readers work at once without chaos (concurrency control), keeps a logbook so nothing is lost if the lights go out (recovery), checks your reader card (security), and refuses to shelve a book with no title (integrity).

> [!EXAMPLE] Why concurrency control and recovery are needed
> Anna's bank account holds 100 EUR. Two transactions run at the same time:
>
> - T1: withdraw 30 EUR. It reads 100, computes 70.
> - T2: deposit 50 EUR. It reads 100, computes 150.
> - T1 writes 70. Then T2 writes 150.
>
> The final balance is 150, but the correct result is 100 − 30 + 50 = 120. The withdrawal is lost. This is the **lost update** problem. The DBMS's **concurrency control** (for example locking) makes T2 wait until T1 finishes, so T2 reads 70 and writes 120.
>
> Now suppose a transfer of 50 EUR from account A to account B. The DBMS subtracts 50 from A, and then the server crashes before adding 50 to B. Without **recovery**, 50 EUR disappears. With a **log**, the DBMS sees that the transaction never committed and **undoes** the change to A when it restarts (atomicity).

> [!EXAMPLE] Matching tasks to situations
> | Situation | DBMS task |
> |---|---|
> | The tutor may read grades but not change them | Security / authorisation |
> | Inserting Enrolment(S9, C1, 4) is refused because S9 does not exist | Integrity enforcement (referential integrity) |
> | The DBA moves the Student table to a faster disk; no program is changed | Physical data independence |
> | The query planner uses an index on `cid` instead of scanning the whole table | Query optimisation / storage and access |
> | After a crash, committed grades are still there | Recovery (durability) |

> [!WATCH-OUT]
> - Do not confuse **integrity** (data is *correct*: obeys the rules) with **security** (data is *protected* from unauthorised users). A correct database can be insecure, and a secure one can contain wrong data.
> - **Concurrency control** handles many users at the *same time*; **recovery** handles *failures*. Both belong to transaction management, but they solve different problems.
> - "Consistency" in ACID means *obeying integrity constraints*. It is not the same word as "consistency" in distributed systems (all copies agree).

## DBMS components and the three-schema architecture

### Components of a DBMS

A DBMS is built from cooperating modules. The names vary between textbooks, but the standard list is:

| Component | Role |
|---|---|
| **DDL compiler / interpreter** | Processes schema definitions (`CREATE TABLE ...`) and stores the descriptions in the catalog |
| **DML compiler and query parser** | Checks the syntax of queries and translates them into an internal form (a relational algebra tree) |
| **Query optimizer** | Rewrites the algebra tree and chooses an efficient execution plan (join order, index use) |
| **Query (runtime) execution engine** | Runs the chosen plan |
| **Storage manager** | Interface between the high-level data and the files on disk. It contains: |
| — File manager | Allocates disk space and manages the data files |
| — Buffer manager | Moves disk pages into main memory and decides what to keep there (caching) |
| — Authorisation and integrity manager | Checks access rights and constraints |
| — Transaction manager | Guarantees ACID: concurrency control (lock manager / scheduler) and recovery (log manager) |
| **Catalog / data dictionary** | Metadata: schemas, constraints, users, privileges, indexes, statistics. "Data about data" |
| **Disk storage** | Data files, indexes, the data dictionary and the log |

The **users** of a database system are also part of the picture:

- **Database administrator (DBA)**: defines schemas, grants privileges, tunes performance, organises backups.
- **Application programmers**: write programs that use embedded or API-based SQL.
- **Naive (end) users**: use forms and applications without knowing SQL.
- **Sophisticated users / analysts**: write ad-hoc queries directly.

```mermaid
flowchart TD
    U["Users: DBA, programmers, end users"] --> Q["Query / DDL statements"]
    Q --> DDL["DDL compiler"]
    Q --> P["DML compiler and parser"]
    DDL --> CAT["Catalog / data dictionary"]
    P --> OPT["Query optimizer"]
    CAT --> OPT
    OPT --> EX["Query execution engine"]
    EX --> SM["Storage manager"]
    SM --> TM["Transaction manager: concurrency + recovery"]
    SM --> BM["Buffer manager"]
    SM --> FM["File manager"]
    BM --> DISK["Disk: data files, indexes, log, catalog"]
    FM --> DISK
    TM --> DISK
```

### The three-schema (ANSI/SPARC) architecture

The **ANSI/SPARC three-schema architecture** (1975) separates the description of a database into three levels:

1. **External level** (external schemas, *views*): how each user group sees the data. There can be many external schemas. Example: the tutor's view shows only `name` and `grade`.
2. **Conceptual (logical) level** (one conceptual schema): the whole database for the whole organisation: all relations, attributes, types, relationships and constraints, without storage details.
3. **Internal (physical) level** (one internal schema): how the data is actually stored: files, record layout, indexes, compression, access paths.

The DBMS keeps **mappings** between the levels: external/conceptual mappings and the conceptual/internal mapping. Because of these mappings, a change at one level can be absorbed by changing only a mapping.

```mermaid
flowchart TD
    E1["External view 1: tutor"] --> C["Conceptual schema"]
    E2["External view 2: registrar"] --> C
    E3["External view 3: student portal"] --> C
    C --> I["Internal schema"]
    I --> D["Stored database on disk"]
```

### Data independence

**Data independence** is the ability to change the schema at one level without changing the schema (or programs) at the next higher level.

- **Logical data independence**: the *conceptual* schema can change (for example, a new attribute or a new table is added, or a table is split) without changing external schemas and application programs. Only the external/conceptual mapping changes.
- **Physical data independence**: the *internal* schema can change (new index, different file organisation, new disk) without changing the conceptual schema. Only the conceptual/internal mapping changes.

Physical independence is easier to achieve and almost every relational DBMS provides it. Logical independence is harder, because programs depend on the logical structure (for example on column names).

> [!EXAMPLE] Classifying changes by type of data independence
> | Change | Level changed | Which independence protects the programs? |
> |---|---|---|
> | Create a B+ tree index on Enrolment(cid) | Internal | Physical |
> | Move the database to SSD storage | Internal | Physical |
> | Add the attribute `email` to Student | Conceptual | Logical (old views ignore it) |
> | Split Student into StudentBasic(sid, name) and StudentStudy(sid, major, year), and redefine the old Student as a view that joins them | Conceptual | Logical (programs still see "Student") |
> | Change the tutor's view to show also `major` | External | Neither: only that view's users are affected |

> [!WATCH-OUT]
> - There is **one** conceptual schema and **one** internal schema, but there can be **many** external schemas.
> - Physical independence is about the internal level; logical independence is about the conceptual level. Students often swap them. Memorise: *"physical = storage changes, logical = table-structure changes"*.
> - The **buffer manager** works with main memory (caching disk pages); the **file manager** works with disk space. Do not mix them.
> - The **catalog** stores *metadata* (descriptions of data), not the user data itself.

## Relations and their properties

### Definition

Let $D_1, D_2, \ldots, D_n$ be domains (sets of atomic values). A **relation** $r$ on these domains is a **subset of the Cartesian product**:

$$
r \subseteq D_1 \times D_2 \times \cdots \times D_n
$$

Each element of $r$ is a **tuple** $t = (v_1, v_2, \ldots, v_n)$ with $v_i \in D_i$. In the table picture:

- the **relation** is the table,
- a **tuple** is a row,
- an **attribute** is a named column $A_i$, and its **domain** $\text{dom}(A_i)$ is the set of allowed values,
- the **degree** (arity) is the number of attributes $n$,
- the **cardinality** is the number of tuples, written $\lvert r \rvert$.

### Properties of relations

Because a relation is a mathematical **set** of tuples, it has these properties:

1. **No duplicate tuples.** A set cannot contain the same element twice. Therefore every relation has at least one key (in the worst case, all attributes together).
2. **Tuples are unordered.** There is no "first row" or "row 5" in a relation. `ORDER BY` in SQL is only a way of *displaying* the result.
3. **Attributes are unordered** (when attributes are referenced by name). The relation Student(sid, name) and Student(name, sid) carry the same information.
4. **Values are atomic** (first normal form, 1NF). Each cell holds exactly one value from the domain: no lists, no sets, no nested tables.
5. **Each attribute has a distinct name** within the relation, and all values in a column come from the same domain.
6. **Each relation has a distinct name** within the database schema.

### Intuition

A relation is like a set of index cards with the same printed fields. You can shuffle the cards (order does not matter), you would never keep two identical cards (no duplicates), and each field holds one value (atomic).

> [!EXAMPLE] Degree, cardinality and domains in the running example
> | Relation | Attributes | Degree | Cardinality |
> |---|---|---|---|
> | Student | sid, name, major, year | 4 | 4 |
> | Course | cid, title, credits, dept | 4 | 3 |
> | Enrolment | sid, cid, grade | 3 | 7 |
>
> Possible domains: $\text{dom}(grade) = \{1, 2, 3, 4, 5\}$, $\text{dom}(year) = \{1, 2, 3, 4\}$, $\text{dom}(major) = \{BI, CS, Econ, \ldots\}$.
>
> Adding a new student increases the **cardinality** of Student to 5 but the **degree** stays 4. Adding the attribute `email` increases the **degree** to 5 but the cardinality stays the same.

> [!EXAMPLE] Is this a valid relation?
> | sid | name | phones |
> |---|---|---|
> | S1 | Anna | 0630-111, 0620-222 |
> | S2 | Bence | 0670-333 |
> | S2 | Bence | 0670-333 |
>
> Two problems:
>
> 1. The `phones` cell of S1 holds **two values**: this breaks **atomicity** (1NF). Fix: a separate relation Phone(sid, phone) with one row per number.
> 2. The last two rows are **identical**: a relation cannot contain duplicate tuples. Fix: keep one copy.
>
> (An SQL table *can* contain duplicate rows if no key is declared: SQL tables are **multisets (bags)**, not sets. The relational model itself does not allow it.)

### NULL

A **NULL** is a special marker meaning "value unknown", "value does not exist (not applicable)" or "value withheld". NULL is not zero and not an empty string. Any comparison with NULL (even `NULL = NULL`) gives the truth value **unknown**, so SQL uses **three-valued logic** (true, false, unknown). A selection keeps only the tuples where the condition is **true**, so tuples with unknown results are dropped. In SQL you test with `IS NULL` / `IS NOT NULL`.

> [!WATCH-OUT]
> - **Degree** counts columns, **cardinality** counts rows. A typical exam trap is to swap them.
> - The order of rows is **not** a property of a relation. Never write "the third tuple of Student" as if it had a meaning.
> - The relational model forbids duplicate tuples, but SQL tables allow them (bag semantics). That is why SQL needs `SELECT DISTINCT` while relational algebra projection removes duplicates automatically.
> - `WHERE grade = NULL` never returns rows in SQL; use `WHERE grade IS NULL`.

## Schemas, instances and integrity constraints

### Schema versus instance

- A **relation schema** $R(A_1, A_2, \ldots, A_n)$ is the *name* of a relation and its list of attributes (with domains). It is the **intension**: it changes rarely. Example: Student(sid, name, major, year).
- A **relation instance** (relation state) $r(R)$ is the set of tuples stored at a given moment. It is the **extension**: it changes with every insert, delete or update.
- A **relational database schema** $S = \{R_1, R_2, \ldots, R_m\}$ is a set of relation schemas together with a set of **integrity constraints** $IC$.
- A **database instance (state)** is a set of relation instances, one for each $R_i$. It is **valid** if it satisfies all constraints in $IC$.

The schema is like the blueprint of a building; the instance is who is in which room today.

### Constraint types

An **integrity constraint** is a condition that must hold for every valid database state. The DBMS checks them on every insert, update and delete.

| Category | Constraint | Meaning | SQL |
|---|---|---|---|
| Inherent (model-based) | No duplicate tuples, atomic values | Follow from the definition of a relation | – |
| Schema-based | **Domain constraint** | Every value of $A$ is in $\text{dom}(A)$ (type, range, format); may forbid NULL | data type, `CHECK`, `NOT NULL` |
| Schema-based | **Key constraint** | No two tuples have the same value on a candidate key | `PRIMARY KEY`, `UNIQUE` |
| Schema-based | **Entity integrity** | No primary-key attribute may be NULL | implied by `PRIMARY KEY` |
| Schema-based | **Referential integrity** | Every foreign-key value equals an existing primary-key value in the referenced relation, or is NULL | `FOREIGN KEY ... REFERENCES` |
| Application-based (semantic, general) | **Business rules** | Any other rule of the application | `CHECK`, `CREATE ASSERTION`, triggers |

Examples of semantic constraints: "a student may take at most 30 credits per semester", "an employee's salary may not exceed the manager's salary". Many textbooks also list **functional dependencies** as a constraint type; they are the basis of normalisation (a separate exam topic).

### Referential actions

When a referenced tuple is deleted or its key is updated, the DBMS must decide what to do with the referencing tuples:

- **RESTRICT / NO ACTION**: refuse the delete/update (default).
- **CASCADE**: delete (or update) the referencing tuples too.
- **SET NULL**: set the foreign key to NULL (only if NULL is allowed).
- **SET DEFAULT**: set the foreign key to its default value.

> [!EXAMPLE] Which operation violates which constraint?
> Start from the running example and try these operations one by one:
>
> | Operation | Result | Constraint |
> |---|---|---|
> | Insert Student(S2, Eszter, BI, 1) | Rejected: S2 already exists | Key constraint |
> | Insert Student(NULL, Eszter, BI, 1) | Rejected: primary key is NULL | Entity integrity |
> | Insert Enrolment(S9, C1, 4) | Rejected: no student S9 | Referential integrity |
> | Insert Enrolment(S4, C2, 7) | Rejected: 7 is not in $\{1,\ldots,5\}$ | Domain constraint |
> | Delete Course C3 | With RESTRICT: rejected, because S1 and S3 are enrolled in C3. With CASCADE: C3 and the two enrolments are deleted | Referential integrity |
> | Insert Enrolment(S4, C2, 4) | Accepted | – |
>
> The same constraints written in SQL:
>
> ```sql
> CREATE TABLE Enrolment (
>   sid   CHAR(3) NOT NULL REFERENCES Student(sid) ON DELETE CASCADE,
>   cid   CHAR(3) NOT NULL REFERENCES Course(cid)  ON DELETE RESTRICT,
>   grade INTEGER CHECK (grade BETWEEN 1 AND 5),
>   PRIMARY KEY (sid, cid)
> );
> ```

> [!WATCH-OUT]
> - **Entity integrity** is about the **primary key** (no NULL). **Referential integrity** is about the **foreign key** (must point to an existing tuple). Do not mix them.
> - A foreign key **may be NULL** (unless declared `NOT NULL`); NULL means "refers to nothing". It is only forbidden when the foreign key is also part of the primary key, as in Enrolment.
> - Referential integrity can be violated not only by inserting into the referencing table but also by **deleting** from or **updating** the referenced table.
> - A constraint is part of the **schema**, not the instance. An instance can *satisfy* a constraint by chance, but that does not make the constraint exist.

## Keys: superkey, candidate key, primary key, foreign key

### Definitions

Let $R$ be a relation schema and $K$ a set of attributes of $R$.

- **Superkey**: $K$ is a superkey if no two distinct tuples in *any valid instance* of $R$ can have the same values on $K$. Formally: for all $t_1 \neq t_2$, $t_1[K] \neq t_2[K]$. The set of **all** attributes is always a superkey (because there are no duplicate tuples).
- **Candidate key** (also simply called **key**): a **minimal** superkey: a superkey from which no attribute can be removed without losing uniqueness. So a key has two properties: **uniqueness** and **minimality (irreducibility)**.
- **Primary key (PK)**: the one candidate key chosen by the designer to identify tuples. Its attributes may not be NULL (entity integrity). It is underlined in schemas: Student(<u>sid</u>, name, major, year).
- **Alternate (secondary) key**: every candidate key that was not chosen as primary key. In SQL it is declared `UNIQUE`.
- **Composite key**: a key with more than one attribute, e.g. Enrolment(<u>sid, cid</u>, grade).
- **Foreign key (FK)**: a set of attributes $FK$ in relation $R_1$ that refers to the primary key $PK$ of relation $R_2$. The attributes must have the same domains, and for every tuple $t_1$ of $R_1$, either $t_1[FK]$ is NULL or there is a tuple $t_2$ in $R_2$ with $t_1[FK] = t_2[PK]$. $R_1$ is the **referencing** (child) relation, $R_2$ the **referenced** (parent) relation. $R_1$ and $R_2$ may be the same relation (a *recursive* foreign key, e.g. Employee.manager_id → Employee.emp_id).

Every candidate key is a superkey, but not every superkey is a candidate key:

$$
\text{primary key} \subseteq \text{candidate keys} \subseteq \text{superkeys}
$$

(read: the primary key is one of the candidate keys, and every candidate key is one of the superkeys).

### Intuition

A superkey is "enough information to find exactly one row", maybe with extra, unnecessary attributes. A candidate key is "just enough, nothing extra". The primary key is "the candidate key we decided to use". A foreign key is a "pointer" from one table to a row of another table.

### How to find all keys

Keys come from the **meaning** of the data (the business rules), not from looking at one instance. Steps:

1. Decide which attribute sets must be unique by the rules of the real world.
2. Check minimality: for each candidate, try removing each attribute; if the rest is still unique, the set was not minimal.
3. Every superset of a candidate key is a superkey. If a relation with $n$ attributes has a single key with $k$ attributes, it has exactly $2^{\,n-k}$ superkeys (the key plus any subset of the other $n-k$ attributes).

> [!EXAMPLE] Keys of the running example
> - **Student(sid, name, major, year)**: two students can share a name, so {name} is not a key. {sid} is unique and has one attribute, so it is minimal: {sid} is the candidate key and the primary key. Superkeys: every set that contains sid: $2^{4-1} = 8$ superkeys, e.g. {sid}, {sid, name}, {sid, name, major, year}.
> - **Enrolment(sid, cid, grade)**: one student takes many courses, so {sid} alone is not unique; one course has many students, so {cid} alone is not unique. {sid, cid} is unique (a student is enrolled in a course at most once). It is minimal because neither part alone works. Candidate key: {sid, cid}. Superkeys: {sid, cid} and {sid, cid, grade}: $2^{3-2} = 2$.
> - **Foreign keys**: Enrolment.sid → Student.sid and Enrolment.cid → Course.cid. Here the foreign-key attributes are also parts of the primary key.

> [!EXAMPLE] A relation with several candidate keys
> Employee(empID, taxID, email, name, dept). Business rules: every employee has a unique company ID, a unique tax ID and a unique company e-mail address. Names and departments repeat.
>
> - Candidate keys: {empID}, {taxID}, {email}. Each one is unique and has a single attribute, so each is minimal.
> - {empID, name} is a **superkey** but **not** a candidate key: removing name still leaves a unique set.
> - Primary key: we choose {empID} (short, stable, never changes). Alternate keys: {taxID} and {email}, declared `UNIQUE`.
>
> **How many superkeys?** A subset of the 5 attributes is a superkey if it contains at least one of empID, taxID, email. Count the opposite: subsets that contain **none** of them are subsets of {name, dept}: $2^2 = 4$. All subsets: $2^5 = 32$. Superkeys: $32 - 4 = 28$.

> [!EXAMPLE] Listing all superkeys from given candidate keys
> $R(A, B, C, D)$ has candidate keys $\{A\}$ and $\{B, C\}$.
>
> 1. Supersets of $\{A\}$: add any subset of $\{B, C, D\}$: $2^3 = 8$ sets: A, AB, AC, AD, ABC, ABD, ACD, ABCD.
> 2. Supersets of $\{B, C\}$ that do **not** contain A (to avoid counting twice): add any subset of $\{D\}$: $2^1 = 2$ sets: BC, BCD.
>
> Total: $8 + 2 = 10$ superkeys. Note that {B, C, D} is a superkey but not a candidate key (D is unnecessary), and {B} alone is not a superkey.

> [!EXAMPLE] What an instance can and cannot tell you
> | A | B | C |
> |---|---|---|
> | 1 | x | p |
> | 2 | x | q |
> | 3 | y | p |
>
> In this instance, {A} has no repeated values, and so do {B, C}. But we **cannot conclude** that {A} or {B, C} is a key: a later insert might repeat them. What we **can** conclude: {B} is **not** a key (x repeats) and {C} is **not** a key (p repeats). An instance can only *disprove* a key; the schema's rules *define* it.

> [!WATCH-OUT]
> - "Minimal" means **no attribute can be removed**, not "has the fewest attributes". {B, C} above is a candidate key even though {A} is shorter.
> - A **superkey is not necessarily a key**. The set of all attributes is always a superkey, but usually not minimal.
> - A foreign key does **not** have to be unique in the referencing table (many enrolments have sid S1), and it **may** be NULL unless declared otherwise. It must reference a **primary key or other candidate key** (a `UNIQUE` column) of the parent table.
> - The foreign key and the referenced key may have **different names** (e.g. Employee.manager_id → Employee.emp_id); what must match is the **domain**.
> - Do not use a non-stable attribute (name, e-mail that can change) as primary key if a stable identifier exists.

## Relational algebra: selection, projection and rename

### What is relational algebra?

**Relational algebra** is a **procedural** query language: an expression tells *which operations* to apply, in *which order*, to get the result. Every operator takes one or two relations and returns a **new relation**. This property is called **closure**, and it is why operators can be **nested (composed)** freely, like arithmetic: $\pi_{name}(\sigma_{year = 3}(Student))$.

The **six fundamental operators** are: selection $\sigma$, projection $\pi$, union $\cup$, set difference $-$, Cartesian product $\times$, and rename $\rho$. All other operators (intersection, joins, division) can be expressed with these six. A query language that can express everything relational algebra can is called **relationally complete**; SQL is relationally complete.

In comparison, **relational calculus** (tuple and domain calculus) is **declarative**: it says *what* the result is, not how to compute it. Codd proved that the two are equally expressive. SQL is mostly declarative and is based on both.

### Selection $\sigma$ (choose rows)

$$
\sigma_{\theta}(R) = \{\, t \in R \mid \theta(t) \text{ is true} \,\}
$$

The condition $\theta$ is built from comparisons ($=, \neq, <, \leq, >, \geq$) between attributes and constants, combined with $\land$ (and), $\lor$ (or), $\lnot$ (not). The result has the **same schema** as $R$ (same degree) and **at most as many tuples**: $0 \leq \lvert \sigma_\theta(R) \rvert \leq \lvert R \rvert$. Selection is **commutative**: $\sigma_{\theta_1}(\sigma_{\theta_2}(R)) = \sigma_{\theta_2}(\sigma_{\theta_1}(R)) = \sigma_{\theta_1 \land \theta_2}(R)$.

### Projection $\pi$ (choose columns)

$$
\pi_{A_1, \ldots, A_k}(R) = \{\, t[A_1, \ldots, A_k] \mid t \in R \,\}
$$

The result keeps only the listed attributes. Because the result is a set, **duplicate tuples are removed**. So $\lvert \pi(R) \rvert \leq \lvert R \rvert$, with equality guaranteed if the projected attributes contain a key of $R$.

### Rename $\rho$

$\rho_{S}(R)$ renames the relation $R$ to $S$. $\rho_{S(B_1, \ldots, B_n)}(R)$ also renames the attributes. Rename is needed when a relation is used **twice** in one query (a self-join) or to make two relations union-compatible.

> [!EXAMPLE] Selection on Enrolment
> Query: "enrolments with a grade better than 3".
>
> $$
> \sigma_{grade > 3}(Enrolment)
> $$
>
> Check each of the 7 tuples: grades 5, 4, 3, 3, 5, 4, 2. The condition is true for 5, 4, 5, 4.
>
> | sid | cid | grade |
> |---|---|---|
> | S1 | C1 | 5 |
> | S1 | C2 | 4 |
> | S2 | C2 | 5 |
> | S3 | C1 | 4 |
>
> Degree 3 (unchanged), cardinality 4 (was 7).
>
> With a compound condition: $\sigma_{cid = \text{'C1'} \land grade \geq 4}(Enrolment)$ gives (S1, C1, 5) and (S3, C1, 4).

> [!EXAMPLE] Projection removes duplicates
> Query: "which majors do our students have?"
>
> $$
> \pi_{major}(Student)
> $$
>
> The column has the values BI, CS, BI, Econ. The second BI is a duplicate and is removed:
>
> | major |
> |---|
> | BI |
> | CS |
> | Econ |
>
> Cardinality 3, although Student has 4 tuples. In SQL you must write `SELECT DISTINCT major FROM Student` to get the same result; plain `SELECT major` returns 4 rows.

> [!EXAMPLE] Composition: selection, then projection
> Query: "names of third-year students".
>
> $$
> \pi_{name}(\sigma_{year = 3}(Student))
> $$
>
> Step 1: $\sigma_{year=3}(Student)$ = {(S2, Bence, CS, 3), (S3, Csilla, BI, 3)}.
> Step 2: project on name: {Bence, Csilla}.
>
> ```sql
> SELECT DISTINCT name
> FROM Student
> WHERE year = 3;
> ```
>
> Note the order: $\sigma$ must come **inside**. $\sigma_{year=3}(\pi_{name}(Student))$ is **invalid**, because after the projection the attribute year no longer exists.

> [!WATCH-OUT]
> - **Selection ($\sigma$) picks rows; projection ($\pi$) picks columns.** SQL's `SELECT` clause corresponds to **projection** $\pi$, and SQL's `WHERE` clause corresponds to **selection** $\sigma$. The names are confusing; remember this mapping.
> - Projection removes duplicates in algebra, SQL `SELECT` does not (unless `DISTINCT`).
> - $\pi_{A}(\pi_{A,B}(R)) = \pi_A(R)$ is fine, but $\pi_{A,B}(\pi_{A}(R))$ is invalid: B was already removed.
> - Writing the condition with attributes that are not in the relation is an error, so always check the schema at each step of a composed expression.

## Relational algebra: set operations and the Cartesian product

### Union compatibility

The set operations union, intersection and difference need two **union-compatible** (type-compatible) relations: they must have the **same degree** and the $i$-th attributes must have **compatible domains**, for every $i$. The result takes the attribute names of the first operand. You cannot take the union of Student and Course directly, but you can take the union of $\pi_{sid}(\ldots)$ with another $\pi_{sid}(\ldots)$.

### The operators

| Operator | Definition | Size of the result |
|---|---|---|
| Union $R \cup S$ | tuples in $R$ or in $S$ (or both), duplicates removed | between $\max(\lvert R \rvert, \lvert S \rvert)$ and $\lvert R \rvert + \lvert S \rvert$ |
| Intersection $R \cap S$ | tuples in both $R$ and $S$ | between 0 and $\min(\lvert R \rvert, \lvert S \rvert)$ |
| Difference $R - S$ | tuples in $R$ but not in $S$ | between 0 and $\lvert R \rvert$ |
| Cartesian product $R \times S$ | every tuple of $R$ combined with every tuple of $S$ | exactly $\lvert R \rvert \cdot \lvert S \rvert$ |

Properties: union and intersection are **commutative** and **associative**; difference is **not** commutative ($R - S \neq S - R$ in general). Intersection is not fundamental: $R \cap S = R - (R - S)$.

The **Cartesian product** (cross product) does **not** need union compatibility. The result schema is all attributes of $R$ followed by all attributes of $S$, so its **degree** is $\deg(R) + \deg(S)$. If both have an attribute with the same name, it is prefixed with the relation name (Student.sid, Enrolment.sid) or renamed with $\rho$.

> [!EXAMPLE] Union, intersection and difference of student sets
> Let
>
> - $A = \pi_{sid}(\sigma_{cid = \text{'C1'}}(Enrolment))$ = students enrolled in Databases = {S1, S2, S3}
> - $B = \pi_{sid}(\sigma_{cid = \text{'C3'}}(Enrolment))$ = students enrolled in Accounting = {S1, S3}
>
> | Expression | Meaning | Result |
> |---|---|---|
> | $A \cup B$ | took Databases **or** Accounting | {S1, S2, S3} |
> | $A \cap B$ | took **both** | {S1, S3} |
> | $A - B$ | took Databases but **not** Accounting | {S2} |
> | $B - A$ | took Accounting but not Databases | {} (empty) |
>
> The same in SQL:
>
> ```sql
> SELECT sid FROM Enrolment WHERE cid = 'C1'
> EXCEPT            -- UNION / INTERSECT for the other two
> SELECT sid FROM Enrolment WHERE cid = 'C3';
> ```

> [!EXAMPLE] Difference: students with no enrolment
> Query: "IDs of students who are not enrolled in any course".
>
> $$
> \pi_{sid}(Student) - \pi_{sid}(Enrolment)
> $$
>
> $\pi_{sid}(Student)$ = {S1, S2, S3, S4}; $\pi_{sid}(Enrolment)$ = {S1, S2, S3} (duplicates removed). Difference: **{S4}**. Both operands have one attribute sid with the same domain, so they are union-compatible.
>
> Questions with "not", "never", "no" usually need a **difference**.

> [!EXAMPLE] Cartesian product size and selection on top
> $Student \times Enrolment$ has degree $4 + 3 = 7$ and cardinality $4 \cdot 7 = 28$. Most of these 28 tuples are meaningless combinations, e.g. Anna's row paired with Bence's enrolment. Keeping only the matching pairs:
>
> $$
> \sigma_{Student.sid = Enrolment.sid}(Student \times Enrolment)
> $$
>
> keeps 7 tuples (one for each enrolment). This "product followed by selection" is exactly what a **join** does, which is the next section.
>
> Small illustration with $R = \{(1), (2)\}$ over attribute A and $S = \{(x), (y), (z)\}$ over attribute B: $R \times S$ = {(1,x), (1,y), (1,z), (2,x), (2,y), (2,z)}: $2 \cdot 3 = 6$ tuples.

> [!WATCH-OUT]
> - Union, intersection and difference need **union compatibility**; the Cartesian product does **not**.
> - The degree of $R \times S$ is the **sum** of the degrees, the cardinality is the **product** of the cardinalities. Do not multiply the degrees.
> - Union removes duplicates, so $\lvert R \cup S \rvert$ is usually **less** than $\lvert R \rvert + \lvert S \rvert$. In SQL, `UNION` removes duplicates and `UNION ALL` keeps them.
> - If either operand of $\times$ is empty, the product is empty.

## Relational algebra: joins

### Definitions

A **join** combines tuples from two relations that are related to each other.

- **Theta join**: $R \bowtie_{\theta} S = \sigma_{\theta}(R \times S)$, where $\theta$ is any condition comparing attributes of $R$ and $S$ with $=, \neq, <, \leq, >, \geq$.
- **Equijoin**: a theta join whose condition uses only equality ($=$). Both join columns appear in the result.
- **Natural join** $R \bowtie S$: an equijoin on **all attributes with the same name** in $R$ and $S$, followed by keeping only **one copy** of each common attribute. If $R$ and $S$ have no common attribute, $R \bowtie S = R \times S$.
- **Outer joins** keep the tuples that have no partner ("dangling tuples") and fill the missing attributes with NULL:
  - **Left outer join** (written R ⟕ S): all tuples of $R$, matched or not.
  - **Right outer join** (R ⟖ S): all tuples of $S$.
  - **Full outer join** (R ⟗ S): all tuples of both.
- **Semijoin** (R ⋉ S): the tuples of $R$ that have at least one partner in $S$, with only $R$'s attributes: $\pi_{attrs(R)}(R \bowtie S)$.

The joins that drop unmatched tuples (theta, equi, natural) are called **inner joins**.

### Intuition

A natural join "follows the foreign key": every Enrolment row is completed with the data of its Student. An outer join says "and do not forget the ones with no partner".

> [!EXAMPLE] Natural join Student ⋈ Enrolment
> The common attribute is **sid**. Each enrolment is matched with its student; S4 has no enrolment and disappears.
>
> | sid | name | major | year | cid | grade |
> |---|---|---|---|---|---|
> | S1 | Anna | BI | 2 | C1 | 5 |
> | S1 | Anna | BI | 2 | C2 | 4 |
> | S1 | Anna | BI | 2 | C3 | 3 |
> | S2 | Bence | CS | 3 | C1 | 3 |
> | S2 | Bence | CS | 3 | C2 | 5 |
> | S3 | Csilla | BI | 3 | C1 | 4 |
> | S3 | Csilla | BI | 3 | C3 | 2 |
>
> Degree: $4 + 3 - 1 = 6$ (sid appears once). Cardinality: 7. An **equijoin** $Student \bowtie_{Student.sid = Enrolment.sid} Enrolment$ gives the same 7 rows but with **7 columns**, because both Student.sid and Enrolment.sid are kept.
>
> ```sql
> SELECT * FROM Student NATURAL JOIN Enrolment;
> -- or, more common:
> SELECT s.*, e.cid, e.grade
> FROM Student s JOIN Enrolment e ON s.sid = e.sid;
> ```

> [!EXAMPLE] Left outer join keeps David
> Student ⟕ Enrolment (on sid) contains the 7 rows above **plus** one row for S4:
>
> | sid | name | major | year | cid | grade |
> |---|---|---|---|---|---|
> | S4 | David | Econ | 1 | NULL | NULL |
>
> Total 8 rows. A right outer join Student ⟖ Enrolment gives just the 7 rows of the inner join, because every enrolment has a student (referential integrity).
>
> ```sql
> SELECT s.name, e.cid, e.grade
> FROM Student s LEFT OUTER JOIN Enrolment e ON s.sid = e.sid;
> ```

> [!EXAMPLE] Theta join with a non-equality condition
> Query: "pairs of courses where the first is worth more credits than the second". Course is used twice, so we rename one copy:
>
> $$
> \pi_{C1.title,\, C2.title}\big(\rho_{C1}(Course) \bowtie_{C1.credits > C2.credits} \rho_{C2}(Course)\big)
> $$
>
> Credits: Databases 5, Statistics 4, Accounting 3. The product has $3 \cdot 3 = 9$ pairs; the condition keeps 3:
>
> | C1.title | C2.title |
> |---|---|
> | Databases | Statistics |
> | Databases | Accounting |
> | Statistics | Accounting |

> [!EXAMPLE] A three-table query, step by step
> Query: "names of students who got a 5 in Databases".
>
> $$
> \pi_{name}\big(\sigma_{title = \text{'Databases'} \land grade = 5}(Student \bowtie Enrolment \bowtie Course)\big)
> $$
>
> 1. $Student \bowtie Enrolment$: the 7-row table above.
> 2. $\bowtie Course$ on cid adds title, credits, dept.
> 3. $\sigma$: title Databases (cid C1) and grade 5 leaves only (S1, Anna, ..., C1, 5, Databases, ...).
> 4. $\pi_{name}$: **{Anna}**.
>
> A more efficient but equivalent expression pushes the selections down (this is what the query optimizer does):
>
> $$
> \pi_{name}\Big(Student \bowtie \pi_{sid}\big(\sigma_{grade=5}(Enrolment) \bowtie \sigma_{title = \text{'Databases'}}(Course)\big)\Big)
> $$
>
> ```sql
> SELECT DISTINCT s.name
> FROM Student s
> JOIN Enrolment e ON s.sid = e.sid
> JOIN Course c    ON e.cid = c.cid
> WHERE c.title = 'Databases' AND e.grade = 5;
> ```

> [!WATCH-OUT]
> - The natural join joins on **all** attributes with equal names. If two tables accidentally share an attribute name (for example both have `name`), the natural join also requires those to be equal, and you get a wrong (usually too small) result. Rename first.
> - Natural join: common columns appear **once**. Equijoin: they appear **twice**.
> - Inner joins **lose** tuples without a partner. If the question says "all students, including those with no courses", you need an **outer** join.
> - $R \bowtie S$ with no common attributes is a Cartesian product, not an empty result.

## Division and translating queries

### Division

**Division** $R \div S$ answers "**for all**" questions: "students who took **all** courses", "suppliers who supply **every** part".

Let $R$ have attributes $X \cup Y$ and $S$ have attributes $Y$ (the attributes of $S$ are a subset of those of $R$). Then $R \div S$ has attributes $X$, and it contains a tuple $x$ exactly when $x$ is combined in $R$ with **every** tuple $y$ of $S$:

$$
R \div S = \{\, x \mid \forall y \in S : (x, y) \in R \,\}
$$

Division is not fundamental. It can be written with the basic operators:

$$
R \div S = \pi_X(R) - \pi_X\big((\pi_X(R) \times S) - R\big)
$$

Read it as: "all candidates $x$, minus those that are **missing** at least one $y$". $(\pi_X(R) \times S)$ is everything that *would* be in $R$ if every candidate had every $y$; subtracting $R$ leaves the missing combinations.

> [!EXAMPLE] Students who took all courses
> $$
> \pi_{sid, cid}(Enrolment) \div \pi_{cid}(Course)
> $$
>
> Here $X = \{sid\}$, $Y = \{cid\}$, $S = \pi_{cid}(Course)$ = {C1, C2, C3}.
>
> 1. Candidates: $\pi_{sid}(Enrolment)$ = {S1, S2, S3}.
> 2. All combinations: $\{S1, S2, S3\} \times \{C1, C2, C3\}$ = 9 tuples.
> 3. Missing combinations: those 9 minus the 7 real enrolments = {(S2, C3), (S3, C2)}.
> 4. Candidates that miss something: $\pi_{sid}$ = {S2, S3}.
> 5. Result: {S1, S2, S3} − {S2, S3} = **{S1}**.
>
> Check: Anna (S1) is enrolled in C1, C2 and C3. Correct.
>
> If we divide by $\pi_{cid}(\sigma_{dept \neq \text{'ECON'}}(Course))$ = {C1, C2} instead ("students who took every non-economics course"), the result is **{S1, S2}**: S3 is missing C2.
>
> SQL has no division operator. Two common forms:
>
> ```sql
> -- Double negation: there is no course that the student did not take
> SELECT s.sid FROM Student s
> WHERE NOT EXISTS (
>   SELECT * FROM Course c
>   WHERE NOT EXISTS (
>     SELECT * FROM Enrolment e
>     WHERE e.sid = s.sid AND e.cid = c.cid));
>
> -- Counting
> SELECT sid FROM Enrolment
> GROUP BY sid
> HAVING COUNT(DISTINCT cid) = (SELECT COUNT(*) FROM Course);
> ```

### Translating English into algebra: a method

1. **Find the relations** that contain the needed data (look at every attribute mentioned).
2. **Join** them along the foreign keys (natural join or equijoin).
3. **Select** the rows with the conditions ($\sigma$).
4. **Project** onto the requested attributes ($\pi$).
5. Look for keywords: "not / never / no" → **difference**; "or / either" → **union** (or $\lor$); "both ... and ..." on different rows → **intersection**; "all / every" → **division**; "including those without" → **outer join**; the same table twice ("pairs", "same as", "more than another") → **rename** + theta join.

### Algebra to SQL dictionary

| Relational algebra | SQL |
|---|---|
| $\sigma_\theta(R)$ | `SELECT * FROM R WHERE θ` |
| $\pi_{A,B}(R)$ | `SELECT DISTINCT A, B FROM R` |
| $\rho_{S}(R)$ | `FROM R AS S` (alias) |
| $R \cup S$, $R \cap S$, $R - S$ | `UNION`, `INTERSECT`, `EXCEPT` (`MINUS` in Oracle) |
| $R \times S$ | `FROM R, S` or `FROM R CROSS JOIN S` |
| $R \bowtie_\theta S$ | `FROM R JOIN S ON θ` |
| $R \bowtie S$ | `FROM R NATURAL JOIN S` |
| R ⟕ S | `FROM R LEFT OUTER JOIN S ON ...` |
| $R \div S$ | `NOT EXISTS ... NOT EXISTS` or `GROUP BY ... HAVING COUNT` |

> [!EXAMPLE] Two more translations
> **(a) "Titles of courses that no BI student takes."**
>
> $$
> \pi_{title}(Course) - \pi_{title}\big(\sigma_{major = \text{'BI'}}(Student) \bowtie Enrolment \bowtie Course\big)
> $$
>
> BI students: S1, S3. Their courses: C1, C2, C3 (S1 takes all three). So the second part is {Databases, Statistics, Accounting} and the result is **empty**. (Projecting on title is safe here because titles are unique; in general, subtract on the key cid first and then join back to get titles.)
>
> **(b) "IDs of students who took Databases or Statistics with a grade of at least 4."**
>
> $$
> \pi_{sid}\big(\sigma_{(cid = \text{'C1'} \lor cid = \text{'C2'}) \land grade \geq 4}(Enrolment)\big)
> $$
>
> Matching tuples: (S1, C1, 5), (S1, C2, 4), (S2, C2, 5), (S3, C1, 4). Result after duplicate removal: **{S1, S2, S3}**.

> [!WATCH-OUT]
> - In $R \div S$, the attributes of $S$ must be a **subset** of the attributes of $R$; project $R$ onto exactly $X \cup Y$ first (here $\pi_{sid,cid}$), or extra attributes such as grade make the division wrong.
> - "Took **a** course with grade 5" is a selection; "took **all** courses" is a division. Do not use $\cap$ of selections for "all": $\sigma_{cid = \text{'C1'} \land cid = \text{'C2'}}$ is always empty, because one tuple cannot have two cid values at once.
> - Projecting too early can lose the attribute you need later, and projecting on a non-key attribute before a difference can give wrong answers when values repeat.

## Formula and cheat sheet

### DBMS

| Item | Remember |
|---|---|
| Tasks | Definition (DDL), manipulation (DML), storage/access, query optimisation, concurrency, recovery, security, integrity, data independence, catalog |
| Components | DDL compiler, DML compiler/parser, optimizer, execution engine, storage manager (file, buffer, authorisation/integrity, transaction managers), catalog, disk |
| ACID | Atomicity, Consistency, Isolation, Durability |
| ANSI/SPARC | External (many views) → conceptual (one) → internal (one) |
| Logical independence | Change the conceptual schema, views and programs unchanged |
| Physical independence | Change the internal schema, conceptual schema unchanged |

### Relational model

| Item | Remember |
|---|---|
| Relation | $r \subseteq D_1 \times \cdots \times D_n$, a set of tuples |
| Degree / cardinality | number of attributes / number of tuples |
| Properties | no duplicate tuples, unordered tuples, unordered attributes, atomic values, unique attribute names |
| Schema vs instance | intension (structure, stable) vs extension (current data) |
| Constraints | domain, key, entity integrity (PK not NULL), referential integrity (FK matches a PK or is NULL), semantic (CHECK, assertions, triggers) |
| Keys | superkey (unique) ⊇ candidate key (unique + minimal) ∋ primary key (chosen); alternate = other candidate keys |
| Superkey count | one key of $k$ attributes among $n$: $2^{\,n-k}$ superkeys |

### Relational algebra

| Operator | Notation | Degree of result | Cardinality of result |
|---|---|---|---|
| Selection | $\sigma_\theta(R)$ | $\deg R$ | $\leq \lvert R \rvert$ |
| Projection | $\pi_{L}(R)$ | number of attributes in $L$ | $\leq \lvert R \rvert$ (duplicates removed) |
| Rename | $\rho_{S(B_1..B_n)}(R)$ | $\deg R$ | $\lvert R \rvert$ |
| Union | $R \cup S$ | $\deg R$ | $\max \ldots \lvert R \rvert + \lvert S \rvert$ |
| Intersection | $R \cap S = R - (R - S)$ | $\deg R$ | $0 \ldots \min$ |
| Difference | $R - S$ | $\deg R$ | $0 \ldots \lvert R \rvert$ |
| Cartesian product | $R \times S$ | $\deg R + \deg S$ | $\lvert R \rvert \cdot \lvert S \rvert$ |
| Theta join | $R \bowtie_\theta S = \sigma_\theta(R \times S)$ | $\deg R + \deg S$ | $0 \ldots \lvert R \rvert \cdot \lvert S \rvert$ |
| Natural join | $R \bowtie S$ | $\deg R + \deg S - $ (common) | $0 \ldots \lvert R \rvert \cdot \lvert S \rvert$ |
| Left outer join | R ⟕ S | as the join | $\geq \lvert R \rvert$ (every $R$ tuple appears at least once) |
| Division | $R \div S = \pi_X(R) - \pi_X((\pi_X(R) \times S) - R)$ | $\deg R - \deg S$ | $\leq \lvert \pi_X(R) \rvert$ |

- Fundamental six: $\sigma, \pi, \cup, -, \times, \rho$.
- Union compatibility: same degree, compatible domains, position by position. Needed for $\cup, \cap, -$.
- SQL mapping: `SELECT` = $\pi$, `WHERE` = $\sigma$, `FROM R, S` = $\times$, `JOIN ... ON` = $\bowtie_\theta$, `UNION / INTERSECT / EXCEPT` = $\cup, \cap, -$.

## How it's asked in the exam

The exam text for this topic is: *"Tasks and components of database management systems. Relational data model (relation and its properties, schemas, constraint types, concepts of super key, key, primary key, foreign key). Relational query language: relational algebra."* Expect a mix of definitions, explanations and small exercises on a sample database.

### Typical questions

1. **"List and explain the tasks of a DBMS."** Give at least 6–8 tasks with one sentence and one example each (definition, manipulation, storage, optimisation, concurrency, recovery, security, integrity, data independence). Mention ACID.
2. **"Describe the components of a DBMS."** Draw the component diagram: query processor (parser, optimizer, executor) on top, storage manager (buffer, file, transaction, authorisation managers) below, the catalog on the side, disk at the bottom. Mention the users (DBA).
3. **"Explain the three-schema architecture and data independence."** Draw the three levels, name the mappings, define logical and physical independence with one example each.
4. **"Define a relation and list its properties."** Give the formal definition ($r \subseteq D_1 \times \cdots \times D_n$), the terms (tuple, attribute, domain, degree, cardinality) and the properties (no duplicates, no order, atomic values).
5. **"What is the difference between a schema and an instance?"**
6. **"Name the types of integrity constraints"**, often with: "which constraint does this insert violate?"
7. **"Define superkey, candidate key, primary key and foreign key. Give all keys of this relation."** Use the business rules; show minimality; list superkeys if asked.
8. **"Write relational algebra expressions for these queries"** on a 2–3 table schema, and sometimes **"evaluate this expression on the given tables"** or **"write the same in SQL"**.
9. **"List the operators of relational algebra"**, with the fundamental ones and the derived ones (intersection, joins, division and their definitions in basic operators).

### How to structure an answer

- **Define first**, precisely, in one or two sentences.
- **Explain** with intuition or a diagram.
- **Give an example** from a small sample database. A running example (Student, Course, Enrolment) makes every definition concrete.
- **Contrast** with related terms (superkey vs candidate key, selection vs projection, natural join vs equijoin, logical vs physical independence).

> [!EXAM-TIP]
> When asked to write a relational algebra query, write it **step by step** with intermediate names, then combine:
> $T_1 = \sigma_{grade = 5}(Enrolment)$, $T_2 = T_1 \bowtie Student$, $Result = \pi_{name}(T_2)$.
> This shows your reasoning and earns partial credit even if one step is wrong. Always check that every attribute you use still exists at that step.

> [!EXAM-TIP]
> For key questions, always state both properties of a candidate key: **uniqueness** and **minimality**. Then show minimality explicitly: "if we remove cid from {sid, cid}, {sid} is not unique because S1 has three enrolments". Examiners look for this justification.

> [!EXAMPLE] A model answer: "Define the keys of a relation"
> "A **superkey** of a relation schema R is a set of attributes K such that no two distinct tuples of any valid instance agree on K. A **candidate key** is a minimal superkey: no proper subset of it is a superkey. A relation can have several candidate keys; the designer chooses one as the **primary key**, which may not contain NULL (entity integrity); the others are **alternate keys**. A **foreign key** is a set of attributes in one relation whose values must match the primary key of another (or the same) relation, or be NULL (referential integrity). For example, in Enrolment(sid, cid, grade), {sid, cid} is the primary key, {sid, cid, grade} is a superkey but not a key, and sid is a foreign key to Student."

## Summary

- A **DBMS** defines, stores, retrieves, updates and protects shared data. Its tasks: data definition (DDL), manipulation (DML), storage and access, query optimisation, concurrency control, recovery, security, integrity, data independence and catalog management. Transactions are **ACID**.
- **Components**: DDL compiler, DML compiler/parser, query optimizer, execution engine, storage manager (file manager, buffer manager, authorisation/integrity manager, transaction manager), catalog (data dictionary) and disk storage; users include the DBA.
- The **ANSI/SPARC architecture** has external (many views), conceptual (one) and internal (one) levels. **Logical data independence** protects programs from conceptual changes; **physical data independence** protects the conceptual schema from storage changes.
- A **relation** is a set of tuples, a subset of the Cartesian product of domains. **Degree** = number of attributes, **cardinality** = number of tuples. Properties: no duplicate tuples, no order of tuples or attributes, atomic values.
- A **schema** is the stable structure (intension); an **instance** is the current data (extension).
- **Constraints**: domain, key, entity integrity (primary key not NULL), referential integrity (foreign key matches an existing key or is NULL), and semantic/general constraints (CHECK, assertions, triggers). **NULL** means unknown or not applicable and leads to three-valued logic.
- **Superkey**: unique. **Candidate key**: unique and minimal. **Primary key**: the chosen candidate key. **Alternate keys**: the others. **Foreign key**: refers to a key of another (or the same) relation. Keys come from business rules, not from one instance.
- **Relational algebra** is procedural and closed (operators return relations, so they compose). The fundamental operators are $\sigma$, $\pi$, $\cup$, $-$, $\times$, $\rho$; intersection, joins and division are derived.
- $\sigma$ picks rows (SQL `WHERE`), $\pi$ picks columns and removes duplicates (SQL `SELECT DISTINCT`). Set operations need **union compatibility**. $\lvert R \times S \rvert = \lvert R \rvert \cdot \lvert S \rvert$ and the degree is the sum.
- **Joins**: theta join $= \sigma_\theta(R \times S)$; equijoin uses $=$; natural join matches equal-named attributes and keeps one copy; outer joins keep unmatched tuples with NULLs. **Division** answers "for all" questions.
- To translate English to algebra: find the relations, join them, select, project; "not" → difference, "all" → division, "including those without" → outer join.
