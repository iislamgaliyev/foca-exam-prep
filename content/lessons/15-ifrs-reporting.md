# Accounting and reporting under IFRS

## Overview and key terms

Companies publish **financial statements** so that people outside the company (shareholders, banks, suppliers, analysts) can judge how the company is doing. If every country used its own rules, a German, a Hungarian and a Japanese company could not be compared. **International Financial Reporting Standards (IFRS)** are a single set of high-quality, globally accepted accounting standards that solve this problem. They are required in more than 140 jurisdictions, including the **consolidated statements of all EU listed companies**.

This topic covers the five parts of the exam text:

1. **The structure of the IFRS Foundation**: who writes the standards (the IASB, now also the ISSB), who supervises them (Trustees, Monitoring Board), how a standard is born (due process) and how IFRS becomes law in the EU.
2. **The Conceptual Framework**: the objective of financial reporting, the qualitative characteristics of useful information, the **elements** (assets, liabilities, equity, income, expenses), recognition, derecognition and measurement.
3. **The contents of financial statements (IAS 1)**: the complete set, the general features, and the **statement of financial position** and **statement of profit or loss and other comprehensive income**.
4. **The statement of changes in equity, the statement of cash flows (IAS 7) and the notes**.
5. **Recognition and measurement of key items**: property, plant and equipment (IAS 16), inventories (IAS 2), revenue (IFRS 15), impairment (IAS 36) and provisions (IAS 37).

The lesson follows the wording of the standards themselves (IFRS Foundation, *Conceptual Framework for Financial Reporting*, 2018; IAS 1 and the other standards as amended up to 2026) and standard textbooks such as Melville, *International Financial Reporting*, and Elliott and Elliott, *Financial Accounting and Reporting*.

> [!NOTE]
> **IFRS 18** *Presentation and Disclosure in Financial Statements* (issued April 2024) **replaces IAS 1** for annual periods beginning on or after **1 January 2027**. Because the exam is on 7 January 2027 and every set of statements published so far (including all 2026 year-ends) still uses IAS 1, **this lesson teaches IAS 1 as the exam basis** and points out what IFRS 18 changes in a short note in the profit or loss section.

### Key terms

| Term | Meaning |
|---|---|
| IFRS Foundation | Not-for-profit organisation that oversees the development of IFRS; parent of the IASB and the ISSB |
| IASB | International Accounting Standards Board: the independent body that develops and issues IFRS Accounting Standards |
| ISSB | International Sustainability Standards Board (2021): issues IFRS Sustainability Disclosure Standards (IFRS S1, S2) |
| IAS / IFRS / IFRIC / SIC | Standards of the old IASC (IAS 1–41) / standards of the IASB (IFRS 1–18) / interpretations of the IFRS Interpretations Committee / older interpretations of its predecessor (SIC) |
| Conceptual Framework | The concepts underlying IFRS (2018 version); **not** a standard and does not override any standard |
| Asset | A present economic resource controlled by the entity as a result of past events |
| Liability | A present obligation of the entity to transfer an economic resource as a result of past events |
| Equity | The residual interest in the assets of the entity after deducting all its liabilities |
| Income / expenses | Increases / decreases in assets or decreases / increases in liabilities that change equity, other than transactions with equity holders |
| Recognition | Including an item in the statement of financial position or the statement(s) of financial performance |
| Measurement | Quantifying in money the items recognised: historical cost or a current value |
| Fair value | The price that would be received to sell an asset or paid to transfer a liability in an orderly transaction between market participants at the measurement date (IFRS 13) |
| SFP | Statement of financial position (the balance sheet) |
| P&L, OCI | Profit or loss; other comprehensive income (gains and losses that bypass profit or loss) |
| Total comprehensive income | Profit or loss + OCI: the change in equity other than from transactions with owners |
| Carrying amount | The amount at which an asset or liability is recognised in the SFP (e.g. cost less accumulated depreciation and impairment) |
| NRV | Net realisable value: estimated selling price less costs of completion and costs to sell (IAS 2) |
| Recoverable amount | The higher of fair value less costs of disposal and value in use (IAS 36) |
| Provision | A liability of uncertain timing or amount (IAS 37) |

## The IFRS Foundation, the IASB and IFRS in the EU

### Definition

The **IFRS Foundation** is an independent, not-for-profit, privately organised body (incorporated in 2001, headquartered in London). Its mission is to develop **IFRS Standards** that bring transparency, accountability and efficiency to financial markets around the world. It has a three-tier structure:

1. **Public accountability**: the **Monitoring Board**, made up of capital market authorities (for example the European Commission, the US SEC, the Japanese Financial Services Agency and IOSCO, the international organisation of securities regulators). It links the Foundation to public authorities, approves the appointment of Trustees and oversees them.
2. **Governance and oversight**: the **Trustees** (22 individuals from around the world, with a balanced geographical spread and professional backgrounds). They appoint the members of the Boards and committees, secure funding, oversee the Boards' work and **due process** (through their Due Process Oversight Committee), and review the strategy. Trustees do **not** write standards.
3. **Independent standard-setting**:
   - the **International Accounting Standards Board (IASB)**: up to 14 members chosen for technical expertise; it develops and issues **IFRS Accounting Standards** and approves interpretations;
   - the **International Sustainability Standards Board (ISSB)**, announced in November 2021 at COP26: it issues **IFRS Sustainability Disclosure Standards** (IFRS S1 general requirements, IFRS S2 climate-related disclosures, both June 2023);
   - the **IFRS Interpretations Committee** (formerly IFRIC): answers application questions; it issues draft interpretations and, after IASB ratification, final **IFRIC Interpretations**, or publishes **agenda decisions** explaining how existing standards apply.

Advisory bodies support them, most importantly the **IFRS Advisory Council**, a forum through which users, preparers, auditors, regulators and academics advise the Trustees and the Boards on priorities and strategy. (Others: the Accounting Standards Advisory Forum of national standard-setters, the Capital Markets Advisory Committee, and so on.)

```mermaid
flowchart TD
    MB["Monitoring Board (capital market authorities)"] -->|"approves appointments, oversees"| T["IFRS Foundation Trustees"]
    T -->|"appoint, fund, oversee due process"| IASB["IASB: IFRS Accounting Standards"]
    T -->|"appoint, fund, oversee due process"| ISSB["ISSB: IFRS Sustainability Disclosure Standards"]
    IASB -->|"ratifies interpretations"| IC["IFRS Interpretations Committee"]
    AC["IFRS Advisory Council"] -.->|"advises"| T
    AC -.->|"advises"| IASB
    AC -.->|"advises"| ISSB
```

### History and the names of the pronouncements

- **1973**: the **International Accounting Standards Committee (IASC)** is founded by professional accountancy bodies. It issues **International Accounting Standards (IAS 1–41)**; its interpretations are called **SIC** (Standing Interpretations Committee).
- **2001**: the IASC is restructured into the IASC Foundation (renamed **IFRS Foundation** in 2010) with the **IASB** as its standard-setter. The IASB **adopted all existing IAS and SIC**, which remain in force until amended or replaced. New standards are called **IFRS** (IFRS 1 to IFRS 18); new interpretations are **IFRIC** interpretations.
- **"IFRS"** in the broad sense (also "IFRS Accounting Standards") means the whole body: **IFRS + IAS + IFRIC + SIC**. A company that "complies with IFRS" must comply with all of them.

### Due process

The IASB follows a public **due process** set out in the *Due Process Handbook*. Meetings are public and papers are published.

1. **Research programme**: analyse a problem, often publishing a **discussion paper** for comment.
2. **Agenda decision**: the Board adds a standard-setting project to its work plan after public consultation on its agenda.
3. **Exposure draft (ED)**: the proposed standard is published for public comment (normally **120 days**). Publishing it needs a supermajority of the Board.
4. **Redeliberation**: the Board analyses the comment letters, holds outreach and field tests, and may re-expose.
5. **Issue of the IFRS** with a **basis for conclusions** and any dissenting opinions; again a supermajority vote (9 of 14 members).
6. **Post-implementation review** (PIR), normally after the standard has been applied for about two years.

### IFRS in the European Union

The IASB is a private body, so its standards have **no legal force on their own**. Each jurisdiction decides whether to adopt them. In the EU:

- **Regulation (EC) No 1606/2002 (the IAS Regulation)** requires companies whose securities are **admitted to trading on a regulated market** of an EU member state to prepare their **consolidated** financial statements under **endorsed IFRS**, for financial years starting on or after **1 January 2005**.
- Member states may **permit or require** IFRS also for **separate (individual)** statements and for **non-listed** companies. (Hungary, for example, has allowed IFRS for separate statements since 2016 and requires it for companies listed on a regulated market.) Other companies follow national law based on the EU Accounting Directive (2013/34/EU).
- **Endorsement**: each new or amended standard is endorsed one by one. **EFRAG** (European Financial Reporting Advisory Group) gives technical advice, the **Accounting Regulatory Committee** of member states votes, the **European Commission** adopts the standard as a regulation, published in the *Official Journal*. Criteria: the standard is not contrary to the "true and fair view" principle, is conducive to the European public good, and meets the criteria of understandability, relevance, reliability and comparability.

> [!EXAMPLE] Who does what?
> A question arises in practice: how should a company account for a new kind of cloud-software arrangement?
> - Preparers ask the **IFRS Interpretations Committee**. If the standards already answer it, the Committee publishes an **agenda decision** explaining how IAS 38 applies. If guidance is missing, it may develop an **interpretation** that the **IASB** must ratify, or recommend a narrow-scope amendment to the IASB.
> - The **Trustees** check that due process was followed, and the **Monitoring Board** checks that the Trustees do their job.
> - In the EU, a new interpretation or amendment applies to listed groups only after **EU endorsement** (EFRAG advice, Commission regulation).
> - A Hungarian listed group (consolidated statements) must apply it; a small Hungarian non-listed company following the Hungarian Accounting Act need not.

> [!WATCH-OUT]
> - The **Trustees** govern and fund; they **do not set standards**. The **IASB** sets accounting standards; the **ISSB** sets sustainability disclosure standards. The **Monitoring Board** oversees the Trustees, not individual standards.
> - "IAS" are **not obsolete**: IAS 1, IAS 2, IAS 16, IAS 36, IAS 37 and many others are fully in force. The name only tells you which body issued the original.
> - The IAS Regulation makes IFRS mandatory for **consolidated** statements of **listed** companies. It does **not** by itself make IFRS mandatory for every EU company or for separate statements.
> - The EU uses **its own sustainability standards (ESRS**, developed by EFRAG) under the Corporate Sustainability Reporting Directive, not the ISSB standards directly.

## The Conceptual Framework: objective and qualitative characteristics

### Definition

