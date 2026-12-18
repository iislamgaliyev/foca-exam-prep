# Hypothesis testing

## Overview and key terms

A **statistical hypothesis test** is a rule for deciding, from a random sample, whether the data give enough evidence against a claim about a population. The claim is never proved or disproved with certainty. Instead we control the probability of making the wrong decision.

Every test in this lesson follows the same five steps:

1. State the **null hypothesis** $H_0$ and the **alternative hypothesis** $H_1$.
2. Choose the **significance level** $\alpha$ (usually 0.05).
3. Compute a **test statistic** from the sample. Its distribution is known *if $H_0$ is true*.
4. Find the **critical region** (or the **p-value**).
5. **Decide**: reject $H_0$ if the statistic falls in the critical region (equivalently, if $p \le \alpha$); otherwise do not reject $H_0$. Then state the conclusion in plain words.

The exam text groups the tests into four families, and this lesson follows that order:

| Family | Tests in this lesson |
|---|---|
| Parametric, one sample | $z$-test and $t$-test for a mean, $z$-test for a proportion, $\chi^2$-test for a variance |
| Parametric, two samples | two-sample $z$-test, pooled and Welch $t$-tests, paired $t$-test, $F$-test for variances |
| Non-parametric (small and large samples) | sign test, Wilcoxon signed-rank test, Mann–Whitney $U$ test, $\chi^2$ goodness-of-fit and independence tests |
| Several independent samples | one-way ANOVA ($F$-test), Kruskal–Wallis test |

### Key terms

| Term | Meaning |
|---|---|
| Null hypothesis $H_0$ | The "no effect / no difference" claim; always contains an equality, e.g. $\mu = 500$ |
| Alternative $H_1$ | What we look for evidence of, e.g. $\mu \ne 500$, $\mu > 500$ or $\mu < 500$ |
| Two-sided test | $H_1$ is "$\ne$"; the critical region is split between both tails |
| One-sided test | $H_1$ is "$>$" (right-tailed) or "$<$" (left-tailed); one tail only |
| Significance level $\alpha$ | The probability of a type I error that we accept, e.g. 0.05 |
| Type I error | Rejecting $H_0$ when it is true; probability $\alpha$ |
| Type II error | Not rejecting $H_0$ when it is false; probability $\beta$ |
| Power | $1 - \beta$: the probability of rejecting a false $H_0$ |
| Test statistic | A function of the sample whose distribution under $H_0$ is known ($Z$, $T$, $\chi^2$, $F$, $U$, …) |
| Critical value | The boundary of the critical region, read from a table |
| Critical (rejection) region | The set of statistic values for which we reject $H_0$ |
| p-value | The probability, assuming $H_0$, of a result at least as extreme as the one observed |
| Degrees of freedom (df) | The parameter of the $t$, $\chi^2$ and $F$ distributions |
| Parametric test | Assumes a distribution family (usually normal) and tests its parameters |
| Non-parametric test | Makes weaker assumptions; often works with signs, ranks or counts |

### Conventions used in this lesson

- The sample variance is $s^2 = \frac{1}{n-1}\sum (x_i - \bar x)^2$ (divisor $n-1$).
- $z_{q}$, $t_{q,\,df}$, $\chi^2_{q,\,df}$ and $F_{q,\,(d_1, d_2)}$ denote the **$q$-quantile**: the value with probability $q$ **to its left**. So the two-sided 5% critical value of $Z$ is $z_{0.975} = 1.96$. (Some textbooks label the same number by the right-tail area, $z_{0.025}$. Same value, different label.)
- Critical values are quoted to three decimals from standard tables. The most used ones: $z_{0.95} = 1.645$, $z_{0.975} = 1.960$, $z_{0.99} = 2.326$, $z_{0.995} = 2.576$.

```mermaid
flowchart LR
    A["1. State H0 and H1"] --> B["2. Choose alpha"]
    B --> C["3. Compute the test statistic"]
    C --> D["4. Critical region or p-value"]
    D --> E{"Statistic in critical region?"}
    E -- "Yes (p <= alpha)" --> F["Reject H0"]
    E -- "No (p > alpha)" --> G["Do not reject H0"]
```

## Fundamentals: hypotheses, errors and power

### Definition

A **hypothesis** is a statement about a population parameter (such as the mean $\mu$, a proportion $p$ or a variance $\sigma^2$) or about the shape of a distribution.

- The **null hypothesis** $H_0$ is the default claim that we keep unless the data strongly contradict it. It always contains the equality: $H_0: \mu = \mu_0$.
- The **alternative hypothesis** $H_1$ is the claim we want to find evidence for. It takes one of three forms:

| $H_1$ | Name | Critical region (for a $Z$ statistic, $\alpha = 0.05$) |
|---|---|---|
| $\mu \ne \mu_0$ | two-sided | $\lvert z\rvert > 1.960$ |
| $\mu > \mu_0$ | right-tailed | $z > 1.645$ |
| $\mu < \mu_0$ | left-tailed | $z < -1.645$ |

Because the decision is based on a random sample, two kinds of mistakes are possible:

| | $H_0$ is true | $H_0$ is false |
|---|---|---|
| **Reject $H_0$** | Type I error (probability $\alpha$) | Correct decision (probability $1-\beta$ = power) |
| **Do not reject $H_0$** | Correct decision (probability $1-\alpha$) | Type II error (probability $\beta$) |

### Intuition

Think of a court trial. $H_0$ is "the defendant is innocent". A **type I error** is convicting an innocent person; a **type II error** is letting a guilty person go free. The law fixes the risk of the first error ("beyond reasonable doubt" = a small $\alpha$) and accepts that some guilty people walk free.

- $\alpha$ is chosen **before** looking at the data. Typical values are 0.05, 0.01 and 0.10.
- For a fixed sample size, making $\alpha$ smaller makes $\beta$ larger: a stricter judge convicts fewer innocent people but also fewer guilty ones.
- The only way to reduce **both** errors is to collect **more data** (larger $n$).
- **Power** $1 - \beta$ grows when the true value is further from $\mu_0$, when $n$ grows, when $\sigma$ is smaller and when $\alpha$ is larger.
- Not rejecting $H_0$ does **not** prove $H_0$. It only means the sample did not provide enough evidence against it. That is why we say "do not reject" rather than "accept".

> [!EXAMPLE] Computing the power of a $z$-test
> IQ scores have $\sigma = 15$. We test $H_0: \mu = 100$ against $H_1: \mu > 100$ with $n = 36$ and $\alpha = 0.05$.
>
> **Step 1, standard error.** $\sigma/\sqrt n = 15/6 = 2.5$.
>
> **Step 2, critical region in terms of $\bar x$.** Reject when $z = \frac{\bar x - 100}{2.5} > 1.645$, that is when
> $$
> \bar x > 100 + 1.645 \cdot 2.5 = 104.11 .
> $$
>
> **Step 3, type II error if in reality $\mu = 106$.** Then $\bar X \sim N(106,\, 2.5^2)$ and
> $$
> \beta = P(\bar X \le 104.11) = \Phi\!\left(\frac{104.11 - 106}{2.5}\right) = \Phi(-0.755) \approx 0.225 .
> $$
>
> **Step 4, power.** $1 - \beta \approx 0.775$. So if the true mean is 106, this test detects it about 77.5% of the time. With $n = 100$ the standard error would be 1.5 and the power would be much higher.

> [!EXAMPLE] Choosing $H_1$ from the wording
> - "A machine should fill 500 g. Is it miscalibrated?" Any deviation matters: $H_0: \mu = 500$, $H_1: \mu \ne 500$ (two-sided).
> - "A new drug is claimed to *lower* blood pressure." $H_0: \mu_{\text{new}} = \mu_{\text{old}}$, $H_1: \mu_{\text{new}} < \mu_{\text{old}}$ (left-tailed).
> - "Do more than half of voters support the proposal?" $H_0: p = 0.5$, $H_1: p > 0.5$ (right-tailed).

