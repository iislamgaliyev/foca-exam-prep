# Regression and time series analysis

## Overview and key terms

This topic is about **describing how one variable depends on others** and **describing how a variable changes over time**. It has two halves, and the exam asks about both.

1. **Regression analysis.** We observe pairs (or tuples) of data, for example advertising spend $x$ and sales $y$. We assume that $y$ is a function of $x$ plus a random error, choose a model (usually a straight line), **estimate** its parameters by the **method of least squares**, measure how well it fits, **test hypotheses** about the parameters and use it for **prediction**. Extensions: **non-linear** models (made linear by a transformation) and **multiple** regression with several explanatory variables.
2. **Time series analysis.** We observe one variable at equally spaced points in time (monthly sales, quarterly GDP). We split the series into **components**: a long-run **trend**, a regular **seasonal** pattern, longer **cyclical** swings and an **irregular** (random) part. We estimate the trend (moving averages or least squares), estimate the **seasonal variation** (seasonal indices or seasonal differences), remove it (**deseasonalise**) and **forecast**.

Topic 4 treats least squares from the numerical side (normal equations $A^TAx = A^Tb$). Here we take the **statistical** view: the data are a random sample, the estimates are random variables, and we ask how reliable they are.

```mermaid
flowchart TD
    D["Data"] --> Q{"What kind of data?"}
    Q -- "Pairs (x, y): y depends on x" --> R["Regression"]
    Q -- "One variable over time" --> T["Time series"]
    R --> R1["Choose model: linear, transformed, multiple"]
    R1 --> R2["Estimate by least squares"]
    R2 --> R3["Fit: R squared, standard error"]
    R3 --> R4["Tests and intervals: t, F"]
    R4 --> R5["Prediction"]
    T --> T1["Components: trend, seasonal, cyclical, irregular"]
    T1 --> T2["Trend: moving average or least squares line"]
    T2 --> T3["Seasonal indices or differences"]
    T3 --> T4["Deseasonalise and forecast"]
```

### Key terms

| Term | Meaning |
|---|---|
| Dependent variable $y$ | The variable we explain or predict (response, outcome) |
| Explanatory variable $x$ | The variable used to explain $y$ (independent variable, regressor, predictor) |
| Population regression line | $E(y \mid x) = \beta_0 + \beta_1 x$; $\beta_0, \beta_1$ are unknown parameters |
| Error term $\varepsilon$ | Random deviation of $y$ from the population line |
| Estimates $b_0, b_1$ | Values of $\beta_0, \beta_1$ computed from the sample (also written $\hat\beta_0, \hat\beta_1$) |
| Fitted value $\hat y_i$ | $\hat y_i = b_0 + b_1 x_i$, the value on the estimated line |
| Residual $e_i$ | $e_i = y_i - \hat y_i$, observed minus fitted |
| $S_{xx}, S_{xy}, S_{yy}$ | Sums of squared / cross deviations from the means |
| SST, SSR, SSE | Total, regression (explained) and error (residual) sums of squares |
| $R^2$ | Coefficient of determination, share of the variation of $y$ explained by the model |
| $s$ (standard error of estimate) | $\sqrt{SSE/(n-2)}$, typical size of a residual |
| $r$ | Pearson correlation coefficient between $x$ and $y$ |
| Multicollinearity | Strong correlation among explanatory variables in multiple regression |
| Dummy variable | A 0/1 variable that codes a qualitative feature |
| Trend $T$ | Long-run direction of a time series |
| Seasonal component $S$ | Pattern that repeats every year (or every period of fixed length) |
| Cyclical component $C$ | Longer, irregular-length up-and-down swings (business cycle) |
| Irregular component $I$ | Remaining random noise |
| Seasonal index | Multiplicative seasonal effect, e.g. 1.20 = 20% above trend |
| Seasonal difference | Additive seasonal effect, e.g. $+8$ units above trend |

### Conventions used in this lesson

- Greek letters ($\beta_0, \beta_1, \sigma$) are **population parameters**; Latin letters ($b_0, b_1, s$) are their **estimates** from the sample.
- $\hat y$ always means a **fitted / predicted** value; $e_i = y_i - \hat y_i$ (observed minus fitted).
- $SSR$ means the **regression** (explained) sum of squares and $SSE$ the **error** (residual) sum of squares. Some books use the opposite letters (SSR = "sum of squared residuals"); always say which you mean.
- Tests use significance level $\alpha = 0.05$ unless stated otherwise; $t_{\alpha/2,\,df}$ is the upper $\alpha/2$ critical value of the $t$ distribution.
- In time series, time is coded $t = 1, 2, \dots, n$. Seasonal **indices** are normalised so that their **mean is 1** (they sum to the number of seasons); seasonal **differences** are normalised so that they **sum to 0**.

## The simple linear regression model

### Definition

The **simple linear regression model** says that each observation is a straight-line function of $x$ plus a random error:

$$
y_i = \beta_0 + \beta_1 x_i + \varepsilon_i, \qquad i = 1, \dots, n .
$$

- $\beta_0$ is the **intercept**: the expected value of $y$ when $x = 0$.
- $\beta_1$ is the **slope**: the expected change in $y$ when $x$ increases by one unit.
- $\varepsilon_i$ is the **error term**: everything that affects $y$ apart from $x$ (other factors, measurement error, pure randomness).

The **classical assumptions** (Gauss–Markov assumptions plus normality):

1. **Linearity:** $E(\varepsilon_i) = 0$, so $E(y_i \mid x_i) = \beta_0 + \beta_1 x_i$; the mean of $y$ lies on a straight line.
2. **Constant variance (homoscedasticity):** $\operatorname{Var}(\varepsilon_i) = \sigma^2$ for every $i$.
3. **Independence:** the errors are uncorrelated with each other (no autocorrelation).
4. **$x$ is fixed** (non-random) or at least uncorrelated with the error, and not all $x_i$ are equal.
5. **Normality:** $\varepsilon_i \sim N(0, \sigma^2)$. This is needed only for exact $t$ and $F$ tests in small samples.

Under assumptions 1–4 the least squares estimators are **BLUE** (Best Linear Unbiased Estimators): among all linear unbiased estimators they have the smallest variance (**Gauss–Markov theorem**).

### Intuition

Think of a cloud of points. The model says there is a "true" line through the middle of the cloud, and the points scatter around it randomly with the same spread everywhere. We never see the true line; we only see the points. Regression estimates the true line from the points, and statistics tells us how uncertain that estimate is.

```mermaid
flowchart LR
    X["x (fixed)"] --> M["Systematic part: beta0 + beta1 x"]
    M --> Y["Observed y"]
    E["Random error epsilon ~ N(0, sigma^2)"] --> Y
```

Regression describes **association**, not necessarily **causation**. A strong relation between ice-cream sales and drowning does not mean ice cream causes drowning; both depend on temperature.

> [!EXAMPLE] Reading a regression model
> A shop estimates $\widehat{\text{sales}} = 1.7 + 1.5 \cdot \text{advertising}$, with sales and advertising in thousand EUR.
>
> - **Slope 1.5:** one extra thousand EUR of advertising goes with, on average, 1.5 thousand EUR more sales.
> - **Intercept 1.7:** predicted sales with zero advertising are 1.7 thousand EUR. This is meaningful only if $x = 0$ is inside (or near) the observed range of $x$.
> - **Error term:** two months with the same advertising will still have different sales, because of weather, competitors, holidays and so on.

> [!EXAMPLE] Which assumption is violated?
> - Residuals fan out (small for small $x$, large for large $x$): **heteroscedasticity**, assumption 2 fails.
> - Monthly data where a positive residual is usually followed by another positive residual: **autocorrelation**, assumption 3 fails. Typical for time series.
> - Points follow a clear curve around the line: **linearity** fails; try a non-linear model.

> [!WATCH-OUT]
> - Do not confuse $\beta_1$ (unknown, fixed population value) with $b_1$ (an estimate that changes from sample to sample).
> - "Linear" in "linear regression" means linear **in the parameters**. $y = \beta_0 + \beta_1 x^2 + \varepsilon$ is still a linear regression model.
> - The intercept often has no practical meaning (e.g. house price for a house of 0 m²). Do not interpret it outside the data range.
> - Regression of $y$ on $x$ is **not** the same line as regression of $x$ on $y$, unless all points lie exactly on a line.

