# Management control systems: boundaries, goal congruence, behaviour in organisations and controlling

## Overview and key terms

Every organisation has a **strategy**, but a strategy on paper achieves nothing. Somebody has to make sure that thousands of people, each with their own goals, actually do what the strategy requires. **Management control** is the process that does this. This topic covers:

1. **The nature of management control systems**: the basic concepts of control (detector, assessor, effector, communication network), how management control differs from a thermostat, and the textbook definition.
2. **The boundaries of management control**: where management control sits between **strategy formulation** above and **task control** below.
3. **Goal congruence**: why the system must lead people, acting in their own interest, to act in the organisation's interest, and the informal and formal factors that influence it.
4. **Behaviour in organisations**: types of organisation structure, the role of the controller, agency theory, motivation and incentives, and dysfunctional behaviour.
5. **The main tasks of controlling**: the German and Hungarian *Controlling* tradition (Horváth), with planning, budgeting, reporting, variance analysis and performance measurement.

The lesson follows the standard textbook whose chapter titles the exam wording repeats: **Anthony and Govindarajan, *Management Control Systems*** (chapter 1, "The Nature of Management Control Systems", and chapter 4, "Behavior in Organizations"; agency theory comes from the chapter on management compensation). For "controlling" it follows **Péter Horváth, *Controlling*** (the coordination view common in German and Hungarian teaching) and the controller statement of the International Group of Controlling. Money amounts are in EUR.

### Key terms

| Term | Meaning |
|---|---|
| Control system | A system with at least four elements (detector, assessor, effector, communication network) that keeps a process at a desired state |
| Detector (sensor) | Measures what is actually happening in the process being controlled |
| Assessor | Compares the measurement with a **standard** of what should be happening |
| Effector (feedback) | Alters behaviour when the assessor finds a significant difference |
| Communication network | Transmits information between the detector, the assessor and the effector |
| Management control | "The process by which managers influence other members of the organization to implement the organization's strategies" (Anthony and Govindarajan) |
| Strategy formulation | The process of deciding on **new strategies** (goals and the broad ways to reach them) |
| Task control | The process of ensuring that **specified tasks are carried out effectively and efficiently** |
| Goal congruence | The actions people take in their **perceived self-interest** are also in the **best interest of the organisation** |
| Informal organisation | The relationships and communication paths that exist outside the formal organisation chart |
| Culture | The common beliefs, shared values, norms of behaviour and assumptions of an organisation |
| Rules | Formal written instructions: guidelines, positive requirements, minimum constraints, prohibitions, limits on authority |
| Functional / business unit / matrix organisation | Structure by function (production, sales) / by self-contained units with profit responsibility / with dual (function and project) responsibility |
| Controller | The person who designs and operates the planning and control system and prepares financial information (a staff function) |
| Principal–agent relationship | A principal (owner, superior) hires an agent (manager, employee) to act on its behalf; their goals and information differ |
| Information asymmetry | The agent knows more about its own effort and the local situation than the principal |
| Budgetary slack | The deliberate understatement of revenue or overstatement of cost in a budget to make it easier to achieve |
| Controlling | (German/Hungarian sense) The management subsystem that **coordinates planning, control and information supply** (Horváth) |
| Variance | The difference between actual and budgeted (or standard) results; favourable or unfavourable |
| Balanced Scorecard | A performance measurement system with four perspectives: financial, customer, internal business process, learning and growth (Kaplan and Norton) |

> [!NOTE]
> **"Control" in English is not "Kontrolle" or "ellenőrzés".** In Anthony and Govindarajan, *management control* means steering the organisation toward its goals, not merely checking afterwards. The German and Hungarian word *Controlling* (*kontrolling*) is closer still to "steering": it is the function that coordinates planning, control and information supply. Checking whether rules were followed is only one small part of it, mainly the job of **internal audit**.

## Basic concepts of control

### Definition

Anthony and Govindarajan start from a general idea of control that applies to machines, living bodies and organisations alike. Every **control system** has at least four elements:

| Element | Role | Thermostat example |
|---|---|---|
| **Detector (sensor)** | Measures what is actually happening in the process being controlled | The thermometer that measures the room temperature |
| **Assessor** | Determines the significance of what is happening, usually by comparing the measurement with a **standard** (expectation of what should happen) | The device that compares the measured temperature with the preset temperature |
| **Effector** (often called **feedback**) | Alters behaviour if the assessor indicates the need to do so | The switch that turns the furnace or the air conditioner on or off |
| **Communication network** | Transmits information between the detector and the assessor, and between the assessor and the effector | The wires that carry the signals |

```mermaid
flowchart LR
    P["Entity being controlled"] --> D["Detector: measure actual state"]
    D -->|"information"| A["Assessor: compare with standard"]
    A -->|"information"| E["Effector: take corrective action"]
    E -->|"action"| P
```

### Intuition

Control is a **closed loop**: measure, compare, correct, measure again. The textbook gives three classic illustrations of increasing complexity:

1. **The thermostat**: fully **automatic** and mechanical. The standard (21 °C) is set from outside, and the response is predetermined.
2. **Body temperature regulation (homeostasis)**: sensors in the body detect temperature, the brain (hypothalamus) compares it with the normal 37 °C, and effectors respond: sweating cools the body, shivering warms it. Still largely automatic, but more complex.
3. **A car driver**: the driver's eyes and ears are the detectors, the driver judges whether speed and direction fit the **goal** (reach the destination safely and on time), and the hands and feet act as effectors on the steering wheel, accelerator and brake. Unlike the thermostat, the driver **chooses the goal** and **uses judgement**; the response is not predetermined. This is the closest analogy to management control.

> [!EXAMPLE] One loop, three systems
> **Thermostat**: standard 21 °C. The detector measures 19 °C, the assessor computes the deviation $19 - 21 = -2$ °C, the effector switches the heating on. At 21 °C the heating is switched off.
>
> **Body**: on a hot day skin and blood sensors report a rising temperature, the brain compares it with about 37 °C and the effector (sweat glands) starts sweating; evaporation cools the body.
>
> **Driver**: the speed limit is 50 km/h and the driver wants to arrive by 9:00. The speedometer (detector) shows 58 km/h. The driver (assessor) judges this too fast for the limit, but also knows she is 5 minutes late. She decides (judgement) to slow to 50 km/h and accept arriving late, because a fine would cost more than the delay. The effector is her foot on the brake.

> [!WATCH-OUT]
> Do not mix up the **assessor** and the **effector**. The assessor *compares* actual with standard; the effector *acts*. Also, the communication network is a separate element: in an organisation it is the reporting and information system, and if it is slow or distorted the best assessor cannot work. A list of the elements that omits the **standard** misses the point: without a standard there is nothing to assess against.

## Management control versus simple control

### Definition

Management control has the same four elements (in a company: the accounting and reporting system detects, managers compare results with plans and budgets, managers act, information flows through reports and meetings). But Anthony and Govindarajan stress that it is **much more complex** than a thermostat, for these reasons:

| Thermostat (simple control) | Management control |
|---|---|
| The standard is **predetermined** and fixed from outside | There is no predetermined standard: the standard comes from **planning** (strategies, budgets), so planning and control are linked |
| **Automatic** and mechanical | **Not automatic**: some detection can be mechanical, but assessing and acting require **managerial judgement** |
| A single device | Requires **coordination** among many individuals and units |
| The link between deviation and corrective action is **clear** (too cold → heat) | The link between an observed need and the behaviour needed is **often unclear**: a manager who sees costs too high has many possible actions, and what works depends on people |
| No self-control | Much management control is **self-control**: people act on their own judgement, not only on external signals |

### Intuition

A thermostat needs no motivation; people do. When a budget shows that costs are too high, the "effector" is not a switch but a **human being** who must be persuaded, motivated or instructed, who may agree or resist, and who may have a better idea than the boss. That is why Anthony and Govindarajan describe management control as a process that is **behavioural**: it deals with how people respond, not just with numbers.

