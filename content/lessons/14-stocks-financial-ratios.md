# Stock pricing and financial ratios

## Overview and key terms

This topic has two halves, and the exam text names both.

1. **Stocks and the basics of stock pricing.** What a share is (common versus preferred stock), where shares are issued and traded (primary and secondary markets), the difference between **book value** and **market value**, and how a share is valued: its price is the **present value of the dividends** it is expected to pay. From that one idea follow the **dividend discount model (DDM)**, the **zero-growth** and **constant-growth (Gordon)** formulas, the **implied expected return**, the **sustainable growth rate**, **non-constant growth**, the **present value of growth opportunities (PVGO)** and its link to the **P/E ratio**, and **free-cash-flow (FCF) valuation**.
2. **Financial ratios.** Ratios computed from the balance sheet, the income statement and the share price summarise a firm's financial position. They fall into five classes: **liquidity**, **leverage**, **efficiency**, **profitability** and **market value** ratios. The **DuPont decomposition** links them by splitting ROE into margin, turnover and leverage.

The lesson follows **Brealey, Myers and Allen, *Principles of Corporate Finance*** (BMA), chapters 4 (valuing common stocks) and 28 (financial analysis). Where textbooks define a ratio differently, the lesson says which form it uses and shows the common alternative.

```mermaid
flowchart TD
    FS["Financial statements and share price"] --> L["Liquidity: can it pay its short-term bills?"]
    FS --> LV["Leverage: how much debt does it use?"]
    FS --> E["Efficiency: how well does it use its assets?"]
    FS --> P["Profitability: how much does it earn?"]
    FS --> M["Market value: what do investors pay for it?"]
    L --> L1["Current, quick, cash ratio, NWC to assets"]
    LV --> LV1["Debt ratio, debt to equity, TIE, cash coverage"]
    E --> E1["Asset, inventory, receivables, payables turnover"]
    P --> P1["Margins, ROA, ROE, ROC"]
    M --> M1["EPS, P/E, market to book, dividend yield, payout"]
```

### Key terms