The **Conceptual Framework for Financial Reporting** (revised March 2018) describes the objective of and the concepts for general purpose financial reporting. It helps the IASB develop consistent standards, helps preparers develop accounting policies when **no standard applies** (IAS 8), and helps everyone understand the standards. The Framework is **not a standard**: nothing in it overrides a specific standard.

**Objective** (Chapter 1): to provide financial information about the reporting entity that is **useful to existing and potential investors, lenders and other creditors** (the **primary users**) in making decisions relating to providing resources to the entity: buying, selling or holding equity and debt instruments, providing or settling loans, and exercising votes on management's actions (**stewardship**). Users need information about the entity's **economic resources and claims** and **changes** in them, and about how efficiently management has used the resources.

The Framework says financial statements are prepared on the **accrual basis**: effects of transactions are shown in the periods in which they occur, even if cash is received or paid in a different period.

**Underlying assumption** (Chapter 3): **going concern**. Statements are prepared on the assumption that the entity will continue in operation for the foreseeable future and has neither the intention nor the need to liquidate or cease trading. If it does, a different basis (e.g. liquidation values) is used and disclosed.

### Qualitative characteristics (Chapter 2)

```mermaid
flowchart TD
    U["Useful financial information"] --> F["Fundamental characteristics"]
    U --> E["Enhancing characteristics"]
    F --> R["Relevance: predictive value, confirmatory value, materiality"]
    F --> FR["Faithful representation: complete, neutral, free from error"]
    E --> C["Comparability"]
    E --> V["Verifiability"]
    E --> TI["Timeliness"]
    E --> UN["Understandability"]
    U --> CC["Pervasive constraint: cost"]
```

**Fundamental** qualitative characteristics (information must have both):

- **Relevance**: information is capable of **making a difference** in users' decisions because it has **predictive value** (it can be used to predict future outcomes), **confirmatory value** (it confirms or changes previous evaluations), or both.
  - **Materiality** is an **entity-specific aspect of relevance**: information is material if omitting, misstating or obscuring it could reasonably be expected to influence the decisions primary users make on the basis of the financial statements. The IASB sets **no uniform quantitative threshold**; it depends on the nature and size of the item.
- **Faithful representation**: the information represents the **substance** of the phenomenon, not merely its legal form. A perfectly faithful depiction is **complete** (all information needed), **neutral** (without bias in selection or presentation) and **free from error** (no errors or omissions in the description and the process; this does not mean perfectly accurate in all respects). Neutrality is supported by **prudence**: exercising **caution when making judgements under uncertainty**, so that assets and income are not overstated and liabilities and expenses are not understated, without deliberately creating hidden reserves.

**Enhancing** qualitative characteristics (they improve useful information but cannot make irrelevant or unfaithful information useful):

- **Comparability**: users can identify similarities and differences between items, across entities and over time. Consistency (same methods each period) helps achieve it.
- **Verifiability**: different knowledgeable, independent observers could reach consensus (not necessarily complete agreement) that a depiction is faithful. It can be direct (counting cash) or indirect (checking the inputs of a model).
- **Timeliness**: information is available to decision-makers in time to influence their decisions.
- **Understandability**: information is classified, characterised and presented clearly and concisely. Statements are prepared for users who have a **reasonable knowledge of business** and analyse the information diligently; complex matters must not be excluded just because they are hard to understand.

**Cost constraint**: reporting information imposes costs, which must be justified by the benefits of reporting it.

### Intuition

Relevance asks "**does this matter for the decision?**", faithful representation asks "**does it show what really happened?**". A beautifully precise number about something unimportant is useless; so is an important number that is biased. The enhancing characteristics then make good information even better: comparable with competitors, checkable, on time and clear.

> [!EXAMPLE] Matching situations to qualitative characteristics
> 1. A company publishes its annual report 11 months after year-end. The information is still faithful but has lost much of its usefulness: **timeliness** is missing.
> 2. A company leases its head office for 20 years but shows no liability because "legally we do not own the building". This violates **faithful representation** (substance over form); IFRS 16 requires a lease liability.
> 3. A retailer changes its inventory method every year to get the highest profit. Users cannot compare years: **comparability** (consistency) is damaged, and choosing methods to inflate profit is not **neutral**.
> 4. A 300 EUR stapler is expensed immediately instead of being capitalised and depreciated. This is acceptable because the amount is **immaterial**.
> 5. A note on a lawsuit gives the claim amount, the lawyer's assessment and the expected timing: it has **predictive value** (relevance).
> 6. Two auditors independently recount the inventory and agree with the reported quantity: **verifiability**.

> [!WATCH-OUT]
> - There are **two fundamental** (relevance, faithful representation) and **four enhancing** (comparability, verifiability, timeliness, understandability) characteristics. Materiality is **part of relevance**, not a separate characteristic. Going concern is the **underlying assumption**, not a qualitative characteristic.
> - In the 1989 Framework the second fundamental characteristic was called **reliability**; the 2010 revision replaced it with **faithful representation**. The 2018 Framework **reintroduced prudence** (as caution under uncertainty) and the explicit mention of **substance over form**.
> - Prudence does **not** allow deliberately understating assets or overstating liabilities ("secret reserves"); that would violate neutrality.

## The elements of financial statements

### Definition (Conceptual Framework 2018, Chapter 4)

| Element | 2018 definition |
|---|---|
| **Asset** | A **present economic resource controlled** by the entity **as a result of past events**. An *economic resource* is a **right that has the potential to produce economic benefits**. |
| **Liability** | A **present obligation** of the entity **to transfer an economic resource** as a result of past events. |
| **Equity** | The **residual interest** in the assets of the entity after deducting all its liabilities. |
| **Income** | **Increases in assets, or decreases in liabilities, that result in increases in equity**, other than those relating to contributions from holders of equity claims. |
| **Expenses** | **Decreases in assets, or increases in liabilities, that result in decreases in equity**, other than those relating to distributions to holders of equity claims. |

Assets, liabilities and equity relate to **financial position**; income and expenses relate to **financial performance**. Income includes both **revenue** (from ordinary activities) and **gains**; expenses include losses.

The key words in the asset definition:

- **Right**: e.g. ownership of a machine, the right to receive cash, the right to use a leased building, rights to intellectual property.
- **Potential to produce economic benefits**: the benefits need not be certain or even probable; the potential is enough (probability matters for recognition and measurement, not for the definition).
- **Control**: the present ability to **direct the use** of the resource and **obtain the economic benefits** from it. Legal ownership is not required (a leased asset is controlled).

The key words in the liability definition:

- **Obligation**: a duty or responsibility that the entity has **no practical ability to avoid**. It can be legal (a contract, a law) or **constructive** (created by the entity's own practices, policies or statements).
- **Transfer of an economic resource**: paying cash, delivering goods, providing services.
- **Present obligation as a result of past events**: the entity has already obtained benefits or taken an action that means it will or may have to transfer a resource.

The basic relationship between the elements is the **accounting equation**:

$$
\text{Assets} - \text{Liabilities} = \text{Equity}
$$

and over a period (when there are no tax or measurement complications):

$$
\text{Closing equity} = \text{Opening equity} + \text{Income} - \text{Expenses} + \text{Contributions from owners} - \text{Distributions to owners}
$$

### Intuition

An asset is "**something we have the right to use for our benefit**"; a liability is "**something we cannot avoid giving up**". Equity is whatever is left for the owners. Income and expenses are defined through assets and liabilities (the **balance sheet approach**): income is not "money received", it is a rise in net assets that does not come from the owners.

> [!EXAMPLE] Classifying items using the 2018 definitions
> | Item | Element? | Reasoning |
> |---|---|---|
> | Insurance premium paid in advance for next year (1,200 EUR) | **Asset** (prepayment) | Right to insurance cover in the future; controlled; past event = payment |
> | Cash received from a customer for goods to be delivered next month | **Liability** (contract liability) | Present obligation to transfer goods |
> | Owners contribute 50,000 EUR new share capital | **Equity** increase, **not income** | Contribution from holders of equity claims is excluded from income |
> | Dividend of 20,000 EUR paid to shareholders | **Equity** decrease, **not an expense** | Distribution to holders of equity claims |
> | The skills of a highly trained workforce | **Not an asset** | The entity does not control the employees' knowledge; staff can leave |
> | A company promises publicly to clean up damage it caused, although no law requires it | **Liability** (constructive obligation) | Its published policy creates a valid expectation it cannot practically avoid |
> | Salary due to employees for December, paid in January | **Liability** and **expense** of December | Present obligation; decrease in equity in December (accrual basis) |
> | Interest earned on a bank deposit but not yet received | **Asset** (receivable) and **income** | Right to cash; increase in equity |

> [!WATCH-OUT]
> - The **1989/2010 definitions** spoke of resources "from which **future economic benefits are expected** to flow". The 2018 definitions replaced this with "a **right** that has the **potential** to produce economic benefits" and moved probability out of the definition. Use the 2018 wording in the exam, and mention the old one only as history.
> - **Contributions and distributions** to owners change equity but are **never income or expenses**.
> - **Control, not ownership**: a machine held under a lease is an asset of the lessee (right-of-use asset); goods sold but not yet collected by the customer may no longer be the seller's asset.
> - Meeting the definition is **necessary but not sufficient**: an item must also satisfy the recognition criteria (next section).

## Recognition and derecognition

### Definition

**Recognition** is the process of capturing an item that meets the definition of an element for inclusion in the **statement of financial position** or the **statement(s) of financial performance**. It involves depicting the item in words and by a monetary amount, and including that amount in totals.

Under the **2018 Framework** an item is recognised if:

1. it **meets the definition** of an asset, liability, equity, income or expense, **and**
2. recognising it provides users with **useful information**, i.e. **relevant** information and a **faithful representation**, **and**
3. the benefits of the information justify the **cost**.

Recognition may *not* provide useful information when:

- there is **existence uncertainty** (it is uncertain whether an asset or liability exists at all, e.g. a disputed claim);
- there is a **low probability** of an inflow or outflow of economic benefits;
- there is **very high measurement uncertainty** (any estimate would be very unreliable).

Recognition is **linked**: recognising an asset or liability normally means recognising income, expense or a change in equity at the same time (double entry). For example, recognising a receivable from a sale recognises revenue.

The **older (1989) recognition criteria**, which many standards still use in their own wording, were: it is **probable** that any future economic benefit will flow to or from the entity, **and** the item has a cost or value that can be **measured reliably**. IAS 16 (PPE) and IAS 38 (intangibles) still use these two tests, and IAS 37 still uses "probable" (more likely than not) for provisions. **Specific standards take precedence over the Framework.**

**Derecognition** is the removal of all or part of a recognised asset or liability from the statement of financial position:

- an **asset** is derecognised when the entity **loses control** of all or part of it (e.g. sells it, scraps it, collects the receivable);
- a **liability** is derecognised when the entity **no longer has a present obligation** (it is paid, cancelled or expires).

Any difference between the carrying amount removed and the consideration received is a **gain or loss**.

```mermaid
flowchart TD
    A["Does the item meet the definition of an element?"] -->|"No"| X["Not recognised"]
    A -->|"Yes"| B["Would recognition give relevant information and a faithful representation, at reasonable cost?"]
    B -->|"No"| D["Not recognised; disclose in the notes if material"]
    B -->|"Yes"| C["Recognise and measure"]
    C --> E["Derecognise when control is lost or the obligation ends"]
```

### Intuition

The definition is the "entry ticket"; recognition asks whether putting a number on the face of the statements actually helps users. If the number would be pure guesswork, it is better to **explain the item in the notes** than to show a misleading amount.

> [!EXAMPLE] Recognise or not?
> 1. **Machine bought on 30 December** for 40,000 EUR on 60-day credit. Asset (control, past event) and liability (obligation to pay). Both **recognised** on 31 December, even though no cash has moved.
> 2. **Internally generated brand** of a famous chocolate maker. It may be very valuable, but its cost cannot be separated from the cost of developing the business as a whole. IAS 38 **prohibits** recognising internally generated brands; the brand appears in the SFP only if purchased.
> 3. **Lawsuit**: a customer sues for 500,000 EUR; lawyers say there is a 10% chance of losing. Under IAS 37 the outflow is not probable: **no provision**, but a **contingent liability** is disclosed in the notes.
> 4. **Purchase order** signed for raw materials to be delivered next year (an executory contract: neither party has performed). **Not recognised** (unless the contract is onerous).
> 5. **Derecognition**: a machine with a cost of 100,000 EUR and accumulated depreciation of 64,000 EUR (carrying amount 36,000 EUR) is sold for 40,000 EUR. The machine is derecognised and a **gain of 4,000 EUR** is recognised in profit or loss (40,000 − 36,000). Under IAS 16 such gains are **not revenue**.

> [!WATCH-OUT]
> - The 2018 Framework has **no "probable" and "reliable measurement" tests** of its own; it uses relevance and faithful representation. But **individual standards** (IAS 16, IAS 37, IAS 38) still use probability. In an exam answer, give the Framework criteria and mention that standards may set their own, which take precedence.
> - An item that is **not recognised** may still need to be **disclosed** (contingent liabilities, unrecognised commitments).
> - A gain on disposal of PPE is shown as **other income**, not as revenue.

## Measurement bases

### Definition (Conceptual Framework 2018, Chapter 6)

**Measurement** is quantifying, in monetary terms, the elements recognised. The Framework describes two groups of measurement bases.

**1. Historical cost** reflects the price of the transaction or event that created the item.

- For an asset: the cost incurred to acquire or create it (consideration paid plus transaction costs), later reduced by consumption (**depreciation**, **amortisation**) and **impairment**.
- For a liability: the consideration received to take it on, less transaction costs, updated for interest accrual and payments. **Amortised cost** of financial assets and liabilities (IFRS 9) is a form of historical cost.

**2. Current value** uses information updated to reflect conditions **at the measurement date**:

| Current value basis | Meaning | Entry or exit? | Entity-specific? |
|---|---|---|---|
| **Fair value** | Price that would be **received to sell an asset** or **paid to transfer a liability** in an orderly transaction between market participants at the measurement date | Exit | No (market participant view) |
| **Value in use** (assets) / **fulfilment value** (liabilities) | Present value of the cash flows the entity expects to derive from the use and ultimate disposal of an asset / expects to be obliged to transfer to fulfil a liability | Exit | **Yes** |
| **Current cost** | Cost of an **equivalent asset** at the measurement date (consideration that would be paid plus transaction costs) / consideration that would be received for an equivalent liability | **Entry** | No |

### Fair value and the IFRS 13 hierarchy

**IFRS 13 Fair Value Measurement** defines fair value (above) and ranks the **inputs** used to measure it in a three-level hierarchy:

- **Level 1**: **quoted prices (unadjusted) in active markets for identical** assets or liabilities (e.g. shares listed on the Budapest Stock Exchange).
- **Level 2**: inputs **other than Level 1 prices that are observable**, directly or indirectly (quoted prices for **similar** assets, prices in inactive markets, observable interest rates and yield curves).
- **Level 3**: **unobservable inputs**, reflecting the entity's own assumptions about what market participants would use (e.g. a discounted cash flow model for an unlisted company).

Entities must **maximise the use of observable inputs** and minimise unobservable ones. The fair value measurement as a whole is categorised at the level of the **lowest-level input that is significant** to it. Level 3 measurements need the most disclosure. Fair value is **not reduced by transaction costs** (they are accounted for separately), although it may be adjusted for transport costs.

### Where each basis is used

| Item | Typical measurement under IFRS |
|---|---|
| Property, plant and equipment | Historical cost (cost model) or fair value (revaluation model), IAS 16 |
| Inventories | Lower of cost and net realisable value, IAS 2 |
| Investment property | Cost model or fair value model (changes in P&L), IAS 40 |
| Listed shares held for trading | Fair value through profit or loss, IFRS 9 |
| Trade receivables, bank loans | Amortised cost, IFRS 9 |
| Impairment test | Recoverable amount = higher of fair value less costs of disposal and value in use, IAS 36 |
| Provisions | Best estimate of the expenditure required to settle (a fulfilment-type value), IAS 37 |

### Intuition

Historical cost is **simple, verifiable and objective**, but it may become **out of date** (land bought 40 years ago). Current values are **more relevant** for decisions, but they often need **estimates** (less verifiable). IFRS therefore uses a **mixed measurement model**: the basis is chosen item by item to give the most useful information.

> [!EXAMPLE] One machine, several measurements
> A company bought a machine 3 years ago for **50,000 EUR**. Depreciation so far is 20,000 EUR. At the reporting date:
> - **Historical cost (carrying amount)** = 50,000 − 20,000 = **30,000 EUR**.
> - A dealer would pay **28,000 EUR** for it in its current condition (**fair value**, Level 2: prices of similar used machines). Selling would cost 1,000 EUR, so **fair value less costs of disposal = 27,000 EUR**.
> - Buying an equivalent used machine would cost **34,000 EUR** including transport and installation (**current cost**).
> - The machine will produce net cash flows of 12,000 EUR a year for 3 more years; at a 10% discount rate the **value in use** is
>
> $$
> \frac{12\,000}{1.1} + \frac{12\,000}{1.1^2} + \frac{12\,000}{1.1^3} = 10\,909 + 9\,917 + 9\,016 = 29\,842 \text{ EUR}.
> $$
>
> Under the cost model the machine stays at **30,000 EUR** unless it is impaired. Its recoverable amount is the higher of 27,000 and 29,842 = 29,842 EUR < 30,000 EUR, so an impairment loss of **158 EUR** would be recognised (see the IAS 36 section; in practice an amount this small may be immaterial).

> [!WATCH-OUT]
> - **Fair value is an exit price** seen from **market participants**, not the entity's own view. Value in use is **entity-specific**. Do not mix them up.
> - **Current cost is an entry price** (what it would cost to buy now); fair value is what you would get when selling.
> - The fair value **hierarchy ranks inputs**, not assets: the same building can be Level 2 or Level 3 depending on the inputs used.
> - Historical cost is **not "outdated" by definition**: it is updated for depreciation and impairment.

## IAS 1: the complete set of financial statements and general features

### Definition

**IAS 1 Presentation of Financial Statements** sets the overall requirements for general purpose financial statements: what they contain, the general features, their structure and minimum content.

**Complete set of financial statements** (IAS 1.10):

1. a **statement of financial position** as at the end of the period;
2. a **statement of profit or loss and other comprehensive income** for the period (one statement, or two: a separate statement of profit or loss followed by a statement of comprehensive income);
3. a **statement of changes in equity** for the period;
4. a **statement of cash flows** for the period (IAS 7);
5. **notes**, comprising **material accounting policy information** and other explanatory information;
6. **comparative information** for the preceding period; and
7. a **statement of financial position as at the beginning of the preceding period** when the entity applies an accounting policy retrospectively, makes a retrospective restatement or reclassifies items, and this has a material effect (the "third balance sheet").

Entities may use other titles (e.g. "balance sheet" instead of "statement of financial position"). Reports outside the financial statements (management commentary, environmental reports) are **outside the scope of IFRS** requirements.

### General features (IAS 1.15–46)

| Feature | Requirement |
|---|---|
| **Fair presentation and compliance with IFRS** | Statements must present fairly the financial position, performance and cash flows: faithful representation of transactions according to the Framework's definitions and recognition criteria. Applying IFRS with additional disclosure where needed is presumed to achieve fair presentation. An entity that complies must make an **explicit and unreserved statement of compliance** in the notes. Inappropriate policies are **not rectified** by disclosure. In **extremely rare** circumstances, when compliance would be so misleading that it conflicts with the objective of financial statements, the entity departs from the requirement (with disclosure), if the regulatory framework allows it. |
| **Going concern** | Management assesses the ability to continue as a going concern, looking at **at least 12 months from the end of the reporting period**. Material uncertainties are disclosed; if the entity is not a going concern, the statements are not prepared on that basis and this is disclosed. |
| **Accrual basis** | All statements except the **cash flow** information use accrual accounting. |
| **Materiality and aggregation** | Each **material class** of similar items is presented separately; dissimilar items are presented separately unless immaterial. Material information must not be **obscured** by immaterial information. |
| **Offsetting** | Assets and liabilities, income and expenses are **not offset** unless an IFRS requires or permits it. (Allowed, e.g.: gains and losses on disposal of non-current assets shown net of carrying amount and selling costs; inventories net of write-downs; receivables net of loss allowances are *measurement*, not offsetting.) |
| **Frequency of reporting** | At least **annually**. If the period is longer or shorter than one year, disclose the reason and that amounts are not entirely comparable. |
| **Comparative information** | Comparative amounts for the **preceding period** for all amounts reported, and comparative narrative information where relevant. Minimum: two SFPs, two of each other statement and related notes. |
| **Consistency of presentation** | Presentation and classification are kept from one period to the next unless a change is clearly more appropriate or required by an IFRS. |

Each statement must be clearly **identified** with: the name of the entity, whether it is a single entity or a group, the **date** or period covered, the **presentation currency** and the **level of rounding** (e.g. "EUR thousand").

> [!EXAMPLE] Applying the general features
> 1. **Offsetting**: a company owes a supplier 30,000 EUR and the same supplier owes the company 8,000 EUR for returned goods. Unless there is a **legally enforceable right of set-off and the intention to settle net** (the IAS 32 conditions), it must show a receivable of 8,000 EUR and a payable of 30,000 EUR, **not** a net payable of 22,000 EUR.
> 2. **Materiality**: "Other operating expenses" of 4,000 EUR include 3,500 EUR of a fine for breaching environmental law. Although small in size, the fine may be **material by nature** (it says something about management's compliance), so separate disclosure may be needed.
> 3. **Going concern**: a company's main bank loan is due in 6 months and the bank has refused to extend it. Management must assess whether a **material uncertainty** about going concern exists and disclose it.
> 4. **Comparatives**: a company changes its inventory cost formula from FIFO to weighted average (a change of accounting policy, IAS 8). It **restates** the comparatives and, if material, presents a **third SFP** at the beginning of the comparative year.

> [!WATCH-OUT]
> - The statement of cash flows is the **only** statement **not** prepared on the accrual basis.
> - "Fair presentation" is **not** a licence to ignore standards: the override applies only in **extremely rare** circumstances.
> - Since 2023 the notes must disclose **material accounting policy information**; the older wording "significant accounting policies" was replaced. Generic, standardised policy text that repeats the standard is discouraged.
> - The going-concern assessment covers **at least** 12 months from the **end of the reporting period**, not from the date the statements are approved.

## The statement of financial position

### Definition

The **statement of financial position** (SFP, balance sheet) shows the entity's **assets, liabilities and equity at a point in time** (the end of the reporting period). IAS 1 does not prescribe a format or order, but it requires:

**Current / non-current classification** (IAS 1.60): assets and liabilities are split into current and non-current, **unless** a presentation based on **liquidity** gives information that is reliable and more relevant (typically for banks, which then list items in order of liquidity).

An **asset is current** when (IAS 1.66) **any** of these applies:

- it is expected to be realised, or is intended for sale or consumption, in the entity's **normal operating cycle**;
- it is held primarily for **trading**;
- it is expected to be realised **within 12 months** after the reporting period;
- it is **cash or a cash equivalent**, unless restricted from being exchanged or used to settle a liability for at least 12 months.

All other assets are **non-current**.

A **liability is current** when (IAS 1.69) **any** of these applies:

- it is expected to be settled in the **normal operating cycle**;
- it is held primarily for **trading**;
- it is **due to be settled within 12 months** after the reporting period;
- the entity **does not have the right**, at the end of the reporting period, to **defer settlement for at least 12 months** after the reporting period.

The **operating cycle** is the time between acquiring assets for processing and their realisation in cash; when it is not clearly identifiable it is assumed to be 12 months. Inventories and trade receivables are therefore current even if they will be realised in more than 12 months (e.g. whisky maturing for years).

**Deferred tax** assets and liabilities are **never** classified as current (IAS 1.56).

**Minimum line items** (IAS 1.54) include: property, plant and equipment; investment property; intangible assets; financial assets; investments accounted for using the equity method; biological assets; inventories; trade and other receivables; cash and cash equivalents; assets held for sale; trade and other payables; provisions; financial liabilities; current tax liabilities and assets; deferred tax liabilities and assets; non-controlling interests (in equity); issued capital and reserves attributable to owners of the parent.

### Intuition

The SFP is a **photograph**: what the company owns and controls, what it owes, and what belongs to the owners, on one day. The current / non-current split tells users about **liquidity**: can short-term obligations be paid from short-term resources? A common rule-of-thumb ratio is the current ratio, current assets divided by current liabilities.

> [!EXAMPLE] Preparing a statement of financial position
> Example Ltd (an imaginary manufacturing company) has the following balances at **31 December 2026** (EUR thousand): property, plant and equipment 1,350; intangible assets (purchased software and patents) 150; inventories 260; trade receivables 240; cash and cash equivalents 100; share capital 500; share premium 100; revaluation surplus 140; translation reserve 5; retained earnings 555; bank loan 450, of which 50 is repayable in 2027; deferred tax liability 50; provision for site restoration (due 2035) 30; warranty provision (expected to be used in 2027) 20; trade payables 210; current tax payable 40.
>
> **Example Ltd: Statement of financial position as at 31 December 2026 (EUR thousand)**
>
> | | 2026 |
> |---|---:|
> | **ASSETS** | |
> | Non-current assets | |
> | Property, plant and equipment | 1,350 |
> | Intangible assets | 150 |
> | | **1,500** |
> | Current assets | |
> | Inventories | 260 |
> | Trade receivables | 240 |
> | Cash and cash equivalents | 100 |
> | | **600** |
> | **Total assets** | **2,100** |
> | **EQUITY AND LIABILITIES** | |
> | Equity attributable to owners | |
> | Share capital | 500 |
> | Share premium | 100 |
> | Revaluation surplus | 140 |
> | Translation reserve | 5 |
> | Retained earnings | 555 |
> | **Total equity** | **1,300** |
> | Non-current liabilities | |
> | Long-term borrowings (450 − 50) | 400 |
> | Deferred tax liability | 50 |
> | Provision for site restoration | 30 |
> | | **480** |
> | Current liabilities | |
> | Trade payables | 210 |
> | Current portion of long-term borrowings | 50 |
> | Current tax payable | 40 |
> | Warranty provision | 20 |
> | | **320** |
> | **Total liabilities** | **800** |
> | **Total equity and liabilities** | **2,100** |
>
> Check: assets 2,100 = equity 1,300 + liabilities 800. The **current ratio** is 600 / 320 = 1.875. A real SFP would also show the 2025 comparative column.

> [!WATCH-OUT]
> - **Split the loan**: the part due within 12 months (50) is current, the rest non-current. Forgetting the current portion is the most common error.
> - **Deferred tax is never current**, whatever its expected reversal date.
> - Under the amendments effective from 2024, a liability is non-current only if the entity has a **right at the end of the reporting period** to defer settlement for at least 12 months; management's **intention** or expectation to refinance does not matter. A loan covenant breached at the reporting date can make the whole loan current.
> - IAS 1 allows **any order**: many European groups present non-current items first and equity before liabilities; UK practice often uses "net assets = equity". Both comply.

## The statement of profit or loss and other comprehensive income

### Definition

The statement shows the entity's **financial performance** over the period. It contains:

- **profit or loss**: the total of income less expenses, **excluding** the components of other comprehensive income;
- **other comprehensive income (OCI)**: items of income and expense (including reclassification adjustments) that are **not recognised in profit or loss** as required or permitted by other IFRSs;
- **total comprehensive income** = profit or loss + OCI: the change in equity during the period from transactions and events **other than transactions with owners** in their capacity as owners.

**One statement or two** (IAS 1.10A): either a **single statement** of profit or loss and other comprehensive income, or **two statements**: a separate statement of profit or loss, immediately followed by a statement of comprehensive income that starts with profit or loss.

**Minimum line items in profit or loss** (IAS 1.82) include: **revenue** (with interest revenue calculated using the effective interest method shown separately); gains and losses from derecognition of financial assets at amortised cost; impairment losses on financial assets (IFRS 9); **finance costs**; share of the profit or loss of associates and joint ventures (equity method); **tax expense**; a single amount for **discontinued operations**. Profit or loss and total comprehensive income must be **allocated** between owners of the parent and non-controlling interests.

**Extraordinary items are prohibited** (IAS 1.87): no income or expense may be presented as "extraordinary" in the statements or the notes.

### Analysis of expenses: by nature or by function

Expenses are analysed using a classification based on **either their nature or their function**, whichever is reliable and more relevant (IAS 1.99).

- **Nature of expense method**: expenses are aggregated by their nature (raw materials, employee benefits, depreciation, other) and **not reallocated** among functions. Simple to prepare; common in continental Europe. It needs a line "**changes in inventories of finished goods and work in progress**" to adjust purchases and production costs to the goods actually sold.
- **Function of expense (cost of sales) method**: expenses are classified by function (cost of sales, distribution costs, administrative expenses). Shows **gross profit**; more relevant for many users but needs **arbitrary allocations**. An entity using it must **also disclose** expenses by nature, including **depreciation, amortisation and employee benefits expense**, in the notes.

### Other comprehensive income

IAS 1.82A requires OCI items to be grouped into those that:

| **Will not** be reclassified to profit or loss | **May be** reclassified ("recycled") to profit or loss when conditions are met |
|---|---|
| Changes in **revaluation surplus** (IAS 16 PPE, IAS 38 intangibles) | **Exchange differences** on translating the financial statements of a **foreign operation** (IAS 21), recycled on disposal |
| **Remeasurements of defined benefit plans** (IAS 19: actuarial gains and losses) | Effective portion of gains and losses on **cash flow hedges** (IFRS 9) |
| Gains and losses on **equity instruments designated at FVOCI** (IFRS 9) | Gains and losses on **debt instruments measured at FVOCI** (IFRS 9), recycled on derecognition |
| Changes in fair value of financial liabilities at FVTPL due to **own credit risk** | |

A **reclassification adjustment** moves an amount recognised in OCI in an earlier period into profit or loss in the current period (e.g. on disposal of a foreign subsidiary). OCI items are shown either **net of tax** or **before tax** with one line for the tax on each group.

### Intuition

Profit or loss shows the **result of operating the business**. OCI collects mostly **unrealised remeasurements** of long-term items (revaluations, pension remeasurements, currency effects) that the IASB keeps out of profit so that profit is not distorted by volatile valuation changes. Total comprehensive income shows **everything** that changed the owners' wealth, except their own contributions and dividends.

> [!EXAMPLE] Preparing a statement of profit or loss and OCI (single statement, by function)
> Example Ltd, year ended 31 December 2026 (EUR thousand). Revenue 1,200; cost of sales 720; distribution costs 90; administrative expenses 110; other income (gain on sale of a machine) 20; finance costs 40; income tax 20% of profit before tax. During the year land was revalued upward by 50, with a related deferred tax of 10; exchange differences on translating a foreign subsidiary were a loss of 10 (no tax effect).
>
> **Example Ltd: Statement of profit or loss and other comprehensive income for the year ended 31 December 2026 (EUR thousand)**
>
> | | 2026 |
> |---|---:|
> | Revenue | 1,200 |
> | Cost of sales | (720) |
> | **Gross profit** | **480** |
> | Other income | 20 |
> | Distribution costs | (90) |
> | Administrative expenses | (110) |
> | **Operating profit** | **300** |
> | Finance costs | (40) |
> | **Profit before tax** | **260** |
> | Income tax expense (20% × 260) | (52) |
> | **Profit for the year** | **208** |
> | *Other comprehensive income* | |
> | Items that will not be reclassified to profit or loss: | |
> | Gain on revaluation of land, net of tax (50 − 10) | 40 |
> | Items that may be reclassified subsequently to profit or loss: | |
> | Exchange differences on translating foreign operations | (10) |
> | **Other comprehensive income for the year, net of tax** | **30** |
> | **Total comprehensive income for the year** | **238** |
>
> **The same profit or loss by nature of expense.** The notes analyse the 920 of operating expenses (720 + 90 + 110) as: raw materials and consumables used 450; employee benefits expense 280; depreciation and amortisation 120; other operating expenses 100; and an **increase** in inventories of finished goods and work in progress of 30, which **reduces** expenses (the cost of goods produced but not yet sold stays in the SFP).
>
> | | 2026 |
> |---|---:|
> | Revenue | 1,200 |
> | Other income | 20 |
> | Changes in inventories of finished goods and work in progress | 30 |
> | Raw materials and consumables used | (450) |
> | Employee benefits expense | (280) |
> | Depreciation and amortisation expense | (120) |
> | Other expenses | (100) |
> | **Operating profit** | **300** |
>
> Both formats give the same operating profit: 1,200 + 20 + 30 − 450 − 280 − 120 − 100 = 300.

> [!WATCH-OUT]
> - **IAS 1 does not define "operating profit"**; entities may present it if it is not misleading. (IFRS 18 makes it a required subtotal; see the note below.)
> - Do **not** put a revaluation **gain** on PPE in profit or loss: it goes to **OCI** (unless it reverses an earlier revaluation loss recognised in P&L).
> - Revaluation surplus is **never recycled** to profit or loss; it may be transferred **directly to retained earnings** within equity.
> - Under the function method, the **nature disclosure** (depreciation, employee benefits) in the notes is mandatory.
> - Dividends are **not** an expense and never appear in the statement of profit or loss; they belong in the statement of changes in equity.

> [!NOTE]
> **What IFRS 18 changes (from 1 January 2027).** IFRS 18 keeps the SFP, the statement of changes in equity and the statement of cash flows largely as they are, but restructures the statement of profit or loss into **operating, investing and financing categories** (plus income taxes and discontinued operations) with two **required subtotals**: **operating profit** and **profit before financing and income taxes**. It requires disclosure of **management-defined performance measures** (non-GAAP measures) in the notes, strengthens the rules on **aggregation and disaggregation**, and limits labels such as "other expenses". It also removes the option of classifying interest and dividends in the cash flow statement in most cases. Exam answers should be based on IAS 1, with IFRS 18 mentioned as the upcoming change.

## The statement of changes in equity, the statement of cash flows and the notes

### Statement of changes in equity (IAS 1.106)

The **statement of changes in equity (SOCE)** shows, **for each component of equity** (share capital, share premium, revaluation surplus, other reserves, retained earnings, non-controlling interests), a **reconciliation** between the opening and closing carrying amounts, separately disclosing changes from:

- **total comprehensive income** for the period (profit or loss and each item of OCI), showing separately the amounts attributable to owners of the parent and to non-controlling interests;
- the effects of **retrospective application** of accounting policies or **retrospective restatement** of errors (IAS 8), for each component;
- **transactions with owners** in their capacity as owners: **contributions** (share issues) and **distributions** (dividends), and changes in ownership interests in subsidiaries that do not result in loss of control.

The amount of **dividends** recognised as distributions and the related amount **per share** are presented in the SOCE or in the notes.

### Statement of cash flows (IAS 7, briefly)

The **statement of cash flows** shows the changes in **cash and cash equivalents**, classified into three activities:

- **Operating activities**: the principal revenue-producing activities (receipts from customers, payments to suppliers and employees, income taxes paid unless specifically identified with investing or financing).
- **Investing activities**: acquisition and disposal of long-term assets and other investments not included in cash equivalents (buying PPE, selling a subsidiary).
- **Financing activities**: activities that change the size and composition of contributed equity and borrowings (issuing shares, taking and repaying loans, paying dividends, lease principal payments).

Operating cash flows can be presented by the **direct method** (major classes of gross receipts and payments; encouraged by IAS 7) or the **indirect method** (profit adjusted for non-cash items and changes in working capital). **Cash equivalents** are short-term, highly liquid investments readily convertible to known amounts of cash and subject to an insignificant risk of changes in value, normally with a maturity of **three months or less** from acquisition. Under IAS 7, interest and dividends paid or received may be classified as operating, investing or financing, consistently from period to period.

### Notes (IAS 1.112–138)

The notes:

- present information about the **basis of preparation** and the **material accounting policy information**;
- disclose information required by IFRS that is not presented elsewhere (e.g. the PPE reconciliation, contingent liabilities, related parties);
- provide additional information that is relevant to understanding the statements.

They are presented in a **systematic** order, normally: (1) a **statement of compliance** with IFRS; (2) material accounting policy information; (3) supporting information for items in the statements, in the order of the statements and line items; (4) other disclosures: **contingent liabilities** and unrecognised contractual commitments, non-financial disclosures (financial risk management). Entities must also disclose the **judgements** management made in applying policies (IAS 1.122), the **key sources of estimation uncertainty** with a significant risk of material adjustment within the next year (IAS 1.125), **capital management** objectives, and **dividends proposed** but not yet recognised.

> [!EXAMPLE] Statement of changes in equity for Example Ltd
> Opening equity at 1 January 2026 (EUR thousand): share capital 400, share premium 50, revaluation surplus 100, translation reserve 15, retained earnings 427 (total 992). During 2026: total comprehensive income as in the previous section (profit 208, revaluation 40, exchange differences −10); 100,000 new shares of nominal value 1 EUR issued at 1.50 EUR (cash 150); dividends paid 80.
>
> | EUR thousand | Share capital | Share premium | Revaluation surplus | Translation reserve | Retained earnings | Total |
> |---|---:|---:|---:|---:|---:|---:|
> | 1 January 2026 | 400 | 50 | 100 | 15 | 427 | 992 |
> | Profit for the year | | | | | 208 | 208 |
> | Other comprehensive income | | | 40 | (10) | | 30 |
> | **Total comprehensive income** | | | **40** | **(10)** | **208** | **238** |
> | Issue of share capital | 100 | 50 | | | | 150 |
> | Dividends | | | | | (80) | (80) |
> | **31 December 2026** | **500** | **100** | **140** | **5** | **555** | **1,300** |
>
> The closing column agrees with the equity section of the SFP (1,300).
>
> **A matching cash flow statement (indirect method, EUR thousand).** Profit before tax 260; add depreciation and amortisation 120; deduct the gain on sale of a machine 20; add finance costs 40; increase in inventories (20); increase in trade receivables (30); increase in trade payables 15; **cash generated from operations 365**; interest paid (40); income taxes paid (45); **net cash from operating activities 280**. Investing: purchase of PPE (265); proceeds from the sale of a machine with a carrying amount of 15, sold for 35 (hence the gain of 20), 35; **net cash used in investing activities (230)**. Financing: proceeds from share issue 150, repayment of borrowings (50), dividends paid (80); **net cash from financing activities 20**. Net increase in cash 280 − 230 + 20 = **70**; cash at 1 January 30; **cash at 31 December 100**, agreeing with the SFP.

> [!WATCH-OUT]
> - **Dividends** appear in the **SOCE** (and as a financing or operating outflow in the cash flow statement), **never** in profit or loss.
> - A **share issue** above nominal value is split between **share capital** (nominal) and **share premium** (excess). Neither is income.
> - In the indirect method, an **increase** in receivables or inventories **reduces** operating cash flow; an increase in payables **increases** it. Non-cash expenses (depreciation, impairment) are **added back**, and non-cash gains (gain on disposal) are **deducted** because the cash proceeds are shown under investing.
> - **Dividends declared after the reporting period** are not a liability at the reporting date (IAS 10); they are only disclosed in the notes.

## Property, plant and equipment (IAS 16)

### Definition

**Property, plant and equipment (PPE)** are tangible items that are **held for use** in the production or supply of goods or services, for rental to others, or for administrative purposes, and are **expected to be used during more than one period**.

**Recognition** (IAS 16.7): the cost of an item of PPE is recognised as an asset if, and only if, it is **probable** that future economic benefits associated with the item will flow to the entity and the **cost can be measured reliably**.

**Initial measurement at cost**, which comprises:

- **purchase price**, including import duties and **non-refundable** purchase taxes, after deducting trade discounts and rebates;
- **directly attributable costs** of bringing the asset to the location and condition necessary for it to operate as intended: site preparation, delivery and handling, installation and assembly, professional fees, costs of testing, employee benefits arising directly from construction;
- the initial estimate of the costs of **dismantling and removing** the item and **restoring the site**, when the entity has an obligation for them (recognised together with an IAS 37 provision).

**Not** part of cost: costs of opening a new facility, **advertising and promotion**, **staff training**, **administration and general overheads**, relocation costs, initial operating losses, and **recoverable VAT**.

**Subsequent measurement**: an accounting policy choice applied to an **entire class** of PPE:

- **Cost model**: cost less accumulated depreciation and accumulated impairment losses.
- **Revaluation model**: **fair value at the date of revaluation** less subsequent accumulated depreciation and impairment losses, if fair value can be measured reliably. Revaluations must be made with **sufficient regularity** so that the carrying amount does not differ materially from fair value at the reporting date.

**Depreciation** is the systematic allocation of the **depreciable amount** of an asset over its **useful life**:

$$
\text{Depreciable amount} = \text{Cost (or revalued amount)} - \text{Residual value}
$$

| Method | Annual charge |
|---|---|
| **Straight-line** | $\dfrac{\text{Cost} - \text{Residual value}}{\text{Useful life}}$ |
| **Diminishing (reducing) balance** | $\text{Rate} \times \text{Carrying amount at the start of the year}$ |
| **Units of production** | $\dfrac{\text{Cost} - \text{Residual value}}{\text{Total expected units}} \times \text{Units produced in the year}$ |

Depreciation **begins when the asset is available for use** (not when it is first used). The method must reflect the pattern in which the asset's benefits are consumed; residual value, useful life and method are **reviewed at least at each financial year-end**, and changes are **changes in accounting estimates** (IAS 8, applied prospectively). **Land** normally has an unlimited life and is **not depreciated**. Each **significant component** with a different useful life (an aircraft's engines vs its body) is depreciated separately (**component approach**).

### Revaluation model in detail

- A **revaluation increase** is recognised in **OCI** and accumulated in equity as **revaluation surplus**, except that it is recognised in **profit or loss** to the extent it **reverses a revaluation decrease** of the same asset previously recognised in profit or loss.
- A **revaluation decrease** is recognised in **profit or loss**, except that it is recognised in **OCI** (reducing the revaluation surplus) to the extent of any **credit balance in the revaluation surplus for that asset**.
- The surplus may be **transferred directly to retained earnings** (not through profit or loss) when the asset is derecognised, or gradually as the asset is used: the yearly transfer is the difference between depreciation on the revalued amount and depreciation on the original cost.
- On revaluation, accumulated depreciation is either **eliminated** against the gross carrying amount (the common method) or restated proportionately.

> [!EXAMPLE] Cost of a machine and straight-line depreciation
> On 1 January 2026 a company buys a machine: list price 100,000 EUR, trade discount 5%, delivery 2,000 EUR, installation 3,000 EUR, staff training 1,500 EUR, recoverable VAT 25,650 EUR. Expected residual value 10,000 EUR, useful life 5 years.
>
> | Item | EUR | Included? |
> |---|---:|---|
> | Purchase price after discount (100,000 × 0.95) | 95,000 | Yes |
> | Delivery | 2,000 | Yes |
> | Installation | 3,000 | Yes |
> | Staff training | 1,500 | **No**: expense |
> | Recoverable VAT | 25,650 | **No**: receivable from the tax authority |
> | **Cost** | **100,000** | |
>
> Annual straight-line depreciation:
>
> $$
> \frac{100\,000 - 10\,000}{5} = 18\,000 \text{ EUR per year}
> $$
>
> Carrying amount at 31 December 2027 (after 2 years): 100,000 − 2 × 18,000 = **64,000 EUR**.
>
> **With diminishing balance at 40%** (ignoring residual value in the rate): year 1 depreciation 0.40 × 100,000 = 40,000 EUR (carrying amount 60,000); year 2 0.40 × 60,000 = 24,000 EUR (carrying amount 36,000).

> [!EXAMPLE] Revaluation model: increase, then decrease
> A building is bought on 1 January 2021 for 500,000 EUR, useful life 25 years, no residual value. Depreciation is 20,000 EUR per year.
>
> **31 December 2025** (after 5 years): carrying amount 500,000 − 5 × 20,000 = 400,000 EUR. Fair value is **480,000 EUR**.
> - Revaluation **increase** = 480,000 − 400,000 = **80,000 EUR**, recognised in **OCI** and credited to the **revaluation surplus**. Accumulated depreciation of 100,000 is eliminated; the building is now shown at 480,000.
> - New depreciation over the remaining 20 years: 480,000 / 20 = **24,000 EUR per year**. Depreciation on historical cost would have been 20,000, so each year **4,000 EUR** may be transferred from the revaluation surplus to retained earnings (directly in equity).
>
> **31 December 2028** (3 years later): carrying amount 480,000 − 3 × 24,000 = 408,000 EUR. Revaluation surplus after three transfers: 80,000 − 3 × 4,000 = 68,000 EUR. Fair value has fallen to **320,000 EUR**.
> - Revaluation **decrease** = 408,000 − 320,000 = **88,000 EUR**.
> - First **68,000 EUR** is charged to **OCI**, eliminating the surplus for this building; the remaining **20,000 EUR** is an expense in **profit or loss**.

> [!WATCH-OUT]
> - Training, advertising and general overheads are **never** part of the cost of PPE.
> - The revaluation model applies to a **whole class** (all land and buildings), not to selected assets ("cherry-picking" is forbidden).
> - A revaluation increase goes to **OCI**, a decrease goes to **P&L**, each with the exception about reversing the other. Revaluation surplus is **not** recycled to profit or loss on sale.
> - Depreciation **does not stop** when an asset is temporarily idle (unless it is fully depreciated or held for sale), and it starts when the asset is **available for use**.
> - A change in useful life is a change in **estimate**: recalculate depreciation **prospectively** from the remaining carrying amount, never restate prior years.

## Inventories (IAS 2)

### Definition

**Inventories** are assets **held for sale** in the ordinary course of business, **in the process of production** for such sale, or in the form of **materials or supplies** to be consumed in production or in rendering services.

**Measurement**: inventories are measured at the **lower of cost and net realisable value (NRV)**.

**Cost** comprises:

- **costs of purchase**: purchase price, import duties and non-recoverable taxes, transport and handling, less trade discounts and rebates;
- **costs of conversion**: direct labour and a **systematic allocation of fixed and variable production overheads**; fixed overheads are allocated on the basis of **normal capacity** (unallocated overheads from low production are expensed);
- **other costs** incurred to bring the inventories to their present location and condition.

**Excluded** from cost (expensed): **abnormal** amounts of wasted materials or labour, **storage costs** (unless necessary in the production process before a further stage), **administrative overheads** that do not contribute to bringing inventories to their present location and condition, and **selling costs**.

**Cost formulas** (IAS 2.23–27):

- **Specific identification** for items that are not ordinarily interchangeable and for goods produced for specific projects (custom-built machines, works of art).
- For other items: **first-in, first-out (FIFO)** or **weighted average cost**. The same formula is used for all inventories with a similar nature and use.
- **LIFO (last-in, first-out) is prohibited** under IFRS.

**Net realisable value** is

$$
\text{NRV} = \text{Estimated selling price} - \text{Estimated costs of completion} - \text{Estimated costs necessary to make the sale}
$$

NRV is an **entity-specific** value (unlike fair value less costs to sell). Write-downs to NRV are made **item by item** (or for groups of similar or related items), **not** for inventories as a whole. The write-down is an **expense** in the period it occurs. If NRV later increases, the write-down is **reversed**, limited to the amount of the original write-down (so the new carrying amount is still the lower of cost and revised NRV).

> [!EXAMPLE] FIFO and weighted average
> A shop has 100 units at 10 EUR on 1 January. It buys 200 units at 12 EUR in March and 100 units at 15 EUR in July, and sells 250 units during the year. Total units available 400; total cost 100 × 10 + 200 × 12 + 100 × 15 = 1,000 + 2,400 + 1,500 = **4,900 EUR**.
>
> **FIFO** (the oldest units are sold first):
> - Cost of goods sold: 100 × 10 + 150 × 12 = 1,000 + 1,800 = **2,800 EUR**
> - Closing inventory (150 units): 50 × 12 + 100 × 15 = 600 + 1,500 = **2,100 EUR**
>
> **Weighted average (periodic)**: average cost 4,900 / 400 = **12.25 EUR** per unit.
> - Cost of goods sold: 250 × 12.25 = **3,062.50 EUR**
> - Closing inventory: 150 × 12.25 = **1,837.50 EUR**
>
> In both cases COGS + closing inventory = 4,900 EUR. With **rising prices** FIFO gives the **higher closing inventory and higher profit**, because the cheaper old units go to COGS.

> [!EXAMPLE] Lower of cost and NRV, item by item
> | Item | Cost (EUR) | Selling price | Costs to complete | Selling costs | NRV | Carrying amount |
> |---|---:|---:|---:|---:|---:|---:|
> | A | 8,000 | 10,000 | 0 | 500 | 9,500 | 8,000 |
> | B | 6,000 | 6,500 | 800 | 300 | 5,400 | 5,400 |
> | C | 4,000 | 3,000 | 0 | 200 | 2,800 | 2,800 |
> | **Total** | **18,000** | | | | **17,700** | **16,200** |
>
> The write-down is (6,000 − 5,400) + (4,000 − 2,800) = 600 + 1,200 = **1,800 EUR**, recognised as an expense. Comparing the **totals** (18,000 vs 17,700) would give a write-down of only 300 EUR, because the gain on A would hide the losses on B and C. That is not allowed.

> [!WATCH-OUT]
> - **LIFO is not allowed** under IFRS (it is allowed under US GAAP). If an exam question offers LIFO as an IFRS option, it is wrong.
> - NRV deducts **both** costs of completion **and** selling costs; forgetting one is a classic error.
> - Compare cost and NRV **item by item**, never on the total.
> - A write-down **can be reversed** (up to original cost) under IAS 2, unlike, for example, an impairment of goodwill.
> - **Abnormal waste, storage, admin overheads and selling costs** are expenses, not inventory cost.

## Revenue from contracts with customers (IFRS 15)

### Definition

**Revenue** is income arising in the course of an entity's **ordinary activities**. **IFRS 15 Revenue from Contracts with Customers** (effective 2018, replacing IAS 11 and IAS 18) is based on one core principle: an entity recognises revenue to depict the **transfer of promised goods or services to customers** in an amount that reflects the **consideration to which the entity expects to be entitled** in exchange.

It applies the **five-step model**:

```mermaid
flowchart LR
    S1["1. Identify the contract"] --> S2["2. Identify the performance obligations"]
    S2 --> S3["3. Determine the transaction price"]
    S3 --> S4["4. Allocate the price to the obligations"]
    S4 --> S5["5. Recognise revenue when or as each obligation is satisfied"]
```

1. **Identify the contract**: an agreement that creates **enforceable rights and obligations**: approved by the parties, rights and payment terms identifiable, commercial substance, and collection of the consideration is **probable**.
2. **Identify the performance obligations**: each promise to transfer a **distinct** good or service (the customer can benefit from it on its own or with readily available resources, **and** it is separately identifiable in the contract).
3. **Determine the transaction price**: the amount the entity expects to be entitled to, **excluding amounts collected on behalf of third parties (e.g. VAT)**. It considers **variable consideration** (discounts, bonuses, returns; estimated using the **expected value** or the **most likely amount**, and included only to the extent that a significant reversal is highly unlikely), a **significant financing component**, non-cash consideration and consideration payable to the customer.
4. **Allocate the transaction price** to the performance obligations in proportion to their **relative stand-alone selling prices**.
5. **Recognise revenue** when (or as) the entity satisfies a performance obligation by **transferring control** of the good or service to the customer:
   - **over time** if any of these applies: the customer **simultaneously receives and consumes** the benefits (e.g. cleaning services); the entity's performance **creates or enhances an asset the customer controls** (building on the customer's land); or the performance creates an asset with **no alternative use** to the entity **and** the entity has an **enforceable right to payment** for performance completed to date;
   - otherwise **at a point in time**, when control passes. Indicators: a present right to payment, **legal title**, **physical possession**, the significant **risks and rewards of ownership**, and **customer acceptance**.