## The method of least squares

### Definition

The **method of least squares** (OLS, ordinary least squares) chooses $b_0$ and $b_1$ to minimise the **sum of squared residuals**:

$$
Q(b_0, b_1) = \sum_{i=1}^n \left(y_i - b_0 - b_1 x_i\right)^2 \to \min .
$$

Setting both partial derivatives to zero gives the **normal equations**

$$
\sum y_i = n b_0 + b_1 \sum x_i, \qquad \sum x_i y_i = b_0 \sum x_i + b_1 \sum x_i^2 ,
$$

whose solution is

$$
b_1 = \frac{S_{xy}}{S_{xx}} = \frac{\sum (x_i - \bar x)(y_i - \bar y)}{\sum (x_i - \bar x)^2}, \qquad b_0 = \bar y - b_1 \bar x .
$$

Useful shortcut forms of the sums:

$$
S_{xx} = \sum x_i^2 - \frac{(\sum x_i)^2}{n}, \qquad S_{xy} = \sum x_i y_i - \frac{\sum x_i \sum y_i}{n}, \qquad S_{yy} = \sum y_i^2 - \frac{(\sum y_i)^2}{n}.
$$

Equivalently $b_1 = \dfrac{n\sum x_iy_i - \sum x_i\sum y_i}{n\sum x_i^2 - (\sum x_i)^2}$.

### Intuition

- Squares make positive and negative residuals count equally and punish large misses strongly; the objective is a smooth bowl, so calculus gives a unique minimum (as long as not all $x_i$ are equal).
- $b_1 = S_{xy}/S_{xx}$ is the **sample covariance of $x$ and $y$ divided by the sample variance of $x$**.
- $b_0 = \bar y - b_1\bar x$ means the fitted line always passes through the **centre of gravity** $(\bar x, \bar y)$.
- Properties of the OLS fit: $\sum e_i = 0$, $\sum x_i e_i = 0$, and the mean of the fitted values equals $\bar y$.

> [!EXAMPLE] Fitting the advertising line step by step
> Five months of data (thousand EUR):
>
> | Month | $x_i$ (advertising) | $y_i$ (sales) | $x_i - \bar x$ | $y_i - \bar y$ | $(x_i-\bar x)^2$ | $(x_i-\bar x)(y_i-\bar y)$ | $(y_i-\bar y)^2$ |
> |---|---|---|---|---|---|---|---|
> | 1 | 1 | 3 | $-2$ | $-3.2$ | 4 | 6.4 | 10.24 |
> | 2 | 2 | 5 | $-1$ | $-1.2$ | 1 | 1.2 | 1.44 |
> | 3 | 3 | 6 | 0 | $-0.2$ | 0 | 0 | 0.04 |
> | 4 | 4 | 8 | 1 | 1.8 | 1 | 1.8 | 3.24 |
> | 5 | 5 | 9 | 2 | 2.8 | 4 | 5.6 | 7.84 |
> | **Sum** | 15 | 31 | 0 | 0 | **10** | **15** | **22.8** |
>
> **Step 1, means.** $\bar x = 15/5 = 3$, $\bar y = 31/5 = 6.2$.
>
> **Step 2, sums of deviations.** $S_{xx} = 10$, $S_{xy} = 15$, $S_{yy} = 22.8$.
>
> **Step 3, slope.** $b_1 = S_{xy}/S_{xx} = 15/10 = 1.5$.
>
> **Step 4, intercept.** $b_0 = \bar y - b_1\bar x = 6.2 - 1.5 \cdot 3 = 1.7$.
>
> **Result:** $\hat y = 1.7 + 1.5x$.
>
> **Check with the shortcut formula:** $\sum x_iy_i = 3 + 10 + 18 + 32 + 45 = 108$, $\sum x_i^2 = 55$, so $b_1 = \dfrac{5 \cdot 108 - 15 \cdot 31}{5 \cdot 55 - 15^2} = \dfrac{540 - 465}{275 - 225} = \dfrac{75}{50} = 1.5$. Same answer.

> [!EXAMPLE] Residuals of the advertising line
>
> | $x_i$ | $y_i$ | $\hat y_i = 1.7 + 1.5x_i$ | $e_i = y_i - \hat y_i$ | $e_i^2$ |
> |---|---|---|---|---|
> | 1 | 3 | 3.2 | $-0.2$ | 0.04 |
> | 2 | 5 | 4.7 | $0.3$ | 0.09 |
> | 3 | 6 | 6.2 | $-0.2$ | 0.04 |
> | 4 | 8 | 7.7 | $0.3$ | 0.09 |
> | 5 | 9 | 9.2 | $-0.2$ | 0.04 |
>
> $\sum e_i = 0$ and $\sum x_ie_i = -0.2 + 0.6 - 0.6 + 1.2 - 1.0 = 0$, as the theory requires. $SSE = \sum e_i^2 = 0.30$. No other line gives a smaller sum of squared residuals for these data.

> [!WATCH-OUT]
> - The residual is **observed minus fitted**, $y_i - \hat y_i$. Swapping the sign does not change $SSE$ but does change the interpretation (a positive residual means the point lies **above** the line).
> - In the shortcut formula, $\sum x_i^2 \ne (\sum x_i)^2$. Here $55$ versus $225$.
> - Do not round $\bar x$, $\bar y$ or $b_1$ too early; rounding errors grow quickly in $b_0$.
> - If all $x_i$ are equal, $S_{xx} = 0$ and the slope is undefined: you cannot learn a slope without variation in $x$.

## Goodness of fit: sums of squares, R² and correlation

### Definition

The total variation of $y$ splits into an explained and an unexplained part (**variance decomposition**):

$$
\underbrace{\sum (y_i - \bar y)^2}_{SST} = \underbrace{\sum (\hat y_i - \bar y)^2}_{SSR} + \underbrace{\sum (y_i - \hat y_i)^2}_{SSE}.
$$

In simple regression $SST = S_{yy}$ and $SSR = b_1 S_{xy} = b_1^2 S_{xx}$.

- **Coefficient of determination:** $R^2 = \dfrac{SSR}{SST} = 1 - \dfrac{SSE}{SST}$, with $0 \le R^2 \le 1$.
- **Standard error of estimate** (residual standard error): $s = \sqrt{\dfrac{SSE}{n-2}}$. It estimates $\sigma$. We divide by $n - 2$ because two parameters were estimated.
- **Pearson correlation coefficient:** $r = \dfrac{S_{xy}}{\sqrt{S_{xx}S_{yy}}}$, $-1 \le r \le 1$. In simple regression $R^2 = r^2$ and $r$ has the same sign as $b_1$. Also $b_1 = r \cdot s_y / s_x$.

### Intuition

- $SST$ is how much $y$ varies around its mean if we ignore $x$. $SSE$ is how much it still varies around the line. $R^2$ says what fraction of the variation the line "explains".
- $s$ is in the units of $y$: roughly, a typical point lies about $s$ away from the line, and about 95% of points lie within $\pm 2s$ (if errors are normal).
- $r$ measures the strength and direction of a **linear** relationship. $r = 0$ means no *linear* relationship; a strong curved relationship can still have $r \approx 0$.

> [!EXAMPLE] Fit statistics of the advertising line
> From the previous section: $S_{xx} = 10$, $S_{xy} = 15$, $S_{yy} = 22.8$, $b_1 = 1.5$, $SSE = 0.30$, $n = 5$.
>
> **Step 1, SST.** $SST = S_{yy} = 22.8$.
>
> **Step 2, SSR.** $SSR = b_1S_{xy} = 1.5 \cdot 15 = 22.5$. Check: $SSR + SSE = 22.5 + 0.3 = 22.8 = SST$.
>
> **Step 3, $R^2$.** $R^2 = 22.5/22.8 = 0.9868$. About 98.7% of the variation of sales is explained by advertising.
>
> **Step 4, standard error.** $s = \sqrt{0.30/(5-2)} = \sqrt{0.1} = 0.3162$ thousand EUR.
>
> **Step 5, correlation.** $r = \dfrac{15}{\sqrt{10 \cdot 22.8}} = \dfrac{15}{\sqrt{228}} = \dfrac{15}{15.0997} = 0.9934$. Check: $r^2 = 0.9868 = R^2$.

