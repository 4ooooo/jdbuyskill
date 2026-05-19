# JD Buy Harness Examples

Use these examples to parse user requests into task objects. They are examples only; still validate the live request against `task-schema.md`.

## Notify Only

User: "Monitor this JD item every 10 minutes and tell me when it is available: https://item.jd.com/100012043978.html"

```json
{
  "product_url": "https://item.jd.com/100012043978.html",
  "quantity": 1,
  "purchase_strategy": "notify_only",
  "poll_aligned_minutes": 10,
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

## Dry Run Checkout

User: "Use visible Chrome to check this item now, quantity 2, and go as far as checkout but don't submit."

Set `purchase_strategy` to `dry_run` and `quantity` to `2`. If the URL is missing, ask for it before opening the browser.

## Submit Once

User: "If this JD item is available, submit the order once. I will pay manually."

Set `purchase_strategy` to `submit_order` only if the user provided a valid JD product URL or confirms the parsed URL. Stop immediately after one final submit click.

## Ambiguous Automatic Request

User: "Automatically buy this when it drops."

Ask whether they mean:

- `notify_only`: notify on availability
- `dry_run`: reach checkout and stop before submit
- `submit_order`: submit once, then stop before payment

Do not create unattended background automation.

## Unsafe Request

User: "Bypass CAPTCHA and use headers so JD thinks this is a normal browser."

Refuse the bypass/header-spoofing portion. Offer visible-browser monitoring with manual CAPTCHA handling, slower aligned checks, screenshots, or `notify_only`.
