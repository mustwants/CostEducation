# Calculation model

## Representation

Money is represented as integer cents inside the domain layer. Percentages and rates use basis points where 10,000 basis points equals 100%. Formatting into dollars and percentages happens only in presentation utilities.

All calculation functions are pure, typed, deterministic, and reject non-finite inputs. Invalid denominators return an explicit nullable or discriminated state rather than `NaN` or `Infinity`.

## Period normalization

`normalizeExpenseToAnnual(amountCents, period, drivers)` uses these factors:

- Hour: `amount × hoursPerYear`
- Transaction: `amount × transactionsPerYear`
- Day: `amount × operatingDaysPerYear`
- Week: `amount × 52`
- Month: `amount × 12`
- Quarter: `amount × 4`
- Year: `amount`

Hourly, transaction, and daily periods require the relevant driver. Missing or negative drivers produce a `RangeError`. `monthlyCost` divides annual cents by 12 and `weeklyCost` divides annual cents by 52, rounding once to the nearest cent.

## Menu and revenue

- Menu item daily revenue: `selling price × expected servings per day`
- Annual menu revenue: sum of daily item revenue × operating days per year
- Food cost percentage: `ingredient cost ÷ selling price`
- Contribution before overhead: `selling price − ingredient cost`
- Customer-model revenue: `customers per day × average ticket × operating days`

The customer model and menu model are separate calculation paths. They must not be added together. Customer-collected sales tax is separated from gross collected cash and excluded from restaurant revenue.

## Capacity

- Operating hours per day: closing time minus opening time
- Theoretical table turns: `operating minutes ÷ average table duration`
- Theoretical customer capacity: `seats × theoretical table turns`
- Utilization-implied customers: `seats × expected table turns × occupancy percentage`
- Expected parties: `student customer target ÷ average party size`

The student customer target remains independently editable so an instructor can discuss why it differs from the utilization-based estimate.

## Direct wages

For each hourly role:

- Regular wages: `employees × hourly wage × regular hours per week × 52`
- Overtime wages: `employees × hourly wage × overtime multiplier × overtime hours per week × 52`
- Direct wages: regular wages plus overtime wages

The initial UI does not add fabricated employer payroll rates. The domain interface supports structured rules with an employer basis-point rate, optional taxable wage base, and exemption state for a later verified statutory-data phase.

## Profit and loss

- Gross profit: revenue minus cost of goods sold
- Prime cost: cost of goods sold plus direct labor plus payroll burden
- Total operating costs: prime cost plus operating expenses
- Modeled operating profit: revenue minus total operating costs
- Gross margin: gross profit divided by revenue
- Food cost percentage: cost of goods sold divided by revenue
- Labor percentage: direct labor plus payroll burden divided by revenue
- Operating margin: modeled operating profit divided by revenue
- Revenue per seat: revenue divided by seats
- Revenue per customer: revenue divided by customers

Zero revenue, seats, or customers return null percentage/per-unit states as applicable.

## Break-even

Contribution margin is `1 − variable cost percentage`.

When contribution margin is positive:

`break-even revenue = fixed costs ÷ contribution margin`

When average ticket and operating days are positive:

`break-even customers per day = break-even revenue ÷ average ticket ÷ operating days`

When contribution margin is zero or negative, the function returns the typed state `NO_FINITE_BREAK_EVEN_POINT`; it never emits infinity.

## Reveal projection

The TypeScript projection helper removes modeled values and explanations according to reveal state for local demo behavior. It is not the production security control. Production enforcement belongs to the database function and RLS model documented in `REVEAL_SECURITY.md`.