> [!EXAMPLE] Getting r from R² and the slope
> A regression of fuel consumption on car age gives $R^2 = 0.81$ and a negative slope. Then $r = -\sqrt{0.81} = -0.9$: a strong negative linear relationship.

> [!WATCH-OUT]
> - A high $R^2$ does not prove the model is correct (a curve can have a high $R^2$ for a line) or that $x$ causes $y$.
> - $R^2$ always increases when variables are added in multiple regression; use **adjusted $R^2$** to compare models of different size.
> - $R^2$ values of models with **different dependent variables** (e.g. $y$ versus $\ln y$) are not comparable.
> - $s$ uses $n - 2$, not $n$ or $n - 1$, in simple regression. In multiple regression with $k$ regressors it is $n - k - 1$.
> - $r$ takes its sign from $b_1$. Taking $\sqrt{R^2}$ always gives a positive number; attach the sign yourself.

## Parameter estimation and hypothesis tests

### Definition

$b_0$ and $b_1$ are random variables (they change from sample to sample). Under the assumptions they are **unbiased**, $E(b_1) = \beta_1$, $E(b_0) = \beta_0$, with **standard errors**

$$
SE(b_1) = \frac{s}{\sqrt{S_{xx}}}, \qquad SE(b_0) = s\sqrt{\frac{1}{n} + \frac{\bar x^2}{S_{xx}}} .
$$

**$t$-test for the slope.** To test whether $x$ has a linear effect on $y$:

$$
H_0: \beta_1 = 0 \quad \text{vs.} \quad H_1: \beta_1 \ne 0, \qquad t = \frac{b_1 - 0}{SE(b_1)} \sim t_{n-2} \text{ under } H_0 .
$$

Reject $H_0$ if $\lvert t\rvert > t_{\alpha/2,\,n-2}$ (or if the $p$-value $< \alpha$). The same recipe tests $H_0: \beta_1 = \beta_1^*$ for any value $\beta_1^*$, using $t = (b_1 - \beta_1^*)/SE(b_1)$, and tests $\beta_0$ with $SE(b_0)$.

**Confidence interval for the slope:** $b_1 \pm t_{\alpha/2,\,n-2}\cdot SE(b_1)$.

**$F$-test (ANOVA)** for the whole model:

| Source | SS | df | MS | F |
|---|---|---|---|---|
| Regression | $SSR$ | $1$ | $MSR = SSR/1$ | $F = MSR/MSE$ |
| Error | $SSE$ | $n-2$ | $MSE = SSE/(n-2) = s^2$ | |
| Total | $SST$ | $n-1$ | | |

Under $H_0: \beta_1 = 0$, $F \sim F_{1,\,n-2}$. In **simple** regression $F = t^2$, so both tests always give the same decision. Testing $H_0: \rho = 0$ for the correlation with $t = r\sqrt{n-2}/\sqrt{1-r^2}$ also gives the same $t$.

### Intuition

The $t$ statistic counts how many standard errors $b_1$ is away from zero. If the true slope were 0, an estimate many standard errors away would be very unlikely, so we conclude the slope is real. $SE(b_1)$ is small when the residuals are small ($s$ small) and when $x$ is spread out ($S_{xx}$ large): a wide range of $x$ pins down the slope better.

> [!EXAMPLE] Testing the advertising slope
> Data: $n = 5$, $b_1 = 1.5$, $s = 0.3162$, $S_{xx} = 10$, $\bar x = 3$.
>
> **Step 1, standard error.** $SE(b_1) = 0.3162/\sqrt{10} = 0.1$.
>
> **Step 2, hypotheses.** $H_0: \beta_1 = 0$, $H_1: \beta_1 \ne 0$, $\alpha = 0.05$, $df = n - 2 = 3$.
>
> **Step 3, test statistic.** $t = 1.5/0.1 = 15$.
>
> **Step 4, critical value.** $t_{0.025,\,3} = 3.182$.
>
> **Step 5, decision.** $\lvert 15\rvert > 3.182$, reject $H_0$: advertising has a significant linear effect on sales.
>
> **Step 6, 95% confidence interval.** $1.5 \pm 3.182 \cdot 0.1 = 1.5 \pm 0.318$, so $[1.182,\ 1.818]$. We are 95% confident that one extra thousand EUR of advertising raises expected sales by between 1.18 and 1.82 thousand EUR. The interval does not contain 0, matching the test.
>
> **Intercept:** $SE(b_0) = 0.3162\sqrt{1/5 + 9/10} = 0.3162 \cdot 1.0488 = 0.3317$, so $t = 1.7/0.3317 = 5.13 > 3.182$; the intercept is also significant.

> [!EXAMPLE] The ANOVA table and the F-test
>
> | Source | SS | df | MS | F |
> |---|---|---|---|---|
> | Regression | 22.5 | 1 | 22.5 | $22.5/0.1 = 225$ |
> | Error | 0.3 | 3 | 0.1 | |
> | Total | 22.8 | 4 | | |
>
> $F = 225 = 15^2 = t^2$. The critical value is $F_{0.05;\,1,\,3} = 10.13 = 3.182^2$. Since $225 > 10.13$, reject $H_0$, the same decision as the $t$-test.

> [!WATCH-OUT]
> - Use $n - 2$ degrees of freedom in simple regression, not $n - 1$.
> - "Not rejecting $H_0$" does not prove $\beta_1 = 0$; the sample may simply be too small.
> - Statistical significance is not practical importance: with huge $n$ a tiny slope can be "significant".
> - The $F$-test is always one-sided (reject for large $F$), while the $t$-test for $\beta_1 \ne 0$ is two-sided. $F = t^2$ holds only in simple regression.
> - Tests rely on the assumptions (especially independence and constant variance); with autocorrelated time series data the standard errors are usually too small.

## Prediction and residual analysis

### Definition

For a new value $x_0$ the **point prediction** is $\hat y_0 = b_0 + b_1x_0$. Two different intervals answer two different questions:

- **Confidence interval for the mean response** $E(y \mid x_0)$ (the average $y$ of all units with $x = x_0$):
$$
\hat y_0 \pm t_{\alpha/2,\,n-2}\; s\sqrt{\frac{1}{n} + \frac{(x_0 - \bar x)^2}{S_{xx}}} .
$$
- **Prediction interval for one new observation** $y_0$:
$$
\hat y_0 \pm t_{\alpha/2,\,n-2}\; s\sqrt{1 + \frac{1}{n} + \frac{(x_0 - \bar x)^2}{S_{xx}}} .
$$

**Residual analysis** checks the assumptions by plotting residuals $e_i$ against $\hat y_i$ (or $x_i$, or time). A good model leaves a patternless horizontal band around 0.

### Intuition

- The mean response interval only has to cover the uncertainty of the **line**. The prediction interval must also cover the **scatter of a single point** around the line (the extra "1 +"), so it is always wider.
- Both intervals are narrowest at $x_0 = \bar x$ and widen as $x_0$ moves away from the centre. Far outside the data (**extrapolation**) the formulas assume the line continues, which may not be true.

> [!EXAMPLE] Predicting sales for advertising of 6
> $\hat y = 1.7 + 1.5x$, $n = 5$, $\bar x = 3$, $S_{xx} = 10$, $s = 0.3162$, $t_{0.025,3} = 3.182$, $x_0 = 6$.
>
> **Step 1, point prediction.** $\hat y_0 = 1.7 + 1.5 \cdot 6 = 10.7$.
>
> **Step 2, the distance term.** $\frac{1}{n} + \frac{(x_0 - \bar x)^2}{S_{xx}} = 0.2 + \frac{9}{10} = 1.1$.
>
> **Step 3, mean response.** Standard error $0.3162\sqrt{1.1} = 0.3317$; half-width $3.182 \cdot 0.3317 = 1.055$; interval $[9.64,\ 11.76]$.
>
> **Step 4, single new month.** Standard error $0.3162\sqrt{1 + 1.1} = 0.3162 \cdot 1.4491 = 0.4583$; half-width $3.182 \cdot 0.4583 = 1.458$; interval $[9.24,\ 12.16]$.
>
> The prediction interval is wider. Note also that $x_0 = 6$ lies outside the observed range 1 to 5, so this is a (mild) extrapolation.

