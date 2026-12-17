# MFF-Module-XCHEM

XCHEM module for MFF-core (module id `xchem`), for fragment-screening campaigns. Each campaign belongs to a project.

## What it does now

It lists the campaigns of the project chosen at the top of the page. Campaigns cannot yet be created, opened or changed, so the list is empty on a new install.

| Page | What it is for |
|---|---|
| `overview` (Overview) | The chosen project's campaigns |

## Where it is in the menu

XCHEM is listed under MX in the left menu (`underModule: 'mx'`, core 0.1.240 or later), and then has no permanent Dashboard tab; its address is `/xchem`, and a `/dashboard?tab=xchem` link opens it. If MX is not installed, or the user cannot use it, XCHEM has an ordinary menu entry and Dashboard tab. XCHEM does not require MX.

## Access control

The campaign list needs both of these. The server enforces them; the screen only reflects them.

- **Page access**: the pages are declared in `module.manifest.json` (`"pages"`) and granted in MFF-core under Setup, Preferences, Access. A page with no grant is closed: only developers and administrators (and core's superuser role, if one is set) have it. Routes take `coreApi.requirePage('<page key>')`, and the tab and menu entry carry the same `pageKey`, so core hides them from everyone else. From core 0.1.328 a grant is read or write (`"accessLevels": true`): a `GET` needs read and any other method needs write. XCHEM only shows data so far, so read is enough for all of it. A button that changes data is shown only when `coreApi.useModuleAccess('xchem').canWrite('<page key>')` allows it.
- **Project access**: core decides who can read a project (`coreApi.projects.access`). A project the user cannot read answers "not found".

## Requirements

- MFF-core 0.1.227 or later; 0.1.303 or later for the theme, the help tab and the help icons.
- The Science module (`requires` in `module.manifest.json`), which owns projects.
- Node 20 or later, and the MariaDB database that core creates for the module.

## Install

Install it from MFF-core's modules page. It lives at `App_frontend/src/core/xchem/` inside an MFF-core checkout. Database credentials come from core (`coreApi.getModuleConfig()`); the module has no `.env` file of its own.

## Server routes

All are under the module's mount path and need a signed-in user.

| Route | Purpose | Who |
|---|---|---|
| `GET /campaigns?project_id=N` | Campaigns of a project | The `overview` page and read access to the project |

## Daily report

From core 0.1.379 XCHEM gives core's daily report one sentence: how many campaigns were started that day. When none were, it answers nothing and core lists XCHEM under "Nothing to report".

## Layout

```
module.manifest.json   id, label, version, table prefix, mount path
backend/
  index.js             entry point: register(coreApi)
  routes/              campaigns
  dailyReport.js       XCHEM's part of core's daily report
  db/schema.sql        table xchem_campaigns
frontend/
  index.js             entry point: dashboard tab and menu page
  components/          the module's tabs
```

## Development

- Everything the module needs from core goes through `coreApi`; it never imports core's code or another module's.
- There is no local test harness: try changes in a real MFF-core checkout.
- `npm run lint` checks the code.
- The version in `module.manifest.json` is set by a pre-commit hook. Enable it once per clone: `git config core.hooksPath .githooks`.
- No migrations: edit `backend/db/schema.sql` directly. Table names start with `xchem_`.
- `docs` is a link to the shared MFF documentation. This module's user help is in `docs/help/xchem/`.
