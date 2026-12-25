---
title: "Backup and restore"
---

Everything Sphericon knows lives in PostgreSQL, so backing up the database backs up the instance.
Two secrets live **outside** the database and need their own backup, and so do the pictures Members
upload, if you turned upload on. This page covers what to
back up, how, how to rehearse a restore, and what the instance does once it is restored.

## What to back up

| Item                       | Where it lives                  | Why it matters                                                                                        |
| -------------------------- | ------------------------------- | ----------------------------------------------------------------------------------------------------- |
| The PostgreSQL database    | Your database server            | Contacts, events, Outbound messages, automations and the job queue, domain-event jobs included.       |
| `SPHERICON_ENCRYPTION_KEY` | Your secret store / environment | Decrypts stored credentials and opens unsubscribe and confirmation links already sent. |
| `SPHERICON_JWT_SECRET`     | Your secret store / environment | Signs session tokens and open and click tracking links. Losing it signs every user out.         |
| Uploaded pictures          | `SPHERICON_BLOB_URL` (a directory or an object store) | Only if upload is on. The database holds each picture's key, not the file; a restored database without its files shows broken images. |

<a id="secrets"></a>

### Secrets
Back up `SPHERICON_ENCRYPTION_KEY` and `SPHERICON_JWT_SECRET` **separately from the database dump**, in your secret
manager or password vault, with its own access control. Do not store them next to the dump: a
dump that travels with its key defeats the encryption of the stored provider credentials.

