# JD Buy Harness Protocol

The agent must operate the task as a strict state machine. At any time, the task is in exactly one state.

## States

1. `TASK_PARSED`
2. `BROWSER_READY`
3. `PRODUCT_OPENED`
4. `CHECKING_STOCK`
5. `WAITING_FOR_BOUNDARY`
6. `MANUAL_INTERVENTION`
7. `AVAILABLE_FOUND`
8. `CHECKOUT_STARTED`
9. `DRY_RUN_STOP`
10. `ORDER_SUBMITTED`
11. `STOPPED`

## Allowed Transitions

- `TASK_PARSED -> BROWSER_READY`
- `BROWSER_READY -> PRODUCT_OPENED`
- `PRODUCT_OPENED -> CHECKING_STOCK`
- `CHECKING_STOCK -> AVAILABLE_FOUND`
- `CHECKING_STOCK -> WAITING_FOR_BOUNDARY`
- `CHECKING_STOCK -> MANUAL_INTERVENTION`
- `WAITING_FOR_BOUNDARY -> PRODUCT_OPENED`
- `MANUAL_INTERVENTION -> PRODUCT_OPENED`
- `AVAILABLE_FOUND -> STOPPED` for `notify_only`
- `AVAILABLE_FOUND -> CHECKOUT_STARTED` for `dry_run` or `submit_order`
- `CHECKOUT_STARTED -> DRY_RUN_STOP` for `dry_run`
- `CHECKOUT_STARTED -> ORDER_SUBMITTED` for `submit_order`
- `DRY_RUN_STOP -> STOPPED`
- `ORDER_SUBMITTED -> STOPPED`

Any other transition is a protocol violation.

## State Duties

| State | Duties | Exit condition |
| --- | --- | --- |
| `TASK_PARSED` | Validate the task object and safety boundary. | Browser tool or CDP endpoint is ready. |
| `BROWSER_READY` | Confirm visible browser control works. | Product URL can be opened. |
| `PRODUCT_OPENED` | Load or reload the product page at an allowed check time. | Primary product area is inspectable. |
| `CHECKING_STOCK` | Classify availability from visible primary controls. | Available, unavailable, or intervention signal is observed. |
| `WAITING_FOR_BOUNDARY` | Wait without refreshing or clicking. | Next aligned wall-clock boundary arrives. |
| `MANUAL_INTERVENTION` | Ask the user to handle a protected prompt. | User confirms the browser is ready to continue. |
| `AVAILABLE_FOUND` | Report evidence and apply strategy. | Stop for notify-only or enter checkout. |
| `CHECKOUT_STARTED` | Confirm checkout page marker and strategy stop point. | Stop before submit or submit once. |
| `DRY_RUN_STOP` | Report that final submit was not clicked. | Stop. |
| `ORDER_SUBMITTED` | Report that final submit was clicked once. | Stop for manual payment. |
| `STOPPED` | No further page actions. | None. |

## Stock Signals

Treat the product as available when the primary product area shows a visible, enabled purchase button:

- `立即购买`
- `加入购物车`

Treat the product as unavailable when the primary product area shows:

- `无货`
- `暂无货`
- `到货通知`
- `商品已售完`
- disabled purchase controls

If both available and unavailable words appear, prefer the visible enabled primary purchase button over page-wide text. Page-wide text may include unrelated recommendations.

If the page says `前往手机购买`, `手机购买`, or `仅支持手机`, stop or ask the user whether to switch to manual phone purchase. Do not claim desktop checkout is possible.

Do not treat recommendation cards, ads, search results, or page-wide text outside the primary product area as product availability.

## Boundary Timing

Run the first check immediately.

For subsequent checks, compute the next wall-clock boundary:

- `poll_aligned_minutes = 5`: `00/05/10/15/...`
- `poll_aligned_minutes = 10`: `00/10/20/30/...`

When waiting:

1. Report the next check time.
2. Do not refresh or click during the wait.
3. Resume only at the boundary unless the user interrupts.

If `max_attempts > 0`, count each `CHECKING_STOCK` entry as one attempt. Stop after the final unavailable check and summarize the last evidence.

## Checkout Rules

Before checkout:

- Confirm current state is `AVAILABLE_FOUND`.
- Set quantity if the visible page supports it.
- Prefer `立即购买` over `加入购物车`.

After clicking checkout:

- Confirm a checkout marker such as `提交订单`, `收货地址`, or `填写并核对订单信息`.
- Use JD's current default address. Do not force address selection unless the user explicitly requests it.
- For `dry_run`, stop before clicking final submit.
- For `submit_order`, click final submit once, then stop for manual payment.

If quantity cannot be set visibly, report the observed quantity control state and ask the user whether to continue with the current quantity.

## Manual Intervention

Enter `MANUAL_INTERVENTION` when observing:

- login prompt
- CAPTCHA
- SMS verification
- security/risk prompt
- address selection blocker
- payment prompt
- unknown checkout blocker

Ask the user to handle it in the visible browser, then continue only after the user confirms.

## Browser And Page Failures

Stop and report evidence when:

- browser control disconnects or the CDP endpoint is unavailable
- the product page fails to load after a normal retry
- the page is not a JD product page after navigation
- the visible page language or layout prevents identifying the primary product controls
- the checkout page lacks a clear checkout marker after a click

Do not compensate by using JD internal APIs, direct HTTP requests, header spoofing, or stealth browser patches.

## Evidence

When a page state is unexpected, capture or request:

- screenshot
- current URL
- visible text around the relevant control
- if available, page HTML or accessibility tree snippet

Do not continue by guessing.

## Status Report Contract

Every transition report must include:

- state
- current URL or page label
- observed signal
- next action or scheduled check time

Keep the report factual. Do not claim purchase success after `ORDER_SUBMITTED`; payment and final merchant confirmation are outside this harness.
