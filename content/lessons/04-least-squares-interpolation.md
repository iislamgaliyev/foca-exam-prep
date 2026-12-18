# Least squares and interpolation

## Overview and key terms

This topic is about **fitting functions to data**. There are two different situations, and the exam asks about both.

1. **Least squares (approximation).** We have *many* measurements, and every measurement contains a small error. We choose a simple model (for example a straight line) with a *few* unknown parameters. There are more equations than unknowns, so no parameter choice fits all points exactly. We pick the parameters that make the **sum of squared errors as small as possible**. The tool for this is the system of **normal equations**.
2. **Interpolation.** We have $n+1$ points that we trust exactly. We want a polynomial that goes **exactly through** every point. With distinct nodes there is exactly one such polynomial of degree at most $n$. We can write it in **Lagrange form** or in **Newton form**.

The short way to remember the difference: least squares goes *close to* the points, interpolation goes *through* the points.

```mermaid
flowchart TD
    D["Data points (x_i, y_i)"] --> Q{"Are the values exact?"}
    Q -- "No, they contain measurement error" --> LS["Least squares: few parameters, minimise the sum of squared residuals"]
    Q -- "Yes, trust them exactly" --> IP["Interpolation: polynomial of degree at most n through n+1 points"]
    LS --> NE["Solve the normal equations"]
    IP --> LF["Lagrange form"]
    IP --> NF["Newton form with divided differences"]
```

### Key terms

| Term | Meaning |
|---|---|
| Measurement | An observed pair $(x_i, y_i)$; $y_i$ is assumed to contain a random error |
| Model | A formula with unknown parameters, e.g. $y = a + bx$ |
| Linear in the parameters | The model is $y = c_1\varphi_1(x) + \dots + c_n\varphi_n(x)$ with known **basis functions** $\varphi_j$ |
| Overdetermined system | A linear system $Ax = b$ with more equations ($m$) than unknowns ($n$), $m > n$ |
| Residual | $r = b - Ax$; the $i$-th residual is "measured minus fitted" |
| Least squares solution | A vector $x$ that minimises $\lVert Ax - b\rVert_2^2 = \sum_i r_i^2$ |
| Normal equations | The square system $A^TAx = A^Tb$ |
| Rank | The number of linearly independent columns of a matrix |
| Positive definite | Symmetric $M$ with $z^TMz > 0$ for every $z \neq 0$ |
| Singular matrix | A square matrix with determinant 0; it has no inverse |
| Pseudoinverse | $A^+$; gives the least squares solution of minimal norm |
| Nodes | The distinct points $x_0, x_1, \dots, x_n$ used in interpolation |
| Interpolation polynomial | The polynomial $p$ of degree $\le n$ with $p(x_i) = y_i$ for all $i$ |
| Lagrange basis polynomial | $\ell_i(x)$: equals 1 at $x_i$ and 0 at every other node |
| Divided difference | $f[x_i, \dots, x_{i+k}]$: the coefficients of the Newton form |
| Vandermonde matrix | The matrix with rows $(1, x_i, x_i^2, \dots, x_i^n)$ |
| Runge phenomenon | Large oscillations of high-degree interpolation near the ends of an interval with equally spaced nodes |

In this lesson vectors are columns, $A^T$ is the transpose, and $\lVert v\rVert_2 = \sqrt{v_1^2 + \dots + v_m^2}$ is the Euclidean norm.

## Modelling measurements: overdetermined systems

### Definition

Suppose we measure a quantity $y$ at points $x_1, \dots, x_m$ and get values $y_1, \dots, y_m$. We believe that $y$ depends on $x$ through a model that is **linear in its unknown parameters** $c_1, \dots, c_n$:

$$
y \approx c_1\varphi_1(x) + c_2\varphi_2(x) + \dots + c_n\varphi_n(x).
$$

The functions $\varphi_j$ are fixed and known (the **basis functions**). Only the numbers $c_j$ are unknown. Writing the model at each measurement point gives $m$ equations:

$$
c_1\varphi_1(x_i) + \dots + c_n\varphi_n(x_i) \approx y_i, \qquad i = 1, \dots, m.
$$

In matrix form this is $Ac \approx y$, where

$$
A = \begin{pmatrix} \varphi_1(x_1) & \cdots & \varphi_n(x_1) \\ \vdots & & \vdots \\ \varphi_1(x_m) & \cdots & \varphi_n(x_m) \end{pmatrix} \in \mathbb{R}^{m \times n}, \qquad m > n.
$$

Each **row** belongs to one measurement. Each **column** belongs to one parameter. In general notation we write the system as $Ax \approx b$.

### Intuition

- We take **more measurements than parameters** on purpose. Each measurement has a random error, and many measurements let the errors partly cancel out.
- Because of the errors, the points do not lie exactly on any curve of the model. The system $Ax = b$ is **inconsistent**: it has no exact solution.
- So we ask for the "best compromise". For any candidate $x$ we compute the **residual vector** $r = b - Ax$. Its components say how far each measurement is from the model.
- The **least squares problem** is

$$
\min_{x \in \mathbb{R}^n} \lVert Ax - b\rVert_2^2 = \min_x \sum_{i=1}^m r_i^2 .
$$

Why squares? Squares are always non-negative, so positive and negative errors cannot cancel. Squares punish large errors more than small ones. And the function is a smooth quadratic, so we can minimise it with derivatives. That leads to a *linear* system, which is easy to solve. (If the errors are independent and normally distributed with equal variance, least squares is also the maximum likelihood estimate.)

### Typical models

| Model | Basis functions | Row of $A$ for point $x_i$ |
|---|---|---|
| Constant $y = c$ | $1$ | $(1)$ |
| Line through origin $y = bx$ | $x$ | $(x_i)$ |
| Line $y = a + bx$ | $1, x$ | $(1, x_i)$ |
| Parabola $y = a + bx + cx^2$ | $1, x, x^2$ | $(1, x_i, x_i^2)$ |
| Trigonometric $y = a + b\sin x + c\cos x$ | $1, \sin x, \cos x$ | $(1, \sin x_i, \cos x_i)$ |

"Linear" means linear in the **parameters**, not in $x$. A parabola is a linear least squares model, because $a, b, c$ appear linearly.

