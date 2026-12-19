# How FOCA Exam Prep works

## Studying a topic

Each of the 22 exam topics has its own page. Open **Topics** in the menu and click a topic. The page has three tabs: **Lesson**, **Quiz** and **Notes**.

A topic is **Learnt** when you have done all 3 steps:

1. **Read the lesson**: every section is marked as read.
2. **Pass the quiz**: at least 16 of 20 answers correct.
3. **Write notes**: all three note fields have some text.

You can do the steps in any order. The bar at the top of the page shows each step. A step turns green with a tick when it is done.

### The timer

Click **Start learning** in the top bar to start the timer. It counts your learning time for this topic.

- The timer pauses by itself when you switch to another tab or app.
- It also pauses after 5 minutes with no mouse, keyboard, touch or scrolling.
- When you come back and move the mouse, type or scroll, it starts again by itself. It also starts again when you open the topic later.
- Click **Pause** to stop it yourself. Click **Resume** to go on. A timer you paused yourself does not start again by itself.
- The time is saved on the server. A reload or a closed tab does not lose it.
- When the topic becomes Learnt, the timer stops for good. The top bar then shows your total learning time.

> [!NOTE]
> The timer only counts after you click **Start learning**. Click it before you start reading, so your study time and streak are correct.

### Reading the lesson

The **Lesson** tab has the lesson, split into sections. On a computer, the **Contents** list on the left shows every section. On a phone, tap **Contents** above the lesson to open it. Click a section's name to jump to it.

A section is marked as read in one of two ways:

- You scroll down to the end of the section.
- You click **Mark read** at the end of the section.

A read section shows **Section read** at its end and a green tick in Contents. The top bar shows how many sections you have read, for example "3/13".

Lessons have boxes for an **Example**, an **Exam tip** and things to **Watch out** for. They have formulas and diagrams too.

### The quiz

Open the **Quiz** tab and click **Start quiz**.

- You get 20 questions, picked at random from the topic's question bank.
- You see one question at a time. Choose your answer and click **Check answer**.
- You see at once if you were right ("Correct" or "Not quite"), with an explanation.
- Click **Next question** to go on. After the last question, click **See results**.
- You pass with 16 or more correct answers out of 20 (80%).

Your answers are saved as you go. If you leave in the middle of a quiz, you continue where you stopped. You cannot change an answer after you have checked it.

The results page lists every question you got wrong, with your answer, the correct answer and the explanation.

**Didn't pass?** Click **Retry with new questions**. You get a new random set of 20 questions. You can try as many times as you like. When you pass, click **Write notes** to go on to step 3.

#### Keyboard shortcuts

| Key | What it does |
| --- | --- |
| **1** to **9** | Choose that option |
| **Enter** | Check your answer, then go to the next question |
| **Tab** and the arrow keys | Move between options |
| **Space** | Select the option you are on |

#### Number answers

Some questions ask for a number. Type it in the box.

- You can use a dot or a comma for decimals: `12.5` and `12,5` both work.
- Spaces are ignored, so `1 250` is the same as `1250`.
- If you type both a comma and a dot, the comma is a thousands separator: `1,250.5`.
- Some questions accept a small rounding difference. After you check, the correct answer shows the margin, for example "± 0.01".

### Notes

Open the **Notes** tab. There are three fields:

| Field | What to write |
| --- | --- |
| **What I learnt** | The key ideas of the topic, in your own words |
| **Notes for future** | What to look at again before the exam, tricks to remember |
| **My mistakes** | What you got wrong, and why |

- Your notes save by themselves about a second after you stop typing. You see "Saving…" and then "Saved at" with the time.
- Click **Preview** to see the note formatted, and **Write** to edit it again. Notes can use Markdown and formulas like `$x^2$`.
- If **My mistakes** is empty, it starts with the questions you got wrong in your last quiz. Add a line about why each answer was wrong.
- If **My mistakes** already has text, click **Add the question missed in your last quiz** (or **Add 3 questions missed in your last quiz**, for example) to add them.

All three fields need some text for the step to count.

### When the topic is Learnt

When the last step is done, you see **Topic learnt!**. The timer stops and the message tells you when your first review is. You can still read the lesson, take the quiz again and edit your notes.

## Reviews

A Learnt topic comes back for review, so you don't forget it. A review is a quiz with the same rules: 20 new random questions, and 16 correct to pass.

| Review | When it is due |
| --- | --- |
| Review 1 of 3 | 3 days after the topic became Learnt |
| Review 2 of 3 | 5 days after you passed review 1 |
| Review 3 of 3 | 7 days after you passed review 2 |

Pass review 3 and the topic is **Mastered**. It has no more reviews.