> [!EXAMPLE] Reading residual plots
>
> | Pattern in the residual plot | Diagnosis | Remedy |
> |---|---|---|
> | Random band around 0 | Assumptions plausible | None |
> | U-shape or arch | Non-linearity | Transform, add $x^2$ |
> | Funnel (spread grows with $\hat y$) | Heteroscedasticity | Transform $y$ (e.g. $\ln y$), weighted least squares |
> | Runs of same-sign residuals over time | Autocorrelation | Time series methods, Durbin–Watson test |
> | One point far away | Outlier / influential point | Check the data; report with and without it |

> [!WATCH-OUT]
> - Do not use the mean response interval when the question asks about **one** new observation; you will understate the uncertainty.
> - The intervals widen with $(x_0 - \bar x)^2$; extrapolation far from $\bar x$ is risky even when the formula gives a number.
> - A single influential point (extreme $x$) can change the slope a lot. Least squares is sensitive to outliers because errors are squared.

## Non-linear regression models

### Definition

Many relationships are curved. If a model can be turned into a linear one by **transforming** $x$ and/or $y$, we fit a straight line to the transformed data with ordinary least squares and then transform back.

| Model | Linearised form | Regress | Back-transform |
|---|---|---|---|
| Exponential $y = a\,e^{bx}$ | $\ln y = \ln a + bx$ | $\ln y$ on $x$ | $a = e^{b_0}$, $b = b_1$ |
| Exponential $y = a\,b^{x}$ | $\ln y = \ln a + x\ln b$ | $\ln y$ on $x$ | $a = e^{b_0}$, $b = e^{b_1}$ |
| Power $y = a\,x^{b}$ | $\ln y = \ln a + b\ln x$ | $\ln y$ on $\ln x$ | $a = e^{b_0}$, $b = b_1$ |
| Logarithmic $y = a + b\ln x$ | already linear in $\ln x$ | $y$ on $\ln x$ | none |
| Reciprocal (hyperbolic) $y = a + \dfrac{b}{x}$ | linear in $1/x$ | $y$ on $1/x$ | none |
| Polynomial $y = b_0 + b_1x + b_2x^2$ | linear in parameters | multiple regression on $x, x^2$ | none |

**Interpretation:**

- Exponential $y = a\,b^x$: each unit increase of $x$ multiplies $y$ by $b$; the growth rate is $(b - 1)\cdot 100\%$. With $y = ae^{cx}$ the growth factor is $e^{c}$ ($\approx 1 + c$ for small $c$).
- Power $y = a\,x^b$: $b$ is the **elasticity**: a 1% increase in $x$ gives approximately a $b$% change in $y$.
- Logarithmic: a 1% increase in $x$ changes $y$ by about $b/100$ units; returns diminish.
- Reciprocal: $y \to a$ as $x \to \infty$ (saturation level, e.g. average cost).
- Quadratic: a turning point (maximum or minimum) at $x = -b_1/(2b_2)$.

Models that cannot be linearised (e.g. the logistic curve $y = \dfrac{K}{1 + e^{a - bx}}$ with unknown $K$) require **iterative non-linear least squares** (Gauss–Newton), which needs starting values.

### Intuition

Logarithms turn multiplication into addition and powers into products, so constant **percentage** growth becomes a straight line on a log scale. Choose the model from the shape of the scatter plot and from economic meaning (constant growth rate → exponential; constant elasticity → power; saturation → reciprocal or logistic).

> [!EXAMPLE] Fitting an exponential growth model
> Data: $x = 0, 1, 2, 3$ and $y = 2, 3.9, 8.1, 16$. The values roughly double each step, so try $y = a\,e^{bx}$.
>
> **Step 1, transform.** $z = \ln y$: $0.6931,\ 1.3610,\ 2.0919,\ 2.7726$.
>
> **Step 2, fit a line to $(x, z)$.** $\bar x = 1.5$, $S_{xx} = 5$, $\bar z = 6.9186/4 = 1.7296$.
> $S_{xz} = (-1.5)(0.6931) + (-0.5)(1.3610) + (0.5)(2.0919) + (1.5)(2.7726) = 3.4846$ (deviations from $\bar x$ sum to zero, so $\bar z$ drops out).
> $b_1 = 3.4846/5 = 0.6969$, $b_0 = 1.7296 - 0.6969 \cdot 1.5 = 0.6843$.
>
> **Step 3, back-transform.** $a = e^{0.6843} = 1.982$, $b = 0.6969$, so $\hat y = 1.982\,e^{0.6969x}$. Growth factor per unit of $x$: $e^{0.6969} = 2.008$, i.e. about **100.8% growth** per step (doubling).
>
> **Step 4, predict at $x = 4$.** $\hat y = 1.982\,e^{0.6969 \cdot 4} = e^{0.6843 + 2.7877} = e^{3.4720} = 32.2$.

> [!EXAMPLE] A power model and its elasticity
> Data $x = 1, 2, 4, 8$ and $y = 3, 5.2, 9.1, 15.8$. Regressing $\ln y$ on $\ln x$ gives $b_1 = 0.800$, $b_0 = 1.0973$, so $a = e^{1.0973} = 2.996$ and $\hat y \approx 3.0\,x^{0.8}$.
>
> Interpretation: the elasticity is 0.8, so a 10% increase in $x$ raises $y$ by about 8% (exactly $1.1^{0.8} - 1 = 7.9\%$).

> [!EXAMPLE] Quadratic and reciprocal models
> - $\hat y = 5 + 4x - 0.5x^2$: turning point at $x = -4/(2 \cdot (-0.5)) = 4$, maximum $\hat y = 5 + 16 - 8 = 13$.
> - Average cost $\hat y = 2 + 8/x$ (thousand units): at $x = 4$, $\hat y = 4$; as output grows the average cost approaches the floor of 2.
> - $\hat y = 10 + 6\ln x$: doubling $x$ adds $6\ln 2 = 4.16$ to $y$, whatever the starting value.

> [!WATCH-OUT]
> - Least squares is done on the **transformed** scale, so it minimises $\sum (\ln y_i - \widehat{\ln y_i})^2$, not $\sum (y_i - \hat y_i)^2$. $e^{\widehat{\ln y}}$ estimates the **median**, not the mean, of $y$ (it is biased low).
> - $R^2$ of the log model is about $\ln y$ and cannot be compared directly with $R^2$ of a linear model for $y$.
> - Logarithms need $y > 0$ (and $x > 0$ for the power model).
> - The error enters **multiplicatively** in $y = ae^{bx}\varepsilon$; the transformed model assumes constant variance of $\ln y$, i.e. errors proportional to the level.
> - Polynomials of high degree fit the sample well but extrapolate wildly.

## Multiple linear regression

### Definition

With $k$ explanatory variables:

$$
y_i = \beta_0 + \beta_1 x_{i1} + \beta_2 x_{i2} + \dots + \beta_k x_{ik} + \varepsilon_i .
$$

In **matrix form** $y = X\beta + \varepsilon$, where $X$ is the $n \times (k+1)$ design matrix with a first column of ones. Least squares gives

$$
b = (X^TX)^{-1}X^Ty ,
$$

which is the solution of the normal equations $X^TX\,b = X^Ty$ (the same equations as in topic 4). It requires that the columns of $X$ are linearly independent (no perfect multicollinearity) and $n > k + 1$.

**Interpretation of a coefficient:** $b_j$ is the estimated change in $y$ when $x_j$ increases by one unit **while all other explanatory variables are held constant** (*ceteris paribus*).

For $k = 2$ there is a shortcut using sums of deviations:

$$
b_1 = \frac{S_{1y}S_{22} - S_{2y}S_{12}}{S_{11}S_{22} - S_{12}^2}, \qquad b_2 = \frac{S_{2y}S_{11} - S_{1y}S_{12}}{S_{11}S_{22} - S_{12}^2}, \qquad b_0 = \bar y - b_1\bar x_1 - b_2\bar x_2 ,
$$

where $S_{jl} = \sum (x_{ij} - \bar x_j)(x_{il} - \bar x_l)$ and $S_{jy} = \sum (x_{ij} - \bar x_j)(y_i - \bar y)$.

### Intuition

In simple regression a slope picks up the effect of $x$ **and** of everything correlated with $x$. Multiple regression separates the effects: it asks how $y$ changes with $x_1$ among observations that have the same $x_2$. Geometrically we fit a **plane** (or hyperplane) instead of a line.

