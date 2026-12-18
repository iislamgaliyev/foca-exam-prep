# Present value, annuities, IRR and bonds

## Overview and key terms

A euro today is worth more than a euro next year, because today's euro can be invested and earn interest. This simple idea, the **time value of money**, is the foundation of corporate finance. Every valuation in the course (projects, loans, bonds, shares) is the same calculation: move all cash flows to the same point in time with the right interest rate, then add them up.

The exam text has five parts, and this lesson follows them in order:

1. **Present value of money**: future value, present value, discount factors, compounding frequency (APR vs EAR, continuous compounding).
2. **Basics of present value calculations**: valuing a stream of uneven cash flows and the **net present value (NPV)** rule.
3. **Annuities and perpetuities**: ordinary annuities, annuities due, loan payments and amortisation, perpetuities, growing perpetuities and growing annuities.
4. **Internal rate of return (IRR)**: definition, how to compute it (trial and error, interpolation), the NPV profile, and the pitfalls of IRR compared with NPV.
5. **Bonds and bond pricing**: coupon bonds, zero-coupon bonds, yield to maturity, current yield, premium and discount bonds, the price–yield relationship, interest-rate risk and duration, clean and dirty prices.

The notation follows Brealey, Myers and Allen, *Principles of Corporate Finance* (BMA).

```mermaid
flowchart LR
    T0["t = 0: C0 (today)"] --> T1["t = 1: C1"]
    T1 --> T2["t = 2: C2"]
    T2 --> T3["t = 3: C3"]
    T3 --> TT["t = T: CT"]
    TT -. "divide by (1 + r) to the power t" .-> PV["PV at t = 0"]
```

### Key terms

| Term | Meaning |
|---|---|
| Cash flow $C_t$ | Money received (positive) or paid (negative) at the end of period $t$ |
| Interest / discount rate $r$ | Rate of return offered by equivalent investments in the capital market (opportunity cost of capital) |
| Future value (FV) | Value at a later date of money invested today, including interest on interest |
| Present value (PV) | Value today of a future cash flow: $PV = C_t/(1+r)^t$ |
| Discount factor $DF_t$ | $1/(1+r)^t$, the present value of 1 EUR received at time $t$ |
| Compounding | Earning interest on previously earned interest |
| APR | Annual percentage rate: quoted (nominal) annual rate, $m$ times the per-period rate |
| EAR | Effective annual rate: the rate actually earned in one year after compounding |
| Net present value (NPV) | $C_0$ plus the PV of all future cash flows; the value a project adds |
| Annuity | Equal cash flows at equal intervals for a fixed number of periods |
| Annuity due | Annuity whose payments come at the **start** of each period |
| Perpetuity | Equal cash flows at equal intervals forever |
| Growing perpetuity / annuity | Cash flows that grow at a constant rate $g$ per period |
| Amortisation | Repaying a loan in instalments that cover interest and part of the principal |
| IRR | Internal rate of return: the discount rate at which NPV $= 0$ |
| Bond | A debt security: the issuer promises coupons and the face value at maturity |
| Face (par) value $F$ | Amount repaid at maturity, usually 100 or 1000 EUR |
| Coupon | Periodic interest payment; coupon rate × face value per year |
| Yield to maturity (YTM) | The IRR of a bond: the discount rate that makes PV of its payments equal to its price |
| Current yield | Annual coupon divided by the current price |
| Duration | Weighted average time to the bond's cash flows; a measure of interest-rate risk |

### Conventions used in this lesson

- **Cash flows arrive at the end of each period** (ordinary annuity convention) unless the text says "annuity due" or "start of period". Time $t = 0$ is today.
- **Annual compounding** unless stated otherwise. A rate quoted "per year, compounded monthly" is an APR; we always convert it to the per-period rate $r/m$.
- The **opportunity cost of capital** $r$ is given; we do not estimate it here (that is the topic of risk and return).
- Money is in **EUR**. Intermediate factors are shown with 4 decimals and money amounts with 2 decimals, but every calculation is done unrounded; small differences in the last digit come from rounding.
- Bonds: face value 1000 EUR, **annual coupons** unless the example says semi-annual. For semi-annual bonds the yield is quoted as an APR (twice the semi-annual rate), which is the market convention for many bonds.

## Future value and compound interest

### Definition

If you invest an amount $PV$ today at an interest rate $r$ per period, with interest **compounded** (reinvested) each period, after $t$ periods you have

$$
FV_t = PV \cdot (1 + r)^t .
$$

The factor $(1+r)^t$ is the **future value factor** (compound factor). With **simple interest** the interest is not reinvested and $FV_t = PV \cdot (1 + r\,t)$.

### Intuition

In each year the interest is earned not only on the original amount but also on the interest earned before: **interest on interest**. Over short horizons the difference between simple and compound interest is small; over long horizons it is huge, because compound growth is exponential while simple growth is linear.

> [!EXAMPLE] 1000 EUR at 5% for three years
> You deposit $PV = 1000$ EUR at $r = 5\%$ per year, compounded annually.
>
> | Year $t$ | Start balance | Interest $5\%$ | End balance $1000 \cdot 1.05^t$ |
> |---|---|---|---|
> | 1 | 1000.00 | 50.00 | 1050.00 |
> | 2 | 1050.00 | 52.50 | 1102.50 |
> | 3 | 1102.50 | 55.13 | 1157.63 |
>
> **Check with the formula:** $FV_3 = 1000 \cdot 1.05^3 = 1000 \cdot 1.157625 = 1157.63$ EUR.
>
> With **simple interest** you would have $1000 \cdot (1 + 0.05 \cdot 3) = 1150$ EUR. The extra $7.63$ EUR is interest on interest.

> [!EXAMPLE] The long run
> The same 1000 EUR for 10 years: compound $1000 \cdot 1.05^{10} = 1628.89$ EUR; simple $1000 \cdot (1 + 0.05 \cdot 10) = 1500$ EUR. The gap of $128.89$ EUR keeps growing with the horizon.

> [!WATCH-OUT]
> - The exponent is the **number of periods**, and the rate must be the rate **per period**. 6% per year for 18 months compounded monthly is $(1 + 0.005)^{18}$, not $1.06^{18}$.
> - Write the rate as a decimal: $1.05^3$, not $5^3$ or $1.5^3$.
> - Exam answers often expect compound interest by default; use simple interest only when the question says so.

## Present value and discounting

### Definition

Discounting is compounding in reverse. The **present value** of a cash flow $C_t$ received at the end of period $t$ is

