# Responsibility centers

## Overview and key terms

The exam text has three parts, and the lesson follows them in order.

1. **Responsibility centers in general.** What a responsibility center is, how its **inputs** and **outputs** are measured, the difference between **efficiency** and **effectiveness**, and the four types of center: **revenue, expense, profit and investment** centers.
2. **Expense centers.** **Engineered** expense centers, where the right amount of cost for a given output can be estimated (standard costs, flexible budgets, variance analysis), and **discretionary** expense centers, where it cannot (administrative and support units, R&D, marketing), with their budgeting and control. Revenue centers are covered briefly alongside.
3. **Profit centers and measuring their profitability.** When profit responsibility can be delegated, advantages and difficulties, business units and other profit centers, the **five profit measures** (contribution margin, direct profit, controllable profit, income before taxes, net income), **transfer pricing**, and **investment centers** measured by **ROI** and **EVA / residual income**, including how assets are valued.

The lesson follows **Anthony and Govindarajan, *Management Control Systems*** (A&G), the chapters *Responsibility Centers: Revenue and Expense Centers*, *Profit Centers*, *Transfer Pricing* and *Measuring and Controlling Assets Employed*. Where textbooks use different conventions (variance signs, the profit figure in ROI, gross or net assets), the lesson says which one it uses.

```mermaid
flowchart TD
    RC["Responsibility center: a unit headed by a manager"] --> REV["Revenue center: outputs in money"]
    RC --> EXP["Expense center: inputs in money"]
    RC --> PC["Profit center: revenues and expenses"]
    RC --> IC["Investment center: profit and assets employed"]
    EXP --> ENG["Engineered: standard costs, flexible budget"]
    EXP --> DIS["Discretionary: budget set by judgment"]
    PC --> M["Five measures: CM, direct, controllable, IBT, net income"]
    IC --> R["ROI and EVA / residual income"]
```

### Key terms

| Term | Meaning |
|---|---|
| Responsibility center | An organization unit headed by a manager who is responsible for its activities |
| Inputs / outputs | Resources a center uses (labour, material, services) / goods, services or results it produces |
| Efficiency | Ratio of outputs to inputs: output per unit of input, or cost per unit of output compared with a standard |
| Effectiveness | How well the center's output achieves its objectives (goals) |
| Revenue center | Outputs (revenues) measured in money; manager does not control the cost of what is sold |
| Expense center | Inputs (expenses) measured in money; outputs not measured in money |
| Engineered costs | Costs whose right amount for a given output can be estimated reliably (direct material, direct labour, supplies, utilities) |
| Discretionary (managed) costs | Costs whose amount depends on management judgment; no reliable input–output relationship |
| Standard cost | Predetermined cost of one unit of output: standard quantity $\times$ standard price for each input |
| Flexible budget | Budget restated for the **actual** level of output: fixed costs + variable cost per unit $\times$ actual units |
| Variance | Difference between actual and budgeted (standard) amounts; favourable (F) or unfavourable (U) |
| Zero-based budgeting (review) | Budget built from scratch, justifying every activity, rather than adjusting last year's budget |
| Profit center | Unit whose performance is measured by profit (revenue minus expenses) |
| Business unit (division) | Profit center responsible for developing, making and selling a product line |
| Contribution margin | Revenue minus variable expenses |
| Direct profit | Contribution margin minus fixed expenses incurred in the unit |
| Controllable profit | Direct profit minus corporate charges the unit manager can influence |
| Transfer price | Price at which one unit of a company sells goods or services to another unit |
| Investment center | Profit center whose manager is also responsible for the assets employed |
| ROI | Return on investment = profit / assets employed = margin $\times$ turnover |
| Residual income / EVA | Profit minus a capital charge: profit $-$ cost of capital $\times$ assets employed |

### Conventions used in this lesson

- **Money is in EUR**; larger examples are in **EUR thousand**.
- **Variance signs:** variances are computed as **actual minus standard (budget)** for costs. A positive cost variance is **unfavourable (U)**, a negative one **favourable (F)**. For revenues it is the other way round: actual revenue above budget is favourable. Answers state the size and add F or U.
- **ROI** uses the unit's **profit before interest** (the profit figure stated in each example) divided by **assets employed**, at **beginning-of-year net book value** unless stated. **EVA / residual income** = profit $-$ capital charge rate $\times$ assets employed, using the same profit and asset base as ROI.
- **Tax rate** is stated in each example.

## Responsibility centers: inputs, outputs, efficiency and effectiveness

### Definition

A **responsibility center** is an organization unit that is headed by a manager who is responsible for its activities. A company is a collection of responsibility centers: a section, a department, a plant, a division and the company as a whole are each responsibility centers, arranged in a hierarchy. Each one exists to accomplish one or more purposes, its **objectives**, which should help carry out the strategy of the company.

A responsibility center uses **inputs** (material, labour hours, services) and produces **outputs** (goods, services, or less tangible results such as research findings or legal advice). The center's work turns inputs into outputs. Inputs are often measured in money as **costs**; outputs are sometimes measured as **revenue** and sometimes not measured in money at all.

The performance of a responsibility center is judged on two criteria (A&G):

- **Efficiency** is the ratio of outputs to inputs, or the amount of output per unit of input. A unit is more efficient if it produces the same output with fewer inputs, or more output with the same inputs. In practice it is often measured by comparing the **actual cost** of an output with a **standard cost** of that output.
- **Effectiveness** is the relationship between a center's output and its **objectives**. The more the output contributes to the objectives, the more effective the unit. Effectiveness is about doing the right things; efficiency is about doing things right.

### Intuition

A center can be efficient without being effective. A plant that makes 10,000 cheap, high-quality units is efficient, but if the market needed 12,000 units to meet the sales target, it was not fully effective. A legal department can draft contracts quickly (efficient) and still miss the point of protecting the company (ineffective). **Profit** is valuable because it is a single measure that reflects both: revenues show how well the output meets customer needs, and costs show how few inputs were used.

> [!EXAMPLE] Efficiency and effectiveness of a plant
> A plant's budget says: produce **12,000 units** this month (the sales department needs them), at a standard cost of **50 EUR per unit**. The plant actually produces **10,000 units** at a total cost of **470,000 EUR**.
>
> **Step 1, actual cost per unit.** $470{,}000 / 10{,}000 = 47$ EUR per unit.
>
> **Step 2, efficiency.** Standard cost / actual cost $= 50/47 = 1.064$, so the plant is **6.4% more efficient** than the standard: each unit used 3 EUR less input than planned. The cost of the actual output at standard would have been $10{,}000 \times 50 = 500{,}000$ EUR; the plant spent 30,000 EUR less.
>
> **Step 3, effectiveness.** Output / objective $= 10{,}000 / 12{,}000 = 0.833$, so the plant achieved **83.3%** of its output objective.
>
> **Conclusion.** Efficient (low cost per unit) but not fully effective (2,000 units short). Neither number alone tells the whole story.

> [!EXAMPLE] Efficiency as output per unit of input
> A call-center team of 8 agents handles **2,880 calls** in a 40-hour week. The standard is 8 calls per agent-hour.
>
> - Inputs: $8 \times 40 = 320$ agent-hours.
> - Actual efficiency: $2{,}880 / 320 = 9$ calls per hour.
> - Compared with the standard: $9 / 8 = 1.125$, i.e. **12.5% above** standard efficiency.
>
> If the objective was to solve customers' problems on the first call and only 70% of calls achieved that against a 90% target, the team is efficient but not effective.

> [!WATCH-OUT]
> - Efficiency compares outputs with **inputs**; effectiveness compares outputs with **objectives**. Do not swap them.
> - Efficiency measured as "standard cost / actual cost" is above 1 (above 100%) when the center is better than standard. Measured as "actual cost / standard cost" the interpretation flips. State which ratio you use.
> - A unit that spends less than its budget is not automatically efficient: it may have produced less output.

## The four types of responsibility centers

### Definition

A&G classify responsibility centers by **what is measured in money**:

| Type | What is measured in money | What the manager controls | Typical example |
|---|---|---|---|
| **Revenue center** | Outputs (revenues) | Sales volume and selling expenses; **not** the cost of the goods sold, often not prices | Sales region, sales office |
| **Expense center** | Inputs (expenses) | Costs of the unit; outputs are not measured in money | Production department, accounting, legal, R&D |
| **Profit center** | Revenues **and** expenses, i.e. profit | Revenues and costs (product mix, prices, sourcing within limits) | Business unit (division), store in a chain |
| **Investment center** | Profit **and** the assets employed to earn it | Revenues, costs and investment in assets (working capital, equipment) | Division with authority over capital spending |

Expense centers are further split into **engineered** expense centers (the right amount of cost can be estimated) and **discretionary** expense centers (it cannot).

### Intuition

The type should match **what the manager can influence**. If a sales manager cannot set prices or affect production cost, judging her on profit would hold her responsible for things outside her control; judging her on revenue fits. If a division manager decides on products, prices, production and inventories, profit (and, if she also controls investment, ROI or EVA) is the natural measure. The more decisions are delegated, the broader the measure.

