# AGENTS.md — teachers.geolab.edu.ge

Project context for coding agents (Antigravity, Claude Code, Cursor and others). Read it before any task in this repo. If something here conflicts with a direct instruction from the user in chat, follow the user and point out the conflict.

## What this project is

**მასწავლებლების ციფრული რესურსები / Teachers' Digital Resources** (https://teachers.geolab.edu.ge) is a public showcase of 37 AI-based learning resources: assistants, quizzes, virtual labs and learning resources. 29 school teachers in Georgia built them during GeoLab's workshop „ხელოვნური ინტელექტის გამოყენების ხელოვნება“ ("The Art of Using Artificial Intelligence"), 2026.

**Pages**
- `/` — home: hero, facts, project grid/list with type filter, about, footer.
- `/project-details?id=N` (N = 0–36) — one template filled from project data. Fields:
  - cover;
  - author;
  - title;
  - region;
  - school;
  - audience;
  - subjects;
  - description;
  - an "Open project" button.
- The teachers' apps themselves are **external** (mostly `*.github.io`). They are not in this repo. Never edit them, and never change their URLs.

**Audience:** teachers, students and parents in Georgia, plus English-speaking partners and funders.

## Repo map

> On your first task in this repo, fill this in from what you find (stack, build/dev commands, where project data lives, where i18n strings live). Keep it short and keep it current.

- Stack: Static HTML/CSS/JS hosted on Vercel (`vercel.json` with `cleanUrls: true` and CSP headers); zero npm dependencies.
- Dev server: `python3 -m http.server 8000` (always use a local server; never open pages via `file://`, because `/en/` and query-string routes break)
- Build: `node build.mjs` (validates `i18n/ka.json` vs `i18n/en.json` keys and `projects-data.js` bilingual fields, and generates `index.html`, `project-details.html`, `en/index.html`, `en/project-details.html` from `template.html` and `details-template.html`)
- Project data: `projects-data.js` (`const projectsData = [...]`, 37 entries with `id: 0..36`, `type`, Georgian fields, and `*_en` fields)
- i18n strings: `i18n/ka.json` and `i18n/en.json`
- Design handoff materials: `geolab-teachers-redesign/`, `geolab-teachers-motion/`, `geolab-teachers-og/`, `design/i18n-inner/REVIEW.md`

## Status (Dec 2026)

- Redesign ("Multispecies" style), home motion, OG images (`og-image.png` / `og-image-en.png`), and bilingual support (`/` + `/en/`, including `/project-details` and `/en/project-details`) are complete on `feature/i18n-details` and **not merged to `main` / deployed yet**.
- Cumulative branches pushed to GitHub:
  - `redesign/multispecies-style`;
  - `feature/home-motion`;
  - `feature/og-image`;
  - `feature/i18n-en`;
  - `feature/i18n-details` (contains all commits above).

## Design system

The style is calm and editorial, adapted from GeoLab's "Multispecies Buildings" project:
- paper background;
- 1px hairlines;
- serif headings;
- generous whitespace;
- **no** rounded corners, shadows, gradients, emoji, or glass/blur.

Tokens live in `design/geolab-teachers-redesign/assets/tokens.css`. Reuse them and never hard-code new colours.

| token | value | use |
|---|---|---|
| `--paper` | `#FAF9F6` | page background |
| `--paper-2` | `#F2F0EA` | card covers, about band |
| `--ink` | `#1A1A17` | text, strong section rule |
| `--ink-soft` | `#4A4740` | secondary text; use it for meta on `--paper-2` |
| `--muted` | `#767065` | meta text **on `--paper` only** (fails contrast on `--paper-2`) |
| `--line` | `#E6E3DB` | hairlines, borders |
| `--accent` | `#6A48DF` | purple for text, links, active states, glyphs |
| `--accent-site` | `#7757E9` | original brand purple — logo and large shapes only |
| `--accent-tint` | `#F3F0FE` | hover and selected background |

**Type**
- Noto Serif Georgian: headings, titles, prose.
- Noto Sans Georgian: nav, labels, meta, buttons.
- Weights 400/500 only; no bold.
- Both fonts include Latin, so make sure the Latin subset is loaded.

**Layout:** max width 1200px, 32px side padding, radius 0. Cards use a typographic cover: number plus a line glyph by type (`assistant`, `lab`, `quiz`, `resource`). **No screenshots.**

**Motion** (`motion.css`):
- subtle only, `transform`/`opacity` only;
- everything inside `prefers-reduced-motion: no-preference`;
- nothing may stay hidden if JS fails;
- glyphs must be inline SVG with `pathLength="1"`.

**Accessibility**
- Real `<button>`/`<a>` elements; `aria-pressed` on toggles.
- 44px minimum tap targets.
- Visible `:focus-visible` (2px `--accent` outline).
- Text contrast ≥ 4.5:1.
- Decorative SVG gets `aria-hidden`.

## Content rules

- **Never rename** project titles or authors in the Georgian data. They are the teachers' own words, and data is matched by `title_ka` + `author_ka`.
- Project types (assistant, lab, quiz, resource) are proposals and still need GeoLab's confirmation. Keep them in data, not hard-coded in markup.
- Counts (36 projects, 29 teachers, per-type counts, "Showing N of 36") are always computed from data.

## Languages

- Georgian is the default at `/`; English lives under `/en/` (e.g. `/en/project-details?id=N`).
- The language switch shows the *other* language (`EN` / `ქარ`), links to the same page and keeps `id`. **No automatic redirect** by browser language.
- All strings come from `ka.json` / `en.json` with identical keys. Never hard-code UI text.
- `lang`, `title`, meta, `hreflang` (ka, en, x-default) and canonical must be in the served HTML, not injected by JS.
- English style:
  - British English (`Organiser`, `Maths`);
  - plain and faithful: don't add, cut or "improve" the teachers' text;
  - author names follow the Georgian national transliteration system, as in `projects.json`.
- Glossary:
  - `სსსმ` = special educational needs (SEN);
  - `დამრიგებელი` = homeroom teacher;
  - `ვირტუალური ლაბორატორია` = virtual lab;
  - `მოსწავლე` = student;
  - "Grade 5", not "Class 5";
  - schools follow the pattern "Tbilisi Public School No. 221".
- If you're unsure about a translation, log it in `design/i18n-inner/REVIEW.md`. Don't guess silently.
- The teachers' apps stay Georgian. English pages say "The project itself is in Georgian".

## Sharing / SEO

- OG images, 1200×630, in the site root:
  - `og-image.png` (ka);
  - `og-image-en.png` (en).
- Their sources are in `design/…/source/`; keep those out of the build.
- Use absolute `https://teachers.geolab.edu.ge/...` URLs for `og:image`, `og:url` and canonical.

## How to work here

- **One task, one branch.** Commit with clear messages. **Never push or deploy** unless the user explicitly says so.
- Ask before:
  - changing architecture (routing, rendering mode, build tool);
  - adding a dependency;
  - deleting files (old screenshots are kept even when unused).
- Don't touch what the task didn't ask for, such as visuals, copy, links or deploy config.
- Before you finish, check:
  - through a local server;
  - at 1440, 768 and 390px;
  - with a clean console;
  - with keyboard navigation working;
  - with reduced motion on;
  - in both languages.
- Report back with:
  - the files changed;
  - decisions you made yourself;
  - anything unmatched or uncertain;
  - the command to run it locally.
- The user writes in Georgian. Reply in Georgian unless asked otherwise. Code, comments and commit messages are in English.
- Update the **Repo map** and **Status** sections above when they change.
