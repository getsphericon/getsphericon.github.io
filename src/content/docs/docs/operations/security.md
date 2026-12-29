---
title: "Security hardening"
---

A checklist for running Sphericon in production. These are the settings that are yours to get
right; the application enforces the rest.

## Keep metrics on the internal listener

`/metrics` is never served on the public port. It is off until you set `SPHERICON_METRICS_ADDR`, which
starts a separate listener that serves metrics and nothing else (ADR 0018). There is no token
and no allowlist, so the network boundary is the only control:

- Bind to loopback on a single host (`127.0.0.1:9090`), or publish the port only to your
  Prometheus through an internal network or a network policy.
- Never route the metrics port through the public ingress or load balancer.
- Metrics carry only bounded technical labels (handler, status class, outcome), never tenant or
  personal identifiers.

`/healthz` and `/readyz` stay on the public port because orchestrator probes cannot send
credentials; they reveal only liveness and database reachability. See
[Self-hosting](/docs/self-hosting#prometheus-metrics) for the listener setup.

## Sign-up and the bot check

On a self-hosted Instance (`SPHERICON_MODE=selfhosted`, the default) sign-up is closed once the
Instance has a User: the Instance faces the internet through the Tracking domain and the form host,
and an open sign-up would let anyone create an account and a Workspace. While there is no User,
sign-up is open, so the first run is unchanged. A Staff member opens or closes it in the Staff
console under Instance, Sign-up (the switch "Anyone can sign up"); in `saas` mode it starts open.
A closed sign-up still admits an Invitation, a Sign-in provider that proves an address on a verified
Join domain whose Workspace has Domain join on, and `sphericon user create-owner`. Any other new
address is refused with `signup_closed`. If you open sign-up on a self-hosted Instance, accounts are
verified at once and no email is sent, so anyone who can reach the Instance can register with any
address.

Whether sign-up is open or closed, you can guard the three public requests that create a User or
make the Instance mail an address the caller may not own (sign-up, the verification resend and the
password recovery request) with [Cloudflare Turnstile](https://developers.cloudflare.com/turnstile/).
Set `SPHERICON_TURNSTILE_SITE_KEY` and `SPHERICON_TURNSTILE_SECRET_KEY` together (one without the
other stops the start); with both empty the check is off and nothing leaves the Instance. The server
verifies every token with Cloudflare before the request does anything, and it fails closed: when
Cloudflare does not answer, the request is refused with a retryable error. Login, the Second factor
and Passkeys take no bot check. Turnstile receives the visitor's IP address and browser signals, so
name Cloudflare in your privacy notice if you turn it on. Outcomes are counted in
`bot_check_total` ([Monitoring](/docs/operations/monitoring#sign-up-and-verification-mail)).

Sign-up also has a limit of its own, 5 requests an hour from one IP address; over
it the answer is `429` with `Retry-After`. See the [configuration reference](/docs/configuration).

## The external API

- **Idempotency.** A `POST` to the external API may carry an `Idempotency-Key`. The answer is stored
  for 24 hours, scoped to the API token: a retry with the same key and body gets the stored answer
  (with `Idempotent-Replayed: true`), the same key with another body gets `422`, and a retry while the
  first request still runs gets `409`. A `5xx` or `429` answer is not kept, so a retry runs again, and
  neither is a batch's answer in which an item failed with a `5xx` status.
- **Ids are validated.** Every id in a path, query or body must be a decimal string of 1 to 18 digits
  without a leading zero (`^[1-9][0-9]{0,17}$`); anything else is refused with `400` before a
  handler runs.

## Secrets

| Secret                     | Requirement                                                                                                                                                        |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `SPHERICON_JWT_SECRET`     | Outside development the server refuses to start if it is empty, shorter than 32 characters, or a known placeholder. Use `openssl rand -hex 32`.                    |
| `SPHERICON_ENCRYPTION_KEY` | A base64 Tink keyset (`sphericon genkey`). Boot fails without it, and with another key than the database's. Back it up separately from the database ([Backup and restore](/docs/operations/backup#secrets)). |
| `SPHERICON_DATABASE_URL`   | Contains the database password. Keep it in a secret store, not in an image or a committed file.                                                                    |

Supply secrets through your orchestrator's secret mechanism (a Kubernetes `Secret` referenced by
the chart's `existingSecret`, a Docker secret, or your platform's equivalent). Do not copy
example values; the examples contain none on purpose.

## Rotating secrets

Rotate on a schedule and whenever someone with access leaves or a secret may have leaked. For a person's
account, an Organization Owner uses [Deactivate everywhere](/docs/guide/app#organizations). It does not revoke
API tokens or Organization tokens, which outlive whoever made them: revoke those they could read.

- **`SPHERICON_JWT_SECRET`.** Rotate it without signing anyone out; see
  [Rotating the JWT secret](#rotating-the-jwt-secret).
- **`SPHERICON_ENCRYPTION_KEY`.** Rotate it with the `sphericon encryption-key` commands; see
  [Rotating the encryption key](#rotating-the-encryption-key). Do not replace the keyset with a
  freshly generated one: the server [refuses to start](#wrong-encryption-key) with it.
- **Database password.** Change it on the server, update `SPHERICON_DATABASE_URL`, and restart the
  replicas.
- **API tokens and the collect key.** Create a new one, switch your callers, then revoke the old
  one.
- **`SPHERICON_BOOTSTRAP_TOKEN`.** Treat it as a credential: unset it once you no longer need bootstrap
  access, and change it if it leaked.
- **Provider credentials** (SMTP password, SES keys). Update them in the integration settings;
  they are stored encrypted with `SPHERICON_ENCRYPTION_KEY`.

After any rotation, record the new value in your secret store before you discard the old one.

<a id="rotating-the-encryption-key"></a>

### Rotating the encryption key
`SPHERICON_ENCRYPTION_KEY` is a Tink keyset: it holds several keys, one of them primary. New
stored secrets and unsubscribe and confirmation links are sealed under the primary key. A
replica can still open values and links sealed with any enabled key it retains. The commands read
the keyset from `SPHERICON_ENCRYPTION_KEY`. The `rotate` and `retire` commands print the new keyset
to standard output and run without a database. Capture their output.

1. **Rotate.** `sphericon encryption-key rotate` adds a new primary key and prints the new keyset.
   The old keys stay in it.
2. **Deploy the new keyset to every replica** (set `SPHERICON_ENCRYPTION_KEY` and restart). Do not
   go on while a replica still runs the old keyset. It cannot open links or stored secrets sealed
   with the new primary key.
3. **Re-encrypt.** `sphericon encryption-key reencrypt` seals every stored secret under the primary
   key: provider credentials and their parameters, webhook signing secrets, DKIM private keys, the
   secrets of HTTP automation steps and the TOTP secrets of Second factors. It prints, per column,
   how many values it rewrote, how many were already current and how many changed while it ran
   (raced). It is idempotent, and safe to run while the instance serves traffic. It stops with an
   error naming the row when a value cannot be decrypted, which means a key is missing from the
   keyset.
4. **Confirm.** Run `reencrypt` again until it reports no rewritten and no raced values.
5. **Retire the old keys.** `sphericon encryption-key retire` prints the keyset with only the
   primary key. Deploy it to every replica when you are ready for links sealed with the old keys
   to stop working. Re-encryption updates stored secrets only. Confirmation links normally expire
   after seven days. Unsubscribe links have no time limit, so keep their keys in the deployed
   keyset for as long as you want recipients to be able to follow them.

Keep the keyset from before step 5 for as long as you keep a database backup taken before step 3:
that backup holds ciphertext under the old key and needs it to be restored
([Backup and restore](/docs/operations/backup#rotating-the-encryption-key)).

<a id="wrong-encryption-key"></a>

### When the encryption key does not fit the database
The first start ties the database to its key. A server with a keyset that does not hold that key stops with
`SPHERICON_ENCRYPTION_KEY is not the key of this database`, before it serves anything.

- **You have the right key.** Set it and start again. After a restore, that is the keyset backed up with the
  dump.
- **The key is lost.** Set a new one (`sphericon genkey`) and run `sphericon encryption-key adopt`. The server
  starts, but every secret stored under the lost key stays unreadable: enter the provider credentials again, set
  up the Sending domains and the webhook secrets again, and reset the second factor of each user who has one
  (`sphericon user reset-second-factor`). Unsubscribe and confirmation links already sent stop working.

<a id="rotating-the-jwt-secret"></a>

### Rotating the JWT secret
`SPHERICON_JWT_SECRET` signs session cookies and open and click tracking links in sent mail.
`SPHERICON_JWT_SECRET_SECONDARY` verifies tokens that fail verification with the primary secret.
A rotation takes two deploys so sessions and links signed with the old secret keep working while
replicas disagree about which secret is primary.

1. Generate the new secret (`openssl rand -hex 32`). Set `SPHERICON_JWT_SECRET_SECONDARY` to it on
   every replica, keep `SPHERICON_JWT_SECRET` as it is, and restart. Every replica now accepts both.
2. Swap them: `SPHERICON_JWT_SECRET` is the new secret and `SPHERICON_JWT_SECRET_SECONDARY` the old
   one. Restart every replica. New sessions are signed with the new secret and the old sessions
   still verify.
3. Wait out the transition window, then unset `SPHERICON_JWT_SECRET_SECONDARY` and restart.
   Sessions signed with the old secret stop working and their users sign in again. Wait at least
   `SPHERICON_SESSION_TTL` (24 hours by default) so no one is signed out early. Open and click
   tracking links signed with the old secret stop working when you remove it. Password reset
   and email verification links live for hours. A user can ask for a new one.

If the secret leaked, skip the window: set a new `SPHERICON_JWT_SECRET` and leave the secondary
unset. Everyone signs in again, and open and click tracking links signed with the leaked secret
stop working.

`SPHERICON_STAFF_JWT_SECRET` must differ from both secrets.

## TLS to PostgreSQL

Production database connections should be encrypted. Use `sslmode=require` at a minimum:

```
postgres://user:pass@db.example.com:5432/sphericon?sslmode=require
```

`require` encrypts the connection but does not check who answered. To also verify the server
certificate and host name, use `verify-full` with the CA that signed it:

```
postgres://user:pass@db.example.com:5432/sphericon?sslmode=verify-full&sslrootcert=/etc/ssl/db-ca.pem
```

Use `verify-full` whenever the database is reachable over a network you do not fully control.
Never use `sslmode=disable` outside local development. Apply the same to the backup and
migration tooling that connects to the database ([Backup and restore](/docs/operations/backup),
[Upgrading](/docs/operations/upgrading)).

## Public edge

Terminate HTTPS in front of the app (Caddy, a Kubernetes Ingress, a load balancer) and serve the
site, API and tracker over TLS only. Set `SPHERICON_APP_URL` to your real origin.
Behind a proxy on the same host, set `SPHERICON_BIND_ADDRESS=127.0.0.1` so that nothing reaches the app past it.
Report vulnerabilities through the repository's `SECURITY.md`.
