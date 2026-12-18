# Sample lesson

This file is not seeded: it exercises every feature of the lesson renderer
(tables, formulas, diagrams, code, callouts) and is used by
`components/lesson/lesson-markdown.test.tsx`. Use it as a reference when
writing lessons in `content/lessons/`.

## Overview and key terms

| Term | Meaning |
| --- | --- |
| Relation | A table: a set of tuples over the same attributes |
| Primary key | A minimal set of attributes that identifies a tuple |

## Formulas

Present value of a single cash flow: $PV = \dfrac{C}{(1+r)^t}$.

$$
NPV = \sum_{t=0}^{n} \frac{C_t}{(1+r)^t}
$$

> [!EXAMPLE] Discounting one cash flow
> $C = 1100$, $r = 10\%$, $t = 1$ gives $PV = 1100 / 1.1 = 1000$.

> [!EXAM-TIP]
> Always state which interest convention you use.

> [!WATCH-OUT]
> Don't mix nominal and effective rates.

## Diagrams and code

```mermaid
erDiagram
  STUDENT ||--o{ ENROLMENT : has
  COURSE ||--o{ ENROLMENT : includes
```

```sql
SELECT name, COUNT(*) AS courses
FROM student JOIN enrolment USING (student_id)
GROUP BY name;
```

> An ordinary quotation stays a blockquote.