$$
\text{Allocated price}_i = \text{Transaction price} \times \frac{\text{Stand-alone selling price}_i}{\sum_j \text{Stand-alone selling price}_j}
$$

> [!EXAMPLE] A bundle of a laptop and a support service
> On 1 January 2026 an IT retailer sells a laptop together with one year of technical support for a package price of **900 EUR** (net of VAT). Sold separately, the laptop costs **800 EUR** and one year of support **400 EUR**.
> 1. **Contract**: a signed sales agreement; payment collected at signing.
> 2. **Performance obligations**: the laptop and the support are **distinct** (each is also sold separately), so there are **two** obligations.
> 3. **Transaction price**: 900 EUR.
> 4. **Allocation**: total stand-alone selling prices = 800 + 400 = 1,200 EUR, so the discount ratio is 900 / 1,200 = 0.75.
>    - Laptop: 800 × 0.75 = **600 EUR**
>    - Support: 400 × 0.75 = **300 EUR**
> 5. **Recognition**: the laptop revenue of 600 EUR is recognised at a **point in time** (delivery, 1 January). The support is satisfied **over time**: 300 / 12 = **25 EUR per month**.
>
> At 31 March 2026 the retailer has recognised 600 + 3 × 25 = **675 EUR** of revenue; the remaining **225 EUR** is a **contract liability** (deferred revenue) in the SFP.

