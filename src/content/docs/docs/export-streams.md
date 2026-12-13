---
title: "Export streams"
---

Export streams are an Enterprise feature that lets you keep your own copy of a Workspace's data in
a warehouse such as ClickHouse. There are five streams, read over the external API with a Bearer
token that has the `export:read` scope:

| Stream            | Endpoint                   | What a row is                                               |
| ----------------- | -------------------------- | ----------------------------------------------------------- |
| Events            | `GET /api/export/events`   | One tracked Event                                           |
| Outbound messages | `GET /api/export/messages` | The delivery record of one send, without subject or body    |
| Contacts          | `GET /api/export/contacts` | One Contact, with its Custom fields and Tag names           |
| Erasures          | `GET /api/export/erasures` | The keys one Erasure matched on: your signal to delete rows |
| Audit             | `GET /api/export/audit`    | One Audit entry (needs the `audit` feature as well)         |

The design and the reasons behind it are in
[ADR 0045](https://github.com/getsphericon/sphericon/blob/main/docs/adr/0045-export-streams-are-a-pull-api-with-a-time-cursor.md).
Without the `export` license feature (and, for Audit, the `audit` feature) the endpoints answer
`404`; a token without the scope gets `403`; a cursor this API did not issue gets `400`. A
suspended Workspace keeps its export.

## How reading works

A request takes two optional query parameters:

- `cursor`: the value of the `X-Next-Cursor` header of the previous page. Empty or missing reads
  from the beginning of the stream.
- `limit`: the page size, 1 to 10000, 1000 by default.

The response is `application/x-ndjson`: one JSON object per line, no envelope, so the body loads
as ClickHouse `JSONEachRow` as it is. Rows come oldest change first. The next cursor is in the
`X-Next-Cursor` response header.

Every key of a row is always present; an absent value is `null`. Keys are camelCase, ids are
opaque strings and timestamps are RFC 3339 in UTC. This is the one list that does not answer
`{ items, nextCursor }`: it is a stream, read by the `X-Next-Cursor` header.

### The cursor

The cursor is opaque. It is a position in `(updatedAt, id)` order, and the token points just
after the last row of the page: the next page starts with the first row you have not seen, and a
row that shares its `updatedAt` with the last row of a page is neither skipped nor repeated. A
page with no rows returns the cursor you sent, so a poller can loop on `X-Next-Cursor` without a
special case: read until a page is empty, store the cursor, and read again later.

Because the cursor is opaque, you cannot build "ten minutes ago" from the clock. A consumer that
wants the overlap below must keep an older cursor.

### Rows change, so a row can come again

The cursor column is `updatedAt`, not `createdAt`. A row that changes gets a newer `updatedAt`
and is delivered again: Identify stitching an anonymous Event onto a Contact, an Erasure
anonymizing the `email.*` Events and delivery rows of a person, a Tag attached to a Contact, a
delivery whose `deliveryState` moves from `pending` to `sent`. The version with the newest `updatedAt` is
the current one.

## Your duties as a consumer

Delivery is at-least-once, with no ordering guarantee across commits. Two rules make it correct,
and both are yours to keep:

1. **Overlap: re-read a trailing window of at least 10 minutes on every run.** A transaction can
   commit after a cursor already moved past its rows, because `updatedAt` is the time the
   application changed the row, not the time it committed (a long Broadcast or Erasure, or clock
   skew between instances, sets how far back a late row lands). Sphericon holds no lock and
   publishes no safe horizon for this, since either would slow tracking down. So do not start a
   run from the cursor of the last page. Keep a short history of checkpoints, each the
   `updatedAt` of the last row of a page together with the cursor after that page, and start from
   the newest checkpoint that is at least 10 minutes older than the newest `updatedAt` you have
   read. A longer overlap is safer; it only costs re-reading rows.
2. **Deduplicate by `id`, keeping the newest `updatedAt`.** The overlap, a re-seed and a changed
   row all deliver a row you may already hold. In ClickHouse that is a `ReplacingMergeTree`
   keyed by `id` and versioned by `updatedAt`, read with `FINAL`.

A consumer that does not deduplicate sees duplicates and old versions.

## Erasures: delete what was erased

Erasure deletes a person's customer-tracked Events and anonymizes the rest, and a cursor cannot
show a row that is gone. So a removal is announced, never silent: every Erasure adds a row to the
Erasures stream, and you delete the same rows from your copy. Match on any of the keys:

- `contactId` on Events, Contacts and Outbound messages;
- `subjectId` on Events, when it is not empty (anonymous Events have an empty `subjectId`);
- `visitors` on the `visitorId` and `visitorNamespace` of Events: an Event matches an entry when
  both are the entry's;
- `emailHash`, the SHA-256 as lowercase hex of the lowercased address, and `phoneHash`, the
  SHA-256 of the phone number as stored.

An Erasure that named only an address, or an anonymous Visitor with no Contact, has no
`contactId`, an empty `subjectId` and no visitors: an address-only Erasure carries **hashes
only**. The address and the phone themselves are never in the stream, so hash the values in your
own copy the same way to find the rows (`lower(hex(SHA256(lower(email))))` in ClickHouse).

- The phone is hashed exactly as the Contact stores it, with no normalization: hash your copy's
  phone string unchanged.
- A visitor-only Erasure (an anonymous Visitor with no Contact) has a `null` `emailHash`: match
  it on `visitors`.
- Match Events on `contactId`, `subjectId` and `visitors`, not on the hashes: an Event's own
  `email` or `phone` snapshot can differ from the Contact's current value, and Erasure finds
  Events by Contact and Visitor. Use the hashes on Contacts and Outbound messages.

Erasure rows are kept for good: no row of the stream is deleted by age. Apply the erasures after
loading the other streams, on every run: deleting twice is harmless.

### After an outage: re-seed

No row of any stream expires, so a consumer that was away continues from its stored cursor and
misses no Erasure. If you lost your copy, empty it, read every stream again from an empty cursor
and load it. A new consumer back-fills the same way.

## Columns of each stream

These are the columns of the contract in the OpenAPI document (`ExportEventRow` and the others in
the [API reference](/docs/api/)). Every key is camelCase, like every other property of the API.
`null` means the key is present with no value.

### Events

| Column       | Type             | Meaning                                                                                     |
| ------------ | ---------------- | ------------------------------------------------------------------------------------------- |
| `id`         | id               | Unique identifier                                                                           |
| `action`     | string           | Event action                                                                                |
| `properties` | JSON object      | Event properties as one JSON column                                                         |
| `contactId`  | id or `null`     | The Contact the Event is about; `null` for an anonymous Event                               |
| `visitorId`  | string or `null` | The anonymous device the Event came from                                                    |
| `visitorNamespace` | string or `null` | The namespace of that visitor id: `tracker`, `segment` or `rudderstack`; `null` when the Event has no visitor |
| `subjectId`  | string           | Canonical subject identifier snapshot; empty for an anonymous Event                         |
| `email`      | string or `null` | Email address snapshot; `null` once anonymized                                              |
| `phone`      | string or `null` | Phone number snapshot; `null` once anonymized                                               |
| `occurredAt` | time             | When the Event happened: the time the sender gave, or when it was published if it gave none |
| `createdAt`  | time             | Creation timestamp                                                                          |
| `updatedAt`  | time             | Last change timestamp: the cursor column and the version of the row                         |

### Outbound messages

The delivery record of one send, whichever surface asked for it. It has provenance and outcome,
never a subject or a body.

| Column                | Type              | Meaning                                                                                                                                                                                                                                        |
| --------------------- | ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`                  | id                | Unique identifier                                                                                                                                                                                                                              |
| `kind`                | string            | Which surface asked for the send: `broadcast`, `automation`, `transactional` or `confirmation` (a double opt-in confirmation email)                                                                                                            |
| `channel`             | string            | Delivery channel                                                                                                                                                                                                                               |
| `destination`         | string or `null`  | Lowercased destination address; `null` once an Erasure anonymized the row                                                                                                                                                                      |
| `deliveryState`       | string            | `pending` (claimed, provider not yet answered), `sent`, `skipped` or `failed`                                                                                                                                                                  |
| `skippedReason`       | string or `null`  | Why a `skipped` message was skipped; `null` on every other delivery state                                                                                                                                                                              |
| `failure`             | string or `null`  | What a `failed` message failed with, in the provider's or the renderer's words; `null` on every other delivery state                                                                                                                                   |
| `contactId`           | id or `null`      | The Contact the destination resolved to; `null` for a stranger or after an Erasure                                                                                                                                                             |
| `broadcastId`         | id or `null`      | The Broadcast the message belongs to                                                                                                                                                                                                           |
| `automationId`        | id or `null`      | The Automation the message belongs to                                                                                                                                                                                                          |
| `automationRunId`     | id or `null`      | The Automation run that sent the message                                                                                                                                                                                                       |
| `automationVersion`   | integer or `null` | The number of the Automation version that sent the message                                                                                                                                                                                     |
| `automationStepId`    | string or `null`  | The id of the Automation Step that sent the message, the same in every version                                                                                                                                                                 |
| `integrationId`       | id or `null`      | The Integration the message went out through                                                                                                                                                                                                   |
| `templateId`          | id or `null`      | The Template a transactional send referenced                                                                                                                                                                                                   |
| `sendingSource`       | string or `null`  | The kind of the unsubscribe Sending source, whose Automation is `automationId`; `null` for a transactional or confirmation send                                                                                                                |
| `sendingDomain`       | string or `null`  | Domain of the effective From address                                                                                                                                                                                                           |
| `providerMessageId`   | string or `null`  | The provider's id for the accepted message                                                                                                                                                                                                     |
| `claimedAt`           | time              | When the send was claimed, before the provider was called                                                                                                                                                                                      |
| `sentAt`              | time or `null`    | When the provider accepted the message                                                                                                                                                                                                         |
| `deliveredAt`         | time or `null`    | When the provider first reported the message delivered                                                                                                                                                                                         |
| `bouncedAt`           | time or `null`    | When the provider first reported the message bounced                                                                                                                                                                                           |
| `undeliveredAt`       | time or `null`    | When the provider reported the message undelivered (SMS); a message delivered first is never undelivered after                                                                                                                                 |
| `undeliveredCode`     | string or `null`  | The provider's error code of the undelivered report (Twilio's ErrorCode)                                                                                                                                                                       |
| `complainedAt`        | time or `null`    | When the provider first reported a spam complaint about the message                                                                                                                                                                            |
| `openedAt`            | time or `null`    | When the recipient first opened the message (a person, not a mail client)                                                                                                                                                                      |
| `clickedAt`           | time or `null`    | When the recipient first clicked a link of the message (a person, not a mail client)                                                                                                                                                           |
| `captured`            | boolean           | True when the message went through a Test inbox: captured, not delivered                                                                                                                                                                       |
| `tracked`             | boolean           | Whether the message went out tracked (ADR 0120): an open pixel and tracked links; false for a message no render decided (skipped before its render, or not rendered yet). A message is tracked while this holds and no withdrawal is recorded. |
| `trackingDecidedAt`   | time or `null`    | When a render decided whether the message goes out tracked; null for a message no render decided, and for one sent before the moment was recorded, which went out tracked.                                                                     |
| `trackingWithdrawnAt` | time or `null`    | When the message's tracking was withdrawn (a refusal of its Destination, or the Workspace's default turned to `dont_track`); `null` while it was not. Once set it never clears.                                                                |
| `createdAt`           | time              | Creation timestamp                                                                                                                                                                                                                             |
| `updatedAt`           | time              | Last change timestamp: the cursor column and the version of the row                                                                                                                                                                            |

### Contacts

| Column         | Type             | Meaning                                                                                    |
| -------------- | ---------------- | ------------------------------------------------------------------------------------------ |
| `id`           | id               | Unique identifier                                                                          |
| `subjectId`    | string or `null` | The customer's own user id; `null` when the Contact has none                               |
| `email`        | string or `null` | Email address; `null` for an anonymous Contact                                             |
| `phone`        | string or `null` | Phone number; `null` when the Contact has none                                             |
| `firstName`    | string or `null` | First name                                                                                 |
| `lastName`     | string or `null` | Last name                                                                                  |
| `timeZone`     | string or `null` | IANA time zone identifier                                                                  |
| `country`      | string or `null` | ISO 3166-1 alpha-2 country code                                                            |
| `locale`       | string or `null` | BCP 47 language tag                                                                        |
| `birthday`     | date or `null`   | Date of birth                                                                              |
| `city`         | string or `null` | City                                                                                       |
| `avatar`       | string or `null` | https URL of the contact's photo                                                           |
| `customFields` | JSON object      | Custom field values keyed by the field's machine key, as one JSON column                   |
| `tags`         | array of string  | Names of the Tags the Contact has, ordered by name                                         |
| `createdAt`    | time             | Creation timestamp                                                                         |
| `updatedAt`    | time             | Last change timestamp, a Tag change included: the cursor column and the version of the row |

### Erasures

A row is written once and never changes.

| Column       | Type             | Meaning                                                                                                                           |
| ------------ | ---------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `id`         | id               | Unique identifier                                                                                                                 |
| `contactId`  | id or `null`     | The erased Contact; `null` when the Erasure named an address or an anonymous Visitor with no Contact                              |
| `subjectId`  | string           | The customer's own id for the person (the Contact's `subjectId`, or its Sphericon id when it had none); empty when there was none |
| `visitors`   | array of object  | The anonymous devices erased with the Contact, each `{ "visitorId", "namespace" }` with the namespace its id is in (`tracker`, `segment` or `rudderstack`) |
| `emailHash`  | string or `null` | SHA-256, as lowercase hex, of the lowercased email address; `null` when there was none                                            |
| `phoneHash`  | string or `null` | SHA-256, as lowercase hex, of the phone number; `null` when there was none                                                        |
| `erasedAt`   | time             | When the Erasure happened                                                                                                         |
| `createdAt`  | time             | Creation timestamp                                                                                                                |
| `updatedAt`  | time             | Last change timestamp: the cursor column and the version of the row                                                               |

### Audit

Audit entries are append-only, so a row is delivered once (apart from overlap re-reads). A Staff
member's entry shows as `staff` with the name "Sphericon staff" and no id, as on every read
surface. This stream is for a machine: oldest first, with a cursor. The Audit log list in the app
is for a person.

| Column                 | Type             | Meaning                                                                                                                                                     |
| ---------------------- | ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`                   | id               | Unique identifier                                                                                                                                           |
| `occurredAt`           | time             | When the change happened                                                                                                                                    |
| `actorKind`            | string           | Who did it: `user`, `api_token`, `staff` or `system`                                                                                                        |
| `actorId`              | string or `null` | The actor's id; `null` for the system and for Staff                                                                                                         |
| `actorName`            | string or `null` | Display name of the actor when the entry was written                                                                                                        |
| `credentialKind`       | string or `null` | What the actor acted with: `session`, `personal_token`, `agent_connection` or `api_token`; `null` for the system, Staff and work the server does for a User |
| `credentialTokenId`    | string or `null` | The id of the token the actor acted with; `null` for a session                                                                                              |
| `credentialTokenName`  | string or `null` | Name of that token when the entry was written                                                                                                               |
| `credentialClientName` | string or `null` | An Agent connection's client name, as the client declared it when the entry was written                                                                     |
| `credentialClientHost` | string or `null` | The host of an Agent connection client's id, known only when that id is the URL of a Client ID Metadata Document                                            |
| `action`               | string           | What was done                                                                                                                                               |
| `targetType`           | string           | What it was done to                                                                                                                                         |
| `targetId`             | string or `null` | The target's id                                                                                                                                             |
| `targetName`           | string or `null` | The target's name when the entry was written; `null` for a Contact                                                                                          |
| `diff`                 | JSON object      | Before/after of the changed fields as one JSON column; secrets appear as changed only                                                                       |
| `requestId`            | string or `null` | Request id of the change                                                                                                                                    |
| `ip`                   | string or `null` | Client address of the change                                                                                                                                |
| `userAgent`            | string or `null` | Client user agent of the change                                                                                                                             |
| `createdAt`            | time             | Creation timestamp                                                                                                                                          |
| `updatedAt`            | time             | Last change timestamp: the cursor column                                                                                                                    |

## ClickHouse: tables

One table per stream, with the engine `ReplacingMergeTree(updatedAt)` ordered by `id`: when two
rows have the same `id`, a merge keeps the one with the newest `updatedAt`. Merges run in the
background, so read with `FINAL` to see only the newest version at any moment. This DDL and the
loader below were run against ClickHouse 26.11.

JSON columns (`properties`, `customFields`, `diff`) are `String`: load them with
`input_format_json_read_objects_as_strings` and read them with `JSONExtract*`. Timestamps are
ISO 8601 with a `Z`, which ClickHouse reads with `date_time_input_format = 'best_effort'`. Ids are
opaque strings, so they load into `String` columns.

```sql
CREATE DATABASE IF NOT EXISTS sphericon;

CREATE TABLE sphericon.events
(
    id         String,
    action     String,
    properties String,
    contactId  Nullable(String),
    visitorId  Nullable(String),
    visitorNamespace LowCardinality(Nullable(String)),
    subjectId  String,
    email      Nullable(String),
    phone      Nullable(String),
    occurredAt DateTime64(6, 'UTC'),
    createdAt  DateTime64(6, 'UTC'),
    updatedAt  DateTime64(6, 'UTC')
)
ENGINE = ReplacingMergeTree(updatedAt)
ORDER BY id;

CREATE TABLE sphericon.messages
(
    id                  String,
    kind                LowCardinality(String),
    channel             LowCardinality(String),
    destination         Nullable(String),
    deliveryState       LowCardinality(String),
    skippedReason       Nullable(String),
    failure             Nullable(String),
    contactId           Nullable(String),
    broadcastId         Nullable(String),
    automationId        Nullable(String),
    automationRunId     Nullable(String),
    automationVersion   Nullable(Int32),
    automationStepId    Nullable(String),
    integrationId       Nullable(String),
    templateId          Nullable(String),
    sendingSource       Nullable(String),
    sendingDomain       Nullable(String),
    providerMessageId   Nullable(String),
    claimedAt           DateTime64(6, 'UTC'),
    sentAt              Nullable(DateTime64(6, 'UTC')),
    deliveredAt         Nullable(DateTime64(6, 'UTC')),
    bouncedAt           Nullable(DateTime64(6, 'UTC')),
    undeliveredAt       Nullable(DateTime64(6, 'UTC')),
    undeliveredCode     Nullable(String),
    complainedAt        Nullable(DateTime64(6, 'UTC')),
    openedAt            Nullable(DateTime64(6, 'UTC')),
    clickedAt           Nullable(DateTime64(6, 'UTC')),
    captured            Bool,
    tracked             Bool,
    trackingDecidedAt   Nullable(DateTime64(6, 'UTC')),
    trackingWithdrawnAt Nullable(DateTime64(6, 'UTC')),
    createdAt           DateTime64(6, 'UTC'),
    updatedAt           DateTime64(6, 'UTC')
)
ENGINE = ReplacingMergeTree(updatedAt)
ORDER BY id;

CREATE TABLE sphericon.contacts
(
    id           String,
    subjectId    Nullable(String),
    email        Nullable(String),
    phone        Nullable(String),
    firstName    Nullable(String),
    lastName     Nullable(String),
    timeZone     Nullable(String),
    country      Nullable(String),
    locale       Nullable(String),
    birthday     Nullable(Date),
    city         Nullable(String),
    avatar       Nullable(String),
    customFields String,
    tags         Array(String),
    createdAt    DateTime64(6, 'UTC'),
    updatedAt    DateTime64(6, 'UTC')
)
ENGINE = ReplacingMergeTree(updatedAt)
ORDER BY id;

CREATE TABLE sphericon.erasures
(
    id         String,
    contactId  Nullable(String),
    subjectId  String,
    visitors   Array(Tuple(visitorId String, namespace String)),
    emailHash  Nullable(String),
    phoneHash  Nullable(String),
    erasedAt   DateTime64(6, 'UTC'),
    createdAt  DateTime64(6, 'UTC'),
    updatedAt  DateTime64(6, 'UTC')
)
ENGINE = ReplacingMergeTree(updatedAt)
ORDER BY id;

CREATE TABLE sphericon.audit
(
    id                   String,
    occurredAt           DateTime64(6, 'UTC'),
    actorKind            LowCardinality(String),
    actorId              Nullable(String),
    actorName            Nullable(String),
    credentialKind       Nullable(String),
    credentialTokenId    Nullable(String),
    credentialTokenName  Nullable(String),
    credentialClientName Nullable(String),
    credentialClientHost Nullable(String),
    action               String,
    targetType           String,
    targetId             Nullable(String),
    targetName           Nullable(String),
    diff                 String,
    requestId            Nullable(String),
    ip                   Nullable(String),
    userAgent            Nullable(String),
    createdAt            DateTime64(6, 'UTC'),
    updatedAt            DateTime64(6, 'UTC')
)
ENGINE = ReplacingMergeTree(updatedAt)
ORDER BY id;
```

Read the current version of every row with `FINAL`:

```sql
SELECT action, count() FROM sphericon.events FINAL GROUP BY action;
```

## ClickHouse: loading a stream

The page body is `JSONEachRow`, so a page goes to ClickHouse unchanged as the body of an
`INSERT`. This script (Python 3, standard library only) copies one stream: it pages until an
empty page, inserts each page, and keeps the checkpoints that give it the 10 minute overlap on the
next run. Run it on a schedule (every minute is fine) for each of `events`, `messages`,
`contacts`, `erasures` and `audit`.

```python
#!/usr/bin/env python3
"""Copy one Sphericon Export stream into ClickHouse: sync_stream.py events"""

import json
import os
import sys
import urllib.parse
import urllib.request
from datetime import datetime, timedelta

API = os.environ["SPHERICON_API"]  # for example https://sphericon.example.com/api
TOKEN = os.environ["SPHERICON_TOKEN"]  # an API token with the export:read scope
CLICKHOUSE = os.environ.get("CLICKHOUSE_URL", "http://localhost:8123")
OVERLAP = timedelta(minutes=10)  # at least 10 minutes; longer is safer


def when(text):
    return datetime.fromisoformat(text.replace("Z", "+00:00"))


def start_cursor(checkpoints):
    """The newest checkpoint at least OVERLAP behind the newest row seen, or the beginning."""
    if not checkpoints:
        return "", []
    limit = when(checkpoints[-1][0]) - OVERLAP
    older = [i for i, (updatedAt, _) in enumerate(checkpoints) if when(updatedAt) <= limit]
    if not older:
        return "", checkpoints
    return checkpoints[older[-1]][1], checkpoints[older[-1]:]


def insert(stream, body):
    query = f"INSERT INTO sphericon.{stream} SETTINGS date_time_input_format='best_effort', " \
            "input_format_json_read_objects_as_strings=1 FORMAT JSONEachRow"
    url = f"{CLICKHOUSE}/?query={urllib.parse.quote(query)}"
    urllib.request.urlopen(urllib.request.Request(url, data=body)).read()


def sync(stream):
    path = f"cursor-{stream}.json"
    # Each checkpoint is [updatedAt of the last row of a page, the cursor after that page].
    checkpoints = json.load(open(path)) if os.path.exists(path) else []
    cursor, checkpoints = start_cursor(checkpoints)
    while True:
        url = f"{API}/export/{stream}?limit=10000&cursor={urllib.parse.quote(cursor)}"
        request = urllib.request.Request(url, headers={"Authorization": f"Bearer {TOKEN}"})
        with urllib.request.urlopen(request) as response:
            body = response.read()
            cursor = response.headers["X-Next-Cursor"]
        if not body:  # an empty page hands back the cursor it was given
            break
        insert(stream, body)
        checkpoints.append([json.loads(body.splitlines()[-1])["updatedAt"], cursor])
        json.dump(checkpoints, open(path, "w"))


if __name__ == "__main__":
    sync(sys.argv[1])
```

On the first run there is no checkpoint, so it reads from the beginning (a back-fill, or a
re-seed after you emptied the tables). On later runs it starts from the newest checkpoint that is
at least 10 minutes older than the newest row it has read, so a row that committed late is read
too, and the rows it reads twice collapse in `ReplacingMergeTree`.

### Applying the Erasures

Run this after the five streams have loaded. It deletes by every key an Erasure row carries, and
it is safe to run again. Note the `subjectId != ''` guard: anonymous Events have an empty
`subjectId`, and without the guard an address-only Erasure would delete all of them.

```sql
DELETE FROM sphericon.events WHERE
    contactId IN (SELECT contactId FROM sphericon.erasures FINAL WHERE contactId IS NOT NULL)
    OR (subjectId != '' AND subjectId IN (SELECT subjectId FROM sphericon.erasures FINAL))
    OR (visitorId, visitorNamespace) IN (SELECT v.visitorId, v.namespace FROM sphericon.erasures FINAL ARRAY JOIN visitors AS v);

DELETE FROM sphericon.contacts WHERE
    id IN (SELECT contactId FROM sphericon.erasures FINAL WHERE contactId IS NOT NULL)
    OR lower(hex(SHA256(lower(email)))) IN (SELECT emailHash FROM sphericon.erasures FINAL WHERE emailHash IS NOT NULL)
    OR lower(hex(SHA256(phone))) IN (SELECT phoneHash FROM sphericon.erasures FINAL WHERE phoneHash IS NOT NULL);

DELETE FROM sphericon.messages WHERE
    contactId IN (SELECT contactId FROM sphericon.erasures FINAL WHERE contactId IS NOT NULL)
    OR lower(hex(SHA256(lower(destination)))) IN (SELECT emailHash FROM sphericon.erasures FINAL WHERE emailHash IS NOT NULL);
```
