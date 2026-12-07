---
title: "Configuration reference"
---

You do not need most of Sphericon's variables: a working Instance needs only the four [required ones](#required)
and a mail provider (set up in the app, see the [Quickstart](/docs/guide/quickstart)). The rest switch on
specific features.

Not installed yet? Start with [Self-hosting](/docs/self-hosting).

## Required

| Variable                   | What it is                                                                                      |
| -------------------------- | ----------------------------------------------------------------------------------------------- |
| `SPHERICON_DATABASE_URL`   | The PostgreSQL connection string.                                                               |
| `SPHERICON_JWT_SECRET`     | Signs session cookies. Generate it with `openssl rand -hex 32`.                                 |
| `SPHERICON_ENCRYPTION_KEY` | Encrypts stored provider credentials. Generate it with `sphericon genkey`.                      |
| `SPHERICON_APP_URL`        | The public `https://` origin of the Instance. Tracking and unsubscribe links are built from it. |

## Every variable

The full list, with each variable's default, is generated from the code: see
[docs/configuration.md](https://github.com/getsphericon/sphericon/blob/main/docs/configuration.md) in
the Sphericon repository.
