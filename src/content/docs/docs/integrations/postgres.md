---
title: "PostgreSQL"
---

Sphericon works with a PostgreSQL database of yours in two ways:

- [Import people](#import-people) from a table or a view of it, and keep them up to date.
- [Keep a copy of your data](#keep-a-copy-of-your-data) in it: your events, contacts and orders, for your own queries and
  reports.

One connection can do both, or either alone.

## Import people

Sphericon only reads, and only the columns named here.

### Prepare a view

Make a view that gives your data the names Sphericon knows. A table that already has them works too; a
materialized view does not.

| Column                              | What it holds                                                                               |
| ----------------------------------- | ------------------------------------------------------------------------------------------- |
| `id`                                | Required. Unique and never empty: `text`, `varchar`, a whole or `numeric` number, or `uuid` |
| `updated_at`                        | Required. When the row last changed                                                         |
| `email`, `phone`                    | At least one of the two columns                                                             |
| `first_name`, `last_name`, `locale` | Optional                                                                                    |
| `email_subscription`                | Optional, a text: [marketing consent](#marketing-consent)                                   |
| `email_subscription_at`             | Optional: when the person gave that answer                                                  |

```sql
CREATE VIEW contacts_sync AS
SELECT id, email, phone, first_name, last_name, updated_at, plan, seats
FROM customers;
```

- **`updated_at` must change with every change you want to see in Sphericon**, to the time of that change. Use
  `timestamptz`, or keep the time in UTC: a time without a zone is read as UTC.
- An index on the table's `updated_at` keeps the regular reads small.

Then create a user that [can only read](https://www.postgresql.org/docs/current/sql-grant.html) the view. Do not
use the owner of the database.

```sql
CREATE ROLE sync LOGIN PASSWORD 'example-password';
GRANT USAGE ON SCHEMA public TO sync;
GRANT SELECT ON contacts_sync TO sync;
```

### Connect

1. Let the server that runs Sphericon through the database's firewall. The database must be at a public address
   and accept TLS, unless the Instance operator [allows private addresses](#for-the-instance-operator).
2. In Sphericon, open **Settings → Integrations → Add integration → PostgreSQL**. Choose **Add connection** and
   give the database a name.

| Field          | What to enter                                                                                                    |
| -------------- | ---------------------------------------------------------------------------------------------------------------- |
| Host           | The server's name or IP address only, such as `db.example.com`                                                   |
| Port           | Usually `5432`. A connection pooler often has a port of its own                                                  |
| Database       | The name of the database                                                                                         |
| Username       | The user you created                                                                                             |
| Password       | Its password                                                                                                     |
| Encryption     | Keep **TLS, check the certificate**. Without the check, someone on the network path can pose as your database    |
| CA certificate | The PEM certificate of your database host's own authority. Leave it empty if the certificate is publicly trusted |
| Schema for a copy | Leave it empty if you only import                                                                             |

### Choose what to import

Open the connection. Under **Data sync**, open **People** and fill in:

- **Table or view**: its name, with the schema if it is not `public`, such as `crm.contacts_sync`.
- **Further columns**: the names of other columns to import, separated by commas, such as `plan, seats`. There
  can be 50 at most, each named with up to 40 Latin letters, digits, underscores and hyphens. Each becomes
  `postgres.custom.<column>`, such as `postgres.custom.plan`. No column is read unless it is in the table above
  or in this list.

Then choose the fields, then **Save import settings** and **Start import**. After the import, Sphericon reads
the changed rows every 15 minutes. The import shows how many records it skipped and why the last one was.

A text of more than 1000 characters is left out, and so is a whole number beyond 2^53: cast such a number to
text in the view.

### Marketing consent

The `email_subscription` column holds:

- `subscribed` for a person who agreed to marketing email;
- `unsubscribed` for one who refused;
- nothing for one who never answered.

A person with any other value is skipped, since it may be a refusal. Without the column no consent is imported.
Sphericon sends marketing email only to people whose consent is recorded.

### Limits

- A row deleted from the table stays a Contact in Sphericon.
- Each read may take 20 seconds at most. If imports fail for a slow view, make the view faster.
- A change that leaves `updated_at` as it was is not seen until you import again. The regular reads can also
  miss a change made in a long transaction, or one that reaches a replica late.

### If the import stops

**The service needs more setup for this stream** means that the table or view cannot be read as it is. Its name
is wrong, a column is missing or has another type, also one of **Further columns**, an `id` repeats, or the view
is a materialized one.

## Keep a copy of your data

A [Warehouse feed](/docs/guide/warehouse-feed) writes your events, contacts and orders into a schema of your database and keeps
them up to date. That page says what is copied, how the loads go on and what every table and column holds. This one takes you from
your server to the first row.

### What you need

- **PostgreSQL 15 or newer.** An older server is refused, though an import works with it. It has to be the primary server, as
  a replica takes no writes.
- **A database in UTF-8**, as a new one usually is.
- **TLS on the server and a public address**, unless the Instance operator
  [allows private ones](#for-the-instance-operator).
- **An administrator of the database**, for the script below.
- **Room for the copy twice.** When [everything is loaded again](/docs/guide/warehouse-feed#everything-is-loaded-again), the old
  tables stay until the new ones are full.

A schema in a database you already have is enough. Make a database for the feed alone in two cases:

- **The database is busy.** A load keeps a transaction open while its rows come in, for 15 minutes at the longest.
  `VACUUM` clears away nothing that was deleted anywhere in that database since the transaction began.
- **It has a [publication](https://www.postgresql.org/docs/current/sql-createpublication.html) `FOR ALL TABLES`**, for logical
  replication. Sphericon refuses such a database, since the publication would take in the feed's tables. A subscriber without
  these tables stops, and your own replication with it; any other consumer gets the personal data and never hears that
  a person was erased. You can also have the publication name its tables instead. Do not add one later: Sphericon looks for it
  when it checks the connection, not at each load.

We test the feed on PostgreSQL servers of our own, versions 15 and 19. We have not tested it on managed services, such as
Amazon RDS.

### Prepare the schema

The feed needs a schema that nothing else uses, and a user of its own. Put in passwords of your own, connect to the database
and run this as an administrator:

```sql
CREATE SCHEMA feed;

CREATE ROLE feed LOGIN PASSWORD 'example-password';
GRANT USAGE, CREATE ON SCHEMA feed TO feed;

CREATE ROLE analyst LOGIN PASSWORD 'example-password';
GRANT USAGE ON SCHEMA feed TO analyst;

GRANT feed TO CURRENT_USER;
ALTER DEFAULT PRIVILEGES FOR ROLE feed IN SCHEMA feed GRANT SELECT ON TABLES TO analyst;
REVOKE feed FROM CURRENT_USER;
```

`feed` is the user Sphericon signs in as, and the owner of every table it makes. Give `CREATE` on this schema to nobody else:
who has it can make a table under a name the feed needs.

`analyst` is for you, your colleagues and your BI tool: it can only read. The last three lines let it read every table and view
the feed makes, now and after everything was loaded again. An administrator who is no superuser has to be a member of `feed`
for a moment to say so.

For each further reader, make a user that belongs to `analyst`:

```sql
CREATE ROLE bi_tool LOGIN PASSWORD 'example-password' IN ROLE analyst;
```

### Let Sphericon in

Let the server that runs Sphericon through the firewall to the port of PostgreSQL, usually `5432` over TCP. Nothing else has to
be open. On a server that you run yourself, look at three settings too:

- `listen_addresses` in `postgresql.conf` has to include the public address. By default PostgreSQL listens on the server itself
  alone. A change takes a restart.
- `ssl` has to be `on`, with a [certificate](https://www.postgresql.org/docs/current/ssl-tcp.html) for the server's name.
- [`pg_hba.conf`](https://www.postgresql.org/docs/current/auth-pg-hba-conf.html) needs a line that admits the user `feed`. Here
  `shop` is the name of your database and `203.0.113.10` the address of the server that runs Sphericon:

```text
hostssl  shop  feed  203.0.113.10/32  scram-sha-256
```

Then have the server read it with `SELECT pg_reload_conf();`.

**A connection pooler**, such as PgBouncer, works in session mode and in transaction mode, but not in statement mode. Its port
is often another one than that of the server.

### Connect and turn it on

In Sphericon, open **Settings → Integrations → Add integration → PostgreSQL**. Choose **Add connection**, give the database a
name and fill in the fields as [for an import](#connect), except these:

| Field             | What to enter                                    |
| ----------------- | ------------------------------------------------ |
| Database          | The database in which you ran the script         |
| Username          | `feed`                                           |
| Password          | Its password                                     |
| Schema for a copy | `feed`, the one you created                      |

Save. Then open the connection, choose the **Load interval** under **Warehouse feed** and **Turn on**. The first load begins
at once.

**If you already import people from this database**, the simplest is a second connection to it for the feed, with the user `feed`
as here. The connection of the import can take the feed as well: in the script, leave out the line that creates the user `feed`,
put the user of the import in its place in the others, and enter the schema under **Account actions → Edit connection**.

Two feeds can share a database, but not a schema: each needs one of its own.

The host, the port and the database stay as they are for as long as the connection lives: see
[what to do when the server moves](/docs/guide/warehouse-feed#your-database-moves-to-another-server). The schema can be
changed. The feed then loads everything into the new one, and the old one is yours to drop. A CA certificate, once saved, can
be replaced but not taken out.

### See the first row

Sign in to the database as `analyst` and ask for the people the feed has brought:

```sql
SELECT id, created_at, created_via FROM feed.contacts ORDER BY id LIMIT 10;
```

The tables appear with the first load and grow while it runs. If they do not, the connection's page says what stands in
the way. [Queries to start from](/docs/guide/warehouse-feed#queries-to-start-from) has the next ones.

### If the connection is refused

**When you save**, Sphericon signs in, and does not look at the schema yet. A message at a field is about that field:

| What it says                                                   | What it means and what to do                                                                                       |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| **This value of Host does not work.**                          | Nothing has that name, or the address is private, or the server's certificate is for another name                  |
| **This value of Database does not work.**                      | There is no such database on the server                                                                            |
| **This value of Encryption does not work.**                    | The server takes no TLS: switch `ssl` on. Without the check of the certificate it also means that the server asks for the password in clear: use `scram-sha-256` in `pg_hba.conf` |
| **This value of CA certificate does not work.**                | The server's certificate is signed by an authority that is not publicly known, and not by the one you pasted       |
| **The provider refused access with these credentials.**        | The username or the password is wrong, or `pg_hba.conf` has no line for the user, or the user lacks `CONNECT` on the database |
| **The account cannot be used with these settings.**            | The host is no name or address by itself, such as one with `https://`; or the server's certificate has expired or names no host; or a pooler runs in statement mode |
| **The provider did not answer the check.**                     | The server did not answer, or has no connection free. Check that it runs, the port, `listen_addresses` and the firewall |

**When you turn the feed on**, Sphericon does everything the feed does, in a transaction that it takes back. If something stands in
the way, the feed stays off and a message says what. Once the feed is on, **Test connection** under **Account actions** makes the
same check at any time, in the line **Warehouse feed**. For a connection without a feed that line is left out.

| What it says                                                    | What it means and what to do                                                                                       |
| --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| **Available**                                                   | The feed can work                                                                                                  |
| **The account works, but this feature needs a value in “Schema for a copy”, which is blank.** | Enter the schema under **Edit connection**                                           |
| **The account works, but this feature cannot use what “Schema for a copy” names** | The database has no schema of that name. Mind capital letters                                    |
| The same of “Database”                                      | The database is not in UTF-8, or it has a publication `FOR ALL TABLES`: see [What you need](#what-you-need)        |
| The same of “Host”                                          | The server is a replica. Connect the primary one                                                                   |
| **This account lacks the rights …**, or **The account lacks these rights: …** | For `USAGE ON SCHEMA` and `CREATE ON SCHEMA`, run `GRANT USAGE, CREATE ON SCHEMA feed TO feed;` with the names of your schema and user. For `OWNER`, the connection got another user, and the tables belong to the first one: see [below](#another-user-for-the-feed) |
| **The database already has tables with these names: …**         | The schema holds tables or views that this feed did not make, which can be those of another connection's feed. Create an empty schema, grant the rights on it and enter that |
| **The app does not work with this version of the service or this kind of account.** | The server is older than PostgreSQL 15                                                         |
| **Something is not set up as this feature needs, or stands in its way.**, or **Something is not set up as needed, here or at the provider, or stands in the way there.** | One of three: something of yours [holds a table of the feed](#what-holds-a-table); one has [row security](#what-you-may-build-on-the-tables); or the database or the user is set to `default_transaction_read_only` |
| **The provider did not answer the check.**, **Unverified**, or **Could not complete the connection check.** | The server did not answer in time or is busy. Try again, then look at the server and the firewall |

### Another user for the feed

The feed's tables belong to the user that made them. To give the feed another user, hand them over as an administrator before you
enter the user in Sphericon. Here `feed2` is the new one:

```sql
CREATE ROLE feed2 LOGIN PASSWORD 'example-password';
GRANT USAGE, CREATE ON SCHEMA feed TO feed2;

GRANT feed, feed2 TO CURRENT_USER;
REASSIGN OWNED BY feed TO feed2;
ALTER DEFAULT PRIVILEGES FOR ROLE feed2 IN SCHEMA feed GRANT SELECT ON TABLES TO analyst;
REVOKE feed, feed2 FROM CURRENT_USER;
```

`REASSIGN OWNED` hands over everything that `feed` owns in this database. A new password for the same user needs none of this.

### Read the data

| Name                                                                                     | What it is                                                     |
| ---------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| `events`, `contacts`, `orders`, `order_movements`, `broadcasts`, `automations`, `tags`, `ad_spend` | The [tables of the feed](/docs/guide/warehouse-feed#the-tables), each row once and in its newest version |
| `message_clicked`, `email_opened` and [the others](/docs/guide/warehouse-feed#the-views) | The events of one action                                       |
| `campaign_spend`                                                                         | [Ad spend with its campaign](/docs/guide/warehouse-feed#spend-by-campaign) |
| Any name with two underscores, such as `events__internal`                                | Not for reading: the feed's own tables, which come and go      |

All the names you read are views. Write them with the schema, as in `feed.events`, or run `SET search_path TO feed;` first.

`events` has an index for one action over a time and one for one person over a time, so name an `action` or a `contact_id`
wherever you can.

### Numbers in JSON

`properties`, `custom_fields` and the lines of an order have the type
[`jsonb`](https://www.postgresql.org/docs/current/datatype-json.html). `->>` reads a value as a text. A cast of that text to a
number fails the whole query as soon as one event has something else there, so ask for the type first:

```sql
SELECT sum((properties -> 'seats')::numeric) AS seats
FROM feed.events
WHERE action = 'Trial Started' AND jsonb_typeof(properties -> 'seats') = 'number';
```

### What you may build on the tables

Keep your own views and tables in another schema. This one is for `analyst` to build in:

```sql
CREATE SCHEMA reports;
GRANT USAGE, CREATE ON SCHEMA reports TO analyst;
```

- **A view** over the feed's names goes on after everything was loaded again. One made with `SELECT *` does not gain the columns
  that the feed adds later.
- **A materialized view** goes on too. It has the new rows after `REFRESH MATERIALIZED VIEW`, and an erased person leaves it only
  then.
- **A view over that of one action**, such as `feed.message_clicked`, is fine as well. If a release takes out a column there or
  changes its type, the feed's view keeps its old columns until you drop yours.
- **A foreign key** to the feed's names is refused by PostgreSQL, as they are views. Join by the `id` instead.

Some things stop the feed or are lost:

- **Build nothing on a name with two underscores.** While a view, a foreign key or a function of yours
  [holds such a table](#what-holds-a-table), it cannot be replaced when everything is loaded again. An index or a trigger there
  is gone afterwards.
- **Put no [row security](https://www.postgresql.org/docs/current/ddl-rowsecurity.html) on the feed's tables.** A policy belongs to
  one table, and the table that replaces it would show everybody everything. So Sphericon does not replace a table that has it.
- **Do not change the comments** of the feed's tables and views, by which the feed knows its own.

To show somebody a part of the data, make a view of that part and give them the view alone. It reads with the rights of its
owner, so they need no right on the feed's schema. As an administrator, make their user:

```sql
CREATE ROLE partner LOGIN PASSWORD 'example-password';
GRANT USAGE ON SCHEMA reports TO partner;
```

Then, as `analyst`, make the view:

```sql
CREATE VIEW reports.contacts_in_germany WITH (security_barrier) AS
SELECT id, created_at, city, tag_ids
FROM feed.contacts
WHERE country = 'DE';

GRANT SELECT ON reports.contacts_in_germany TO partner;
```

A table that you drop is loaded again from the beginning, and a view of the feed that you drop is made again.

### What holds a table

A view, a materialized view, a foreign key or a function of yours that names a table with two underscores, or its rows, holds it.
This names each, with the table it holds. Put in the name of your schema:

```sql
WITH RECURSIVE dropped AS (
  SELECT oid AS held, 'pg_class'::regclass::oid AS classid, oid AS objid
  FROM pg_class
  WHERE relnamespace = 'feed'::regnamespace AND relkind = 'r' AND relname ~ '__(internal|new)$'
  UNION
  SELECT held, d.classid, d.objid
  FROM dropped JOIN pg_depend d ON d.refclassid = dropped.classid AND d.refobjid = dropped.objid
  WHERE d.deptype <> 'n'
)
SELECT DISTINCT held::regclass AS held, pg_describe_object(coalesce(v.tableoid, d.classid), coalesce(v.oid, d.objid), 0) AS by
FROM dropped
JOIN pg_class t ON t.oid = held
JOIN pg_depend d ON d.refclassid = dropped.classid AND d.refobjid = dropped.objid AND d.deptype = 'n'
LEFT JOIN pg_rewrite r ON d.classid = 'pg_rewrite'::regclass AND r.oid = d.objid
LEFT JOIN pg_class v ON v.oid = r.ev_class
WHERE (held, d.classid, d.objid) NOT IN (TABLE dropped)
  AND (v.relnamespace, v.relname || '__internal') IS DISTINCT FROM (t.relnamespace, t.relname::text);
```

Drop what it names, or have it read the name without the underscores, such as `feed.events`. If a table had stopped, then
[save the password again](/docs/guide/warehouse-feed#if-a-load-fails).

### If a load of everything again does not end

At its end each new table takes the place of the old one, which needs a moment when nobody reads the old one. A report that
runs for hours, a dump, a session left open in a transaction, or reports that always overlap hold it up. The connection's page
then shows **The last load failed**, and **Recent loads** the reason **The database did not answer**, though the database is well.
Sphericon tries again by itself. Until it succeeds the old table gets no new rows, and a person erased meanwhile is still in it.

This shows who reads a table, the longest first. Put in the name of the one that fails, with `__internal` after it, and run it as
a superuser or as a user with the role `pg_monitor`, since others see the `pid` alone:

```sql
SELECT pid, usename, application_name, state, now() - xact_start AS since, query
FROM pg_stat_activity
WHERE pid IN (SELECT pid FROM pg_locks WHERE relation = 'feed.events__internal'::regclass AND granted)
ORDER BY since DESC;
```

Wait for that session, end it with `SELECT pg_terminate_backend(…);` and its `pid`, or leave a gap between your reports. Then
choose **Load now**.

If **Recent loads** says **Something in the database has to be put right**, it is no reader. Something of yours
[holds the table](#what-holds-a-table), or it has [row security](#what-you-may-build-on-the-tables). That table stops until you act.

### Erased people

The feed takes a person out with a `DELETE`, before anything else that a load does. From then on no new query finds the rows, but
they can still be got at in these places:

| Where                               | Until when                                                                                                      |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| The files of the table              | [`VACUUM`](https://www.postgresql.org/docs/current/routine-vacuuming.html) clears them. The server runs it by itself, some time after enough rows have changed, and it waits for transactions that began before the `DELETE` |
| The write-ahead log and its archive | For as long as you keep them                                                                                     |
| Backups                             | For as long as you keep them                                                                                     |
| Replicas                            | They follow the server. One that lags or stands still has the person until it catches up                        |
| What you built                      | A materialized view until its next `REFRESH`; your own tables, exports and consumers of logical replication until you clean them |

Not to wait for the server, run this as a superuser or as `feed`:

```sql
VACUUM feed.events__internal, feed.contacts__internal, feed.orders__internal;
```

## For the Instance operator

By default Sphericon connects only to databases at public addresses, and always with TLS. To let members connect
a database of the Instance's private network, set this on the app and restart it. If the variable is already
set, add the `postgres` entry to its JSON object:

```sh
SPHERICON_PROVIDER_OPTIONS='{"postgres":{"allowPrivateHosts":true}}'
```

**Every member who may add an integration can then reach the hosts of that network.** A database at a private
address may also be connected without TLS, with **No encryption (private network only)**.
