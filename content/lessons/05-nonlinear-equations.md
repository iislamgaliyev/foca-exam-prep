# Numerical solution of non-linear equations

## Overview and key terms

Many equations cannot be solved with a closed formula. Examples are $x^3 - x - 2 = 0$, $\cos x = x$ or $e^{-x} = x$. There is no simple algebraic expression for their roots. **Numerical methods** solve such equations *approximately*: they produce a sequence of numbers $x_0, x_1, x_2, \dots$ that get closer and closer to a root. We stop when the approximation is good enough.

The general problem is:

$$
\text{find } x^* \text{ such that } f(x^*) = 0,
$$

where $f$ is a given (usually continuous) function. A number $x^*$ with $f(x^*) = 0$ is called a **root** of the equation, or a **zero** of $f$.

The exam topic lists these methods:

- **Bisection** (interval halving).
- **Regula falsi** (the *false position* method). The official exam text writes it as "Regular Fails". This is a misspelling of the Latin name *regula falsi*.
- **Newton's method** (the Newton–Raphson method, or tangent method).
- **Secant method**.
- **Fixed point iteration**.
- For **systems** of non-linear equations: Newton's method (with the Jacobian matrix) and fixed point iteration.

Almost every method has the same structure. You start from one or two initial guesses (or an interval). You apply an update rule again and again. You stop when a **stopping criterion** is satisfied. The methods differ in what information they need ($f$ only, or also $f'$), whether they are guaranteed to converge, and how fast they converge.

| Term | Meaning |
|---|---|
| Root / zero | A number $x^*$ with $f(x^*) = 0$ |
| Iteration | Repeating an update rule: $x_{k+1} = \Phi(x_k)$ or similar |
| Iterate | One element $x_k$ of the sequence produced by the method |
| Bracket | An interval $[a,b]$ with $f(a)\,f(b) < 0$, so it surely contains a root |
| Root isolation | Finding intervals that each contain exactly one root |
| Error | $e_k = x_k - x^*$, the distance of the iterate from the root |
| Convergence | $x_k \to x^*$ as $k \to \infty$ |
| Order of convergence $p$ | How fast the error shrinks: $\lvert e_{k+1}\rvert \approx C \lvert e_k\rvert^p$ |
| Linear / quadratic convergence | Order $p = 1$ (with $C<1$) / order $p = 2$ |
| Fixed point | A number $x^*$ with $g(x^*) = x^*$ |
| Contraction | A map $g$ with $\lvert g(x) - g(y)\rvert \le q\,\lvert x - y\rvert$ for some $q < 1$ |
| Jacobian matrix | The matrix of partial derivatives of a vector function $F$ |
| Tolerance $\varepsilon$ | The accuracy we want to reach |

> [!NOTE] Running example
> To compare the methods, most sections use the same equation:
> $$
> f(x) = x^3 - x - 2 = 0, \qquad x^* \approx 1.521380.
> $$
> It has exactly one real root, and it lies in $[1, 2]$ because $f(1) = -2 < 0$ and $f(2) = 4 > 0$.

## Root isolation, convergence order and stopping

Before we run any method, we need to know *roughly where* the root is. We also need a way to measure *how fast* a method works and *when to stop*.

### Bolzano's theorem

**Definition (Bolzano's theorem, intermediate value theorem).** If $f$ is continuous on $[a,b]$ and $f(a)$ and $f(b)$ have opposite signs, that is

$$
f(a)\cdot f(b) < 0,
$$

then there is at least one $x^* \in (a,b)$ with $f(x^*) = 0$.

**Intuition.** A continuous graph cannot jump. If it is below the $x$-axis at $a$ and above it at $b$, it must cross the axis somewhere in between.

If, in addition, $f$ is **strictly monotone** on $[a,b]$ (for example $f'(x) > 0$ everywhere on the interval), the root is **unique** in $[a,b]$.

### Isolating roots

**Root isolation** means finding intervals that each contain exactly one root. Typical tools:

1. A table of values of $f$: look for sign changes.
2. A sketch of the graph. Often it helps to rewrite $f(x) = 0$ as $h_1(x) = h_2(x)$ and look for intersections of two simple graphs (e.g. $\cos x = x$: intersection of $y = \cos x$ and $y = x$).
3. The sign of $f'$, to prove that the root in an interval is unique.

> [!EXAMPLE] Isolating the root of $x^3 - x - 2 = 0$
> Table of values:
>
> | $x$ | $0$ | $1$ | $1.5$ | $2$ |
> |---|---|---|---|---|
> | $f(x)$ | $-2$ | $-2$ | $-0.125$ | $4$ |
>
> - The sign changes between $1.5$ and $2$. By Bolzano's theorem there is a root in $[1.5, 2]$ (and so also in $[1, 2]$).
> - $f'(x) = 3x^2 - 1 > 0$ for $x \ge 1$, so $f$ is strictly increasing on $[1,2]$. The root there is unique.
> - For $x < 1$: the local maximum of $f$ is at $x = -1/\sqrt{3}$ with value $f \approx -1.615 < 0$, so there is no other real root.

### Order of convergence

Let $e_k = x_k - x^*$ be the error. A convergent method has **order $p \ge 1$** if

$$
\lim_{k\to\infty} \frac{\lvert e_{k+1}\rvert}{\lvert e_k\rvert^{p}} = C, \qquad 0 < C < \infty,
$$

(for $p = 1$ we also need $C < 1$).

- $p = 1$: **linear** convergence. Each step multiplies the error by about $C$. You gain a *fixed number* of correct digits per step (fewer if $C$ is close to 1).
- $1 < p < 2$: **superlinear** convergence (e.g. the secant method, $p \approx 1.618$).
- $p = 2$: **quadratic** convergence. The number of correct digits roughly **doubles** in each step (Newton's method).

> [!EXAMPLE] Seeing quadratic convergence
> Newton's method for $x^2 - 2 = 0$ from $x_0 = 1$ gives these errors $\lvert e_k\rvert = \lvert x_k - \sqrt 2\rvert$:
>
> | $k$ | $x_k$ | $\lvert e_k\rvert$ | $\lvert e_k\rvert / \lvert e_{k-1}\rvert^2$ |
> |---|---|---|---|
> | 0 | 1.0000000000 | $4.14\cdot10^{-1}$ | – |
> | 1 | 1.5000000000 | $8.58\cdot10^{-2}$ | 0.500 |
> | 2 | 1.4166666667 | $2.45\cdot10^{-3}$ | 0.333 |
> | 3 | 1.4142156863 | $2.12\cdot10^{-6}$ | 0.353 |
> | 4 | 1.4142135624 | $1.59\cdot10^{-12}$ | 0.354 |
>
> The exponent of the error roughly doubles each step ($10^{-3} \to 10^{-6} \to 10^{-12}$), and the ratio $\lvert e_k\rvert/\lvert e_{k-1}\rvert^2$ settles near $C = \frac{f''(x^*)}{2 f'(x^*)} = \frac{1}{2\sqrt2} \approx 0.354$. That is quadratic convergence.

### Stopping criteria

We do not know $x^*$, so we cannot compute the error directly. Common practical stopping rules (often combined, with a maximum number of iterations as a safety net):

| Criterion | Formula | Comment |
|---|---|---|
| Step size | $\lvert x_{k+1} - x_k\rvert < \varepsilon$ | Most common; good for fast methods |
| Relative step | $\lvert x_{k+1} - x_k\rvert < \varepsilon \lvert x_{k+1}\rvert$ | Use when the root is large or small |
| Residual | $\lvert f(x_k)\rvert < \delta$ | Small $f$ does not always mean small error |
| Bracket width | $(b_k - a_k)/2 < \varepsilon$ | For bracketing methods (bisection) |
| Max iterations | $k \ge k_{\max}$ | Always add it, to stop divergent runs |

> [!WATCH-OUT] Common pitfalls
> - Bolzano needs **continuity**. $f(x) = 1/x$ changes sign on $[-1, 1]$ but has no root: it is not continuous at 0.
> - $f(a) f(b) > 0$ does **not** prove there is no root. There could be two roots (or zero roots) in between. Example: $x^2 - 1$ on $[-2, 2]$.
> - A small residual $\lvert f(x_k)\rvert$ does not guarantee a small error if $f$ is very flat near the root.
> - For linear convergence the constant $C$ matters a lot: $C = 0.1$ gives one new digit per step, $C = 0.9$ needs about 22 steps per digit.

## Bisection method

**Definition.** Bisection starts from a bracket $[a_0, b_0]$ with $f(a_0) f(b_0) < 0$. In every step it computes the midpoint

$$
c_k = \frac{a_k + b_k}{2}
$$

and keeps the half of the interval in which the sign change is:

- if $f(a_k)\, f(c_k) < 0$, the root is in $[a_k, c_k]$: set $a_{k+1} = a_k$, $b_{k+1} = c_k$;
- otherwise the root is in $[c_k, b_k]$: set $a_{k+1} = c_k$, $b_{k+1} = b_k$;
- if $f(c_k) = 0$, we found the root exactly.

**Intuition.** It is like the "guess a number between 1 and 100" game: each question halves the set of possible answers. Bisection uses only the **sign** of $f$, never its size.

```mermaid
flowchart TD
    S["Start: a, b with f(a)*f(b) < 0, tolerance eps"] --> M["c = (a + b) / 2"]
    M --> Z{"f(c) = 0 or (b - a)/2 < eps ?"}
    Z -- yes --> E["Stop: root is approximately c"]
    Z -- no --> T{"f(a)*f(c) < 0 ?"}
    T -- yes --> L["b = c"]
    T -- no --> R["a = c"]
    L --> M
    R --> M
```

### Error bound and number of steps

The interval length halves in each step: $b_k - a_k = \dfrac{b_0 - a_0}{2^k}$. The root lies in $[a_k, b_k]$ and $c_k$ is its midpoint, so

$$
\lvert c_k - x^*\rvert \le \frac{b_0 - a_0}{2^{k+1}}, \qquad k = 0, 1, 2, \dots
$$

So the $n$-th midpoint we compute ($n = k+1$) has error at most $(b_0 - a_0)/2^n$. To guarantee an error at most $\varepsilon$ we need

$$
\frac{b_0 - a_0}{2^n} \le \varepsilon \quad\Longleftrightarrow\quad n \ge \log_2 \frac{b_0 - a_0}{\varepsilon}.
$$

The number of steps can be computed **in advance**, and it does not depend on $f$.

### Properties

- **Always converges** if $f$ is continuous and the start interval is a bracket.
- **Linear** convergence: the error bound is halved per step ($C = 1/2$). One decimal digit costs about $\log_2 10 \approx 3.32$ steps.
- Needs only function values (one new $f$ evaluation per step), no derivative.
- Slow compared with Newton or secant. Often used to get a good starting point for a faster method.

> [!EXAMPLE] Bisection for $x^3 - x - 2 = 0$ on $[1, 2]$
> $f(1) = -2 < 0$, $f(2) = 4 > 0$. The error bound column is $(b_k - a_k)/2$.
>
> | $k$ | $a_k$ | $b_k$ | $c_k$ | $f(c_k)$ | bound $\lvert c_k - x^*\rvert \le$ |
> |---|---|---|---|---|---|
> | 0 | 1.000000 | 2.000000 | 1.500000 | $-0.125000$ | 0.500000 |
> | 1 | 1.500000 | 2.000000 | 1.750000 | $1.609375$ | 0.250000 |
> | 2 | 1.500000 | 1.750000 | 1.625000 | $0.666016$ | 0.125000 |
> | 3 | 1.500000 | 1.625000 | 1.562500 | $0.252197$ | 0.062500 |
> | 4 | 1.500000 | 1.562500 | 1.531250 | $0.059113$ | 0.031250 |
> | 5 | 1.500000 | 1.531250 | 1.515625 | $-0.034054$ | 0.015625 |
> | 6 | 1.515625 | 1.531250 | 1.523438 | $0.012250$ | 0.007813 |
> | 7 | 1.515625 | 1.523438 | 1.519531 | $-0.010971$ | 0.003906 |
>
> Reading row 0: $f(1.5) = 3.375 - 1.5 - 2 = -0.125 < 0$. The sign at $a_0 = 1$ is also negative, so the sign change is in $[1.5, 2]$ and we set $a_1 = 1.5$.
>
> After 8 midpoints the bound is $1/2^8 \approx 0.0039$. The true error of $c_7$ is $\lvert 1.519531 - 1.521380\rvert \approx 0.0018$, inside the bound.

> [!EXAMPLE] How many steps for 6 decimals?
> On $[1, 2]$ with $\varepsilon = 10^{-6}$:
> $$
> n \ge \log_2 \frac{2 - 1}{10^{-6}} = \log_2 10^6 \approx 19.93 \quad\Rightarrow\quad n = 20 \text{ midpoints}.
> $$
> On $[0,1]$ with $\varepsilon = 10^{-3}$: $n \ge \log_2 1000 \approx 9.97$, so $n = 10$.

> [!WATCH-OUT] Common pitfalls
> - The start interval **must** be a bracket: $f(a)f(b) < 0$. Without a sign change bisection cannot start.
> - Bisection cannot find a root of **even multiplicity** such as $x^* = 1$ for $(x-1)^2$: the function does not change sign there.
> - If the bracket contains several roots, bisection finds *one* of them; you do not control which.
> - Be careful with the off-by-one in the step formula. State your convention: here the $n$-th midpoint has error $\le (b-a)/2^n$.
> - Testing $f(a) f(c) < 0$ in floating point can underflow for tiny values; real codes compare signs instead of multiplying.

## Regula falsi (false position) method

**Definition.** Regula falsi is a bracketing method like bisection. But instead of the midpoint, it takes the point where the **straight line (chord)** through $(a, f(a))$ and $(b, f(b))$ crosses the $x$-axis:

$$
c = b - f(b)\,\frac{b - a}{f(b) - f(a)} \;=\; \frac{a\,f(b) - b\,f(a)}{f(b) - f(a)}.
$$

Then, exactly as in bisection, it keeps the sub-interval $[a, c]$ or $[c, b]$ that still has a sign change. (The exam text calls it "Regular Fails"; the correct name is *regula falsi*, Latin for "rule of the false position".)

**Intuition.** Bisection ignores the size of $f$. If $\lvert f(a)\rvert$ is small and $\lvert f(b)\rvert$ is large, the root is probably closer to $a$. The chord uses this information: it replaces $f$ by a linear function on $[a,b]$ and takes its root.

**Derivation.** The line through $(a, f(a))$ and $(b, f(b))$ is $y = f(b) + \frac{f(b)-f(a)}{b-a}(x - b)$. Setting $y = 0$ and solving for $x$ gives the formula for $c$.

### Properties

- **Always converges** for a continuous $f$ and a valid bracket (the bracket is kept).
- Convergence is usually **linear**. Often it is faster than bisection, but it can also be much slower.
- **One endpoint can get stuck.** If $f$ is convex (or concave) on the interval, the chord always lands on the same side of the root, and one endpoint never moves. Then the bracket width does **not** go to zero, and you must stop on $\lvert c_{k+1} - c_k\rvert$ or $\lvert f(c_k)\rvert$, not on the bracket width.
- Improved variants (Illinois method, Anderson–Björck) fix the stuck endpoint by halving its stored function value.

> [!EXAMPLE] Regula falsi for $x^3 - x - 2 = 0$ on $[1, 2]$
> First step: $c_0 = 2 - 4\cdot\dfrac{2-1}{4-(-2)} = 2 - \dfrac{4}{6} = 1.333333$, and $f(c_0) = -0.962963 < 0$, so $a$ moves to $c_0$.
>
> | $k$ | $a_k$ | $b_k$ | $f(a_k)$ | $f(b_k)$ | $c_k$ | $f(c_k)$ |
> |---|---|---|---|---|---|---|
> | 0 | 1.000000 | 2.000000 | $-2.000000$ | 4.000000 | 1.333333 | $-0.962963$ |
> | 1 | 1.333333 | 2.000000 | $-0.962963$ | 4.000000 | 1.462687 | $-0.333339$ |
> | 2 | 1.462687 | 2.000000 | $-0.333339$ | 4.000000 | 1.504019 | $-0.101818$ |
> | 3 | 1.504019 | 2.000000 | $-0.101818$ | 4.000000 | 1.516331 | $-0.029895$ |
> | 4 | 1.516331 | 2.000000 | $-0.029895$ | 4.000000 | 1.519919 | $-0.008675$ |
> | 5 | 1.519919 | 2.000000 | $-0.008675$ | 4.000000 | 1.520957 | $-0.002509$ |
> | 6 | 1.520957 | 2.000000 | $-0.002509$ | 4.000000 | 1.521258 | $-0.000725$ |
>
> Observe: $f(x) = x^3 - x - 2$ is convex on $[1,2]$ ($f''(x) = 6x > 0$), so every $c_k$ lies left of the root and **$b = 2$ never moves**. The iterates still converge to $1.521380$, but only linearly: each error is about $0.29$ times the previous one. The bracket width stays above $0.47$.

> [!EXAMPLE] One step by hand: $x^2 - 2 = 0$ on $[1, 2]$
> $f(1) = -1$, $f(2) = 2$. Then $c = 2 - 2\cdot\dfrac{1}{2 - (-1)} = 2 - \dfrac{2}{3} = 1.333333$. $f(c) = 1.777778 - 2 = -0.222222 < 0$, so the new bracket is $[1.333333, 2]$. The next point is $c = 1.4$ (with $f(1.4) = -0.04$).

> [!WATCH-OUT] Common pitfalls
> - Do not stop on "bracket width $< \varepsilon$" for regula falsi: with a stuck endpoint the width may never become small.
> - Regula falsi is **not** the secant method. Both use a chord, but regula falsi keeps a bracket (and is therefore safe but often only linear); the secant method always uses the two **latest** points (and is faster but can diverge).
> - Mixing up signs in the formula is the most common exam error. Check: $c$ must lie between $a$ and $b$.

## Newton's method

**Definition.** Newton's method (Newton–Raphson method) starts from one guess $x_0$ and iterates

$$
x_{k+1} = x_k - \frac{f(x_k)}{f'(x_k)}, \qquad k = 0, 1, 2, \dots
$$

It needs $f$ to be differentiable and $f'(x_k) \ne 0$.

**Intuition and derivation (tangent line).** Near $x_k$, replace the curve by its tangent line:

$$
t(x) = f(x_k) + f'(x_k)\,(x - x_k).
$$

The root of the tangent, $t(x) = 0$, is $x = x_k - f(x_k)/f'(x_k)$. We take it as the next guess. Equivalently, it is the first-order Taylor expansion of $f$ around $x_k$, set to zero.

```mermaid
flowchart TD
    A["Choose x0, tolerance eps, kmax"] --> B["Compute f(xk) and f'(xk)"]
    B --> C{"f'(xk) close to 0 ?"}
    C -- yes --> F["Stop: method fails, choose another x0"]
    C -- no --> D["x_new = xk - f(xk) / f'(xk)"]
    D --> E{"abs(x_new - xk) < eps ?"}
    E -- yes --> G["Stop: root is approximately x_new"]
    E -- no --> H{"k = kmax ?"}
    H -- yes --> F
    H -- no --> B
```

### Convergence

- **Quadratic** convergence ($p = 2$) for a **simple root** ($f(x^*) = 0$, $f'(x^*) \ne 0$), if $f$ is twice continuously differentiable and $x_0$ is close enough to $x^*$:
$$
\lvert e_{k+1}\rvert \approx \left\lvert \frac{f''(x^*)}{2 f'(x^*)}\right\rvert \lvert e_k\rvert^2.
$$
- It is a **local** method: convergence is guaranteed only from a good starting point.
- A sufficient global condition (Fourier's condition): if $f(a)f(b)<0$, $f'$ and $f''$ do not change sign on $[a,b]$, and $x_0 \in [a,b]$ satisfies $f(x_0)\,f''(x_0) > 0$, then Newton's iterates converge monotonically to the root.
- At a **multiple root** (multiplicity $m \ge 2$, so $f'(x^*) = 0$) convergence is only **linear**, with $C = 1 - 1/m$. The modified iteration $x_{k+1} = x_k - m\,f(x_k)/f'(x_k)$ restores quadratic convergence when $m$ is known.
- Cost per step: one $f$ and one $f'$ evaluation.

> [!EXAMPLE] Newton for $x^3 - 2x - 5 = 0$, $x_0 = 2$
> This is Newton's own historical example. $f(x) = x^3 - 2x - 5$, $f'(x) = 3x^2 - 2$.
>
> **Step 0:** $f(2) = 8 - 4 - 5 = -1$, $f'(2) = 12 - 2 = 10$, so $x_1 = 2 - \frac{-1}{10} = 2.1$.
>
> **Step 1:** $f(2.1) = 9.261 - 4.2 - 5 = 0.061$, $f'(2.1) = 3\cdot 4.41 - 2 = 11.23$, so $x_2 = 2.1 - \frac{0.061}{11.23} = 2.094568$.
>
> | $k$ | $x_k$ | $f(x_k)$ | $f'(x_k)$ | $\lvert x_k - x^*\rvert$ |
> |---|---|---|---|---|
> | 0 | 2.000000000 | $-1.000000000$ | 10.000000 | $9.5\cdot10^{-2}$ |
> | 1 | 2.100000000 | $0.061000000$ | 11.230000 | $5.4\cdot10^{-3}$ |
> | 2 | 2.094568121 | $0.000185723$ | 11.161647 | $1.7\cdot10^{-5}$ |
> | 3 | 2.094551482 | $0.000000002$ | 11.161438 | $1.6\cdot10^{-10}$ |
>
> The root is $x^* = 2.0945514815\ldots$ Three steps give 9 correct decimals.

> [!EXAMPLE] Square roots with Newton
> To compute $\sqrt{a}$, solve $f(x) = x^2 - a = 0$. Newton gives
> $$
> x_{k+1} = x_k - \frac{x_k^2 - a}{2x_k} = \frac{1}{2}\left(x_k + \frac{a}{x_k}\right),
> $$
> the ancient Babylonian (Heron's) method. For $a = 2$, $x_0 = 1$: $x_1 = 1.5$, $x_2 = 1.416667$, $x_3 = 1.414216$, $x_4 = 1.4142135624$ (table in the previous section). For $a = 5$, $x_0 = 2$: $x_1 = 2.25$, $x_2 = 2.25 - \frac{0.0625}{4.5} = 2.236111$.

### When Newton fails

> [!EXAMPLE] Failure cases
> - **Zero or tiny derivative.** If $f'(x_k) = 0$ the step is undefined; if $f'(x_k) \approx 0$ the tangent is almost flat and $x_{k+1}$ jumps far away.
> - **Cycling.** For $f(x) = x^3 - 2x + 2$ and $x_0 = 0$: $x_1 = 0 - \frac{2}{-2} = 1$, then $x_2 = 1 - \frac{1}{1} = 0$, then $1$, $0$, … forever. (The real root is near $-1.769$.)
> - **Bad starting point / divergence.** For $f(x) = \arctan x$ with $\lvert x_0\rvert$ larger than about $1.39$, the iterates move away from the root $0$ with growing size.
> - **Multiple root.** For $f(x) = (x-1)^2$ and $x_0 = 2$: $x_{k+1} = x_k - \frac{(x_k-1)^2}{2(x_k-1)} = \frac{x_k + 1}{2}$, giving $1.5, 1.25, 1.125, 1.0625, \dots$ The error only **halves** each step: linear, $C = 1/2 = 1 - 1/m$ with $m = 2$.

> [!WATCH-OUT] Common pitfalls
> - Quadratic convergence is a **local** property. Far from the root, Newton can be slow, cycle or diverge. A common remedy: a few bisection steps first, then Newton ("safeguarded Newton").
> - Do not forget the **minus** sign: $x_{k+1} = x_k - f/f'$, not $+$.
> - Newton needs the **derivative**. If $f'$ is expensive or unknown, use the secant method.
> - At a multiple root Newton is only linear; do not claim quadratic convergence there.

## Secant method

**Definition.** The secant method replaces $f'(x_k)$ in Newton's method by the slope of the line through the **last two iterates**:

$$
f'(x_k) \approx \frac{f(x_k) - f(x_{k-1})}{x_k - x_{k-1}},
$$

which gives

$$
x_{k+1} = x_k - f(x_k)\,\frac{x_k - x_{k-1}}{f(x_k) - f(x_{k-1})}, \qquad k = 1, 2, \dots
$$

**Intuition.** Instead of the tangent at one point, use the secant (chord) through two nearby points of the graph. As the points approach the root, the secant looks more and more like the tangent.

### Properties

- Needs **two starting points** $x_0, x_1$. They do **not** need to bracket the root.
- **No derivative** needed; only **one new function evaluation** per step (the previous value is reused).
- **Superlinear** convergence for a simple root, order
$$
p = \frac{1 + \sqrt 5}{2} \approx 1.618 \quad\text{(the golden ratio)}.
$$
- Like Newton, it is **local**: it can diverge from bad starting points, and it fails if $f(x_k) = f(x_{k-1})$ (division by zero).
- Per *function evaluation* the secant method is often more efficient than Newton, because Newton needs both $f$ and $f'$ each step.

> [!EXAMPLE] Secant for $x^3 - x - 2 = 0$, $x_0 = 1$, $x_1 = 2$
> $f(1) = -2$, $f(2) = 4$.
>
> **Step 1:** $x_2 = 2 - 4\cdot\dfrac{2 - 1}{4 - (-2)} = 1.333333$. (The first step coincides with regula falsi.)
>
> **Step 2:** uses $x_1 = 2$ and $x_2 = 1.333333$ (not the old bracket!): $x_3 = 1.333333 - (-0.962963)\cdot\dfrac{1.333333 - 2}{-0.962963 - 4} = 1.462687$.
>
> | $k$ | $x_k$ | $f(x_k)$ | $\lvert x_k - x^*\rvert$ |
> |---|---|---|---|
> | 0 | 1.000000000 | $-2.000000000$ | $5.2\cdot10^{-1}$ |
> | 1 | 2.000000000 | $4.000000000$ | $4.8\cdot10^{-1}$ |
> | 2 | 1.333333333 | $-0.962962963$ | $1.9\cdot10^{-1}$ |
> | 3 | 1.462686567 | $-0.333338875$ | $5.9\cdot10^{-2}$ |
> | 4 | 1.531169432 | $0.058626418$ | $9.8\cdot10^{-3}$ |
> | 5 | 1.520926421 | $-0.002693300$ | $4.5\cdot10^{-4}$ |
> | 6 | 1.521376317 | $-0.000020150$ | $3.4\cdot10^{-6}$ |
> | 7 | 1.521379708 | $0.000000007$ | $1.2\cdot10^{-9}$ |
>
> Compare with regula falsi on the same problem: after the same number of function evaluations regula falsi was still at error $\approx 10^{-4}$, while the secant method reached $10^{-9}$. From step 4 on, the secant iterate $x_4 = 1.531169$ is on the *other* side of the root — the secant method does not keep a bracket.

> [!EXAMPLE] Secant for $x^2 - 2 = 0$, $x_0 = 1$, $x_1 = 2$
> $x_2 = 1.333333$, $x_3 = 1.4$, $x_4 = 1.414634$ (the true value is $1.414214$).

> [!WATCH-OUT] Common pitfalls
> - Do not confuse with regula falsi: the secant method always uses the **two most recent** points, even if they have the same sign.
> - If $f(x_k) \approx f(x_{k-1})$ the denominator is nearly zero, and the next iterate can be far away.
> - The order $1.618$ is less than Newton's $2$, but each step is cheaper. "Slower order" does not mean "slower in practice".

## Fixed point iteration

**Definition.** Rewrite $f(x) = 0$ in the equivalent form

$$
x = g(x).
$$

A solution $x^* = g(x^*)$ is called a **fixed point** of $g$. **Fixed point iteration** (simple iteration) is

$$
x_{k+1} = g(x_k), \qquad k = 0, 1, 2, \dots
$$

**Intuition.** Geometrically, a fixed point is where the graph $y = g(x)$ meets the line $y = x$. If $g$ is "flat" near the fixed point ($\lvert g'\rvert < 1$), applying $g$ pulls points closer together, so the iterates are pulled toward $x^*$. If $g$ is "steep" ($\lvert g'\rvert > 1$), points are pushed apart, and the iteration runs away.

The same equation can be rewritten in many ways, and the choice of $g$ decides everything. Newton's method is itself a fixed point iteration with $g(x) = x - f(x)/f'(x)$.

### Banach fixed point theorem (contraction principle), 1D form

Suppose

1. $g$ maps the interval $[a,b]$ **into itself**: $g(x) \in [a,b]$ for all $x \in [a,b]$, and
2. $g$ is a **contraction** on $[a,b]$: there is $q < 1$ with $\lvert g(x) - g(y)\rvert \le q\lvert x - y\rvert$. A sufficient condition is that $g$ is differentiable and
$$
\lvert g'(x)\rvert \le q < 1 \quad \text{for all } x \in [a,b].
$$

Then $g$ has **exactly one** fixed point $x^*$ in $[a,b]$, the iteration converges to it from **any** $x_0 \in [a,b]$, and we have the error estimates

$$
\text{a priori:}\quad \lvert x_k - x^*\rvert \le \frac{q^k}{1-q}\,\lvert x_1 - x_0\rvert,
$$

$$
\text{a posteriori:}\quad \lvert x_k - x^*\rvert \le \frac{q}{1-q}\,\lvert x_k - x_{k-1}\rvert.
$$

The **a priori** estimate is computed *before* the iteration (from $x_0$, $x_1$ only) and tells how many steps are needed. The **a posteriori** estimate uses the last two iterates and is usually sharper.

Convergence is **linear** with rate $C = \lvert g'(x^*)\rvert$ (if $g'(x^*) \ne 0$). If $g'(x^*) = 0$, convergence is faster (this is why Newton is quadratic).

> [!EXAMPLE] A convergent rewriting: $x = \sqrt[3]{x + 2}$
> $x^3 - x - 2 = 0 \iff x^3 = x + 2 \iff x = (x+2)^{1/3} =: g(x)$.
>
> **Check the conditions on $[1,2]$:**
> - $g$ is increasing, $g(1) = 3^{1/3} = 1.442250$ and $g(2) = 4^{1/3} = 1.587401$, so $g([1,2]) \subset [1,2]$.
> - $g'(x) = \dfrac{1}{3(x+2)^{2/3}}$ is positive and decreasing, so $q = \max_{[1,2]} \lvert g'\rvert = g'(1) = \dfrac{1}{3\cdot 3^{2/3}} \approx 0.160250 < 1$.
>
> **Iteration from $x_0 = 1$:**
>
> | $k$ | $x_k$ | $\lvert x_k - x^*\rvert$ |
> |---|---|---|
> | 0 | 1.000000 | $5.2\cdot10^{-1}$ |
> | 1 | 1.442250 | $7.9\cdot10^{-2}$ |
> | 2 | 1.509897 | $1.1\cdot10^{-2}$ |
> | 3 | 1.519724 | $1.7\cdot10^{-3}$ |
> | 4 | 1.521141 | $2.4\cdot10^{-4}$ |
> | 5 | 1.521345 | $3.4\cdot10^{-5}$ |
> | 6 | 1.521375 | $5.0\cdot10^{-6}$ |
> | 7 | 1.521379 | $7.1\cdot10^{-7}$ |
>
> Each error is about $0.144$ times the previous one; indeed $g'(x^*) = \frac{1}{3(x^*)^2} \approx 0.144$.
>
> **A priori estimate:** how many steps guarantee error $\le 10^{-4}$? With $\lvert x_1 - x_0\rvert = 0.442250$:
> $$
> \frac{q^k}{1-q}\cdot 0.442250 \le 10^{-4}: \quad k = 4 \text{ gives } 3.5\cdot10^{-4} \text{ (too big)}, \quad k = 5 \text{ gives } 5.6\cdot10^{-5}.
> $$
> So $k = 5$ steps are enough.
>
> **A posteriori estimate at $k = 4$:** $\dfrac{0.160250}{0.839750}\cdot\lvert 1.521141 - 1.519724\rvert \approx 0.190830 \cdot 0.001417 \approx 2.7\cdot10^{-4}$. The true error is $2.4\cdot10^{-4}$, inside the bound.

> [!EXAMPLE] A divergent rewriting: $x = x^3 - 2$
> The same equation can be written as $x = x^3 - 2 =: g(x)$. But $g'(x) = 3x^2$, and at the root $g'(x^*) = 3\cdot 1.521380^2 \approx 6.94 > 1$. Starting from $x_0 = 1.5$ (very close to the root!):
> $$
> 1.5 \to 1.375 \to 0.599609 \to -1.784422 \to -7.681885 \to \dots
> $$
> The iteration runs away. The fixed point exists, but it is **repelling**.

> [!EXAMPLE] $\cos x = x$
> $g(x) = \cos x$ on $[0, 1]$: $g$ maps $[0,1]$ into $[\cos 1, 1] \subset [0,1]$ and $\lvert g'(x)\rvert = \lvert\sin x\rvert \le \sin 1 \approx 0.841 < 1$. From $x_0 = 0$: $x_1 = 1$, $x_2 = \cos 1 = 0.540302$, $x_3 = \cos 0.540302 = 0.857553$, … converging (slowly, oscillating) to $x^* \approx 0.739085$.

> [!WATCH-OUT] Common pitfalls
> - Checking $\lvert g'\rvert < 1$ is **not enough**: you must also check that $g$ maps the interval into itself. Otherwise the iterates may leave the interval where the estimate holds.
> - $\lvert g'(x^*)\rvert > 1$ means divergence from any start near $x^*$ (except $x_0 = x^*$), even if $x_0$ is very close.
> - $q$ must be a bound for $\lvert g'\rvert$ on the **whole interval**, not just at one point. Use the maximum.
> - If $q$ is close to 1, the factor $1/(1-q)$ is large: the step size $\lvert x_k - x_{k-1}\rvert$ can be small while the error is still big.

## Newton's method for systems

**Definition.** A system of $n$ non-linear equations in $n$ unknowns is written as

$$
F(\mathbf{x}) = \mathbf{0}, \qquad F(\mathbf x) = \begin{pmatrix} f_1(x_1,\dots,x_n) \\ \vdots \\ f_n(x_1,\dots,x_n)\end{pmatrix}.
$$

The **Jacobian matrix** of $F$ contains all first partial derivatives:

$$
J(\mathbf x) = \begin{pmatrix}
\dfrac{\partial f_1}{\partial x_1} & \cdots & \dfrac{\partial f_1}{\partial x_n} \\
\vdots & & \vdots \\
\dfrac{\partial f_n}{\partial x_1} & \cdots & \dfrac{\partial f_n}{\partial x_n}
\end{pmatrix}.
$$

**Newton's method for systems:** from $\mathbf x^{(k)}$,

1. compute $F(\mathbf x^{(k)})$ and $J(\mathbf x^{(k)})$;
2. solve the **linear system** $J(\mathbf x^{(k)})\,\boldsymbol\Delta^{(k)} = -F(\mathbf x^{(k)})$ for the correction $\boldsymbol\Delta^{(k)}$;
3. update $\mathbf x^{(k+1)} = \mathbf x^{(k)} + \boldsymbol\Delta^{(k)}$.

Formally $\mathbf x^{(k+1)} = \mathbf x^{(k)} - J(\mathbf x^{(k)})^{-1} F(\mathbf x^{(k)})$, but in practice we **never compute the inverse**; we solve the linear system (e.g. with Gaussian elimination, or Cramer's rule for $2\times 2$).

**Intuition.** It is exactly the 1D idea: replace $F$ near $\mathbf x^{(k)}$ by its linear (first-order Taylor) approximation $F(\mathbf x^{(k)}) + J(\mathbf x^{(k)})(\mathbf x - \mathbf x^{(k)})$ and solve this *linear* system. In 1D, $J = f'$ and "dividing by $f'$" becomes "solving with $J$".

**Properties.** Quadratic convergence near a solution where $J(\mathbf x^*)$ is non-singular, from a good starting point. Costs per step: $n$ function values, $n^2$ partial derivatives, and solving an $n\times n$ linear system (about $\frac{2}{3}n^3$ operations by Gaussian elimination). It fails if the Jacobian is singular (determinant 0) at an iterate.

> [!EXAMPLE] Two steps for $x^2 + y^2 = 4,\; xy = 1$
> $$
> F(x,y) = \begin{pmatrix} x^2 + y^2 - 4 \\ xy - 1 \end{pmatrix}, \qquad
> J(x,y) = \begin{pmatrix} 2x & 2y \\ y & x \end{pmatrix}.
> $$
> Start: $\mathbf x^{(0)} = (2,\ 0.5)$.
>
> **Iteration 1.**
> - $F(2, 0.5) = (4 + 0.25 - 4,\ 1 - 1) = (0.25,\ 0)$.
> - $J(2, 0.5) = \begin{pmatrix} 4 & 1 \\ 0.5 & 2\end{pmatrix}$, $\det J = 8 - 0.5 = 7.5$.
> - Solve $\begin{pmatrix} 4 & 1 \\ 0.5 & 2\end{pmatrix}\begin{pmatrix}\Delta_1\\ \Delta_2\end{pmatrix} = \begin{pmatrix} -0.25 \\ 0\end{pmatrix}$. From the second row $\Delta_1 = -4\Delta_2$. Substituting into the first: $-16\Delta_2 + \Delta_2 = -0.25$, so $\Delta_2 = \frac{1}{60} = 0.016667$ and $\Delta_1 = -\frac{1}{15} = -0.066667$.
> - $\mathbf x^{(1)} = (2 - 0.066667,\ 0.5 + 0.016667) = (1.933333,\ 0.516667)$.
>
> **Iteration 2.**
> - $F(\mathbf x^{(1)}) = (0.004722,\ -0.001111)$.
> - $J(\mathbf x^{(1)}) = \begin{pmatrix} 3.866667 & 1.033333 \\ 0.516667 & 1.933333\end{pmatrix}$, $\det J = 6.941667$.
> - Solving gives $\boldsymbol\Delta = (-0.001481,\ 0.000970)$.
> - $\mathbf x^{(2)} = (1.931853,\ 0.517637)$.
>
> | $k$ | $x^{(k)}$ | $y^{(k)}$ | $\lVert F(\mathbf x^{(k)})\rVert_\infty$ |
> |---|---|---|---|
> | 0 | 2.000000 | 0.500000 | $2.5\cdot10^{-1}$ |
> | 1 | 1.933333 | 0.516667 | $4.7\cdot10^{-3}$ |
> | 2 | 1.931853 | 0.517637 | $3.1\cdot10^{-6}$ |
> | 3 | 1.931852 | 0.517638 | $2.3\cdot10^{-12}$ |
>
> Check with the exact solution: $x^* = \sqrt{2 + \sqrt 3} = 1.931852$, $y^* = 1/x^* = 0.517638$ (indeed $x^2 + y^2 = (2 + \sqrt3) + (2 - \sqrt 3) = 4$). The residual shrinks quadratically.

> [!WATCH-OUT] Common pitfalls
> - The sign: solve $J\boldsymbol\Delta = -F$ and **add** $\boldsymbol\Delta$. (Equivalently solve $J\mathbf s = F$ and subtract $\mathbf s$.) Mixing the two conventions doubles the error instead of removing it.
> - Row $i$ of $J$ contains the derivatives of **equation $i$**; column $j$ contains the derivatives with respect to **variable $j$**. Swapping rows and columns (transposing) gives wrong results.
> - If $\det J(\mathbf x^{(k)}) = 0$ the step is undefined. Example: for the system above, at $(1, 1)$ the Jacobian $\begin{pmatrix} 2 & 2\\ 1 & 1\end{pmatrix}$ is singular.
> - Don't compute $J^{-1}$ explicitly for large systems: solving the linear system is cheaper and more accurate.

## Fixed point iteration for systems

**Definition.** Rewrite $F(\mathbf x) = \mathbf 0$ as $\mathbf x = G(\mathbf x)$ and iterate

$$
\mathbf x^{(k+1)} = G(\mathbf x^{(k)}).
$$

**Convergence condition (Banach fixed point theorem in $\mathbb R^n$).** Let $D$ be a closed set (e.g. a box) such that

1. $G(D) \subseteq D$ ($G$ maps $D$ into itself), and
2. $G$ is a contraction on $D$. A sufficient condition: the Jacobian matrix of $G$ satisfies
$$
\lVert J_G(\mathbf x)\rVert \le q < 1 \quad\text{for all } \mathbf x \in D
$$
in some matrix norm (induced by the vector norm used, and $D$ should be convex, e.g. a box). Common choice: the **row-sum norm** $\lVert A\rVert_\infty = \max_i \sum_j \lvert a_{ij}\rvert$.

Then there is exactly one fixed point in $D$, the iteration converges to it from every $\mathbf x^{(0)} \in D$, and the same error estimates hold with norms:

$$
\lVert \mathbf x^{(k)} - \mathbf x^*\rVert \le \frac{q^k}{1-q}\lVert \mathbf x^{(1)} - \mathbf x^{(0)}\rVert, \qquad
\lVert \mathbf x^{(k)} - \mathbf x^*\rVert \le \frac{q}{1-q}\lVert \mathbf x^{(k)} - \mathbf x^{(k-1)}\rVert.
$$

**Intuition.** Same as in 1D: if $G$ shrinks distances by at least the factor $q$, repeated application squeezes everything into one point. In $n$ dimensions, "$\lvert g'\rvert < 1$" becomes "norm of the Jacobian $< 1$".

Convergence is **linear**. It is cheaper per step than Newton (no Jacobian, no linear system), but needs more steps. A **Seidel-type** variant uses the newest components immediately (like Gauss–Seidel for linear systems) and often converges faster.

> [!EXAMPLE] A $2\times2$ fixed point iteration
> Solve
> $$
> x^2 - 10x + y^2 + 8 = 0, \qquad xy^2 + x - 10y + 8 = 0.
> $$
> Rewrite each equation for one variable:
> $$
> x = \frac{x^2 + y^2 + 8}{10} =: g_1(x,y), \qquad y = \frac{xy^2 + x + 8}{10} =: g_2(x,y).
> $$
> **Jacobian of $G$:**
> $$
> J_G(x,y) = \begin{pmatrix} \dfrac{x}{5} & \dfrac{y}{5} \\[2mm] \dfrac{y^2 + 1}{10} & \dfrac{2xy}{10}\end{pmatrix}.
> $$
> **Check on $D = [0, 1.5]\times[0, 1.5]$:**
> - Maps into itself: $g_1 \in [0.8,\ 1.25]$ and $g_2 \in [0.8,\ 1.2875]$ on $D$, both inside $[0, 1.5]$.
> - The entries are largest at $(1.5, 1.5)$. Row sums: row 1: $0.3 + 0.3 = 0.6$; row 2: $0.325 + 0.45 = 0.775$. So $\lVert J_G\rVert_\infty \le q = 0.775 < 1$. Contraction.
>
> **Iteration from $(0, 0)$:**
>
> | $k$ | $x^{(k)}$ | $y^{(k)}$ |
> |---|---|---|
> | 0 | 0.000000 | 0.000000 |
> | 1 | 0.800000 | 0.800000 |
> | 2 | 0.928000 | 0.931200 |
> | 3 | 0.972832 | 0.973270 |
> | 4 | 0.989366 | 0.989435 |
> | 5 | 0.995783 | 0.995794 |
> | 6 | 0.998319 | 0.998321 |
> | 7 | 0.999328 | 0.999329 |
>
> Step 1 in detail: $g_1(0,0) = 8/10 = 0.8$, $g_2(0,0) = 8/10 = 0.8$. Step 2: $g_1(0.8, 0.8) = (0.64 + 0.64 + 8)/10 = 0.928$, $g_2(0.8,0.8) = (0.512 + 0.8 + 8)/10 = 0.9312$.
>
> The iterates converge linearly to the solution $(1, 1)$ (check: $1 - 10 + 1 + 8 = 0$ and $1 + 1 - 10 + 8 = 0$). The error shrinks by about $0.4$ per step — much slower than Newton.

> [!WATCH-OUT] Common pitfalls
> - As in 1D, you need **both** conditions: $G(D)\subseteq D$ and $\lVert J_G\rVert \le q < 1$ on all of $D$.
> - The norm of $J_G$ is not the same as the size of a single entry. Use a proper matrix norm (row-sum or column-sum), and take the maximum over $D$.
> - Do not mix up $J_G$ (Jacobian of the iteration function $G$) with $J_F$ (Jacobian of the original $F$, used by Newton).
> - A bad rewriting can diverge even if the system has a nice solution — just as $x = x^3 - 2$ did in 1D.

## Formula and cheat sheet

### Update formulas

| Method | Update rule | Needs |
|---|---|---|
| Bisection | $c_k = \frac{a_k + b_k}{2}$, keep the half with a sign change | Bracket $[a,b]$ |
| Regula falsi | $c = b - f(b)\frac{b-a}{f(b) - f(a)}$, keep the part with a sign change | Bracket $[a,b]$ |
| Newton | $x_{k+1} = x_k - \frac{f(x_k)}{f'(x_k)}$ | $x_0$, $f'$ |
| Secant | $x_{k+1} = x_k - f(x_k)\frac{x_k - x_{k-1}}{f(x_k) - f(x_{k-1})}$ | $x_0, x_1$ |
| Fixed point | $x_{k+1} = g(x_k)$ | $x_0$, rewriting $x = g(x)$ |
| Newton (systems) | $J(\mathbf x^{(k)})\boldsymbol\Delta = -F(\mathbf x^{(k)})$, $\mathbf x^{(k+1)} = \mathbf x^{(k)} + \boldsymbol\Delta$ | $\mathbf x^{(0)}$, Jacobian |
| Fixed point (systems) | $\mathbf x^{(k+1)} = G(\mathbf x^{(k)})$ | $\mathbf x^{(0)}$, rewriting |

### Comparison of methods

| Method | Order $p$ | Always converges? | Derivative? | New $f$-evaluations per step |
|---|---|---|---|---|
| Bisection | 1 ($C = 1/2$) | Yes (with a bracket) | No | 1 |
| Regula falsi | 1 (usually) | Yes (with a bracket) | No | 1 |
| Secant | $\frac{1+\sqrt5}{2} \approx 1.618$ | No (local) | No | 1 |
| Newton | 2 (simple root); 1 at multiple root | No (local) | Yes | 1 $f$ + 1 $f'$ |
| Fixed point | 1 ($C = \lvert g'(x^*)\rvert$) | If contraction | No | 1 $g$ |

### Key facts

- **Bolzano:** $f$ continuous, $f(a)f(b) < 0$ $\Rightarrow$ root in $(a,b)$. Unique if $f$ is strictly monotone.
- **Bisection error:** $\lvert c_k - x^*\rvert \le \frac{b - a}{2^{k+1}}$; steps: $n \ge \log_2\frac{b-a}{\varepsilon}$.
- **Order:** $\lvert e_{k+1}\rvert \approx C\lvert e_k\rvert^p$. Quadratic = digits double.
- **Newton constant:** $\lvert e_{k+1}\rvert \approx \left\lvert\frac{f''(x^*)}{2f'(x^*)}\right\rvert e_k^2$. Multiple root of multiplicity $m$: linear, $C = 1 - 1/m$.
- **Contraction:** $g([a,b]) \subseteq [a,b]$ and $\lvert g'(x)\rvert \le q < 1$ $\Rightarrow$ unique fixed point, convergence from any $x_0 \in [a,b]$.
- **A priori:** $\lvert x_k - x^*\rvert \le \frac{q^k}{1-q}\lvert x_1 - x_0\rvert$. **A posteriori:** $\lvert x_k - x^*\rvert \le \frac{q}{1-q}\lvert x_k - x_{k-1}\rvert$.
- **Systems:** contraction if $G(D)\subseteq D$ and $\lVert J_G(\mathbf x)\rVert \le q < 1$ on $D$.
- **Square root by Newton:** $x_{k+1} = \frac12\left(x_k + \frac{a}{x_k}\right)$.
- **Stopping:** $\lvert x_{k+1} - x_k\rvert < \varepsilon$, $\lvert f(x_k)\rvert < \delta$, plus $k_{\max}$.

### Failure modes at a glance

| Method | Typical failure |
|---|---|
| Bisection / regula falsi | No sign change (even-multiplicity root); regula falsi: stuck endpoint, slow |
| Newton | $f'(x_k) \approx 0$, cycling, divergence from a bad $x_0$, linear at multiple roots |
| Secant | $f(x_k) = f(x_{k-1})$, divergence from bad starts |
| Fixed point | $\lvert g'\rvert \ge 1$ near the root, $g$ does not map the interval into itself |
| Newton (systems) | Singular Jacobian, bad starting vector |

## How it's asked in the exam

The exam is a written/oral university final. Questions on this topic are usually of four kinds.

### 1. Define and explain a method

*"Describe the bisection method and its convergence."* *"Explain Newton's method. When does it converge and how fast?"*

A good answer structure:

1. **Problem:** we look for $x^*$ with $f(x^*) = 0$; state the assumptions (continuity, bracket, differentiability).
2. **Idea** in one sentence (midpoint / chord / tangent / secant / $x = g(x)$), ideally with a small sketch.
3. **Formula** of the update step.
4. **Convergence:** guaranteed or local, order $p$, error estimate if there is one.
5. **Advantages, disadvantages, failure cases.**

> [!EXAM-TIP] Draw the picture
> For Newton draw the tangent at $x_k$ meeting the $x$-axis at $x_{k+1}$. For regula falsi and secant draw the chord. For fixed point iteration draw $y = g(x)$, $y = x$ and the "staircase" or "cobweb" of iterates. A correct sketch plus the formula already earns most of the points.

### 2. Compute a few steps

*"Do 3 steps of bisection for $x^3 - x - 2$ on $[1,2]$."* *"Perform two Newton steps for $x^2 - 5 = 0$ from $x_0 = 2$."* *"Do one Newton step for the system … from $(2, 0.5)$."*

- Write a **table** with all intermediate values ($a_k, b_k, c_k, f(c_k)$ or $x_k, f(x_k), f'(x_k)$).
- For systems: write $F$, write $J$ symbolically, then evaluate both, then solve the $2\times 2$ system explicitly (substitution or Cramer's rule), then add the correction.
- Keep 6 decimals and say where you round.

> [!EXAM-TIP] Check your answer
> After a Newton step, $\lvert f(x_{k+1})\rvert$ should be much smaller than $\lvert f(x_k)\rvert$. After a bisection or regula falsi step, the new point must lie inside the current bracket. If not, you have a sign error.

### 3. Prove or check convergence conditions

*"Show that $x = \sqrt[3]{x+2}$ converges on $[1,2]$ and estimate how many steps are needed for $10^{-4}$."* *"How many bisection steps are needed for accuracy $10^{-6}$ on $[1,2]$?"*

- For fixed point iteration check **both** conditions: $g([a,b])\subseteq[a,b]$ and $\max\lvert g'\rvert = q < 1$. Then use the a priori estimate to find $k$.
- For bisection solve $(b-a)/2^n \le \varepsilon$ for $n$ and round **up**.

### 4. Compare methods

*"Compare bisection, Newton and secant methods."* Use the comparison table from the cheat sheet: order of convergence, guaranteed convergence vs. local, derivative needed or not, cost per step. Mention that in practice robust codes **combine** a bracketing method with a fast one (e.g. bisection + secant, as in Brent's method).

> [!EXAM-TIP] Name the convention
> If you use the error bound $(b-a)/2^{k+1}$ or $(b-a)/2^{k}$, or the step condition $J\Delta = -F$ vs. $J s = F$, say which convention you use. Examiners accept either, but not a mix.

## Summary

- The task is to find $x^*$ with $f(x^*) = 0$ when no closed formula exists. Methods produce a sequence $x_k \to x^*$ and stop on a tolerance.
- **Bolzano's theorem:** a continuous $f$ with $f(a)f(b) < 0$ has a root in $(a,b)$. Use tables of values, graphs and the sign of $f'$ to **isolate** roots.
- **Order of convergence** $p$: $\lvert e_{k+1}\rvert \approx C\lvert e_k\rvert^p$. Linear ($p=1$), superlinear, quadratic ($p = 2$, digits double).
- **Bisection:** halve the bracket; always converges; linear with factor $1/2$; error $\le (b-a)/2^{k+1}$; steps $n \ge \log_2((b-a)/\varepsilon)$.
- **Regula falsi** (the exam's "Regular Fails"): chord root $c = b - f(b)\frac{b-a}{f(b)-f(a)}$; keeps a bracket; always converges but usually linearly, and one endpoint can get stuck.
- **Newton:** $x_{k+1} = x_k - f(x_k)/f'(x_k)$ from the tangent line; quadratic for simple roots near the root; local; fails if $f' \approx 0$, can cycle or diverge; only linear at multiple roots.
- **Secant:** Newton with a finite-difference slope through the last two points; no derivative; order $\approx 1.618$; two starting values; no bracket; local.
- **Fixed point iteration** $x_{k+1} = g(x_k)$: converges if $g$ maps $[a,b]$ into itself and $\lvert g'\rvert \le q < 1$ (Banach); linear with rate $\lvert g'(x^*)\rvert$; a priori bound $\frac{q^k}{1-q}\lvert x_1 - x_0\rvert$, a posteriori bound $\frac{q}{1-q}\lvert x_k - x_{k-1}\rvert$. The choice of $g$ decides convergence.
- **Newton for systems:** solve $J(\mathbf x^{(k)})\boldsymbol\Delta = -F(\mathbf x^{(k)})$, then $\mathbf x^{(k+1)} = \mathbf x^{(k)} + \boldsymbol\Delta$; quadratic; needs a non-singular Jacobian.
- **Fixed point iteration for systems:** $\mathbf x^{(k+1)} = G(\mathbf x^{(k)})$; converges if $G(D)\subseteq D$ and $\lVert J_G\rVert \le q < 1$ on $D$; linear; cheap per step.
- Practical codes combine **safe** (bracketing) and **fast** (Newton/secant) methods, and always use a maximum iteration count.