> [!EXAMPLE] One unit, four measures
> A division reports for the year (EUR thousand): revenue **2,000**, expenses **1,600**, assets employed **5,000**. Depending on how the company treats it, the division's key measure is:
>
> - as a **revenue center**: revenue $= 2{,}000$ (compared with the revenue budget);
> - as an **expense center**: expenses $= 1{,}600$ (compared with the expense budget);
> - as a **profit center**: profit $= 2{,}000 - 1{,}600 = 400$;
> - as an **investment center**: $ROI = 400 / 5{,}000 = 8\%$, or, with a 10% capital charge, residual income $= 400 - 0.10 \times 5{,}000 = -100$.
>
> The same numbers support different judgments: a solid profit of 400 thousand EUR, but not enough to cover a 10% charge on the capital tied up.

> [!EXAMPLE] Classifying units
> - A regional sales office that takes orders at list prices and has its own travel and salary budget: **revenue center**.
> - A machining department with standard costs per part: **engineered expense center**.
> - The legal department: **discretionary expense center**.
> - A chain's store manager who decides on assortment, staffing and local promotions: **profit center**.
> - A division that can buy equipment and set its inventory levels: **investment center**.

> [!WATCH-OUT]
> - A revenue center is **not** responsible for the cost of the goods it sells; an expense center's **output** is not measured in money.
> - "Profit center" is about **measurement**, not about selling outside: a unit selling only internally can be a profit center through transfer prices.
> - An investment center is a special profit center; ROI and EVA need both profit **and** assets.

## Engineered expense centers: standard costs and the flexible budget

### Definition

**Engineered costs** are elements of cost for which the "right" or "proper" amount can be estimated with reasonable reliability: direct material, direct labour, components, supplies and utilities in a factory. An **engineered expense center** has the following features (A&G):

- Its **inputs can be measured in monetary terms**.
- Its **outputs can be measured in physical terms** (units, parts, orders processed).
- The **optimal amount of input** needed to produce one unit of output can be determined, so a **standard cost** exists.

Engineered expense centers are typically found in manufacturing, but also in warehousing, distribution, order processing and other routine operations.

**Standard cost per unit** = for each input, standard quantity per unit $\times$ standard price per unit of input.

**Flexible budget**: the budgeted cost at the **actual** volume of output,

$$
\text{Flexible budget} = \text{fixed costs} + \text{standard variable cost per unit} \times \text{actual output}.
$$

The **static (master) budget** uses the planned output. The difference between the actual costs and the **flexible** budget measures the manager's cost control; the difference between the flexible and static budgets is caused by volume alone.

The manager of an engineered expense center is responsible for **efficiency** (cost per unit) and also for **quality, meeting the production schedule** and other non-financial tasks such as training. A&G warn that cost is not the only measure: a plant can lower costs by skimping on quality or maintenance.

### Intuition

In an engineered center there is a recipe: one table needs 4 kg of wood and 1.5 hours of labour. Once the recipe is fixed, the right cost for any output can be computed. The budget must therefore **flex** with the volume actually produced: a plant that made more units should be allowed more material, and judging it against a budget for fewer units would be unfair.

> [!EXAMPLE] Standard cost card and flexible budget
> A plant makes one product. Standards per unit:
>
> | Input | Standard quantity | Standard price | Standard cost |
> |---|---|---|---|
> | Direct material | 4 kg | 2.50 EUR/kg | 10.00 EUR |
> | Direct labour | 1.5 h | 20.00 EUR/h | 30.00 EUR |
> | Variable overhead | 1.5 h | 6.00 EUR/h | 9.00 EUR |
> | **Standard variable cost** | | | **49.00 EUR** |
>
> Fixed overhead is budgeted at **60,000 EUR** per month. The master budget plans **5,000 units**; the plant actually makes **5,400 units**.
>
> **Step 1, static budget.** $60{,}000 + 49 \times 5{,}000 = 60{,}000 + 245{,}000 = 305{,}000$ EUR.
>
> **Step 2, flexible budget for actual output.** $60{,}000 + 49 \times 5{,}400 = 60{,}000 + 264{,}600 = 324{,}600$ EUR.
>
> **Step 3, volume effect.** $324{,}600 - 305{,}000 = 19{,}600$ EUR more cost is **justified by the 400 extra units** ($400 \times 49$). It is not a sign of poor cost control.
>
> Actual costs were **335,940 EUR** (broken down in the next section). Against the static budget the plant looks 30,940 EUR "over", but against the flexible budget it is only **11,340 EUR over**: that is the figure the manager is responsible for.

> [!EXAMPLE] A flexible budget for a warehouse
> A warehouse's standard is 1.20 EUR of variable cost per order picked; fixed costs are 18,000 EUR a month. In March it picked 25,000 orders and spent 49,500 EUR.
>
> - Flexible budget: $18{,}000 + 1.20 \times 25{,}000 = 48{,}000$ EUR.
> - Spending variance: $49{,}500 - 48{,}000 = 1{,}500$ EUR **U**.

> [!WATCH-OUT]
> - Compare actual costs with the **flexible** budget, not the static budget; otherwise higher output looks like overspending and lower output like good control.
> - Only **variable** costs flex with output. Fixed costs stay at their budgeted amount in the flexible budget.
> - Low cost is not the only objective of an engineered center: quality, delivery and maintenance must also be monitored, or the manager can "save" money at the expense of the future.

## Variance analysis in an engineered expense center

### Definition

The total difference between actual costs and the flexible budget (the **spending** or **flexible-budget variance**) is split into a **price** part and a **quantity** part for each input:

$$
\text{Price (rate, spending) variance} = (AP - SP) \times AQ
$$

$$
\text{Quantity (usage, efficiency) variance} = (AQ - SQ) \times SP
$$

where $AP$ and $SP$ are the actual and standard price per unit of input, $AQ$ is the actual quantity of input used and $SQ$ is the **standard quantity allowed for the actual output** (actual units $\times$ standard quantity per unit). The two add up to $AP \times AQ - SP \times SQ$, the total variance for that input.

- For material: **price** variance and **usage** (quantity) variance.
- For labour: **rate** variance and **efficiency** variance.
- For variable overhead: **spending** variance and **efficiency** variance.
- For fixed overhead: **spending (budget) variance** = actual $-$ budgeted fixed cost. In absorption costing there is also a **volume variance** = budgeted fixed cost $-$ fixed cost absorbed by actual output; it reflects how much of the capacity was used, not cost control.

A&G distinguish the variances the **expense center manager** controls (usage, efficiency, spending) from those caused elsewhere (purchase prices set by the purchasing department, wage rates set by union contracts, volume set by sales).

```mermaid
flowchart TD
    T["Actual cost minus static budget"] --> V["Volume effect: flexible minus static budget"]
    T --> S["Spending variance: actual minus flexible budget"]
    S --> P["Price / rate variance: (AP - SP) x AQ"]
    S --> Q["Quantity / efficiency variance: (AQ - SQ) x SP"]
```

### Intuition

A cost overrun can have two causes: inputs **cost more** per unit than planned, or **more inputs were used** than the output justified. The two have different owners: the buyer and the wage contract drive prices; the production manager drives quantities. The formulas separate them by holding one factor at standard while the other varies.

> [!EXAMPLE] Full variance analysis for the plant (5,400 units made)
> Actual data for the month:
>
> | Input | Actual quantity | Actual price | Actual cost |
> |---|---|---|---|
> | Material | 22,000 kg | 2.40 EUR/kg | 52,800 EUR |
> | Labour | 8,300 h | 20.80 EUR/h | 172,640 EUR |
> | Variable overhead | | | 49,000 EUR |
> | Fixed overhead | | | 61,500 EUR |
> | **Total** | | | **335,940 EUR** |
>
> **Standard quantities for 5,400 units:** material $5{,}400 \times 4 = 21{,}600$ kg; labour $5{,}400 \times 1.5 = 8{,}100$ h.
>
> **Material.**
> - Price: $(2.40 - 2.50) \times 22{,}000 = -2{,}200$, i.e. **2,200 F**.
> - Usage: $(22{,}000 - 21{,}600) \times 2.50 = 1{,}000$ **U**.
> - Total: $52{,}800 - 21{,}600 \times 2.50 = 52{,}800 - 54{,}000 = -1{,}200$, i.e. **1,200 F**.
>
> **Labour.**
> - Rate: $(20.80 - 20.00) \times 8{,}300 = 6{,}640$ **U**.
> - Efficiency: $(8{,}300 - 8{,}100) \times 20 = 4{,}000$ **U**.
> - Total: $172{,}640 - 8{,}100 \times 20 = 172{,}640 - 162{,}000 = 10{,}640$ **U**.
>
> **Variable overhead** (applied on labour hours at 6 EUR/h).
> - Spending: $49{,}000 - 8{,}300 \times 6 = 49{,}000 - 49{,}800 = -800$, i.e. **800 F**.
> - Efficiency: $(8{,}300 - 8{,}100) \times 6 = 1{,}200$ **U**.
> - Total: $49{,}000 - 48{,}600 = 400$ **U**.
>
> **Fixed overhead spending:** $61{,}500 - 60{,}000 = 1{,}500$ **U**.
>
> **Check.** $-1{,}200 + 10{,}640 + 400 + 1{,}500 = 11{,}340$ U $= 335{,}940 - 324{,}600$. The spending variances explain the whole gap to the flexible budget.
>
> **Interpretation.** Cheaper material (2,200 F) may have been of lower quality: it came with 400 kg extra usage (1,000 U). The biggest problem is labour: higher wage rates (6,640 U, perhaps overtime) **and** 200 extra hours (4,000 U).