> [!EXAMPLE] Setting up the system for a line
> Measurements: $(0, 1), (1, 3), (2, 4), (3, 4)$. Model: $y = a + bx$, unknown vector $x = (a, b)^T$.
>
> One equation per point:
>
> | Point | Equation |
> |---|---|
> | $(0,1)$ | $a + 0b = 1$ |
> | $(1,3)$ | $a + 1b = 3$ |
> | $(2,4)$ | $a + 2b = 4$ |
> | $(3,4)$ | $a + 3b = 4$ |
>
> $$
> A = \begin{pmatrix} 1 & 0 \\ 1 & 1 \\ 1 & 2 \\ 1 & 3 \end{pmatrix}, \qquad b = \begin{pmatrix} 1 \\ 3 \\ 4 \\ 4 \end{pmatrix}.
> $$
>
> Four equations, two unknowns: overdetermined. The first two equations give $a = 1, b = 2$, but then the third gives $1 + 4 = 5 \neq 4$. There is no exact solution, so we need least squares (finished in the next sections).

> [!EXAMPLE] A model that is linear in the parameters
> Model $y = c_1 + c_2 e^{x}$ with points $x = 0, 1, 2$. The basis functions are $1$ and $e^x$, so
> $$
> A = \begin{pmatrix} 1 & e^0 \\ 1 & e^1 \\ 1 & e^2 \end{pmatrix} = \begin{pmatrix} 1 & 1 \\ 1 & 2.718 \\ 1 & 7.389 \end{pmatrix}.
> $$
> The model is not linear in $x$, but it is linear in $c_1, c_2$, so all the theory of this lesson applies.

> [!WATCH-OUT]
> - Do not confuse the roles of letters. In $Ax \approx b$ the unknown $x$ is the **parameter vector**, not the measurement points $x_i$.
> - A model like $y = a e^{bx}$ is **not** linear in $b$. It needs a nonlinear method, or a transformation ($\ln y = \ln a + bx$) that changes what is being minimised.
> - The residual sign convention varies ($b - Ax$ or $Ax - b$). The squared norm is the same either way.

## The normal equations

### Definition

A vector $x^*$ solves the least squares problem $\min \lVert Ax - b\rVert_2^2$ **if and only if** it satisfies the **normal equations**

$$
A^TA\,x = A^Tb .
$$

$A^TA$ is an $n \times n$ square, symmetric matrix and $A^Tb$ is a vector of length $n$. So the overdetermined $m \times n$ problem becomes a small square system.

### Derivation 1: set the gradient to zero

Write the objective as

$$
F(x) = \lVert Ax - b\rVert_2^2 = (Ax - b)^T(Ax - b) = x^TA^TAx - 2x^TA^Tb + b^Tb .
$$

The gradient is

$$
\nabla F(x) = 2A^TAx - 2A^Tb .
$$

At a minimum the gradient is zero: $A^TAx = A^Tb$. The Hessian is $2A^TA$, which is positive semidefinite, so $F$ is convex and every stationary point is a global minimum.

For the line $y = a + bx$ the same thing in sums: $F(a, b) = \sum_i (a + bx_i - y_i)^2$, and

$$
\frac{\partial F}{\partial a} = 2\sum_i (a + bx_i - y_i) = 0, \qquad \frac{\partial F}{\partial b} = 2\sum_i (a + bx_i - y_i)\,x_i = 0 .
$$

### Derivation 2: geometry (orthogonality)

The vectors $Ax$ (for all $x$) form the **column space** of $A$, a subspace of $\mathbb{R}^m$. We want the point $Ax^*$ of this subspace that is closest to $b$. The closest point is the **orthogonal projection** of $b$ onto the subspace. So the residual $r = b - Ax^*$ must be **orthogonal to every column** of $A$:

$$
A^T(b - Ax^*) = 0 \iff A^TAx^* = A^Tb .
$$

This gives a useful check: after solving, $A^Tr$ must be the zero vector. If the model has a constant term (a column of ones), then $\sum_i r_i = 0$.

### Intuition

Entry $(j,k)$ of $A^TA$ is the dot product of columns $j$ and $k$: $\sum_i \varphi_j(x_i)\varphi_k(x_i)$. Entry $j$ of $A^Tb$ is $\sum_i \varphi_j(x_i)\,y_i$. You only need these sums; you never need the big matrix $A$ after that.

> [!EXAMPLE] Normal equations for the four points
> Continue with $(0,1), (1,3), (2,4), (3,4)$ and $y = a + bx$.
>
> **Step 1, the sums.** $m = 4$, $\sum x_i = 6$, $\sum x_i^2 = 0 + 1 + 4 + 9 = 14$, $\sum y_i = 12$, $\sum x_iy_i = 0 + 3 + 8 + 12 = 23$.
>
> **Step 2, the matrices.**
> $$
> A^TA = \begin{pmatrix} m & \sum x_i \\ \sum x_i & \sum x_i^2 \end{pmatrix} = \begin{pmatrix} 4 & 6 \\ 6 & 14 \end{pmatrix}, \qquad A^Tb = \begin{pmatrix} \sum y_i \\ \sum x_iy_i \end{pmatrix} = \begin{pmatrix} 12 \\ 23 \end{pmatrix}.
> $$
>
> **Step 3, solve.** $\det(A^TA) = 4 \cdot 14 - 6 \cdot 6 = 20$. By Cramer's rule
> $$
> a = \frac{12 \cdot 14 - 6 \cdot 23}{20} = \frac{168 - 138}{20} = 1.5, \qquad b = \frac{4 \cdot 23 - 6 \cdot 12}{20} = \frac{92 - 72}{20} = 1 .
> $$
> Best line: $y = 1.5 + x$.
>
> **Step 4, residuals.**
>
> | $x_i$ | $y_i$ | fitted $1.5 + x_i$ | $r_i = y_i - \text{fitted}$ | $r_i^2$ |
> |---|---|---|---|---|
> | 0 | 1 | 1.5 | $-0.5$ | 0.25 |
> | 1 | 3 | 2.5 | $0.5$ | 0.25 |
> | 2 | 4 | 3.5 | $0.5$ | 0.25 |
> | 3 | 4 | 4.5 | $-0.5$ | 0.25 |
>
> Sum of squared residuals: $\lVert r\rVert_2^2 = 1$.
>
> **Step 5, check orthogonality.** $\sum r_i = -0.5 + 0.5 + 0.5 - 0.5 = 0$ and $\sum x_ir_i = 0 + 0.5 + 1 - 1.5 = 0$. So $A^Tr = 0$, as the theory says.