> [!EXAMPLE] Two explanatory variables by hand
> Sales $y$ (thousand EUR) of five shops, advertising $x_1$ and number of sales staff $x_2$:
>
> | Shop | $x_1$ | $x_2$ | $y$ |
> |---|---|---|---|
> | 1 | 1 | 2 | 7 |
> | 2 | 2 | 1 | 9 |
> | 3 | 3 | 3 | 12 |
> | 4 | 4 | 5 | 17 |
> | 5 | 5 | 4 | 17 |
>
> **Step 1, means.** $\bar x_1 = 3$, $\bar x_2 = 3$, $\bar y = 62/5 = 12.4$.
>
> **Step 2, deviation sums.** $S_{11} = 10$, $S_{22} = 10$, $S_{12} = 8$, $S_{1y} = 28$, $S_{2y} = 26$, $S_{yy} = 83.2$.
>
> **Step 3, slopes.** Denominator $10 \cdot 10 - 8^2 = 36$.
> $b_1 = \dfrac{28 \cdot 10 - 26 \cdot 8}{36} = \dfrac{280 - 208}{36} = 2$, $\quad b_2 = \dfrac{26 \cdot 10 - 28 \cdot 8}{36} = \dfrac{260 - 224}{36} = 1$.
>
> **Step 4, intercept.** $b_0 = 12.4 - 2 \cdot 3 - 1 \cdot 3 = 3.4$.
>
> **Result:** $\hat y = 3.4 + 2x_1 + 1x_2$. Holding staff fixed, one more thousand EUR of advertising goes with 2 thousand EUR more sales; holding advertising fixed, one more employee goes with 1 thousand EUR more sales.
>
> **Matrix check.** $X^TX = \begin{pmatrix} 5 & 15 & 15 \\ 15 & 55 & 53 \\ 15 & 53 & 55 \end{pmatrix}$, $X^Ty = \begin{pmatrix} 62 \\ 214 \\ 212 \end{pmatrix}$, and indeed $X^TX \begin{pmatrix} 3.4 \\ 2 \\ 1 \end{pmatrix} = \begin{pmatrix} 17 + 30 + 15 \\ 51 + 110 + 53 \\ 51 + 106 + 55 \end{pmatrix} = \begin{pmatrix} 62 \\ 214 \\ 212 \end{pmatrix}$.
>
> **Prediction** for a shop with $x_1 = 6$, $x_2 = 5$: $\hat y = 3.4 + 12 + 5 = 20.4$.

> [!WATCH-OUT]
> - A multiple regression coefficient is a **partial** effect. It usually differs from the slope of a simple regression of $y$ on that variable alone (here a simple regression of $y$ on $x_1$ gives $28/10 = 2.8$, because $x_1$ also "carries" the effect of the correlated $x_2$).
> - Coefficients are in the units of their variables; a bigger coefficient does not mean a more important variable.
> - $X^TX$ must be invertible: no variable may be an exact linear combination of the others.

## Multiple regression: fit, tests, multicollinearity and dummies

### Definition

- **$R^2 = 1 - SSE/SST$** never decreases when a variable is added.
- **Adjusted $R^2$** penalises extra variables:
$$
\bar R^2 = 1 - \frac{SSE/(n-k-1)}{SST/(n-1)} = 1 - (1 - R^2)\frac{n-1}{n-k-1} .
$$
- **Standard error of estimate:** $s = \sqrt{SSE/(n-k-1)}$.
- **Overall $F$-test:** $H_0: \beta_1 = \beta_2 = \dots = \beta_k = 0$ (the model explains nothing) vs. $H_1$: at least one $\beta_j \ne 0$.
$$
F = \frac{SSR/k}{SSE/(n-k-1)} = \frac{R^2/k}{(1-R^2)/(n-k-1)} \sim F_{k,\,n-k-1}.
$$
- **Individual $t$-tests:** $t_j = b_j / SE(b_j) \sim t_{n-k-1}$, with $SE(b_j) = s\sqrt{[(X^TX)^{-1}]_{jj}}$.
- **Multicollinearity:** strong correlation among the $x$ variables. It does not bias the coefficients but **inflates their standard errors**. Symptoms: significant $F$ but insignificant individual $t$-tests, coefficients with unexpected signs, estimates that change a lot when a variable is dropped. Measured by the **variance inflation factor** $VIF_j = 1/(1 - R_j^2)$, where $R_j^2$ comes from regressing $x_j$ on the other $x$'s; $VIF > 10$ (some books 5) signals a problem.
- **Dummy variables** code qualitative variables with 0/1. A variable with $m$ categories needs $m - 1$ dummies; the omitted category is the **reference**. Using all $m$ dummies together with the intercept makes $X^TX$ singular (the **dummy variable trap**).

### Intuition

Adjusted $R^2$ rises only if a new variable improves the fit by more than you would expect by chance. The $F$-test asks "is the model useful at all?"; the $t$-tests ask "is this variable useful given the others?". When two regressors move together, the data cannot tell which one deserves the credit, so each coefficient is uncertain even though together they explain a lot.

> [!EXAMPLE] Tests for the shop model
> Continue with $\hat y = 3.4 + 2x_1 + x_2$, $n = 5$, $k = 2$.
>
> **Step 1, residuals.** Fitted values $7.4, 8.4, 12.4, 16.4, 17.4$; residuals $-0.4, 0.6, -0.4, 0.6, -0.4$; $SSE = 1.2$.
>
> **Step 2, decomposition.** $SST = 83.2$, $SSR = 83.2 - 1.2 = 82$.
>
> **Step 3, fit.** $R^2 = 82/83.2 = 0.9856$; $\bar R^2 = 1 - \dfrac{1.2/2}{83.2/4} = 1 - \dfrac{0.6}{20.8} = 0.9712$; $s = \sqrt{0.6} = 0.775$.
>
> **Step 4, overall F-test.** $F = \dfrac{82/2}{1.2/2} = \dfrac{41}{0.6} = 68.33$. Critical value $F_{0.05;\,2,\,2} = 19.00$. Reject $H_0$: the model is useful.
>
> **Step 5, t-tests.** The diagonal of $(X^TX)^{-1}$ is $(6/5,\ 5/18,\ 5/18)$, so $SE(b_1) = SE(b_2) = \sqrt{0.6 \cdot 5/18} = 0.408$.
> $t_1 = 2/0.408 = 4.90$, $t_2 = 1/0.408 = 2.45$, critical value $t_{0.025,\,2} = 4.303$.
> $x_1$ is significant, $x_2$ is not (at 5%), even though the overall $F$ is huge.
>
> **Step 6, multicollinearity.** $r_{12} = S_{12}/\sqrt{S_{11}S_{22}} = 8/10 = 0.8$, so $VIF = 1/(1 - 0.64) = 2.78$. Moderate collinearity plus a tiny sample widens the standard errors.

> [!EXAMPLE] A dummy variable
> Monthly salary (hundred EUR) is modelled as $\widehat{\text{salary}} = 30 + 2\cdot\text{experience} + 5\cdot D$, where $D = 1$ for employees with a degree and $D = 0$ otherwise.
>
> - Without a degree: $\widehat{\text{salary}} = 30 + 2\cdot\text{experience}$.
> - With a degree: $\widehat{\text{salary}} = 35 + 2\cdot\text{experience}$.
>
> The dummy shifts the intercept: at the same experience, graduates earn 5 hundred EUR more on average. For quarterly seasonality you would use **three** dummies $Q_2, Q_3, Q_4$, with $Q_1$ as reference.

> [!WATCH-OUT]
> - Adding any variable, even pure noise, raises $R^2$. Compare models with $\bar R^2$ (or AIC/BIC), not $R^2$.
> - $\bar R^2$ can be negative and is not a "proportion of explained variance".
> - Degrees of freedom are $n - k - 1$, where $k$ counts the regressors **without** the intercept.
> - Do not drop a variable just because its $t$-test is insignificant when multicollinearity is present; theory matters too.
> - Never include a dummy for **every** category together with the intercept.

## Time series: components and decomposition models

### Definition

A **time series** is a sequence of observations $y_1, y_2, \dots, y_n$ of one variable at equally spaced times. Classical decomposition assumes four components:

- **Trend ($T$):** long-run upward or downward movement (population growth, technology).
- **Seasonal ($S$):** a pattern with a fixed period (12 months, 4 quarters, 7 days) caused by climate, holidays, habits.
- **Cyclical ($C$):** longer waves of varying length (several years), e.g. the business cycle. With short series it is usually merged with the trend.
- **Irregular / random ($I$, $\varepsilon$):** unpredictable remainder.

Two ways of combining them:

$$
\text{Additive: } y_t = T_t + S_t + C_t + I_t, \qquad \text{Multiplicative: } y_t = T_t \cdot S_t \cdot C_t \cdot I_t .
$$

- **Additive model:** the seasonal swings have a **constant size** in units (e.g. always about 8 units above trend in Q3). Seasonal effects are **seasonal differences** summing to 0 over a year.
- **Multiplicative model:** the seasonal swings are a **constant percentage** of the trend, so they grow as the trend grows. Seasonal effects are **seasonal indices** averaging 1 (100%).

### Intuition

Look at the plot. If the peaks and troughs keep the same height while the level rises, use additive. If the swings widen as the level rises (a typical sales series), use multiplicative. Taking logarithms turns a multiplicative model into an additive one.

```mermaid
flowchart TD
    Y["Observed series y_t"] --> MA["Estimate trend (centred moving average or least squares)"]
    MA --> SI["Remove trend: y/T (multiplicative) or y - T (additive)"]
    SI --> AV["Average by season and normalise"]
    AV --> DS["Deseasonalise: y/S or y - S"]
    DS --> TR["Fit trend line to the adjusted series"]
    TR --> FC["Forecast: T times S or T plus S"]
```

> [!EXAMPLE] Choosing the model
> Ice-cream sales (thousand units) by quarter:
>
> | Year | Q1 | Q2 | Q3 | Q4 |
> |---|---|---|---|---|
> | 1 | 10 | 20 | 30 | 12 |
> | 2 | 20 | 40 | 60 | 24 |
>
> In year 1 the gap between Q3 and Q1 is 20, in year 2 it is 40: the swings double as the level doubles, and each quarter is a fixed share of its year (Q3 is always 30/72 of the annual total). This is a **multiplicative** pattern. If instead year 2 were $20, 30, 40, 22$ (same gaps as year 1), an additive model would fit.

> [!WATCH-OUT]
> - Seasonal (fixed period, within a year) and cyclical (variable length, several years) are different components. Do not call a 5-year business cycle "seasonal".
> - In the multiplicative model only the trend is in the units of $y$; $S$, $C$ and $I$ are unitless factors around 1.
> - Ordinary regression tests assume independent errors; time series residuals are often autocorrelated, so treat $t$-tests on trend lines with caution.

## Trend estimation with moving averages

### Definition

A **moving average** of length $m$ replaces each value by the average of $m$ consecutive values. It smooths out irregular movements and, if $m$ equals the seasonal period, removes the seasonal pattern too.

- **Odd length** ($m = 3, 5, 7, 12+1, \dots$): the average is centred on the middle observation, e.g. $\bar y_t = (y_{t-1} + y_t + y_{t+1})/3$.
- **Even length** (quarterly $m = 4$, monthly $m = 12$): the simple average falls **between** two time points, so we take the average of two neighbouring averages, the **centred moving average** (CMA). For quarterly data:
$$
\text{CMA}_t = \frac{\tfrac12 y_{t-2} + y_{t-1} + y_t + y_{t+1} + \tfrac12 y_{t+2}}{4}.
$$

A moving average of length $m$ loses $(m-1)/2$ values at each end (odd $m$) or $m/2$ values at each end (centred, even $m$).

### Intuition

Averaging over one full season cycle means every season appears exactly once in each average (with the two half-weights in the CMA together counting as one full quarter), so the seasonal ups and downs cancel and what remains is the trend (plus cycle).

> [!EXAMPLE] A 3-term moving average
> Annual sales: $10, 14, 12, 16, 18, 15, 20$.
>
> | $t$ | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
> |---|---|---|---|---|---|---|---|
> | $y_t$ | 10 | 14 | 12 | 16 | 18 | 15 | 20 |
> | 3-term MA | – | 12 | 14 | 15.33 | 16.33 | 17.67 | – |
>
> For example at $t = 2$: $(10 + 14 + 12)/3 = 12$; at $t = 4$: $(12 + 16 + 18)/3 = 15.33$. The zig-zag disappears and a steady upward trend is visible. The first and last values are lost.

> [!EXAMPLE] Centred 4-quarter moving average
> Quarterly sales over three years (this series is used in the rest of the lesson):
>
> | $t$ | Year–Q | $y_t$ | 4-quarter MA (between rows) | CMA$_t$ |
> |---|---|---|---|---|
> | 1 | 1–Q1 | 20 | | – |
> | 2 | 1–Q2 | 32 | | – |
> | | | | 29.0 | |
> | 3 | 1–Q3 | 40 | | 29.50 |
> | | | | 30.0 | |
> | 4 | 1–Q4 | 24 | | 30.50 |
> | | | | 31.0 | |
> | 5 | 2–Q1 | 24 | | 31.75 |
> | | | | 32.5 | |
> | 6 | 2–Q2 | 36 | | 33.00 |
> | | | | 33.5 | |
> | 7 | 2–Q3 | 46 | | 34.00 |
> | | | | 34.5 | |
> | 8 | 2–Q4 | 28 | | 35.25 |
> | | | | 36.0 | |
> | 9 | 3–Q1 | 28 | | 36.50 |
> | | | | 37.0 | |
> | 10 | 3–Q2 | 42 | | 37.50 |
> | | | | 38.0 | |
> | 11 | 3–Q3 | 50 | | – |
> | 12 | 3–Q4 | 32 | | – |
>
> **Step 1.** First 4-quarter average: $(20 + 32 + 40 + 24)/4 = 29$, centred between $t = 2$ and $t = 3$. Next: $(32 + 40 + 24 + 24)/4 = 30$, between $t = 3$ and $t = 4$.
>
> **Step 2.** Centre them: $\text{CMA}_3 = (29 + 30)/2 = 29.5$.
>
> **Check with the weighted formula:** $\text{CMA}_3 = (\tfrac12 \cdot 20 + 32 + 40 + 24 + \tfrac12 \cdot 24)/4 = 118/4 = 29.5$.
>
> Two values are lost at each end, so we have CMAs for $t = 3, \dots, 10$.

> [!WATCH-OUT]
> - With an even period, a plain 4-term average is not attached to any quarter. Forgetting to centre it shifts the trend by half a period and distorts the seasonal estimates.
> - A moving average cannot be extended into the future by itself, so it is not a forecasting tool for the trend; use a fitted trend line for forecasts.
> - A moving average of the wrong length leaves part of the seasonal pattern in the smoothed series.

## Trend estimation by least squares

### Definition

The **analytic trend** fits a function of time by least squares, with time coded $t = 1, 2, \dots, n$:

$$
\hat T_t = b_0 + b_1 t, \qquad b_1 = \frac{\sum t y_t - n\bar t\,\bar y}{\sum t^2 - n\bar t^2}, \qquad b_0 = \bar y - b_1\bar t .
$$

With $t = 1, \dots, n$: $\sum t = \dfrac{n(n+1)}{2}$, $\sum t^2 = \dfrac{n(n+1)(2n+1)}{6}$, $\bar t = \dfrac{n+1}{2}$.

Other trend shapes: **exponential trend** $\hat T_t = a\,b^t$ (constant growth rate, fitted by regressing $\ln y_t$ on $t$) and **quadratic trend** $b_0 + b_1t + b_2t^2$.

An alternative coding is **centred time** ($t = -2, -1, 0, 1, 2$ for odd $n$), which makes $\sum t = 0$, so $b_0 = \bar y$ and $b_1 = \sum ty_t/\sum t^2$. The fitted values are the same; only the meaning of $b_0$ changes.

### Intuition

The trend line is just simple regression with $x = t$. The slope $b_1$ is the average change per period; the intercept is the trend value at $t = 0$ (one period before the first observation). Forecasting means plugging in a future $t$.