$$
PV = \frac{C_t}{(1+r)^t} = DF_t \cdot C_t, \qquad DF_t = \frac{1}{(1+r)^t}.
$$

$r$ is the **discount rate**: the return offered by other investments with the same risk (the **opportunity cost of capital**). The same equation can be solved for the rate or for the number of periods:

$$
r = \left(\frac{FV}{PV}\right)^{1/t} - 1, \qquad t = \frac{\ln(FV/PV)}{\ln(1+r)} .
$$

**Rule of 72:** money doubles in roughly $72 / (100\,r)$ years with $r$ as a decimal, i.e. 72 divided by the rate in percent (e.g. $72/8 = 9$ years at 8%).

### Intuition

The PV answers: "How much must I invest today, at the market rate, to have $C_t$ at time $t$?" The higher the rate and the later the cash flow, the smaller its PV. Discount factors are always below 1 for $r > 0$ and fall as $t$ grows.

> [!EXAMPLE] PV of 5000 EUR in four years
> You will receive 5000 EUR in 4 years; the discount rate is 6%.
>
> **Step 1, discount factor:** $DF_4 = 1/1.06^4 = 1/1.2625 = 0.7921$.
>
> **Step 2, PV:** $PV = 5000 \cdot 0.7921 = 3960.47$ EUR.
>
> **Check:** $3960.47 \cdot 1.06^4 = 5000$. If you invest 3960.47 EUR today at 6%, you have exactly 5000 EUR in 4 years, so you should be indifferent between the two.

> [!EXAMPLE] Solving for the rate and for the time
> **Rate:** 2000 EUR grows to 2500 EUR in 3 years. $r = (2500/2000)^{1/3} - 1 = 1.25^{1/3} - 1 = 0.0772 = 7.72\%$ per year.
>
> **Time:** how long does money take to double at 8%? $t = \ln 2 / \ln 1.08 = 0.6931/0.0770 = 9.01$ years. The rule of 72 gives $72/8 = 9$ years, very close.

> [!EXAMPLE] A table of discount factors
> At $r = 10\%$: $DF_1 = 0.9091$, $DF_2 = 0.8264$, $DF_3 = 0.7513$. At $r = 15\%$: $DF_1 = 0.8696$, $DF_2 = 0.7561$, $DF_3 = 0.6575$. Higher rate, lower factors; later date, lower factors.

> [!WATCH-OUT]
> - Never add or compare cash flows that occur at **different dates** without first moving them to the same date.
> - The discount rate must match the risk of the cash flow: a safe cash flow is discounted at the risk-free rate, a risky one at a higher rate.
> - The rule of 72 is an approximation that works well for rates of about 4–12%; use logarithms for an exact answer.

## Compounding frequency: APR, EAR and continuous compounding

### Definition

Rates are often quoted as an **APR** (annual percentage rate, nominal rate) with $m$ compounding periods per year. The per-period rate is $r/m$, and the **effective annual rate** is

$$
EAR = \left(1 + \frac{r}{m}\right)^m - 1 .
$$

As $m \to \infty$ we get **continuous compounding**:

$$
EAR = e^{r} - 1, \qquad FV_t = PV \cdot e^{r t}, \qquad PV = C_t \cdot e^{-r t}.
$$

To go back from an EAR to the APR with $m$ periods: $r = m\left[(1 + EAR)^{1/m} - 1\right]$; for the continuous rate: $r = \ln(1 + EAR)$.

### Intuition

The more often interest is credited, the earlier it starts earning interest itself, so the EAR rises with $m$. The increase is fast from annual to monthly and tiny beyond that; continuous compounding is the upper limit. Only EARs (or rates with the same compounding) can be compared.

> [!EXAMPLE] One APR, different frequencies
> APR $r = 12\%$:
>
> | Compounding | $m$ | Per-period rate | EAR |
> |---|---|---|---|
> | Annual | 1 | 12% | 12.00% |
> | Semi-annual | 2 | 6% | $1.06^2 - 1 = 12.36\%$ |
> | Quarterly | 4 | 3% | $1.03^4 - 1 = 12.55\%$ |
> | Monthly | 12 | 1% | $1.01^{12} - 1 = 12.68\%$ |
> | Continuous | $\infty$ | – | $e^{0.12} - 1 = 12.75\%$ |

> [!EXAMPLE] Comparing two savings offers
> Bank A pays 6.00% compounded annually; bank B pays 5.85% APR compounded monthly.
>
> **Step 1:** EAR of A $= 6.00\%$.
>
> **Step 2:** EAR of B $= (1 + 0.0585/12)^{12} - 1 = 1.004875^{12} - 1 = 6.01\%$.
>
> **Decision:** B is (slightly) better, although its quoted rate is lower.
>
> **Reverse:** which monthly APR gives an EAR of 8%? $r = 12\,(1.08^{1/12} - 1) = 12 \cdot 0.006434 = 7.72\%$.

> [!EXAMPLE] Continuous compounding
> 1000 EUR at 6% continuously compounded for 2 years: $FV = 1000 \cdot e^{0.06 \cdot 2} = 1000 \cdot e^{0.12} = 1127.50$ EUR (annual compounding would give $1000 \cdot 1.06^2 = 1123.60$ EUR).
>
> PV of 1000 EUR in 3 years at a continuous rate of 5%: $1000 \cdot e^{-0.15} = 860.71$ EUR.

> [!WATCH-OUT]
> - Do not discount with the APR directly when compounding is not annual; use $r/m$ per period and $m \cdot t$ periods, or convert to the EAR first.
> - Loan advertisements quote an APR; the true cost is the EAR (and in the EU the legally defined APRC also includes fees).
> - For continuous compounding use $e^{rt}$, not $(1 + r)^t$.

## Uneven cash flows and net present value

### Definition

The PV of a stream of cash flows is the sum of the PVs of the individual cash flows (**value additivity**):

$$
PV = \sum_{t=1}^{T} \frac{C_t}{(1+r)^t} .
$$

The **net present value** includes the investment today ($C_0$, usually negative):

$$
NPV = C_0 + \sum_{t=1}^{T} \frac{C_t}{(1+r)^t} .
$$

**NPV rule:** accept a project with a **positive NPV**; among mutually exclusive projects choose the one with the **highest NPV**.

### Intuition