> [!WATCH-OUT]
> - The normal equations are $A^TAx = A^Tb$, **not** $AA^Tx = b$ and not $Ax = b$. $AA^T$ is $m \times m$ and is the wrong matrix.
> - You cannot "cancel" $A^T$ on both sides. That would give back $Ax = b$, which has no solution.
> - A zero gradient is enough here only because $F$ is convex. Mention this when you derive the equations in the exam.

## Fitting a line, a parabola and general models

### Definition: the line $y = a + bx$

Solving the $2 \times 2$ normal equations in general gives the explicit formulas

$$
b = \frac{m\sum x_iy_i - \sum x_i\sum y_i}{m\sum x_i^2 - \left(\sum x_i\right)^2}, \qquad a = \frac{\sum y_i - b\sum x_i}{m} = \bar y - b\,\bar x ,
$$

where $\bar x$ and $\bar y$ are the means. An equivalent form is $b = \dfrac{\sum (x_i - \bar x)(y_i - \bar y)}{\sum (x_i - \bar x)^2}$.

Consequence: the least squares line always passes through the "centre of mass" $(\bar x, \bar y)$ of the data.

### Special cases

- **Constant model** $y = c$: $A$ is a column of ones, $A^TA = m$, $A^Tb = \sum y_i$, so $c = \bar y$. The least squares constant is the **mean**.
- **Line through the origin** $y = bx$: $A^TA = \sum x_i^2$, $A^Tb = \sum x_iy_i$, so $b = \sum x_iy_i / \sum x_i^2$.

### General linear-in-parameters model

For $n$ basis functions the normal matrix has entries $(A^TA)_{jk} = \sum_i \varphi_j(x_i)\varphi_k(x_i)$. For the parabola $y = a + bx + cx^2$:

$$
\begin{pmatrix} m & \sum x_i & \sum x_i^2 \\ \sum x_i & \sum x_i^2 & \sum x_i^3 \\ \sum x_i^2 & \sum x_i^3 & \sum x_i^4 \end{pmatrix}
\begin{pmatrix} a \\ b \\ c \end{pmatrix} =
\begin{pmatrix} \sum y_i \\ \sum x_iy_i \\ \sum x_i^2y_i \end{pmatrix}.
$$

> [!EXAMPLE] Line through five points with the explicit formulas
> Data: $(1,2), (2,4), (3,5), (4,4), (5,5)$, so $m = 5$.
>
> | $x_i$ | $y_i$ | $x_i^2$ | $x_iy_i$ |
> |---|---|---|---|
> | 1 | 2 | 1 | 2 |
> | 2 | 4 | 4 | 8 |
> | 3 | 5 | 9 | 15 |
> | 4 | 4 | 16 | 16 |
> | 5 | 5 | 25 | 25 |
> | **Sum: 15** | **20** | **55** | **66** |
>
> $$
> b = \frac{5 \cdot 66 - 15 \cdot 20}{5 \cdot 55 - 15^2} = \frac{330 - 300}{275 - 225} = \frac{30}{50} = 0.6, \qquad a = \frac{20 - 0.6 \cdot 15}{5} = \frac{11}{5} = 2.2 .
> $$
>
> Best line: $y = 2.2 + 0.6x$. Check: $\bar x = 3$, $\bar y = 4$ and $2.2 + 0.6 \cdot 3 = 4$, so the line passes through $(\bar x, \bar y)$.
>
> Residuals $y_i - (2.2 + 0.6x_i)$: $-0.8,\ 0.6,\ 1.0,\ -0.6,\ -0.2$. They sum to 0. Sum of squares: $0.64 + 0.36 + 1 + 0.36 + 0.04 = 2.4$.

> [!EXAMPLE] Fitting a parabola
> Data: $(-2, 5), (-1, 2), (0, 1), (1, 2), (2, 4)$. Model $y = a + bx + cx^2$.
>
> **Sums.** $m = 5$, $\sum x = 0$, $\sum x^2 = 4+1+0+1+4 = 10$, $\sum x^3 = 0$, $\sum x^4 = 16+1+0+1+16 = 34$, $\sum y = 14$, $\sum xy = -10 - 2 + 0 + 2 + 8 = -2$, $\sum x^2y = 20 + 2 + 0 + 2 + 16 = 40$.
>
> **Normal equations.**
> $$
> \begin{pmatrix} 5 & 0 & 10 \\ 0 & 10 & 0 \\ 10 & 0 & 34 \end{pmatrix}\begin{pmatrix} a \\ b \\ c \end{pmatrix} = \begin{pmatrix} 14 \\ -2 \\ 40 \end{pmatrix}.
> $$
>
> **Solve.** Row 2: $10b = -2$, so $b = -0.2$. Rows 1 and 3: $5a + 10c = 14$ and $10a + 34c = 40$. Double row 1: $10a + 20c = 28$. Subtract: $14c = 12$, so $c = 6/7 \approx 0.857$. Then $a = (14 - 60/7)/5 = 38/35 \approx 1.086$.
>
> Best parabola: $y \approx 1.086 - 0.2x + 0.857x^2$. The residuals are $3/35, -5/35, -3/35, 9/35, -4/35$ (they sum to 0), and the sum of squared residuals is $140/1225 = 4/35 \approx 0.114$.
>
> The symmetric $x$ values made the odd sums zero, which simplified the system a lot.

> [!WATCH-OUT]
> - In the formula for $b$, $\left(\sum x_i\right)^2$ is **not** $\sum x_i^2$. Mixing them is the most common arithmetic error.
> - Always keep enough decimals (or exact fractions) until the end. Rounding the sums early can change the answer noticeably.
> - Adding more basis functions can only lower (or keep) the sum of squared residuals. A smaller residual does not mean a better model: with as many parameters as points you just interpolate the noise.

## Resolvability of the normal equations and singularities

### The theorem

Let $A \in \mathbb{R}^{m \times n}$.

