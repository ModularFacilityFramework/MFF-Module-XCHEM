# MFF-Module-XCHEM

XCHEM module for MFF-core (module id `xchem`), for fragment-screening campaigns. Each campaign belongs to a project.

## What it does now

It lists the campaigns of the project chosen at the top of the page. Campaigns cannot yet be created, opened or changed, so the list is empty on a new install.

| Tab | What it is for | Who gets it |
|---|---|---|
| Overview | The chosen project's campaigns | Staff, and the roles ticked on Page Access |
| Page Access | Choose which roles get the Overview tab | Staff see it; only developers and administrators can save |

Staff are the roles `developer`, `administrator`, `facility_manager` and `facility_staff`.

## Access control

The server enforces both of these for the campaign list; the screen only reflects them.

- **Tab access**: `backend/services/pageAccess.js` decides who may use a tab. A route behind a tab takes `requireTab(coreApi, '<tab key>')`.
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
| `GET /campaigns?project_id=N` | Campaigns of a project | Overview access and read access to the project |
| `GET /page-access` | Tabs, roles, grants, and the caller's own tabs | Any user of the module |
| `GET /page-access/can-save` | Whether the caller may change them | Developers and administrators |
| `PUT /page-access` | Save the grants | Developers and administrators |

## Layout

```
module.manifest.json   id, label, version, table prefix, mount path
backend/
  index.js             entry point: register(coreApi)
  routes/              campaigns and page access
  services/            tab access rule; campaign items on Science projects (not used by a route yet)
  db/schema.sql        tables xchem_campaigns and xchem_page_access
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
