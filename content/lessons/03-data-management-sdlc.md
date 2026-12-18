# Data management in the SDLC and database administration

## Overview and key terms

Almost every information system stores data in a database. The **software development life cycle (SDLC)** describes how such a system is planned, built, tested, deployed and maintained. In every phase of the SDLC there are **data-centred activities**: someone has to model the data, design tables, load data, test it and keep the database healthy. After the system goes live, the database must be **administered and monitored** every day. Finally, the data is only useful if people can find and understand it (**metadata**) and if it is correct (**data quality**).

This topic connects four ideas from the exam text:

1. **Data-centred activities in the SDLC**: what happens to the data in each phase of a project.
2. **Database administration and monitoring**: keeping a running database secure, available, fast and recoverable.
3. **Tasks of database administrators (DBAs)**, and how they differ from the tasks of data administrators (DAs).
4. **Metadata and data quality management**: "data about data", and how an organisation measures and improves the quality of its data.

The framing follows the standard textbooks: Hoffer, Ramesh and Topi, *Modern Database Management*, and Coronel and Morris, *Database Systems: Design, Implementation and Management*. SQL examples use PostgreSQL syntax unless stated otherwise.

### Key terms

| Term | Meaning |
|---|---|
| SDLC | Software (or systems) development life cycle: the phases of building an information system, from planning to maintenance |
| DBLC | Database life cycle: the phases of building and running the database part of a system (Coronel and Morris) |
| Conceptual data model | A technology-independent model of the data, usually an ER diagram (entities, attributes, relationships) |
| Logical data model | The conceptual model translated into a data model type (usually relational tables), normalised |
| Physical design | Decisions about how data is stored in a specific DBMS: data types, indexes, partitions, file placement |
| DDL | Data definition language: SQL statements such as `CREATE TABLE`, `ALTER TABLE`, `CREATE INDEX` |
| ETL | Extract, transform, load: moving data from source systems into a target database |
| DA | Data administrator: a business-oriented, organisation-wide role that plans and governs data as a resource |
| DBA | Database administrator: a technical role responsible for designing, running and protecting specific databases |
| Backup | A copy of the data that can be used to restore the database after a loss |
| RPO | Recovery point objective: the maximum acceptable data loss, measured in time |
| RTO | Recovery time objective: the maximum acceptable time to restore service |
| Transaction log | A file in which the DBMS records every change; used for recovery |
| Monitoring | Continuously measuring the health and performance of a database |
| Execution plan | The steps the DBMS chooses to run a query (scans, joins, index use) |
| Metadata | Data that describes other data: definitions, structure, origin, rules, usage |
| Data dictionary / system catalog | Stores of metadata; the system catalog is the DBMS's own, automatically maintained dictionary |
| Data quality | The degree to which data is fit for its intended use (accurate, complete, consistent, timely, valid, unique) |
| Data governance | The policies, roles and processes that control how data is managed in an organisation |
| Data steward | A person responsible for the quality and definition of data in a specific business area |
| MDM | Master data management: keeping one consistent "golden" version of core entities such as customers and products |

> [!NOTE]
> The exam text uses "SDLC". Some books expand it as *systems* development life cycle and some as *software* development life cycle. For this topic the meaning is the same: the life cycle of an information system that contains a database.

## The SDLC and its data-centred activities

### Definition

The **SDLC** is a structured sequence of phases that an organisation follows to develop and maintain an information system. A common textbook version has seven phases:

1. **Planning** (also called project identification and selection)
2. **Analysis** (requirements gathering)
3. **Design** (logical and physical)
4. **Implementation** (construction, coding)
5. **Testing**
6. **Deployment** (installation, go-live)
7. **Maintenance** (operation and evolution)

Hoffer et al. group the phases slightly differently: planning, analysis, logical design, physical design, implementation (which includes testing and installation) and maintenance. The content is the same; only the grouping differs.

### Intuition

Think of building a house. You first decide whether a house is needed and how much it may cost (planning). Then you ask the family what rooms they need (analysis). An architect draws plans (design). Builders build it (implementation). An inspector checks it (testing). The family moves in (deployment). Over the years you repair and extend it (maintenance). The **database is the foundation** of the house: a mistake in the data design is very expensive to fix later, because every program is built on top of it.

### Data-centred activities in each phase

```mermaid
flowchart TD
    P["1. Planning: enterprise data model, scope"] --> A["2. Analysis: requirements, conceptual data model (ER)"]
    A --> D1["3a. Logical design: relational schema, normalisation"]
    D1 --> D2["3b. Physical design: indexes, partitions, storage, DDL"]
    D2 --> I["4. Implementation: create database, load and migrate data, ETL"]
    I --> T["5. Testing: test data, data validation, performance tests"]
    T --> Dep["6. Deployment: final migration, cut-over, backups set up"]
    Dep --> M["7. Maintenance: tuning, schema evolution, backup and recovery"]
    M -. "new requirements" .-> P
```

| Phase | Data-centred activities | Typical output |
|---|---|---|
| Planning | Build or update the **enterprise data model** (a high-level model of the main entities of the whole organisation); decide the scope of the project; check which existing databases are affected | Enterprise data model, project scope |
| Analysis | Collect data requirements (interviews, existing forms and reports); define business rules; build the **conceptual data model** (ER diagram) | ER diagram, list of business rules, data requirements |
| Logical design | Map the ER model to relations; **normalise** to 3NF (or BCNF); define keys and integrity constraints; design views for user groups | Relational schema in 3NF |
| Physical design | Choose data types; design **indexes**; decide on **partitioning**; consider controlled **denormalisation** for speed; plan storage and file placement; estimate size; write **DDL** | DDL scripts, index plan, storage plan |
| Implementation | Create the database; **load and migrate** existing data; build **ETL** jobs; write stored procedures, triggers; create **test data** | Running database with data |
| Testing | **Data validation** (constraints work, migrated data is correct); integrity tests; **performance and load testing**; security tests | Test reports, tuned queries |
| Deployment | Final data migration; cut-over from the old system; set up users, roles, backup jobs and monitoring | Live system |
| Maintenance | Performance **tuning**; **schema evolution** (adding columns, tables); **backup and recovery**; security patches; upgrades | Stable, evolving database |

### SDLC models