> [!EXAMPLE] Fixed overhead volume variance
> In the same plant the fixed overhead rate is $60{,}000 / 5{,}000 = 12$ EUR per unit (based on planned output). Absorbed fixed overhead $= 5{,}400 \times 12 = 64{,}800$ EUR.
>
> Volume variance $= 60{,}000 - 64{,}800 = -4{,}800$, i.e. **4,800 F**: the plant used more capacity than planned, so it absorbed more fixed cost. This is a **volume** effect, not a sign that the manager spent less; the fixed overhead **spending** variance is still 1,500 U.

> [!WATCH-OUT]
> - Use the **standard quantity allowed for actual output** ($SQ$), never the quantity in the static budget.
> - Price variance uses the **actual** quantity, quantity variance uses the **standard** price. Swapping them breaks the check that the parts add up to the total.
> - "Favourable" is not always good: a favourable price variance from cheap material can cause an unfavourable usage variance, or quality problems.
> - Assign each variance to the manager who controls it: the purchasing manager for material price, the production manager for usage and efficiency.

## Discretionary expense centers

### Definition

**Discretionary (managed) costs** are those for which no engineered relationship between input and output exists: the amount depends on **management's judgment** of what is appropriate. A **discretionary expense center** has outputs that cannot be measured in money, or for which there is no reliable link between the money spent and the results. Examples: administrative and support units (accounting, legal, HR, IT, public relations), research and development, and most marketing activities.

Key points from A&G:

- **"Discretionary" does not mean arbitrary or optional.** It means management decides the amount, usually in the budget, based on judgment. Many discretionary costs, such as auditing or legal compliance, are necessary.
- The **budget** is the main control device. It is set by negotiation between the center manager and senior management about **how much work should be done and how well**.
- The **difference between budgeted and actual expense is not a measure of efficiency.** It is simply the difference between the actual input and the budgeted input; it says nothing about the value of the output.
- **Control** is mainly about making sure the manager **spends about the budgeted amount** and carries out the planned activities. Spending more than the budget usually needs prior approval; spending much less may mean that planned work was not done.

**Overspent / underspent.** If actual expenses exceed the budget, the center has **overspent**; if they are below, it has **underspent**. Neither is automatically bad or good: overspending may reflect extra work that was approved or necessary; underspending may reflect good management **or** a failure to accomplish the planned work (for example, an unfilled position or postponed training).

### Intuition

You cannot compute the "right" cost of a legal department the way you compute the right cost of a table. Two lawyers can produce very different value with the same hours. So control shifts from **measuring efficiency** to **agreeing on the work programme in advance** (the budget) and then checking that the money was spent as agreed. Judging the quality of the output requires judgment, peer review or benchmarking, not a variance report.

> [!EXAMPLE] Reading a discretionary budget report
> The legal department's annual budget is **800,000 EUR**.
>
> **Case A.** Actual spending **830,000 EUR**.
> - Variance: $830{,}000 - 800{,}000 = 30{,}000$ EUR; relative to budget: $30{,}000 / 800{,}000 = 3.75\%$ **overspent**.
> - Question to ask: was there an unplanned lawsuit (justified) or uncontrolled use of outside counsel? The number alone does not say.
>
> **Case B.** Actual spending **760,000 EUR**.
> - Variance: $760{,}000 - 800{,}000 = -40{,}000$ EUR, i.e. **5% underspent**.
> - This is **not** proof of efficiency: if a planned contract-compliance review was postponed, the department simply did less work than agreed.

> [!EXAMPLE] Discretionary versus engineered costs in one budget
> An IT department's budget includes:
>
> | Item | Type | Control |
> |---|---|---|
> | Help-desk tickets at 9 EUR each, 4,000 tickets planned | Engineered | Flexible budget: 4,200 tickets allow $4{,}200 \times 9 = 37{,}800$ EUR |
> | Security audit, fixed fee 25,000 EUR | Discretionary | Compare with budget; check the audit was done |
> | Innovation projects 120,000 EUR | Discretionary | Approved project list; review results |
>
> Even inside a mainly discretionary center, routine activities with measurable output can be controlled as engineered costs.

> [!WATCH-OUT]
> - Never conclude "underspent = efficient" for a discretionary center: the variance compares inputs only.
> - Do not apply a flexible budget to discretionary costs: they do not vary with output in a predictable way.
> - "Discretionary" does not mean the cost can be cut at no harm. Cutting training or maintenance improves this year's figures and hurts later years.

## Budget preparation: incremental budgeting and zero-based review

### Definition

A&G describe two approaches to preparing the budget of a discretionary expense center:

**Incremental budgeting.** Start from the **current level of expenditure** and adjust it for inflation, anticipated changes in workload, special jobs and (sometimes) comparable costs in similar units. It is quick and cheap. Its drawbacks: it **perpetuates inefficiencies** in the base; costs tend to creep up over time; and nobody asks whether the activities are still needed.

**Zero-based budgeting (zero-base review).** Start from **zero**: every activity must be justified as if it were new. Managers describe their activities in **decision packages** (what is done, at what cost, what happens if it is not done) and **rank** them; senior management funds packages in rank order until the available money runs out. A&G note that a full zero-base review is very time-consuming and meets resistance, so companies typically do it for each center **every four or five years**, and use incremental budgeting in between. The review asks fundamental questions: should this function be performed at all? What quality level is needed? Is it done the right way (or should it be outsourced)? How much should it cost?

**Benchmarking** (comparing costs with similar units or other companies) is often part of both approaches.

### Intuition

Incremental budgeting asks "how much more (or less) than last year?". Zero-based budgeting asks "why do we spend anything at all?". The first is efficient for routine years; the second catches activities that have lost their purpose, but costs so much management time that it is done periodically.

> [!EXAMPLE] Incremental budget for the HR department
> Last year's HR budget: **1,200,000 EUR**. Expected inflation: **4%**. A new recruitment programme is approved at **50,000 EUR**.
>
> **Step 1, adjust the base for inflation.** $1{,}200{,}000 \times 1.04 = 1{,}248{,}000$ EUR.
>
> **Step 2, add approved new work.** $1{,}248{,}000 + 50{,}000 = 1{,}298{,}000$ EUR.
>
> Nobody checked whether last year's 1,200,000 EUR was the right amount: if it contained an unnecessary activity, that cost now grows with inflation too.

> [!EXAMPLE] Zero-based budget with ranked decision packages
> The same HR department is reviewed from zero. Its manager lists packages in order of priority (EUR):
>
> | Rank | Decision package | Cost | Cumulative |
> |---|---|---|---|
> | 1 | Payroll and legal employment administration | 600,000 | 600,000 |
> | 2 | Compliance and health-and-safety audits | 250,000 | 850,000 |
> | 3 | Mandatory training | 120,000 | 970,000 |
> | 4 | New HR information system | 150,000 | 1,120,000 |
> | 5 | Conference travel | 80,000 | 1,200,000 |
>
> Senior management makes **1,120,000 EUR** available.
>
> **Step 1, fund in rank order.** Packages 1–4 cumulate to exactly 1,120,000 EUR.
>
> **Step 2, cut below the line.** Package 5 (80,000 EUR of conference travel) is not funded.
>
> The approved budget is **1,120,000 EUR**, which is 178,000 EUR less than the incremental budget, and every euro is tied to a justified activity.

> [!WATCH-OUT]
> - Zero-based does not mean "the budget will be zero" or "cut everything": it means every activity is **justified from zero**; the result can be higher than before.
> - Incremental budgeting is not "wrong": it is cheap and adequate in stable years; its risk is perpetuating an unjustified base.
> - A&G call it a zero-base **review** done every few years, not a full rebuild every year.

## Administrative and support, R&D and marketing centers

### Definition

A&G discuss three main kinds of discretionary expense centers and their **control problems**.

**Administrative and support centers** (finance, accounting, legal, HR, IT, public relations, corporate staff). Control problems:

- **Difficulty of measuring output.** Some outputs can be counted (payroll slips processed, invoices booked: these parts can be treated as engineered), but the value of advice, strategic planning or legal opinion cannot.
- **Lack of goal congruence.** Staff managers may want to build an excellent department (or a larger "empire") beyond what the company needs; there is no market test of their output.
- Budget: the proposal shows a **baseline** (the cost of continuing current activities) plus **proposed changes** with justification.

**Research and development centers.** Control problems:

- **Difficulty of relating results to inputs.** Results of research are hard to measure, often take years to appear, and the link between this year's spending and later results is uncertain.
- **Lack of goal congruence.** Researchers may pursue scientifically interesting work instead of what the business needs.
- Control: an **R&D programme** of approved projects; the total is often set by **company policy** (for example, a percentage of sales or matching competitors), so spending is stable over the years; project-level reviews and periodic reports compare progress with plans.

**Marketing centers.** Marketing combines two quite different activities:

- **Logistics (order-filling) activities**: warehousing, shipping, billing, collection. These are often **engineered** and controlled like a factory (cost per order, per shipment).
- **Order-getting activities**: advertising, sales promotion, the sales force. Their effect on sales is uncertain, so they are **discretionary** (or the sales organization is treated as a **revenue center**). Performance is judged by comparing revenue and expenses with budgets and with **competitors' actions** and market conditions.

### Intuition

The common thread: when output cannot be measured in money, control relies on **planning** (the budget and approved programmes), **judgment** of results, and parts of the work that *can* be measured. R&D gets stable funding because cutting it in a bad year destroys long-term capability; marketing separates the measurable (shipping) from the judgmental (advertising).

> [!EXAMPLE] Setting an R&D budget by policy
> A company's policy is to spend **5% of sales** on R&D. Budgeted sales for next year are **40 million EUR**.
>
> - R&D budget $= 0.05 \times 40 = 2.0$ million EUR.
> - If sales fall to 36 million EUR, a mechanical rule gives $0.05 \times 36 = 1.8$ million EUR; A&G note that many firms smooth R&D funding instead, because stopping projects midway wastes the money already spent.

> [!EXAMPLE] Logistics as an engineered part of marketing
> The order-processing unit's standard is **12 EUR per order**. It processed **30,000 orders** and spent **372,000 EUR**.
>
> - Flexible budget: $12 \times 30{,}000 = 360{,}000$ EUR.
> - Spending variance: $372{,}000 - 360{,}000 = 12{,}000$ EUR **U**, i.e. actual cost per order $372{,}000/30{,}000 = 12.40$ EUR.
>
> The advertising budget of the same marketing department (say 900,000 EUR) is controlled differently: by approving campaigns in advance and checking that they ran as planned.

> [!WATCH-OUT]
> - Do not treat a whole marketing department as discretionary: **logistics** activities can usually be controlled with standards.
> - R&D spending set as a percentage of sales is a policy decision, not an engineered relationship.
> - Staff units are prone to growth without market discipline; budget reviews should question the **baseline**, not just the increases.

## Revenue centers

### Definition

A **revenue center** is a responsibility center whose **outputs are measured in money** (revenue or orders), but whose inputs are **not** formally related to those outputs: the manager does not control the cost of the goods sold, and usually not the prices either. Typical revenue centers are **marketing or sales organizations** that do not have authority to set prices or to control the cost of the products they sell.

- Performance: **actual revenues (or orders booked) compared with budgets or quotas**.
- The revenue center is also an **expense center** for its own costs (salaries, travel, advertising it controls), which are compared with its expense budget.

Revenue variances use the same logic as cost variances:

$$
\text{Sales price variance} = (\text{actual price} - \text{budgeted price}) \times \text{actual units}
$$

$$
\text{Sales volume variance (revenue)} = (\text{actual units} - \text{budgeted units}) \times \text{budgeted price}
$$

For revenue, a positive variance is **favourable**.

### Intuition

A revenue center is judged on what it brings in. The weakness is obvious: if the sales force is rewarded on revenue only, it may **cut prices** or push **easy, low-margin products**, raising revenue while lowering profit. A&G therefore note that when a sales unit can influence prices or the product mix, it is better to make it a **profit center**, charging it with the standard cost of the products it sells.

> [!EXAMPLE] Revenue variances of a sales region
> Budget: **10,000 units** at **50 EUR** $= 500{,}000$ EUR. Actual: **10,800 units** at **48 EUR** $= 518{,}400$ EUR.
>
> **Step 1, sales price variance.** $(48 - 50) \times 10{,}800 = -21{,}600$ EUR, i.e. **21,600 U** (lower prices).
>
> **Step 2, sales volume variance.** $(10{,}800 - 10{,}000) \times 50 = 40{,}000$ EUR **F**.
>
> **Step 3, total.** $-21{,}600 + 40{,}000 = 18{,}400$ F $= 518{,}400 - 500{,}000$.
>
> Revenue beat budget, but partly because prices were cut by 2 EUR. If each unit costs 42 EUR to make, the contribution per unit fell from 8 to 6 EUR.

> [!EXAMPLE] Why revenue alone misleads
> A salesperson can sell either product A (price 100 EUR, standard cost 90 EUR) or product B (price 80 EUR, standard cost 50 EUR) with equal effort.
>
> - Revenue measure: A gives 100 EUR, B gives 80 EUR, so she prefers **A**.
> - Profit measure: A gives $100 - 90 = 10$ EUR, B gives $80 - 50 = 30$ EUR, so the company prefers **B**.
>
> Charging the sales unit with the standard cost (making it a profit center) aligns her choice with the company's.

> [!WATCH-OUT]
> - A revenue center is not responsible for the **cost of goods sold**; do not compute "profit" for it unless the company charges it with product costs.
> - Sales price variance uses **actual** units; sales volume variance uses **budgeted** price.
> - Higher revenue can mean lower profit if it came from price cuts or a worse product mix.

## Profit centers: conditions, advantages and difficulties

### Definition

A **profit center** is a responsibility center whose financial performance is measured in terms of **profit**: the difference between revenues and expenses. Profit is a powerful measure because it captures both **efficiency** (costs) and **effectiveness** (revenues) in one number.

**Conditions for delegating profit responsibility (A&G).** A manager can be held responsible for profit when:

1. The manager has **access to the relevant information** needed to make decisions about the best use of inputs and outputs (trade-offs between costs and revenues).
2. There is **some way to measure the effectiveness of the trade-offs** the manager makes, i.e. profit can be measured for the unit (revenues and costs can be attributed to it).

Typically this means delegating decisions about the product mix, prices, sourcing and costs, i.e. the decisions that affect both revenues and costs.

**Advantages of profit centers (A&G):**

- **Quality and speed of decisions improve**, because they are made by managers closest to the market.
- **Headquarters management is relieved** of day-to-day decisions and can concentrate on strategy.
- Managers, freed from corporate constraints, can be more **creative and innovative**.
- **Profit consciousness** increases; managers look for ways to raise profit.
- Profit centers are an excellent **training ground for general management**.
- Profit centers provide **information on the profitability** of the company's components.
- Units are **responsive to competitive pressure**, as they are measured like independent businesses.

**Difficulties:**

- Top management loses some control and must rely on **management control reports** rather than personal knowledge; the quality of decisions can drop if unit managers are less competent or less well informed.
- **Friction** increases over transfer prices and the allocation of common costs.
- Units may **compete** against each other instead of cooperating; synergies may be lost.
- **Costs may increase**: additional management, staff and record-keeping in each unit.
- **Competent general managers** may not exist for every unit.
- Too much emphasis on **short-run profit** at the expense of long-run results.
- There may be no system that ensures that optimizing each unit's profit optimizes the **company's** profit.

### Intuition

Delegating profit responsibility turns a unit manager into a "mini-CEO". That works when she can see and influence both sides of the income statement. If she cannot (for example, prices are set centrally and products are made elsewhere), holding her responsible for profit only creates frustration and arguments about allocations.

> [!EXAMPLE] The short-run profit trap
> A business unit expects revenue of **3,000** and costs of **2,550** this year (EUR thousand), giving profit **450**. Its manager's bonus is based on this year's profit. She can postpone preventive maintenance costing **50**; engineers estimate this will cause breakdowns costing **120** next year.
>
> | | This year | Next year | Two years together |
> |---|---|---|---|
> | Maintain as planned | 450 | (normal) | baseline |
> | Postpone maintenance | $450 + 50 = 500$ | $-120$ versus normal | $+50 - 120 = -70$ |
>
> The decision raises this year's measured profit by 11% ($50/450$) but destroys 70 thousand EUR of value over two years. A&G's remedy: monitor non-financial indicators (maintenance, quality, customer satisfaction) and reward long-term results, not only annual profit.

> [!EXAMPLE] Extra cost of creating profit centers
> A company splits its single plant organisation into three profit centers. Each needs a controller and a small finance team: 3 teams $\times$ 80,000 EUR $= 240{,}000$ EUR a year, while the central team shrinks by 100,000 EUR. Net extra cost: $240{,}000 - 100{,}000 = 140{,}000$ EUR a year. The change pays off only if better and faster decisions raise profit by more than that.

> [!WATCH-OUT]
> - The two conditions are about **information** and **measurability** of trade-offs, not about selling to outside customers.
> - Profit centers do not guarantee that unit optimization equals company optimization: transfer prices and shared resources can create conflicts.
> - A&G list **short-termism** and **increased costs** among the difficulties; remember both sides when asked for "advantages and difficulties".

## Business units and other profit centers

### Definition

**Business units (divisions) as profit centers.** The most common profit center is a business unit responsible for developing, manufacturing and selling a product line. A&G stress that a business unit manager's authority is **constrained**:

- **Constraints from other business units:** when units deal with each other, there are **transfer prices** to agree.
- **Constraints from corporate management:** **strategic** considerations (resources and capital allocated centrally), **uniformity** requirements (common accounting, control and HR policies) and **centralisation** of some functions (finance, legal, research) for economies of scale.

**Other profit centers (functional units).** A unit that does not sell to outside customers can still be a profit center if its output is **priced**:

- **Marketing (sales) units** become profit centers when charged with the **cost of the products sold** (usually the **standard** cost, so that manufacturing inefficiencies do not reach marketing). The marketing manager then trades off price, volume and selling expenses.
- **Manufacturing units** are usually expense centers (judged on standard costs and variances), but can become profit centers when they are credited with the **selling price** of their output less estimated marketing costs (or another transfer price), so that the plant manager cares about quality, timing and mix, not just cost.
- **Service and support units** (maintenance, IT, internal consulting) can be profit centers when they **charge** other units for their services. Ideally the receiving units can choose outside suppliers too, which makes the prices market-tested; the support unit aims to break even or earn a small profit.
- **Other organizational units**: stores of a retail chain, branch offices of a bank, hotels of a hotel chain are often profit centers because their revenues and costs can be identified.

### Intuition

Any unit can be made a profit center by putting a price on what it receives and what it gives. The key question is whether that makes the manager behave better: a profit measure for marketing makes salespeople care about margins; a profit measure for an IT department makes it care about what users are willing to pay for.

> [!EXAMPLE] Marketing as a profit center
> The marketing division sells **20,000 units** at **75 EUR**. Products are transferred from manufacturing at the **standard cost of 50 EUR** per unit. Marketing's own expenses are **300,000 EUR**.
>
> - Revenue: $20{,}000 \times 75 = 1{,}500{,}000$ EUR.
> - Standard cost of goods sold: $20{,}000 \times 50 = 1{,}000{,}000$ EUR.
> - Marketing profit: $1{,}500{,}000 - 1{,}000{,}000 - 300{,}000 = 200{,}000$ EUR.
>
> If manufacturing actually spent 52 EUR per unit, the extra $2 \times 20{,}000 = 40{,}000$ EUR stays in manufacturing's variances; marketing is not penalised for it.

> [!EXAMPLE] Manufacturing as a profit center
> Manufacturing is credited with the selling price **75 EUR** less estimated marketing cost **10 EUR**, i.e. **65 EUR** per unit, for the 20,000 units. Its actual production costs are **1,040,000 EUR**.
>
> - Credit: $20{,}000 \times 65 = 1{,}300{,}000$ EUR.
> - Manufacturing profit: $1{,}300{,}000 - 1{,}040{,}000 = 260{,}000$ EUR.

> [!EXAMPLE] An IT service unit charging for its work
> The IT unit bills other departments **85 EUR per hour** for **6,000 hours** of support and has costs of **480,000 EUR**.
>
> - Revenue: $85 \times 6{,}000 = 510{,}000$ EUR; profit: $510{,}000 - 480{,}000 = 30{,}000$ EUR.
> - If an outside provider charges 70 EUR per hour and users are free to choose it, the IT unit must cut its cost to about $70 \times 6{,}000 = 420{,}000$ EUR to keep its customers.

> [!WATCH-OUT]
> - When marketing is charged with product costs, use **standard** cost, not actual cost: otherwise production inefficiencies are passed on to marketing.
> - A business unit is a profit center **with constraints**; it is not a fully independent company.
> - A service unit that cannot be compared with outside providers may set prices that simply pass on its inefficiency.

## Measuring profitability: the five profit measures

### Definition

A&G distinguish two purposes of measuring a profit center:

- **Management performance**: how well is the **manager** doing? Use items the manager controls.
- **Economic performance**: how well is the **unit** doing as an economic entity? Include all costs, including corporate allocations.

They then list **five measures of profit**, each further down the unit's income statement:

| Measure | Calculation | Strength / weakness |
|---|---|---|
| **1. Contribution margin** | Revenue $-$ variable expenses | Shows the spread between revenue and variable costs; useful for short-run decisions. Weak for evaluation because many **fixed** costs are controllable by the manager too (and are partly discretionary), and they are ignored |
| **2. Direct profit** | Contribution margin $-$ fixed expenses incurred in the unit | Shows how much the unit contributes to **general corporate overhead and profit**. Does not consider corporate costs the unit causes |
| **3. Controllable profit** | Direct profit $-$ controllable corporate charges | Includes corporate services the manager can influence (e.g. IT or legal charged on use). **Best measure of the manager's performance** but cannot be compared directly with outside companies |
| **4. Income before taxes** | Controllable profit $-$ other (non-controllable) corporate allocations | All corporate overhead allocated; reminds managers that overhead must be covered. Allocations are arbitrary and can cause friction |
| **5. Net income** | Income before taxes $-$ income taxes | Used by some companies; most do not, because tax depends on company-wide factors, but it matters when unit decisions affect taxes (e.g. foreign units, tax credits) |

```mermaid
flowchart TD
    R["Revenue"] --> CM["Contribution margin = revenue - variable expenses"]
    CM --> DP["Direct profit = CM - fixed expenses of the unit"]
    DP --> CP["Controllable profit = DP - controllable corporate charges"]
    CP --> IBT["Income before taxes = CP - other corporate allocations"]
    IBT --> NI["Net income = IBT - income taxes"]
```

### Intuition

Each step adds costs that are **further from the manager's control**. The higher measures say more about the manager; the lower ones say more about the economics of the unit. A&G suggest that a unit manager should be judged primarily on **controllable profit** (or on the variance from a budget that includes the allocations, so that allocated items that match budget do not distort the result).

> [!EXAMPLE] All five measures from one income statement
> Business unit Delta reports for the year (EUR thousand). It sells 50,000 units at 200 EUR; variable costs are 120 EUR per unit.
>
> | Line | Amount | Measure |
> |---|---|---|
> | Revenue ($50{,}000 \times 200$ EUR) | 10,000 | |
> | $-$ Variable cost of sales and variable expenses ($50{,}000 \times 120$ EUR) | 6,000 | |
> | **Contribution margin** | **4,000** | 1 |
> | $-$ Fixed expenses incurred in the unit (salaries, depreciation, rent) | 1,500 | |
> | **Direct profit** | **2,500** | 2 |
> | $-$ Controllable corporate charges (IT, legal on usage) | 300 | |
> | **Controllable profit** | **2,200** | 3 |
> | $-$ Other corporate allocations (HQ overhead) | 500 | |
> | **Income before taxes** | **1,700** | 4 |
> | $-$ Income taxes (25%) | 425 | |
> | **Net income** | **1,275** | 5 |
>
> **Step-by-step:** $10{,}000 - 6{,}000 = 4{,}000$; $4{,}000 - 1{,}500 = 2{,}500$; $2{,}500 - 300 = 2{,}200$; $2{,}200 - 500 = 1{,}700$; $1{,}700 \times (1 - 0.25) = 1{,}275$.
>
> **Ratios to revenue:** contribution margin ratio $40\%$, direct profit $25\%$, controllable profit $22\%$, income before taxes $17\%$, net income $12.75\%$.

> [!EXAMPLE] Why the choice of measure matters
> Corporate HQ raises its overhead allocation to Delta from 500 to 700 thousand EUR because another unit was sold. Delta's manager did nothing differently.
>
> - Contribution margin, direct profit and controllable profit are **unchanged** (4,000; 2,500; 2,200).
> - Income before taxes falls to $2{,}200 - 700 = 1{,}500$; net income to $1{,}500 \times 0.75 = 1{,}125$.
>
> Judging the manager on income before taxes would penalise her for a decision she did not make; judging her on controllable profit would not.

> [!WATCH-OUT]
> - Direct profit subtracts fixed costs **incurred in the unit**; corporate charges come only in steps 3 and 4. Keep the order.
> - "Controllable corporate charges" are services the unit uses and can influence (on a usage basis), not general HQ overhead.
> - Contribution margin ignores fixed costs, many of which the manager controls; it is not a full measure of the manager's performance.

## Transfer pricing: objectives and the market-price rule

### Definition

A **transfer price** is the amount used to charge one responsibility center for the goods or services supplied by another responsibility center of the same company. It is needed whenever profit centers trade with each other.

**Objectives of a transfer pricing system (A&G):**

- Provide each unit with the **relevant information** it needs to make trade-offs between costs and revenues.
- Induce **goal-congruent decisions**: what improves a unit's profit should improve the company's profit.
- Help **measure the economic performance** of the units fairly.
- Be **simple to understand and administer**, and preserve the units' **autonomy**.

**Fundamental principle:** the transfer price should be **similar to the price that would be charged if the product were sold to outside customers or bought from outside vendors**.

**Ideal situation (A&G):** competent people; a good atmosphere where managers accept profit as the measure; a **market price** for the product; **freedom to source** (buy outside or sell outside); **full flow of information** about alternatives; and **negotiation** of prices between units with arbitration if needed.

**Market-based transfer price.** If a competitive market price exists, it is the best basis. It is often adjusted downwards for costs the selling unit **saves** by selling internally (selling expenses, bad debts, transport).

### Intuition

Inside a company, a transfer price **only moves profit from one unit to another**: total company profit from units sold to outside customers does not depend on it. What the transfer price *does* change is **each unit's measured profit**, and therefore **the decisions units make**. A good transfer price makes units decide as the company would.

