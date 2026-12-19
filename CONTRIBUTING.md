# Contributing to Vadi

Thank you for helping. This guide gets you from zero to a merged change.

## Ways to help

| If you... | You could... |
| --- | --- |
| read Urdu or Kashmiri | review `src/i18n/messages/ur.ts`, or add a language ([guide](docs/adding-a-language.md)) |
| know the place | tell us where the map or wording is wrong (open a Data correction issue) |
| know GIS or remote sensing | add an indicator or region ([guide](docs/adding-an-indicator.md)), review methods |
| write code | pick a `good first issue` |
| design or write | improve clarity, accessibility and plain-language summaries |

## Set up

```bash
git clone https://github.com/ArslanYM/Vadi.git && cd Vadi && npm install && npm run dev
```

Only if you will change the data pipelines (Python 3.11+):

```bash
python3 -m venv .venv && source .venv/bin/activate && pip install -r data/requirements.txt
```

## Make a change

1. Comment on the issue you are taking, so two people do not do the same work.
2. Create a branch: `git checkout -b short-description`.
3. Make the change. Keep it small: one idea per pull request.
4. Run the checks: `npm run check` (and `ruff check data && pytest` if you touched Python).
5. Open a pull request and fill in the template. A maintainer will review it.

## Rules that keep the project trustworthy

- **Every number has a source.** Numbers shown on the site come from `public/data/`, never typed
  into text. New data needs a pipeline script, a `meta.json`, a licence we may use, and a citation
  in `docs/data-sources.md`.
- **Reproducible.** Pipelines must run from a clean checkout with no accounts or keys, and give
  the same output each time. Pin dataset versions.
- **Careful words.** Describe what was measured. Do not use alarmist language. Label causes as
  *not determined*, *likely* or *confirmed*, and cite evidence for the last two.
  See [docs/writing-guide.md](docs/writing-guide.md).
- **Both languages.** A text change in `en.ts` needs the same key in `ur.ts`. If you cannot write
  Urdu, say so in the pull request and someone will help.
- **No secrets.** Never commit keys or passwords. Use `.env.local` (see `.env.example`).
- **Privacy.** No trackers, no third-party scripts, nothing that identifies a person or a home.
- **No borders.** The map shows no national or state boundaries. Do not add any.

## Code style

TypeScript is checked by ESLint and the compiler; Python by Ruff. Prefer clear names and short
comments that explain *why*. New contributors read this code to learn, so plain beats clever.

## Questions

Open a **Question** issue. There are no silly ones.
