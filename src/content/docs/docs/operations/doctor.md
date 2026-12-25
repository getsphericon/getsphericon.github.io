---
title: "Diagnosing an Instance with `sphericon doctor`"
---

`sphericon doctor` reads the same configuration as the server (the process environment)
and checks an Instance from the outside, so you can find what is wrong without asking for help.
Each failed check prints the fix under it. It changes nothing and sends no mail.

```sh
./sphericon doctor            # a binary
docker run --rm --env-file .env ghcr.io/getsphericon/sphericon doctor
```

```text
[ ok ] configuration: the configuration loads
[ ok ] database: schema Major 2, this binary Major 2
[ ok ] postgres version: PostgreSQL 17 (supported: 16 to 18)
[FAIL] system mail: the Provider rejected the System sender credentials
       fix: Check SPHERICON_SYSTEM_EMAIL_URL, or SPHERICON_SYSTEM_EMAIL_PROVIDER, SPHERICON_SYSTEM_EMAIL_CREDENTIALS, ...
[warn] app url in sent mail: 12 of the last 200 sent messages carry links on https://old.example.com, ...
       fix: Unsubscribe, confirm and tracking links in mail already delivered still point at the old origin: ...

20 checks, 1 failed, 1 warnings
```

## Exit code and `--json`

The exit code is `0` when no check failed and `1` when any did; a warning does not fail the run.
`--json` prints `{"ok": true|false, "checks": [{"name", "status", "detail", "fix"}]}` on stdout
and nothing else, for a monitor or a deploy pipeline. `status` is `pass`, `warn`, `fail` or `skip`
(the check does not apply, for example no Sending domains yet).

## Secrets are never printed

Every byte of output, text or JSON, passes through a filter that replaces the value of every
secret with `[redacted]`: `SPHERICON_DATABASE_URL` (and the password inside it), `SPHERICON_JWT_SECRET`,
`SPHERICON_STAFF_JWT_SECRET`, `SPHERICON_ENCRYPTION_KEY`, `SPHERICON_SYSTEM_EMAIL_URL` (and the password
inside it), `SPHERICON_SYSTEM_EMAIL_CREDENTIALS`, `SPHERICON_SYSTEM_EMAIL_SETTINGS`,
`SPHERICON_PROVIDER_OAUTH_APPS`, `SPHERICON_LICENSE_KEY`, `SPHERICON_ACCOUNT_LINK_SIGNING_KEY`,
`SPHERICON_BOOTSTRAP_TOKEN`, the Turnstile keys and the Sign-in providers' client secrets, and any other
variable whose name contains `SECRET` or `TOKEN` or ends in `_PASS` or `_KEY`. An error from the database or the mail relay that echoes one is
filtered too. A value shorter than four characters is left alone.

## The checks

| Check                  | Passes when                                                                                            | Fails or warns when                                                                                                                                    |
| ---------------------- | ------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `configuration`        | The configuration loads like the server's.                                                             | Fails, naming the variable, when it does not; the other checks are not run.                                                                            |
| `unknown variables`    | Every `SPHERICON_` variable set is one something reads; the check is then not listed.                  | Warns, naming the variables: a misspelled name, or a setting a release removed or renamed.                                                             |
| `database`             | The database answers and this binary can run on its schema Major (what `migrate --status` reads).      | Fails when unreachable or when the start would be refused; warns with migrations pending.                                                              |
| `postgres version`     | The server's major is between 16 and 18 (the newest the test suite runs).                              | Fails below 16; warns above 18.                                                                                                                        |
| `system mail`          | The provider confirms access to the account; an SMTP relay accepts a connection (TLS: see below) and the login. | Fails when the relay is unreachable, offers no TLS on a public address or refuses the login, or when no mail is set up while email verification is on; warns when the provider has no such check. |
| `app url`              | `SPHERICON_APP_URL` is an origin: `http(s)://host[:port]`, no path, query or credentials.              | Fails otherwise.                                                                                                                                       |
| `app url https`        | The origin is `https`.                                                                                 | Fails on `http` for a public host; warns for `localhost` and development.                                                                              |
| `app url reachable`    | `GET /healthz` on the origin answers `200`.                                                            | Fails on DNS, TLS, proxy or status errors.                                                                                                             |
| `encryption key`       | `SPHERICON_ENCRYPTION_KEY` is a valid keyset and the one this database is tied to.                     | Fails when missing, malformed or [another key than the database's](/docs/operations/security#wrong-encryption-key).                                    |
| `jwt secret`           | `SPHERICON_JWT_SECRET` is 32+ characters and not a documented placeholder.                             | Fails otherwise, in every environment, development too.                                                                                                |
| `license key`          | None (the core), or valid.                                                                             | Warns when expired (the Instance runs the core); fails when invalid (the server refuses to start).                                                     |
| `dkim <domain>`        | The DKIM TXT record of the Sending domain resolves and carries its key, through the real DNS resolver. | Fails when the record is missing, wrong or cannot be resolved.                                                                                         |
| `link url`, `ingest url` | Checked like `app url`, each with its `https` and `reachable`, when `SPHERICON_LINK_URL` or `SPHERICON_INGEST_URL` is set apart from it. | As for `app url`. |
| `link url abuse contact` | `SPHERICON_SUPPORT_EMAIL` is set, so the root page of the link host names it. | Warns when it is not. |
| `link url in sent mail` | The links of the newest 200 sent messages are on an origin the Instance still has.                     | Warns when some are on another origin (below).                                                                                                  |

### TLS to the mail relay

Mail to a relay on a public address is always sent over TLS, and `system mail` fails when the
relay does not offer it: STARTTLS, or on port 465 TLS from the first byte. A relay on a loopback or
private address may go without.

### A changed address

Every unsubscribe, confirm and tracking link already delivered points at the origin that was
configured when the mail was sent, `SPHERICON_LINK_URL` or else `SPHERICON_APP_URL` ([ADR 0036](https://github.com/getsphericon/sphericon/blob/main/docs/adr/0036-paths-embedded-in-sent-mail-and-customer-sites-outlive-a-major.md)).
Each sent message records that origin; when recent mail carries one the Instance no longer has, `doctor`
warns. Setting `SPHERICON_LINK_URL` for the first time is no such case: the app's origin goes on serving.
If you moved the Instance on purpose, have the reverse proxy go on passing the old origin's requests to
the Instance, with the path unchanged. Do not redirect them: a redirect is enough for a link a person
opens, but it loses the `POST` of a one-click unsubscribe and of the callbacks your providers send to
the old address. A provider that signs the whole address, such as Twilio, needs the new one entered in
its settings all the same. The warning goes away as newer mail replaces the old in the last 200. Mail sent
before this check existed records no origin and is not compared.

Two Workspaces may add the same Sending domain; only one DKIM key can be published at a name, so
`doctor` fails the other. DKIM is always looked up through the real resolver, never the
development stub, so run `doctor` from a machine that resolves your public DNS.
