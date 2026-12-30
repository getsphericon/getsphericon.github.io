---
title: "PostgreSQL"
---

Import people from a table or a view of your own PostgreSQL database and keep them up to date. Sphericon only
reads, and only the columns named here.

## Prepare a view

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
CREATE ROLE sync LOGIN PASSWORD '…';
GRANT USAGE ON SCHEMA public TO sync;
GRANT SELECT ON contacts_sync TO sync;
```

## Connect

1. Let the server that runs Sphericon through the database's firewall. The database must be at a public address
   and accept TLS, unless the Instance operator [allows private addresses](#for-the-instance-operator).
2. In Sphericon, open **Settings → Data sources → Add source → PostgreSQL**. Choose **Add store connection** and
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

## Import people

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

## Marketing consent

The `email_subscription` column holds:

- `subscribed` for a person who agreed to marketing email;
- `unsubscribed` for one who refused;
- nothing for one who never answered.

A person with any other value is skipped, since it may be a refusal. Without the column no consent is imported.
Sphericon sends marketing email only to people whose consent is recorded.

## Limits

- A row deleted from the table stays a Contact in Sphericon.
- Each read may take 20 seconds at most. If imports fail for a slow view, make the view faster.
- A change that leaves `updated_at` as it was is not seen until you import again. The regular reads can also
  miss a change made in a long transaction, or one that reaches a replica late.

## If the import stops

**The service needs more setup for this stream** means that the table or view cannot be read as it is. Its name
is wrong, a column is missing or has another type, also one of **Further columns**, an `id` repeats, or the view
is a materialized one.

## For the Instance operator

By default Sphericon connects only to databases at public addresses, and always with TLS. To let members connect
a database of the Instance's private network, set this on the app and restart it. If the variable is already
set, add the `postgres` entry to its JSON object:

```sh
SPHERICON_PROVIDER_OPTIONS='{"postgres":{"allowPrivateHosts":true}}'
```

**Every member who may add a data source can then reach the hosts of that network.** A database at a private
address may also be connected without TLS, with **No encryption (private network only)**.