- **Waterfall**: phases run one after the other; each phase ends with a document that is "signed off". It suits projects with stable, well-known requirements. The data model is designed fully at the start. The risk is that late changes are expensive.
- **Iterative / incremental**: the system is built in several cycles; each cycle passes through analysis, design, build and test for part of the system. The data model grows step by step.
- **Agile** (e.g. Scrum): short iterations (sprints of 1–4 weeks), working software after every sprint, close contact with the customer. Data work happens continuously: **evolutionary database design**, small schema changes delivered as versioned **migration scripts** (e.g. Flyway, Liquibase, Prisma Migrate) and automated tests.
- **Prototyping** and **RAD** (rapid application development) build quick working models to clarify requirements; the database is often redesigned after the prototype.

> [!EXAMPLE] Data activities in a library system project
> A university wants a new library loan system.
> - **Planning**: the enterprise data model already contains STUDENT and STAFF. The project adds BOOK, COPY and LOAN. Budget and scope are agreed.
> - **Analysis**: librarians explain the rules: "a student may borrow at most 5 copies", "a loan lasts 30 days". The analyst draws an ER diagram: STUDENT 1:N LOAN N:1 COPY N:1 BOOK.
> - **Logical design**: the ER diagram becomes tables `book(isbn, title, ...)`, `copy(copy_id, isbn, ...)`, `loan(loan_id, copy_id, student_id, loan_date, due_date, return_date)`. The designer checks 3NF: the book title is stored only in `book`, not repeated in `copy`.
> - **Physical design**: an index on `loan(student_id)` because "show my loans" is the most frequent query; a `CHECK (due_date > loan_date)` constraint; `loan` is partitioned by year because it grows forever.
> - **Implementation**: the old Excel list of 40,000 books is cleaned and loaded with an ETL script.
> - **Testing**: testers check that every migrated copy points to an existing book (referential integrity) and that "show my loans" runs in under 100 ms with 1 million loans of synthetic test data.
> - **Deployment**: final migration over a weekend; nightly backups are scheduled.
> - **Maintenance**: a year later, an e-book feature needs a new column `format`; it is added with a migration script.

### Common pitfalls

> [!WATCH-OUT]
> - Do not confuse **logical** design (tables, keys, normalisation; independent of a specific DBMS product) with **physical** design (indexes, partitions, data types and storage in a specific DBMS).
> - **Denormalisation** is a physical design decision, made on purpose for performance, after the schema has been normalised. It is not "forgetting to normalise".
> - Testing is not only testing programs: **data** must be tested too (migrated data, constraints, performance with realistic volumes).
> - Never use real personal data as test data without **masking** (anonymising) it; this would violate privacy rules such as the GDPR.

## The database life cycle (DBLC)

### Definition

The **database life cycle (DBLC)**, as described by Coronel and Morris, is the life cycle of the database inside an information system. It has six phases:

1. **Database initial study**: analyse the company situation, define problems and constraints, set objectives, scope and boundaries.
2. **Database design**: conceptual design (ER model), DBMS software selection, logical design (tables, normalisation), physical design (storage, indexes).
3. **Implementation and loading**: install the DBMS, create the database, load or convert the data.
4. **Testing and evaluation**: test the database, fine-tune it, evaluate it (security, integrity, backup and recovery plans are checked).
5. **Operation**: the database is in daily use; users and applications work with it.
6. **Maintenance and evolution**: preventive, corrective and adaptive maintenance; changes in requirements lead to changes in the database.

### Intuition

The SDLC is the life cycle of the **whole system** (programs, user interface, processes, hardware). The DBLC is the life cycle of **one part of it, the database**. The two run in parallel and are closely linked: the DBLC is "embedded" in the SDLC. A data-centric view says that the database design should come early, because many applications will share the database for many years, while individual programs are replaced more often.

### How the DBLC maps to the SDLC

| SDLC phase | DBLC phase |
|---|---|
| Planning | Database initial study |
| Analysis | Database initial study (requirements) and conceptual design |
| Design | Database design (conceptual, DBMS selection, logical, physical) |
| Implementation | Implementation and loading |
| Testing | Testing and evaluation |
| Deployment | Implementation and loading (final load) / start of operation |
| Maintenance | Operation, maintenance and evolution |

### Three kinds of maintenance

- **Corrective maintenance**: fixing errors (e.g. a wrong constraint, a bug in a trigger).
- **Adaptive maintenance**: changing the database because the environment changes (a new law, a new DBMS version, a new business process).
- **Perfective maintenance** (sometimes "preventive"): improving performance or quality without a change in requirements (new indexes, reorganising tables).

> [!EXAMPLE] One project, two life cycles
> A web shop is being rebuilt.
> - In the **SDLC**, the team plans the shop, designs web pages, writes Java services, tests the checkout and deploys to the cloud.
> - In the **DBLC**, during the initial study they find that the old database has customer data in three different tables. In database design they choose PostgreSQL, draw an ER diagram, normalise and design indexes. In implementation and loading they migrate 250,000 customers and deduplicate them. In testing and evaluation they run a load test of 500 orders per minute and test a restore from backup. In operation the shop runs; in maintenance and evolution a new `loyalty_points` column is added (adaptive maintenance) and a slow report gets a new index (perfective maintenance).

> [!WATCH-OUT]
> - The DBLC is **not** a separate project after the SDLC. Its phases run alongside the SDLC phases.
> - "Testing and evaluation" in the DBLC includes checking the **backup and recovery** plan and security, not only queries.
> - DBMS **software selection** happens during design (before physical design), because physical design depends on the chosen product.

## Data administration vs database administration

### Definitions

- **Data administration** is a high-level, business-oriented function. The **data administrator (DA)** is responsible for the **overall management of data resources** of the organisation: data planning, data standards and definitions, policies, resolving data ownership conflicts, the enterprise data model and metadata. In many modern organisations this role is part of **data governance** (sometimes led by a Chief Data Officer).
- **Database administration** is a technical function. The **database administrator (DBA)** is responsible for the **physical design and day-to-day operation** of specific databases: installation, security, backup and recovery, performance, availability.

### Intuition

The DA is like a **city planner**: decides the rules, the naming, the zones and the long-term plan for the whole city. The DBA is like a **building engineer**: keeps specific buildings safe, running and repaired. Both care about the same resource (data), but at different levels.

### Comparison