> [!WATCH-OUT]
> - **VAT is not revenue**: it is collected on behalf of the tax authority.
> - Revenue is recognised when **control** transfers, not when cash is received or when the invoice is sent.
> - The discount in a bundle is allocated **proportionally to all** obligations (unless there is observable evidence it relates to only some of them). Do not allocate it all to one item.
> - An **agent** (e.g. a travel website selling hotel nights) recognises only its **commission** as revenue, not the gross amount paid by the customer.
> - Cash received before performance is a **contract liability**, not revenue.

## Impairment (IAS 36) and provisions (IAS 37)

These two standards both protect against **overstating net assets**: IAS 36 makes sure assets are not carried above what they can recover, and IAS 37 makes sure obligations of uncertain timing or amount are recognised, but only when they really exist.

### Impairment of assets: definition

An asset is **impaired** when its **carrying amount exceeds its recoverable amount**. IAS 36 ensures assets are not carried at more than the amount to be recovered through their use or sale.

$$
\text{Recoverable amount} = \max\left(\text{Fair value less costs of disposal},\ \text{Value in use}\right)
$$

$$
\text{Impairment loss} = \text{Carrying amount} - \text{Recoverable amount} \quad (\text{if positive})
$$

- **Fair value less costs of disposal**: IFRS 13 fair value minus incremental costs directly attributable to the disposal (excluding finance costs and income tax).
- **Value in use**: the **present value of the future cash flows** expected from the asset's continuing use and ultimate disposal, discounted at a **pre-tax** rate reflecting the time value of money and asset-specific risks. Cash flows are for the asset **in its current condition** (excluding future restructurings and improvements) and exclude financing and tax cash flows.