A positive NPV means the project's future cash flows are worth more today than they cost: the project earns more than the opportunity cost of capital, so it increases the firm's value (and shareholders' wealth) by exactly the NPV. NPV takes into account the time value of money, uses all cash flows and adds up across projects.

> [!EXAMPLE] NPV of a three-year project
> A project costs 1000 EUR today and returns 400, 500 and 400 EUR at the end of years 1–3. The cost of capital is 10%.
>
> | $t$ | $C_t$ | $DF_t = 1/1.1^t$ | $PV$ |
> |---|---|---|---|
> | 0 | $-1000$ | 1.0000 | $-1000.00$ |
> | 1 | 400 | 0.9091 | 363.64 |
> | 2 | 500 | 0.8264 | 413.22 |
> | 3 | 400 | 0.7513 | 300.53 |
> | **NPV** | | | **77.39** |
>
> **Decision:** NPV $= 77.39 > 0$, accept. The project is worth 77.39 EUR more than it costs.
>
> We will use this project again for the IRR.

> [!EXAMPLE] The same project at 15%
> $PV = 400/1.15 + 500/1.15^2 + 400/1.15^3 = 347.83 + 378.07 + 263.01 = 988.90$ (unrounded sum), so NPV $= -11.10$. At a 15% cost of capital the project should be rejected. The decision depends on the discount rate, which is why the IRR (the rate where NPV changes sign) is useful.

> [!WATCH-OUT]
> - $C_0$ is **not** discounted ($DF_0 = 1$). Discounting the investment as well is a common slip.
> - Keep the signs: outflows negative, inflows positive.
> - Use cash flows, not accounting profits; include working capital and ignore sunk costs (those belong to capital budgeting, but the exam likes to mention them).

## Annuities: ordinary annuity and annuity due

### Definition

An **ordinary annuity** pays $C$ at the end of each of $T$ periods. Its PV uses the **annuity factor**:

$$
PV = C \cdot \frac{1}{r}\left[1 - \frac{1}{(1+r)^T}\right] = C \cdot AF(r, T),
$$

and its future value (at time $T$) is

$$
FV = C \cdot \frac{(1+r)^T - 1}{r} .
$$

An **annuity due** pays at the **start** of each period. Every payment arrives one period earlier, so

$$
PV_{\text{due}} = PV_{\text{ordinary}} \cdot (1 + r), \qquad FV_{\text{due}} = FV_{\text{ordinary}} \cdot (1 + r).
$$

**Derivation (BMA):** an annuity from year 1 to $T$ = a perpetuity starting in year 1 minus a perpetuity starting in year $T + 1$: $PV = \dfrac{C}{r} - \dfrac{C}{r}\cdot\dfrac{1}{(1+r)^T}$.

### Intuition

Instead of discounting each equal payment separately, the annuity factor adds up the discount factors in one step: $AF(r, T) = DF_1 + DF_2 + \dots + DF_T$. Rent, loan instalments, pensions and bond coupons are all annuities.

> [!EXAMPLE] PV and FV of a 5-year annuity
> 1000 EUR at the end of each year for 5 years, $r = 6\%$.
>
> **Step 1, annuity factor:** $1.06^5 = 1.3382$, so $AF = \dfrac{1}{0.06}\left(1 - \dfrac{1}{1.3382}\right) = 4.2124$.
>
> **Step 2, PV:** $1000 \cdot 4.2124 = 4212.36$ EUR.
>
> **Step 3, FV:** $1000 \cdot \dfrac{1.3382 - 1}{0.06} = 1000 \cdot 5.6371 = 5637.09$ EUR.
>
> **Check:** $4212.36 \cdot 1.06^5 = 5637.09$. FV is just PV moved forward 5 years.
>
> **Check with perpetuities:** $1000/0.06 - (1000/0.06)/1.06^5 = 16666.67 - 12454.30 = 4212.36$.

> [!EXAMPLE] The same payments as an annuity due
> If the 1000 EUR come at the **start** of each year: $PV_{\text{due}} = 4212.36 \cdot 1.06 = 4465.11$ EUR and $FV_{\text{due}} = 5637.09 \cdot 1.06 = 5975.32$ EUR. The annuity due is worth more because every payment is one year earlier.

> [!EXAMPLE] How much to save each year?
> You want 20000 EUR in 10 years; the bank pays 5%.
>
> **Step 1:** FV annuity factor $= (1.05^{10} - 1)/0.05 = 12.5779$.
>
> **Step 2:** End-of-year saving $C = 20000/12.5779 = 1590.09$ EUR.
>
> If you save at the **start** of each year: $C = 20000/(12.5779 \cdot 1.05) = 1514.37$ EUR.

> [!WATCH-OUT]
> - Check the timing: payments at the end (ordinary) or at the start (due). Rent and leases are usually paid in advance (annuity due).
> - The annuity PV formula gives the value **one period before the first payment**. If the first payment is at $t = 4$, the formula gives the value at $t = 3$, which must then be discounted 3 more years.
> - The rate and the number of periods must use the same period: monthly payments need the monthly rate and the number of months.

## Loan payments and amortisation schedules

### Definition

An **annuity (amortising) loan** is repaid in equal instalments. The loan amount is the PV of the payments, so the payment is

$$
C = \frac{\text{Loan}}{AF(r, T)} = \text{Loan} \cdot \frac{r}{1 - (1+r)^{-T}} .
$$

Each payment splits into **interest** on the opening balance and **principal repayment** (amortisation):

$$
\text{Interest}_t = r \cdot \text{Balance}_{t-1}, \qquad \text{Principal}_t = C - \text{Interest}_t, \qquad \text{Balance}_t = \text{Balance}_{t-1} - \text{Principal}_t .
$$

At any time the **outstanding balance** equals the PV of the remaining payments.

### Intuition

Early payments are mostly interest because the balance is high; as the balance falls, the interest part shrinks and the principal part grows. The principal parts add up to exactly the loan amount.

> [!EXAMPLE] A 10000 EUR loan over 3 years at 8%
> **Step 1, payment:** $AF(8\%, 3) = (1 - 1.08^{-3})/0.08 = 2.5771$, so $C = 10000/2.5771 = 3880.34$ EUR per year.
>
> **Step 2, amortisation schedule:**
>
> | Year | Opening balance | Payment | Interest (8%) | Principal | Closing balance |
> |---|---|---|---|---|---|
> | 1 | 10000.00 | 3880.34 | 800.00 | 3080.34 | 6919.66 |
> | 2 | 6919.66 | 3880.34 | 553.57 | 3326.76 | 3592.90 |
> | 3 | 3592.90 | 3880.34 | 287.43 | 3592.90 | 0.00 |
>
> **Checks:** the principal parts sum to $3080.34 + 3326.76 + 3592.90 = 10000.00$; the balance after year 1 equals the PV of the two remaining payments, $3880.34 \cdot AF(8\%, 2) = 3880.34 \cdot 1.7833 = 6919.66$.

> [!EXAMPLE] A monthly mortgage
> 150000 EUR, 20 years, 6% APR compounded monthly.
>
> **Step 1, per-period rate and periods:** $r = 0.06/12 = 0.005$, $T = 240$ months.
>
> **Step 2, payment:** $C = 150000 \cdot \dfrac{0.005}{1 - 1.005^{-240}} = 150000 \cdot \dfrac{0.005}{1 - 0.3021} = 1074.65$ EUR per month.
>
> **Step 3, first month:** interest $= 150000 \cdot 0.005 = 750.00$ EUR, principal $= 1074.65 - 750.00 = 324.65$ EUR.
>
> **Step 4, totals:** $240 \cdot 1074.65 = 257915.18$ EUR paid, of which $107915.18$ EUR is interest.
>
> **Step 5, balance after 5 years:** 180 payments remain, so balance $= 1074.65 \cdot AF(0.5\%, 180) = 1074.65 \cdot 118.5035 = 127349.40$ EUR. After a quarter of the term only about 15% of the loan has been repaid.

> [!WATCH-OUT]
> - Interest each period is on the **opening** balance, not on the original loan.
> - An **equal-principal** loan (constant amortisation, falling payments) is a different repayment scheme; do not mix up the two.
> - Total interest paid is not a PV; it ignores the time value of money and should not be used to compare loans with different maturities.

## Perpetuities, growing perpetuities and growing annuities

### Definition

A **perpetuity** pays $C$ at the end of every period forever:

$$
PV = \frac{C}{r} .
$$

A **growing perpetuity** pays $C_1$ at the end of period 1, growing at rate $g$ per period forever ($r > g$):

$$
PV = \frac{C_1}{r - g} .
$$

A **growing annuity** pays $C_1, C_1(1+g), \dots, C_1(1+g)^{T-1}$ at the end of periods $1, \dots, T$:

$$
PV = \frac{C_1}{r - g}\left[1 - \left(\frac{1+g}{1+r}\right)^T\right].
$$

### Intuition

If you put $PV$ in the bank at rate $r$, you can withdraw the interest $r \cdot PV = C$ every year forever without touching the capital: hence $PV = C/r$. The growing perpetuity formula (the **Gordon growth model** when applied to dividends) says that growth makes the stream more valuable by reducing the effective discount rate from $r$ to $r - g$. A growing annuity is a growing perpetuity minus the same perpetuity started $T$ periods later.

> [!EXAMPLE] Perpetuity and delayed perpetuity
> **Perpetuity:** 100 EUR per year forever at 5%: $PV = 100/0.05 = 2000$ EUR.
>
> **Delayed perpetuity:** the first payment comes at the end of year 4. The formula values the stream one period before the first payment, i.e. at $t = 3$: $PV_3 = 2000$. Then discount 3 years: $PV_0 = 2000/1.05^3 = 2000/1.1576 = 1727.68$ EUR.

> [!EXAMPLE] Growing perpetuity
> A charity receives 100 EUR next year, growing by 2% a year forever, $r = 6\%$: $PV = 100/(0.06 - 0.02) = 2500$ EUR. Without growth it would be $100/0.06 = 1666.67$ EUR.

> [!EXAMPLE] Growing annuity: a 10-year salary stream
> First payment 1000 EUR at the end of year 1, growing 3% a year, 10 payments, $r = 7\%$.
>
> **Step 1:** $\left(1.03/1.07\right)^{10} = 0.6832$.
>
> **Step 2:** $PV = \dfrac{1000}{0.07 - 0.03}\,(1 - 0.6832) = 25000 \cdot 0.3168 = 7920.53$ EUR.
>
> **Check:** summing $1000 \cdot 1.03^{t-1}/1.07^t$ for $t = 1, \dots, 10$ gives the same 7920.53 EUR.

> [!WATCH-OUT]
> - In the growing formulas $C_1$ is the cash flow **next period**, not today's. If you are given today's $C_0$, use $C_1 = C_0(1+g)$.
> - The growing perpetuity formula only works for $r > g$. With $g \ge r$ the sum is infinite and the formula gives nonsense.
> - $C/r$ is the value one period before the first payment; a perpetuity that starts today (annuity due form) is worth $C + C/r$.

## Internal rate of return and the NPV profile

### Definition

The **internal rate of return** is the discount rate that makes the NPV equal to zero:

$$
NPV = C_0 + \frac{C_1}{(1+\text{IRR})} + \frac{C_2}{(1+\text{IRR})^2} + \dots + \frac{C_T}{(1+\text{IRR})^T} = 0 .
$$

**IRR rule:** accept a project if its IRR is **greater than the opportunity cost of capital**.

For $T > 2$ there is no closed formula: the IRR is found by trial and error (or a spreadsheet's IRR function). By hand use **linear interpolation** between a rate $r_L$ with positive NPV and a rate $r_H$ with negative NPV:

$$
\text{IRR} \approx r_L + (r_H - r_L)\cdot\frac{NPV_L}{NPV_L - NPV_H}.
$$

The **NPV profile** is the graph of NPV against the discount rate; the IRR is where the curve crosses the horizontal axis.

### Intuition

The IRR is the project's own "interest rate": the return earned on the money still tied up in the project. For a conventional project (one outflow followed by inflows) NPV falls as the rate rises, so the NPV profile crosses zero once, and "IRR > $r$" gives the same answer as "NPV > 0".

> [!EXAMPLE] IRR of the three-year project by interpolation
> Cash flows $-1000, 400, 500, 400$.
>
> **Step 1, NPV profile:**
>
> | Rate | 0% | 5% | 10% | 15% | 20% | 25% |
> |---|---|---|---|---|---|---|
> | NPV | 300.00 | 180.00 | 77.39 | $-11.10$ | $-87.96$ | $-155.20$ |
>
> **Step 2, bracket the root:** the sign changes between 10% and 15%.
>
> **Step 3, interpolate:** $\text{IRR} \approx 10\% + 5\% \cdot \dfrac{77.39}{77.39 - (-11.10)} = 10\% + 5\% \cdot 0.8746 = 14.37\%$.
>
> **Exact value** (spreadsheet): 14.33%. Interpolation slightly overestimates because the NPV curve is convex.
>
> **Decision:** at a 10% cost of capital, IRR 14.33% > 10%, accept, consistent with NPV $= 77.39 > 0$.

> [!EXAMPLE] A two-period IRR solved exactly
> Cash flows $-1000, 600, 600$. With $x = 1 + \text{IRR}$: $-1000x^2 + 600x + 600 = 0$, so $x = \dfrac{600 + \sqrt{600^2 + 4 \cdot 1000 \cdot 600}}{2 \cdot 1000} = \dfrac{600 + 1661.33}{2000} = 1.1307$. IRR $= 13.07\%$.

```mermaid
flowchart TD
    S["Estimate NPV at a guess rate"] --> Q{"NPV positive?"}
    Q -- "Yes" --> U["Try a higher rate"]
    Q -- "No" --> D["Try a lower rate"]
    U --> B{"Sign change found?"}
    D --> B
    B -- "No" --> S
    B -- "Yes" --> I["Interpolate between the two rates"]
    I --> R["IRR estimate, compare with cost of capital"]
```

> [!WATCH-OUT]
> - Linear interpolation is only an approximation; bracket the root with rates close together (e.g. 5 percentage points apart or less) for a good estimate.
> - Compare the IRR with the **opportunity cost of capital**, not with zero or with the bank's lending rate.
> - Do not confuse IRR with the accounting rate of return (book profit / book investment); the IRR uses discounted cash flows.

## IRR pitfalls and IRR versus NPV

### Definition

BMA list four pitfalls of the IRR rule:

1. **Lending or borrowing?** For a project with an inflow first and outflows later (borrowing), NPV **rises** with the rate, and the rule reverses: accept if IRR < $r$.
2. **Multiple rates of return.** If the cash flows change sign more than once, there can be several IRRs (or none). By **Descartes' rule of signs** there are at most as many IRRs as sign changes.
3. **Mutually exclusive projects.** IRR can rank projects wrongly when they differ in **scale** or in the **timing** of cash flows. Fix: compute the IRR of the **incremental** cash flows, or simply use NPV.
4. **Term structure.** If the cost of capital differs over time, there is no single rate to compare the IRR with.

The **crossover rate** (Fisher's intersection) is the rate at which two projects have equal NPV; it equals the IRR of the incremental cash flows.

### Intuition

NPV measures value added in euros; IRR is a percentage. A high percentage on a small amount can be worth less than a lower percentage on a large amount. IRR also implicitly assumes that intermediate cash flows are reinvested at the IRR itself, while NPV assumes reinvestment at the cost of capital, which is more realistic. **When IRR and NPV disagree, follow NPV.**

> [!EXAMPLE] Lending versus borrowing
> Project A: $-1000$ now, $+1500$ in one year. Project B: $+1000$ now, $-1500$ in one year. Both have IRR $= 50\%$.
>
> At $r = 10\%$: $NPV_A = -1000 + 1500/1.1 = +363.64$, $NPV_B = +1000 - 1500/1.1 = -363.64$.
>
> A is lending at 50% (good); B is borrowing at 50% (bad). The IRR alone cannot tell them apart.

> [!EXAMPLE] Multiple IRRs (BMA)
> Cash flows: $-4000, +25000, -25000$. Two sign changes, so up to two IRRs. Setting NPV $= 0$ with $x = 1 + \text{IRR}$: $-4000x^2 + 25000x - 25000 = 0$, giving $x = 1.25$ or $x = 5$, so IRR $= 25\%$ **and** IRR $= 400\%$.
>
> | Rate | 0% | 10% | 25% | 100% | 400% | 500% |
> |---|---|---|---|---|---|---|
> | NPV | $-4000$ | $-1933.88$ | 0 | 2250 | 0 | $-527.78$ |
>
> At a 10% cost of capital NPV is negative, so the project should be rejected, even though both IRRs exceed 10%.

> [!EXAMPLE] Scale problem
> D: $-10000$, $+20000$ (IRR 100%). E: $-20000$, $+35000$ (IRR 75%). At $r = 10\%$: $NPV_D = 8181.82$, $NPV_E = 11818.18$.
>
> IRR prefers D, NPV prefers E. **Incremental** cash flows E − D: $-10000$, $+15000$, IRR 50% > 10% and NPV $= 3636.36 > 0$, so the extra investment in E is worthwhile: choose **E**.

> [!EXAMPLE] Timing problem and the crossover rate
> X: $-1000, 1100, 100$ (IRR 18.44%). Y: $-1000, 100, 1250$ (IRR 16.92%).
>
> | Rate | 0% | 10% | 15% | 20% |
> |---|---|---|---|---|
> | $NPV_X$ | 200.00 | 82.64 | 32.14 | $-13.89$ |
> | $NPV_Y$ | 350.00 | 123.97 | 32.14 | $-48.61$ |
>
> Incremental Y − X: $0, -1000, +1150$, IRR $= 1150/1000 - 1 = 15\%$: the **crossover rate**. Below 15% Y has the higher NPV, above 15% X does. Y's cash flows come later, so its NPV is more sensitive to the discount rate: it gains most when rates are low and loses most when they are high. At $r = 10\%$ choose **Y**, although X has the higher IRR.

> [!WATCH-OUT]
> - Never rank mutually exclusive projects by IRR alone; use NPV or the incremental IRR.
> - Count the sign changes before trusting an IRR. Projects with large clean-up costs at the end (mines, nuclear plants) often have two.
> - Some cash-flow patterns have **no** real IRR at all (e.g. $+1000, -3000, +2500$: NPV is always positive), yet the project can still be evaluated by NPV.
> - The **modified IRR** (MIRR) fixes the reinvestment and multiple-root problems, but NPV is still the reference rule.

## Bonds: terminology and pricing

### Definition

A **bond** is a promise by the issuer (government or company) to pay fixed **coupons** each period and the **face value** $F$ at maturity $T$. The annual coupon is $\text{coupon rate} \times F$. The bond's price is the PV of its cash flows, discounted at the market's required return $y$ (the **yield**):

$$
P = \sum_{t=1}^{T} \frac{\text{cpn}}{(1+y)^t} + \frac{F}{(1+y)^T} = \text{cpn}\cdot AF(y, T) + \frac{F}{(1+y)^T} .
$$

A coupon bond is an **annuity** (the coupons) plus a **single payment** (the face value). A **zero-coupon bond** (discount bond) pays only $F$ at maturity: $P = F/(1+y)^T$.

With **semi-annual coupons** (common for US and UK bonds): coupon per half-year $= \text{cpn}/2$, rate per half-year $= y/2$, number of periods $= 2T$:

$$
P = \frac{\text{cpn}}{2}\cdot AF\!\left(\frac{y}{2}, 2T\right) + \frac{F}{(1 + y/2)^{2T}} .
$$

### Intuition

Bond pricing is not a new technique; it is a PV calculation. The coupon rate is fixed when the bond is issued; the yield is set by the market every day. If market rates change, the coupons do not, so the price adjusts.

```mermaid
flowchart LR
    B["Coupon bond"] --> A["Annuity of coupons: cpn times AF(y, T)"]
    B --> Z["Face value at T: F divided by (1 + y) to the T"]
    A --> P["Price P = sum of both PVs"]
    Z --> P
```

> [!EXAMPLE] Pricing a 5-year 6% bond
> Face value 1000 EUR, annual coupon 6% (60 EUR), 5 years to maturity, yield 5%.
>
> **Step 1, coupons:** $AF(5\%, 5) = (1 - 1.05^{-5})/0.05 = 4.3295$, so PV of coupons $= 60 \cdot 4.3295 = 259.77$ EUR.
>
> **Step 2, face value:** $1000/1.05^5 = 1000/1.2763 = 783.53$ EUR.
>
> **Step 3, price:** $P = 259.77 + 783.53 = 1043.29$ EUR, i.e. 104.33% of par. The coupon rate (6%) exceeds the yield (5%), so the bond sells at a premium.

> [!EXAMPLE] Zero-coupon bond
> A 5-year zero with face value 1000 EUR at a 5% yield: $P = 1000/1.05^5 = 783.53$ EUR. Its whole return comes from the price rising to 1000 at maturity.

> [!EXAMPLE] Semi-annual coupons
> Same bond (6% coupon, 5 years, yield 5% APR) but coupons of 30 EUR every six months.
>
> **Step 1:** per-period yield $0.05/2 = 2.5\%$, number of periods $2 \cdot 5 = 10$.
>
> **Step 2:** $AF(2.5\%, 10) = 8.7521$, PV of coupons $= 30 \cdot 8.7521 = 262.56$ EUR.
>
> **Step 3:** PV of face $= 1000/1.025^{10} = 781.20$ EUR.
>
> **Step 4:** $P = 262.56 + 781.20 = 1043.76$ EUR, slightly more than with annual coupons because half of each year's coupon arrives earlier.

> [!WATCH-OUT]
> - Discount at the **yield** $y$, not at the coupon rate. The coupon rate only determines the size of the coupons.
> - Do not forget the face value at maturity, and do not forget that the last coupon is also paid at $T$ (at $T$ the bond pays cpn $+ F$).
> - With semi-annual coupons, halve **both** the coupon and the yield and double the number of periods.

## Yield to maturity, current yield, premium and discount bonds

### Definition

The **yield to maturity** is the discount rate that equates the PV of the bond's cash flows with its market price, i.e. the bond's **IRR**:

$$
P = \sum_{t=1}^{T} \frac{\text{cpn}}{(1+\text{YTM})^t} + \frac{F}{(1+\text{YTM})^T}.
$$

It is the return an investor earns if the bond is held to maturity, all payments are made and coupons are reinvested at the YTM. It is found by trial and error / interpolation, or approximated by

$$
\text{YTM} \approx \frac{\text{cpn} + (F - P)/T}{(F + P)/2} .
$$

The **current yield** is $\text{cpn}/P$; it ignores the gain or loss as the price moves to par.

**Price relative to par:**

| Relationship | Price | Name |
|---|---|---|
| coupon rate > YTM | $P > F$ | Premium bond |
| coupon rate = YTM | $P = F$ | Par bond |
| coupon rate < YTM | $P < F$ | Discount bond |

For a premium bond: coupon rate > current yield > YTM. For a discount bond: coupon rate < current yield < YTM.

### Intuition

If the market wants 5% and the bond pays 6% coupons, investors are willing to pay more than par; the premium is gradually lost as the bond approaches maturity, which brings the total return down to 5%. If the bond pays less than the market wants, it must sell below par so that the price gain makes up the difference. In both cases the price is **pulled to par** at maturity (if the yield stays constant).

> [!EXAMPLE] YTM of a discount bond
> A 3-year bond with a 5% annual coupon (50 EUR) and face 1000 EUR trades at 950 EUR.
>
> **Step 1, try 6%:** $P = 50 \cdot AF(6\%, 3) + 1000/1.06^3 = 973.27$, too high, so YTM > 6%.
>
> **Step 2, try 7%:** $P = 947.51$, slightly below 950, so YTM < 7%.
>
> **Step 3, interpolate:** $\text{YTM} \approx 6\% + 1\% \cdot \dfrac{973.27 - 950}{973.27 - 947.51} = 6\% + 1\% \cdot 0.9035 = 6.90\%$ (exact: 6.90%).
>
> **Approximation formula:** $\dfrac{50 + (1000 - 950)/3}{(1000 + 950)/2} = \dfrac{66.67}{975} = 6.84\%$.
>
> **Current yield:** $50/950 = 5.26\%$. Order: coupon rate 5% < current yield 5.26% < YTM 6.90%, as expected for a discount bond.

> [!EXAMPLE] Pull to par
> At a constant 5% yield, the price of the 6% bond and of a 4% bond as maturity approaches:
>
> | Years to maturity | 5 | 4 | 3 | 2 | 1 | 0 |
> |---|---|---|---|---|---|---|
> | 6% coupon (premium) | 1043.29 | 1035.46 | 1027.23 | 1018.59 | 1009.52 | 1000 |
> | 4% coupon (discount) | 956.71 | 964.54 | 972.77 | 981.41 | 990.48 | 1000 |
>
> Both converge to par. Return in year 1 for the premium bond: $(60 + 1035.46 - 1043.29)/1043.29 = 5\%$: the coupon minus the loss of premium equals the yield.

> [!WATCH-OUT]
> - The current yield is **not** the YTM; it ignores the capital gain or loss to maturity (and is equal to the YTM only for a par bond or a perpetuity).
> - YTM assumes reinvestment of coupons at the YTM and no default; for a risky corporate bond the promised YTM is higher than the expected return.
> - The approximation formula is only a starting guess; in an exam, verify it by computing the price at the estimated yield.

## Interest-rate risk: price–yield relationship and duration

### Definition

Bond prices and yields move in **opposite directions**. The price–yield curve is **downward sloping and convex**. Key properties (Malkiel's bond theorems):

1. Price falls when the yield rises, and vice versa.
2. **Longer maturity** → larger price sensitivity to yield changes.
3. **Lower coupon** → larger price sensitivity (zeros are the most sensitive for a given maturity).
4. A yield fall raises the price by **more** than an equal yield rise lowers it (**convexity**).

**Macaulay duration** is the weighted average time to the cash flows, weighted by their share in the price:

$$
D = \sum_{t=1}^{T} t \cdot \frac{PV(C_t)}{P}, \qquad D^* = \frac{D}{1+y} \;\text{(modified duration)}, \qquad \frac{\Delta P}{P} \approx -D^* \cdot \Delta y .
$$

The duration of a zero-coupon bond equals its maturity; a coupon bond's duration is shorter than its maturity.

### Intuition

A long bond locks in its coupons for many years; if market rates rise, the investor is stuck with below-market coupons for longer, so the price must fall more. Duration summarises this in one number: a bond with duration 4.5 years behaves roughly like a 4.5-year zero. Because the true price–yield curve is convex, the duration (straight-line) approximation slightly overstates price falls and understates price rises.

> [!EXAMPLE] Price–yield table for the 5-year 6% bond
>
> | Yield | 4% | 5% | 6% | 7% | 8% |
> |---|---|---|---|---|---|
> | Price | 1089.04 | 1043.29 | 1000.00 | 959.00 | 920.15 |
>
> From 6% the price rises by 43.29 when the yield falls to 5%, but falls only by 41.00 when it rises to 7%: convexity.

> [!EXAMPLE] Maturity and interest-rate risk
> 6% annual-coupon bonds priced at par (yield 6%). Price change if the yield moves by one percentage point:
>
> | Maturity | Price at 7% | Change | Price at 5% | Change |
> |---|---|---|---|---|
> | 1 year | 990.65 | $-0.93\%$ | 1009.52 | $+0.95\%$ |
> | 5 years | 959.00 | $-4.10\%$ | 1043.29 | $+4.33\%$ |
> | 10 years | 929.76 | $-7.02\%$ | 1077.22 | $+7.72\%$ |
> | 30 years | 875.91 | $-12.41\%$ | 1153.72 | $+15.37\%$ |

> [!EXAMPLE] Duration of the 5-year 6% bond at a 5% yield
>
> | $t$ | $C_t$ | $PV = C_t/1.05^t$ | Weight $PV/P$ | $t \times$ weight |
> |---|---|---|---|---|
> | 1 | 60 | 57.14 | 0.0548 | 0.0548 |
> | 2 | 60 | 54.42 | 0.0522 | 0.1043 |
> | 3 | 60 | 51.83 | 0.0497 | 0.1490 |
> | 4 | 60 | 49.36 | 0.0473 | 0.1893 |
> | 5 | 1060 | 830.54 | 0.7961 | 3.9804 |
> | **Sum** | | **1043.29** | **1.0000** | **4.4778** |
>
> **Macaulay duration** $D = 4.48$ years; **modified duration** $D^* = 4.4778/1.05 = 4.26$.
>
> **Yield +0.5 points (5% → 5.5%):** $\Delta P \approx -4.2645 \cdot 0.005 \cdot 1043.29 = -22.25$ EUR. The exact new price is 1021.35, a change of $-21.94$ EUR.
>
> **Yield −0.5 points:** approximation $+22.25$, exact $+22.55$ (new price 1065.85). The approximation errs on the pessimistic side in both directions because of convexity.

> [!WATCH-OUT]
> - "Safe" government bonds are free of default risk but **not** of interest-rate risk; a long bond can lose a lot of value when rates rise.
> - Use **modified** duration (divide by $1 + y$) in the price-change formula, and $\Delta y$ as a decimal (0.005 for half a point).
> - Duration is a linear approximation; for large yield changes add a convexity correction or simply reprice the bond.

## Clean and dirty prices

### Definition

Between coupon dates the seller of a bond has earned part of the next coupon. **Accrued interest** compensates the seller:

$$
AI = \text{cpn per period} \times \frac{\text{days since last coupon}}{\text{days in coupon period}} .
$$

- The **dirty price** (full price, invoice price) is what the buyer actually pays: the PV of all future cash flows at the settlement date.
- The **clean price** (flat price) is the quoted price: $\text{clean} = \text{dirty} - AI$.

Market convention: quotes are clean, settlement is dirty. Day counts differ by market (e.g. ACT/ACT for euro government bonds, 30/360 for many corporate bonds); here we use simple fractions of a year.

### Intuition

The dirty price rises steadily between coupon dates (the next coupon gets closer) and then drops by the coupon on the payment date. Quoting the clean price removes this saw-tooth pattern, so that price changes reflect only changes in yields.

> [!EXAMPLE] Settling four months after a coupon
> The 5-year 6% bond (annual coupon 60 EUR) was worth 1043.29 EUR at a 5% yield just after a coupon. Four months later, with the yield unchanged:
>
> **Step 1, dirty price:** move the value forward 4/12 of a year: $1043.29 \cdot 1.05^{4/12} = 1060.40$ EUR.
>
> **Step 2, accrued interest:** $60 \cdot 4/12 = 20.00$ EUR.
>
> **Step 3, clean price:** $1060.40 - 20.00 = 1040.40$ EUR (quoted as about 104.04).
>
> The buyer pays 1060.40 EUR and receives the full 60 EUR coupon eight months later.

> [!WATCH-OUT]
> - The YTM is computed from the **dirty** price; the quoted clean price alone gives a wrong yield between coupon dates.
> - Accrued interest is paid **by the buyer to the seller**; it is not an extra cost, since the buyer gets the full coupon back at the next payment date.
> - Zero-coupon bonds have no accrued interest; their clean and dirty prices are the same.

## Formula and cheat sheet

### Single sums and rates

| Item | Formula |
|---|---|
| Future value | $FV = PV(1+r)^t$ (simple interest: $PV(1 + rt)$) |
| Present value | $PV = C_t/(1+r)^t$, $DF_t = 1/(1+r)^t$ |
| Rate and time | $r = (FV/PV)^{1/t} - 1$, $t = \ln(FV/PV)/\ln(1+r)$ |
| EAR from APR | $EAR = (1 + r/m)^m - 1$ |
| APR from EAR | $r = m[(1+EAR)^{1/m} - 1]$ |
| Continuous | $FV = PVe^{rt}$, $PV = Ce^{-rt}$, $EAR = e^r - 1$ |

### Streams of cash flows

| Item | Formula |
|---|---|
| NPV | $NPV = C_0 + \sum_{t=1}^T C_t/(1+r)^t$; accept if $> 0$ |
| Annuity factor | $AF(r,T) = \frac{1}{r}\left[1 - \frac{1}{(1+r)^T}\right]$ |
| Annuity PV / FV | $C \cdot AF(r, T)$; $\;C\,[(1+r)^T - 1]/r$ |
| Annuity due | ordinary value $\times (1+r)$ |
| Loan payment | $C = \text{Loan}/AF(r,T)$; interest $= r \times$ opening balance |
| Perpetuity | $PV = C/r$ |
| Growing perpetuity | $PV = C_1/(r - g)$, $r > g$ |
| Growing annuity | $PV = \frac{C_1}{r-g}\left[1 - \left(\frac{1+g}{1+r}\right)^T\right]$ |
| Delayed stream | formula gives value one period before the first payment; then discount |

### IRR

| Item | Formula / rule |
|---|---|
| Definition | NPV(IRR) $= 0$ |
| Rule | accept if IRR $> r$ (for lending-type projects) |
| Interpolation | $r_L + (r_H - r_L)\,NPV_L/(NPV_L - NPV_H)$ |
| Pitfalls | borrowing-type flows, multiple IRRs, scale, timing, term structure |
| Mutually exclusive | use NPV or the IRR of incremental cash flows |

### Bonds

| Item | Formula |
|---|---|
| Price | $P = \text{cpn} \cdot AF(y, T) + F/(1+y)^T$ |
| Zero-coupon | $P = F/(1+y)^T$ |
| Semi-annual | $\frac{\text{cpn}}{2} AF(y/2, 2T) + F/(1+y/2)^{2T}$ |
| YTM | the IRR of the bond's cash flows at price $P$ |
| Approx. YTM | $[\text{cpn} + (F - P)/T]\,/\,[(F + P)/2]$ |
| Current yield | $\text{cpn}/P$ |
| Premium / par / discount | coupon rate $>$ / $=$ / $<$ YTM |
| Macaulay duration | $D = \sum t \cdot PV(C_t)/P$ |
| Price change | $\Delta P/P \approx -\frac{D}{1+y}\Delta y$ |
| Dirty / clean | dirty $=$ clean $+$ accrued interest |

## How it's asked in the exam

The exam text lists five concepts. A typical oral or written question asks you to **define** them, **derive** a formula and **compute** a short example.

### Typical questions

1. *Explain the time value of money; define present value and future value.* Formulas, discount factor, opportunity cost of capital, a one-line numeric example.
2. *What is the difference between APR and EAR? What is continuous compounding?* Formula $(1 + r/m)^m - 1$, limit $e^r - 1$, a comparison example.
3. *Define NPV and the NPV rule.* Why NPV measures value added; compute it for 3–4 cash flows.
4. *Derive the PV of a perpetuity, a growing perpetuity and an annuity.* Annuity = difference of two perpetuities; annuity due; compute a loan payment.
5. *Define the IRR; how do you compute it; when does it fail?* Interpolation, NPV profile, the four pitfalls, why NPV is preferred.
6. *Price a bond; explain YTM, current yield, premium and discount bonds.* Annuity + face value, relationship between coupon rate, current yield and YTM, semi-annual coupons.
7. *Why do bond prices fall when interest rates rise? Which bonds are more sensitive?* Price–yield curve, maturity and coupon effects, duration.

### How to structure an answer

1. **State the convention** (end-of-period cash flows, annual compounding, rate per period).
2. **Draw a timeline** with the cash flows at $t = 0, 1, \dots, T$.
3. **Write the formula** with symbols defined, then plug in.
4. **Compute step by step** (factor first, then the amount) and round only at the end.
5. **Interpret** the result and make the decision (accept/reject, premium/discount, which project).

> [!EXAM-TIP]
> For every PV question, first ask: *When is the first cash flow?* and *Is the rate per period consistent with the payment period?* Most errors come from an annuity formula applied one period off, or from an annual rate used with monthly payments.

> [!EXAM-TIP]
> When asked "IRR or NPV?", answer NPV and give at least two concrete reasons from BMA: IRR cannot tell lending from borrowing, can have multiple values, ranks mutually exclusive projects wrongly (scale and timing), and cannot handle a changing cost of capital. Then show the incremental-IRR fix.

> [!EXAM-TIP]
> For a bond question, write the price as **annuity of coupons + PV of face value**, then state the rule "coupon rate above yield means premium". A quick sanity check: a bond whose coupon rate equals the yield must price at exactly par.

## Summary

- **Time value of money:** $FV = PV(1+r)^t$ and $PV = C_t/(1+r)^t$; the discount rate is the opportunity cost of capital. Compound interest earns interest on interest.
- **Compounding frequency:** an APR $r$ with $m$ periods gives $EAR = (1 + r/m)^m - 1$; continuous compounding gives $e^r - 1$. Compare offers by their EAR.
- **NPV** $= C_0 + \sum C_t/(1+r)^t$; accept positive-NPV projects, choose the highest NPV among mutually exclusive ones.
- **Annuity:** $PV = C \cdot AF(r, T)$ with $AF = [1 - (1+r)^{-T}]/r$; FV $= C[(1+r)^T - 1]/r$; an annuity due is worth $(1 + r)$ times more. A loan payment is $\text{Loan}/AF$; interest is charged on the opening balance, and the balance equals the PV of the remaining payments.
- **Perpetuity** $C/r$; **growing perpetuity** $C_1/(r-g)$ for $r > g$; **growing annuity** $\frac{C_1}{r-g}[1 - ((1+g)/(1+r))^T]$. All value the stream one period before the first payment.
- **IRR:** the rate where NPV $= 0$, found by trial and error and interpolation; accept if IRR > cost of capital for conventional projects. It fails for borrowing-type flows, multiple sign changes, mutually exclusive projects of different scale or timing, and a changing cost of capital; NPV is the reliable rule.
- **Bonds:** price = PV of coupons (annuity) + PV of face value; zeros pay only the face value. **YTM** is the bond's IRR; **current yield** is coupon/price. Coupon rate above YTM → premium, equal → par, below → discount; prices are pulled to par.
- **Interest-rate risk:** prices move opposite to yields, more so for long and low-coupon bonds; **duration** (weighted average time to cash flows) measures the sensitivity, $\Delta P/P \approx -D^*\Delta y$; convexity makes rises larger than falls.
- **Quotes:** the clean price excludes accrued interest; the buyer pays the dirty price = clean + accrued interest.