> [!EXAMPLE] A cost overrun is not a thermostat reading
> A furniture factory's monthly report shows material costs of 230,000 EUR against a budget of 200,000 EUR. Compare the "thermostat" reaction with real management control.
> - **Thermostat logic**: deviation $= 230{,}000 - 200{,}000 = 30{,}000$ EUR too high → cut material use by 30,000 EUR. Automatic, but possibly wrong.
> - **Management control logic**: the plant manager investigates. Output was 8% higher than planned because a big order arrived (more output legitimately needs more material); the timber price rose 5% (outside the plant's control); scrap rose because a new machine operator was poorly trained (controllable). The manager praises the sales effort, reports the price change to purchasing, and arranges training. Three causes, three different actions, all based on **judgement and coordination** among sales, purchasing and production.

> [!WATCH-OUT]
> Do not describe management control as "comparing actual with plan". That is only the assessor step. Management control **includes planning** (setting the standard), coordinating, communicating, deciding and influencing people. The exam often asks *"How does management control differ from a thermostat?"*: the key words are **no predetermined standard, judgement, coordination, unclear cause and effect, self-control**.

## The definition of management control and its activities

### Definition

Anthony and Govindarajan define:

> **Management control is the process by which managers influence other members of the organization to implement the organization's strategies.**

Each part of the definition matters:

- **Process**: a recurring set of activities, not a one-off decision.
- **Managers**: management control is done by line managers at every level, not by accountants alone (the controller designs the system; managers use it).
- **Influence**: managers cannot simply order results; they **motivate, persuade, coordinate, reward**.
- **Other members**: the target is people, which is why behaviour matters.
- **Implement strategies**: management control takes strategies as given and gets them carried out. (It also gives feedback that may lead to new strategies.)

Management control involves a variety of **activities**:

1. **Planning** what the organisation should do.
2. **Coordinating** the activities of several parts of the organisation.
3. **Communicating** information.
4. **Evaluating** information.
5. **Deciding** what, if any, action should be taken.
6. **Influencing** people to change their behaviour.

Management control does **not** necessarily mean that actions should correspond to a previously agreed plan such as a budget. Plans are guides; if a manager finds a better way than the budget foresaw, a good management control system **welcomes** the deviation. The textbook also notes that management control is a tool for both **detecting and correcting unintentional performance errors** and **intentional irregularities** such as fraud, though its main purpose is to implement strategy.

### Intuition

Think of the organisation as a team with a game plan (the strategy). Management control is everything the coach does between the planning meeting and the final whistle: setting each player's targets, watching the play, talking at half-time, deciding substitutions and praising good passes. The coach does not play the game; he **influences** those who do.

> [!EXAMPLE] The six activities in a retail chain
> Strategy: "Become the leading organic grocer in Debrecen within three years."
> 1. **Planning**: each store gets a target of 18% organic share of sales and a sales budget of 2.4 million EUR.
> 2. **Coordinating**: purchasing contracts local organic farms so that stores have stock; marketing plans a campaign around the same products.
> 3. **Communicating**: weekly sales reports per store and per product group reach store managers and the regional manager.
> 4. **Evaluating**: Store A reaches 21% organic share, Store B only 12%.
> 5. **Deciding**: the regional manager decides to move Store A's best shelf layout to Store B and to check B's supply problems.
> 6. **Influencing**: the store managers' bonus includes the organic share; the Store B manager gets coaching from the Store A manager.

> [!WATCH-OUT]
> Quote the definition **exactly**: "the process by which **managers influence other members** of the organization to **implement the organization's strategies**". A common mistake is to say management control "formulates strategy" or "controls tasks". Both are outside its boundaries (next section). Another mistake is to think a deviation from budget is always bad: deviations that serve the strategy better are desirable.

## Boundaries of management control: strategy formulation and task control

### Definition

Anthony and Govindarajan place management control **between** two other planning and control activities:

| | Strategy formulation | Management control | Task control |
|---|---|---|---|
| **Purpose** | Deciding on **new strategies**: goals and broad ways to achieve them | Deciding **how to implement** strategies; influencing people | Ensuring **specified tasks** are carried out **effectively and efficiently** |
| **Who** | Senior management | Managers at all levels (line managers, with the controller's help) | Supervisors, operators, often **automated** |
| **Focus** | The organisation as a whole and its environment | Organisational units (responsibility centres, business units) | Individual **tasks and transactions** |
| **Time and regularity** | Unsystematic, irregular: whenever a threat or opportunity appears | **Rhythmic**: follows a prescribed timetable (annual budget, monthly reports) | Continuous, real-time, transaction by transaction |
| **Nature** | Creative, judgemental, unstructured, mostly **external** information | Behavioural, judgemental within a systematic framework; **financial and non-financial** measures | Scientific, rule-based; many tasks are **programmed**; often non-financial measures (units, minutes) |
| **Typical examples** | Enter a new market, acquire a competitor, launch a new product line, exit a business | Budgeting, performance evaluation of business units, transfer pricing, incentive systems | Production scheduling, inventory control (reorder points), order processing, accounts receivable collection, quality checks |

```mermaid
flowchart TB
    SF["Strategy formulation: goals and strategies"] -->|"strategies"| MC["Management control: implement strategies"]
    MC -->|"specified tasks, rules"| TC["Task control: efficient and effective tasks"]
    TC -->|"results"| MC
    MC -->|"feedback: new strategies may be needed"| SF
```

### Intuition

Strategy formulation decides **where** to go, management control makes sure the organisation **gets there**, task control makes sure each **individual job** is done right. Because task control deals with well-defined, repetitive tasks, it can be largely automated: an inventory system can place an order automatically when stock falls below the reorder point. Management control cannot be automated because it deals with people and judgement. Strategy formulation is the least systematic: new strategies are decided when an opportunity arises.

Two key differences that the book stresses:

- **Strategy formulation vs management control**: strategy formulation is the process of deciding on **new** strategies; management control is the process of deciding how to **implement** strategies. Strategy formulation is **unsystematic**; management control is a **systematic** process with a timetable.
- **Task control vs management control**: task control is **transaction-oriented** and focuses on individual tasks with known optimal procedures; management control focuses on **units** and on **people**. As more tasks become automated (for example, through ERP systems and AI), task control expands and becomes less dependent on human judgement.

> [!EXAMPLE] Classifying decisions in a dairy company
> 1. The board decides to start exporting cheese to Austria and Slovakia: **strategy formulation** (new strategy, irregular).
> 2. The export division prepares its annual budget: revenue 6 million EUR, contribution margin 1.5 million EUR; it is approved in November: **management control** (implementing the strategy, annual timetable).
> 3. Monthly comparison of the export division's profit with budget and the division manager's bonus calculation: **management control** (performance evaluation and incentives).
> 4. The ERP system reorders packaging film when stock falls below 2,000 rolls: **task control** (programmed, transaction-level).
> 5. The quality lab tests every batch of milk for bacteria according to a fixed procedure: **task control**.
> 6. After two years of losses in Slovakia, the board decides to withdraw from that market: **strategy formulation** (prompted by management control feedback).

> [!WATCH-OUT]
> Budgeting is **management control**, not strategy formulation, even though budgets contain numbers about the future. And inventory control is **task control**, even if a controller designed the reorder rule. The test is: is it a **new strategy** (formulation), the **implementation through people and units** (management control), or a **specified task with a known procedure** (task control)? The boundaries are not sharp; the exam rewards giving the defining criterion, not just a label.

## The systematic framework: the formal planning and control process

### Definition

Management control is carried out within a **systematic framework**: a formal process that follows a timetable each year. Anthony and Govindarajan describe it as a sequence of steps (they call it the **systematic planning and control process**, part of the formal control system):

1. **Strategic planning** (programming): deciding on the **programmes** the organisation will undertake and the approximate resources allocated to each over the next several years (typically 3–5 years). It takes the strategies as given.
2. **Budgeting**: translating the first year of the strategic plan into an **annual budget**, a detailed plan expressed mainly in monetary terms, for each **responsibility centre**.
3. **Executing (operating and measuring)**: during the year managers carry out operations, and the system **records** actual costs, revenues and other results by responsibility centre.
4. **Evaluating performance**: comparing actual results with the budget, analysing **variances**, evaluating the managers and the units, and taking action (corrective action, rewards, revised plans).

```mermaid
flowchart LR
    G["Goals and strategies"] --> SP["Strategic planning"]
    SP --> B["Budgeting"]
    B --> X["Executing and measuring"]
    X --> EV["Evaluating performance"]
    EV -->|"corrective action"| X
    EV -->|"revise plans"| SP
    EV -->|"rewards and incentives"| X
```

The process is usually organised around **responsibility centres**, units headed by a manager who is responsible for what the unit does:

| Responsibility centre | Manager is held responsible for | Example |
|---|---|---|
| **Revenue centre** | Revenue (output in money terms) | A regional sales office |
| **Expense (cost) centre** | Costs (engineered or discretionary) | A production department; the HR department |
| **Profit centre** | Revenue minus costs | A product division |
| **Investment centre** | Profit in relation to the capital employed (ROI, EVA) | A business unit with its own assets |

### Intuition

The formal process is the **rhythm** of management control: every autumn the budget, every month the report, every year-end the evaluation. Because it is regular and documented, everyone knows when targets are set and how they will be judged, which is itself a motivator. The informal side (culture, management style) works continuously around this formal skeleton.

> [!EXAMPLE] A year in the life of a business unit
> A pharmaceutical company's generics division:
> - **June (strategic planning)**: the five-year plan includes a programme to launch three new generic drugs, needing about 12 million EUR of development spending over three years.
> - **October–November (budgeting)**: next year's budget gives the division revenue of 40 million EUR, costs of 34 million EUR, profit of 6 million EUR, including 4 million EUR for the first drug's development.
> - **January–December (executing and measuring)**: the accounting system records actual revenue and costs monthly.
> - **Monthly and at year-end (evaluating)**: actual profit is 5.4 million EUR, a variance of $5.4 - 6.0 = -0.6$ million EUR (10% unfavourable). Analysis shows a competitor's price cut on one product. The division manager's bonus is partly reduced, the price issue is reported to headquarters, and the next strategic plan is revised.

> [!WATCH-OUT]
> **Strategic planning is not strategy formulation.** In Anthony and Govindarajan, strategy formulation *decides* the strategies; strategic planning *takes them as given* and works out the multi-year programmes to implement them. Strategic planning is therefore part of the management control process. Also keep the order: strategic plan (years, programmes) → budget (one year, responsibility centres) → execution → evaluation.

## Goal congruence

### Definition

Anthony and Govindarajan put **goal congruence** at the centre of chapter 4 ("Behavior in Organizations"):

> In a **goal congruent** process, the actions people are led to take in accordance with their **perceived self-interest** are also in the **best interest of the organisation**.

The starting point is a fact about human behaviour: people are motivated by **personal goals** (income, security, recognition, career, interesting work, a good life outside work), not automatically by the organisation's goals. Senior management wants the organisation to achieve its goals; individual members want to achieve theirs. The purpose of a management control system is to bring the two into line.

**Perfect** goal congruence is rarely achievable. But at a minimum, the system **should not encourage** individuals to act **against** the best interests of the organisation. If the system rewards actions that hurt the organisation, it is a badly designed system.

Two questions are asked of every control practice:

1. What action does it **motivate** people to take in their own self-interest?
2. Is that action **in the best interest of the organisation**?

### Intuition

Imagine a rowing boat where each rower is paid for his own speed of rowing. If the bonus depends on strokes per minute, some will row fast but badly, and the boat goes in circles. If the bonus depends on the boat's arrival time, everyone has an incentive to row **together**. Goal congruence means designing the "bonus" (and the measures, rules and culture) so that what is good for each rower is also good for the boat.

> [!EXAMPLE] A goal-incongruent ROI target
> A company's cost of capital is 12%. Division X is evaluated on **return on investment (ROI)**. Its current profit is 2,000,000 EUR on an investment of 10,000,000 EUR:
> $$\text{ROI} = \frac{2{,}000{,}000}{10{,}000{,}000} = 20\%$$
> The manager can invest 1,000,000 EUR in a new project earning 150,000 EUR a year, i.e. 15%.
> - **For the company**: 15% is above the 12% cost of capital, so the project **creates value**. Its residual income is $150{,}000 - 0.12 \times 1{,}000{,}000 = 30{,}000$ EUR.
> - **For the manager**: the division ROI after the project would be
> $$\frac{2{,}000{,}000 + 150{,}000}{10{,}000{,}000 + 1{,}000{,}000} = \frac{2{,}150{,}000}{11{,}000{,}000} \approx 19.55\%$$
> ROI falls from 20% to 19.55%, so a manager paid on ROI **rejects** a project the company wants. This is **goal incongruence**.
> - **Fix**: evaluate the division on **residual income** (or EVA): before $2{,}000{,}000 - 0.12 \times 10{,}000{,}000 = 800{,}000$ EUR, after $2{,}150{,}000 - 0.12 \times 11{,}000{,}000 = 830{,}000$ EUR. Residual income rises by 30,000 EUR, so the manager now accepts the project.

> [!WATCH-OUT]
> Goal congruence is about **actions taken in perceived self-interest**, not about whether people "share the company's goals" in their hearts. The word **perceived** matters: people act on what they *believe* is in their interest, so poor communication can create incongruence even when the system is well designed. Also remember that the opposite of goal congruence (rewarding the wrong behaviour) is a **design fault** of the control system, not just a "bad employee" problem.

## Informal factors that influence goal congruence

### Definition

Both **informal** and **formal** factors influence human behaviour and therefore the degree of goal congruence. Anthony and Govindarajan list the informal factors in two groups.

**External factors** are norms of desirable behaviour that exist in the **society** of which the organisation is a part. They include the **work ethic**, manifested in employees' **loyalty** to the organisation, their **diligence**, their **spirit** and their **pride** in doing a good job. These attitudes differ between regions, industries and countries, and the organisation largely has to take them as given (though it can choose where to locate and whom to hire).

**Internal factors** are inside the organisation:

| Internal factor | Meaning | How it influences control |
|---|---|---|
| **Culture** | The common beliefs, shared values, norms of behaviour and assumptions that are implicitly accepted and explicitly manifested throughout the organisation; it changes slowly | A strong culture of cost-consciousness or customer service guides behaviour where no rule exists; culture is shaped by founders and by the attitude of top management |
| **Management style** | The attitude of superiors, ultimately of the CEO, toward control; subordinates watch what the boss does, not just what he says | A CEO who reads every variance report and asks questions creates a different control climate from one who ignores reports; styles range from personal (face-to-face) to impersonal (reports) |
| **The informal organisation** | The relationships among people that do not appear on the organisation chart | The real flow of information and influence often bypasses the formal hierarchy; a plant manager may work more closely with the marketing manager than the chart suggests |
| **Perception and communication** | People must know what the goals are and what actions they should take; communication is distorted as it passes through layers | Messages from the top may be misunderstood or filtered; a vague goal ("improve quality") is perceived differently by each manager |

### Intuition

The formal system is the visible part of the iceberg. Below the waterline, culture, the boss's behaviour, friendships and rumours decide how people actually respond to a budget or a bonus scheme. The same formal system can work beautifully in one company and fail in another because of these informal factors. A designer of control systems must therefore understand the informal organisation, not just draw up reports.

> [!EXAMPLE] Same budget system, two outcomes
> A logistics group introduces identical monthly cost reports and a 5% cost-reduction target in two subsidiaries.
> - **Subsidiary A**: the managing director reviews the report every month with each department head, asks *why* and helps find solutions (**management style**). The workforce has a long tradition of pride in efficiency (**work ethic, culture**). Costs fall by 6%.
> - **Subsidiary B**: the managing director never mentions the reports; employees learn through the canteen grapevine (**informal organisation**) that "head office will forget about it in three months". Department heads understand the target as "cut 5% of staff", which no one wants (**perception and communication**). Costs fall by 1%.
>
> The formal system was the same; the informal factors made the difference.

> [!WATCH-OUT]
> In the exam keep the **two groups** apart: **external** = work ethic (society's norms: loyalty, diligence, spirit, pride); **internal** = **culture, management style, informal organisation, perception and communication**. Students often list "culture" as an external factor: in this classification organisational culture is **internal**, while the society's general work ethic is external.

## The formal control system

### Definition

The second set of influences is the **formal control system**. Anthony and Govindarajan divide it into two types: **rules** and the **systematic planning and control process** (strategic planning, budgeting, executing, evaluating; see the systematic framework section above).

**Rules** (the book uses "rules" as shorthand for all **formal instructions and controls**: standing instructions, practices, guidelines, standard operating procedures, codes of ethics). They are in force until changed. Rules range from guidelines to strict prohibitions:

| Kind of rule | Example |
|---|---|
| **Guidelines** | Suggested practices that managers may depart from with good reason (e.g. preferred suppliers) |
| **Positive requirements** | Things that must be done (e.g. filing safety reports, following a procedure for approving a purchase) |
| **Minimum constraints** | Performance must not fall below a level (e.g. minimum output per hour) |
| **Prohibitions** | Actions that are forbidden: unethical, illegal or harmful (e.g. bribery, using company assets privately) |
| **Limits on authority** | Spending limits: e.g. a department manager may approve purchases up to 10,000 EUR, above that the plant manager must approve |

Within rules the book singles out specific types:

- **Physical controls**: security guards, locked storerooms, vaults, computer passwords, television surveillance and other physical means of protecting assets.
- **Manuals**: written rules collected in manuals; deciding which rules to put in a manual, which to leave to managers' discretion, and keeping manuals up to date are matters of judgement. Bureaucratic organisations have more detailed manuals.
- **System safeguards**: built into the information processing system to make sure information is accurate and to prevent or minimise fraud: e.g. **cross-checking** totals, requiring **signatures** or authorisation, **separation of duties**, counting cash and inventory, **internal and external audit**, and **sampling** of transactions.
- **Task control systems**: the procedures that ensure that specified tasks are carried out effectively and efficiently (many of them **automated**, such as reorder rules and production scheduling).

### Intuition

Rules are the **fences** and the planning and control process is the **steering wheel**. Fences stop people from going where they must not go (fraud, unsafe acts, unauthorised spending), but they do not move the organisation forward. The steering (planning, budgets, evaluation) points everyone toward the strategy. Too many fences make the organisation rigid; too few invite abuse.

> [!EXAMPLE] Controls in a hospital pharmacy
> - **Physical control**: narcotics are kept in a locked cabinet; only two pharmacists have keys; a camera covers the cabinet.
> - **Manual**: the dispensing manual states the procedure for every type of prescription.
> - **System safeguard**: every narcotics withdrawal needs two signatures (**separation of duties**); the weekly physical count is compared with the system balance; internal audit samples 5% of prescriptions each quarter.
> - **Limit on authority**: a ward head may order supplies up to 5,000 EUR per month; larger orders need the medical director's approval.
> - **Task control system**: the pharmacy software automatically reorders a drug when stock falls below a 10-day supply.
> - **Systematic process**: the pharmacy has an annual budget of 1.8 million EUR, monthly reports and a year-end evaluation of the pharmacy manager.

> [!WATCH-OUT]
> The formal control system has **two** parts: **rules** and the **systematic planning and control process**. Physical controls, manuals, system safeguards and task control systems are all kinds of **rules**, not separate parts. Do not confuse "system safeguards" (checks built into the information system, such as cross-checks and separation of duties) with "physical controls" (locks, guards, passwords).

## Types of organisations and their implications for control

### Definition

An organisation's **structure** shapes its control system. Anthony and Govindarajan describe three basic types:

| Type | Structure | Advantages | Disadvantages for control |
|---|---|---|---|
| **Functional organisation** | Each manager is responsible for a specialised **function** (production, marketing, finance, R&D); only the CEO integrates them | **Efficiency** through specialisation; managers with deep expertise; economies of scale | No unambiguous way to measure the **effectiveness** of functional managers (a production manager controls costs but not revenue); disputes between functions must be resolved at the **top**; functional structure is a poor training ground for **general managers**; inadequate for a firm with diverse products and markets |
| **Business unit (divisional) organisation** | Each **business unit** manager is responsible for all (or most) functions of a product line or market, and for its **profit**; headquarters provides some services and coordination | Unit managers act like CEOs of small firms; profit **measures effectiveness**; **training ground** for general management; closer to markets, **quicker** decisions; easier to grow and diversify | **Duplication** of staff functions in each unit; loss of specialist economies; **disputes over transfer prices** and shared resources; units may pursue their own profit against the company's interest |
| **Matrix organisation** | Functional units have **dual responsibilities**: e.g. an engineer reports to the engineering function and to a project manager | Combines functional expertise with project or product focus | **Two bosses** for many people; control systems are more complicated; responsibility for results is harder to pin down |

### Intuition

In a **functional** structure, no one below the CEO is responsible for profit, so control relies on cost budgets and functional targets. In a **business unit** structure, profit centres or investment centres create clear responsibility, and the control system must manage transfer prices and the risk of units maximising their own profit. In a **matrix**, the control system has to serve two lines of reporting at once.

> [!EXAMPLE] Choosing measures by structure
> An electronics firm with revenue of 300 million EUR:
> - **Functional** (one product family): the production director is judged on the cost per unit against standard (actual 41.20 EUR vs standard 40.00 EUR: 3% unfavourable); the sales director on revenue and market share. Neither is responsible for profit; when sales promised a customer a rush delivery that forced overtime in production, the CEO had to settle the dispute.
> - **Business unit** (three divisions: consumer audio, car electronics, industrial sensors): each division manager is judged on division profit and ROI; when car electronics buys chips from industrial sensors, the **transfer price** affects both divisions' profits and is a frequent source of conflict.
> - **Matrix** (project-based engineering services): an engineer works 60% for the "battery management" project and 40% for the "sensor redesign" project and also reports to the head of software engineering; her evaluation combines the project managers' and the functional head's views.

> [!WATCH-OUT]
> Do not say the business unit form is simply "better". It **duplicates** functions and creates **transfer-pricing** disputes; the functional form is often more efficient for a single-product firm. The control point the exam expects: the **functional** form makes it hard to measure the effectiveness of functional managers; the **business unit** form allows profit responsibility; the **matrix** form complicates control because of dual reporting.

## The controller and the controller organisation

### Definition

The **controller** is the person responsible for designing and operating the management control system. (The title varies: chief financial officer, comptroller, finance director; in the business world "controller" usually refers to the head of the accounting and control function.) According to Anthony and Govindarajan, the controller usually performs these **functions**:

1. **Designing and operating information and control systems**.
2. **Preparing financial statements and financial reports** (including **tax returns**) to shareholders and other external parties.
3. **Preparing and analysing performance reports**, interpreting them for managers, and **analysing programme and budget proposals** from various segments of the company and **consolidating them into an overall annual budget**.
4. **Supervising internal audit and accounting control procedures** to ensure the validity of information, establishing adequate safeguards against theft and fraud, and performing **operational audits**.
5. **Developing personnel** in the controller organisation and participating in the **education of management personnel** in matters relating to the controller function.

**Relation to the line organisation.** The controller's function is a **staff** function. The controller designs the systems, collects and analyses information, and gives advice, but **line managers make the decisions** and are responsible for results. The controller makes some decisions in implementing **policies** decided by line management (e.g. approving expenditures within limits, judging the propriety of a transaction). The controller must balance two loyalties: helping line managers, and ensuring the integrity of information for senior management.

**Business unit controllers.** In a business unit organisation each unit has its own controller, whose position involves **dual reporting**: to the **business unit manager** and to the **corporate controller**. Two arrangements exist:

- The business unit controller reports **directly (solid line) to the business unit manager** and has a **dotted-line** relationship with the corporate controller. Risk: the unit controller may become too loyal to the unit and present biased information.
- The business unit controller reports **directly to the corporate controller** and has a dotted-line relationship with the unit manager. Risk: the unit manager may see the controller as a "spy" from headquarters and not trust them.

```mermaid
flowchart TB
    CEO["CEO"] --> CC["Corporate controller"]
    CEO --> BUM["Business unit manager"]
    BUM -->|"solid line"| BUC["Business unit controller"]
    CC -.->|"dotted line"| BUC
```

### Intuition

The controller is the **navigator** on the ship, not the captain. The navigator prepares the maps, measures the position, warns of rocks and suggests a course; the captain (line manager) decides and steers. A good business unit controller is trusted by the unit manager as a partner **and** by headquarters as a source of honest numbers. That dual role is uncomfortable but necessary.

> [!EXAMPLE] A controller's week
> The controller of a 150-million-EUR food company:
> - **Monday**: reviews the new cost-centre structure in the ERP system (**designing the information and control system**).
> - **Tuesday**: signs off the quarterly financial statements and the VAT and corporate tax returns (**external reporting, taxes**).
> - **Wednesday**: presents the monthly performance report: the snacks division's profit is 0.9 million EUR against a budget of 1.1 million EUR; she explains that 0.15 million EUR is due to higher potato prices and 0.05 million EUR to lower volume (**performance reports and analysis**).
> - **Thursday**: consolidates the divisions' budget proposals for next year and flags that the beverages division assumes 15% growth in a market growing by 3% (**budget analysis and consolidation**).
> - **Friday**: meets the internal audit team about a sample check of purchase invoices, then runs a workshop for new plant managers on reading cost reports (**internal audit; educating managers**).
>
> She **decides** none of the business actions: the division managers decide on prices, purchasing and growth.

> [!WATCH-OUT]
> The controller is **not** responsible for the profit of the business units and does **not** make the line decisions; that is the line managers' job. Exam answers that describe the controller as "the person who controls employees" miss the point. Also remember the **dual reporting** problem of the business unit controller (solid line to one boss, dotted line to the other) and the trade-off between **loyalty to the unit** and **integrity of information**.

## Behaviour in organisations: agency theory

### Definition

Agency theory explains why goal congruence is hard to achieve. An **agency relationship** exists whenever one party (the **principal**) hires another party (the **agent**) to perform some service and delegates **decision-making authority** to the agent. Examples: shareholders (principal) and the CEO (agent); the CEO (principal) and a business unit manager (agent); a manager and her subordinates.

The theory rests on two assumptions:

1. **Divergent goals**: all individuals act in their own self-interest. Agents receive satisfaction from financial compensation **and** from perquisites (generous travel, fancy offices, leisure, less effort, empire building). Agents may prefer less risk and shorter horizons than principals.
2. **Information asymmetry**: the agent has **more information** than the principal about its own effort, abilities and the local situation. The principal cannot observe the agent's effort directly and cannot easily tell whether poor results come from bad luck or bad effort.

Together these create the possibility that the agent acts against the principal's interest (**moral hazard**). The principal has two broad **control mechanisms**:

- **Monitoring**: observing and checking the agent's behaviour and results: audited financial statements, reports, budgets, internal audit, board oversight.
- **Incentive contracts**: aligning the agent's interest with the principal's by making the agent's pay depend on outcomes the principal values (bonuses based on profit, stock options, shares).

Both are costly. **Agency costs** comprise the costs of **incentive contracts**, the costs of **monitoring**, and the **residual loss** (the value lost because the agent's interests still diverge from the principal's despite incentives and monitoring).

### Intuition

The owner of a café chain cannot stand behind every store manager all day. She does not know whether a weak month was due to rain or to a lazy manager (information asymmetry), and the manager would rather leave early than fight for extra sales (divergent goals). She can install cameras and read daily reports (monitoring), or give the manager a share of the store's profit (incentive). In practice she combines both, and still loses some value (residual loss). Management control systems are largely the practical machinery of agency theory.

> [!EXAMPLE] Comparing incentive contracts
> A store manager can work with **high effort** or **low effort**. High effort raises the store's expected annual profit from 200,000 EUR to 260,000 EUR, but the manager values the extra effort as a personal "cost" of 10,000 EUR.
> - **Fixed salary** of 50,000 EUR: the manager's pay is the same either way, so in her self-interest she chooses **low effort** (net 50,000 EUR with low effort vs 50,000 − 10,000 = 40,000 EUR net of the personal cost with high effort). Owner's expected result: $200{,}000 - 50{,}000 = 150{,}000$ EUR.
> - **Salary 40,000 EUR + 20% of profit above 150,000 EUR**: low effort pays $40{,}000 + 0.2 \times 50{,}000 = 50{,}000$ EUR; high effort pays $40{,}000 + 0.2 \times 110{,}000 = 62{,}000$ EUR. The extra 12,000 EUR exceeds her 10,000 EUR personal cost, so she chooses **high effort**. Owner's expected result: $260{,}000 - 62{,}000 = 198{,}000$ EUR.
>
> The incentive contract creates goal congruence and the owner is 48,000 EUR better off, even after paying a higher wage. (Real contracts must also consider that the manager carries risk: in a bad year her bonus falls for reasons outside her control.)

> [!WATCH-OUT]
> Information asymmetry means the **agent** knows more than the principal, not the other way round. **Monitoring** and **incentives** are substitutes to some extent but both cost money: agency costs = incentive costs + monitoring costs + **residual loss**. Do not claim that incentive pay alone "solves" the agency problem: tying pay to results also shifts **risk** onto the agent and invites gaming of the measures (see dysfunctional behaviour).

## Motivation, incentives and tight versus loose control

### Definition

People are motivated by **needs** and by the **rewards** that satisfy them. Management control systems work through **incentives**, which may be:

- **Extrinsic rewards**: given by others: money (salary, bonus, profit share, stock options), promotion, praise, recognition.
- **Intrinsic rewards**: come from the job itself: feeling of accomplishment, learning, responsibility, interesting work.

Findings from research on motivation that Anthony and Govindarajan summarise for control system design:

- Individuals tend to be more strongly motivated by the potential of earning **rewards** than by the fear of **punishment**.
- A reward is more effective the **sooner** it follows the action (monthly feedback beats an annual surprise).
- Motivation is weakest when the person believes the goal is **unattainable** or, at the other extreme, **trivially easy**. It is strongest when the goal is **challenging but attainable** (the classic budget-target rule: achievable with reasonable, efficient effort).
- Motivation is strongest when goals are **accepted** by the person; **participation** in setting budgets increases acceptance.
- Personal goals change with time and with the level of the person's needs.

**Tight vs loose control** (a term also used by Merchant):

| | Tight control | Loose control |
|---|---|---|
| Targets | Detailed, specific, hard to renegotiate | Broad, flexible, can be revised |
| Measurement | Frequent, detailed reports; many line items | Fewer, summary reports |
| Pay | Strongly tied to hitting the numbers | Weaker link; more subjective evaluation |
| Suits | Stable environment, low-cost strategy, mature business, routine tasks | Uncertain environment, differentiation or innovation strategy, new businesses, creative work |
| Risk | Rigidity, short-termism, gaming | Lack of focus, waste |

### Intuition

Control is a matter of **fit**. A budget airline whose strategy is lowest cost should control costs tightly, line by line. A biotech research team trying to discover a new drug cannot be judged by monthly cost variances; strict budgets would kill experimentation. In both, the best incentive is a target the people consider **fair and reachable** and a reward they **value**.

> [!EXAMPLE] Setting a challenging but attainable target
> A sales region sold 1,000,000 EUR last year. The regional manager's honest estimate for next year is 1,050,000 EUR with ordinary effort.
> - Target **1,000,000 EUR**: too easy; the manager reaches it by June and then relaxes (or **shifts** orders into next year).
> - Target **1,400,000 EUR**: 40% growth in a flat market; the manager sees it as unattainable and gives up, or is tempted to manipulate.
> - Target **1,100,000 EUR** (about 5% above the honest estimate), set in a **participative** budget meeting, with a bonus of 2% of sales above 1,000,000 EUR and an extra 3,000 EUR for exceeding 1,100,000 EUR: **challenging but attainable**. If the region sells 1,120,000 EUR the bonus is $0.02 \times 120{,}000 + 3{,}000 = 5{,}400$ EUR.

> [!WATCH-OUT]
> "Tight control is better" is wrong as a general statement; the right answer is **it depends on strategy and environment**. Also, participation in budgeting raises acceptance but creates an opportunity for **budgetary slack**: the participating manager may understate targets. Do not forget **intrinsic** rewards: control systems that rely only on money can crowd out the pride in work that Anthony and Govindarajan count among the external (work ethic) factors.

## Dysfunctional behaviour and the folly of rewarding A while hoping for B

### Definition

**Dysfunctional behaviour** is behaviour that the control system induces but that is **not in the best interest of the organisation**: the visible symptom of goal incongruence. The most common forms:

| Form | What happens | Example |
|---|---|---|
| **Budgetary slack (padding)** | Managers understate revenue or overstate costs when they participate in setting the budget, so the target is easy to meet | A manager expecting costs of 900,000 EUR asks for 1,000,000 EUR |
| **Gaming the measures** | Managers improve the **measured** number without improving the **real** performance | Shipping goods early to customers at year-end to meet a revenue target (channel stuffing) |
| **Short-termism (myopia)** | Managers sacrifice long-run value to boost short-run results | Cutting R&D, training, maintenance or advertising to meet this year's profit target |
| **Data manipulation** | Misreporting or falsifying data | Postponing the recording of expenses; in the extreme, fraud |
| **Smoothing** | Shifting income between periods to show steady results | Creating hidden reserves in a good year and releasing them in a bad year |
| **"Use it or lose it" spending** | Spending the full budget at year-end so next year's budget is not cut | A department buys furniture it does not need in December |
| **Sub-optimisation** | A unit maximises its own measure at the expense of the whole | Division X refuses a value-creating project that would lower its ROI; divisions fight over transfer prices |

**Steven Kerr**'s classic article **"On the folly of rewarding A, while hoping for B"** (1975) sums up the problem: organisations often **hope** for one behaviour (B: teamwork, long-term thinking, quality, innovation) but **reward** another (A: individual effort, quarterly results, quantity, avoiding failure). People do what is **rewarded**, not what is hoped for. Kerr's examples include universities hoping for good teaching but rewarding research publications, and organisations hoping for teamwork but rewarding individual performance.

**Remedies**: measure what matters (several measures, financial and non-financial, e.g. the Balanced Scorecard), use **residual income / EVA** instead of ROI, longer evaluation horizons (multi-year bonuses, deferred pay, shares), subjective evaluation alongside formulas, a culture of honesty, and **audit** of reported numbers.

### Intuition

Every measure is a **simplification** of what the organisation really wants. The more money hangs on a single number, the harder people push that number, including in ways the designer never intended. Kerr's point is that the people are not irrational or dishonest: they respond rationally to the reward system. The fault lies with the designers.

> [!EXAMPLE] Measuring budgetary slack and short-termism
> **Slack**: a maintenance manager's honest estimate of next year's costs is 900,000 EUR; he submits 1,000,000 EUR. Slack $= 1{,}000{,}000 - 900{,}000 = 100{,}000$ EUR, which is $100{,}000 / 1{,}000{,}000 = 10\%$ of the submitted budget. If he then spends exactly 900,000 EUR, the report shows a **favourable** variance of 100,000 EUR, which earns praise for "saving" money that was never needed.
>
> **Short-termism**: a division manager receives 5% of the division's annual profit as a bonus. Profit is forecast at 3,000,000 EUR. By cutting machine maintenance by 400,000 EUR, she raises profit to 3,400,000 EUR and her bonus from 150,000 EUR to 170,000 EUR. Next year a breakdown costs the company 1,200,000 EUR in repairs and lost production. The company loses $1{,}200{,}000 - 400{,}000 = 800{,}000$ EUR net; the manager gains 20,000 EUR (and may have been promoted elsewhere by then).
>
> **Kerr in a call centre**: management **hopes** for satisfied customers (B) but **rewards** agents for the number of calls handled per hour (A). Agents cut calls short, problems are not solved, customers call back. Adding a "first-call resolution" measure and customer satisfaction scores to the bonus brings reward and hope closer.

> [!WATCH-OUT]
> A **favourable variance is not necessarily good performance**: it may come from slack in the budget. And an **unfavourable** variance is not necessarily bad: a manager who spends more on maintenance to protect the long run may be doing the right thing. Remember the title of Kerr's article exactly: rewarding **A** while hoping for **B** (A is what is rewarded, B what is hoped for).

## Controlling: the German and Hungarian concept

### Definition

In German-speaking countries and in Hungary, management control is taught largely under the name **Controlling** (Hungarian: *kontrolling*). The most widely used definition comes from **Péter Horváth**:

> Controlling is the **subsystem of management** that **coordinates planning and control** as well as **information supply**, and so supports the adaptation and coordination of the whole management system.

Key ideas of Horváth's coordination concept:

- The management system consists of subsystems: **planning**, **control**, **information supply**, organisation, human resources management. Controlling is the subsystem that **coordinates** the planning, control and information subsystems.
- **System-forming coordination**: designing the planning, control and information systems so that they fit together (e.g. setting up the budgeting process, the cost accounting system, the reporting system).
- **System-coupling coordination**: running these systems so that they work together in day-to-day operation (e.g. making sure plans are made on time, deviations are analysed, information reaches the right manager).
- The goal is to secure the **effectiveness and efficiency** of management and the organisation's ability to **anticipate, adapt and react** to change.

**Control vs controlling**: *control* (Kontrolle) is the **comparison** of planned and actual figures after the event; *controlling* is the broader **steering** function that includes planning, information supply and control, and looks forward.

**Controller vs manager**: managers are responsible for **results** and decisions; the controller is responsible for **transparency** of results, finances, processes and strategy. The International Group of Controlling (IGC) describes controllers as **business partners** of management who design and accompany the process of goal-setting, planning and steering, so that everyone acts in line with the goals. A popular image: the manager is the **pilot**, the controller the **navigator**.

**Operative vs strategic controlling**:

| | Operative controlling | Strategic controlling |
|---|---|---|
| Time horizon | Short term (one year, months) | Long term (several years) |
| Goal variables | **Profit, liquidity, efficiency**: costs, revenues, contribution margin | **Success potentials**: competitive advantages, market position, core competences |
| Orientation | Mainly **internal**: the company's processes and costs | **External and internal**: environment, competitors, customers |
| Typical tools | Budgets, cost accounting, variance (plan–actual) analysis, contribution margin analysis, short-term reports, break-even analysis | SWOT and portfolio analysis, monitoring strategic **premises**, early-warning systems, Balanced Scorecard, benchmarking, scenario analysis |
| Question | "Are we doing things **right**?" (efficiency) | "Are we doing the **right things**?" (effectiveness) |

### Intuition

The Anglo-American and the German-Hungarian views describe the same reality from different angles. Anthony and Govindarajan focus on the **process** (how managers influence people to implement strategy) and the **behaviour** of people. Horváth focuses on the **function** that makes the planning, control and information systems work together. The controller in both traditions designs and runs the system; the line managers use it to steer.

> [!EXAMPLE] Operative vs strategic controlling at a bus manufacturer
> **Operative controlling**: the monthly report shows the body-shop's cost per bus at 18,400 EUR against a standard of 17,800 EUR, an unfavourable variance of 600 EUR per bus (about 3.4%). The controller analyses it: 400 EUR from steel prices, 200 EUR from overtime. Production management plans to reduce overtime next month.
>
> **Strategic controlling**: the five-year strategy assumes that diesel city buses will remain 60% of the market until 2030 (a **strategic premise**). The controller's early-warning indicators show that city councils' tenders for electric buses rose from 10% to 35% of tenders in two years. The premise no longer holds, and the controller asks top management to review the strategy and the investment plan for battery technology.

> [!WATCH-OUT]
> Do not translate "controlling" as "checking" (ellenőrzés). Controlling is **forward-looking coordination** of planning, control and information supply. And do not confuse operative controlling (profit, efficiency, one year, internal) with strategic controlling (success potentials, effectiveness, long term, environment). The **controller** supports and coordinates; the **manager** decides and is responsible for the results.

## The main tasks of controlling: planning, budgeting, reporting and variance analysis

### Definition

The **main tasks of controlling** (combining Horváth's view with the controller functions of Anthony and Govindarajan) are:

1. **Planning support and coordination**: designing the planning system, organising the planning calendar, providing methods and data, checking the consistency of sub-plans (sales, production, purchasing, investment, financial plans).
2. **Budgeting**: translating plans into budgets for responsibility centres; consolidating them into the master budget (operating budget, capital budget, cash budget, budgeted balance sheet).
3. **Information supply and reporting**: designing and running cost accounting and management accounting, producing **management reports** (standard reports, deviation reports, on-demand analyses) that are **timely, relevant and understandable**.
4. **Control and variance analysis**: comparing actual with plan (plan–actual comparison), analysing the **causes** of variances, proposing corrective actions; also forecasting the year-end result (plan–forecast comparison).
5. **Performance measurement**: choosing measures for units and managers (financial and non-financial), linking them to incentives.
6. **Coordination and advice**: acting as an internal consultant and business partner; supporting decisions with analyses (investment appraisal, make-or-buy, pricing).

**Variance analysis**: a variance is actual minus budget. For revenue, actual above budget is **favourable (F)**; for costs, actual above budget is **unfavourable (U)**. A **flexible budget** adjusts the budget to the actual volume so that the variance can be split:

$$
\text{Total (static budget) variance} = \underbrace{(\text{Actual} - \text{Flexible budget})}_{\text{spending (flexible-budget) variance}} + \underbrace{(\text{Flexible budget} - \text{Static budget})}_{\text{volume (activity) variance}}
$$

$$
\text{Variance \%} = \frac{\text{Actual} - \text{Budget}}{\text{Budget}} \times 100
$$

### Intuition

Planning without control is wishful thinking; control without planning has no yardstick. Controlling closes the loop: it **sets** the yardstick (plans and budgets), **measures** against it (reporting), **explains** the differences (variance analysis) and **feeds** the explanations back into decisions. The flexible budget is the key trick of variance analysis: a manager should not be blamed for higher costs that simply follow from producing more.

> [!EXAMPLE] Splitting a cost variance with a flexible budget
> A bakery plans to produce 10,000 cakes at a variable cost of 12 EUR each: static budget $= 10{,}000 \times 12 = 120{,}000$ EUR. Actually it produced 11,000 cakes and variable costs were 137,500 EUR.
> 1. **Total (static budget) variance**: $137{,}500 - 120{,}000 = 17{,}500$ EUR **unfavourable**. Taken alone this looks bad.
> 2. **Flexible budget** for the actual volume: $11{,}000 \times 12 = 132{,}000$ EUR.
> 3. **Spending variance**: $137{,}500 - 132{,}000 = 5{,}500$ EUR **unfavourable**: the production manager spent 0.50 EUR per cake more than standard ($137{,}500 / 11{,}000 = 12.50$ EUR). This is the part to investigate.
> 4. **Volume variance**: $132{,}000 - 120{,}000 = 12{,}000$ EUR: higher costs simply because 1,000 more cakes were made (and presumably sold), which is not a cost-control failure.
>
> Check: $5{,}500 + 12{,}000 = 17{,}500$ EUR. Of the 17,500 EUR, only 5,500 EUR (4.2% of the flexible budget) reflects the manager's cost control.

> [!EXAMPLE] A revenue variance
> Budgeted revenue of a region is 500,000 EUR, actual revenue 470,000 EUR. Variance $= 470{,}000 - 500{,}000 = -30{,}000$ EUR, i.e. 30,000 EUR **unfavourable**, or $-30{,}000 / 500{,}000 = -6\%$. The controller then analyses whether the shortfall comes from lower volume, lower prices or a different product mix.

> [!WATCH-OUT]
> The **sign convention** differs for revenue and cost: higher actual revenue is favourable, higher actual cost is unfavourable. Always label variances F or U rather than relying on plus and minus. And do not evaluate a cost manager with a **static** budget when volume changed: compare with the **flexible** budget, otherwise you punish managers for good sales.

## Performance measurement and the Balanced Scorecard

### Definition

**Performance measurement** is the controlling task of choosing the measures by which units and managers are evaluated. Purely **financial measures** (profit, ROI, residual income, EVA) have known weaknesses: they are **lagging** (they report the past), they encourage **short-termism**, and they do not show the drivers of future success.

The **Balanced Scorecard (BSC)**, developed by **Robert Kaplan and David Norton** (1992) and discussed by Anthony and Govindarajan as a performance measurement system, **translates strategy into a set of measures** in **four perspectives**:

| Perspective | Question | Example measures |
|---|---|---|
| **Financial** | How do we look to shareholders? | Revenue growth, operating profit, ROI, EVA, cash flow |
| **Customer** | How do customers see us? | Customer satisfaction, retention, market share, on-time delivery |
| **Internal business process** | What must we excel at? | Cycle time, defect rate, cost per unit, new-product introduction time |
| **Learning and growth** | Can we continue to improve and create value? | Employee skills and satisfaction, staff turnover, training hours, information system availability |

The measures are linked by **cause-and-effect** relationships (a **strategy map**): skilled employees (learning and growth) → better processes (internal) → satisfied customers (customer) → higher profit (financial). The BSC balances **financial and non-financial**, **lagging (outcome) and leading (driver)**, **internal and external** measures.

```mermaid
flowchart BT
    L["Learning and growth: skills, systems"] --> I["Internal processes: quality, speed"]
    I --> C["Customer: satisfaction, retention"]
    C --> F["Financial: profit, ROI"]
```

### Intuition

A pilot does not fly with only a fuel gauge; she watches altitude, speed, heading and engine temperature at once. The Balanced Scorecard is the cockpit of the organisation. It also helps against Kerr's folly: if the organisation **hopes** for satisfied customers, it should put customer measures on the scorecard and **reward** them.

> [!EXAMPLE] A scorecard for a hotel chain
> Strategy: "Become the preferred business hotel in Central Europe."
> - **Financial**: revenue per available room (RevPAR) up from 62 EUR to 68 EUR (+9.7%).
> - **Customer**: repeat-guest share of business travellers from 30% to 40%; satisfaction score at least 8.5 of 10.
> - **Internal process**: check-in time under 3 minutes; room-defect reports below 2 per 100 nights.
> - **Learning and growth**: every receptionist completes a 16-hour service training; staff turnover below 20% a year.
>
> The **cause-and-effect chain**: trained staff → fast check-in and fewer defects → satisfied repeat guests → higher RevPAR. The general managers' bonus is based on all four perspectives (e.g. 40% financial, 30% customer, 15% process, 15% learning), so a manager cannot raise profit by cutting training without losing part of the bonus.

> [!WATCH-OUT]
> The four perspectives are **financial, customer, internal business process, learning and growth**; do not substitute "employees" or "suppliers" as a fourth perspective. A BSC is not just a list of KPIs: its measures must be **derived from the strategy** and linked by **cause and effect**. Too many measures (the rule of thumb is about 15–25 in total) dilute attention.

## Cheat sheet

### Nature and boundaries (Anthony and Govindarajan)

- **Control elements**: detector (sensor) → assessor (compares with standard) → effector (feedback, corrective action); connected by a **communication network**. Examples: thermostat, body temperature (homeostasis), car driver.
- **Management control vs thermostat**: no predetermined standard (linked to planning), not automatic (judgement), coordination among people, unclear link between deviation and action, much **self-control**.
- **Definition**: *the process by which managers influence other members of the organization to implement the organization's strategies.*
- **Activities**: planning, coordinating, communicating, evaluating, deciding, influencing.
- **Boundaries**: **strategy formulation** (decide new strategies; unsystematic) → **management control** (implement strategies; systematic, rhythmic, behavioural) → **task control** (specified tasks done effectively and efficiently; transaction-oriented, often automated).
- **Formal process**: strategic planning → budgeting → executing and measuring → evaluating performance (with feedback).
- **Responsibility centres**: revenue, expense, profit, investment.

### Behaviour in organisations

- **Goal congruence**: actions in **perceived self-interest** are also in the **organisation's best interest**. At least, the system must not encourage acting against the organisation.
- **Informal factors**: external = **work ethic** (loyalty, diligence, spirit, pride); internal = **culture, management style, informal organisation, perception and communication**.
- **Formal control system**: **rules** (guidelines, positive requirements, minimum constraints, prohibitions, limits on authority; physical controls, manuals, system safeguards, task control systems) + **systematic planning and control process**.
- **Organisation types**: functional (efficiency, hard to measure effectiveness, disputes go to top), business unit (profit responsibility, training ground, duplication, transfer prices), matrix (dual responsibility, complex control).
- **Controller**: designs and operates information and control systems; financial statements and tax returns; performance reports, budget analysis and consolidation; internal audit and safeguards; trains staff and managers. **Staff** function: line managers decide. Business unit controller: **dual reporting** (solid and dotted line).
- **Agency theory**: principal, agent, **divergent goals**, **information asymmetry**; **monitoring** and **incentive contracts**; agency costs = incentives + monitoring + residual loss.
- **Motivation**: rewards over punishment, prompt rewards, **challenging but attainable** targets, participation raises acceptance; **tight vs loose control** depends on strategy and environment.
- **Dysfunctional behaviour**: budgetary slack, gaming, short-termism, data manipulation, smoothing, "use it or lose it", sub-optimisation. **Kerr (1975)**: *rewarding A while hoping for B*.

### Controlling (Horváth)

- **Controlling** = management subsystem coordinating **planning, control and information supply** (system-forming and system-coupling coordination).
- **Tasks**: planning support, budgeting, reporting and information supply, plan–actual comparison and variance analysis, performance measurement, coordination and advice.
- **Operative** (profit, liquidity, efficiency; short term; internal; budgets, variances) vs **strategic** (success potentials, effectiveness; long term; external; premises, SWOT, BSC).
- **Balanced Scorecard**: financial, customer, internal business process, learning and growth; cause-and-effect chain.

### Formulas

$$
\text{ROI} = \frac{\text{Profit}}{\text{Investment}}, \qquad \text{Residual income} = \text{Profit} - r \times \text{Investment}
$$

$$
\text{Variance} = \text{Actual} - \text{Budget}, \qquad \text{Variance \%} = \frac{\text{Actual} - \text{Budget}}{\text{Budget}} \times 100
$$

$$
\text{Flexible budget} = \text{Actual volume} \times \text{Budgeted cost per unit}
$$

$$
\text{Spending variance} = \text{Actual} - \text{Flexible budget}, \qquad \text{Volume variance} = \text{Flexible budget} - \text{Static budget}
$$

$$
\text{Budgetary slack} = \text{Submitted budget} - \text{Honest estimate}
$$

## How it's asked in the exam

The exam topic reads: *"The nature of management control systems. Boundaries of management control. Goal congruence. Behaviour in organizations, and the main tasks of controlling."* Typical questions:

1. *"What is management control? Describe the basic concepts of control."* Four elements with the thermostat, body and driver examples; the textbook definition; the six activities.
2. *"How does management control differ from simple control systems?"* No predetermined standard, judgement, coordination, unclear cause and effect, self-control.
3. *"What are the boundaries of management control?"* Strategy formulation vs management control vs task control, with the comparison table and examples; the formal planning and control process.
4. *"What is goal congruence? What factors influence it?"* Definition; informal factors (external: work ethic; internal: culture, management style, informal organisation, perception and communication); the formal control system (rules and the systematic process); a goal-incongruence example (ROI vs residual income).
5. *"What types of organisation exist and what do they imply for control?"* Functional, business unit, matrix.
6. *"What are the functions of the controller?"* Five functions; staff relationship with line managers; the business unit controller's dual reporting.
7. *"Explain agency theory"* or *"What dysfunctional behaviour can control systems cause?"* Principal–agent, information asymmetry, monitoring and incentives; slack, gaming, short-termism; Kerr.
8. *"What is controlling and what are its main tasks?"* Horváth's definition; planning, budgeting, reporting, variance analysis, performance measurement; operative vs strategic controlling; the Balanced Scorecard.
9. Occasionally a **small calculation**: a variance (static vs flexible budget), ROI vs residual income, or budgetary slack.

### How to structure an answer

1. **Definition** in the textbook's words, naming the source (Anthony and Govindarajan; Horváth for controlling).
2. **List or classification** (four control elements; three activities; informal vs formal factors; three organisation types; five controller functions).
3. **Explanation with a concrete example** for each element (a thermostat, a business unit, a bonus scheme).
4. **Comparison or trade-off** (thermostat vs management control; functional vs business unit; tight vs loose; operative vs strategic).
5. **Behavioural point**: what the system makes people do, and whether it is goal congruent.

> [!EXAM-TIP]
> For any question on this topic, the **single most important sentence** is the definition: *"Management control is the process by which managers influence other members of the organization to implement the organization's strategies."* The second is goal congruence: *"actions people take in their perceived self-interest are also in the best interest of the organization."* Write both word for word and build the answer around them.

> [!EXAM-TIP]
> For the boundaries question, **draw the three-level table** (strategy formulation, management control, task control) with one example per level and the key distinguishing words: *new strategies / implement strategies / specified tasks*; *unsystematic / systematic, rhythmic / transaction-oriented, often automated*. Then mention that management control feedback can trigger new strategy formulation.

> [!EXAMPLE] A model answer outline: "Goal congruence and behaviour in organisations"
> - **Definition** of goal congruence; perfect congruence rare, but the system must not encourage harmful actions.
> - **Informal factors**: external (work ethic: loyalty, diligence, spirit, pride); internal (culture, management style, informal organisation, perception and communication).
> - **Formal control system**: rules (physical controls, manuals, system safeguards, task control systems) and the systematic planning and control process.
> - **Organisation types**: functional, business unit, matrix, and their control implications.
> - **Controller**: five functions, staff role, dual reporting of the business unit controller.
> - **Example**: ROI target makes a manager reject a 15% project when the cost of capital is 12% and division ROI is 20%; residual income fixes it.
> - **Link to controlling**: the controller designs measures and incentives that avoid "rewarding A while hoping for B".

## Summary

- **Control** in general needs a **detector**, an **assessor** comparing with a **standard**, an **effector** and a **communication network** (thermostat, body temperature, car driver). **Management control** is far more complex: its standards come from planning, it needs **judgement and coordination**, cause and effect are unclear, and much of it is **self-control**.
- Anthony and Govindarajan define management control as **the process by which managers influence other members of the organization to implement the organization's strategies**. It involves planning, coordinating, communicating, evaluating, deciding and influencing.
- Its **boundaries**: **strategy formulation** decides new strategies (unsystematic); **management control** implements them through people and units (systematic, rhythmic); **task control** ensures that specified tasks are carried out effectively and efficiently (transaction-oriented, often automated).
- The **formal process** runs from strategic planning to budgeting, executing and measuring, and evaluating performance, organised around **responsibility centres**.
- **Goal congruence**: actions in people's **perceived self-interest** should also be in the organisation's best interest. It is influenced by **informal factors** (external: work ethic; internal: culture, management style, informal organisation, perception and communication) and by the **formal control system** (rules, including physical controls, manuals, system safeguards and task control systems, and the systematic planning and control process).
- **Organisation structure** matters: **functional** (efficient, hard to measure effectiveness), **business unit** (profit responsibility, duplication, transfer prices), **matrix** (dual responsibility). The **controller** designs and runs the information and control systems, prepares financial statements and tax returns, analyses performance and budgets, supervises internal audit and trains people; it is a **staff** function, and the business unit controller has **dual reporting**.
- **Agency theory** explains incongruence through **divergent goals** and **information asymmetry**; principals use **monitoring** and **incentive contracts**, at a cost. Targets should be **challenging but attainable**; control should be **tight or loose** according to strategy and environment. Badly designed systems cause **dysfunctional behaviour**: budgetary slack, gaming, short-termism, sub-optimisation, the **folly of rewarding A while hoping for B** (Kerr).
- **Controlling** (Horváth) is the management subsystem that **coordinates planning, control and information supply**. Its main tasks are planning support, budgeting, reporting, **variance analysis** (static vs flexible budget), performance measurement (including the **Balanced Scorecard** with its four perspectives) and advice. **Operative** controlling targets profit and efficiency in the short term; **strategic** controlling safeguards long-term success potentials.