**When to test**: at the end of each reporting period the entity assesses whether there is any **indication** of impairment (external: market value fall, adverse changes in technology or law, higher interest rates, market capitalisation below net assets; internal: obsolescence or physical damage, plans to discontinue, worse performance than expected). If there is, it estimates the recoverable amount. **Annual tests regardless of indicators** are required for **goodwill**, **intangible assets with indefinite useful lives** and **intangible assets not yet available for use**.

If the recoverable amount of an individual asset cannot be estimated, it is tested as part of a **cash-generating unit (CGU)**: the smallest identifiable group of assets that generates cash inflows largely independent of other assets. An impairment loss of a CGU reduces goodwill first, then the other assets pro rata.

**Recognition**: an impairment loss is an expense in **profit or loss**, unless the asset is carried at a **revalued amount**, in which case it is treated as a revaluation decrease (first against the revaluation surplus in OCI). After an impairment, depreciation is based on the new carrying amount.

**Reversal**: if the estimates used have changed, an impairment loss (except for **goodwill**) is reversed, but the increased carrying amount may **not exceed the carrying amount that would have been determined (net of depreciation) had no impairment loss been recognised**.

> [!EXAMPLE] Impairment of a production line
> At 31 December 2026 a production line has a carrying amount of **120,000 EUR**. Because a competitor launched a better technology, the company tests it for impairment.
> - It could be sold for 95,000 EUR, with dismantling and selling costs of 5,000 EUR: **fair value less costs of disposal = 90,000 EUR**.
> - Expected net cash inflows: 40,000 EUR at the end of each of the next 3 years; pre-tax discount rate 10%.
>
> $$
> \text{VIU} = \frac{40\,000}{1.1} + \frac{40\,000}{1.1^2} + \frac{40\,000}{1.1^3} = 36\,364 + 33\,058 + 30\,053 = 99\,474 \text{ EUR}
> $$
>
> - **Recoverable amount** = max(90,000; 99,474) = **99,474 EUR**.
> - **Impairment loss** = 120,000 − 99,474 = **20,526 EUR**, expensed in profit or loss. The line is carried at 99,474 EUR and depreciated over its remaining 3 years (33,158 EUR per year with no residual value).