> [!WATCH-OUT]
> - The equality always goes into $H_0$, never into $H_1$. "$H_0: \mu \ne 100$" is wrong.
> - Choose one- or two-sided **before** seeing the data. Switching to a one-sided test because the sample happened to go one way doubles the real type I error.
> - $\alpha$ and $\beta$ do **not** add up to 1. They are probabilities under two different states of the world.
> - "Do not reject $H_0$" is not the same as "$H_0$ is true". A small sample has low power and often fails to reject even a false $H_0$.

## Test statistic, critical region and p-value

### Definition

A **test statistic** measures how far the sample is from what $H_0$ predicts, in units of its standard error. Most parametric statistics have the form

$$
\text{statistic} = \frac{\text{estimate} - \text{value under } H_0}{\text{standard error of the estimate}} .
$$

Two equivalent ways to decide:

1. **Critical value approach.** Find the critical region $K$ with $P(\text{statistic} \in K \mid H_0) = \alpha$. Reject $H_0$ if the observed statistic is in $K$.
2. **p-value approach.** Compute the probability, assuming $H_0$, of getting a statistic at least as extreme as the observed one:
   - right-tailed: $p = P(Z \ge z_{\text{obs}})$
   - left-tailed: $p = P(Z \le z_{\text{obs}})$
   - two-sided: $p = 2\,P(Z \ge \lvert z_{\text{obs}}\rvert)$

   Reject $H_0$ if $p \le \alpha$.

### Intuition

The p-value is a measure of **surprise**. If $H_0$ were true, how unusual would our sample be? A p-value of 0.003 means "if $H_0$ were true, a result this extreme would happen only 3 times in 1000 samples". That is hard to believe, so we reject $H_0$.

The p-value approach gives more information than a plain reject / do-not-reject: $p = 0.049$ and $p = 0.0001$ both reject at 5%, but the second is far stronger evidence.

**Link to confidence intervals.** A two-sided test at level $\alpha$ rejects $H_0: \mu = \mu_0$ exactly when $\mu_0$ lies **outside** the $(1-\alpha)$ confidence interval for $\mu$.

> [!EXAMPLE] Same data, three ways
> A sample gives $z_{\text{obs}} = -2.00$ for a two-sided test with $\alpha = 0.05$.
>
> - **Critical value:** reject if $\lvert z\rvert > 1.960$. Since $2.00 > 1.960$, reject $H_0$.
> - **p-value:** $p = 2\,P(Z \ge 2.00) = 2(1 - 0.97725) = 0.0455 \le 0.05$, reject $H_0$.
> - **At $\alpha = 0.01$:** the critical value is 2.576 and $p = 0.0455 > 0.01$, so we do **not** reject. The conclusion depends on $\alpha$, which is why $\alpha$ must be fixed in advance.
>
> If the test had been left-tailed ($H_1: \mu < \mu_0$), the p-value would be $P(Z \le -2.00) = 0.0228$.

> [!EXAMPLE] Reading a p-value correctly
> A study reports $p = 0.03$.
> - Correct: "If $H_0$ were true, the probability of data at least this extreme would be 3%."
> - Wrong: "There is a 3% probability that $H_0$ is true."
> - Wrong: "There is a 97% probability that the effect is real."

> [!WATCH-OUT]
> - The p-value is **not** the probability that $H_0$ is true. It is computed *assuming* $H_0$ is true.
> - For a two-sided test, remember to **double** the one-tail probability.
> - "Statistically significant" does not mean "practically important". With a huge sample, a tiny, useless difference can give a very small p-value.
> - Do not mix up $z_{0.95} = 1.645$ (one-sided 5%) and $z_{0.975} = 1.960$ (two-sided 5%).

## One-sample tests for the mean: $z$-test and $t$-test

### Definition

We test $H_0: \mu = \mu_0$ using a sample $x_1, \dots, x_n$ with mean $\bar x$.

**$z$-test (population $\sigma$ known).** Assumptions: the population is normal, or $n$ is large (say $n \ge 30$) so that the central limit theorem applies.

$$
Z = \frac{\bar x - \mu_0}{\sigma / \sqrt n} \sim N(0, 1) \text{ under } H_0 .
$$

**$t$-test (population $\sigma$ unknown).** Assumption: the population is (approximately) normal. Replace $\sigma$ by the sample standard deviation $s$:

$$
T = \frac{\bar x - \mu_0}{s / \sqrt n} \sim t_{n-1} \text{ under } H_0 .
$$

The critical values come from the Student $t$-distribution with $df = n - 1$.

### Intuition

Estimating $\sigma$ by $s$ adds extra uncertainty, so the $t$-distribution has **heavier tails** than $N(0,1)$ and its critical values are larger: $t_{0.975,\,7} = 2.365$ compared with $z_{0.975} = 1.960$. As $n$ grows, $s$ becomes a precise estimate of $\sigma$ and $t_{n-1}$ approaches $N(0,1)$. That is why, for large $n$, the $z$-test with $s$ in place of $\sigma$ is an acceptable approximation.

> [!EXAMPLE] $z$-test: filling machine
> A machine should fill packets with $\mu_0 = 500$ g. The filling weight has known $\sigma = 12$ g. A sample of $n = 36$ packets has $\bar x = 496$ g. Test at $\alpha = 0.05$ whether the machine is miscalibrated.
>
> 1. $H_0: \mu = 500$, $H_1: \mu \ne 500$ (two-sided).
> 2. $\alpha = 0.05$, critical region $\lvert z\rvert > 1.960$.
> 3. $z = \dfrac{496 - 500}{12/\sqrt{36}} = \dfrac{-4}{2} = -2.00$.
> 4. $\lvert -2.00\rvert = 2.00 > 1.960$, so $z$ is in the critical region. ($p = 0.0455$.)
> 5. Reject $H_0$: at the 5% level the machine is miscalibrated (it seems to underfill).

> [!EXAMPLE] $t$-test from raw data
> A delivery company claims that the mean delivery time is 22 minutes. Eight deliveries took
> $$
> 22,\ 25,\ 19,\ 24,\ 27,\ 21,\ 26,\ 28 \text{ minutes.}
> $$
> Is the mean delivery time different from 22 minutes? Use $\alpha = 0.05$ and assume normality.
>
> **Step 1, mean.** $\sum x_i = 192$, so $\bar x = 192/8 = 24$.
>
> **Step 2, standard deviation.** Deviations from 24: $-2, 1, -5, 0, 3, -3, 2, 4$. Squares: $4, 1, 25, 0, 9, 9, 4, 16$, sum $= 68$.
> $$
> s^2 = \frac{68}{8 - 1} = 9.714, \qquad s = 3.117 .
> $$
>
> **Step 3, statistic.**
> $$
> t = \frac{24 - 22}{3.117/\sqrt 8} = \frac{2}{1.102} = 1.815 .
> $$
>
> **Step 4, critical value.** $df = 7$, two-sided: $t_{0.975,\,7} = 2.365$.
>
> **Step 5, decision.** $1.815 < 2.365$: do not reject $H_0$ ($p \approx 0.11$). The data are consistent with a mean of 22 minutes.
>
> **Check with a confidence interval.** The 95% CI is $24 \pm 2.365 \cdot 1.102 = [21.39,\ 26.61]$. It contains 22, so the two-sided test does not reject, as expected.

> [!EXAMPLE] $t$-test from summary statistics
> $n = 16$, $\bar x = 52.4$, $s = 4.0$, $H_0: \mu = 50$, $H_1: \mu \ne 50$, $\alpha = 0.05$.
> $t = \frac{52.4 - 50}{4.0/4} = 2.40$. With $df = 15$, $t_{0.975,\,15} = 2.131$. Since $2.40 > 2.131$, reject $H_0$ ($p \approx 0.030$).

> [!WATCH-OUT]
> - Use $df = n - 1$, not $n$.
> - Use the $t$-test whenever $\sigma$ is **estimated** from the sample and $n$ is small. Using 1.96 instead of the $t$ critical value makes the test reject too often.
> - Divide by $\sqrt n$: the standard error of $\bar x$ is $s/\sqrt n$, not $s$.
> - The $t$-test assumes normality. For small, clearly skewed samples or samples with outliers, use a non-parametric test (sign test or Wilcoxon) instead.

