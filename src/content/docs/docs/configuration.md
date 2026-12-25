---
title: "Configuration reference"
---

You do not need most of Sphericon's variables: a working Instance needs only the [required ones](#required)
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

`SPHERICON_APP_URL` defaults to `http://localhost:3000`, so the start does not refuse without it, but set it
to your public `https://` origin in production. The process environment is the only source of
configuration: Sphericon reads no `.env` file.

## Sign-up and the bot check

Whether anyone can create an account is a switch in the Staff console (**Instance**, **Sign-up**), and
`SPHERICON_MODE` (`selfhosted` by default, or `saas`) sets its default: closed in `selfhosted`, open in `saas`.
While the Instance has no User, sign-up is open whatever the switch, so the first run needs no setting.
A closed sign-up still admits an invitation, and a sign-in provider that proves an address on a verified join
domain. `sphericon user create-owner` works whatever the switch.

To put a Cloudflare Turnstile check in front of sign-up, the verification resend and password recovery, set both
keys; with both empty, the check is off:

| Variable                         | What it is                                                |
| -------------------------------- | --------------------------------------------------------- |
| `SPHERICON_TURNSTILE_SITE_KEY`   | The public site key; the pages render the widget with it. |
| `SPHERICON_TURNSTILE_SECRET_KEY` | The secret key the server verifies each token with.       |

Sign-up also has a limit of its own, 5 requests an hour from one IP address. It is fixed.

## The Instance's own mail

Verification, password reset and invitations go through the Instance's own sender, set apart from the
providers a Workspace connects in the app. An SMTP server takes one variable, with the From address beside it:

```sh
SPHERICON_SYSTEM_EMAIL_URL=smtp://user:password@smtp.example.com:587
SPHERICON_SYSTEM_EMAIL_FROM=notices@example.com
```

The port is required: usually 587, or 465 for TLS from the start. Leave the user and password out for a
server that needs no login, and percent-encode a character with a meaning in a URL, such as `%2F` for `/`.
To send through a provider's API instead, leave the URL empty and set `SPHERICON_SYSTEM_EMAIL_PROVIDER` and
`SPHERICON_SYSTEM_EMAIL_CREDENTIALS`; setting both stops the start.

## A name nothing reads

A `SPHERICON_` variable that nothing reads, such as a misspelled one or one a release removed, does not stop
the start. The log names it in a warning at the start, and so does
[`sphericon doctor`](/docs/operations/doctor).

## Every variable

The full list, with each variable's default, is generated from the code: see
[docs/configuration.md](https://github.com/getsphericon/sphericon/blob/main/docs/configuration.md) in
the Sphericon repository.