| Aspect | Data administrator (DA) | Database administrator (DBA) |
|---|---|---|
| Focus | Data as a business resource | Databases as technical systems |
| Scope | Whole organisation | Specific databases / DBMS instances |
| Orientation | Managerial, business, policy | Technical, operational |
| Time horizon | Long term, strategic | Short to medium term, operational |
| Typical tasks | Data policies and standards, naming conventions, enterprise data model, metadata management, data ownership, data quality policies | Installation and upgrades, physical design, security and access control, backup and recovery, monitoring and tuning, availability |
| Typical skills | Business knowledge, communication, modelling | DBMS internals, SQL, operating systems, networks, scripting |
| Design level | Conceptual and logical | Logical and physical |

### Tasks of a DBA (the core list)

1. **Installation, configuration and upgrades** of the DBMS (and applying patches).
2. **Physical database design** and implementation: creating databases, tablespaces, tables, indexes; writing DDL.
3. **Security and access control**: creating users and roles, granting minimum privileges, auditing, encryption.
4. **Backup and recovery**: designing the backup strategy, testing restores, recovering after failures.
5. **Performance monitoring and tuning**: finding slow queries, adding indexes, changing configuration.
6. **Capacity planning**: predicting growth of data and load, ordering storage and hardware in time.
7. **Availability**: replication, clustering, failover, planning maintenance windows.
8. **Change management**: controlled, tested deployment of schema changes; version control of DDL.
9. **Supporting developers and users**: reviewing queries and designs, helping with SQL, providing test databases.
10. **Data loading and migration**: imports, exports, moving data between systems and versions.
11. **Licence and vendor management**: tracking DBMS licences, support contracts.
12. **Documentation and standards**: keeping database documentation and the data dictionary up to date.

Coronel and Morris group DBA tasks into **managerial** tasks (planning, organising, testing, monitoring and delivering — plus end-user support, policies, backup and recovery, security, training) and **technical** tasks (evaluating, selecting and installing the DBMS, designing and implementing databases, testing and evaluating, operating, training and supporting users, maintaining the DBMS).

> [!EXAMPLE] Who does what?
> A bank introduces a new rule: "customer birth dates must be stored in one standard format and only the KYC team may change them".
> - The **DA** writes the data standard (`birth_date`, type DATE, ISO 8601), records the definition in the business glossary, names the **data owner** (the KYC department) and updates the enterprise data model.
> - The **DBA** changes the column type with a tested migration script, creates a role `kyc_editor`, grants `UPDATE (birth_date)` only to that role, and makes sure the change is in tonight's backup.
>
> ```sql
> CREATE ROLE kyc_editor;
> GRANT SELECT ON customer TO kyc_editor;
> GRANT UPDATE (birth_date) ON customer TO kyc_editor;
> REVOKE UPDATE ON customer FROM app_user;
> ```