> [!EXAMPLE] Linear trend of annual data
> Annual sales: $12, 15, 17, 20, 21$ for $t = 1, \dots, 5$.
>
> **Step 1, means.** $\bar t = 3$, $\bar y = 85/5 = 17$.
>
> **Step 2, sums.** $S_{tt} = 4 + 1 + 0 + 1 + 4 = 10$. $S_{ty} = (-2)(-5) + (-1)(-2) + 0 + (1)(3) + (2)(4) = 23$.
>
> **Step 3, coefficients.** $b_1 = 23/10 = 2.3$, $b_0 = 17 - 2.3 \cdot 3 = 10.1$. So $\hat T_t = 10.1 + 2.3t$: sales grow by 2.3 units per year on average.
>
> **Step 4, forecast.** Year 6: $\hat T_6 = 10.1 + 2.3 \cdot 6 = 23.9$.
>
> **Centred coding check:** with $t' = -2, \dots, 2$, $b_0' = \bar y = 17$ and $b_1' = 23/10 = 2.3$; year 6 is $t' = 3$, giving $17 + 6.9 = 23.9$. Same forecast.

> [!EXAMPLE] Trend of the quarterly series
> For the 12 quarters above ($t = 1, \dots, 12$): $\sum t = 78$, $\sum t^2 = 650$, $\sum y_t = 402$, $\sum ty_t = 2788$.
>
> $b_1 = \dfrac{12 \cdot 2788 - 78 \cdot 402}{12 \cdot 650 - 78^2} = \dfrac{33456 - 31356}{7800 - 6084} = \dfrac{2100}{1716} = 1.2238$, $\quad b_0 = 33.5 - 1.2238 \cdot 6.5 = 25.545$.
>
> $\hat T_t = 25.545 + 1.2238\,t$. The data cover whole years, so the seasonal ups and downs roughly balance out and do not tilt the line. Trend values for next year: $\hat T_{13} = 41.45$, $\hat T_{14} = 42.68$, $\hat T_{15} = 43.90$, $\hat T_{16} = 45.13$.

> [!WATCH-OUT]
> - Keep the time coding consistent: if you fitted with $t = 1..n$, the next period is $t = n + 1$, not $t = 1$ of a new year.
> - Fit the trend on **whole seasonal cycles** (or on deseasonalised data); otherwise extra peaks at one end tilt the line.
> - A linear trend implies a constant **absolute** increase; if growth is a constant **percentage**, use an exponential trend.
> - Long-range trend forecasts assume the past pattern continues; uncertainty grows quickly with the horizon.

## Seasonal variation: indices, deseasonalising and forecasting

### Definition

**Ratio-to-moving-average method (multiplicative model):**

1. Compute the centred moving average $\text{CMA}_t$ (trend–cycle estimate).
2. Compute the **seasonal–irregular ratios** $y_t/\text{CMA}_t$.
3. Average the ratios for each season (mean or median) → **raw seasonal indices**.
4. **Normalise** so they average 1: $S_j = \text{raw}_j \cdot \dfrac{L}{\sum \text{raw}}$, where $L$ is the number of seasons (4 or 12).

**Additive model (seasonal differences):** use $y_t - \text{CMA}_t$, average by season, then subtract the mean of the raw differences so that they **sum to 0**: $D_j = \text{raw}_j - \frac{1}{L}\sum \text{raw}$.

**Deseasonalising** (seasonal adjustment): $y_t / S_j$ (multiplicative) or $y_t - D_j$ (additive).

**Forecasting:** $\hat y_t = \hat T_t \cdot S_j$ (multiplicative) or $\hat y_t = \hat T_t + D_j$ (additive), where $j$ is the season of $t$.

### Intuition

Dividing by the moving average removes the trend and leaves "season × noise"; averaging the same quarter over several years cancels the noise and leaves the season. Normalising makes sure the seasonal effects cancel over a full year, so they shift sales between quarters without changing the annual total. A seasonal index of 1.35 means "35% above trend"; a seasonal difference of $+11.25$ means "11.25 units above trend".

> [!EXAMPLE] Seasonal indices (multiplicative) for the quarterly series
> **Step 1–2, ratios** $y_t/\text{CMA}_t$:
>
> | Quarter | Year 1 | Year 2 | Year 3 | Raw index (mean) | Normalised $S_j$ |
> |---|---|---|---|---|---|
> | Q1 | – | $24/31.75 = 0.7559$ | $28/36.5 = 0.7671$ | 0.7615 | **0.7592** |
> | Q2 | – | $36/33 = 1.0909$ | $42/37.5 = 1.1200$ | 1.1055 | **1.1021** |
> | Q3 | $40/29.5 = 1.3559$ | $46/34 = 1.3529$ | – | 1.3544 | **1.3504** |
> | Q4 | $24/30.5 = 0.7869$ | $28/35.25 = 0.7943$ | – | 0.7906 | **0.7882** |
> | Sum | | | | 4.0120 | 4.0000 |
>
> **Step 3–4, normalise.** The raw indices sum to $4.0120$, not 4, so multiply each by $4/4.0120 = 0.99701$: e.g. $S_1 = 0.7615 \cdot 0.99701 = 0.7592$.
>
> **Interpretation:** Q1 sales are about 24% below trend, Q3 sales about 35% above trend.
>
> **Deseasonalise** year 1: $20/0.7592 = 26.34$, $32/1.1021 = 29.03$, $40/1.3504 = 29.62$, $24/0.7882 = 30.45$. The adjusted series rises smoothly; the seasonal pattern is gone.

> [!EXAMPLE] Seasonal differences (additive) for the same series
> $y_t - \text{CMA}_t$: Q1: $-7.75, -8.5$ (mean $-8.125$); Q2: $3.0, 4.5$ (mean $3.75$); Q3: $10.5, 12.0$ (mean $11.25$); Q4: $-6.5, -7.25$ (mean $-6.875$).
>
> Sum of raw differences: $-8.125 + 3.75 + 11.25 - 6.875 = 0$, so here no correction is needed (in general subtract the mean of the raw differences from each).
>
> Deseasonalised Q1 of year 1: $20 - (-8.125) = 28.125$.

> [!EXAMPLE] Forecasting year 4
> Trend $\hat T_t = 25.545 + 1.2238t$ from the previous section.
>
> | $t$ | Quarter | $\hat T_t$ | Multiplicative $\hat T_t \cdot S_j$ | Additive $\hat T_t + D_j$ |
> |---|---|---|---|---|
> | 13 | Q1 | 41.45 | $41.45 \cdot 0.7592 = 31.47$ | $41.45 - 8.125 = 33.33$ |
> | 14 | Q2 | 42.68 | $42.68 \cdot 1.1021 = 47.04$ | $42.68 + 3.75 = 46.43$ |
> | 15 | Q3 | 43.90 | $43.90 \cdot 1.3504 = 59.28$ | $43.90 + 11.25 = 55.15$ |
> | 16 | Q4 | 45.13 | $45.13 \cdot 0.7882 = 35.57$ | $45.13 - 6.875 = 38.25$ |
>
> The multiplicative forecasts have larger swings because the seasonal effect grows with the trend. Since the seasonal gaps in the data widen over time (Q3 minus Q1: 20, 22, 22), the multiplicative model is the more natural choice here.

> [!WATCH-OUT]
> - Always **normalise**: indices must average 1 (sum to 4 for quarters, 12 for months); differences must sum to 0. Otherwise the deseasonalised annual total changes.
> - Use the right operation: **divide** by indices, **subtract** differences. Multiplying by the index when deseasonalising is a classic mistake.
> - Match the index to the quarter of the forecast period ($t = 13$ is Q1 when $t = 1$ is Q1).
> - Some textbooks express indices in percent (75.9 instead of 0.759) and normalise to a sum of 400; the method is the same.

## Formula and cheat sheet

### Simple linear regression

