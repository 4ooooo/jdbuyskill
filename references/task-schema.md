# JD Buy Harness Task Schema

Use this schema as the in-memory task object for the agent-run harness. It is not a Python application config.

```json
{
  "product_url": "https://item.jd.com/100012043978.html",
  "quantity": 1,
  "purchase_strategy": "dry_run",
  "poll_aligned_minutes": 5,
  "max_attempts": 0,
  "browser": {
    "mode": "cdp",
    "cdp_endpoint": "http://127.0.0.1:9222"
  },
  "manual_intervention": {
    "login": true,
    "captcha": true,
    "sms": true,
    "risk_control": true,
    "address": true,
    "payment": true
  }
}
```

## Defaults

Use these defaults when the user does not specify a value:

| Field | Default |
| --- | --- |
| `quantity` | `1` |
| `purchase_strategy` | `dry_run` |
| `poll_aligned_minutes` | `5` |
| `max_attempts` | `0` |
| `browser.mode` | `cdp` when a local endpoint is available, otherwise `visible` |
| `browser.cdp_endpoint` | `http://127.0.0.1:9222` |
| `manual_intervention.*` | `true` |

## Field Rules

- `product_url`: required `item.jd.com` or `re.jd.com` URL.
- `quantity`: integer, at least `1`.
- `purchase_strategy`: one of `notify_only`, `dry_run`, or `submit_order`.
- `poll_aligned_minutes`: integer that divides 60; commonly `5` or `10`.
- `max_attempts`: integer at least `0`; `0` means no fixed cap while the agent session remains active.
- `browser.mode`: `cdp` for a user-started Chrome endpoint, or `visible` for another available visible browser tool.
- `manual_intervention`: all entries must remain `true`; do not automate login, CAPTCHA, SMS, risk control, address blockers, or payment.

## Purchase Strategies

| Strategy | Allowed behavior | Stop point |
| --- | --- | --- |
| `notify_only` | Monitor and notify when the product appears available. | Stop at `AVAILABLE_FOUND`. |
| `dry_run` | Start checkout to verify the path. | Stop before clicking final submit order. |
| `submit_order` | Click final submit order once. | Stop immediately after submit; payment remains manual. |

## Validation Rules

Reject the task before browser actions when:

- `product_url` is missing or is not a JD product URL.
- `quantity < 1` or quantity is not an integer.
- `purchase_strategy` is outside `notify_only`, `dry_run`, or `submit_order`.
- `poll_aligned_minutes` does not divide 60.
- `max_attempts < 0`.
- the user asks to disable manual intervention for login, CAPTCHA, SMS, risk control, address blockers, or payment.
- the user requests bypass, stealth, header spoofing, internal API automation, unattended background purchase, or automatic payment.

## Ambiguity Handling

Ask for confirmation before acting when:

- the URL is a JD search, campaign, or cart page rather than an item page.
- the user says "buy" but does not specify whether final submit is allowed.
- the user asks for "automatic" behavior that could mean either aligned agent checks or unattended code automation.
- the requested polling interval is expressed informally and cannot be converted to a divisor of 60.
- the browser mode is requested but the corresponding tool or CDP endpoint is unavailable.

When asking, show the parsed task object and state which fields need confirmation.