1. $A^TA$ is **symmetric** and **positive semidefinite**: $z^TA^TAz = \lVert Az\rVert_2^2 \ge 0$ for every $z$.
2. The normal equations $A^TAx = A^Tb$ **always have at least one solution**, for every $b$. Reason: the column spaces of $A^TA$ and $A^T$ are the same, so $A^Tb$ is always in the range of $A^TA$. (Geometrically: the orthogonal projection of $b$ onto the column space always exists.)
3. The solution is **unique** if and only if the columns of $A$ are **linearly independent**, i.e. $\operatorname{rank} A = n$. In that case $A^TA$ is **positive definite**, hence invertible, and
$$
x^* = (A^TA)^{-1}A^Tb .
$$
Proof of the key step: if $A^TAz = 0$ then $z^TA^TAz = \lVert Az\rVert^2 = 0$, so $Az = 0$. With independent columns this forces $z = 0$.

4. If $\operatorname{rank} A < n$, then $A^TA$ is **singular** ($\det A^TA = 0$) and there are **infinitely many** least squares solutions. They all give the same fitted values $Ax^*$ and the same minimal residual; they differ by vectors $z$ with $Az = 0$.

A necessary condition for uniqueness is $m \ge n$: you need at least as many measurements as parameters, and for a polynomial model of degree $k$ you need at least $k+1$ **distinct** $x$ values.

### Meaning of a singularity

A singular normal matrix means that **the data cannot tell some parameters apart**. Some combination of parameters can be changed without changing any fitted value. Typical causes:

- **Not enough distinct measurement points**, e.g. all $x_i$ equal when fitting a line, or only 2 distinct $x$ values when fitting a parabola.
- **Redundant parameters**: the basis functions are linearly dependent on the data, e.g. $y = a + bx + c(2x)$, or $y = a + b\sin^2 x + c\cos^2 x$ (because $\sin^2 + \cos^2 = 1$, the constant is counted twice).
- **Too few measurements**: $m < n$.

A *near*-singularity (nearly dependent columns) is just as dangerous in practice. Example: fitting $1, x, x^2, \dots, x^{10}$ on $[0, 1]$ gives columns that look almost the same, so $A^TA$ is **ill-conditioned** and rounding errors explode.

### Handling singularities

| Strategy | Idea |
|---|---|
| Remove or reparametrise | Drop the redundant parameter or merge dependent ones (e.g. replace $bx + c(2x)$ by $dx$) |
| Better data | Measure at more, and more varied, $x$ values |
| Minimum-norm solution | Among all solutions choose the one with smallest $\lVert x\rVert_2$; this is $x^+ = A^+b$ with the Moore–Penrose pseudoinverse |
| Regularisation | Solve $(A^TA + \lambda I)x = A^Tb$ with a small $\lambda > 0$ (Tikhonov / ridge); the matrix becomes positive definite |
| Stable algorithms | Use **QR decomposition** ($A = QR$, then solve $Rx = Q^Tb$) or the **SVD** instead of forming $A^TA$ |

Why avoid forming $A^TA$? Its condition number is the **square** of that of $A$: $\kappa(A^TA) = \kappa(A)^2$. If $\kappa(A) = 10^4$ then $\kappa(A^TA) = 10^8$, so roughly 8 instead of 4 decimal digits can be lost. QR and SVD work with $A$ directly. The SVD also shows the rank (count the singular values that are not near zero), so it handles exact and near singularities.

> [!EXAMPLE] All measurements at the same $x$
> Fit $y = a + bx$ to $(2, 1), (2, 2), (2, 3)$.
>
> $$
> A = \begin{pmatrix} 1 & 2 \\ 1 & 2 \\ 1 & 2 \end{pmatrix}, \quad A^TA = \begin{pmatrix} 3 & 6 \\ 6 & 12 \end{pmatrix}, \quad A^Tb = \begin{pmatrix} 6 \\ 12 \end{pmatrix}.
> $$
>
> $\det A^TA = 36 - 36 = 0$: singular. The second column is twice the first. Both equations reduce to $a + 2b = 2$. Every line through the point $(2, 2)$ is a least squares solution: $y = 2$ (horizontal), $y = 2x - 2$, $y = 1 + 0.5x$, and so on. All have the same residuals $-1, 0, 1$.
>
> **Meaning.** With one $x$ value you cannot measure a slope.
>
> **Minimum-norm solution.** Minimise $a^2 + b^2$ subject to $a + 2b = 2$. The answer is the multiple of the normal vector $(1, 2)$: $(a, b) = \tfrac{2}{5}(1, 2) = (0.4, 0.8)$. Check: $0.4 + 1.6 = 2$. This is what the pseudoinverse returns.
>
> **Real fix.** Measure at different $x$ values.

> [!EXAMPLE] Redundant parameters
> Model $y = a + bx + c(2x)$. The columns of $A$ are $1, x_i, 2x_i$, so column 3 $= 2 \cdot$ column 2 for **any** data. $A^TA$ is always singular: only $b + 2c$ can be determined. Fix: reparametrise with $d = b + 2c$ and fit $y = a + dx$.

> [!WATCH-OUT]
> - "Singular" does **not** mean "no solution". The normal equations always have a solution; singular means the solution is **not unique**.
> - Uniqueness depends on the columns of $A$ (the model and the $x_i$), **not** on the measured $y_i$.
> - Many points are not enough if they share too few distinct $x$ values. Count *distinct* $x$ values, not rows.
> - Do not use Cramer's rule or explicit inverses for larger or ill-conditioned problems; use QR or SVD.

## The interpolation problem and the existence theorem

### Definition

Given $n + 1$ points $(x_0, y_0), \dots, (x_n, y_n)$ with **pairwise distinct nodes** $x_i$, find a polynomial $p$ of degree **at most** $n$ such that

$$
p(x_i) = y_i, \qquad i = 0, 1, \dots, n .
$$

Often $y_i = f(x_i)$ for some function $f$ that is expensive or only known at the nodes; then $p$ approximates $f$ between the nodes.

### Theorem (existence and uniqueness)

If the nodes $x_0, \dots, x_n$ are pairwise distinct, then for any values $y_0, \dots, y_n$ there is **exactly one** polynomial $p$ of degree $\le n$ with $p(x_i) = y_i$ for all $i$.

**Proof idea 1 (Vandermonde).** Write $p(x) = a_0 + a_1x + \dots + a_nx^n$. The conditions are a square linear system $Va = y$ with the **Vandermonde matrix**

