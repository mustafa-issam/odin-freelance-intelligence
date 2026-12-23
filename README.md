# ODIN — Freelance Intelligence Agent

> An n8n automation system that finds freelance jobs, scores them with AI, drafts proposals and sends a daily Arabic report to Telegram.
> Personal project built and run by **Mustafa Issam** on a zero budget.

![Live progress card on Telegram](screenshots/progress_card.png)

---

## The problem

Finding good freelance work takes hours every day: opening many platforms, reading hundreds of posts, separating real freelance projects from full-time jobs, spotting scams, and then writing a proposal for each one.

## The solution

ODIN does the searching and filtering automatically, every morning at 08:00 (Cairo time):

1. **Collects** jobs only from official RSS feeds and public APIs (for example Mostaql RSS and the Freelancer.com API). Platforms without an official feed are marked as manual or email import, never scraped against their rules.
2. **Normalizes and classifies** every post (freelance project, microtask, contest, contract, part-time or full-time job) and removes duplicates.
3. **Scores** each freelance job out of 100 with **Google Gemini** (free tier): AI feasibility, profit, skills match, time, clarity, client quality and delivery risk, plus a separate confidence score.
4. **Drafts a proposal and an execution plan** in the client's language, only for strong and safe jobs. A claim validator blocks any proposal that mentions experience that is not in my confirmed profile.
5. **Sends an Arabic report to Telegram** with a live, animated progress card while the run is working.

ODIN never applies to jobs or messages clients on its own. Every proposal is a draft that I review and send myself.

## Architecture

```mermaid
flowchart TD
    A[Daily schedule 08:00] --> M[MASTER CONTROLLER]
    B[Run now / Control panel] --> M
    T[Telegram bot commands] --> M
    M -->|lock check + run id| S[SOURCE SCANNER<br/>fetch, normalize, classify, dedupe]
    S --> J[JOB ANALYZER<br/>Gemini scoring, proposal gate,<br/>claim validator]
    J --> R[TELEGRAM REPORTER<br/>Arabic report in parts]
    M -.-> P[PROGRESS<br/>live progress card]
    R --> TG[(Telegram)]
    P --> TG
    S & J & R --> DB[(n8n Data Tables<br/>jobs, analysis, runs, reports)]
    X[Any failure] --> E[ERROR HANDLER<br/>log + alert, secrets masked]
    E --> TG
```

## Workflows

| Workflow | What it does |
|---|---|
| MASTER CONTROLLER | Schedule, manual run and control panel; run lock and stale-run recovery; picks the mode (full scan, retry failed sources, analyze queue, rebuild report, manual intake, test source) |
| SOURCE SCANNER | Fetches enabled official sources, normalizes fields, classifies job type, removes duplicates |
| JOB ANALYZER | Gemini scoring with model fallback on quota errors, proposal gate, proposal and plan drafting, claim validation |
| TELEGRAM REPORTER | Builds the Arabic report, splits it into Telegram-safe parts, saves and sends them |
| PROGRESS | Updates an animated progress card in Telegram during each run |
| TELEGRAM BOT | Reads my commands from the bot: /scan, /analyze, /queue, /retry, /report, /status |
| ERROR HANDLER | Logs every unexpected error and alerts me, hiding any key before saving or sending |
| FEEDBACK / FOLLOW-UP / WEEKLY / EMAIL / MAINTENANCE | My feedback on each job, follow-up reminders, weekly summary, weekly backup and health checks |

The full source of every workflow and Code node is in [`workflows/`](workflows/).

## Reliability and safety

- **Run locking:** a second run cannot start while one is running; stale runs are closed automatically.
- **Resumable:** jobs that were not analyzed stay queued and the next run continues from them.
- **Free-tier aware:** discovers available Gemini models at run time and switches model on quota errors (429/404/503) instead of failing.
- **Prompt-injection guard:** job text is treated as untrusted data and checked for injection attempts.
- **No secrets in code:** API keys and tokens live only in n8n Credentials. Credential IDs in this repo are replaced with `YOUR_CREDENTIAL_ID`.
- **Hard red flags** (payment outside the platform, upfront fees, academic cheating, illegal work) cap the score and block any proposal.

## Tech stack

n8n (self-hosted) · n8n Data Tables · Google Gemini API (free tier) · Telegram Bot API · JavaScript (Code nodes) · official RSS feeds and public APIs

## What I learned

- Designing a multi-workflow system with a controller, sub-workflows and a shared run state.
- Working within free-tier limits: quotas, rate limits and graceful fallback.
- Treating external text as untrusted input when sending it to an LLM.
- Building user-facing output in Arabic (RTL) for Telegram, including live progress updates.

## How I can build something similar for your business

The same pattern works for many business problems:

- **Collect** data from your website, forms, emails, Google Sheets or any API
- **Analyze or classify** it with AI (leads, support tickets, orders, reviews)
- **Act**: send alerts, reports or drafted replies to Telegram, WhatsApp, email or Slack
- **Store** everything in a sheet or database you can review

If you need a workflow like this, contact me through my freelance profiles or LinkedIn: [linkedin.com/in/mustafa-issam](https://www.linkedin.com/in/mustafa-issam).

---
*Personal project, not client work. Built with n8n on a zero budget.*
