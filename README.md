# jdbuyskill

A Codex skill for running JD.com product monitoring and checkout tasks through a visible browser harness.

This skill is designed for agent-operated browser sessions: Codex performs scheduled checks and page actions step by step, while the user manually handles login, CAPTCHA, SMS verification, risk-control prompts, address blockers, and payment.

## What It Does

- Parses JD product monitoring or checkout requests into a structured task object.
- Runs stock checks in a visible browser or local Chrome CDP session.
- Supports aligned polling intervals such as every 5 or 10 minutes.
- Supports three purchase strategies:
  - `notify_only`: notify when the product appears available.
  - `dry_run`: enter checkout and stop before final submit.
  - `submit_order`: click final submit once, then stop before payment.
- Uses a strict state-machine protocol for browser actions and status reporting.

## Safety Boundaries

This skill does not support:

- CAPTCHA solving
- login, SMS, or risk-control bypass
- bot evasion or stealth browser patches
- request-header spoofing
- JD internal API automation
- unattended background purchasing
- automatic payment

Protected steps must be handled manually by the user in the visible browser.

## Install From npm

Install globally:

```bash
npm install -g jdbuyskill
jdbuyskill install
```

Or run without a global install:

```bash
npx jdbuyskill install
```

Then restart Codex so it can discover the skill.

By default, the installer copies the skill to:

```text
$CODEX_HOME/skills/jdbuyskill
```

If `CODEX_HOME` is unset, it installs to:

```text
~/.codex/skills/jdbuyskill
```

Use a custom skills directory:

```bash
jdbuyskill install --dest /path/to/skills
```

Replace an existing installed copy:

```bash
jdbuyskill install --force
```

## Install From GitHub

Clone the repository and symlink it into your Codex skills directory:

```bash
git clone https://github.com/<owner>/<repo>.git
mkdir -p "${CODEX_HOME:-$HOME/.codex}/skills"
ln -sfn "$(pwd)/<repo>" "${CODEX_HOME:-$HOME/.codex}/skills/jdbuyskill"
```

Or copy it:

```bash
mkdir -p "${CODEX_HOME:-$HOME/.codex}/skills"
cp -R /path/to/jdbuyskill "${CODEX_HOME:-$HOME/.codex}/skills/jdbuyskill"
```

Restart Codex after installing.

## Usage

Invoke the skill in Codex:

```text
Use $jdbuyskill to monitor https://item.jd.com/100012043978.html every 10 minutes and notify me when it is available.
```

Dry-run checkout:

```text
Use $jdbuyskill to check this JD item with quantity 2 and go to checkout, but do not submit the order.
```

Submit once, then stop before payment:

```text
Use $jdbuyskill to submit the order once if this JD item is available. I will pay manually.
```

## Local Chrome CDP Mode

For CDP mode, start Chrome with:

```bash
/Applications/Google\ Chrome.app/Contents/MacOS/Google\ Chrome \
  --remote-debugging-port=9222 \
  --user-data-dir=/tmp/jdbuy-chrome-profile
```

If that path does not exist on your machine, start Chrome with equivalent `--remote-debugging-port=9222` and `--user-data-dir` flags.

## Project Structure

```text
jdbuyskill/
  SKILL.md
  agents/
    openai.yaml
  references/
    task-schema.md
    harness-protocol.md
    examples.md
  scripts/
    install-codex-skill.mjs
  package.json
```

## Publish to npm

Before publishing, update `package.json` if needed:

- Change `name` if `jdbuyskill` is already taken.
- Change `version` for each release.
- Set an appropriate license if you want others to reuse the package.

Publish:

```bash
npm login
npm whoami
npm publish --access public
```

Preview published files:

```bash
npm pack --dry-run
```

If your local npm cache has permission issues, use a temporary cache:

```bash
npm --cache /tmp/npm-cache-jdbuyskill pack --dry-run
```

## Publish to GitHub

Initialize and push:

```bash
git init
git add .
git commit -m "Add jdbuyskill"
git branch -M main
git remote add origin https://github.com/<owner>/<repo>.git
git push -u origin main
```

## License

The npm package currently uses `UNLICENSED` in `package.json`. Add a `LICENSE` file and update `package.json` before publishing if you want to distribute it under an open-source license such as MIT.