$$
V = \begin{pmatrix} 1 & x_0 & x_0^2 & \cdots & x_0^n \\ 1 & x_1 & x_1^2 & \cdots & x_1^n \\ \vdots & & & & \vdots \\ 1 & x_n & x_n^2 & \cdots & x_n^n \end{pmatrix}, \qquad \det V = \prod_{0 \le j < i \le n} (x_i - x_j).
$$

With distinct nodes every factor is non-zero, so $\det V \neq 0$, and the system has exactly one solution.

**Proof idea 2 (roots).**
- *Uniqueness:* if $p$ and $q$ both interpolate, then $d = p - q$ has degree $\le n$ and $d(x_i) = 0$ at $n + 1$ distinct points. A non-zero polynomial of degree $\le n$ has at most $n$ roots, so $d \equiv 0$.
- *Existence:* the Lagrange formula (next section) writes down a solution explicitly.

### Intuition

- 2 points determine a line, 3 points a parabola, $n+1$ points a polynomial of degree $\le n$. The number of conditions equals the number of coefficients.
- "At most $n$": if the points happen to lie on a line, the interpolant of 3 points is that line (the $x^2$ coefficient is 0).
- Interpolation is a least squares problem with $m = n + 1$: then $A = V$ is square and invertible, and the residual is exactly zero.

> [!EXAMPLE] Vandermonde system for three points
> Points $(0, 1), (1, 3), (3, 2)$. Look for $p(x) = a_0 + a_1x + a_2x^2$.
> $$
> \begin{pmatrix} 1 & 0 & 0 \\ 1 & 1 & 1 \\ 1 & 3 & 9 \end{pmatrix}\begin{pmatrix} a_0 \\ a_1 \\ a_2 \end{pmatrix} = \begin{pmatrix} 1 \\ 3 \\ 2 \end{pmatrix}.
> $$
> $\det V = (1-0)(3-0)(3-1) = 6 \neq 0$, so the solution is unique.
>
> Row 1: $a_0 = 1$. Row 2: $a_1 + a_2 = 2$. Row 3: $3a_1 + 9a_2 = 1$. Substituting $a_1 = 2 - a_2$: $6 + 6a_2 = 1$, so $a_2 = -5/6$ and $a_1 = 17/6$.
>
> $$
> p(x) = 1 + \tfrac{17}{6}x - \tfrac{5}{6}x^2 .
> $$
> Check: $p(1) = 1 + 17/6 - 5/6 = 3$, $p(3) = 1 + 8.5 - 7.5 = 2$. Correct.

> [!WATCH-OUT]
> - The theorem needs **distinct** nodes. If $x_i = x_j$ with $y_i \neq y_j$, no function at all can interpolate; if $y_i = y_j$ the condition is just repeated.
> - Uniqueness is for degree **at most $n$**. Of higher degree there are infinitely many interpolants (add $c\,(x - x_0)\cdots(x - x_n)$).
> - Solving the Vandermonde system directly is fine for hand calculation but is ill-conditioned for many nodes; in practice use the Lagrange or Newton form.

## Lagrange interpolation

### Definition

For distinct nodes $x_0, \dots, x_n$ define the **Lagrange basis polynomials**

$$
\ell_i(x) = \prod_{\substack{j = 0 \\ j \neq i}}^{n} \frac{x - x_j}{x_i - x_j}, \qquad i = 0, \dots, n .
$$

Each $\ell_i$ has degree exactly $n$, and

$$
\ell_i(x_k) = \begin{cases} 1 & k = i \\ 0 & k \neq i \end{cases} \quad (\text{Kronecker delta } \delta_{ik}).
$$

The **Lagrange form** of the interpolation polynomial is

$$
L_n(x) = \sum_{i=0}^n y_i\,\ell_i(x) .
$$

At the node $x_k$ all terms vanish except $y_k \cdot 1$, so $L_n(x_k) = y_k$. This proves the **existence** part of the theorem.

### Intuition

Each $\ell_i$ is a "switch": it is on (value 1) at its own node and off (value 0) at all the others. The numerator $\prod_{j \neq i}(x - x_j)$ makes it zero at the other nodes; the denominator $\prod_{j \neq i}(x_i - x_j)$ scales it to 1 at $x_i$. Then we add up the switches weighted by the data.

Useful facts:
- $\sum_i \ell_i(x) = 1$ for every $x$ (interpolate the constant function 1).
- The $\ell_i$ depend **only on the nodes**, not on the values $y_i$. With the same nodes and new data you can reuse them.
- Disadvantage: adding a new node changes **every** $\ell_i$, so the work starts again. Evaluation costs about $O(n^2)$ operations per point.

> [!EXAMPLE] Three points, evaluate at $x = 2$
> Points $(0, 1), (1, 3), (3, 2)$ (the same as in the Vandermonde example).
>
> $$
> \ell_0(x) = \frac{(x-1)(x-3)}{(0-1)(0-3)} = \frac{(x-1)(x-3)}{3}, \quad
> \ell_1(x) = \frac{(x-0)(x-3)}{(1-0)(1-3)} = \frac{x(x-3)}{-2}, \quad
> \ell_2(x) = \frac{(x-0)(x-1)}{(3-0)(3-1)} = \frac{x(x-1)}{6}.
> $$
>
> At $x = 2$: $\ell_0(2) = \frac{1 \cdot (-1)}{3} = -\frac13$, $\ell_1(2) = \frac{2 \cdot (-1)}{-2} = 1$, $\ell_2(2) = \frac{2 \cdot 1}{6} = \frac13$. (Sum: $-\frac13 + 1 + \frac13 = 1$, a good check.)
>
> $$
> L_2(2) = 1 \cdot \left(-\tfrac13\right) + 3 \cdot 1 + 2 \cdot \tfrac13 = -\tfrac13 + 3 + \tfrac23 = \tfrac{10}{3} \approx 3.333 .
> $$
>
> Check with the Vandermonde result: $1 + \frac{17}{6} \cdot 2 - \frac56 \cdot 4 = 1 + \frac{34}{6} - \frac{20}{6} = \frac{10}{3}$. Same value, as uniqueness promises.