```mermaid
flowchart TD
  L["Topic learnt"] -->|"3 days"| R1["Review 1 of 3"]
  R1 -->|"pass: 5 days"| R2["Review 2 of 3"]
  R2 -->|"pass: 7 days"| R3["Review 3 of 3"]
  R3 -->|"pass"| M["Mastered"]
  R1 -.->|"fail: next day"| R1
  R2 -.->|"fail: next day"| R2
  R3 -.->|"fail: next day"| R3
```

- **A failed review comes back the next day**, at the same stage. For example, if you fail review 2, you take review 2 again the next day.
- **Nothing is scheduled after January 6**, the day before the exam. A review that would fall later is moved to January 6.
- **A review is due from midnight (Debrecen time)** on its day. It stays due until you take it. A review you miss shows as **Overdue**.
- **You get one try per review.** There is no retry. If you fail, it comes back the next day.

Open **Reviews** in the menu. Reviews are grouped as **Overdue**, **Due today** and **Upcoming**. Click **Start review** on a review that is due. If you stopped in the middle of one, the button says **Continue review**. Click **Open lesson** to read the lesson again first.

> [!NOTE]
> Do your due reviews first each day. They are short, and a missed one keeps waiting for you.

Review time is counted apart from learning time. You see it as **Review time** on the Reviews and Stats pages.

## Dashboard and Stats explained

### Dashboard

The **Dashboard** is the first page you see.

- **The ring** shows how many of the 22 topics are Learnt. Mastered topics count as Learnt too. Next to it is the number of days until the exam on January 7, 2027.
- **On track / Behind pace**: the goal is to learn every topic by December 31. The card compares you with a steady pace, from the day your account was made to December 31. It tells you how many topics to learn today. **Behind pace** shows in amber, with how many topics you need to catch up. When every topic is Learnt, it says **All topics learnt**.
- **Total study time**: learning time plus review time.
- **Studied today**: your study time today.
- **Study streak**: how many days in a row you have studied. Reading a section, finishing a quiz or running the timer all count. Your streak only breaks when a whole day passes with no study. If you haven't studied yet today, you see "Study today to keep it going".
- **Mastered**: how many topics are Mastered.

The **Today** panel shows:

- **Reviews due**: the reviews you can take now. Click one to start it.
- **Suggested next topics**: up to 3 topics to study next. Topics you have started come first, then new ones, in topic order.

**Progress by category** shows your progress in the two parts of the exam: *Informatics and Natural Science* (topics 1 to 12) and *Human and Economic Knowledge* (topics 13 to 22).

### Stats

Open **Stats** in the menu.

- **Learning time**, **Review time**, **Topics learnt** and **Quizzes passed** are at the top.
- **Daily study time**: a bar for each of the last 14 days. Learning time is terracotta and review time is green.
- **Time per topic**: learning and review time for each topic you have studied, with a table of the same numbers.
- **Quiz score history**: every quiz you have finished. Practice quizzes are dots and reviews are diamonds. The dashed line is the 80% pass mark.

## A suggested daily plan

There are 22 topics and the exam is on January 7. The plan is to learn about 2 new topics a day until December 31. That leaves the last week, January 1 to 6, for reviews only.

Each day:

1. **Open the Dashboard.** Check the pace card and the Today panel.
2. **Do your due reviews first.** Open **Reviews** and take everything that is overdue or due today.
3. **Learn about 2 new topics.** Pick from **Suggested next topics**. For each topic: click **Start learning**, read the lesson, pass the quiz, then write your notes.
4. **Finish what you started.** A topic only counts when all 3 steps are done.

> [!EXAMPLE] One day in December
> In the morning you take 2 reviews that are due today. Then you learn topic 7: you read the lesson, pass the quiz with 17 of 20 and write your notes. In the afternoon you do the same for topic 8. Both topics are now Learnt, and their first reviews are due in 3 days.

From January 1 to 6, learn any topics you have left, and do your reviews every day. Re-read your **My mistakes** notes before each review.

> [!WATCH-OUT]
> If you fall behind, the pace card tells you how many topics to learn today. Try to catch up before December 31, so the last week stays free for reviews.

## Topic statuses

Every topic has a status. You see it as a coloured chip on the **Topics** page, in the top bar of a topic and on the Dashboard.

| Status | Chip colour | What it means |
| --- | --- | --- |
| **Not started** | Grey | You haven't clicked **Start learning** yet. |
| **In progress** | Peach, with terracotta text | You have started, but not all 3 steps are done. |
| **Learnt** | Light green | All 3 steps are done. Reviews are scheduled. |
| **Mastered** | Solid green, with white text | You passed all 3 reviews. |

On the **Topics** page you can search topics and filter them by status or by category.