> [!EXAMPLE] Transfer at market price: who earns what
> The Component division makes a part with **variable cost 30 EUR** and **full cost 40 EUR** per unit (fixed costs 10 EUR per unit at normal volume). The part's market price is **55 EUR**. The Assembly division buys **10,000 parts**, adds **70 EUR** of its own cost per unit and sells the final product at **150 EUR**.
>
> **Transfer price 55 EUR (market):**
>
> - Component profit: $(55 - 40) \times 10{,}000 = 150{,}000$ EUR.
> - Assembly profit: $(150 - 55 - 70) \times 10{,}000 = 25 \times 10{,}000 = 250{,}000$ EUR.
> - Company: $150{,}000 + 250{,}000 = 400{,}000$ EUR $= (150 - 40 - 70) \times 10{,}000$.
>
> **Transfer price 40 EUR (full cost):** Component $0$; Assembly $(150 - 40 - 70) \times 10{,}000 = 400{,}000$ EUR; company still **400,000 EUR**.
>
> **Market price less savings:** if selling internally saves Component 3 EUR per unit of selling cost, the transfer price is $55 - 3 = 52$ EUR: Component $(52 - 40) \times 10{,}000 = 120{,}000$, Assembly $(150 - 52 - 70) \times 10{,}000 = 280{,}000$; company 400,000 EUR.

> [!EXAMPLE] A transfer price that causes a bad decision
> Component has **idle capacity**. A customer offers Assembly an extra order of **2,000 units at 120 EUR**. The transfer price remains **55 EUR**.
>
> **Assembly's view:** $120 - 55 - 70 = -5$ EUR per unit, a loss of $2{,}000 \times 5 = 10{,}000$ EUR, so Assembly **rejects** the order.
>
> **Company's view:** the relevant cost of the part is only its **variable cost** 30 EUR (fixed costs are incurred anyway): $120 - 30 - 70 = 20$ EUR per unit, a gain of $2{,}000 \times 20 = 40{,}000$ EUR. The company **should accept**.
>
> The market-based price led to a decision that is not goal-congruent because there is idle capacity. The next section shows how two-step pricing and profit sharing fix this.

> [!WATCH-OUT]
> - Changing the transfer price does **not** change company profit on goods sold outside; it changes divisional profits and possibly **decisions**.
> - With **idle capacity**, the company's relevant cost of an internal transfer is the **variable** cost, not the market price or full cost.
> - "Market price" should be adjusted for costs the seller does not incur on internal sales.

## Transfer pricing: cost-based, negotiated, two-step and profit-sharing methods

### Definition

When no reliable market price exists, A&G describe these methods:

- **Cost-based prices.** The transfer price is **cost plus a profit markup**. Questions to settle: (a) which cost: A&G recommend **standard cost**, so that the seller's inefficiencies are not passed on to the buyer; (b) which markup: often a percentage of cost, or better, a **return on the investment** the seller needs for the product.
- **Negotiated prices.** Units negotiate the price between themselves, using market information where it exists; an **arbitration** procedure settles disputes. The price usually lies between the seller's relevant cost (variable cost if it has idle capacity, otherwise the market price it gives up) and the buyer's outside alternative.
- **Two-step pricing.** Designed to give the buyer the right marginal cost while still covering the seller's fixed costs and profit. The transfer price has two parts: (1) a **charge per unit** equal to the **standard variable cost**, and (2) a **periodic (e.g. monthly) fixed charge** equal to the fixed costs associated with the capacity reserved for the buyer, plus a profit (return on the assets employed). The buyer sees variable cost at the margin and therefore makes the right volume decisions.
- **Profit sharing.** The product is transferred at **standard variable cost**; after the final product is sold, the **contribution** earned by the company is **shared** between the units (e.g. in proportion to their costs or by agreement). It makes units cooperate but can create arguments about the split.
- **Two sets of prices (dual pricing).** The selling unit is credited at the **market** (or cost-plus) price, the buying unit is charged the **total standard cost**; the difference goes to a headquarters account and is eliminated on consolidation. It encourages internal trade, but the sum of divisional profits **exceeds** company profit, and units may become less cost-conscious.

Transfer prices for **services** (IT, R&D, legal) follow similar logic: charge on usage at a standard rate, sometimes split into a variable rate and a fixed capacity charge.

### Intuition

The tension in transfer pricing is that the **buyer** should see the company's true marginal cost (to decide volumes correctly), while the **seller** should earn a fair profit (to measure its performance). A single number per unit cannot do both when the seller has large fixed costs; two-step pricing separates them: variable cost per unit for decisions, a fixed fee for fairness.

> [!EXAMPLE] Cost-plus transfer price
> Component's standard full cost is **40 EUR**; the agreed markup is **20%** of cost.
>
> - Transfer price: $40 \times 1.20 = 48$ EUR.
> - For 10,000 parts: Component profit $(48 - 40) \times 10{,}000 = 80{,}000$ EUR; Assembly profit $(150 - 48 - 70) \times 10{,}000 = 320{,}000$ EUR; company 400,000 EUR.

> [!EXAMPLE] Two-step pricing fixes the special order
> Component's fixed costs for the capacity reserved for Assembly are **100,000 EUR** per period, and the agreed profit on the assets employed is **50,000 EUR**. Two-step price:
>
> - **Per unit:** standard variable cost **30 EUR**.
> - **Fixed charge per period:** $100{,}000 + 50{,}000 = 150{,}000$ EUR.
>
> **Normal volume (10,000 units).** Assembly pays $30 \times 10{,}000 + 150{,}000 = 450{,}000$ EUR, i.e. 45 EUR per unit on average.
>
> - Component profit: $450{,}000 - 300{,}000 \text{ (variable)} - 100{,}000 \text{ (fixed)} = 50{,}000$ EUR.
> - Assembly profit: $10{,}000 \times 150 - 450{,}000 - 10{,}000 \times 70 = 1{,}500{,}000 - 450{,}000 - 700{,}000 = 350{,}000$ EUR.
> - Company: $50{,}000 + 350{,}000 = 400{,}000$ EUR (unchanged).
>
> **Special order (2,000 units at 120 EUR).** The fixed charge does not change, so Assembly's marginal cost of a part is 30 EUR: $(120 - 30 - 70) \times 2{,}000 = 40{,}000$ EUR gain. Assembly **accepts**, exactly as the company wants.

> [!EXAMPLE] Profit sharing and dual pricing
> **Profit sharing.** For the special order, the part moves at variable cost 30 EUR. The contribution is $2{,}000 \times (120 - 30 - 70) = 40{,}000$ EUR. Shared 50/50: Component **20,000**, Assembly **20,000** EUR.
>
> **Dual pricing.** For the normal 10,000 units, Component is credited at market price 55 EUR (profit 150,000 EUR) while Assembly is charged full cost 40 EUR (profit 400,000 EUR). Sum of divisional profits $= 550{,}000$ EUR, but company profit is 400,000 EUR; the **150,000 EUR** difference is eliminated at headquarters.

> [!WATCH-OUT]
> - Base cost-plus prices on **standard**, not actual, cost; otherwise the buyer pays for the seller's inefficiency and the seller has no incentive to control cost.
> - In two-step pricing the fixed charge is **per period**, not per unit; the buyer's marginal cost is only the variable part.
> - Dual pricing makes divisional profits add up to **more** than company profit; this must be eliminated and explained.

## Investment centers and return on investment (ROI)

### Definition

An **investment center** is a profit center whose manager is also responsible for the **assets employed** (working capital and fixed assets). Its performance relates profit to the capital used to earn it.

**Assets employed** (A&G): cash, receivables, inventories (working capital, often net of current liabilities such as payables) and property, plant and equipment, plus possibly leased and intangible assets. Headquarters cash and corporate assets are often excluded or allocated.

**Return on investment (ROI)** (also ROA, return on capital employed):

$$
ROI = \frac{\text{profit}}{\text{assets employed}}.
$$

**DuPont decomposition** of ROI:

$$
ROI = \underbrace{\frac{\text{profit}}{\text{sales}}}_{\text{profit margin}} \times \underbrace{\frac{\text{sales}}{\text{assets employed}}}_{\text{asset turnover}}.
$$

ROI can be raised by **raising the margin** (higher prices, lower costs) or by **raising the turnover** (more sales from the same assets, or fewer assets: lower inventories, faster collection, disposing of idle assets).

**Advantages of ROI (A&G):** simple and widely understood; a ratio, so units of different size can be compared; comparable with outside firms and with the cost of capital; data available from accounting. **Weaknesses:** discussed in the next sections (it can discourage value-creating investments, and the asset base depends on how assets are valued).

### Intuition

Profit alone says nothing about how much money was tied up to earn it: 1 million EUR of profit is excellent on 5 million EUR of assets and poor on 50 million. ROI expresses profit as a percentage return, like an interest rate, so it can be compared with the cost of capital. The DuPont split tells the manager which lever to pull.

> [!EXAMPLE] ROI and its DuPont split
> Division North (EUR thousand): sales **12,000**, profit **1,800**, assets employed **10,000**.
>
> **Step 1, margin.** $1{,}800 / 12{,}000 = 0.15 = 15\%$.
>
> **Step 2, turnover.** $12{,}000 / 10{,}000 = 1.2$ times.
>
> **Step 3, ROI.** $0.15 \times 1.2 = 0.18 = 18\%$, which equals $1{,}800 / 10{,}000$.