| Term | Meaning |
|---|---|
| Common stock (ordinary share) | Ownership share with voting rights and a residual claim on cash flows and assets |
| Preferred stock | Share with a fixed dividend that is paid before common dividends; usually no vote |
| Primary market | Market where a firm sells **new** shares to raise money (IPO, seasoned offering) |
| Secondary market | Market where investors trade **existing** shares with each other (stock exchange) |
| Book value of equity | Shareholders' equity on the balance sheet: assets minus liabilities at accounting values |
| Market value of equity (market capitalisation) | Share price $\times$ number of shares outstanding |
| $DIV_t$ | Dividend per share expected at the end of year $t$; $DIV_1$ is **next year's** dividend |
| $r$ | Expected return required by investors (market capitalisation rate, cost of equity) |
| $g$ | Constant growth rate of dividends |
| Dividend discount model (DDM) | $P_0 = \sum_{t=1}^{\infty} DIV_t/(1+r)^t$ |
| Gordon (constant-growth) model | $P_0 = DIV_1/(r-g)$ |
| Payout ratio / plowback ratio | Share of earnings paid as dividends / retained; they sum to 1 |
| Sustainable growth rate | $g = \text{plowback ratio} \times ROE$ |
| PVGO | Present value of growth opportunities: $P_0 - EPS_1/r$ |
| Free cash flow (FCF) | Cash flow available to all investors after investment in fixed assets and working capital |
| Net working capital (NWC) | Current assets minus current liabilities |
| EBIT | Earnings before interest and taxes (operating income) |
| After-tax operating income | $EBIT \times (1 - T_c)$ = net income + after-tax interest (BMA's profitability numerator) |
| EPS | Earnings per share = net income / shares outstanding |
| DuPont decomposition | ROE = net margin $\times$ asset turnover $\times$ equity multiplier |

### Conventions used in this lesson

- **Money is in EUR.** The sample company's figures are in **EUR million**, per-share figures in EUR.
- **Time:** $P_0$ is today's price, $DIV_1$ arrives one year from now, $P_1$ is the price one year from now. Rates are annual and compounded once a year.
- **Balances:** ratios use **end-of-year balances** unless stated. BMA and many analysts use the **average** of start- and end-of-year balances (or start-of-year balances) for turnover and return ratios, because a flow over the year is compared with a stock; the lesson shows that version once and says when it matters.
- **Days:** a year has **365 days**.
- **ROA, ROC and operating margin:** BMA use **after-tax operating income** $= EBIT(1 - T_c)$ in the numerator. Many other books use **net income** for ROA and **EBIT** for the operating margin. The lesson computes both and labels them.
- **Debt ratio:** the **total debt ratio** is total liabilities / total assets (includes current liabilities). The **long-term debt ratio** uses long-term debt only. Always state which one you use.

## Stocks and stock markets

### Definition

A **stock** (share) is a unit of ownership in a corporation. Shareholders have **limited liability**: they can lose what they paid for their shares, but no more.

**Common stock** (ordinary shares):

- **Residual claim:** common shareholders are paid **last**, after employees, suppliers, lenders, the tax authority and preferred shareholders, both each year (dividends come out of what is left) and in liquidation.
- **Control:** usually one vote per share at the general meeting, which elects the board of directors. Some firms have **dual-class** shares with different voting rights.
- **Dividends** are decided by the board and are **not** a legal obligation; skipping a dividend is not a default.
- Potential gain is unlimited; dividends are paid from after-tax profit and are **not** tax-deductible for the firm.

**Preferred stock:**

- Pays a **fixed dividend** (often a percentage of par value) that must be paid **before** any common dividend; it also ranks ahead of common stock (but behind debt) in liquidation.
- Dividends are usually **cumulative**: missed preferred dividends must be paid in full before common shareholders get anything.
- Usually **no voting rights** (or only if dividends are missed); no share in growth beyond the fixed dividend.
- A preferred share without a maturity is valued as a **perpetuity**. It is legally equity, but economically it sits between debt and common equity.

**Markets:**

- **Primary market:** the firm sells **newly issued** shares and receives the cash. The first sale is the **initial public offering (IPO)**; later sales are **seasoned equity offerings (SEO)**, sometimes as a **rights issue** to existing shareholders.
- **Secondary market:** investors trade **existing** shares with each other on a stock exchange (e.g. the Budapest Stock Exchange, Deutsche Börse, NYSE) or over the counter. The firm receives **no money** from these trades, but the secondary market gives shares liquidity and a price.
- Share counts: **authorised** shares (maximum the charter allows) $\ge$ **issued** shares $\ge$ **outstanding** shares (issued minus **treasury shares** the firm has bought back). Per-share ratios use **outstanding** shares.

**Book value versus market value:**

- **Book value of equity** = total assets $-$ total liabilities at balance-sheet values = share capital (par) + additional paid-in capital + retained earnings $-$ treasury shares. It records **history**: what shareholders put in plus profits retained, at historical cost.
- **Market value of equity** (market capitalisation) = price per share $\times$ shares outstanding. It reflects investors' **forecasts** of future cash flows, including intangibles (brands, know-how, growth opportunities) that are not on the balance sheet.
- The **liquidation value** is what would be left for shareholders if the assets were sold off and debts paid; for a healthy firm market value is above it.

### Intuition

Shareholders own what is left over after everyone else is paid. That makes common stock riskier than debt or preferred stock, so investors require a higher expected return on it. Book value looks backwards (cost of what was bought); market value looks forwards (what the firm is expected to earn). A firm with valuable brands or growth prospects therefore trades well above book value.

> [!EXAMPLE] Book value and market value of Tisza Tools plc
> Tisza Tools plc (the sample company used throughout this lesson) has shareholders' equity of EUR 1,000 million on its balance sheet: common stock and paid-in capital EUR 300 million plus retained earnings EUR 700 million. It has 90 million shares outstanding, and the share price is EUR 30.
>
> **Step 1, book value per share.** $1{,}000 / 90 = 11.11$ EUR.
>
> **Step 2, market capitalisation.** $30 \times 90 = 2{,}700$ EUR million.
>
> **Step 3, compare.** Market value is $2{,}700 / 1{,}000 = 2.7$ times book value. Investors believe the firm's assets and prospects are worth much more than their historical cost.

> [!EXAMPLE] Primary or secondary market?
> - A start-up lists on the stock exchange and sells 10 million new shares to investors: **primary market** (IPO); the firm receives the cash.
> - A pension fund sells 1 million shares of an existing listed company to a hedge fund on the exchange: **secondary market**; the company receives nothing.
> - A listed bank sells new shares to its existing shareholders at a discount: **primary market** (seasoned offering, rights issue).

> [!WATCH-OUT]
> - Preferred dividends are paid **before** common dividends, but they are still **not** interest: skipping them is not a default and they are not tax-deductible.
> - "Preferred" does not mean "safer than debt". Debt ranks ahead of preferred stock.
> - Book value is not an estimate of what the shares are worth. A market-to-book ratio below 1 does not automatically mean the shares are cheap.
> - Use **outstanding** shares (not authorised or issued) for EPS, book value per share and market capitalisation.

## The dividend discount model: zero and constant growth

### Definition

**Price as present value.** An investor who buys a share today and sells it in one year receives the dividend $DIV_1$ and the price $P_1$. With expected return $r$,

$$
P_0 = \frac{DIV_1 + P_1}{1 + r}, \qquad \text{equivalently} \qquad r = \frac{DIV_1 + P_1 - P_0}{P_0}.
$$

Applying the same logic to $P_1$, $P_2$, … gives, for any horizon $H$,

$$
P_0 = \sum_{t=1}^{H} \frac{DIV_t}{(1+r)^t} + \frac{P_H}{(1+r)^H},
$$

and letting $H \to \infty$ gives the **dividend discount model (DDM)**:

$$
P_0 = \sum_{t=1}^{\infty} \frac{DIV_t}{(1+r)^t}.
$$

**Zero growth.** If the dividend is the same every year forever ($DIV_t = DIV$), the DDM is a perpetuity:

$$
P_0 = \frac{DIV}{r}.
$$

This is the usual model for **preferred stock**, and for a firm that pays out all its earnings and does not grow ($P_0 = EPS/r$).

**Constant growth (Gordon growth model).** If dividends grow at a constant rate $g$ forever, $DIV_t = DIV_1(1+g)^{t-1}$, and $r > g$, the DDM is a growing perpetuity:

$$
P_0 = \frac{DIV_1}{r - g}.
$$

If you are given the dividend **just paid**, $DIV_0$, first compute $DIV_1 = DIV_0(1 + g)$. In the Gordon model the price also grows at rate $g$: $P_t = DIV_{t+1}/(r - g) = P_0(1+g)^t$.

### Intuition

A share is worth what it pays its owners. The sale price $P_H$ is itself the value of the dividends after $H$, so it does not matter how long an investor plans to hold the share: the price is the present value of **all** future dividends. A growing dividend stream is worth more than a flat one; the closer $g$ is to $r$, the larger the price, which is why the formula only works when $g$ is clearly below $r$.

> [!EXAMPLE] One-period and two-period valuation
> A share is expected to pay $DIV_1 = 3.00$ EUR and to sell for $P_1 = 52.00$ EUR in one year. Investors require $r = 10\%$.
>
> **One period:** $P_0 = \dfrac{3.00 + 52.00}{1.10} = \dfrac{55.00}{1.10} = 50.00$ EUR.
>
> Suppose dividends grow 4% a year, so $DIV_2 = 3.12$ and the year-2 price is expected to be $P_2 = 54.08$.
>
> **Two periods:** $P_0 = \dfrac{3.00}{1.10} + \dfrac{3.12 + 54.08}{1.10^2} = 2.727 + \dfrac{57.20}{1.21} = 2.727 + 47.273 = 50.00$ EUR.
>
> The same price: the horizon does not change the value.

> [!EXAMPLE] Preferred stock (zero growth)
> A preferred share pays a fixed dividend of 5.00 EUR a year forever. Investors require 8%.
>
> $P_0 = \dfrac{DIV}{r} = \dfrac{5.00}{0.08} = 62.50$ EUR.

> [!EXAMPLE] Gordon growth model
> **(a)** Next year's dividend is $DIV_1 = 3.00$ EUR, dividends will grow at $g = 4\%$ forever, and $r = 10\%$:
>
> $P_0 = \dfrac{3.00}{0.10 - 0.04} = \dfrac{3.00}{0.06} = 50.00$ EUR. (The same share as in the first example: $P_1 = 3.12/0.06 = 52.00$.)
>
> **(b)** A company **has just paid** $DIV_0 = 2.00$ EUR; dividends will grow at 5% and $r = 11\%$.
>
> Step 1: $DIV_1 = 2.00 \times 1.05 = 2.10$ EUR.
>
> Step 2: $P_0 = \dfrac{2.10}{0.11 - 0.05} = \dfrac{2.10}{0.06} = 35.00$ EUR.

> [!WATCH-OUT]
> - The Gordon formula uses **next year's** dividend $DIV_1$. Using $DIV_0$ (the dividend just paid) understates the price by the factor $1 + g$; it is the most common exam mistake.
> - It requires $r > g$ and growth **forever**. If $g \ge r$ the formula is meaningless (negative or infinite price). Growth rates far above the long-run growth of the economy cannot last forever: use a non-constant growth model instead.
> - The price is very sensitive to $r - g$. With $DIV_1 = 3$, moving $g$ from 4% to 5% raises the price from 50 to 60 EUR.
> - Discount **dividends**, not earnings. Discounting all of $EPS$ when part of it is reinvested double-counts (the reinvestment produces the later growth).

## Estimating the expected return and the growth rate

### Definition

**Implied expected return.** Rearranging the Gordon formula gives the return that investors expect when they pay $P_0$:

$$
r = \frac{DIV_1}{P_0} + g \qquad (\text{dividend yield} + \text{growth rate}).
$$

The first term is the **dividend yield**; the second is the expected **capital gain** rate, because in the constant-growth model the price grows at $g$.

**Sustainable growth rate.** If a firm keeps its payout ratio, its ROE and its capital structure constant and issues no new shares, dividends, earnings and equity all grow at

$$
g = \text{plowback ratio} \times ROE = (1 - \text{payout ratio}) \times ROE,
$$

where the **payout ratio** is $DIV/EPS$ and the **plowback (retention) ratio** is $1 - DIV/EPS$. Strictly, ROE here is computed on **start-of-year** equity, because retained earnings add to the equity that will earn next year's return.

### Intuition

Equity grows only through retained earnings (without new share issues). If the firm keeps 60% of its earnings and earns 12% on its equity, its equity, and with it future earnings and dividends, grow by $0.6 \times 12\% = 7.2\%$ a year. The investor's return then comes from two sources: the cash dividend today and the growth of the share's value.

> [!EXAMPLE] Implied expected return
> A share sells for $P_0 = 50$ EUR, next year's dividend is expected to be $DIV_1 = 2.50$ EUR and analysts forecast long-run growth of 5% a year.
>
> $r = \dfrac{2.50}{50} + 0.05 = 0.05 + 0.05 = 0.10 = 10\%$.
>
> Half of the expected return is dividend yield (5%), half is expected price growth (5%).

> [!EXAMPLE] Sustainable growth
> **(a)** A firm earns ROE = 12% and pays out 40% of earnings. Plowback = $1 - 0.40 = 0.60$, so $g = 0.60 \times 12\% = 7.2\%$.
>
> **(b) Tisza Tools plc.** Net income EUR 225 million, dividends EUR 90 million, so payout = $90/225 = 0.40$ and plowback = 0.60. Equity was EUR 865 million at the start of the year and EUR 1,000 million at the end.
>
> - ROE on start-of-year equity: $225/865 = 26.01\%$, so $g = 0.60 \times 26.01\% = 15.61\%$.
> - Check: retained earnings $225 - 90 = 135$ raise equity from 865 to 1,000, a growth of $135/865 = 15.61\%$. The formula with start-of-year ROE matches exactly.
> - With end-of-year ROE ($225/1{,}000 = 22.5\%$) the formula gives $0.60 \times 22.5\% = 13.5\%$, a common approximation.

> [!WATCH-OUT]
> - Use $DIV_1$, not $DIV_0$, in $r = DIV_1/P_0 + g$.
> - The implied return for a **single** firm is unreliable, because $g$ is hard to estimate. BMA recommend estimating $r$ for a group of similar firms and averaging.
> - A very high current ROE (like Tisza's 26%) gives a growth rate that cannot last forever. Plugging it into the Gordon model would give a nonsense price; use a two-stage model.
> - $g = \text{plowback} \times ROE$ assumes no new shares, constant ROE and constant payout. Share issues, buy-backs or changing leverage break it.

## Non-constant (two-stage) growth

### Definition

When dividends grow fast at first and then settle to a constant long-run rate, value the share in two stages:

1. **Stage 1 (explicit forecast):** forecast each dividend $DIV_1, \dots, DIV_H$ until growth becomes constant.
2. **Horizon (terminal) price:** at the end of year $H$, use the Gordon formula with the **first dividend of the constant-growth stage**:
   $$P_H = \frac{DIV_{H+1}}{r - g}.$$
3. **Discount everything:**
   $$P_0 = \sum_{t=1}^{H} \frac{DIV_t}{(1+r)^t} + \frac{P_H}{(1+r)^H}.$$

The same idea covers a firm that pays **no dividends** for some years: the early terms are zero, and the value comes entirely from later dividends.

### Intuition

High growth cannot last forever; competition erodes the high returns that fund it. The two-stage model handles the fast-growth years one by one and summarises everything after the horizon in a single Gordon price. That horizon price is usually the largest part of the value.

> [!EXAMPLE] Two-stage dividend growth
> A share will pay $DIV_1 = 1.00$ EUR. Dividends grow 20% in each of years 2 and 3, and then 5% a year forever. Investors require $r = 12\%$.
>
> **Step 1, dividends.** $DIV_1 = 1.00$, $DIV_2 = 1.00 \times 1.20 = 1.20$, $DIV_3 = 1.20 \times 1.20 = 1.44$, $DIV_4 = 1.44 \times 1.05 = 1.512$.
>
> **Step 2, horizon price at the end of year 3.** $P_3 = \dfrac{DIV_4}{r - g} = \dfrac{1.512}{0.12 - 0.05} = \dfrac{1.512}{0.07} = 21.60$ EUR.
>
> **Step 3, present values.**
>
> | Year | Cash flow (EUR) | Discount factor $1/1.12^t$ | PV (EUR) |
> |---|---|---|---|
> | 1 | 1.00 | 0.8929 | 0.8929 |
> | 2 | 1.20 | 0.7972 | 0.9566 |
> | 3 | 1.44 | 0.7118 | 1.0250 |
> | 3 | $P_3 = 21.60$ | 0.7118 | 15.3745 |
> | **Total** | | | **18.25** |
>
> $P_0 \approx 18.25$ EUR. The horizon price contributes $15.37/18.25 = 84\%$ of the value.

> [!EXAMPLE] A firm that pays no dividend yet
> A young firm will pay its first dividend of 2.00 EUR at the end of year 4, after which dividends grow 5% a year; $r = 13\%$.
>
> **Step 1.** The Gordon price one year before the first dividend: $P_3 = \dfrac{2.00}{0.13 - 0.05} = 25.00$ EUR.
>
> **Step 2.** $P_0 = \dfrac{25.00}{1.13^3} = \dfrac{25.00}{1.4429} = 17.33$ EUR.

> [!WATCH-OUT]
> - The horizon price $P_H$ uses $DIV_{H+1}$ (the **next** dividend after the horizon), and it is discounted over $H$ years, not $H + 1$.
> - Do not apply the Gordon formula during the high-growth stage; it needs $g < r$ and constant growth.
> - Discount the horizon price together with the year-$H$ dividend: both are received at time $H$.
> - Keep 4 decimals in the discount factors and round only the final price.

## Growth opportunities (PVGO) and the P/E ratio

### Definition

A share's price can be split into the value of the current business and the value of future investments:

$$
P_0 = \frac{EPS_1}{r} + PVGO.
$$

- $EPS_1/r$ is the value of the firm if it paid out **all** earnings and did not grow (a "cash cow").
- **PVGO** (present value of growth opportunities) is the net present value of all future investments. It is **positive only if the firm reinvests at a return above** $r$ (ROE $> r$). If ROE $= r$, growth adds nothing ($PVGO = 0$); if ROE $< r$, reinvesting **destroys** value ($PVGO < 0$).

Dividing by $EPS_1$ gives the link to the **price–earnings ratio**:

$$
\frac{P_0}{EPS_1} = \frac{1}{r}\left(1 + \frac{PVGO}{EPS_1/r}\right), \qquad \frac{EPS_1}{P_0} = r\left(1 - \frac{PVGO}{P_0}\right).
$$

So a **high P/E** means investors expect valuable growth opportunities (high PVGO) and/or apply a **low** discount rate (low risk). The **earnings–price ratio** $E/P$ equals $r$ only when $PVGO = 0$.

### Intuition

Growth is not valuable in itself; **profitable** growth is. Retaining earnings costs shareholders a dividend today; it pays off only if the money earns more inside the firm than investors could earn elsewhere at the same risk.

> [!EXAMPLE] When is growth worth paying for?
> A firm expects $EPS_1 = 5.00$ EUR, pays out 40% ($DIV_1 = 2.00$, plowback 0.60) and $r = 10\%$. The no-growth value is $EPS_1/r = 5.00/0.10 = 50.00$ EUR.
>
> | ROE | $g = 0.6 \times ROE$ | $P_0 = 2.00/(0.10 - g)$ | PVGO $= P_0 - 50$ | $P_0/EPS_1$ |
> |---|---|---|---|---|
> | 12% | 7.2% | $2.00/0.028 = 71.43$ | $+21.43$ | 14.29 |
> | 10% | 6.0% | $2.00/0.040 = 50.00$ | 0 | 10.00 |
> | 8% | 4.8% | $2.00/0.052 = 38.46$ | $-11.54$ | 7.69 |
>
> All three firms grow, but only the one earning more than the 10% cost of capital creates value. Check for ROE = 12%: $E/P = 5/71.43 = 0.07 = 0.10 \times (1 - 21.43/71.43) = 0.10 \times 0.70$.

> [!EXAMPLE] PVGO from the investment opportunities directly
> Same firm, ROE = 12%. In year 1 it reinvests $0.60 \times 5.00 = 3.00$ EUR per share, which earns $0.12 \times 3.00 = 0.36$ EUR a year forever.
>
> **Step 1, NPV of the year-1 investment (valued at year 1).** $NPV_1 = -3.00 + \dfrac{0.36}{0.10} = -3.00 + 3.60 = 0.60$ EUR.
>
> **Step 2.** Each year's investment is 7.2% larger, so the NPVs form a growing perpetuity: $PVGO = \dfrac{0.60}{0.10 - 0.072} = \dfrac{0.60}{0.028} = 21.43$ EUR, the same as above.

> [!WATCH-OUT]
> - A high P/E does **not** by itself mean a share is expensive or that the firm has a high return on investment; it may reflect growth opportunities or low risk. It can also be high because current earnings are temporarily depressed.
> - Do not read $E/P$ as the expected return on a growth stock: $E/P = r$ only when PVGO = 0.
> - In the PVGO formula use **next year's** earnings $EPS_1$. Reported P/E ratios usually use **last year's** (trailing) EPS, so they differ slightly.
> - Faster growth from more plowback lowers today's dividend; it raises the price only if ROE $> r$.

## Free-cash-flow valuation

### Definition

The **free cash flow (FCF)** of a business is the cash it generates after paying for the investment it needs:

$$
FCF = \text{after-tax operating income} + \text{depreciation} - \text{investment in fixed assets} - \text{increase in working capital}.
$$

The value of the **whole business** (enterprise value, debt plus equity) is the present value of its free cash flows, discounted at the weighted average cost of capital (WACC), with a horizon value:

$$
PV = \sum_{t=1}^{H} \frac{FCF_t}{(1 + WACC)^t} + \frac{PV_H}{(1 + WACC)^H}, \qquad PV_H = \frac{FCF_{H+1}}{WACC - g}.
$$

The value of the equity is enterprise value minus debt (net of excess cash); divide by shares outstanding for a value per share. (FCF can also be defined to equity holders and discounted at $r$; BMA's version above values the whole business.)

### Intuition

Dividends are a policy choice; free cash flow is what the business could pay out to all investors if it wanted. FCF valuation is the natural method for firms that pay no or irregular dividends and for valuing a business unit. Growing firms often have **negative** FCF early on, because they invest more than they earn.

> [!EXAMPLE] Valuing a business by free cash flow
> Forecast FCF: 40, 50 and 60 EUR million in years 1–3; after year 3 FCF grows 4% a year. WACC = 9%. The firm has 300 EUR million of debt and 50 million shares.
>
> **Step 1, PV of the explicit FCF.** $\dfrac{40}{1.09} + \dfrac{50}{1.09^2} + \dfrac{60}{1.09^3} = 36.70 + 42.08 + 46.33 = 125.11$.
>
> **Step 2, horizon value at year 3.** $PV_3 = \dfrac{60 \times 1.04}{0.09 - 0.04} = \dfrac{62.4}{0.05} = 1{,}248$.
>
> **Step 3, discount it.** $1{,}248 / 1.09^3 = 1{,}248 / 1.2950 = 963.68$.
>
> **Step 4, enterprise value.** $125.11 + 963.68 = 1{,}088.80$ EUR million.
>
> **Step 5, equity.** $1{,}088.80 - 300 = 788.80$ EUR million, or $788.80/50 = 15.78$ EUR per share.
>
> Almost 89% of the value comes from the horizon value, so the long-run growth assumption matters most.

> [!WATCH-OUT]
> - Discount FCF to the whole firm at **WACC**, then subtract debt to get equity. Discounting dividends uses the cost of equity $r$. Do not mix the two.
> - The horizon value uses $FCF_{H+1} = FCF_H(1+g)$, not $FCF_H$.
> - Choose the horizon when growth has settled; a long-run $g$ above the economy's growth rate overstates value.
> - Interest is **not** subtracted from FCF to the firm; the cost of debt is already in WACC.

## Financial statements and the sample company

### Definition

Financial ratios are built from three sources:

- the **balance sheet** (statement of financial position): assets, liabilities and equity at a point in time; assets = liabilities + equity;
- the **income statement**: revenues and expenses over a period, from sales down to net income;
- **market data**: the share price and number of shares.

A **ratio** divides one figure by another, so that firms of different size, or one firm over several years, can be compared. Ratios are useful only when compared with a **benchmark**: the firm's own history (trend analysis), competitors or the industry average (cross-sectional analysis).

The five **classes** of ratios answer five questions:

| Class | Question | Typical ratios |
|---|---|---|
| Liquidity | Can the firm pay its bills in the short run? | current, quick, cash ratio, NWC to total assets |
| Leverage (solvency) | How much debt does it use and can it service it? | debt ratio, debt–equity, long-term debt ratio, times interest earned, cash coverage |
| Efficiency (activity, turnover) | How productively does it use its assets? | asset, inventory, receivables and payables turnover, days |
| Profitability | How much does it earn on sales and on capital? | margins, ROA, ROE, ROC |
| Market value | How do investors value it? | EPS, P/E, market to book, dividend yield, payout |

### Intuition

A single number says little. "The current ratio is 1.75" becomes meaningful when you know that it was 1.4 last year or that the industry average is 1.2. The ratios below all use one sample company so that you can see how they fit together.

> [!EXAMPLE] Tisza Tools plc: the sample statements
> **Balance sheet at 31 December 2025 (EUR million)**
>
> | Assets | | Liabilities and equity | |
> |---|---|---|---|
> | Cash | 60 | Accounts payable | 220 |
> | Marketable securities | 40 | Short-term debt (notes payable) | 130 |
> | Accounts receivable | 250 | Other current liabilities | 50 |
> | Inventory | 300 | **Total current liabilities** | **400** |
> | Other current assets | 50 | Long-term debt | 600 |
> | **Total current assets** | **700** | **Total liabilities** | **1,000** |
> | Net fixed assets (PP&E) | 1,300 | Common stock and paid-in capital | 300 |
> | | | Retained earnings | 700 |
> | | | **Shareholders' equity** | **1,000** |
> | **Total assets** | **2,000** | **Total liabilities and equity** | **2,000** |
>
> **Income statement for 2025 (EUR million)**
>
> | Item | Amount |
> |---|---|
> | Sales (revenue) | 2,400 |
> | Cost of goods sold (COGS) | $-1{,}500$ |
> | **Gross profit** | **900** |
> | Selling, general and administrative expenses | $-420$ |
> | Depreciation | $-120$ |
> | **EBIT (operating income)** | **360** |
> | Interest expense | $-60$ |
> | **Earnings before tax** | **300** |
> | Tax at 25% | $-75$ |
> | **Net income** | **225** |
> | Dividends | 90 |
> | Addition to retained earnings | 135 |
>
> **Other data:** 90 million shares outstanding, share price EUR 30, tax rate 25%. EBITDA = $360 + 120 = 480$. Start-of-year (1 January 2025) balances: total assets 1,800; inventory 260; receivables 230; equity 865.
>
> **Checks.** Assets $700 + 1{,}300 = 2{,}000$ = liabilities and equity $400 + 600 + 1{,}000 = 2{,}000$. Equity grew by retained earnings: $865 + 135 = 1{,}000$.

> [!EXAMPLE] After-tax operating income
> BMA's profitability ratios use after-tax operating income, the profit the firm would report if it had no debt:
>
> $EBIT \times (1 - T_c) = 360 \times 0.75 = 270$ EUR million.
>
> Equivalently: net income + after-tax interest $= 225 + 60 \times (1 - 0.25) = 225 + 45 = 270$.

> [!WATCH-OUT]
> - Balance-sheet items are **stocks** (at one date); income-statement items are **flows** (over a year). A ratio that mixes the two (turnover, ROA, ROE) depends on which balance you use: end-of-year, start-of-year or average. Be consistent and say which.
> - Accounting values are book values: they can differ greatly from market values (Tisza's equity: 1,000 book, 2,700 market).
> - Different accounting choices (depreciation method, inventory valuation, leases) change ratios without changing the business. Compare firms that use similar rules.

## Liquidity ratios

### Definition

Liquidity ratios measure the firm's ability to meet its **short-term obligations** from its liquid assets.

| Ratio | Formula |
|---|---|
| Net working capital to total assets | $\dfrac{\text{current assets} - \text{current liabilities}}{\text{total assets}}$ |
| Current ratio | $\dfrac{\text{current assets}}{\text{current liabilities}}$ |
| Quick (acid-test) ratio | $\dfrac{\text{cash} + \text{marketable securities} + \text{receivables}}{\text{current liabilities}}$ |
| Cash ratio | $\dfrac{\text{cash} + \text{marketable securities}}{\text{current liabilities}}$ |

The quick ratio leaves out **inventory** (and other current assets such as prepaid expenses), because inventory may be hard to turn into cash quickly at full value. Another common form is $(\text{current assets} - \text{inventory})/\text{current liabilities}$; it gives a slightly higher number when "other current assets" exist.

### Intuition

Current liabilities fall due within a year; current assets should turn into cash within a year. The ratios differ in **how strictly** they count liquid assets: the current ratio counts everything current, the quick ratio drops inventory, the cash ratio counts only cash. A ratio that is too low signals a risk of a cash crunch; one that is very high may mean idle, low-yielding assets.

> [!EXAMPLE] Liquidity of Tisza Tools plc
> Current assets 700, current liabilities 400, cash 60, marketable securities 40, receivables 250, total assets 2,000 (EUR million).
>
> **NWC to total assets.** $NWC = 700 - 400 = 300$, so $300/2{,}000 = 0.15$.
>
> **Current ratio.** $700/400 = 1.75$.
>
> **Quick ratio.** $(60 + 40 + 250)/400 = 350/400 = 0.875$.
>
> **Cash ratio.** $(60 + 40)/400 = 100/400 = 0.25$.
>
> **Alternative quick ratio.** $(700 - 300)/400 = 400/400 = 1.00$; it counts the 50 of other current assets as liquid.
>
> Interpretation: Tisza has 1.75 EUR of current assets per euro of short-term liabilities, but only 0.875 EUR without inventory. It relies on collecting receivables and selling inventory to pay its suppliers.

> [!EXAMPLE] How a transaction moves the current ratio
> Tisza uses 100 of cash to pay suppliers. Current assets fall to 600, current liabilities to 300: the current ratio **rises** from $700/400 = 1.75$ to $600/300 = 2.00$.
>
> If instead it borrows 100 short-term and holds the cash, the ratio **falls** to $800/500 = 1.60$. When the current ratio is above 1, equal changes to both sides move it away from (repaying) or toward (borrowing) 1. NWC is unchanged in both cases.

> [!WATCH-OUT]
> - Liquidity ratios are snapshots and can be "window-dressed" at the balance-sheet date (e.g. paying off payables just before year-end raises the current ratio).
> - A high current ratio is not automatically good: it may hide slow-moving inventory or uncollectable receivables. Check efficiency ratios too.
> - Say which quick-ratio form you use: BMA's (cash + securities + receivables) or (current assets $-$ inventory).
> - Liquid assets can be valued closer to market value than other assets, so liquidity ratios are relatively reliable; but they change quickly.

## Leverage ratios

### Definition

Leverage (financial leverage, solvency) ratios measure how much the firm is financed by **debt** and how easily it can **service** that debt.

| Ratio | Formula (convention) |
|---|---|
| Total debt ratio | $\dfrac{\text{total liabilities}}{\text{total assets}}$ (includes current liabilities) |
| Debt–equity ratio (total liabilities) | $\dfrac{\text{total liabilities}}{\text{equity}}$ |
| Long-term debt–equity ratio | $\dfrac{\text{long-term debt}}{\text{equity}}$ |
| Long-term debt ratio | $\dfrac{\text{long-term debt}}{\text{long-term debt} + \text{equity}}$ |
| Equity multiplier (leverage ratio) | $\dfrac{\text{total assets}}{\text{equity}}$ |
| Times interest earned (TIE, interest cover) | $\dfrac{EBIT}{\text{interest}}$ |
| Cash coverage ratio | $\dfrac{EBIT + \text{depreciation}}{\text{interest}}$ |

BMA include long-term **leases** with long-term debt in the long-term ratios. Some analysts use only **interest-bearing debt** (short- plus long-term debt) instead of total liabilities. Useful identities: with $D$ = total liabilities, $E$ = equity, $A = D + E$:

$$
\frac{A}{E} = 1 + \frac{D}{E} = \frac{1}{1 - D/A}.
$$

### Intuition

Debt makes equity riskier: interest must be paid whether profits are good or bad, and default can lead to bankruptcy. The **balance-sheet** ratios measure how much of the financing is debt; the **coverage** ratios (TIE, cash coverage) measure whether operating profits comfortably cover the interest bill. Cash coverage adds back depreciation because it is a non-cash expense.

> [!EXAMPLE] Leverage of Tisza Tools plc
> Total liabilities 1,000 (current 400, long-term debt 600), short-term debt 130, equity 1,000, total assets 2,000, EBIT 360, depreciation 120, interest 60 (EUR million).
>
> **Total debt ratio.** $1{,}000/2{,}000 = 0.50$: half of the assets are financed by liabilities.
>
> **Debt–equity (total liabilities).** $1{,}000/1{,}000 = 1.00$.
>
> **Long-term debt–equity.** $600/1{,}000 = 0.60$.
>
> **Interest-bearing debt to equity.** $(130 + 600)/1{,}000 = 0.73$.
>
> **Long-term debt ratio.** $600/(600 + 1{,}000) = 600/1{,}600 = 0.375$.
>
> **Equity multiplier.** $2{,}000/1{,}000 = 2.0$. Check: $1 + D/E = 1 + 1.00 = 2.0$ and $1/(1 - 0.50) = 2.0$.
>
> **Times interest earned.** $360/60 = 6.0$: operating profit covers interest six times.
>
> **Cash coverage.** $(360 + 120)/60 = 480/60 = 8.0$.

> [!EXAMPLE] From a debt ratio to the other ratios
> A firm has a total debt ratio of 0.60. Then $D/E = 0.60/0.40 = 1.5$ and the equity multiplier is $1/(1 - 0.60) = 2.5$.

> [!WATCH-OUT]
> - "Debt ratio" and "debt–equity ratio" have several versions (total liabilities, interest-bearing debt, long-term debt only). They can give very different numbers (Tisza: 1.00, 0.73, 0.60). Always state the definition.
> - Book leverage can differ from **market** leverage. Using the market value of equity (2,700), Tisza's long-term debt ratio would be $600/3{,}300 = 0.18$.
> - TIE uses **EBIT**, not net income or EBT; interest has not yet been deducted from EBIT.
> - High leverage raises ROE when the firm earns more on its assets than it pays on its debt, but it also raises risk. Higher ROE from leverage is not "better performance".

## Efficiency ratios

### Definition

Efficiency (activity, turnover) ratios measure how productively the firm uses its assets. A **turnover** compares a flow (sales or COGS) with a stock (an asset); a **days** ratio converts it into time.

| Ratio | Formula |
|---|---|
| Asset turnover | $\dfrac{\text{sales}}{\text{total assets}}$ |
| Inventory turnover | $\dfrac{\text{COGS}}{\text{inventory}}$ |
| Days in inventory | $\dfrac{\text{inventory}}{\text{COGS}/365} = \dfrac{365}{\text{inventory turnover}}$ |
| Receivables turnover | $\dfrac{\text{sales}}{\text{receivables}}$ |
| Average collection period (days sales outstanding) | $\dfrac{\text{receivables}}{\text{sales}/365} = \dfrac{365}{\text{receivables turnover}}$ |
| Payables turnover | $\dfrac{\text{COGS}}{\text{accounts payable}}$ |
| Payables period (days payables outstanding) | $\dfrac{\text{accounts payable}}{\text{COGS}/365}$ |
| Cash conversion cycle | days in inventory + collection period $-$ payables period |

Conventions: inventory and payables are compared with **COGS** (both are at cost), receivables with **sales** (they are at selling price). BMA use **start-of-year** or **average** balances in the denominators; this lesson uses end-of-year balances unless stated. Some books use **credit sales** for receivables and **purchases** for payables when those are available.

### Intuition

A firm that sells 1.2 EUR of goods for each euro of assets uses its assets harder than one that sells 0.8 EUR. Inventory sitting in the warehouse, money owed by customers and money owed to suppliers all tie up (or free up) cash. The **cash conversion cycle** is how many days, on average, the firm's cash is tied up between paying suppliers and collecting from customers.

> [!EXAMPLE] Efficiency of Tisza Tools plc
> Sales 2,400, COGS 1,500, total assets 2,000, inventory 300, receivables 250, accounts payable 220 (EUR million).
>
> **Asset turnover.** $2{,}400/2{,}000 = 1.20$.
>
> **Inventory turnover.** $1{,}500/300 = 5.0$ times a year.
>
> **Days in inventory.** $300/(1{,}500/365) = 300/4.1096 = 73.0$ days (also $365/5.0 = 73$).
>
> **Receivables turnover.** $2{,}400/250 = 9.6$ times a year.
>
> **Average collection period.** $250/(2{,}400/365) = 250/6.5753 = 38.0$ days (also $365/9.6 = 38.02$).
>
> **Payables turnover.** $1{,}500/220 = 6.82$. **Payables period:** $220/(1{,}500/365) = 220/4.1096 = 53.5$ days.
>
> **Cash conversion cycle.** $73.0 + 38.0 - 53.5 = 57.5$ days.

> [!EXAMPLE] The same ratios with average balances
> Start-of-year balances: total assets 1,800, inventory 260, receivables 230.
>
> - Average total assets $= (1{,}800 + 2{,}000)/2 = 1{,}900$; asset turnover $= 2{,}400/1{,}900 = 1.26$.
> - Average inventory $= (260 + 300)/2 = 280$; inventory turnover $= 1{,}500/280 = 5.36$; days in inventory $= 365/5.36 = 68.1$.
> - Average receivables $= (230 + 250)/2 = 240$; receivables turnover $= 2{,}400/240 = 10.0$; collection period $= 36.5$ days.
>
> For a growing firm, end-of-year balances give **lower** turnovers than average balances. The difference is why you must say which convention you use.

> [!WATCH-OUT]
> - Inventory turnover uses **COGS**, not sales: inventory is carried at cost. Using sales overstates turnover (here $2{,}400/300 = 8$ instead of 5).
> - Turnover and days move in **opposite** directions: higher inventory turnover means **fewer** days in inventory.
> - Seasonal businesses can show very different ratios depending on the balance-sheet date; averages over the year are more representative.
> - A very high asset turnover may reflect old, heavily depreciated assets rather than efficiency.

## Profitability ratios

### Definition

Profitability ratios relate profit to **sales** (margins) or to **capital** (returns).

| Ratio | Formula (BMA convention) | Common alternative |
|---|---|---|
| Gross profit margin | $\dfrac{\text{sales} - \text{COGS}}{\text{sales}}$ | |
| Operating profit margin | $\dfrac{\text{after-tax operating income}}{\text{sales}}$ | $\dfrac{EBIT}{\text{sales}}$ (pre-tax operating margin) |
| Net profit margin | $\dfrac{\text{net income}}{\text{sales}}$ | |
| Return on assets (ROA) | $\dfrac{\text{after-tax operating income}}{\text{total assets}}$ | $\dfrac{\text{net income}}{\text{total assets}}$ |
| Return on equity (ROE) | $\dfrac{\text{net income}}{\text{equity}}$ | |
| Return on capital (ROC) | $\dfrac{\text{after-tax operating income}}{\text{long-term debt} + \text{equity}}$ | |

After-tax operating income $= EBIT(1 - T_c)$ = net income + (1 $-$ tax rate) $\times$ interest. BMA use it for ROA and ROC because these measure the return on **all** capital, so the numerator should include what is paid to lenders (interest) and not depend on how the firm is financed. ROE is the return to **shareholders** only, so it uses net income.

BMA compute returns on **start-of-year** (or average) capital; this lesson uses end-of-year values unless stated.

### Intuition

Margins show how much of each euro of sales is kept as profit at each level of the income statement. Returns show how much the firm earns on the money invested in it. Comparing ROC or ROA with the cost of capital tells you whether the firm creates value: earning 16.9% on capital that costs 10% does; earning 8% does not.

> [!EXAMPLE] Profitability of Tisza Tools plc
> Sales 2,400, gross profit 900, EBIT 360, after-tax operating income 270, net income 225, total assets 2,000, long-term debt 600, equity 1,000 (EUR million).
>
> **Gross margin.** $900/2{,}400 = 37.5\%$.
>
> **Operating margin (BMA, after tax).** $270/2{,}400 = 11.25\%$. Pre-tax alternative: $EBIT/\text{sales} = 360/2{,}400 = 15.0\%$.
>
> **Net margin.** $225/2{,}400 = 9.375\% \approx 9.4\%$.
>
> **ROA (BMA).** $270/2{,}000 = 13.5\%$. Alternative with net income: $225/2{,}000 = 11.25\%$.
>
> **ROE.** $225/1{,}000 = 22.5\%$.
>
> **ROC.** $270/(600 + 1{,}000) = 270/1{,}600 = 16.875\% \approx 16.9\%$.

> [!EXAMPLE] ROE on different equity balances
> Start-of-year equity 865, end-of-year equity 1,000, net income 225.
>
> - End of year: $225/1{,}000 = 22.5\%$.
> - Average: $225/932.5 = 24.1\%$.
> - Start of year: $225/865 = 26.0\%$.
>
> Three defensible answers from the same statements; state which one you use.

> [!WATCH-OUT]
> - ROA with net income mixes the shareholders' profit with the capital of **all** investors. For a highly leveraged firm it understates the return on assets, because interest has already been deducted. That is why BMA use after-tax operating income.
> - ROE can be high because of **leverage** rather than good operations; check the DuPont breakdown and the debt ratios.
> - Margins differ naturally between industries (a supermarket has thin margins and high turnover; a software firm the opposite). Compare within an industry.
> - Accounting returns are based on **book values** and can differ from the true economic return (e.g. old assets at low book value inflate ROA).

## Market value ratios

### Definition

Market value ratios combine accounting figures with the **share price**.

| Ratio | Formula |
|---|---|
| Earnings per share (EPS) | $\dfrac{\text{net income}}{\text{shares outstanding}}$ (net income to common shareholders, after preferred dividends) |
| Price–earnings ratio (P/E) | $\dfrac{\text{share price}}{EPS}$ |
| Book value per share (BVPS) | $\dfrac{\text{shareholders' equity}}{\text{shares outstanding}}$ |
| Market-to-book ratio (P/B) | $\dfrac{\text{share price}}{\text{BVPS}} = \dfrac{\text{market value of equity}}{\text{book value of equity}}$ |
| Dividend per share (DPS) | $\dfrac{\text{dividends}}{\text{shares outstanding}}$ |
| Dividend yield | $\dfrac{DPS}{\text{share price}}$ |
| Payout ratio | $\dfrac{DPS}{EPS} = \dfrac{\text{dividends}}{\text{net income}}$ |
| Plowback (retention) ratio | $1 - \text{payout ratio}$ |

Related measures: **Tobin's q** = market value of assets / replacement cost of assets; **EV/EBITDA**, where enterprise value EV = market value of equity + debt $-$ cash.

### Intuition

These ratios show what investors are willing to pay for a firm's earnings, book equity and dividends. A high P/E or market-to-book signals that investors expect profitable growth (high PVGO, from the stock-pricing half of this topic) or see the firm as low-risk. The dividend yield is the cash part of the shareholders' return; in the Gordon model, expected return = dividend yield + $g$.

> [!EXAMPLE] Market ratios of Tisza Tools plc
> Net income 225, dividends 90, equity 1,000 (EUR million); 90 million shares; price EUR 30.
>
> **EPS.** $225/90 = 2.50$ EUR.
>
> **P/E.** $30/2.50 = 12.0$.
>
> **BVPS.** $1{,}000/90 = 11.11$ EUR. **Market to book.** $30/11.11 = 2.70$ (or $2{,}700/1{,}000$).
>
> **DPS.** $90/90 = 1.00$ EUR. **Dividend yield.** $1.00/30 = 3.33\%$.
>
> **Payout ratio.** $1.00/2.50 = 40\%$; plowback = 60%.
>
> **EV/EBITDA.** $EV = 2{,}700 + (130 + 600) - (60 + 40) = 3{,}330$; $3{,}330/480 = 6.94$.

> [!EXAMPLE] Linking the market ratios to the Gordon model
> If investors expect Tisza's dividend to grow at a steady 6% a year, the implied expected return is $r = DIV_1/P_0 + g = (1.00 \times 1.06)/30 + 0.06 = 0.0353 + 0.06 = 9.53\%$.
>
> The trailing dividend yield is 3.33%; the forward yield $DIV_1/P_0$ is 3.53%.

> [!WATCH-OUT]
> - EPS uses earnings available to **common** shareholders: subtract preferred dividends first.
> - P/E can be **trailing** (last year's EPS) or **forward** ($EPS_1$). Negative or tiny earnings make the P/E meaningless.
> - Dividend yield uses the **current price**, not the price paid by the investor or the par value.
> - A market-to-book ratio above 1 is normal for profitable firms; it does not mean the share is overpriced.

## The DuPont decomposition

### Definition

The **DuPont system** splits a return ratio into components that show **why** it is high or low.

**Three-step (textbook) form:**

$$
ROE = \frac{\text{net income}}{\text{equity}} = \underbrace{\frac{\text{net income}}{\text{sales}}}_{\text{net margin}} \times \underbrace{\frac{\text{sales}}{\text{assets}}}_{\text{asset turnover}} \times \underbrace{\frac{\text{assets}}{\text{equity}}}_{\text{equity multiplier}}.
$$

Since net margin $\times$ asset turnover $=$ net income / assets, this is also $ROE = ROA_{NI} \times \text{equity multiplier}$.

**BMA form:** ROA $=$ asset turnover $\times$ operating profit margin (both after tax), and

$$
ROE = \frac{\text{assets}}{\text{equity}} \times \frac{\text{sales}}{\text{assets}} \times \frac{\text{after-tax operating income}}{\text{sales}} \times \frac{\text{net income}}{\text{after-tax operating income}}.
$$

The first factor is the **leverage ratio**, the middle two give ROA, and the last ("debt burden") is below 1 because it measures how much of the operating income is left after interest.

```mermaid
flowchart TD
    ROE["ROE = net income / equity"] --> ROA["ROA = net income / assets"]
    ROE --> EM["Equity multiplier = assets / equity"]
    ROA --> NM["Net margin = net income / sales"]
    ROA --> AT["Asset turnover = sales / assets"]
```

### Intuition

Two firms can have the same ROE for very different reasons: one sells with high margins, one turns its assets over quickly, a third borrows heavily. The decomposition shows which lever drives the return, and so which problem to fix. A supermarket (low margin, high turnover) and a jeweller (high margin, low turnover) can earn the same ROA.

> [!EXAMPLE] DuPont analysis of Tisza Tools plc
> Net income 225, sales 2,400, assets 2,000, equity 1,000, after-tax operating income 270 (EUR million).
>
> **Three-step form.**
>
> - Net margin $= 225/2{,}400 = 0.09375$
> - Asset turnover $= 2{,}400/2{,}000 = 1.20$
> - Equity multiplier $= 2{,}000/1{,}000 = 2.00$
> - $ROE = 0.09375 \times 1.20 \times 2.00 = 0.225 = 22.5\%$, matching $225/1{,}000$.
>
> **BMA form.**
>
> - Operating margin (after tax) $= 270/2{,}400 = 0.1125$
> - ROA $= 1.20 \times 0.1125 = 0.135 = 13.5\%$
> - Debt burden $= 225/270 = 0.8333$
> - $ROE = 2.00 \times 1.20 \times 0.1125 \times 0.8333 = 0.225 = 22.5\%$.

> [!EXAMPLE] Comparing two firms with the same ROE
>
> | | Net margin | Asset turnover | Equity multiplier | ROE |
> |---|---|---|---|---|
> | Firm A (discount retailer) | 2% | 3.0 | 2.5 | $0.02 \times 3.0 \times 2.5 = 15\%$ |
> | Firm B (engineering) | 10% | 0.75 | 2.0 | $0.10 \times 0.75 \times 2.0 = 15\%$ |
>
> Same ROE, different business models: A relies on turnover and more leverage, B on margin. If A's margin fell to 1.5%, its ROE would drop to $0.015 \times 3.0 \times 2.5 = 11.25\%$.

> [!WATCH-OUT]
> - The factors must use **the same balances** (all end-of-year or all average), otherwise the product does not equal ROE exactly.
> - Raising the equity multiplier raises ROE only if the firm earns more on its assets than it pays on its debt; it also raises risk.
> - Do not mix the two forms: in the three-step form the margin is the **net** margin; in BMA's form it is the after-tax **operating** margin together with the debt-burden factor.

## Formula and cheat sheet

### Stock valuation

| Item | Formula |
|---|---|
| One period | $P_0 = (DIV_1 + P_1)/(1+r)$; $r = (DIV_1 + P_1 - P_0)/P_0$ |
| DDM | $P_0 = \sum_{t=1}^{\infty} DIV_t/(1+r)^t$; with horizon: $\sum_{t=1}^{H} DIV_t/(1+r)^t + P_H/(1+r)^H$ |
| Zero growth / preferred | $P_0 = DIV/r$ |
| Gordon | $P_0 = DIV_1/(r-g)$, $DIV_1 = DIV_0(1+g)$, needs $r > g$ |
| Implied return | $r = DIV_1/P_0 + g$ |
| Sustainable growth | $g = \text{plowback} \times ROE = (1 - \text{payout}) \times ROE$ |
| Two-stage | forecast $DIV_1..DIV_H$; $P_H = DIV_{H+1}/(r-g)$; discount both |
| PVGO | $P_0 = EPS_1/r + PVGO$; $PVGO > 0 \iff ROE > r$ |
| P/E | $P_0/EPS_1 = 1/r + PVGO/EPS_1$; $E/P = r(1 - PVGO/P_0)$ |
| FCF | $FCF$ = after-tax op. income + depreciation $-$ capex $-$ increase in NWC |
| FCF valuation | $PV = \sum FCF_t/(1+WACC)^t + PV_H/(1+WACC)^H$, $PV_H = FCF_{H+1}/(WACC - g)$; equity = PV $-$ debt |

### Ratios (end-of-year balances unless stated; 365 days)

| Class | Ratio | Formula | Tisza |
|---|---|---|---|
| Liquidity | NWC to total assets | $(CA - CL)/TA$ | 0.15 |
| | Current | $CA/CL$ | 1.75 |
| | Quick | (cash + securities + receivables) / CL | 0.875 |
| | Cash | (cash + securities) / CL | 0.25 |
| Leverage | Total debt ratio | total liabilities / TA | 0.50 |
| | Debt–equity | total liabilities / equity | 1.00 |
| | Long-term debt ratio | LTD / (LTD + equity) | 0.375 |
| | Equity multiplier | TA / equity $= 1 + D/E$ | 2.0 |
| | Times interest earned | EBIT / interest | 6.0 |
| | Cash coverage | (EBIT + depreciation) / interest | 8.0 |
| Efficiency | Asset turnover | sales / TA | 1.20 |
| | Inventory turnover; days | COGS / inventory; 365 / turnover | 5.0; 73 days |
| | Receivables turnover; days | sales / receivables; 365 / turnover | 9.6; 38.0 days |
| | Payables turnover; days | COGS / payables; 365 / turnover | 6.82; 53.5 days |
| | Cash conversion cycle | inventory days + collection days $-$ payables days | 57.5 days |
| Profitability | Gross margin | gross profit / sales | 37.5% |
| | Operating margin | $EBIT(1-T)$/sales (BMA); EBIT/sales | 11.25%; 15.0% |
| | Net margin | net income / sales | 9.375% |
| | ROA | $EBIT(1-T)$/TA (BMA); NI/TA | 13.5%; 11.25% |
| | ROE | net income / equity | 22.5% |
| | ROC | $EBIT(1-T)$/(LTD + equity) | 16.875% |
| Market | EPS | net income / shares | 2.50 EUR |
| | P/E | price / EPS | 12.0 |
| | Market to book | price / BVPS | 2.70 |
| | Dividend yield | DPS / price | 3.33% |
| | Payout | DPS / EPS | 40% |
| DuPont | ROE | net margin $\times$ asset turnover $\times$ equity multiplier | $0.09375 \times 1.2 \times 2 = 22.5\%$ |

### Quick checks

- After-tax operating income $= EBIT(1-T) =$ net income $+ (1-T)\times$ interest.
- Days $= 365/\text{turnover}$; higher turnover means fewer days.
- $A/E = 1 + D/E = 1/(1 - D/A)$.
- Gordon: price grows at $g$; expected return $=$ dividend yield $+ g$.

## How it's asked in the exam

The exam text has two parts: **stocks and stock pricing**, and **classes of financial ratios**. Expect a theory question on each and often a short calculation.

### Typical questions

1. *What is a stock? Compare common and preferred stock.* Ownership, limited liability, residual claim, voting, dividend priority, cumulative dividends, valuation of preferred stock as a perpetuity.
2. *Primary and secondary markets; book and market value.* IPO and seasoned offerings versus trading between investors; book value from the balance sheet versus price $\times$ shares.
3. *Derive the price of a share.* $P_0 = (DIV_1 + P_1)/(1+r)$, extend to the DDM, then the zero-growth and Gordon formulas; state the assumptions ($r > g$, constant growth forever).
4. *Compute a share price* with the Gordon or two-stage model, or the **implied return** $r = DIV_1/P_0 + g$, or the **sustainable growth** $g$ = plowback $\times$ ROE.
5. *Explain PVGO and the P/E ratio.* When growth adds value (ROE $> r$), why a high P/E signals growth opportunities or low risk.
6. *List the classes of financial ratios with examples.* Liquidity, leverage, efficiency, profitability, market value: what each measures and two or three formulas each.
7. *Compute ratios from a given balance sheet and income statement*, interpret them, and decompose ROE with DuPont.

### How to structure an answer

1. **Define** the concept (stock, DDM, ratio class) in one or two sentences.
2. **Write the formula** with every symbol explained, and state the convention (e.g. $DIV_1$ is next year's dividend; ROA with after-tax operating income or with net income; end-of-year or average balances).
3. **Calculate step by step**, keeping 4 decimals until the end, and give units (EUR, %, times, days).
4. **Interpret** each number: compared with what? Is it good or bad, and why?
5. **Mention limitations**: Gordon needs $r > g$; ratios depend on accounting choices and need a benchmark.

> [!EXAM-TIP]
> In a Gordon calculation, first check whether the dividend given is $DIV_0$ ("just paid") or $DIV_1$ ("next year", "expected"). If it is $DIV_0$, multiply by $(1 + g)$ before dividing by $r - g$. Write $DIV_1 = \ldots$ as a separate line so the examiner sees it.

> [!EXAM-TIP]
> When asked for "the classes of financial ratios", give each class with **the question it answers** and **two formulas**: liquidity (current, quick), leverage (debt ratio, TIE), efficiency (asset turnover, days in inventory), profitability (ROA, ROE), market (P/E, market to book). Finish with DuPont to show how they connect.

> [!EXAM-TIP]
> For ratio calculations, state the convention once at the start ("end-of-year balances, 365 days, ROA = after-tax operating income / total assets as in Brealey–Myers–Allen"). Then any reasonable convention will be accepted, and the examiner can follow your numbers.

## Summary

- A **stock** is an ownership share with limited liability. **Common stock** has votes and a residual claim; **preferred stock** has a fixed, usually cumulative dividend paid before common dividends and usually no vote. New shares are sold in the **primary market** (IPO, SEO); existing shares trade in the **secondary market**.
- **Book value** of equity is the accounting value (assets $-$ liabilities); **market value** is price $\times$ shares outstanding and reflects expected future cash flows.
- **Price = PV of expected dividends** (plus a horizon price): $P_0 = (DIV_1 + P_1)/(1+r)$, and in general the **DDM** $P_0 = \sum DIV_t/(1+r)^t$.
- **Zero growth:** $P_0 = DIV/r$ (preferred stock). **Constant growth (Gordon):** $P_0 = DIV_1/(r - g)$ with $r > g$ and $DIV_1 = DIV_0(1+g)$.
- **Implied return** $r = DIV_1/P_0 + g$ (dividend yield + growth). **Sustainable growth** $g = \text{plowback} \times ROE$.
- **Non-constant growth:** forecast dividends to a horizon, add a Gordon horizon price $P_H = DIV_{H+1}/(r - g)$, discount everything.
- $P_0 = EPS_1/r + PVGO$; growth adds value only if ROE $> r$. A high **P/E** signals valuable growth opportunities or low risk. **FCF valuation** discounts free cash flows at WACC and subtracts debt to value the equity.
- **Liquidity:** current ratio, quick ratio, cash ratio, NWC to assets. **Leverage:** debt ratio, debt–equity, long-term debt ratio, equity multiplier, times interest earned, cash coverage.
- **Efficiency:** asset, inventory (COGS-based), receivables (sales-based) and payables turnover, days $= 365/\text{turnover}$, cash conversion cycle.
- **Profitability:** gross, operating and net margin; ROA and ROC (BMA: after-tax operating income), ROE (net income). **Market:** EPS, P/E, market to book, dividend yield, payout ratio.
- **DuPont:** ROE = net margin $\times$ asset turnover $\times$ equity multiplier (Tisza: $9.375\% \times 1.2 \times 2 = 22.5\%$). Always state the convention used and compare ratios with a benchmark.