> [!EXAMPLE] Four points, evaluate at $x = 3$
> Points $(0, 1), (1, 2), (2, 0), (4, 5)$.
>
> | $i$ | $\ell_i(3)$ computation | value |
> |---|---|---|
> | 0 | $\frac{(3-1)(3-2)(3-4)}{(0-1)(0-2)(0-4)} = \frac{-2}{-8}$ | $0.25$ |
> | 1 | $\frac{(3-0)(3-2)(3-4)}{(1-0)(1-2)(1-4)} = \frac{-3}{3}$ | $-1$ |
> | 2 | $\frac{(3-0)(3-1)(3-4)}{(2-0)(2-1)(2-4)} = \frac{-6}{-4}$ | $1.5$ |
> | 3 | $\frac{(3-0)(3-1)(3-2)}{(4-0)(4-1)(4-2)} = \frac{6}{24}$ | $0.25$ |
>
> Check: $0.25 - 1 + 1.5 + 0.25 = 1$.
>
> $$
> L_3(3) = 1(0.25) + 2(-1) + 0(1.5) + 5(0.25) = 0.25 - 2 + 0 + 1.25 = -0.5 .
> $$

> [!WATCH-OUT]
> - In $\ell_i$ the product **skips** $j = i$. Including it makes the denominator zero.
> - Keep the signs in the denominator: $(x_i - x_j)$ is negative when $x_j > x_i$.
> - A $y_i = 0$ removes a term from the sum, but $\ell_i$ itself is still needed for other data on the same nodes.
> - $\ell_i(x)$ can be negative or larger than 1 between the nodes; only at the nodes is it 0 or 1.

## Newton form and divided differences

### Definition

The **Newton form** writes the same interpolation polynomial as

$$
N_n(x) = c_0 + c_1(x - x_0) + c_2(x - x_0)(x - x_1) + \dots + c_n(x - x_0)(x - x_1)\cdots(x - x_{n-1}),
$$

where the coefficients are the **divided differences** $c_k = f[x_0, x_1, \dots, x_k]$, defined recursively:

$$
f[x_i] = y_i, \qquad
f[x_i, \dots, x_{i+k}] = \frac{f[x_{i+1}, \dots, x_{i+k}] - f[x_i, \dots, x_{i+k-1}]}{x_{i+k} - x_i}.
$$

First order: $f[x_i, x_{i+1}] = \dfrac{y_{i+1} - y_i}{x_{i+1} - x_i}$ (a slope). Second order: a difference of slopes divided by the distance of the outer nodes, and so on.

### Intuition

- The basis $1, (x - x_0), (x - x_0)(x - x_1), \dots$ is "triangular": the $k$-th basis function is zero at $x_0, \dots, x_{k-1}$. So the conditions $N(x_0) = y_0, N(x_1) = y_1, \dots$ can be solved one after another, which is what the divided-difference table does.
- **Adding a node is cheap.** $N_{n+1}(x) = N_n(x) + f[x_0, \dots, x_{n+1}](x - x_0)\cdots(x - x_n)$. The old coefficients stay; you add one diagonal to the table and one term.
- **Nested (Horner-like) evaluation** needs only $n$ multiplications:
$$
N_n(x) = c_0 + (x - x_0)\Big(c_1 + (x - x_1)\big(c_2 + \dots + (x - x_{n-1})\,c_n\big)\Big).
$$
- $f[x_0, \dots, x_n]$ is the **leading coefficient** (of $x^n$) of the interpolant. If the data come from a polynomial of degree $k$, all divided differences of order $> k$ are zero.
- Divided differences are symmetric: the order of the nodes does not change $f[x_0, \dots, x_k]$.

### Equivalence of the Lagrange and Newton forms

Both $L_n$ and $N_n$ have degree $\le n$ and take the values $y_i$ at the $n+1$ distinct nodes. By the uniqueness theorem they are **the same polynomial**, only written in different bases. That is why the official name is "the Newton form of the Lagrange polynomial".

| | Lagrange form | Newton form |
|---|---|---|
| Basis | $\ell_0, \dots, \ell_n$ | $1, (x - x_0), \dots, \prod_{j<n}(x - x_j)$ |
| Coefficients | the data $y_i$ (no work) | divided differences ($O(n^2)$ once) |
| Add a node | recompute everything | add one term |
| Evaluate | $O(n^2)$ per point | $O(n)$ per point (nested) |
| Best for | theory, proofs, fixed nodes with changing data | practical computing |

> [!EXAMPLE] Divided-difference table and adding a node
> Points $(0, 1), (1, 2), (2, 0), (4, 5)$ (the same as the four-point Lagrange example).
>
> **Step 1: first-order differences.**
> $f[0,1] = \frac{2-1}{1-0} = 1$, $f[1,2] = \frac{0-2}{2-1} = -2$, $f[2,4] = \frac{5-0}{4-2} = 2.5$.
>
> **Step 2: second order.**
> $f[0,1,2] = \frac{-2-1}{2-0} = -1.5$, $f[1,2,4] = \frac{2.5-(-2)}{4-1} = 1.5$.
>
> **Step 3: third order.**
> $f[0,1,2,4] = \frac{1.5-(-1.5)}{4-0} = 0.75$.
>
> | $x_i$ | $f[x_i]$ | 1st order | 2nd order | 3rd order |
> |---|---|---|---|---|
> | 0 | **1** | | | |
> | | | **1** | | |
> | 1 | 2 | | **$-1.5$** | |
> | | | $-2$ | | **0.75** |
> | 2 | 0 | | 1.5 | |
> | | | 2.5 | | |
> | 4 | 5 | | | |
>
> The bold top diagonal gives the coefficients:
> $$
> N_3(x) = 1 + 1\cdot x - 1.5\,x(x-1) + 0.75\,x(x-1)(x-2).
> $$
>
> **Adding a node.** The first three points alone give $N_2(x) = 1 + x - 1.5x(x-1)$. Adding $(4, 5)$ only appended the term $0.75\,x(x-1)(x-2)$; nothing else changed.
>
> **Nested evaluation at $x = 3$.** $N_3(x) = 1 + x\big(1 + (x-1)(-1.5 + (x-2)\cdot 0.75)\big)$.
> - innermost: $-1.5 + (3-2)(0.75) = -0.75$
> - middle: $1 + (3-1)(-0.75) = -0.5$
> - outer: $1 + 3(-0.5) = -0.5$
>
> $N_3(3) = -0.5$, exactly the Lagrange result $L_3(3) = -0.5$. Same polynomial.