## One-sample tests for a proportion and for a variance

### Definition

**$z$-test for a proportion.** In $n$ independent trials we observe $k$ successes, $\hat p = k/n$. To test $H_0: p = p_0$:

$$
Z = \frac{\hat p - p_0}{\sqrt{p_0(1 - p_0)/n}} \approx N(0,1) \text{ under } H_0 .
$$

This is the normal approximation of the binomial distribution. Rule of thumb: $np_0 \ge 5$ and $n(1 - p_0) \ge 5$ (some books ask for 10). For smaller samples use the exact binomial distribution.

**$\chi^2$-test for a variance.** For a **normal** population, to test $H_0: \sigma^2 = \sigma_0^2$:

$$
\chi^2 = \frac{(n - 1)s^2}{\sigma_0^2} \sim \chi^2_{n-1} \text{ under } H_0 .
$$

Critical regions (df $= n-1$): right-tailed $\chi^2 > \chi^2_{1-\alpha}$; left-tailed $\chi^2 < \chi^2_{\alpha}$; two-sided $\chi^2 < \chi^2_{\alpha/2}$ or $\chi^2 > \chi^2_{1-\alpha/2}$.

### Intuition

- In the proportion test the standard error uses $p_0$, not $\hat p$, because the test statistic is computed **as if $H_0$ were true**. (A confidence interval uses $\hat p$ instead.)
- The variance test compares $s^2$ with $\sigma_0^2$ as a ratio. If $H_0$ is true, $s^2/\sigma_0^2$ is close to 1 and $\chi^2$ is close to its mean $n - 1$. The $\chi^2$ distribution is **not symmetric**, so the two critical values of a two-sided test are not mirror images.
- Variance tests matter in quality control: a process can have the right mean but too much spread.

> [!EXAMPLE] Proportion test: a referendum poll
> In a poll of $n = 400$ voters, 232 support a proposal. Is there evidence that more than half of all voters support it? $\alpha = 0.05$.
>
> 1. $H_0: p = 0.5$, $H_1: p > 0.5$ (right-tailed).
> 2. Conditions: $np_0 = 200 \ge 5$, $n(1-p_0) = 200 \ge 5$. OK.
> 3. $\hat p = 232/400 = 0.58$. Standard error under $H_0$: $\sqrt{0.5 \cdot 0.5/400} = 0.025$.
> 4. $z = \dfrac{0.58 - 0.5}{0.025} = 3.20$.
> 5. Critical value $z_{0.95} = 1.645$. Since $3.20 > 1.645$, reject $H_0$ ($p = P(Z \ge 3.2) \approx 0.0007$). The majority supports the proposal.

> [!EXAMPLE] $\chi^2$-test for a variance
> A process is acceptable if its variance is at most $\sigma_0^2 = 4$ mm². A sample of $n = 20$ parts gives $s^2 = 6.0$. Is the variance too large? $\alpha = 0.05$, normal population assumed.
>
> 1. $H_0: \sigma^2 = 4$, $H_1: \sigma^2 > 4$ (right-tailed).
> 2. $\chi^2 = \dfrac{(20 - 1) \cdot 6.0}{4} = \dfrac{114}{4} = 28.5$.
> 3. $df = 19$, critical value $\chi^2_{0.95,\,19} = 30.144$.
> 4. $28.5 < 30.144$: do not reject $H_0$ ($p \approx 0.074$). The sample variance is higher than 4, but not significantly so at 5%.

> [!WATCH-OUT]
> - In the proportion test use $p_0$ in the standard error, not $\hat p$.
> - The $\chi^2$ variance test is **very sensitive to non-normality**. With skewed data it can give misleading results even for large $n$.
> - The statistic uses $(n-1)s^2$, i.e. the sum of squared deviations, **not** $ns^2$.
> - For a two-sided variance test you need **two** different critical values from the $\chi^2$ table, e.g. for $df = 19$: $\chi^2_{0.025} = 8.907$ and $\chi^2_{0.975} = 32.852$.

## Two independent samples: comparing means

### Definition

Two independent samples of sizes $n_1, n_2$ with means $\bar x_1, \bar x_2$ and standard deviations $s_1, s_2$. We test $H_0: \mu_1 = \mu_2$ (equivalently $\mu_1 - \mu_2 = 0$).

**Two-sample $z$-test** ($\sigma_1, \sigma_2$ known, or both samples large so $s_1, s_2$ can replace them):

$$
Z = \frac{\bar x_1 - \bar x_2}{\sqrt{\dfrac{\sigma_1^2}{n_1} + \dfrac{\sigma_2^2}{n_2}}} \sim N(0,1) .
$$

**Pooled two-sample $t$-test** (normal populations, unknown but **equal** variances):

$$
s_p^2 = \frac{(n_1 - 1)s_1^2 + (n_2 - 1)s_2^2}{n_1 + n_2 - 2}, \qquad
T = \frac{\bar x_1 - \bar x_2}{s_p\sqrt{\dfrac{1}{n_1} + \dfrac{1}{n_2}}} \sim t_{n_1 + n_2 - 2} .
$$

**Welch $t$-test** (normal populations, variances **not** assumed equal):

$$
T = \frac{\bar x_1 - \bar x_2}{\sqrt{\dfrac{s_1^2}{n_1} + \dfrac{s_2^2}{n_2}}}, \qquad
df \approx \frac{\left(\dfrac{s_1^2}{n_1} + \dfrac{s_2^2}{n_2}\right)^2}{\dfrac{(s_1^2/n_1)^2}{n_1 - 1} + \dfrac{(s_2^2/n_2)^2}{n_2 - 1}} .
$$

The Welch df (Welch–Satterthwaite formula) is usually not an integer; round it **down** when using a table (conservative).

### Intuition

The variance of a difference of independent quantities is the **sum** of the variances: $\operatorname{Var}(\bar X_1 - \bar X_2) = \sigma_1^2/n_1 + \sigma_2^2/n_2$. That is the denominator of every two-sample statistic.

- **Pooled**: if both groups share one variance, combine both samples to estimate it better. $s_p^2$ is a weighted average of $s_1^2$ and $s_2^2$ with weights $n_i - 1$.
- **Welch**: safer when the variances (and especially the sample sizes) differ. Many modern textbooks and software use Welch by default.
- To decide between them, a classical course first runs the **$F$-test for equal variances** (see the $F$-test section).

> [!EXAMPLE] Two-sample $z$-test with large samples
> Exam scores: school 1, $n_1 = 100$, $\bar x_1 = 72$, $s_1 = 10$; school 2, $n_2 = 120$, $\bar x_2 = 68$, $s_2 = 12$. Do the means differ? $\alpha = 0.05$.
>
> $$
> z = \frac{72 - 68}{\sqrt{\dfrac{100}{100} + \dfrac{144}{120}}} = \frac{4}{\sqrt{1 + 1.2}} = \frac{4}{1.483} = 2.70 .
> $$
>
> $2.70 > 1.960$: reject $H_0$ ($p \approx 0.007$). The mean scores differ.

> [!EXAMPLE] Pooled $t$-test, and why one- vs two-sided matters
> Method A: $n_1 = 10$, $\bar x_1 = 25.0$, $s_1 = 3.0$. Method B: $n_2 = 12$, $\bar x_2 = 22.0$, $s_2 = 4.0$. Normal populations with equal variances assumed.
>
> **Step 1, pooled variance.**
> $$
> s_p^2 = \frac{9 \cdot 9 + 11 \cdot 16}{10 + 12 - 2} = \frac{81 + 176}{20} = 12.85, \qquad s_p = 3.585 .
> $$
>
> **Step 2, standard error.** $s_p\sqrt{1/10 + 1/12} = 3.585 \cdot \sqrt{0.18333} = 3.585 \cdot 0.4282 = 1.535$.
>
> **Step 3, statistic.** $t = \dfrac{25.0 - 22.0}{1.535} = 1.955$, with $df = 20$.
>
> **Step 4, decisions.**
> - Two-sided ($H_1: \mu_1 \ne \mu_2$): $t_{0.975,\,20} = 2.086$. $1.955 < 2.086$, **do not reject** ($p \approx 0.065$).
> - Right-tailed ($H_1: \mu_1 > \mu_2$, decided in advance): $t_{0.95,\,20} = 1.725$. $1.955 > 1.725$, **reject** ($p \approx 0.032$).
>
> **Welch version of the same data.** $s_1^2/n_1 = 0.9$, $s_2^2/n_2 = 1.333$; $SE = \sqrt{2.233} = 1.494$; $t = 2.007$; $df = \frac{2.233^2}{0.9^2/9 + 1.333^2/11} \approx 19.8$, rounded down to 19, $t_{0.975,\,19} = 2.093$. Two-sided: again not rejected.