> [!WATCH-OUT]
> - Recoverable amount is the **higher** of the two values, not the lower: a rational owner would choose the better of selling and using.
> - If **either** value exceeds the carrying amount, there is **no impairment** and the other need not be calculated.
> - **Goodwill impairments are never reversed**; other reversals are capped at the depreciated historical carrying amount.
> - Value in use uses a **pre-tax** discount rate and cash flows of the asset **in its current condition**; it excludes the benefits of future improvements or restructurings not yet committed.

### Provisions, contingent liabilities and contingent assets: definition

A **provision** is a **liability of uncertain timing or amount**. A provision is **recognised** when **all three** conditions are met:

1. the entity has a **present obligation (legal or constructive)** as a result of a **past event** (the **obligating event**);
2. it is **probable** (more likely than not) that an **outflow** of resources embodying economic benefits will be required to settle the obligation; and
3. a **reliable estimate** can be made of the amount of the obligation.

A **constructive obligation** arises when, by an established pattern of past practice, published policies or a sufficiently specific current statement, the entity has indicated that it will accept certain responsibilities, and has thereby created a **valid expectation** that it will discharge them.

**Contingent liability**: a **possible** obligation whose existence will be confirmed only by uncertain future events not wholly within the entity's control, **or** a present obligation that is not recognised because an outflow is not probable or the amount cannot be measured reliably. It is **not recognised**; it is **disclosed** unless the possibility of an outflow is **remote**.

**Contingent asset**: a possible asset from past events whose existence will be confirmed only by uncertain future events. It is **not recognised**; it is disclosed when an inflow is **probable**. When the inflow is **virtually certain**, the asset is no longer contingent and is recognised.

| Likelihood of outflow | Present obligation | Possible obligation |
|---|---|---|
| Probable (> 50%) | **Recognise a provision** | Disclose contingent liability |
| Possible, not probable | Disclose contingent liability | Disclose contingent liability |
| Remote | Nothing | Nothing |

**Measurement**: the **best estimate** of the expenditure required to settle the obligation at the end of the reporting period:

- for a **large population** of items (warranties): the **expected value** (outcomes weighted by their probabilities);
- for a **single obligation**: the **most likely outcome**, adjusted if other outcomes are mostly higher or lower;
- **discounted** to present value when the effect of the time value of money is material (the unwinding of the discount is a finance cost).

Specific rules: **no provisions for future operating losses**; a provision is recognised for an **onerous contract** (unavoidable costs exceed the expected benefits); a **restructuring** provision requires a **detailed formal plan** and a **valid expectation** in those affected (plan announced or implementation started), and includes only direct costs (not retraining or relocating continuing staff, marketing or new systems). Provisions are reviewed at each reporting date and used only for the expenditures for which they were originally recognised.

```mermaid
flowchart TD
    A["Present obligation from a past event?"] -->|"No"| P["Possible obligation?"]
    A -->|"Yes"| B["Outflow probable?"]
    P -->|"Yes"| R["Remote?"]
    P -->|"No"| N["Nothing"]
    B -->|"Yes"| C["Reliable estimate?"]
    B -->|"No"| R
    C -->|"Yes"| PR["Recognise a provision"]
    C -->|"No, rare"| CL["Disclose contingent liability"]
    R -->|"Yes"| N
    R -->|"No"| CL
```

> [!EXAMPLE] Warranty provision using the expected value
> A company sells goods with a one-year warranty. If all products sold in 2026 had **minor defects**, repair costs would be **1,000,000 EUR**; if all had **major defects**, **4,000,000 EUR**. Past experience: **75%** of goods have no defects, **20%** minor defects, **5%** major defects.
>
> $$
> \text{Provision} = 0.75 \times 0 + 0.20 \times 1\,000\,000 + 0.05 \times 4\,000\,000 = 400\,000 \text{ EUR}
> $$
>
> The obligating event is the **sale with a warranty**; the outflow for the population as a whole is probable; the estimate is reliable. The company recognises a **warranty provision of 400,000 EUR** (an expense in 2026).

> [!EXAMPLE] Recognise, disclose or ignore?
> 1. A new law requires smoke filters in factories from July 2027. At 31 December 2026 the filters are not yet fitted. **No provision**: there is no obligating past event (the company could still close or sell the factory); the cost is a future investment.
> 2. A retailer has a well-known policy of refunding dissatisfied customers even without a legal duty. **Provision** for expected refunds: constructive obligation from established practice.
> 3. A lawsuit against the company: lawyers estimate a **60%** chance of losing and a most likely payment of 200,000 EUR. **Provision of 200,000 EUR** (single obligation: most likely outcome).
> 4. The company sues a supplier and lawyers think it will **probably** win 50,000 EUR. **Contingent asset: disclose only**, do not recognise.
> 5. The board decided in December 2026 to close a division, but nothing has been announced and no plan has been started. **No restructuring provision** yet (no valid expectation).

> [!WATCH-OUT]
> - **Provisions are liabilities**: they need a present obligation from a **past** event. Future operating losses and planned repairs or maintenance are **not** provisions.
> - "**Probable**" in IAS 37 means **more likely than not** (> 50%), not "very likely".
> - **Contingent liabilities and contingent assets are never recognised**; contingent assets are disclosed only when an inflow is probable.
> - Use **expected value** for many similar items and the **most likely outcome** for a single obligation.
> - The old practice of "general provisions" or "provisions for risks" without an obligation (to smooth profits) is not allowed under IFRS.

## Cheat sheet

### IFRS Foundation

**Monitoring Board** (public authorities) → oversees **Trustees** (22; governance, funding, due process oversight) → appoint **IASB** (IFRS Accounting Standards) and **ISSB** (IFRS S1, S2) → **IFRS Interpretations Committee** (IFRIC interpretations ratified by the IASB; agenda decisions). **IFRS Advisory Council** advises Trustees and Boards. **Due process**: research / discussion paper → exposure draft (normally 120 days) → redeliberation → standard (supermajority) → post-implementation review.

**Names**: IAS 1–41 and SIC (old IASC, still in force) + IFRS 1–18 and IFRIC (IASB). **EU**: Regulation 1606/2002, **consolidated** statements of **listed** companies from 2005, standard-by-standard **endorsement** (EFRAG advice, Commission regulation).

### Conceptual Framework (2018)