> [!EXAMPLE] Three ways to raise ROI
> Starting from Division North (ROI 18%):
>
> | Action | Profit | Sales | Assets | Margin | Turnover | ROI |
> |---|---|---|---|---|---|---|
> | Base | 1,800 | 12,000 | 10,000 | 15% | 1.2 | 18% |
> | Cut inventory by 1,000 | 1,800 | 12,000 | 9,000 | 15% | 1.333 | 20% |
> | Cut costs by 240 | 2,040 | 12,000 | 10,000 | 17% | 1.2 | 20.4% |
> | Raise sales to 15,000 at same margin, same assets | 2,250 | 15,000 | 10,000 | 15% | 1.5 | 22.5% |
>
> Checks: $1{,}800/9{,}000 = 20\%$; $2{,}040/10{,}000 = 20.4\%$; $2{,}250/10{,}000 = 22.5\%$.

> [!WATCH-OUT]
> - Margin and turnover must use the **same** sales figure; their product must equal profit / assets.
> - State which profit (before or after tax, before interest) and which asset base (gross or net, beginning or average) you use; ROIs computed differently are not comparable.
> - A higher ROI is not always better for the company: a unit can raise its ROI by rejecting good projects (next section).

## Residual income and economic value added (EVA)

### Definition

**Residual income (RI)**, called **economic value added (EVA)** in the trademarked Stern Stewart form, measures profit **after a charge for the capital employed**:

$$
EVA = \text{profit} - (\text{capital charge rate} \times \text{assets employed}).
$$

In the Stern Stewart definition the profit is **NOPAT** (net operating profit after taxes), the capital charge rate is the company's **weighted average cost of capital (WACC)**, and the capital is the invested capital, with accounting adjustments (e.g. capitalising R&D). In A&G's discussion of business units, "EVA" is used for the general idea of profit minus a capital charge, with profit and assets measured consistently with ROI.

A&G's arguments for **EVA over ROI**:

- With EVA, all units have the **same profit objective for comparable investments**: any investment that earns more than the cost of capital raises EVA. With ROI, a unit with high ROI rejects projects that a low-ROI unit would accept.
- **Decisions that increase ROI may decrease total profit** (and EVA), and vice versa.
- **Different capital charge rates** can be used for different kinds of assets (e.g. a lower rate for working capital, a higher rate for risky fixed assets).
- EVA has a **stronger correlation with changes in a company's market value** than ROI.

Weakness: EVA is an absolute amount, so large units tend to have larger EVAs; compare units with their **EVA budgets**, not with each other.

### Intuition

ROI asks "what percentage do I earn?"; EVA asks "how many euros do I earn **above** what the capital costs?". A company creates value whenever a project earns more than its cost of capital. A division manager whose current ROI is above that cost will see her average ROI **fall** if she takes a project that earns between the cost of capital and her current ROI, even though the project creates value. EVA has no such problem: any project with a return above the capital charge raises EVA.

> [!EXAMPLE] EVA of Division North
> Profit **1,800**, assets **10,000** (EUR thousand), capital charge rate **12%**.
>
> - Capital charge: $0.12 \times 10{,}000 = 1{,}200$.
> - EVA $= 1{,}800 - 1{,}200 = 600$ thousand EUR.
>
> Equivalently, $EVA = (ROI - \text{rate}) \times \text{assets} = (0.18 - 0.12) \times 10{,}000 = 600$.

> [!EXAMPLE] The classic case: ROI rejects a value-creating project
> Division North (ROI 18%) can invest **2,000** in a project that earns **300** a year: project ROI $= 300/2{,}000 = 15\%$. The cost of capital is **12%**.
>
> **ROI view.** New ROI $= (1{,}800 + 300)/(10{,}000 + 2{,}000) = 2{,}100/12{,}000 = 17.5\%$. ROI **falls** from 18% to 17.5%, so a manager evaluated on ROI **rejects** the project.
>
> **EVA view.** Project EVA $= 300 - 0.12 \times 2{,}000 = 300 - 240 = +60$. Division EVA rises from 600 to $2{,}100 - 0.12 \times 12{,}000 = 2{,}100 - 1{,}440 = 660$. The manager evaluated on EVA **accepts**.
>
> **Company view.** The project earns 15% on capital that costs 12%: it creates value. EVA leads to the goal-congruent decision; ROI does not.