> [!WATCH-OUT]
> - The two-sample tests need **independent** samples. If the same subjects are measured twice, use the **paired** $t$-test instead.
> - In the pooled formula the weights are $n_i - 1$, and $df = n_1 + n_2 - 2$.
> - Do not add standard deviations: $\sqrt{s_1^2/n_1 + s_2^2/n_2} \ne s_1/\sqrt{n_1} + s_2/\sqrt{n_2}$.
> - Pooling is risky when the variances differ **and** the sample sizes differ; then use Welch.

## Paired samples: the paired $t$-test

### Definition

In a **paired** (dependent) design each observation in one sample has a natural partner in the other: the same person before and after a treatment, two measurements on the same item, matched twins. We work with the **differences** $d_i = x_i - y_i$, $i = 1, \dots, n$, and test $H_0: \mu_d = 0$:

$$
\bar d = \frac{1}{n}\sum d_i, \qquad s_d = \sqrt{\frac{1}{n-1}\sum (d_i - \bar d)^2}, \qquad
T = \frac{\bar d}{s_d / \sqrt n} \sim t_{n-1} .
$$

Assumption: the differences are approximately normal.

### Intuition

The paired $t$-test is simply the **one-sample $t$-test applied to the differences**. Pairing removes the variation *between* subjects (some people simply have higher blood pressure than others), so the test is usually much more powerful than an independent two-sample test on the same numbers.

> [!EXAMPLE] Blood pressure before and after a diet
> Six patients, systolic pressure (mmHg). Does the diet lower blood pressure? $\alpha = 0.05$.
>
> | Patient | 1 | 2 | 3 | 4 | 5 | 6 |
> |---|---|---|---|---|---|---|
> | Before | 80 | 75 | 90 | 85 | 70 | 88 |
> | After | 76 | 74 | 85 | 80 | 71 | 82 |
> | $d = $ before $-$ after | 4 | 1 | 5 | 5 | $-1$ | 6 |
>
> 1. $H_0: \mu_d = 0$, $H_1: \mu_d > 0$ (the diet lowers pressure, so before $-$ after is positive).
> 2. $\bar d = 20/6 = 3.333$.
> 3. Deviations: $0.667, -2.333, 1.667, 1.667, -4.333, 2.667$; sum of squares $= 37.333$. So $s_d^2 = 37.333/5 = 7.467$ and $s_d = 2.733$.
> 4. $t = \dfrac{3.333}{2.733/\sqrt 6} = \dfrac{3.333}{1.116} = 2.988$, $df = 5$.
> 5. $t_{0.95,\,5} = 2.015$. Since $2.988 > 2.015$, reject $H_0$ ($p \approx 0.015$). The diet lowers blood pressure.

> [!WATCH-OUT]
> - Do **not** analyse paired data with an independent two-sample test. You lose the pairing and usually most of the power.
> - $df = n - 1$ where $n$ is the number of **pairs**, not the total number of measurements.
> - Define the difference direction ($x - y$ or $y - x$) first and write $H_1$ to match it.
> - If the differences are clearly non-normal and $n$ is small, use the sign test or the Wilcoxon signed-rank test.

## Comparing two variances: the $F$-test

### Definition

Two independent samples from **normal** populations. To test $H_0: \sigma_1^2 = \sigma_2^2$:

$$
F = \frac{s_1^2}{s_2^2} \sim F_{(n_1 - 1,\ n_2 - 1)} \text{ under } H_0 .
$$

The $F$-distribution has two degrees of freedom: numerator $d_1 = n_1 - 1$ and denominator $d_2 = n_2 - 1$.

**Convention used here.** Put the **larger** sample variance in the numerator, so $F \ge 1$. Then for a two-sided test at level $\alpha$ reject $H_0$ if $F > F_{1-\alpha/2,\,(d_1, d_2)}$. For a one-sided test $H_1: \sigma_1^2 > \sigma_2^2$, compute $s_1^2/s_2^2$ and reject if $F > F_{1-\alpha,\,(d_1, d_2)}$.

### Intuition

If the two variances are equal, their estimates should have a ratio near 1. A ratio far above 1 is evidence of different spreads. Putting the larger variance on top means we only need the **upper** critical values, which are the ones printed in most tables. The lower critical value, if needed, is $F_{\alpha/2,\,(d_1, d_2)} = 1/F_{1-\alpha/2,\,(d_2, d_1)}$ (note the swapped df).

The $F$-test is often used as a preliminary check before the pooled $t$-test, and the same $F$-distribution appears again in ANOVA.

> [!EXAMPLE] Can we pool the variances?
> From the pooled $t$-test example: $s_1 = 3.0$ ($n_1 = 10$), $s_2 = 4.0$ ($n_2 = 12$). $H_0: \sigma_1^2 = \sigma_2^2$, $H_1: \sigma_1^2 \ne \sigma_2^2$, $\alpha = 0.05$.
>
> 1. Larger variance on top: $F = \dfrac{s_2^2}{s_1^2} = \dfrac{16}{9} = 1.778$.
> 2. Degrees of freedom: numerator $12 - 1 = 11$, denominator $10 - 1 = 9$.
> 3. Two-sided critical value: $F_{0.975,\,(11, 9)} = 3.912$.
> 4. $1.778 < 3.912$: do not reject $H_0$ ($p \approx 0.40$). Pooling the variances was reasonable.

