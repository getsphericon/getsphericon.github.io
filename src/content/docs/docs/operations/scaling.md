---
title: "Scaling and tuning"
---

This page covers the connection budget, why a connection pooler in front of Sphericon is not
recommended, and what is kept and what is bounded by age. All defaults below are
the shipped ones.

## Connection budget

Each replica opens two separate pools to PostgreSQL:

| Variable                         | Default                                | What it bounds                                                                                                                                                             |
| -------------------------------- | -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `SPHERICON_DB_MAX_OPEN_CONNS`    | `15`                                   | The `database/sql` pool: API requests and the database work of the job workers, the domain-event consumers among them.                                                     |
| `SPHERICON_DB_MAX_IDLE_CONNS`    | equal to `SPHERICON_DB_MAX_OPEN_CONNS` | Idle connections kept open. Must be between `0` and `SPHERICON_DB_MAX_OPEN_CONNS`.                                                                                         |
| `SPHERICON_DB_CONN_MAX_LIFETIME` | `30m`                                  | How long a connection is reused before it is recycled.                                                                                                                     |
| `SPHERICON_RIVER_DB_MAX_CONNS`   | `25`                                   | The job queue's (river) own pool: fetch, completion and leader election, plus one `LISTEN` connection outside it. Job workers do their database work through the `database/sql` pool, so it need not match their number. |

Keep the total across all replicas below the server's `max_connections`:

```
(SPHERICON_DB_MAX_OPEN_CONNS + SPHERICON_RIVER_DB_MAX_CONNS + 1) x replicas + ~15% headroom <= max_connections - 3
```

The `- 3` reserves PostgreSQL's superuser slots (`superuser_reserved_connections`, default 3);
the headroom covers backups, `psql` sessions, monitoring and migrations.

With the defaults and two replicas: `(15 + 25 + 1) x 2 = 82`, about `94` with 15% headroom, which
fits under `97` on a server with the stock `max_connections = 100`. The defaults therefore assume
**at most two replicas against `max_connections = 100`**. For more replicas, raise
`max_connections` (each connection costs server memory) or lower the two pool sizes.

## Replicas and job workers

Every replica is the same process: it serves requests and runs the job workers. Each replica works
the job queues with a fixed number of workers: `5` for `default`, `10` for `broadcasts`, `5` for
`webhooks`, `5` for `http_steps` and `10` for `events`. They are not configurable, so more
throughput means more replicas.

`SPHERICON_REPLICAS` (default `1`; the Helm chart sets it from `replicaCount`) tells the Instance how
many replicas run. With more than one, the start is refused unless `SPHERICON_BLOB_URL` names
storage every replica shares (`s3://`, `gs://` or `azblob://`): a picture one replica stored in a
local directory would be missing on the others.

## PgBouncer and other poolers

Do not put PgBouncer (or another transaction-pooling proxy) between Sphericon and PostgreSQL. The
job queue (river), which runs the background jobs and the domain events alike, relies on
`LISTEN`/`NOTIFY` to wake workers. Notifications are tied to a session, which a transaction-mode
pooler does not preserve.

If a pooler is unavoidable, use **session** pooling mode only, which keeps one server connection
per client connection. There is no PgBouncer-compatible mode.

## Retention

Facts are never deleted by age ([ADR 0215](https://github.com/getsphericon/sphericon/blob/main/docs/adr/0215-facts-are-never-deleted-by-age.md)).
Events, Outbound messages, Rule Firings, the Erasures stream and Suppressions stay until something
else removes them: an Erasure, a Contact's refusal of engagement tracking, or the deletion of a
Workspace. There is no setting for it: `SPHERICON_EVENTS_RETENTION` and `SPHERICON_MESSAGES_RETENTION`
are gone, so unset them when upgrading; nothing replaces them. Because no window cuts history, a
[Segment](/docs/guide/segments) condition can look back as far as the data goes.

What is still bounded by age, with its settings:

| Variable                            | Default | What it bounds                                                                                   |
| ----------------------------------- | ------- | ------------------------------------------------------------------------------------------------ |
| `SPHERICON_UNVERIFIED_USER_RETENTION` | `168h` | Deletes an Unverified User with no Membership after this age, freeing the address; `0` disables it. |
| `SPHERICON_TEST_INBOX_RETENTION`    | `168h`  | How long a Test inbox keeps a Captured message.                                                  |
| `SPHERICON_TEST_INBOX_MAX_MESSAGES` | `200`   | How many Captured messages a Workspace's Test inbox keeps, the newest ones.                      |

The retention variables are Go durations. The Audit log keeps the Enterprise retention a Workspace
sets for it.

### Job queue retention

River job retention is set explicitly and is not configurable: completed jobs are kept 24 hours,
cancelled jobs 24 hours and discarded (failed for good) jobs 30 days, so the table stays small
and a failure stays long enough to notice, fix and retry. This covers the domain events too: each
consumer of an event gets a job of its own in the `events` queue, and the Event table, not the
queue, is the durable record of what happened.

## Disk

Disk follows the Event rate, and nothing expires on its own, so the `events` table grows for as long
as the Instance runs. Size the volume for your event rate and plan for growth; the backup size
follows the same curve. Delete what you must through an Erasure.