- **Objective**: useful information for **existing and potential investors, lenders and other creditors** about resources, claims and changes in them, and management's stewardship.
- **Fundamental**: **relevance** (predictive, confirmatory value; **materiality**) and **faithful representation** (complete, neutral, free from error; prudence supports neutrality).
- **Enhancing**: **comparability, verifiability, timeliness, understandability**. **Constraint**: cost. **Underlying assumption**: **going concern**.
- **Asset**: present economic resource controlled as a result of past events (economic resource = right with potential to produce economic benefits). **Liability**: present obligation to transfer an economic resource as a result of past events. **Equity** = assets − liabilities. **Income / expenses**: changes in assets and liabilities that change equity, other than contributions from / distributions to equity holders.
- **Recognition**: meets a definition + useful information (relevant, faithful) + cost. **Derecognition**: loss of control / obligation ends.
- **Measurement**: historical cost; current value = **fair value** (exit, market), **value in use / fulfilment value** (entity-specific), **current cost** (entry). **IFRS 13 levels**: 1 quoted identical, 2 other observable, 3 unobservable.

### IAS 1

- **Complete set**: SFP, P&L and OCI, SOCE, cash flows, notes, comparatives (+ third SFP after retrospective changes).
- **General features**: fair presentation and compliance, going concern (≥ 12 months), accrual basis, materiality and aggregation, no offsetting, at least annual, comparatives, consistency.
- **Current**: operating cycle, trading, within 12 months, cash; liability also current if no **right** to defer settlement for 12 months. **Deferred tax is never current.**
- **P&L**: one or two statements; expenses **by nature** or **by function** (then disclose depreciation and employee benefits by nature); no extraordinary items.
- **OCI not reclassified**: revaluation surplus, DB plan remeasurements, FVOCI equity investments, own credit risk. **OCI may be reclassified**: foreign operation translation, cash flow hedges, FVOCI debt instruments.
- **SOCE**: per component of equity: TCI, IAS 8 retrospective effects, contributions and distributions (dividends).
- **IAS 7**: operating, investing, financing; direct or indirect method; cash equivalents ≤ 3 months.
- **IFRS 18** replaces IAS 1 from 1 January 2027 (operating / investing / financing categories in P&L, required subtotals, MPM disclosures).

### Key items

| Standard | Rule |
|---|---|
| IAS 16 PPE | Cost incl. directly attributable costs and dismantling; **not** training, advertising, admin. Cost model or revaluation model (whole class). Increase → OCI (revaluation surplus); decrease → P&L (after using up the surplus). Land not depreciated. Review life and residual value yearly (prospective). |
| IAS 2 Inventories | **Lower of cost and NRV**, item by item; FIFO or weighted average, **no LIFO**; NRV = price − completion − selling costs; reversals allowed up to cost |
| IFRS 15 Revenue | 5 steps: contract → performance obligations → transaction price → allocate by relative SSP → recognise on transfer of **control** (over time or point in time) |
| IAS 36 Impairment | Loss = carrying amount − recoverable amount; RA = **higher** of FVLCD and VIU; annual test for goodwill and indefinite-life intangibles; no goodwill reversal |
| IAS 37 Provisions | Present obligation (legal or constructive) from past event + probable outflow + reliable estimate; best estimate (expected value / most likely outcome); contingent liabilities and assets disclosed only |

### Formulas

$$
\text{Assets} = \text{Liabilities} + \text{Equity}, \qquad \text{TCI} = \text{Profit or loss} + \text{OCI}
$$

$$
\text{Straight-line depreciation} = \frac{\text{Cost} - \text{Residual value}}{\text{Useful life}}, \qquad \text{Diminishing balance} = r \times \text{opening carrying amount}
$$

$$
\text{NRV} = \text{Selling price} - \text{Costs to complete} - \text{Costs to sell}, \qquad \text{Inventory} = \min(\text{Cost}, \text{NRV})
$$

$$
\text{Recoverable amount} = \max(\text{FVLCD}, \text{VIU}), \qquad \text{VIU} = \sum_{t=1}^{n} \frac{CF_t}{(1+r)^t}
$$

$$
\text{Allocated price}_i = \text{TP} \times \frac{\text{SSP}_i}{\sum \text{SSP}}, \qquad \text{Expected value} = \sum p_k \times \text{outcome}_k
$$

## How it's asked in the exam

The exam is a university final, so expect **definition, structure and explanation** questions, often with a **small numeric example** or a request to **draw up a statement**. Typical questions:

1. *"Describe the structure of the IFRS Foundation."* Draw the three tiers (Monitoring Board, Trustees, IASB/ISSB with the Interpretations Committee, Advisory Council), say what each does, describe due process and explain IAS vs IFRS vs IFRIC/SIC. Mention the EU IAS Regulation 1606/2002.
2. *"What are the qualitative characteristics of useful financial information?"* Two fundamental (with sub-components), four enhancing, cost constraint, going concern assumption; one example each.
3. *"Define the elements of financial statements."* Use the **2018 definitions** word for word, then the recognition criteria and the measurement bases.
4. *"What does a complete set of financial statements contain under IAS 1? What are the general features?"* List the five statements plus comparatives, then the eight general features.
5. *"Present the structure of the statement of financial position / the statement of profit or loss and OCI."* Current vs non-current criteria, minimum line items, by nature vs by function, one vs two statements, OCI reclassified vs not reclassified.
6. *"What does the statement of changes in equity show? What is in the notes?"*
7. *"How are PPE / inventories / revenue / impairment / provisions recognised and measured?"* Definition → recognition criteria → initial measurement → subsequent measurement → a small calculation.
8. *Small calculations*: depreciation, carrying amount, revaluation surplus, NRV write-down, FIFO vs weighted average, allocation of a bundle price, value in use and impairment loss, expected value of a warranty provision. Or: "Prepare the SFP from these balances."

### How to structure an answer

1. **Definition** in the standard's own words (name the standard: "IAS 16 defines PPE as…").
2. **Recognition**: when the item enters the statements.
3. **Measurement**: initial, then subsequent; mention the choices (cost vs revaluation; FIFO vs weighted average).
4. **Presentation**: where it appears (SFP line, P&L or OCI, notes).
5. **Worked example** with numbers, ending with the journal effect or the statement line.

> [!EXAM-TIP]
> When asked to **prepare a statement**, always give it a **heading with the entity name, the statement's title, the date or period and the currency unit** ("Example Ltd: Statement of financial position as at 31 December 2026, EUR thousand"). Then **check it balances** (assets = equity + liabilities) and that profit in the P&L agrees with the retained earnings movement in the SOCE. Examiners give marks for the format, not just the numbers.

> [!EXAM-TIP]
> For **numeric questions**, write the formula first, then substitute: "Impairment loss = carrying amount − recoverable amount, recoverable amount = max(FVLCD, VIU) = max(90,000; 99,474) = 99,474, loss = 120,000 − 99,474 = 20,526 EUR, expensed in P&L." Say **where** the amount goes (P&L, OCI or equity): that is often what is really being tested.

> [!EXAM-TIP]
> If you are asked about IAS 1, a sentence such as "*From 1 January 2027 IAS 1 is replaced by IFRS 18, which introduces operating, investing and financing categories and required subtotals in the statement of profit or loss*" shows that you are up to date. But answer the question on the IAS 1 basis.

> [!EXAMPLE] A model answer outline: "The statement of profit or loss and OCI"
> - **Purpose**: shows financial performance for the period; profit or loss + OCI = total comprehensive income (change in equity except owner transactions).
> - **Format**: single statement or two statements (IAS 1.10A).
> - **Minimum line items**: revenue, finance costs, share of associates' profit, tax expense, discontinued operations; allocation to owners and NCI; no extraordinary items.
> - **Expense analysis**: by nature (raw materials, employee benefits, depreciation) or by function (cost of sales, distribution, administration; with nature disclosures).
> - **OCI**: two groups, not reclassified (revaluation surplus, pension remeasurements, FVOCI equity) and may be reclassified (translation differences, cash flow hedges, FVOCI debt); net of tax or with tax shown.
> - **Short example**: the Example Ltd statement (revenue 1,200 → profit 208 → TCI 238).
> - **Outlook**: IFRS 18 from 2027.

## Summary

- **IFRS** are global accounting standards issued by the **IASB**, an independent board of the not-for-profit **IFRS Foundation**. The Foundation's **Trustees** (overseen by the **Monitoring Board** of public authorities) appoint and fund the IASB and the **ISSB**; the **IFRS Interpretations Committee** answers application questions; the **IFRS Advisory Council** advises. Standards are issued through public **due process** (discussion paper, exposure draft, redeliberation, standard, post-implementation review).
- The body of IFRS consists of **IAS** and **SIC** (old IASC) and **IFRS** and **IFRIC** (IASB). In the EU, **Regulation 1606/2002** requires endorsed IFRS for the **consolidated statements of listed companies** since 2005.
- The **2018 Conceptual Framework** sets the objective (useful information for investors, lenders and other creditors), the **fundamental** (relevance with materiality, faithful representation) and **enhancing** (comparability, verifiability, timeliness, understandability) qualitative characteristics, the **going concern** assumption, the **elements** (asset = present economic resource controlled as a result of past events; liability = present obligation to transfer an economic resource as a result of past events; equity = residual interest; income and expenses as changes in equity other than owner transactions), **recognition**, **derecognition** and **measurement** (historical cost; fair value, value in use / fulfilment value, current cost; IFRS 13 three-level hierarchy).
- **IAS 1** requires a complete set of statements (**SFP, P&L and OCI, SOCE, cash flows, notes**, with comparatives) and general features (fair presentation, going concern, accrual basis, materiality and aggregation, no offsetting, annual reporting, comparatives, consistency). The SFP separates **current and non-current** items; the P&L analyses expenses **by nature or by function**; OCI is split into items that **will not** and items that **may** be reclassified to profit or loss. **IFRS 18** replaces IAS 1 from 1 January 2027.
- The **SOCE** reconciles each component of equity (TCI, retrospective changes, share issues, dividends); the **cash flow statement** (IAS 7) shows operating, investing and financing cash flows; the **notes** contain the compliance statement, material accounting policy information, judgements, estimation uncertainty and supporting detail.
- **PPE** (IAS 16): cost including directly attributable costs; cost model or revaluation model (increases to OCI and revaluation surplus, decreases to P&L after the surplus); systematic depreciation over useful life. **Inventories** (IAS 2): lower of cost and NRV item by item; FIFO or weighted average, no LIFO. **Revenue** (IFRS 15): five steps, recognised on transfer of control. **Impairment** (IAS 36): carrying amount above recoverable amount (higher of FVLCD and VIU). **Provisions** (IAS 37): present obligation, probable outflow, reliable estimate; contingent items disclosed only.
