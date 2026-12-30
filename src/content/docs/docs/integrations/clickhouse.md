---
title: "ClickHouse"
---

Keep a copy of your events, contacts and orders in your own ClickHouse, for your own queries and reports. The copy is
made by a [Warehouse feed](/docs/guide/warehouse-feed): that page says what is copied and what every table and
column holds.

## What you need

- **ClickHouse 26.3 or newer.** An older server is refused.
- **Its HTTPS interface**, usually on port `8443`. Sphericon never connects without TLS. If your server has only
  plain HTTP on `8123`, [set up TLS](https://clickhouse.com/docs/concepts/features/security/tls/configuring-tls) first.
- **A public address**, unless the Instance operator [allows private ones](#for-the-instance-operator).
- **An administrator of the server**, for the script below.

We test the feed on single ClickHouse servers of our own, versions 26.3 and 26.12. We have not tested it on ClickHouse
Cloud, nor on replicated servers or clusters.

## Prepare the database

The feed needs a database that nothing else uses, and a user of its own. Put in passwords of your own and run
this as an administrator:

```sql
CREATE DATABASE feed;

CREATE USER feed IDENTIFIED BY 'example-password';

GRANT SELECT, INSERT, ALTER ADD COLUMN, ALTER MODIFY COMMENT, ALTER DELETE, ALTER UPDATE,
      CREATE TABLE, CREATE VIEW, DROP TABLE, DROP VIEW
ON feed.* TO feed;

CREATE USER analyst IDENTIFIED BY 'example-password';

GRANT SELECT ON feed.* TO analyst;
```

`feed` is the user Sphericon signs in as. `analyst` is for you, your colleagues and your BI tool: it can only read. Give it
the whole database, as here: a view reads its table
[with the rights of the reader](https://clickhouse.com/docs/reference/statements/create/view), so a grant on the view alone is not
enough.

If your server has `table_engines_require_grant` switched on, which it is not by default, the user needs one more right:

```sql
GRANT TABLE ENGINE ON ReplacingMergeTree TO feed;
```

The user `feed` must not be bound by `readonly` or by constraints on settings. The database must have the engine `Atomic` or
`Shared`; a new one has.

Then let the server that runs Sphericon through the firewall to the HTTPS port, `8443` over TCP. Nothing else has to
be open.

## Connect

In Sphericon, open **Settings → Integrations → Add integration → ClickHouse**. Choose **Add connection**, give the
database a name and fill in:

| Field          | What to enter                                                                                                     |
| -------------- | ----------------------------------------------------------------------------------------------------------------- |
| Host           | The server's name or IP address only, such as `clickhouse.example.com`                                            |
| Port           | The port of the HTTPS interface, usually `8443`                                                                   |
| Database       | `feed`, the one you created                                                                                       |
| Username       | `feed`                                                                                                            |
| Password       | Its password                                                                                                      |
| CA certificate | The PEM certificate of the authority that signed the server's own. Leave it empty if the certificate is publicly trusted |

Save. Then open the connection, choose the **Load interval** under **Warehouse feed** and **Turn on**. The first load begins
at once.

## See the first row

Sign in to ClickHouse as `analyst` and ask for the people the feed has brought:

```sql
SELECT id, created_at, source FROM feed.contacts ORDER BY id LIMIT 10;
```

The tables appear with the first load and grow while it runs. If they do not, the connection's page says what stands in
the way. [Queries to start from](/docs/guide/warehouse-feed#queries-to-start-from) has the next ones.

## If the connection is refused

**When you save**, Sphericon signs in and looks at the server:

- **The provider refused access with these credentials.** This is shown for a wrong password and also for any other wrong
  field. Check, in this order: the username and the password; that the host is a name or an address without `https://`,
  and is public; that the port is that of HTTPS and not `8123`; that the database exists; the CA certificate, if the
  server signs its own; and that `SELECT version()` answers 26.3 or newer.
- **The provider could not verify the replacement credentials.** The server did not answer. Check that it runs, and that
  the firewall lets Sphericon in.

**When you turn the feed on, or choose Test connection** in the menu of the connection, Sphericon does everything the feed
does on a small table of its own, which it then drops. The report has two lines, **Account access** and **Warehouse
feed**:

| What it says                                                    | What it means and what to do                                                                                                                        |
| --------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Both **Available**                                              | The feed can work                                                                                                                                   |
| **Generate a new secret in the provider account…**              | The username or the password is wrong. Give the user a password and enter it under **Edit connection**                                               |
| **The provider account needs attention. A setting may be off there…** | The host, the port, the database or the CA certificate is wrong. Check them as above                                                          |
| **The selected provider executor cannot check this account.**   | The server is older than 26.3. Upgrade it                                                                                                           |
| **Ask the provider administrator to grant the required permission.** | The user lacks a right, or `readonly` binds it. Run both grants for `feed` above again, with the name of your database and user              |
| **The database already has tables with these names…**           | The database holds tables that this feed did not make. Create an empty one, grant the rights on it and connect that                                  |
| **Finish setting up signed delivery callbacks.**                | Not about callbacks here: the engine of the database is neither `Atomic` nor `Shared`. Create a new database without naming an engine                |
| **Unverified**, **Could not complete the connection check. Try again.** | The server did not answer in time or is busy. Try again, then look at the server and the firewall                                          |

To see which rights the user has:

```sql
SHOW GRANTS FOR feed;
```

## Read the data

| Name                                                                         | What it is                                                     |
| ---------------------------------------------------------------------------- | -------------------------------------------------------------- |
| `events`                                                                     | A table                                                        |
| `contacts`, `orders`, `order_movements`, `broadcasts`, `automations`, `tags` | Views that show the newest version of each row                 |
| `message_clicked`, `email_opened` and [the others](/docs/guide/warehouse-feed#the-views) | Views of the events of one action                  |
| Any name with two underscores, such as `orders__internal`                    | Not for reading: the feed's own tables, which come and go      |

`events` is sorted by `action`, then by day, so name an action and a span of time wherever you can. A search by
`contact_id` has an index.

### An event seen twice

When an event changes, as when a visitor becomes known, or is sent again after an error, ClickHouse keeps both rows until it
[merges them](https://clickhouse.com/docs/reference/engines/table-engines/mergetree-family/replacingmergetree). Until then
`events` and the views of events can show it twice. The other tables never do.

- Distinct people or messages, such as `uniqExact(contact_id)`, come out right as they are.
- Where every event has to count once, add `FINAL`. It reads more, so keep it for the queries that need it:

```sql
SELECT count() AS clicks
FROM feed.events FINAL
WHERE action = 'message.clicked' AND NOT machine;
```

In a query over a view of events, write `SETTINGS final = 1` at its end instead:

```sql
SELECT count() AS clicks FROM feed.message_clicked SETTINGS final = 1;
```

### Numbers in JSON

`properties`, `custom_fields` and the lines of an order have the type
[`JSON`](https://clickhouse.com/docs/reference/data-types/newjson), where each value keeps the type it came with: `3` is an `Int64` and
`2.5` a `Float64`. So `properties.seats.:Float64` finds the second and passes over the first, without an error. Read a number
with `::Nullable(Float64)`, which takes both:

```sql
SELECT sum(properties.seats::Nullable(Float64)) AS seats
FROM feed.events
WHERE action = 'Trial Started';
```

A key with a dot in it is read as a path: `{"a.b": 1}` is found at `properties.a.b`. A key whose value is `null` or `{}` is
left out.

### Types

| In the [dictionary](/docs/guide/warehouse-feed#the-tables) | In ClickHouse          |
| ------------------- | ---------------------- |
| integer             | `Int64`                |
| text                | `String`               |
| boolean             | `Bool`                 |
| time                | `DateTime64(6, 'UTC')` |
| date                | `Date32`               |
| decimal             | `Decimal(38, 9)`       |
| JSON                | `JSON`                 |
| list of integers    | `Array(Int64)`         |
| list of JSON        | `Array(JSON)`          |

One that can be empty is `Nullable`, as in `Nullable(Int64)`; the lists and `JSON` of a view are empty and not `NULL`.

## Your own tables and views

Keep them in another database, which may read the feed's. In the feed's own database change nothing: not the columns, nor
the comments, by which the feed knows its tables, and add no projection, which stops ClickHouse from deleting rows.

An ordinary view over the feed's tables always shows what is there now. Whoever reads it needs `SELECT` on both databases:

```sql
CREATE DATABASE IF NOT EXISTS reports;

GRANT SELECT ON reports.* TO analyst;
```

### Materialized views

A materialized view over `feed.events` gets each row the feed inserts there. This one keeps the clicks:

```sql
CREATE TABLE reports.clicks (id Int64, version Int64, contact_id Nullable(Int64), occurred_at DateTime64(6, 'UTC'))
ENGINE = ReplacingMergeTree(version) ORDER BY (occurred_at, id);

CREATE MATERIALIZED VIEW reports.clicks_feed TO reports.clicks AS
SELECT id, version, contact_id, occurred_at
FROM feed.events
WHERE action = 'message.clicked' AND NOT machine;
```

- **It gets only what comes after it was made.** Bring in the earlier rows with the same `SELECT`:
  `INSERT INTO reports.clicks SELECT …`.
- **It can get an event twice**, for the reasons above. A `ReplacingMergeTree(version)` like this one merges the two; read
  it with `FINAL`. A view that adds up as it goes counts both.
- **When it fails, the feed's insert fails with it**, and `events` stands still until you mend or drop the view.
- **After [everything was loaded again](/docs/guide/warehouse-feed#everything-is-loaded-again)** it keeps its rows and goes on with
  the new ones, but gets none of the rows of that load. If the feed had stood still before it, the events of that time are
  missing, so empty the table and fill it again as above.
- **An erasure does not reach it**: see the next section.

## Erased people

The feed takes a person out with a [`DELETE`](https://clickhouse.com/docs/reference/statements/delete). From then on no query
finds the rows, but their bytes stay on the disk until ClickHouse rewrites that part of the table, at a time it chooses.

These the feed does not clean, so do it yourself:

- backups of the database;
- your own tables and materialized views. For the one above, with the id of the contact:

```sql
DELETE FROM reports.clicks WHERE contact_id = 42;
```

## For the Instance operator

By default Sphericon connects only to databases at public addresses. To let members connect a database of the
Instance's private network, set this on the app and restart it. If the variable is already set, add the `clickhouse` entry
to its JSON object:

```sh
SPHERICON_PROVIDER_OPTIONS='{"clickhouse":{"allowPrivateHosts":true}}'
```

**Every member who may add an integration can then reach the hosts of that network.** TLS stays on.