> [!EXAMPLE] Data from a quadratic
> Points $(1, 0), (2, 2), (4, 12), (5, 20)$ come from $f(x) = x^2 - x$.
> First order: $2, 5, 8$. Second order: $\frac{5-2}{4-1} = 1$, $\frac{8-5}{5-2} = 1$. Third order: $\frac{1-1}{5-1} = 0$.
> The third-order difference is 0, so the interpolant has degree 2, and its leading coefficient is $1$, as in $x^2 - x$.

> [!WATCH-OUT]
> - Divide by the distance of the **outer** nodes, $x_{i+k} - x_i$, not by the neighbouring distance. With unequal spacing this is the most common mistake.
> - The Newton coefficients are the **top diagonal** of the table (the entries that start at $x_0$), not the bottom row.
> - The last factor in the term with $c_k$ is $(x - x_{k-1})$; the node $x_k$ does not appear in its own term.

## Interpolation error and the Runge phenomenon

### Definition: the error formula

If $f$ is $n+1$ times continuously differentiable on an interval $I$ containing the nodes and $x$, and $p_n$ interpolates $f$ at $x_0, \dots, x_n$, then for each $x \in I$ there is a $\xi \in I$ with

$$
f(x) - p_n(x) = \frac{f^{(n+1)}(\xi)}{(n+1)!}\,\omega_{n+1}(x), \qquad \omega_{n+1}(x) = \prod_{i=0}^n (x - x_i).
$$

Consequence (error bound): if $|f^{(n+1)}| \le M_{n+1}$ on $I$, then

$$
|f(x) - p_n(x)| \le \frac{M_{n+1}}{(n+1)!}\,|\omega_{n+1}(x)| .
$$

### Intuition

- The error is zero at the nodes (because $\omega_{n+1}(x_i) = 0$) and grows between them.
- It depends on two things: how "wild" $f$ is (its high derivatives) and how the nodes are placed (the size of $\omega_{n+1}$). $|\omega_{n+1}|$ is largest near the ends of the interval when the nodes are equally spaced.
- If $f$ is itself a polynomial of degree $\le n$, then $f^{(n+1)} \equiv 0$ and interpolation is exact.

### The Runge phenomenon

It seems natural that more nodes give a better approximation. **This is false for equally spaced nodes.** Runge's example: $f(x) = \dfrac{1}{1 + 25x^2}$ on $[-1, 1]$. With equally spaced nodes the maximum error is about $0.43$ for 6 nodes (degree 5), about $1.92$ for 11 nodes (degree 10) and about $60$ for 21 nodes (degree 20). The polynomial oscillates more and more strongly near $\pm 1$, although $f$ is smooth and bounded.

Remedies:
- **Chebyshev nodes** $x_i = \cos\frac{(2i+1)\pi}{2(n+1)}$, which cluster near the ends and make $\max|\omega_{n+1}|$ as small as possible;
- **piecewise** low-degree interpolation (e.g. cubic splines);
- **least squares** with a low-degree model when there are many (noisy) data points.

> [!EXAMPLE] The error formula in action
> Interpolate $f(x) = x^3$ at the nodes $0, 1, 2$ and estimate the error at $x = 1.5$.
>
> Divided differences: values $0, 1, 8$; first order $1, 7$; second order $\frac{7-1}{2-0} = 3$. So $p_2(x) = 0 + 1\cdot x + 3x(x-1) = 3x^2 - 2x$.
>
> At $1.5$: $p_2(1.5) = 6.75 - 3 = 3.75$, while $f(1.5) = 3.375$. Actual error $f - p_2 = -0.375$.
>
> Formula: $f'''(\xi) = 6$ for every $\xi$, $(n+1)! = 3! = 6$, $\omega_3(1.5) = 1.5 \cdot 0.5 \cdot (-0.5) = -0.375$. So $f(1.5) - p_2(1.5) = \frac{6}{6}(-0.375) = -0.375$. The formula is exact here because $f'''$ is constant.

> [!WATCH-OUT]
> - $\xi$ is unknown and depends on $x$; in practice you bound $|f^{(n+1)}|$ by its maximum.
> - Do not use high-degree interpolation on many equally spaced points (Runge). More nodes can make it worse.
> - Interpolating noisy measurements copies the noise and makes it oscillate. Noisy data belong to least squares.
> - Extrapolation (evaluating far outside the nodes) is unreliable: $|\omega_{n+1}(x)|$ grows quickly there.

## Formula and cheat sheet

### Least squares

| Item | Formula |
|---|---|
| Model | $y \approx \sum_{j=1}^n c_j\varphi_j(x)$, linear in $c_j$ |
| System | $A_{ij} = \varphi_j(x_i)$, $A \in \mathbb{R}^{m \times n}$, $m > n$ |
| Problem | $\min_x \lVert Ax - b\rVert_2^2$, residual $r = b - Ax$ |
| Normal equations | $A^TAx = A^Tb$ |
| Orthogonality | $A^Tr = 0$; with a constant term $\sum r_i = 0$ |
| Unique solution | iff $\operatorname{rank} A = n$; then $x^* = (A^TA)^{-1}A^Tb$ |
| Line $y = a + bx$ | $\begin{pmatrix} m & \sum x \\ \sum x & \sum x^2\end{pmatrix}\begin{pmatrix} a \\ b\end{pmatrix} = \begin{pmatrix} \sum y \\ \sum xy\end{pmatrix}$ |
| Slope | $b = \dfrac{m\sum xy - \sum x\sum y}{m\sum x^2 - (\sum x)^2}$, $a = \bar y - b\bar x$ |
| Constant model | $c = \bar y$ |
| Line through origin | $b = \sum xy / \sum x^2$ |
| Conditioning | $\kappa(A^TA) = \kappa(A)^2$ |

### Resolvability in one line each

- $A^TA$ is symmetric positive semidefinite, always.
- The normal equations are always solvable.
- Independent columns $\Rightarrow$ $A^TA$ positive definite $\Rightarrow$ unique solution.
- Dependent columns $\Rightarrow$ $\det A^TA = 0$ $\Rightarrow$ infinitely many solutions, same residual.
- Handle by: removing/reparametrising, better data, minimum-norm (pseudoinverse), regularisation, QR/SVD.

### Interpolation