> [!WATCH-OUT]
> - Keep the df in the right order: **numerator df first**. $F_{(11, 9)}$ and $F_{(9, 11)}$ have different critical values.
> - When you put the larger variance on top for a two-sided test, compare with the $1 - \alpha/2$ quantile, not $1 - \alpha$.
> - The ratio is of **variances** ($s^2$), not standard deviations.
> - Like the $\chi^2$ variance test, the $F$-test is very sensitive to non-normality. Robust alternatives (Levene's test) exist but are beyond this topic.

## Non-parametric tests for one sample or pairs: sign test and Wilcoxon signed-rank test

### Definition

**Non-parametric** (distribution-free) tests do not assume a normal population. They use **signs** or **ranks** instead of the raw values, so they work for small samples, skewed data, outliers and ordinal data. They usually test the **median** rather than the mean.

**Sign test.** For one sample, test $H_0$: median $= m_0$; for paired data, test $H_0$: median difference $= 0$. Replace each observation by the sign of $x_i - m_0$ (or of $d_i$). **Discard zeros** and let $n$ be the number of remaining signs. Under $H_0$ a plus and a minus are equally likely, so the number of plus signs is

$$
X \sim B(n,\ 0.5) .
$$

- **Small samples:** compute exact binomial probabilities.
- **Large samples** ($n > 25$ or so): $Z = \dfrac{X - n/2}{\sqrt n / 2}$, optionally with a continuity correction of $0.5$ towards $n/2$.

**Wilcoxon signed-rank test.** Same hypotheses, but also uses the **sizes** of the differences. Assumes the distribution of the differences is symmetric.

1. Compute $d_i$; discard zeros; $n$ = number of non-zero differences.
2. Rank $\lvert d_i\rvert$ from 1 (smallest) to $n$. Tied absolute values get the **average** of their ranks.
3. $T^+$ = sum of ranks of positive differences, $T^-$ = sum of ranks of negative differences. Check: $T^+ + T^- = n(n+1)/2$.
4. **Small samples:** $T = \min(T^+, T^-)$. Reject $H_0$ (two-sided) if $T \le$ the table critical value.
5. **Large samples** ($n > 20$ or so):
$$
\mu_T = \frac{n(n+1)}{4}, \qquad \sigma_T = \sqrt{\frac{n(n+1)(2n+1)}{24}}, \qquad Z = \frac{T - \mu_T}{\sigma_T} .
$$

### Intuition

If $H_0$ is true, positive and negative differences are equally likely and equally large, so $T^+$ and $T^-$ should be similar (each about $n(n+1)/4$). If one of them is very small, almost all the large differences have the same sign: evidence against $H_0$.

The sign test throws away the sizes; Wilcoxon keeps their order. So Wilcoxon is more powerful, but needs symmetry. Both are robust to outliers because a huge value just gets the top rank (or a plus sign).

> [!EXAMPLE] Sign test, small sample
> Twelve customers rate two coffee blends. Blend A is preferred by 9, blend B by 2, and one customer rates them equal. Is A preferred? $\alpha = 0.05$.
>
> 1. Discard the tie: $n = 11$. $X$ = number preferring A $= 9$.
> 2. $H_0: p = 0.5$, $H_1: p > 0.5$ (right-tailed). Under $H_0$, $X \sim B(11, 0.5)$.
> 3. Exact p-value:
> $$
> P(X \ge 9) = \frac{\binom{11}{9} + \binom{11}{10} + \binom{11}{11}}{2^{11}} = \frac{55 + 11 + 1}{2048} = \frac{67}{2048} = 0.0327 .
> $$
> 4. $0.0327 \le 0.05$: reject $H_0$; blend A is preferred.
>
> Had the question been two-sided ("is there a difference?"), $p = 2 \cdot 0.0327 = 0.0654 > 0.05$, and we would not reject.

> [!EXAMPLE] Sign test, large sample
> $n = 40$ non-zero differences, 27 of them positive. Two-sided, $\alpha = 0.05$. With continuity correction:
> $$
> z = \frac{(27 - 0.5) - 20}{\sqrt{40}/2} = \frac{6.5}{3.162} = 2.06 > 1.960 ,
> $$
> so reject $H_0$ ($p \approx 0.040$).

> [!EXAMPLE] Wilcoxon signed-rank test, small sample
> Eight paired differences: $6, -2, 8, 3, -1, 9, 5, 4$. Two-sided test of median difference 0, $\alpha = 0.05$.
>
> | $d_i$ | $-1$ | $-2$ | 3 | 4 | 5 | 6 | 8 | 9 |
> |---|---|---|---|---|---|---|---|---|
> | rank of $\lvert d_i\rvert$ | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
>
> $T^- = 1 + 2 = 3$, $T^+ = 3 + 4 + 5 + 6 + 7 + 8 = 33$. Check: $3 + 33 = 36 = 8 \cdot 9/2$.
>
> $T = \min(3, 33) = 3$. The table critical value for $n = 8$, two-sided $\alpha = 0.05$, is 3. Since $T \le 3$, reject $H_0$. (Exact $p = 10/256 \approx 0.039$.)

> [!EXAMPLE] Wilcoxon, large-sample approximation
> $n = 30$ non-zero differences, $T = \min(T^+, T^-) = 130$.
> $$
> \mu_T = \frac{30 \cdot 31}{4} = 232.5, \qquad \sigma_T = \sqrt{\frac{30 \cdot 31 \cdot 61}{24}} = \sqrt{2363.75} = 48.62 ,
> $$
> $$
> z = \frac{130 - 232.5}{48.62} = -2.11 .
> $$
> $\lvert z\rvert = 2.11 > 1.960$: reject $H_0$ at 5% (two-sided $p \approx 0.035$).

> [!WATCH-OUT]
> - **Drop zero differences** before counting $n$, in both tests.
> - Rank the **absolute** values, then attach the signs. Ranking the signed values is a common mistake.
> - In the small-sample Wilcoxon table you reject when $T$ is **less than or equal to** the critical value: small is significant. This is the opposite of $z$, $t$, $\chi^2$ and $F$.
> - Tables differ in whether they list $T \le c$ or $T < c$. Read the table's heading.

## Two independent samples, non-parametric: the Mann–Whitney $U$ test

### Definition

The **Mann–Whitney $U$ test** (also called the Wilcoxon rank-sum test) is the non-parametric alternative to the two-sample $t$-test. $H_0$: the two populations have the same distribution (in practice, the same median). Samples are independent, sizes $n_1$ and $n_2$.

1. Pool both samples and rank all $N = n_1 + n_2$ values from 1 to $N$ (ties get average ranks).
2. $R_1$ = sum of the ranks in sample 1, $R_2$ = sum in sample 2. Check: $R_1 + R_2 = N(N+1)/2$.
3. Compute
$$
U_1 = R_1 - \frac{n_1(n_1 + 1)}{2}, \qquad U_2 = R_2 - \frac{n_2(n_2 + 1)}{2}, \qquad U_1 + U_2 = n_1 n_2 .
$$
4. **Small samples:** $U = \min(U_1, U_2)$. Reject $H_0$ if $U \le$ the table critical value.
5. **Large samples** (both $n_i$ above about 10–20):
$$
\mu_U = \frac{n_1 n_2}{2}, \qquad \sigma_U = \sqrt{\frac{n_1 n_2 (n_1 + n_2 + 1)}{12}}, \qquad Z = \frac{U - \mu_U}{\sigma_U} .
$$

### Intuition

$U_1$ counts, over all $n_1 n_2$ pairs (one value from each sample), how many times the sample-1 value is larger than the sample-2 value. If the populations are identical, about half of the pairs go each way, so $U \approx n_1 n_2 / 2$. If one sample has all the high ranks, one of the $U$ values is close to 0.

> [!EXAMPLE] Mann–Whitney $U$, small samples
> Task completion times (minutes). Group A ($n_1 = 5$): 14, 18, 21, 23, 25. Group B ($n_2 = 6$): 10, 12, 15, 16, 17, 19. Do the groups differ? Two-sided, $\alpha = 0.05$.
>
> **Step 1, rank the pooled sample.**
>
> | value | 10 | 12 | 14 | 15 | 16 | 17 | 18 | 19 | 21 | 23 | 25 |
> |---|---|---|---|---|---|---|---|---|---|---|---|
> | group | B | B | A | B | B | B | A | B | A | A | A |
> | rank | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 |
>
> **Step 2, rank sums.** $R_A = 3 + 7 + 9 + 10 + 11 = 40$, $R_B = 1 + 2 + 4 + 5 + 6 + 8 = 26$. Check: $40 + 26 = 66 = 11 \cdot 12/2$.
>
> **Step 3, $U$ values.** $U_A = 40 - \frac{5 \cdot 6}{2} = 25$, $U_B = 26 - \frac{6 \cdot 7}{2} = 5$. Check: $25 + 5 = 30 = 5 \cdot 6$.
>
> **Step 4, decision.** $U = \min(25, 5) = 5$. The table critical value for $n_1 = 5$, $n_2 = 6$, two-sided $\alpha = 0.05$ is 3. Since $5 > 3$, do not reject $H_0$ (exact $p \approx 0.082$). The difference is not significant with such small groups.

> [!EXAMPLE] Mann–Whitney $U$, large samples
> $n_1 = 20$, $n_2 = 25$, $U = 160$. Two-sided, $\alpha = 0.05$.
> $$
> \mu_U = \frac{20 \cdot 25}{2} = 250, \qquad \sigma_U = \sqrt{\frac{500 \cdot 46}{12}} = \sqrt{1916.67} = 43.78 ,
> $$
> $$
> z = \frac{160 - 250}{43.78} = -2.06 .
> $$
> $\lvert z\rvert = 2.06 > 1.960$: reject $H_0$ ($p \approx 0.040$).

> [!WATCH-OUT]
> - Rank the **pooled** sample, not each sample separately.
> - Always check $R_1 + R_2 = N(N+1)/2$ and $U_1 + U_2 = n_1 n_2$. These catch most arithmetic slips.
> - As with Wilcoxon, a **small** $U$ is significant in the small-sample table.
> - Mann–Whitney is for **independent** samples. For paired data use the sign test or Wilcoxon signed-rank test.

## Chi-square tests: goodness of fit, independence and homogeneity

### Definition

These tests work with **counts** (frequencies) in categories. They compare observed counts $O$ with the counts $E$ expected under $H_0$:

$$
\chi^2 = \sum \frac{(O - E)^2}{E} .
$$

Under $H_0$ the statistic is approximately $\chi^2$-distributed; it is always **right-tailed** (reject for large values). Validity rule: all expected counts $E \ge 5$ (merge categories if not).

**Goodness of fit.** $H_0$: the data follow a given distribution with category probabilities $p_1, \dots, p_k$. Then $E_i = n p_i$ and

$$
df = k - 1 - m ,
$$

where $m$ is the number of parameters estimated from the data (e.g. $m = 1$ if a Poisson mean was estimated, $m = 2$ for a normal $\mu$ and $\sigma$).

**Independence** (one sample, two categorical variables in an $r \times c$ contingency table) and **homogeneity** (several samples, same categories). $H_0$: the variables are independent / the distributions are the same. Expected counts:

$$
E_{ij} = \frac{(\text{row } i \text{ total})(\text{column } j \text{ total})}{n}, \qquad df = (r - 1)(c - 1) .
$$

### Intuition

Each term $(O - E)^2/E$ measures how surprising one cell is. Large discrepancies in many cells make $\chi^2$ large. Dividing by $E$ scales the discrepancy: being 10 off matters more when 20 was expected than when 1000 was expected.

The independence test and the homogeneity test use **the same arithmetic**; they differ only in how the data were collected (one sample cross-classified vs. separate samples per group) and in the wording of $H_0$.

> [!EXAMPLE] Goodness of fit: is the die fair?
> A die is rolled 120 times. Observed counts for faces 1–6: 15, 25, 18, 22, 16, 24. $\alpha = 0.05$.
>
> 1. $H_0$: all faces have probability $1/6$. $E_i = 120/6 = 20$ for every face.
> 2. $(O - E)^2$: $25, 25, 4, 4, 16, 16$; sum $= 90$.
> 3. $\chi^2 = 90/20 = 4.5$.
> 4. $df = 6 - 1 = 5$ (no parameter estimated). $\chi^2_{0.95,\,5} = 11.070$.
> 5. $4.5 < 11.070$: do not reject $H_0$ ($p \approx 0.48$). No evidence that the die is unfair.

> [!EXAMPLE] Independence in a $2 \times 3$ table
> 150 customers by gender and preferred product:
>
> | | A | B | C | Total |
> |---|---|---|---|---|
> | Men | 30 | 20 | 10 | 60 |
> | Women | 20 | 30 | 40 | 90 |
> | Total | 50 | 50 | 50 | 150 |
>
> **Expected counts.** Men: $60 \cdot 50/150 = 20$ in each column. Women: $90 \cdot 50/150 = 30$ in each column.
>
> **Contributions.**
> - Men: $\frac{(30-20)^2}{20} + \frac{(20-20)^2}{20} + \frac{(10-20)^2}{20} = 5 + 0 + 5 = 10$
> - Women: $\frac{(20-30)^2}{30} + \frac{(30-30)^2}{30} + \frac{(40-30)^2}{30} = 3.333 + 0 + 3.333 = 6.667$
>
> $\chi^2 = 16.667$, $df = (2-1)(3-1) = 2$, $\chi^2_{0.95,\,2} = 5.991$. Since $16.667 > 5.991$, reject $H_0$ ($p \approx 0.0002$): product preference depends on gender.

> [!WATCH-OUT]
> - Use **counts**, never percentages or means, in a $\chi^2$ test.
> - The condition is on the **expected** counts ($E \ge 5$), not the observed ones.
> - Subtract one df for every parameter estimated from the data in a goodness-of-fit test.
> - For a $2 \times 2$ table $df = 1$. Some textbooks apply Yates' continuity correction there ($\lvert O - E\rvert - 0.5$ in the numerator); say so if you use it.
> - The $\chi^2$ test shows *that* there is an association, not *how strong* or *in which direction*.

## Several independent samples: one-way ANOVA

### Definition

**One-way analysis of variance (ANOVA)** compares the means of $k \ge 3$ independent groups. $H_0: \mu_1 = \mu_2 = \dots = \mu_k$; $H_1$: at least two means differ. Assumptions: independent random samples, normal populations, **equal variances**.

Notation: group $i$ has $n_i$ observations $x_{ij}$ and mean $\bar x_i$; $N = \sum n_i$; the grand mean is $\bar x$. The total variation splits into two parts:

$$
\underbrace{\sum_{i}\sum_{j} (x_{ij} - \bar x)^2}_{SST \text{ (total)}}
= \underbrace{\sum_i n_i(\bar x_i - \bar x)^2}_{SSB \text{ (between groups)}}
+ \underbrace{\sum_i\sum_j (x_{ij} - \bar x_i)^2}_{SSW \text{ (within groups)}} .
$$

(Some books write SSA or SS(treatment) for SSB and SSE or SS(error) for SSW.)

The **ANOVA table**:

| Source | SS | df | MS | F |
|---|---|---|---|---|
| Between groups | $SSB$ | $k - 1$ | $MSB = SSB/(k-1)$ | $F = MSB/MSW$ |
| Within groups | $SSW$ | $N - k$ | $MSW = SSW/(N-k)$ | |
| Total | $SST$ | $N - 1$ | | |

Reject $H_0$ if $F > F_{1-\alpha,\,(k-1,\ N-k)}$. The test is right-tailed.

### Intuition

- $MSW$ estimates the common variance $\sigma^2$ whether or not $H_0$ is true (it only looks inside groups).
- $MSB$ also estimates $\sigma^2$ **if $H_0$ is true**, but becomes larger when the group means really differ.
- So $F = MSB/MSW \approx 1$ under $H_0$, and a large $F$ means the group means are more spread out than chance allows.
- Why not run many $t$-tests? With $k = 3$ groups there are 3 pairwise tests, and the chance of at least one false rejection grows to about $1 - 0.95^3 \approx 14\%$. ANOVA tests all means at once at level $\alpha$. With $k = 2$, ANOVA is equivalent to the pooled two-sided $t$-test ($F = t^2$).

> [!EXAMPLE] One-way ANOVA with three teaching methods
> Test scores of three groups ($k = 3$, $n_i = 4$, $N = 12$). $\alpha = 0.05$.
>
> | Group A | Group B | Group C |
> |---|---|---|
> | 5 | 8 | 4 |
> | 7 | 9 | 5 |
> | 6 | 7 | 6 |
> | 6 | 8 | 5 |
> | $\bar x_A = 6$ | $\bar x_B = 8$ | $\bar x_C = 5$ |
>
> **Step 1, grand mean.** $\bar x = (24 + 32 + 20)/12 = 76/12 = 6.333$.
>
> **Step 2, SSB.**
> $$
> SSB = 4\left[(6 - 6.333)^2 + (8 - 6.333)^2 + (5 - 6.333)^2\right] = 4\,(0.111 + 2.778 + 1.778) = 18.667 .
> $$
>
> **Step 3, SSW.** A: $1 + 1 + 0 + 0 = 2$; B: $0 + 1 + 1 + 0 = 2$; C: $1 + 0 + 1 + 0 = 2$. So $SSW = 6$.
>
> **Step 4, check.** Directly, $SST = \sum (x_{ij} - 6.333)^2 = 24.667 = 18.667 + 6$, as it must be.
>
> **Step 5, ANOVA table.**
>
> | Source | SS | df | MS | F |
> |---|---|---|---|---|
> | Between | 18.667 | 2 | 9.333 | 14.0 |
> | Within | 6.000 | 9 | 0.667 | |
> | Total | 24.667 | 11 | | |
>
> **Step 6, decision.** $F_{0.95,\,(2, 9)} = 4.256$. Since $14.0 > 4.256$, reject $H_0$ ($p \approx 0.002$): at least one teaching method gives a different mean score.

> [!WATCH-OUT]
> - SSB is weighted by the group sizes $n_i$. Forgetting the factor $n_i$ is the most common error.
> - The df are $k - 1$ and $N - k$; they add up to $N - 1$.
> - $F$ is a ratio of **mean squares**, not of sums of squares.
> - Rejecting $H_0$ says only that *some* means differ, not *which*. A post-hoc test (e.g. Tukey or Bonferroni) is needed to find them.
> - ANOVA assumes equal variances. If the data are clearly non-normal, use the Kruskal–Wallis test.

## Several independent samples, non-parametric: the Kruskal–Wallis test

### Definition

The **Kruskal–Wallis $H$ test** is the rank-based alternative to one-way ANOVA (and the extension of Mann–Whitney to $k \ge 3$ groups). $H_0$: all $k$ populations have the same distribution (same median).

1. Pool all $N = \sum n_i$ observations and rank them 1 to $N$ (ties get average ranks).
2. Let $R_i$ be the rank sum of group $i$.
3. Compute
$$
H = \frac{12}{N(N + 1)} \sum_{i=1}^{k} \frac{R_i^2}{n_i} - 3(N + 1) .
$$
4. **Large samples** (each $n_i \ge 5$ is the usual rule): under $H_0$, $H \approx \chi^2_{k-1}$. Reject if $H > \chi^2_{1-\alpha,\,k-1}$.
5. **Small samples:** compare $H$ with special Kruskal–Wallis tables of exact critical values.

### Intuition

If $H_0$ holds, each group should get a fair share of low and high ranks, so every average rank $R_i/n_i$ is close to the overall average $(N+1)/2$. $H$ measures how far the average ranks are spread apart, in the same spirit as $SSB$ in ANOVA but on ranks.

> [!EXAMPLE] Kruskal–Wallis with three groups
> Three groups of four observations. A: 12, 15, 17, 20. B: 22, 25, 18, 27. C: 10, 13, 11, 14. $\alpha = 0.05$.
>
> **Step 1, ranks of the pooled sample (N = 12).**
>
> | value | 10 | 11 | 12 | 13 | 14 | 15 | 17 | 18 | 20 | 22 | 25 | 27 |
> |---|---|---|---|---|---|---|---|---|---|---|---|---|
> | group | C | C | A | C | C | A | A | B | A | B | B | B |
> | rank | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
>
> **Step 2, rank sums.** $R_A = 3 + 6 + 7 + 9 = 25$, $R_B = 8 + 10 + 11 + 12 = 41$, $R_C = 1 + 2 + 4 + 5 = 12$. Check: $25 + 41 + 12 = 78 = 12 \cdot 13/2$.
>
> **Step 3, statistic.**
> $$
> H = \frac{12}{12 \cdot 13}\left(\frac{25^2}{4} + \frac{41^2}{4} + \frac{12^2}{4}\right) - 3 \cdot 13 = \frac{12}{156} \cdot \frac{625 + 1681 + 144}{4} - 39 = 0.07692 \cdot 612.5 - 39 = 8.115 .
> $$
>
> **Step 4, decision.** $df = k - 1 = 2$, $\chi^2_{0.95,\,2} = 5.991$. Since $8.115 > 5.991$, reject $H_0$ ($p \approx 0.017$). (With $n_i = 4$ the exact table is more appropriate; its 5% critical value for sizes 4, 4, 4 is about 5.69, so the conclusion is the same.)

> [!WATCH-OUT]
> - The "$-3(N+1)$" term is outside the sum; it is subtracted once.
> - Square the **rank sums** $R_i$ and divide by $n_i$; do not square average ranks without adjusting.
> - $df = k - 1$ (number of groups minus one), not $N - 1$.
> - Like ANOVA, a significant $H$ says only that the groups are not all the same; follow up with pairwise comparisons.

## Choosing the right test

### Definition

The choice depends on four questions:

1. **What is the parameter or question?** Mean, proportion, variance, distribution shape, association between categories.
2. **How many samples?** One, two or several.
3. **Independent or paired?** Same subjects measured twice means paired.
4. **Are the parametric assumptions plausible?** Normal data (or large $n$), equal variances where needed, interval-scale measurements. If not, use the non-parametric counterpart.

```mermaid
flowchart TD
    S["What do you compare?"] --> C1{"Counts in categories?"}
    C1 -- "Yes" --> CH["Chi-square: goodness of fit or independence"]
    C1 -- "No, measurements" --> G{"How many samples?"}
    G -- "One" --> O{"Normal data or large n?"}
    O -- "Yes" --> O1["z-test (sigma known) or t-test"]
    O -- "No" --> O2["Sign test or Wilcoxon signed-rank"]
    G -- "Two" --> P{"Paired?"}
    P -- "Yes" --> P1{"Normal differences?"}
    P1 -- "Yes" --> P2["Paired t-test"]
    P1 -- "No" --> P3["Sign test or Wilcoxon signed-rank"]
    P -- "No" --> I{"Normal populations?"}
    I -- "Yes" --> I1["Two-sample z, pooled t or Welch t"]
    I -- "No" --> I2["Mann-Whitney U"]
    G -- "Three or more" --> K{"Normal, equal variances?"}
    K -- "Yes" --> K1["One-way ANOVA"]
    K -- "No" --> K2["Kruskal-Wallis"]
```

### Intuition

Every parametric test has a non-parametric "twin":

| Situation | Parametric | Non-parametric |
|---|---|---|
| One sample, location | $z$ / $t$-test | sign test, Wilcoxon signed-rank |
| Two paired samples | paired $t$-test | sign test, Wilcoxon signed-rank on differences |
| Two independent samples | two-sample $z$ / $t$-test | Mann–Whitney $U$ |
| $k \ge 3$ independent samples | one-way ANOVA | Kruskal–Wallis |

Non-parametric tests are safer when assumptions fail, but when the data really are normal they are somewhat less powerful (they need a larger sample to detect the same effect).

> [!EXAMPLE] Picking tests for four scenarios
> 1. *Mean weight of 25 packets vs. the nominal 250 g; $\sigma$ unknown, data look normal.* One-sample $t$-test, $df = 24$.
> 2. *Reaction time of 10 drivers before and after drinking coffee; differences are skewed with an outlier.* Wilcoxon signed-rank test (or sign test) on the differences.
> 3. *Customer satisfaction (1–5 scale) in four branches.* Ordinal data, several groups: Kruskal–Wallis.
> 4. *Is smoking status (yes/no) related to education level (3 levels)?* $\chi^2$ test of independence on a $2 \times 3$ table, $df = 2$.

> [!WATCH-OUT]
> - "Paired vs. independent" is decided by the **design**, not by whether $n_1 = n_2$. Two independent groups of 10 are still independent.
> - Ordinal data (ratings, rankings) call for rank-based tests; computing means of ranks of a 1–5 scale with a $t$-test is questionable.
> - Large samples rescue the normality assumption for tests about **means** (central limit theorem), but **not** for the $\chi^2$ variance test or the $F$-test.

## Formula and cheat sheet

### Decision rules

- Reject $H_0$ if the statistic is in the critical region $\iff$ $p \le \alpha$.
- Two-sided: split $\alpha$ into two tails; p-value $= 2 \times$ one tail.
- Type I error $= \alpha$; type II error $= \beta$; power $= 1 - \beta$.

### Parametric tests

| Test | Statistic | Distribution under $H_0$ |
|---|---|---|
| Mean, $\sigma$ known | $Z = \dfrac{\bar x - \mu_0}{\sigma/\sqrt n}$ | $N(0,1)$ |
| Mean, $\sigma$ unknown | $T = \dfrac{\bar x - \mu_0}{s/\sqrt n}$ | $t_{n-1}$ |
| Proportion | $Z = \dfrac{\hat p - p_0}{\sqrt{p_0(1-p_0)/n}}$ | $\approx N(0,1)$ |
| Variance | $\chi^2 = \dfrac{(n-1)s^2}{\sigma_0^2}$ | $\chi^2_{n-1}$ |
| Two means, $z$ | $Z = \dfrac{\bar x_1 - \bar x_2}{\sqrt{\sigma_1^2/n_1 + \sigma_2^2/n_2}}$ | $N(0,1)$ |
| Two means, pooled $t$ | $T = \dfrac{\bar x_1 - \bar x_2}{s_p\sqrt{1/n_1 + 1/n_2}}$ | $t_{n_1+n_2-2}$ |
| Pooled variance | $s_p^2 = \dfrac{(n_1-1)s_1^2 + (n_2-1)s_2^2}{n_1+n_2-2}$ | |
| Two means, Welch | $T = \dfrac{\bar x_1 - \bar x_2}{\sqrt{s_1^2/n_1 + s_2^2/n_2}}$ | $t_{df}$, Welch–Satterthwaite df |
| Paired | $T = \dfrac{\bar d}{s_d/\sqrt n}$ | $t_{n-1}$ |
| Two variances | $F = s_1^2/s_2^2$ (larger on top) | $F_{(n_1-1,\,n_2-1)}$ |
| One-way ANOVA | $F = \dfrac{SSB/(k-1)}{SSW/(N-k)}$ | $F_{(k-1,\,N-k)}$ |

ANOVA: $SST = SSB + SSW$, $SSB = \sum n_i(\bar x_i - \bar x)^2$, $SSW = \sum_i\sum_j (x_{ij} - \bar x_i)^2$, df $N - 1 = (k-1) + (N-k)$.

### Non-parametric tests

| Test | Statistic | Large-sample approximation |
|---|---|---|
| Sign test | $X$ = number of $+$ signs, $X \sim B(n, 0.5)$ | $Z = \dfrac{X - n/2}{\sqrt n/2}$ |
| Wilcoxon signed-rank | $T = \min(T^+, T^-)$, $T^+ + T^- = \frac{n(n+1)}{2}$ | $\mu_T = \frac{n(n+1)}{4}$, $\sigma_T^2 = \frac{n(n+1)(2n+1)}{24}$ |
| Mann–Whitney | $U_i = R_i - \frac{n_i(n_i+1)}{2}$, $U_1 + U_2 = n_1n_2$ | $\mu_U = \frac{n_1n_2}{2}$, $\sigma_U^2 = \frac{n_1n_2(n_1+n_2+1)}{12}$ |
| Kruskal–Wallis | $H = \frac{12}{N(N+1)}\sum \frac{R_i^2}{n_i} - 3(N+1)$ | $\chi^2_{k-1}$ |
| $\chi^2$ goodness of fit | $\sum \frac{(O-E)^2}{E}$, $E_i = np_i$ | $\chi^2_{k-1-m}$ |
| $\chi^2$ independence | $\sum \frac{(O-E)^2}{E}$, $E_{ij} = \frac{R_iC_j}{n}$ | $\chi^2_{(r-1)(c-1)}$ |

Small-sample Wilcoxon and Mann–Whitney: reject when the statistic is **at or below** the table value.

### Critical values used in this lesson ($q$-quantiles)

| | value | | value |
|---|---|---|---|
| $z_{0.95}$ | 1.645 | $t_{0.975,\,7}$ | 2.365 |
| $z_{0.975}$ | 1.960 | $t_{0.975,\,15}$ | 2.131 |
| $z_{0.99}$ | 2.326 | $t_{0.95,\,20}$ / $t_{0.975,\,20}$ | 1.725 / 2.086 |
| $z_{0.995}$ | 2.576 | $t_{0.95,\,5}$ / $t_{0.975,\,5}$ | 2.015 / 2.571 |
| $\chi^2_{0.95,\,1}$ | 3.841 | $\chi^2_{0.95,\,2}$ | 5.991 |
| $\chi^2_{0.95,\,5}$ | 11.070 | $\chi^2_{0.95,\,19}$ | 30.144 |
| $F_{0.95,\,(2,9)}$ | 4.256 | $F_{0.975,\,(11,9)}$ | 3.912 |

## How it's asked in the exam

The exam text has four parts, and a typical oral or written answer touches each of them.

### Typical questions

1. *Explain the fundamentals of hypothesis testing.* $H_0$ and $H_1$, one- and two-sided alternatives, significance level, test statistic, critical region, p-value, type I and type II errors, power; the five-step procedure.
2. *Describe the parametric tests for a single sample.* $z$-test and $t$-test for a mean (when to use which), proportion test, $\chi^2$ variance test, with formulas and assumptions.
3. *Describe the parametric tests for two samples.* Independent $z$ / pooled $t$ / Welch, paired $t$, $F$-test for variances; the difference between independent and paired designs.
4. *What are non-parametric tests, and when are they used?* Sign test, Wilcoxon signed-rank, Mann–Whitney, $\chi^2$ tests; small-sample tables vs. large-sample normal approximations.
5. *How do you test several independent samples?* One-way ANOVA with the decomposition $SST = SSB + SSW$ and the ANOVA table; Kruskal–Wallis as the non-parametric alternative; why not many $t$-tests.
6. *Compute* a test from given data: typically a one-sample or two-sample $t$, a paired $t$, a $\chi^2$ contingency table, a small ANOVA, or a rank test.

### How to structure an answer

1. **Name the test** and say why it fits (parameter, number of samples, paired or not, assumptions).
2. **State $H_0$ and $H_1$** with the right direction.
3. **Write the statistic** and its distribution with df.
4. **Compute** step by step, with intermediate values.
5. **Compare** with the critical value (quote it) or give the p-value.
6. **Conclude in words** in the language of the problem.

> [!EXAM-TIP]
> Always write the full chain "$H_0$, $H_1$, $\alpha$, statistic, df, critical value, decision, conclusion in words". Examiners give most of the marks for the chain, not for the final number. A correct statistic with no stated hypotheses or conclusion loses marks.

> [!EXAM-TIP]
> Know the **non-parametric twin** of each parametric test (table in "Choosing the right test") and one reason to prefer each: parametric tests are more powerful when assumptions hold; non-parametric tests are robust to outliers, skewness and ordinal data.

> [!EXAM-TIP]
> Use the built-in checks: $T^+ + T^- = n(n+1)/2$, $R_1 + R_2 = N(N+1)/2$, $U_1 + U_2 = n_1 n_2$, $SST = SSB + SSW$, and row/column totals of expected counts equal the observed totals. They take seconds and catch most slips.

## Summary

- A hypothesis test decides between $H_0$ (contains the equality) and $H_1$ (one- or two-sided) using a test statistic whose distribution under $H_0$ is known.
- **Type I error** = rejecting a true $H_0$ (probability $\alpha$); **type II error** = keeping a false $H_0$ (probability $\beta$); **power** $= 1 - \beta$ grows with $n$, effect size and $\alpha$.
- Reject $H_0$ when the statistic falls in the **critical region**, equivalently when the **p-value** $\le \alpha$. The p-value is computed assuming $H_0$ and is not the probability that $H_0$ is true.
- **One sample:** $z$-test ($\sigma$ known or large $n$), $t$-test with $df = n-1$ ($\sigma$ unknown), proportion $z$-test using $p_0$ in the standard error, $\chi^2 = (n-1)s^2/\sigma_0^2$ for a variance.
- **Two samples:** independent $z$, pooled $t$ ($df = n_1 + n_2 - 2$) or Welch $t$; **paired** $t$ = one-sample $t$ on the differences; $F = s_1^2/s_2^2$ for equal variances.
- **Non-parametric:** sign test (binomial with $p = 0.5$), Wilcoxon signed-rank (ranks of $\lvert d_i\rvert$), Mann–Whitney $U$ (ranks of the pooled sample); small samples use exact tables (small statistic is significant), large samples use a normal approximation.
- **$\chi^2$ tests** on counts: $\sum (O-E)^2/E$, goodness of fit with $df = k - 1 - m$, independence/homogeneity with $E_{ij} = R_iC_j/n$ and $df = (r-1)(c-1)$; expected counts at least 5.
- **Several samples:** one-way ANOVA splits $SST = SSB + SSW$ and uses $F = MSB/MSW$ with $(k-1, N-k)$ df; the non-parametric alternative is **Kruskal–Wallis** $H \approx \chi^2_{k-1}$.
- Choose the test from the parameter, the number of samples, independent vs. paired, and whether normality is plausible.