| Item | Formula |
|---|---|
| Model | $y_i = \beta_0 + \beta_1x_i + \varepsilon_i$, $\varepsilon_i \sim N(0, \sigma^2)$ independent |
| Sums | $S_{xx} = \sum x^2 - (\sum x)^2/n$, $S_{xy} = \sum xy - \sum x\sum y/n$, $S_{yy} = \sum y^2 - (\sum y)^2/n$ |
| OLS | $b_1 = S_{xy}/S_{xx}$, $b_0 = \bar y - b_1\bar x$ |
| Fitted / residual | $\hat y_i = b_0 + b_1x_i$, $e_i = y_i - \hat y_i$, $\sum e_i = 0$ |
| Decomposition | $SST = SSR + SSE$; $SST = S_{yy}$, $SSR = b_1S_{xy}$ |
| $R^2$ | $SSR/SST = 1 - SSE/SST = r^2$ |
| Correlation | $r = S_{xy}/\sqrt{S_{xx}S_{yy}}$, sign of $b_1$ |
| Std. error of estimate | $s = \sqrt{SSE/(n-2)}$ |
| $SE(b_1)$, $SE(b_0)$ | $s/\sqrt{S_{xx}}$, $\; s\sqrt{1/n + \bar x^2/S_{xx}}$ |
| $t$-test | $t = b_1/SE(b_1)$, $df = n - 2$ |
| CI for slope | $b_1 \pm t_{\alpha/2,\,n-2}\,SE(b_1)$ |
| $F$-test | $F = MSR/MSE = SSR/(SSE/(n-2)) = t^2$, $df = (1, n-2)$ |
| Mean response CI | $\hat y_0 \pm t\,s\sqrt{1/n + (x_0-\bar x)^2/S_{xx}}$ |
| Prediction interval | $\hat y_0 \pm t\,s\sqrt{1 + 1/n + (x_0-\bar x)^2/S_{xx}}$ |

### Non-linear models

| Model | Regress | Meaning |
|---|---|---|
| $y = ab^x$ | $\ln y$ on $x$ | growth factor $b$, rate $(b-1)\cdot100\%$ |
| $y = ax^b$ | $\ln y$ on $\ln x$ | elasticity $b$ |
| $y = a + b\ln x$ | $y$ on $\ln x$ | diminishing returns |
| $y = a + b/x$ | $y$ on $1/x$ | saturation at $a$ |
| $y = b_0 + b_1x + b_2x^2$ | $y$ on $x, x^2$ | turning point $-b_1/(2b_2)$ |

### Multiple regression

| Item | Formula |
|---|---|
| Estimator | $b = (X^TX)^{-1}X^Ty$ |
| Interpretation | $b_j$: effect of $x_j$ ceteris paribus |
| $s$ | $\sqrt{SSE/(n-k-1)}$ |
| Adjusted $R^2$ | $1 - (1-R^2)\dfrac{n-1}{n-k-1}$ |
| Overall $F$ | $\dfrac{SSR/k}{SSE/(n-k-1)} = \dfrac{R^2/k}{(1-R^2)/(n-k-1)}$, $df = (k, n-k-1)$ |
| $t$-test | $b_j/SE(b_j)$, $df = n-k-1$, $SE(b_j) = s\sqrt{[(X^TX)^{-1}]_{jj}}$ |
| VIF | $1/(1-R_j^2)$; above 10 (or 5) is a warning |
| Dummies | $m$ categories → $m - 1$ dummies |

### Time series

| Item | Formula |
|---|---|
| Additive | $y = T + S + C + I$; differences sum to 0 |
| Multiplicative | $y = T \cdot S \cdot C \cdot I$; indices average 1 |
| Quarterly CMA | $(\tfrac12y_{t-2} + y_{t-1} + y_t + y_{t+1} + \tfrac12y_{t+2})/4$ |
| Linear trend | $\hat T_t = b_0 + b_1t$, $t = 1..n$, $\bar t = (n+1)/2$ |
| Raw index | mean of $y_t/\text{CMA}_t$ per season |
| Normalise | $S_j = \text{raw}_j \cdot L/\sum\text{raw}$; $D_j = \text{raw}_j - \overline{\text{raw}}$ |
| Deseasonalise | $y_t/S_j$ or $y_t - D_j$ |
| Forecast | $\hat T_t \cdot S_j$ or $\hat T_t + D_j$ |

### Critical values used in this lesson ($\alpha = 0.05$)

$t_{0.025,2} = 4.303$, $t_{0.025,3} = 3.182$, $F_{0.05;1,3} = 10.13$, $F_{0.05;2,2} = 19.00$.

## How it's asked in the exam

The exam text lists five items; expect a theory question from one half and often a short calculation.

### Typical questions

1. *Describe the simple linear regression model and its assumptions.* Model equation, meaning of $\beta_0, \beta_1, \varepsilon$, the classical assumptions, Gauss–Markov (BLUE).
2. *Explain the method of least squares and derive the estimators.* Objective $\sum (y_i - b_0 - b_1x_i)^2$, partial derivatives, normal equations, $b_1 = S_{xy}/S_{xx}$, $b_0 = \bar y - b_1\bar x$, properties of residuals.
3. *Compute the regression line, $R^2$ and $r$* for 4–6 data points, and interpret the slope.
4. *How do you test the significance of the slope?* Hypotheses, $t = b_1/SE(b_1)$ with $n - 2$ df, confidence interval, $F$-test and ANOVA table, $F = t^2$.
5. *Non-linear regression:* which models can be linearised and how; interpret the parameters of exponential and power models; the caveats of transformation.
6. *Multiple regression:* matrix form, $b = (X^TX)^{-1}X^Ty$, ceteris paribus interpretation, adjusted $R^2$, overall $F$-test, multicollinearity, dummy variables.
7. *Time series:* components, additive vs. multiplicative model, moving averages (centred for even periods), least squares trend, seasonal indices or differences, deseasonalising, forecasting.

### How to structure an answer

1. **Write the model** with all symbols defined and say which notation you use ($\hat y$, $e_i$, SSR vs. SSE).
2. **State the method** (least squares objective, normal equations, the formulas).
3. **State assumptions and properties** (unbiasedness, BLUE, $\sum e_i = 0$, the line passes through $(\bar x, \bar y)$).
4. **Give a short numeric example** with a table of sums.
5. **Interpret** every number in words and units, and mention limitations (extrapolation, causation, multicollinearity, autocorrelation).

> [!EXAM-TIP]
> In a calculation, lay out a table with columns $x$, $y$, $x - \bar x$, $y - \bar y$, products and squares. Then check: deviations sum to 0, residuals sum to 0, and $SSR + SSE = SST$. These checks catch most arithmetic slips.

> [!EXAM-TIP]
> When you interpret a multiple regression coefficient, always say "**holding the other variables constant**". When you interpret $R^2$, say "**percentage of the variation of $y$ explained by the model**", not "percentage of points on the line".

> [!EXAM-TIP]
> For seasonal decomposition, state the model you use (additive or multiplicative) and why, then the four steps: centred moving average, ratios (or differences), average and normalise, deseasonalise/forecast. Say explicitly that the indices are normalised to average 1 (or the differences to sum 0).

## Summary

- The **simple linear regression model** is $y = \beta_0 + \beta_1x + \varepsilon$ with errors of mean 0, constant variance, independent (and normal for exact tests).
- **Least squares** minimises $\sum e_i^2$ and gives $b_1 = S_{xy}/S_{xx}$, $b_0 = \bar y - b_1\bar x$; the line passes through $(\bar x, \bar y)$ and residuals sum to 0. Under the assumptions the estimators are **BLUE**.
- **Fit:** $SST = SSR + SSE$, $R^2 = SSR/SST = r^2$, standard error of estimate $s = \sqrt{SSE/(n-2)}$.
- **Inference:** $t = b_1/SE(b_1)$ with $n - 2$ df and $SE(b_1) = s/\sqrt{S_{xx}}$; CI $b_1 \pm t\cdot SE(b_1)$; $F = MSR/MSE = t^2$ in simple regression.
- **Prediction:** the interval for a single new value is wider than the interval for the mean response, and both widen away from $\bar x$.
- **Non-linear models** (exponential, power, logarithmic, reciprocal, polynomial) are fitted by transforming to a linear form; the fit is optimal on the transformed scale, and back-transformed log predictions estimate the median.
- **Multiple regression:** $b = (X^TX)^{-1}X^Ty$, coefficients are ceteris paribus effects, use adjusted $R^2$ and the overall $F$-test, watch for **multicollinearity** (inflated standard errors, VIF), code categories with $m - 1$ **dummies**.
- **Time series** = trend + seasonal + cyclical + irregular, combined additively (constant swings) or multiplicatively (swings proportional to the level).
- **Trend** via centred moving averages (smoothing) or a least squares line in $t = 1..n$ (forecasting).
- **Seasonal variation:** ratios $y/\text{CMA}$ averaged and normalised to mean 1 (indices), or differences $y - \text{CMA}$ normalised to sum 0; deseasonalise by dividing / subtracting; forecast $\hat T \cdot S$ or $\hat T + D$.