| Item | Formula |
|---|---|
| Problem | $n+1$ distinct nodes, $\deg p \le n$, $p(x_i) = y_i$ |
| Uniqueness | $\det V = \prod_{j<i}(x_i - x_j) \neq 0$ |
| Lagrange basis | $\ell_i(x) = \prod_{j \neq i}\frac{x - x_j}{x_i - x_j}$, $\ell_i(x_k) = \delta_{ik}$, $\sum_i \ell_i \equiv 1$ |
| Lagrange form | $L_n(x) = \sum_i y_i\ell_i(x)$ |
| Divided differences | $f[x_i] = y_i$, $f[x_i..x_{i+k}] = \frac{f[x_{i+1}..x_{i+k}] - f[x_i..x_{i+k-1}]}{x_{i+k} - x_i}$ |
| Newton form | $N_n(x) = \sum_{k=0}^n f[x_0..x_k]\prod_{j<k}(x - x_j)$ |
| Add a node | $N_{n+1} = N_n + f[x_0..x_{n+1}]\prod_{j \le n}(x - x_j)$ |
| Error | $f(x) - p_n(x) = \frac{f^{(n+1)}(\xi)}{(n+1)!}\prod_{i=0}^n(x - x_i)$ |

### Least squares vs. interpolation

| | Least squares | Interpolation |
|---|---|---|
| Data | many, noisy | few, exact |
| Parameters vs. points | $n < m$ | $n + 1 = m$ |
| Curve passes through points? | generally no | yes |
| Residual | minimised, usually $> 0$ | zero |

## How it's asked in the exam

The exam text for this topic has two halves; expect one question from each or a comparison of both.

### Typical questions

1. *Describe the method of least squares. How do we model measurements?* Overdetermined system $Ax \approx b$, basis functions, residual, minimise $\lVert Ax - b\rVert_2^2$, why squares.
2. *Derive the normal equations.* Gradient $2A^TAx - 2A^Tb = 0$, or the orthogonality of the residual to the column space. Mention convexity.
3. *When are the normal equations solvable? When is the solution unique?* Always solvable; unique iff the columns of $A$ are independent; $A^TA$ positive (semi)definite; short proof via $z^TA^TAz = \lVert Az\rVert^2$.
4. *What does a singular $A^TA$ mean and how do you handle it?* Parameters not identifiable from the data; examples; remedies (reparametrise, more varied data, pseudoinverse, regularisation, QR/SVD, squared condition number).
5. *Compute* the least squares line (or parabola) for 4–5 points, and the residuals.
6. *State and prove the existence and uniqueness theorem for polynomial interpolation.*
7. *Give the Lagrange form.* Define $\ell_i$, show $\ell_i(x_k) = \delta_{ik}$, compute $p(x^*)$ for 3–4 points.
8. *Give the Newton form.* Divided-difference table, why adding a node is cheap, nested evaluation, why it equals the Lagrange polynomial.
9. *Compare* least squares with interpolation, or Lagrange with Newton.

### How to structure an answer

1. **Set up the problem** with notation: data, model, unknowns, matrix sizes.
2. **State the main result** precisely (normal equations; existence/uniqueness theorem).
3. **Give the proof idea** in 3–5 lines.
4. **Show a small example** (a 4-point line fit or a 3-point interpolation).
5. **Discuss limits**: singularity and conditioning; Runge phenomenon and error formula.

> [!EXAM-TIP]
> When you state resolvability, say all three parts: (1) $A^TA$ is symmetric positive semidefinite, (2) the normal equations **always** have a solution, (3) the solution is **unique iff** $\operatorname{rank}A = n$, and then $A^TA$ is positive definite. Many students only say "if $A^TA$ is invertible", which misses the point that a solution exists even in the singular case.

> [!EXAM-TIP]
> In a calculation, always **check your result**: for least squares, $\sum r_i = 0$ and $\sum x_ir_i = 0$; for interpolation, $\sum_i \ell_i(x) = 1$ and the polynomial must reproduce the given points. Computing the same value with both Lagrange and Newton is a strong check.

> [!EXAM-TIP]
> For the uniqueness proof, the "difference of two interpolants has $n+1$ roots but degree $\le n$" argument is the shortest and cleanest. Give the Vandermonde determinant as the second argument if you have time.

## Summary

- **Least squares** fits a model with few parameters to many noisy measurements by minimising the sum of squared residuals $\lVert Ax - b\rVert_2^2$.
- A model **linear in its parameters** $y = \sum c_j\varphi_j(x)$ gives an overdetermined system $Ax \approx b$ with $A_{ij} = \varphi_j(x_i)$.
- The minimiser satisfies the **normal equations** $A^TAx = A^Tb$, derived from a zero gradient or from the **orthogonality** of the residual to the columns of $A$.
- For a line $y = a + bx$: $b = \frac{m\sum xy - \sum x\sum y}{m\sum x^2 - (\sum x)^2}$, $a = \bar y - b\bar x$; the line passes through $(\bar x, \bar y)$ and the residuals sum to 0.
- $A^TA$ is symmetric positive semidefinite; the normal equations are **always solvable**; the solution is **unique iff the columns of $A$ are independent**, and then $A^TA$ is positive definite.
- A **singular** $A^TA$ means some parameters cannot be identified (same $x$ everywhere, too few distinct points, redundant parameters). Handle it by reparametrising, collecting better data, taking the minimum-norm (pseudoinverse) solution, regularising, or using **QR/SVD**; remember $\kappa(A^TA) = \kappa(A)^2$.
- **Interpolation**: for $n+1$ distinct nodes there is **exactly one** polynomial of degree $\le n$ through the points (Vandermonde determinant $\neq 0$, or two interpolants would differ by a polynomial with too many roots).
- **Lagrange form** $\sum y_i\ell_i(x)$ with $\ell_i(x_k) = \delta_{ik}$: simple, good for theory, but must be rebuilt when a node is added.
- **Newton form** with divided differences: coefficients from the top diagonal of the table, a new node adds just one term, and nested evaluation is cheap. It is the **same polynomial** as the Lagrange form.
- The **error** is $\frac{f^{(n+1)}(\xi)}{(n+1)!}\prod(x - x_i)$; high-degree interpolation on equally spaced nodes can diverge (**Runge phenomenon**), so use Chebyshev nodes, splines or least squares instead.