> [!EXAMPLE] The mirror case: ROI accepts a value-destroying project
> Division South: profit **450**, assets **5,000**, so ROI $= 9\%$ and EVA $= 450 - 0.12 \times 5{,}000 = -150$. It can invest **1,000** in a project earning **100** (ROI 10%).
>
> - New ROI $= 550/6{,}000 = 9.17\%$: ROI **rises**, so an ROI-evaluated manager **accepts**.
> - New EVA $= 550 - 0.12 \times 6{,}000 = 550 - 720 = -170$: EVA **falls by 20** (the project's EVA is $100 - 120 = -20$).
>
> The project earns 10% on capital that costs 12%: it destroys value, yet it improves South's ROI.

> [!WATCH-OUT]
> - EVA (residual income) is an **amount** in EUR; ROI is a **percentage**. Do not compare EVAs of units of very different size without a budget.
> - Use the same profit and asset base for ROI and EVA; if profit is after tax (NOPAT), the capital charge rate must be the after-tax cost of capital.
> - The rule "accept if project ROI > cost of capital" is the value-creating one; "accept if it raises my ROI" is not.

## Measuring assets employed: gross versus net book value

### Definition

How the asset base is valued changes ROI and EVA. A&G discuss the main asset categories and valuation choices:

- **Cash**: usually only the cash the unit needs for operations; corporate cash is held centrally.
- **Receivables and inventories**: at book value; some firms use a lower capital charge rate for them. Unit managers influence them through credit and inventory policy.
- **Working capital in general**: often net of payables (current liabilities), so suppliers' credit reduces the capital charged.
- **Property, plant and equipment**: the most debated item.

**Net book value** (cost $-$ accumulated depreciation). As assets age, the denominator shrinks, so **ROI rises over time even when profit is constant**. Consequences: units with old assets look more profitable than units with new ones; managers are discouraged from **replacing** old equipment, because a new machine at full cost sharply raises the asset base and lowers ROI.

**Gross book value** (original cost, without deducting depreciation). ROI stays more stable over the asset's life, but the measure has its own problems: a manager can raise ROI by **disposing of** older assets that still earn something (their whole gross cost leaves the base), and the base overstates the capital still tied up in old assets.

A&G also discuss **annuity depreciation** (which makes ROI constant over the life when cash flows are even, but is rarely used in practice), **leased assets** (which may be off the base unless capitalised), **idle assets**, **intangibles** and the use of **replacement cost** instead of historical cost.

### Intuition

Accounting depreciation makes an asset "cheaper" each year in the books, although it produces the same profit. With net book value, the same machine earns a higher and higher return on paper. With gross book value, its cost never leaves the base while it is kept, so selling an old asset looks attractive. No historical-cost measure is perfect; the choice should be known and the consequences monitored.

> [!EXAMPLE] One machine, five years, two asset bases
> A unit buys a machine for **1,000** (EUR thousand) with a **5-year** life and no salvage value. Straight-line depreciation is $1{,}000/5 = 200$ a year. The machine generates **300** a year before depreciation, so profit is $300 - 200 = 100$ every year. Capital charge rate **8%**. Assets are measured at the **beginning of each year**.
>
> | Year | Net book value | ROI (net) | EVA (net) | Gross book value | ROI (gross) | EVA (gross) |
> |---|---|---|---|---|---|---|
> | 1 | 1,000 | 10.0% | $100 - 80 = 20$ | 1,000 | 10% | 20 |
> | 2 | 800 | 12.5% | $100 - 64 = 36$ | 1,000 | 10% | 20 |
> | 3 | 600 | 16.7% | $100 - 48 = 52$ | 1,000 | 10% | 20 |
> | 4 | 400 | 25.0% | $100 - 32 = 68$ | 1,000 | 10% | 20 |
> | 5 | 200 | 50.0% | $100 - 16 = 84$ | 1,000 | 10% | 20 |
>
> **Step by step for year 3 (net):** NBV $= 1{,}000 - 2 \times 200 = 600$; ROI $= 100/600 = 16.7\%$; EVA $= 100 - 0.08 \times 600 = 52$.
>
> The machine performs identically every year, but on net book value its ROI rises from 10% to 50%.

> [!EXAMPLE] The replacement dilemma
> In year 5 of the table above, the manager could replace the old machine with a new one costing **1,000** that produces the same profit of **100** (after depreciation) but with better quality and lower breakdown risk.
>
> - Keep the old machine: ROI $= 100/200 = 50\%$ (net book value).
> - Replace: ROI $= 100/1{,}000 = 10\%$.
>
> A manager judged on net-book-value ROI will keep the old machine as long as possible, even if replacing it is better for the company.

> [!EXAMPLE] Disposing of an asset under gross book value
> A unit has assets at gross book value **5,000** and profit **600**, so ROI $= 12\%$. One old machine (gross cost **1,000**, fully depreciated) still contributes **50** a year of profit.
>
> - Sell it for nothing: ROI $= (600 - 50)/(5{,}000 - 1{,}000) = 550/4{,}000 = 13.75\%$.
>
> ROI rises although the company loses 50 a year of profit: gross book value encourages scrapping productive old assets.

> [!WATCH-OUT]
> - With **net** book value, ROI **rises** as assets age at constant profit; with **gross** book value it stays constant (and can be gamed by disposals).
> - Say whether the asset base is the **beginning-of-year**, end-of-year or **average** balance.
> - Comparing ROIs of units with assets of different ages is misleading on net book value.

## Formula cheat sheet

### Responsibility centers

| Item | Formula / rule |
|---|---|
| Efficiency | outputs / inputs; or standard cost / actual cost of the actual output |
| Effectiveness | output achieved / objective (target) |
| Revenue center | measured on revenue vs budget (+ its own expenses) |
| Expense center | measured on expenses vs budget; engineered (standards) or discretionary (judgment) |
| Profit center | revenue $-$ expenses |
| Investment center | profit and assets employed: ROI, EVA |

### Engineered expense centers (cost variances: actual $-$ standard; + = U, $-$ = F)

| Item | Formula |
|---|---|
| Standard cost per unit | $\sum$ standard quantity $\times$ standard price |
| Flexible budget | fixed costs + standard variable cost per unit $\times$ actual output |
| Spending (flexible-budget) variance | actual cost $-$ flexible budget |
| Volume effect | flexible budget $-$ static budget |
| Price / rate variance | $(AP - SP) \times AQ$ |
| Quantity / usage / efficiency variance | $(AQ - SQ) \times SP$, $SQ$ = actual output $\times$ standard quantity per unit |
| Fixed overhead spending | actual fixed $-$ budgeted fixed |
| Fixed overhead volume | budgeted fixed $-$ fixed absorbed (actual units $\times$ fixed rate) |

### Discretionary and revenue centers

| Item | Rule |
|---|---|
| Overspent / underspent | actual $>$ budget / actual $<$ budget; **not** a measure of efficiency |
| Incremental budget | last year's base $\times$ (1 + inflation) + approved changes |
| Zero-based review | rank decision packages, fund in order until funds run out; every 4–5 years |
| Sales price variance | (actual price $-$ budgeted price) $\times$ actual units |
| Sales volume variance | (actual units $-$ budgeted units) $\times$ budgeted price |

### Profit measures (A&G)

| Measure | Calculation |
|---|---|
| Contribution margin | revenue $-$ variable expenses |
| Direct profit | CM $-$ fixed expenses incurred in the unit |
| Controllable profit | direct profit $-$ controllable corporate charges |
| Income before taxes | controllable profit $-$ other corporate allocations |
| Net income | income before taxes $\times (1 - t)$ |

### Transfer pricing

| Method | Price |
|---|---|
| Market-based | market price (less selling costs saved) |
| Cost-based | standard cost $\times$ (1 + markup) or + return on investment |
| Two-step | standard variable cost per unit + fixed charge per period (fixed costs + profit) |
| Profit sharing | transfer at standard variable cost; contribution shared after outside sale |
| Dual pricing | seller credited at market, buyer charged at cost; difference eliminated at HQ |

Company profit on outside sales does not depend on the transfer price; with idle capacity the relevant internal cost is the **variable** cost.

### Investment centers

| Item | Formula |
|---|---|
| ROI | $\dfrac{\text{profit}}{\text{assets}} = \dfrac{\text{profit}}{\text{sales}} \times \dfrac{\text{sales}}{\text{assets}}$ |
| EVA / residual income | profit $-$ rate $\times$ assets $= (ROI - \text{rate}) \times \text{assets}$ |
| Project decision | accept if project return $>$ cost of capital (EVA rule), not "if it raises my ROI" |
| Net book value | cost $-$ accumulated depreciation: ROI rises as assets age |
| Gross book value | original cost: ROI stable, but disposals of old assets raise ROI |

### Worked numbers to remember

- Plant: flexible budget 324,600; actual 335,940; spending variance 11,340 U; static budget 305,000.
- Delta: CM 4,000; direct 2,500; controllable 2,200; IBT 1,700; NI 1,275 (EUR thousand).
- North: ROI $15\% \times 1.2 = 18\%$; EVA 600; project ROI 15% lowers ROI to 17.5% but raises EVA by 60.

## How it's asked in the exam

The exam text has three parts: **features of responsibility centers**, **engineered and discretionary expense centers**, and **profit centers and measuring their profitability**. Expect definitions with examples and, very often, a short calculation (variances, the five profit measures, ROI versus EVA, transfer prices).

### Typical questions

1. *What is a responsibility center? Explain efficiency and effectiveness.* Unit headed by a manager; inputs and outputs; efficiency = output/input, effectiveness = output vs objectives; profit captures both.
2. *Name the types of responsibility centers.* Revenue, expense (engineered, discretionary), profit, investment: what is measured in money and what the manager controls.
3. *Compare engineered and discretionary expense centers.* Standard costs and flexible budgets versus judgment-based budgets; variance = efficiency measure only in engineered centers; meaning of overspent/underspent.
4. *Compute a flexible budget and variances* (price and quantity for material, rate and efficiency for labour).
5. *How is a discretionary budget prepared?* Incremental budgeting versus zero-based review, with pros and cons; control problems of administrative, R&D and marketing centers.
6. *When can profit responsibility be delegated? Advantages and difficulties of profit centers; other profit centers.*
7. *How is the profitability of a profit center measured?* The five measures, with an income statement, and which one suits management versus economic performance.
8. *Transfer pricing:* objectives, the market-price principle, cost-based, two-step, profit sharing; show that company profit does not depend on the transfer price.
9. *ROI versus EVA:* DuPont split, the classic project example, gross versus net book value.

### How to structure an answer

1. **Define** the center type or measure in one sentence, citing what is measured in money.
2. **Explain the manager's control**: why this measure fits what the manager can influence.
3. **Calculate step by step**: write the formula, plug in numbers, state units (EUR, %, F or U).
4. **Interpret**: is the variance or result good or bad, who is responsible, what does it not show?
5. **Mention limitations**: variances in discretionary centers are not efficiency measures; ROI can discourage good investments; transfer prices can cause suboptimal decisions.

> [!EXAM-TIP]
> For variance questions, always state the sign convention once ("actual minus standard; positive is unfavourable") and label each variance F or U. Then show the check that the price and quantity variances add up to the total for that input: it proves your numbers are right.

> [!EXAM-TIP]
> When asked about the five profit measures, draw the income statement as a ladder (revenue → CM → direct profit → controllable profit → IBT → net income) and say which is best for judging the **manager** (controllable profit) and which for the **unit** (income before taxes / net income).

> [!EXAM-TIP]
> For "ROI versus EVA", use the classic example: a division with ROI above the cost of capital rejects a project whose return lies between the cost of capital and its current ROI; EVA accepts it. Two lines of numbers make the point better than a paragraph.

## Summary

- A **responsibility center** is a unit headed by a manager responsible for its activities; it turns **inputs** into **outputs**. **Efficiency** = output per unit of input (or standard vs actual cost); **effectiveness** = how well output meets objectives. Profit reflects both.
- Four types (A&G): **revenue** center (outputs in money), **expense** center (inputs in money), **profit** center (revenues and expenses), **investment** center (profit and assets employed).
- **Engineered expense centers** have measurable outputs and a reliable input–output relationship: **standard costs**, **flexible budgets** (fixed + variable per unit $\times$ actual output) and **variances**: price $(AP - SP)AQ$ and quantity $(AQ - SQ)SP$; volume effects are separated from spending.
- **Discretionary expense centers** (administrative and support, R&D, marketing order-getting) have no reliable input–output relationship. The budget, set by judgment, is the main control; **overspent/underspent** compares inputs only and is **not** a measure of efficiency.
- Budgets are prepared **incrementally** (last year + adjustments) or by **zero-based review** (justify every activity with ranked decision packages, typically every 4–5 years).
- **Revenue centers** are judged on revenue versus budget (price and volume variances); they do not control the cost of goods sold, which can lead to price cutting or a poor product mix.
- **Profit centers** need access to relevant information and a way to measure trade-offs. Advantages: faster, better decisions, relieved HQ, profit consciousness, training ground, responsiveness. Difficulties: loss of control, friction over transfer prices, competition between units, higher costs, short-termism.
- **Other profit centers**: marketing (charged with standard cost), manufacturing (credited with selling price less marketing cost), service units (charging for services), stores and branches.
- **Five profit measures**: contribution margin, direct profit, controllable profit (best for the manager), income before taxes, net income (Delta: 4,000 / 2,500 / 2,200 / 1,700 / 1,275).
- **Transfer prices** should approximate **market prices**; alternatives are cost-plus (standard cost), negotiation, **two-step pricing** (variable cost per unit + periodic fixed charge), **profit sharing** and dual pricing. They shift profit between units but not total company profit, though they affect decisions.
- **Investment centers**: $ROI = \text{margin} \times \text{turnover}$; $EVA = \text{profit} - \text{rate} \times \text{assets}$. EVA gives goal-congruent investment decisions where ROI may not; **net book value** makes ROI rise as assets age and discourages replacement, **gross book value** encourages disposing of old assets.