> [!WATCH-OUT]
> - Do not mix up the roles: **naming standards and data definitions** are DA work; **backups and indexes** are DBA work.
> - In small companies one person may do both jobs, but the **functions** are still different. Exam answers should describe the functions.
> - Some books add other specialised roles: **data steward** (quality of data in one business area), **data architect**, and **application DBA** (works with one application's development team). Mention them only as extras.

## Backup and recovery

### Definitions

- A **backup** is a copy of the database (or part of it) taken at a point in time, stored separately, used to **restore** after a failure.
- **Recovery** is the process of returning the database to a correct, consistent state after a failure, using backups and the **transaction log**.
- The **transaction log** (write-ahead log, WAL, in PostgreSQL; redo log in Oracle) records every change before it is written to the data files. With the log, the DBMS can **redo** committed transactions and **undo** uncommitted ones.

Typical failures: **media failure** (disk broken), **system crash** (power loss), **human error** (someone runs `DELETE` without `WHERE`), **software bugs**, **disasters** (fire, flood), **ransomware**.

### Types of backup

| Type | What is copied | Backup speed and size | What a restore needs |
|---|---|---|---|
| **Full** | The whole database | Slowest, largest | Only the full backup |
| **Differential** | Everything changed **since the last full** backup | Grows every day until the next full | Last full + the **latest** differential |
| **Incremental** | Everything changed **since the last backup of any type** | Fastest, smallest | Last full + **every** incremental since then, in order |
| **Transaction log backup** | The log records since the last log backup | Very small, frequent (e.g. every 15 min) | A base backup + the log chain |

Other distinctions:
- **Hot (online)** backup: the database stays available during the backup. **Cold (offline)** backup: the database is shut down first.
- **Physical** backup copies data files (e.g. `pg_basebackup`); **logical** backup exports SQL or data (e.g. `pg_dump`).
- The **3-2-1 rule**: keep at least **3** copies of the data, on **2** different media types, with **1** copy off-site (or in another cloud region).

### RPO and RTO

- **RPO (recovery point objective)**: how much data, measured in time, the business accepts to lose. RPO = 15 minutes means that after a disaster we may lose at most the last 15 minutes of work. RPO is determined by **how often** we back up (or replicate).
- **RTO (recovery time objective)**: how long the system may be down. RTO = 2 hours means service must be back within 2 hours. RTO is determined by **how fast** we can restore (size of backups, number of steps, standby servers).

### Point-in-time recovery (PITR)

If we have a base (full) backup and all **log** records since then, we can **roll forward** the database to any moment, for example to 10:04:59, one second before an accidental `DROP TABLE`. This is called **point-in-time recovery**.

> [!EXAMPLE] Full vs differential vs incremental: storage and restore steps
> A database is 500 GB. A full backup is taken every Sunday. Each day about 20 GB of **different** data changes (assume no page is changed twice in the week).
>
> | Day | Incremental backup size | Differential backup size |
> |---|---|---|
> | Sun | full 500 GB | full 500 GB |
> | Mon | 20 GB | 20 GB |
> | Tue | 20 GB | 40 GB |
> | Wed | 20 GB | 60 GB |
> | Thu | 20 GB | 80 GB |
> | Fri | 20 GB | 100 GB |
> | Sat | 20 GB | 120 GB |
> | **Total for the week** | $500 + 6 \cdot 20 = 620$ GB | $500 + (20+40+60+80+100+120) = 920$ GB |
>
> If the disk fails on Saturday night after the Saturday backup:
> - **Incremental strategy**: restore Sunday full + Mon + Tue + Wed + Thu + Fri + Sat = **7 backup sets**. If any one incremental is damaged, the later changes are lost.
> - **Differential strategy**: restore Sunday full + Saturday differential = **2 backup sets**.
>
> Conclusion: incremental backups save storage and backup time; differential backups make restore faster and simpler (better RTO).

> [!EXAMPLE] What can be restored after a crash?
> A company uses this schedule:
> - Full backup every Sunday at 01:00.
> - Differential backup every night from Monday to Saturday at 01:00.
> - Transaction log backup every 15 minutes (00:00, 00:15, ..., 10:00, 10:15, ...).
>
> On **Thursday at 10:07** the data disk fails. The log backups are stored on a different server.
>
> **Restore sequence**:
> 1. Restore the **Sunday 01:00 full** backup.
> 2. Restore the **Thursday 01:00 differential** (it contains all changes since Sunday, so Monday–Wednesday differentials are not needed).
> 3. Apply the **log backups** from 01:00 to 10:00 in order.
>
> **Result**: the database is recovered to **10:00**. The changes between 10:00 and 10:07 are lost (7 minutes), which is within the RPO of 15 minutes. If the *active* log file on a separate disk survived, a **tail-log backup** could save even those 7 minutes.
>
> **Accidental deletion variant**: if a user ran `DELETE FROM orders;` at 09:52, the DBA would use point-in-time recovery: restore the full and the differential, then apply the logs only **up to 09:51:59**, so the delete is not replayed.

### Common pitfalls

> [!WATCH-OUT]
> - **Differential** = since the last **full**; **incremental** = since the last backup **of any kind**. This is the classic exam trap.
> - A backup that has **never been test-restored** is not a reliable backup. DBAs regularly practise restores and measure the real RTO.
> - **Replication is not a backup**: an accidental `DELETE` is replicated to the replica within seconds. You still need backups and logs.
> - Keep backups **separate** from the production server (another disk, another site). A backup on the same disk dies with the disk.
> - RPO is about **data loss**, RTO is about **downtime**. Do not swap them.

## Security, availability and change management

### Security and access control

**Database security** protects data against unauthorised access, change or destruction. The DBA implements it with:

- **Authentication**: who are you? (passwords, certificates, single sign-on)
- **Authorisation**: what may you do? SQL `GRANT` and `REVOKE` on objects, best organised with **roles**.
- **Principle of least privilege**: every user and application gets only the rights it needs. An application account should not own the tables or be a superuser.
- **Views** and **row-level security** to show users only part of the data.
- **Encryption**: at rest (data files, backups) and in transit (TLS).
- **Auditing**: logging who read or changed sensitive data.
- **Patching**: applying security updates to the DBMS and the operating system.

### Availability

**Availability** is the percentage of time a system is usable. It is often given in "nines":

$$
\text{allowed downtime per year} = (1 - \text{availability}) \times 365 \times 24 \text{ hours}
$$

| Availability | Allowed downtime per year |
|---|---|
| 99% ("two nines") | 87.6 hours |
| 99.9% ("three nines") | 8.76 hours |
| 99.99% ("four nines") | about 52.6 minutes |

Techniques for **high availability (HA)**:
- **Replication**: copying changes from a primary database to one or more **replicas** (standbys). *Synchronous* replication waits for the replica to confirm each commit (no data loss, slower). *Asynchronous* replication does not wait (faster, may lose the last few transactions on failover).
- **Failover**: if the primary fails, a standby is promoted to primary, automatically or manually.
- **Clustering**: several servers work together as one database service (e.g. shared-storage clusters such as Oracle RAC, or a primary with standbys behind a cluster manager).
- **Read replicas** also spread reading load (reports) away from the primary.
- **Disaster recovery (DR)**: a standby in another data centre or region.

### Change management

Schema changes in production are risky. Good practice:
- Every change is a **versioned migration script** in version control (Git).
- Changes are tested first in development and test environments.
- Changes are reviewed (by a DBA or a senior developer) and approved.
- Each change has a **rollback plan** (or a "down" migration).
- Large changes are done in **maintenance windows** or in a backwards-compatible way (add a new column first, switch the code, remove the old column later).

### Capacity planning

**Capacity planning** predicts when the database will run out of disk, memory or CPU, so that resources are added in time.

> [!EXAMPLE] Availability and capacity calculations
> **Availability.** A contract promises 99.9% availability. Allowed downtime per year:
> $$
> (1 - 0.999) \times 365 \times 24 = 0.001 \times 8760 = 8.76 \text{ hours}
> $$
> For 99.99%: $0.0001 \times 8760 = 0.876$ hours $= 52.56$ minutes. Each extra "nine" cuts the allowed downtime by a factor of 10.
>
> **Capacity.** A database uses 300 GB of a 500 GB disk and grows by 12 GB per month. The DBA wants an alert and a disk upgrade before the disk is 80% full.
> - 80% of 500 GB = 400 GB.
> - Space left before the threshold: $400 - 300 = 100$ GB.
> - Time: $100 / 12 \approx 8.33$ months.
>
> So the DBA should plan the upgrade within about 8 months.

> [!WATCH-OUT]
> - **High availability** reduces downtime (RTO), but does not protect against logical errors such as wrong deletes; that is the job of backups.
> - Granting `ALL PRIVILEGES` to an application account "to make it work" breaks the least-privilege principle.
> - Asynchronous replication can lose the most recent commits when the primary fails; synchronous replication avoids that at the cost of latency.

## Database monitoring and performance tuning

### Definition

**Database monitoring** is the continuous collection and analysis of measurements (metrics) about a database: its resource usage, its workload and its errors. **Performance tuning** is the activity of changing the database, queries or configuration so that the system meets its performance goals (response time, throughput).

### What to monitor

| Area | Example metrics |
|---|---|
| Server resources | CPU usage, memory usage, disk I/O (reads/writes per second, latency), network |
| Memory and cache | Buffer cache hit ratio, memory used by sorts and joins |
| Workload | Queries per second, transactions per second, number of **connections** and active sessions |
| Queries | **Slow queries** (above a time threshold), most expensive queries in total, execution plans |
| Concurrency | **Locks**, blocked sessions, lock waits, **deadlocks** |
| Wait events | What sessions wait for: I/O, locks, CPU, network, log writes |
| Storage | Database and table size, **space growth**, free space in tablespaces, log file size |
| Availability | Is the server up? Replication lag, failed jobs, failed backups |
| Errors and security | Error log, failed logins, unusual access |

Tools: built-in views (PostgreSQL `pg_stat_activity`, `pg_stat_statements`, `pg_locks`; Oracle AWR reports; SQL Server Dynamic Management Views and Query Store), and external tools (e.g. Prometheus and Grafana, Zabbix, Datadog, cloud monitoring of the provider).

### Baselines, thresholds and alerts

- A **baseline** is the normal behaviour of the system, measured over a typical period (e.g. "on a normal Monday CPU is 40%, 200 transactions per second"). Without a baseline, you cannot say what is "unusual".
- A **threshold** is a limit that triggers an **alert** (e.g. "disk above 80% full", "replication lag above 60 s", "query runs longer than 5 s").
- **Proactive monitoring** looks at trends and fixes problems before users notice (e.g. disk growth, slowly rising query times). **Reactive monitoring** responds after a problem has happened (users complain, the server is down). Good DBAs aim to be proactive.

### Deadlocks

A **deadlock** happens when two transactions each hold a lock that the other one needs: T1 locks row A and waits for row B; T2 locks row B and waits for row A. Neither can continue. The DBMS detects this and **aborts one of them** (the "victim"), which must be retried. Frequent deadlocks are a sign that the application locks rows in inconsistent order.

### Tuning tools

- **Execution plan** (`EXPLAIN`, `EXPLAIN ANALYZE` in PostgreSQL and MySQL): shows how the DBMS runs a query.
- **Indexes**: speed up searches, joins and sorting; but they slow down `INSERT`, `UPDATE`, `DELETE` and use space.
- **Statistics**: the optimiser needs up-to-date statistics (`ANALYZE`) to choose good plans.
- **Query rewriting**: avoid `SELECT *`, avoid functions on indexed columns in `WHERE`, use proper joins.
- **Configuration**: memory for the buffer cache, connection limits, connection pooling.
- **Partitioning**, **denormalisation**, **materialised views** for very large data.

> [!EXAMPLE] An execution plan and an index decision
> The application often runs:
>
> ```sql
> SELECT order_id, order_date, total
> FROM orders
> WHERE customer_id = 4711;
> ```
>
> Monitoring (`pg_stat_statements`) shows this query is called 30,000 times per hour and takes about 420 ms each time. The table has 2,000,000 rows, and one customer has on average 20 orders. The DBA looks at the plan:
>
> ```text
> EXPLAIN ANALYZE SELECT order_id, order_date, total FROM orders WHERE customer_id = 4711;
>
> Seq Scan on orders  (cost=0.00..41250.00 rows=20 width=24) (actual time=0.03..418.6 rows=19 loops=1)
>   Filter: (customer_id = 4711)
>   Rows Removed by Filter: 1999981
> Execution Time: 418.7 ms
> ```
>
> **Diagnosis**: a *sequential scan* reads all 2,000,000 rows to return 19. The filter is very **selective** (about 0.001% of rows), which is the ideal case for an index.
>
> **Fix**:
>
> ```sql
> CREATE INDEX idx_orders_customer ON orders (customer_id);
> ANALYZE orders;
> ```
>
> **New plan**:
>
> ```text
> Index Scan using idx_orders_customer on orders  (cost=0.43..80.12 rows=20 width=24) (actual time=0.02..0.09 rows=19 loops=1)
>   Index Cond: (customer_id = 4711)
> Execution Time: 0.12 ms
> ```
>
> The query is now thousands of times faster. The DBA checks the cost: the `orders` table gets about 500 inserts per hour, so the extra index maintenance is small compared to the 30,000 faster reads. If the query were `WHERE status = 'PAID'` and 90% of orders were paid, an index would **not** help: the DBMS would still prefer a full scan because the filter is not selective.

> [!EXAMPLE] Buffer cache hit ratio
> In one hour the DBMS requested 1,000,000 data pages (logical reads). 30,000 of them were not in memory and had to be read from disk (physical reads).
> $$
> \text{hit ratio} = 1 - \frac{\text{physical reads}}{\text{logical reads}} = 1 - \frac{30\,000}{1\,000\,000} = 0.97 = 97\%
> $$
> For an OLTP system a ratio well above 90–95% is usually expected. A sudden drop compared with the **baseline** suggests that memory is too small or that a new query scans large tables.

> [!WATCH-OUT]
> - **More indexes is not always better**: each index slows down writes and uses disk space. Index columns used in frequent, selective `WHERE`, `JOIN` and `ORDER BY` clauses.
> - A function on an indexed column, such as `WHERE UPPER(email) = 'A@B.C'`, usually prevents use of a normal index on `email` (an expression index is needed).
> - Do not tune "by feeling": measure first (plans, metrics), change one thing, measure again.
> - A high CPU value alone is not a problem; compare it with the **baseline** and with user-visible response times.

## Metadata and the data dictionary

### Definition

**Metadata** is **data about data**: data that describes the properties, meaning, structure, origin and usage of other data. Hoffer et al. define it as "data that describe the properties or characteristics of end-user data and the context of that data".

Example: the value `2026-12-18` is data. The metadata says: "column `order_date` of table `orders`, type DATE, not null, meaning: the date when the customer placed the order, source: web shop, owner: Sales".

### Types of metadata

| Type | Describes | Examples | Main users |
|---|---|---|---|
| **Technical** (structural) | How data is stored and structured | Table and column names, data types, lengths, keys, indexes, constraints, views, partitions | DBAs, developers |
| **Business** | What data means for the business | Business definitions ("active customer = ordered in last 12 months"), business rules, owners, data stewards, synonyms, sensitivity class | Business users, analysts, DA |
| **Operational** (process) | What happens to data when it is processed | ETL job run times, rows loaded, load errors, data lineage (where data came from), last update time, backup history, usage statistics | Operations, DBAs, data engineers |

Some sources add **descriptive**, **administrative** and **preservation** metadata (common in libraries and archives). For this exam, the technical / business / operational split is the standard one.

### Where metadata is stored

- **System catalog**: a set of tables maintained **automatically by the DBMS** that describes every object in the database (tables, columns, indexes, users, privileges). Examples: PostgreSQL `pg_catalog`, Oracle `DBA_TABLES` / `USER_TAB_COLUMNS`, SQL Server `sys.tables`. It is "the DBMS's own data dictionary".
- **Data dictionary**: a store of definitions of data elements. An **integrated / active** data dictionary is managed by the DBMS and always up to date; a **stand-alone / passive** dictionary is maintained separately (e.g. a document or spreadsheet) and can become outdated.
- **INFORMATION_SCHEMA**: an **SQL-standard** set of read-only views over the system catalog. It works similarly in PostgreSQL, MySQL and SQL Server (not in Oracle, which uses its own dictionary views).
- **Metadata repository / data catalog**: an organisation-wide tool that collects metadata from many databases and systems, adds business definitions and lineage, and lets people search for data (e.g. a business glossary or data catalog product).

> [!EXAMPLE] Querying metadata with INFORMATION_SCHEMA
> List all tables in the `public` schema:
>
> ```sql
> SELECT table_name
> FROM information_schema.tables
> WHERE table_schema = 'public' AND table_type = 'BASE TABLE'
> ORDER BY table_name;
> ```
>
> Describe the columns of the `customer` table:
>
> ```sql
> SELECT column_name, data_type, character_maximum_length, is_nullable, column_default
> FROM information_schema.columns
> WHERE table_schema = 'public' AND table_name = 'customer'
> ORDER BY ordinal_position;
> ```
>
> Possible result:
>
> | column_name | data_type | character_maximum_length | is_nullable | column_default |
> |---|---|---|---|---|
> | customer_id | integer | | NO | nextval('customer_customer_id_seq') |
> | name | character varying | 100 | NO | |
> | email | character varying | 255 | YES | |
> | birth_date | date | | YES | |
>
> Find all foreign keys (which table references which):
>
> ```sql
> SELECT tc.table_name, kcu.column_name, ccu.table_name AS referenced_table
> FROM information_schema.table_constraints tc
> JOIN information_schema.key_column_usage kcu
>   ON tc.constraint_name = kcu.constraint_name AND tc.table_schema = kcu.table_schema
> JOIN information_schema.constraint_column_usage ccu
>   ON tc.constraint_name = ccu.constraint_name AND tc.table_schema = ccu.table_schema
> WHERE tc.constraint_type = 'FOREIGN KEY';
> ```
>
> Find all columns that may contain e-mail addresses (useful for a GDPR review):
>
> ```sql
> SELECT table_name, column_name
> FROM information_schema.columns
> WHERE column_name ILIKE '%mail%';
> ```
>
> All results here are **technical metadata**. The meaning "email = the customer's contact address for invoices" is **business metadata** and lives in a data dictionary or catalog.

### Why metadata matters

- People can **find and understand** data (what does "revenue" mean in this report?).
- It supports **data quality** (rules such as "must not be null" are metadata).
- It supports **impact analysis**: "if I change this column, which reports break?" (lineage).
- It supports **compliance**: which columns contain personal data?
- It supports **integration**: matching fields from different systems.

> [!WATCH-OUT]
> - Metadata is not "less important data". Without metadata, data cannot be interpreted correctly.
> - The **system catalog** is updated automatically by the DBMS when you run DDL; you should **not** change catalog tables directly.
> - Do not confuse the **data dictionary** (definitions of data) with a **business glossary** (business terms and their definitions); the glossary is part of business metadata.
> - ETL run statistics and lineage are **operational** metadata, not technical.

## Data quality management

### Definition

**Data quality** is the degree to which data is **fit for its intended use** in operations, decision-making and planning. **Data quality management (DQM)** is the set of processes, roles and tools that measure, monitor and improve data quality continuously.

### Intuition

"Garbage in, garbage out": a perfect report built on wrong data gives wrong decisions. A wrong address costs a returned parcel; a duplicate customer gets two catalogues and is counted twice in sales analysis; a missing tax number can stop an invoice.

### Dimensions of data quality

| Dimension | Question | Example of a problem |
|---|---|---|
| **Accuracy** | Does the value correctly describe the real world? | Customer's address is an old address |
| **Completeness** | Are all required values present? | 15% of customers have no e-mail |
| **Consistency** | Do values agree across tables and systems? | CRM says "Budapest", billing says "Debrecen" for the same customer |
| **Timeliness** (currency) | Is the data up to date and available when needed? | Stock levels are updated only once a week |
| **Validity** (conformity) | Does the value follow the defined format, type and range? | E-mail without "@"; age = 230 |
| **Uniqueness** | Is each real-world object recorded only once? | Same customer registered three times |

Some books also list **integrity** (relationships between tables are correct, e.g. no orphan foreign keys), **relevance** and **accessibility**.

### Causes of poor data quality

- Manual data entry errors (typos, wrong fields).
- No validation in forms and no constraints in the database.
- Data from many **sources** with different formats and definitions.
- Data **migration and integration** errors (ETL bugs, wrong mappings).
- Data **decay**: data becomes outdated (people move, change names and jobs).
- Missing ownership: nobody is responsible for fixing data.
- Unclear definitions (two departments mean different things by "customer").

### The data quality process

1. **Define** quality rules and targets with the business (e.g. "e-mail completeness at least 95%").
2. **Data profiling**: analyse existing data statistically to discover its real content and problems: counts of nulls, distinct values, min/max, value patterns, frequency of values, duplicates, orphan keys.
3. **Data cleansing** (scrubbing): correct or remove wrong data.
4. **Standardisation**: bring values into one format ("Str." to "Street", phone numbers to the E.164 format, dates to ISO 8601, country names to ISO codes).
5. **Matching and deduplication**: find records that describe the same real-world object (exact or **fuzzy** matching on name, address, birth date) and merge them.
6. **Enrichment**: add missing data from trusted sources (e.g. postal code from an address register).
7. **Monitoring**: measure quality metrics regularly, show them on a dashboard, alert when they drop.
8. **Prevention at source**: constraints, validated forms, drop-down lists, reference data. Preventing errors is cheaper than cleaning them.

### Measuring quality: metrics

A typical metric is a percentage:

$$
\text{completeness} = \frac{\text{number of non-null (filled) values}}{\text{total number of records}} \times 100\%
$$

$$
\text{validity} = \frac{\text{number of values that satisfy the rule}}{\text{number of values checked}} \times 100\%
$$

$$
\text{uniqueness} = \frac{\text{number of distinct real-world entities}}{\text{number of records}} \times 100\%
$$

> [!EXAMPLE] A data-profiling result and quality metrics
> The `customer` table has **2,000** rows. A profiling query gives:
>
> ```sql
> SELECT COUNT(*)                                   AS total_rows,
>        COUNT(email)                               AS email_filled,
>        COUNT(*) FILTER (WHERE email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$') AS email_invalid,
>        COUNT(DISTINCT tax_id)                     AS distinct_tax_ids
> FROM customer;
> ```
>
> (`COUNT(email)` counts only non-null values. The regular expression is a simple e-mail pattern; NULLs are not counted as invalid by the `FILTER`.)
>
> | Measure | Value |
> |---|---|
> | total_rows | 2,000 |
> | email_filled | 1,850 |
> | email_invalid | 74 |
> | distinct customers (after matching on tax_id) | 1,940 |
>
> **Completeness of `email`**: $\dfrac{1850}{2000} \times 100\% = 92.5\%$. So 150 customers (7.5%) have no e-mail.
>
> **Validity of `email`** (checked only on filled values): valid values $= 1850 - 74 = 1776$; validity $= \dfrac{1776}{1850} \times 100\% = 96\%$.
>
> **Uniqueness**: $\dfrac{1940}{2000} \times 100\% = 97\%$, so $2000 - 1940 = 60$ rows are duplicates.
>
> **Usable e-mails for a campaign** (filled and valid, out of all customers): $\dfrac{1776}{2000} = 88.8\%$.
>
> If the target is "completeness at least 95%", the e-mail column fails. Actions: make e-mail mandatory in the web form, ask customers at the next login, deduplicate the 60 duplicates, and re-measure every month.

> [!WATCH-OUT]
> - Always state the **denominator**: validity is often computed on filled values only, while completeness uses all rows. Different denominators give different percentages.
> - **Valid is not the same as accurate**: `anna@example.com` is a valid e-mail format, but it may not be Anna's real address.
> - Data cleansing once is not enough: without fixing the **causes** at the source, quality decays again.
> - A NULL is not always a quality problem: if a field is optional by business rule (e.g. "fax number"), low completeness may be acceptable.

## Data governance, stewardship and master data management

### Definitions

- **Data governance** is the exercise of authority and control (planning, monitoring and enforcement) over the management of data assets. It defines **who** may decide **what** about data: policies, standards, roles, decision rights and accountability.
- A **data owner** is a senior business person accountable for a data domain (e.g. the head of Sales for customer data). They decide who may access it and what quality is required.
- A **data steward** is a person (usually from the business) responsible day to day for the **definition, quality and correct use** of data in a business area. Stewards maintain definitions, check quality reports and coordinate corrections.
- A **data custodian** is the technical side (often IT / DBAs) that stores and protects the data according to the owner's rules.
- **Master data** are the core business entities shared across many systems: customers, products, suppliers, employees, accounts, locations. They change slowly, unlike **transactional data** (orders, payments).
- **Master data management (MDM)** is the set of processes and tools that create and maintain one consistent, accurate, authoritative version of master data — the **"golden record"** or **single version of the truth** — and share it with all systems.
- **Reference data** are code lists used to classify other data (country codes, currency codes, units). They are a special, small kind of master data.

### Intuition

Governance answers the question: "If two departments disagree about what a 'customer' is, or about whose address is correct, **who decides**?" Without governance, every system has its own version and no one is responsible. MDM is the practical tool that makes all systems use the same customer record.

### MDM architectures (briefly)

| Style | Idea |
|---|---|
| **Registry** | Master data stay in the source systems; a central index links matching records (only keys and identifiers are central) |
| **Consolidation** | Copies of master data are collected into a central hub for reporting; sources are not updated |
| **Coexistence** | A central golden record is built and synchronised back to sources; sources may still edit |
| **Centralised** (transaction hub) | Master data are created and changed only in the central hub; all systems read from it |

> [!EXAMPLE] Building a golden customer record
> A company has the same customer in three systems:
>
> | System | Name | Address | Phone | Last updated |
> |---|---|---|---|---|
> | CRM | Kovács Anna | Piac u. 12, Debrecen | +36 30 123 4567 | 2026-11-02 |
> | Web shop | Anna Kovacs | Piac utca 12., 4025 Debrecen | (empty) | 2026-09-15 |
> | Billing | KOVÁCS ANNA | Kossuth tér 1, Budapest | 06-30-123-4567 | 2023-04-01 |
>
> **Matching**: after **standardisation** (upper/lower case, accents, "u." = "utca", phone in E.164 format +36301234567), the three records have the same name and phone, so the MDM tool marks them as one customer (one master ID).
>
> **Survivorship rules** (set by the data steward): take the address from the most recently updated source; take the phone from any source with a valid number; keep the name spelling from the CRM.
>
> **Golden record**: Kovács Anna, Piac utca 12., 4025 Debrecen, +36301234567. The billing system's old Budapest address is corrected, so invoices now go to the right place. The data steward reviews matches with low confidence manually.

> [!WATCH-OUT]
> - Data governance is **not only an IT project**. The business must own the data and the decisions; IT (DBAs) acts as custodian.
> - **Data steward** is not the same as **DBA**: a steward cares about meaning and quality; a DBA cares about the technical database.
> - MDM is about **master** data (customers, products), not about every transaction.
> - Fuzzy matching can create **false merges** (two different people with the same name). Matching rules need human review for uncertain cases.

## Formula and cheat sheet

### SDLC phases and data activities

| Phase | Data activity |
|---|---|
| Planning | Enterprise data model, scope |
| Analysis | Data requirements, business rules, conceptual model (ER) |
| Logical design | Relational schema, normalisation, keys, constraints |
| Physical design | Data types, indexes, partitioning, denormalisation, storage, DDL |
| Implementation | Create DB, load/migrate data, ETL, test data |
| Testing | Data validation, integrity, performance and load tests |
| Deployment | Final migration, cut-over, backups and monitoring set up |
| Maintenance | Tuning, schema evolution, backup and recovery, upgrades |

**DBLC (Coronel and Morris)**: initial study, design, implementation and loading, testing and evaluation, operation, maintenance and evolution.

### DA vs DBA

| DA | DBA |
|---|---|
| Business, organisation-wide, policies, standards, enterprise model, metadata | Technical, specific databases, install, security, backup, tuning, availability |

### Backups

| Type | Since | Restore needs |
|---|---|---|
| Full | Everything | Full only |
| Differential | Last **full** | Full + last differential |
| Incremental | Last backup **of any type** | Full + all incrementals in order |
| Log | Last log backup | Base backup + all logs (enables PITR) |

- **RPO** = max acceptable **data loss** (time); depends on backup/replication frequency.
- **RTO** = max acceptable **downtime**; depends on restore speed.
- 3-2-1 rule: 3 copies, 2 media, 1 off-site.

### Formulas

$$
\text{downtime per year} = (1 - A) \times 8760 \text{ h}
$$

$$
\text{buffer cache hit ratio} = 1 - \frac{\text{physical reads}}{\text{logical reads}}
$$

$$
\text{months until threshold} = \frac{\text{threshold size} - \text{current size}}{\text{growth per month}}
$$

$$
\text{completeness} = \frac{\text{non-null values}}{\text{total records}}, \quad \text{validity} = \frac{\text{values passing rule}}{\text{values checked}}, \quad \text{uniqueness} = \frac{\text{distinct entities}}{\text{records}}
$$

### Monitoring checklist

CPU, memory, disk I/O; buffer cache hit ratio; connections and sessions; slow queries and plans; locks, blocking and deadlocks; wait events; space growth; replication lag; backup success; error log. Use **baselines**, **thresholds** and **alerts**; prefer **proactive** monitoring.

### Metadata

| Type | Examples |
|---|---|
| Technical | Tables, columns, types, keys, indexes |
| Business | Definitions, rules, owners, glossary |
| Operational | ETL logs, lineage, load times, usage |

System catalog = DBMS-maintained; `INFORMATION_SCHEMA` = SQL-standard views over it; metadata repository / data catalog = organisation-wide.

### Data quality

Dimensions: **accuracy, completeness, consistency, timeliness, validity, uniqueness**. Process: define rules, profile, cleanse, standardise, deduplicate, enrich, monitor, prevent at source. Roles: data owner (accountable), data steward (quality and definitions), data custodian (technical). MDM = golden record of master data.

## How it's asked in the exam

The exam is a university final: you will be asked to **define**, **explain**, **compare** and sometimes **calculate** or **apply** to a scenario. Typical questions:

1. *"Describe the phases of the SDLC and the data-related activities in each phase."* Name the phases in order and, for each, give 1–2 data activities (use the table from the cheat sheet). Mention the conceptual, logical and physical design levels explicitly.
2. *"What is the DBLC and how does it relate to the SDLC?"* List the six DBLC phases and say that they run inside / in parallel with the SDLC.
3. *"Compare data administration and database administration."* Use a table: focus, scope, orientation, typical tasks.
4. *"List and explain the tasks of a database administrator."* Give at least 6–8 tasks with one sentence each: installation and upgrades, security, backup and recovery, monitoring and tuning, capacity planning, availability, change management, user support.
5. *"Explain backup types. What is RPO and RTO?"* Define full, differential, incremental and log backups; then a mini-scenario of a restore.
6. *"What should be monitored in a database and why?"* Group metrics (resources, queries, concurrency, storage, availability); mention baselines, alerts, proactive vs reactive monitoring.
7. *"What is metadata? Give types and examples."* Definition plus the three types with examples, plus system catalog and data dictionary; an `information_schema` query is a strong bonus.
8. *"What is data quality? Explain its dimensions and how data quality can be managed."* Six dimensions with an example each, causes, the process (profiling, cleansing, standardisation, deduplication, monitoring), roles (steward, governance, MDM).
9. *Small calculations*: completeness of a column, allowed downtime for an availability level, which backups are needed to restore at a given time.

### How to structure an answer

1. **Definition** in one or two sentences, in textbook form.
2. **Structure**: the list of phases, types or dimensions.
3. **Explanation** of each element in one sentence.
4. **Example**: a short scenario (library system, web shop, customer table).
5. **Comparison or evaluation** if asked (advantages and disadvantages, when to use what).

> [!EXAM-TIP]
> When asked about backups, always draw a small **timeline**: full backup on Sunday, differentials or incrementals each night, logs every 15 minutes, a failure on Thursday. Then list the restore steps in order. This shows you really understand the difference between differential and incremental, and between RPO and RTO.

> [!EXAM-TIP]
> For "DA vs DBA", the key phrase is: **the DA manages data as a business resource at the organisation level (policies, standards, definitions); the DBA manages the database technically (physical design, security, backup, performance)**. Give one concrete task for each.

> [!EXAMPLE] A model answer outline: "Metadata and data quality"
> - **Metadata** = data about data. Types: technical (column `email`, VARCHAR(255), nullable), business ("contact address for invoices", owner: Sales), operational (loaded nightly by ETL job X, 1,850 rows, last run 02:00). Stored in the system catalog (automatic, queried via `information_schema`), data dictionary, metadata repository.
> - **Data quality** = fitness for use. Dimensions: accuracy, completeness, consistency, timeliness, validity, uniqueness.
> - **Management**: profiling, cleansing, standardisation, deduplication, monitoring with metrics (completeness = 1,850 / 2,000 = 92.5%), prevention at source.
> - **Link**: quality rules are themselves metadata; governance assigns data owners and stewards; MDM keeps golden records.

## Summary

- The **SDLC** (planning, analysis, design, implementation, testing, deployment, maintenance) has **data-centred activities** in every phase: enterprise data model, conceptual ER model, logical design with normalisation, physical design (indexes, partitioning, denormalisation, storage, DDL), data loading and ETL, data validation and performance testing, and tuning, schema evolution and backups in maintenance.
- **Waterfall** designs the data model up front; **iterative and agile** approaches evolve the schema with versioned migration scripts.
- The **DBLC** (initial study, design, implementation and loading, testing and evaluation, operation, maintenance and evolution) is the database's own life cycle, running inside the SDLC.
- The **DA** manages data as an organisation-wide business resource (policies, standards, definitions, enterprise model, metadata). The **DBA** manages specific databases technically.
- **DBA tasks**: installation and upgrades, physical design, security and access control (least privilege, roles), backup and recovery, monitoring and tuning, capacity planning, availability (replication, clustering, failover), change management, supporting developers, licences, documentation.
- **Backups**: full; differential (since last full); incremental (since last backup); log backups enable **point-in-time recovery**. **RPO** = acceptable data loss, **RTO** = acceptable downtime. Test your restores; replication is not a backup.
- **Monitoring**: CPU, memory, I/O, connections, slow queries, locks and deadlocks, wait events, space growth, replication lag; compare with **baselines**, alert on **thresholds**, be **proactive**. Use execution plans to decide on indexes (selective filters benefit most).
- **Metadata** is data about data: **technical**, **business** and **operational**. The **system catalog** is maintained by the DBMS and can be queried through the standard `INFORMATION_SCHEMA`.
- **Data quality** dimensions: accuracy, completeness, consistency, timeliness, validity, uniqueness. Manage it through profiling, cleansing, standardisation, deduplication, monitoring with metrics and prevention at source.
- **Data governance** assigns owners, stewards and custodians; **MDM** creates a single golden record of master data such as customers and products.