- Restore a Tink keyset that contains the keys used to seal the stored credentials and mailed
  links you still need. The server refuses to start on a database whose key is missing
  ([When the encryption key does not fit](/docs/operations/security#wrong-encryption-key)).
- A **different** `SPHERICON_JWT_SECRET` invalidates existing sessions and signed tracking links.
  To keep them working during rotation, use `SPHERICON_JWT_SECRET_SECONDARY`
  ([Security hardening](/docs/operations/security#rotating-the-jwt-secret)).

<a id="rotating-the-encryption-key"></a>

### Rotating the encryption key
A dump holds ciphertext under whichever keys were primary when the rows were last written. After
`sphericon encryption-key reencrypt` the live database is under the primary key, but **a dump taken
before it is still under the old key**, and restoring it needs that key.

- Before you retire an old key (`sphericon encryption-key retire`), keep the keyset that still has
  it in your secret store, next to the backups it can read, for as long as you keep those backups.
- Take a fresh database backup after `reencrypt` reports nothing left to rewrite, and back up the
  new keyset with it. Keep a backup of every key you still deploy so you can restore access to
  links sealed with it. Once a key is retired and any database backups that need it have expired,
  you can discard the old keyset.
- Never delete the previous keyset before the new one is backed up and a restore of a recent dump
  has been rehearsed with it.

The procedure itself is in [Security hardening](/docs/operations/security#rotating-the-encryption-key).

## Minimum: scheduled `pg_dump`

A logical dump is the simplest backup and is enough for a small instance that can tolerate
losing the time since the last dump.

```sh
pg_dump --format=custom --file="sphericon-$(date -u +%Y%m%dT%H%M%SZ).dump" \
  "postgres://backup_user@db.example.com:5432/sphericon?sslmode=require"
```

Supply the password through `PGPASSWORD` or a `~/.pgpass` file, not on the command line.

- Run it on a schedule (cron, a Kubernetes `CronJob`) at least daily.
- Ship the file off the database host, to storage in another failure domain, and keep several
  generations.
- Use a role that can read the whole database, and nothing else.
- `pg_dump` takes a consistent snapshot without blocking the running instance.

## Production: point-in-time recovery

For production, add continuous WAL archiving so you can restore to any moment, not just the
last dump. Your options, in order of effort:

- A **managed PostgreSQL** service with automated backups and point-in-time recovery.
- A backup tool such as pgBackRest or Barman that archives WAL and takes base backups.

Keep taking periodic `pg_dump` files as well: they are portable across PostgreSQL major
versions, which a physical backup is not (see [Upgrading](/docs/operations/upgrading#postgres)).

<a id="restore-drill"></a>

## Restore drill
A backup you have never restored is a hope, not a backup. Rehearse into a scratch database on
a schedule (for example monthly) and after any change to the backup setup.

1. Create an empty database on a scratch PostgreSQL server (same major version as production,
   or newer) and restore the dump:

   ```sh
   createdb --host=scratch.example.com sphericon_restore
   pg_restore --no-owner \
     --dbname="postgres://admin@scratch.example.com:5432/sphericon_restore?sslmode=require" \
     sphericon-20260101T000000Z.dump
   ```

2. Start the **same version** of Sphericon that wrote the dump against the scratch database, with
   the backed-up `SPHERICON_ENCRYPTION_KEY` and `SPHERICON_JWT_SECRET`. Point it at a throwaway SMTP sink (for
   example Mailpit), not at your real provider, so a drill cannot send real mail. Leave
   `SPHERICON_DB_AUTO_MIGRATE` off.

   ```sh
   docker run --rm -p 127.0.0.1:3000:3000 \
     -e SPHERICON_ENV=production \
     -e SPHERICON_DATABASE_URL="postgres://app@scratch.example.com:5432/sphericon_restore?sslmode=require" \
     -e SPHERICON_JWT_SECRET="$SPHERICON_JWT_SECRET" \
     -e SPHERICON_ENCRYPTION_KEY="$SPHERICON_ENCRYPTION_KEY" \
     -e SPHERICON_APP_URL="https://restore-drill.example.com" \
     -e SPHERICON_SYSTEM_EMAIL_URL=smtp://mailpit.internal:1025 \
     -e SPHERICON_PROVIDER_OPTIONS='{"smtp":{"allowPrivateHosts":true}}' \
     ghcr.io/getsphericon/sphericon:<version>
   ```

   The port is published on `127.0.0.1` only. To open it from another machine, tunnel to it
   (`ssh -L 3000:127.0.0.1:3000 <host running the container>`).

3. Check that `GET /readyz` returns `200`, sign in, and open a workspace. Confirm the contact
   and event counts match what you expect.

4. Record how long it took. That is your real recovery time.

If you restore into production instead of a scratch server, stop every replica first, restore,
then start one replica and verify it before scaling back out.

<a id="after-a-restore"></a>

## After a restore
Restoring puts the database back at the backup point. The instance carries on from there, and
three behaviours follow from the architecture:

- **Background jobs restart from the restored queue.** The job queue (river) is stored in the
  database, so jobs that were pending at the backup point are pending again, and jobs that
  finished after it are no longer recorded as finished. Workers pick up what the restored
  queue says is due.
- **Domain events are handled again from the restored queue.** Each consumer of a domain event
  has a job of its own in the job queue (the `events` queue), written in the same transaction as
  the Event row. An event whose jobs were pending at the backup point is handled again; one
  published after it is gone, with its Event row. An Event is stored once per `source_id`, so a
  provider or client that sends it again after the restore does not duplicate it.
- **The event journal is restored at the same point.** Its metadata and explicitly retained
  anonymous report inputs are in PostgreSQL too. If a report needs reapplication after restore,
  use [report replay](/docs/operations/runbook#reapply-retained-report-measurements) for the retained
  interval and selected consumer. This does not recover facts published after the backup point
  or replay mail, sends and other external actions.
- **Mail sent after the backup point can be sent again.** Each email Sphericon sends is recorded
  as an Outbound message before the provider is called, and the idempotency key that prevents
  duplicate sends lives in that same database row
  ([ADR 0015](https://github.com/getsphericon/sphericon/blob/main/docs/adr/0015-outbound-send-single-chokepoint.md)). A message sent after the backup
  point has no row in the restored database, so its send is not recognized as already done
  and a still-pending job or automation step can send it again. Delivery to the provider is
  at-least-once by design.

Practical consequences:

- After restoring, consider pausing broadcasts and automations until you have checked what
  was in flight at the time of the failure, especially if the gap between the backup and the
  failure was long.
- Prefer point-in-time recovery to a moment just before the failure over restoring the last
  nightly dump: the smaller the gap, the fewer messages can repeat.
- Contacts who unsubscribed, bounced or complained after the backup point are not in the
  restored database. If your provider or your own records show such events, replay them; an
  address that opted out must not be mailed again.
