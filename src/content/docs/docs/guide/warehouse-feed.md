---
title: "Warehouse feed"
---

A Warehouse feed keeps a copy of a workspace's data in a database of your own: its events, contacts and orders,
as ordinary tables. Use it to write your own reports in SQL or a BI tool, and to join what Sphericon knows with the
data of your product.

A feed writes to [ClickHouse](/docs/integrations/clickhouse). That page takes you from an empty server to the
first row. This one says what the feed copies, how it goes on, and what every table and column holds.

A feed is not a backup, and its data is as old as the last load. To react to an event at once, use
[webhooks](/docs/guide/webhooks).

## What is copied

| Table                                   | What it holds                                                              |
| --------------------------------------- | -------------------------------------------------------------------------- |
| [`events`](#events)                     | Everything that happened: what Sphericon recorded and the events you sent  |
| [`contacts`](#contacts)                 | The people of the workspace as they are now, with custom fields and tags   |
| [`orders`](#orders)                     | Orders, and the broadcast or automation each is credited to                |
| [`order_movements`](#order_movements)   | The amounts of those orders: revenue is their sum                          |
| [`broadcasts`](#broadcasts), [`automations`](#automations), [`tags`](#tags) | The names of what the other tables refer to by id |

Beside the tables there is a [view for each event that Sphericon records](#the-views), such as `message_clicked`,
with the properties of the event as ordinary columns.

These are not copied:

- **The body of a sent message.** The text a person sent to you is copied, cut at 1 KiB.
- **Whether a person is subscribed now.** `contacts` does not say it. Unsubscribes and returns are there as events.
- **What a [Test inbox](/docs/guide/sending#test-inbox) captured.** Those messages reached nobody.
- **The address or phone number in an event of Sphericon's own**, and what a mail server answered in its own words.
  Email addresses and phone numbers are in `contacts`. The properties of events you send are copied whole, so an
  address you put there is copied too.

The copy holds personal data. Give access to it as you would to your customer database.

## Turn it on

Only owners and admins can do this; every member can see how the feed is doing.

1. Connect the database, as [its page](/docs/integrations/clickhouse) says.
2. In Sphericon, open **Settings → Integrations** and open the connection.
3. Under **Warehouse feed**, choose the **Load interval** and **Turn on**.

The first load begins at once and sends the whole history. Each table loads on its own, so `tags` can be complete
while `events` is still **Loading**. The connection's page shows, for each table, how many rows were sent and up to
which moment it has everything.

## Loads

After the first load, each load sends what is new or changed and takes out what was deleted. The interval is from 30 minutes
to 24 hours, 3 hours by default, and counts from the end of the load before. **Load now** does not wait for it.

**Pause** lets a load under way finish and starts no other. **Resume** goes on from there: nothing is lost in between.

**Turn off** ends the feed and leaves the tables in your database as they are. Turned on again, the feed sends the
whole history into the same tables.

### Everything is loaded again

A load of everything again puts the whole history into new tables beside the present ones and then
swaps them. Until then the present tables stay readable, without updates, and the database needs room for both copies.

You start one yourself with **Start over**, in the menu of the feed. The feed starts one by itself:

- after it stood still for about a month, whether paused, failing or off: Sphericon remembers what was deleted for 30 days,
  and after that cannot say what to take out of your tables;
- after the database of the Sphericon Instance was restored or moved.

Materialized views of your own are not filled by such a load: see
[the ClickHouse page](/docs/integrations/clickhouse#materialized-views).

### If a load fails

A failed load is tried again after 5 minutes, then after longer and longer pauses, up to the interval. The other
tables go on. After 3 hours of failures the feed is listed in **Needs attention**.

A failure that only you can mend stops the table at once, and is listed there too:

| What the connection's page says                                        | What to do                                                                       |
| ---------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| **The database rejected the credentials**                              | The user or the password was changed. Enter the new ones                         |
| **The database user lacks a permission**                               | Grant the rights that the database's page lists                                  |
| **The database has a table with this name that the feed did not create** | Connect a database made for the feed alone                                     |
| **The database no longer accepts the saved settings**                  | Check the host, the port, the database and the certificate                       |

Once the cause is gone, choose **Edit connection**, enter the credentials again and save, also when they are the same. The
load goes on from where it stopped.

## Queries to start from

These are written for ClickHouse and run in the feed's database. Times are in UTC.

**Revenue by day.** A refund is a negative amount, so the sum is what is left after refunds. Keep currencies apart:

```sql
SELECT toDate(occurred_at) AS day, currency, sum(amount) AS revenue
FROM order_movements
GROUP BY day, currency
ORDER BY day, currency;
```

**People who clicked, by broadcast:**

```sql
SELECT broadcasts.name AS broadcast, uniqExact(message_clicked.contact_id) AS people
FROM message_clicked
JOIN broadcasts ON broadcasts.id = message_clicked.broadcast_id
GROUP BY broadcasts.id, broadcasts.name
ORDER BY people DESC, broadcast;
```

**What people did after a click.** Everything recorded within 7 days after a person's first click in broadcast 42:

```sql
WITH clicks AS (
    SELECT contact_id, min(occurred_at) AS clicked_at
    FROM message_clicked
    WHERE broadcast_id = 42 AND contact_id IS NOT NULL
    GROUP BY contact_id
)
SELECT events.action AS action, uniqExact(events.contact_id) AS people
FROM events
JOIN clicks ON clicks.contact_id = events.contact_id
WHERE events.occurred_at > clicks.clicked_at
  AND events.occurred_at <= clicks.clicked_at + INTERVAL 7 DAY
  AND NOT events.machine
GROUP BY action
ORDER BY people DESC, action;
```

**One person's history:**

```sql
SELECT occurred_at, action, channel, properties
FROM events FINAL
WHERE contact_id = (SELECT id FROM contacts WHERE email = 'ada@example.com')
ORDER BY occurred_at;
```

**Your own users.** `subject_id` is the id you gave the person in Sphericon, so it joins a contact with your user.
Here `app.users` is a table of yours with the columns `id` and `plan`, and the query counts the people of each plan who
clicked:

```sql
SELECT users.plan AS plan, uniqExact(contacts.id) AS people
FROM app.users AS users
JOIN contacts ON contacts.subject_id = toString(users.id)
JOIN message_clicked ON message_clicked.contact_id = contacts.id
GROUP BY plan
ORDER BY people DESC, plan;
```

**A view for an event of your own.** Your events have no view, as only you know their properties. Make one, in another
database than the feed's. For an event `Trial Started` with the properties `plan` and `seats`:

```sql
CREATE DATABASE IF NOT EXISTS reports;

CREATE VIEW reports.trial_started AS
SELECT id, occurred_at, contact_id,
       properties.plan::Nullable(String) AS plan,
       properties.seats::Nullable(Float64) AS seats
FROM feed.events
WHERE action = 'Trial Started';
```

Whoever reads it needs `SELECT` on `reports` and on `feed`. Why a number is read this way is told in [Numbers in JSON](/docs/integrations/clickhouse#numbers-in-json).

## Opens and clicks made by software

Mail scanners and privacy proxies open messages and follow links without a person. Sphericon records these too, and marks
them. In the table `events` they have `machine` set to true; add `NOT machine` to a query that counts people. The views
`email_opened` and `message_clicked` leave them out, so a count there agrees with the figures in Sphericon.

## When a person is erased

After an [erasure](/docs/guide/gdpr) in Sphericon, the next load takes the person out of the copy: the row in `contacts`
and every event and order that carried their id. The events and orders that Sphericon keeps without the person then
arrive again with an empty `contact_id`, so revenue and sending figures stay right.

- **A feed that does not load does not erase.** While it is paused, failing or off, the person stays in the copy.
  After an erasure, look at when the tables were last loaded, or choose **Load now**. If you turned the feed off for
  good, delete its tables.
- **What you made from the copy is yours to clean:** backups, your own tables and materialized views, exported files.
  The [`contact.erased` webhook](/docs/guide/gdpr#downstream-cleanup-the-contacterased-webhook) names the person to look for.
- A database can keep the bytes of a deleted row on the disk for some time after no query finds it: see
  [the ClickHouse page](/docs/integrations/clickhouse#erased-people).

## The tables

The names and columns are the same in every database, and the types here are general ones; the page of the database says which
of its types each becomes. "Can be empty" is `NULL` in SQL.

Every row has an `id`, which is its key, and a `version`, which grows with each change of the row. The number itself has
no other meaning.

### `events`

| Column          | Type                  | What it holds                                                                                   |
| --------------- | --------------------- | ----------------------------------------------------------------------------------------------- |
| `id`            | integer               | The event                                                                                       |
| `version`       | integer               | Grows with each change of the row                                                               |
| `action`        | text                  | What happened: `message.clicked`, or the name you sent, such as `Order Completed` or `page_view` |
| `occurred_at`   | time                  | When it happened                                                                                |
| `contact_id`    | integer, can be empty | The person, `id` in `contacts`. Empty for a visitor nobody knows yet and for an erased person   |
| `broadcast_id`  | integer, can be empty | The broadcast it belongs to, `id` in `broadcasts`                                               |
| `automation_id` | integer, can be empty | The automation it belongs to, `id` in `automations`                                             |
| `channel`       | text, can be empty    | The channel of the message, such as `email` or `sms`                                            |
| `machine`       | boolean               | True for an open or a click made by software                                                    |
| `properties`    | JSON                  | Everything else about the event, `{}` when there is nothing. Sphericon's own keys are in camel case: `outboundMessageId` here is `outbound_message_id` in a view |

An event with no `contact_id` gets one when the visitor becomes known.

### `contacts`

| Column          | Type               | What it holds                                                                                                          |
| --------------- | ------------------ | ---------------------------------------------------------------------------------------------------------------------- |
| `id`            | integer            | The contact                                                                                                            |
| `version`       | integer            | Grows with each change of the row                                                                                      |
| `created_at`    | time               | When the contact was created                                                                                           |
| `subject_id`    | text, can be empty | Your own id of the person                                                                                              |
| `email`         | text, can be empty | The email address                                                                                                      |
| `phone`         | text, can be empty | The phone number                                                                                                       |
| `first_name`    | text, can be empty | The first name                                                                                                         |
| `last_name`     | text, can be empty | The last name                                                                                                          |
| `time_zone`     | text, can be empty | The time zone, such as `Europe/Berlin`                                                                                 |
| `country`       | text, can be empty | The country as two capital letters (ISO 3166-1), such as `DE`                                                          |
| `locale`        | text, can be empty | The language (BCP 47), such as `en` or `pt-BR`                                                                         |
| `birthday`      | date, can be empty | The date of birth                                                                                                      |
| `city`          | text, can be empty | The city                                                                                                               |
| `avatar`        | text, can be empty | The address of the person's photo                                                                                      |
| `source`        | text               | How the contact came to be: `manual`, `api`, `tracker`, `import`, `instance`, `event_source`, `onsite_form` or `data_source` |
| `custom_fields` | JSON               | Custom fields by their keys, `{}` when there are none                                                                  |
| `tag_ids`       | list of integers   | The tags the person has, `id` in `tags`                                                                                |

### `orders`

An order has no amount here: add up its rows in `order_movements`.

| Column              | Type                  | What it holds                                                                                   |
| ------------------- | --------------------- | ----------------------------------------------------------------------------------------------- |
| `id`                | integer               | The order                                                                                       |
| `version`           | integer               | Grows with each change of the row                                                               |
| `external_id`       | text                  | The id the order has in your shop                                                               |
| `contact_id`        | integer, can be empty | The person, `id` in `contacts`. Empty when nobody is known and for an erased person             |
| `currency`          | text                  | The currency (ISO 4217), such as `EUR`                                                          |
| `lines`             | list of JSON          | The goods of the order                                                                          |
| `broadcast_id`      | integer, can be empty | The broadcast the order is credited to                                                          |
| `automation_id`     | integer, can be empty | The automation the order is credited to. An order is credited to one of the two at most         |
| `credited_channel`  | text, can be empty    | The channel of the click that earned the order                                                  |
| `credited_click_at` | time, can be empty    | When that click was made                                                                        |

### `order_movements`

| Column        | Type    | What it holds                                                                     |
| ------------- | ------- | --------------------------------------------------------------------------------- |
| `id`          | integer | The movement                                                                      |
| `version`     | integer | Grows with each change of the row                                                 |
| `order_id`    | integer | The order, `id` in `orders`, not the id of your shop                              |
| `kind`        | text    | `completed`, `updated`, `refunded` or `cancelled`                                 |
| `currency`    | text    | The currency (ISO 4217)                                                           |
| `amount`      | decimal | By how much the revenue changed, in the main unit of the currency: `-12.50` for a refund of 12.50 |
| `occurred_at` | time    | When it happened                                                                  |

### `broadcasts`

| Column    | Type    | What it holds                     |
| --------- | ------- | --------------------------------- |
| `id`      | integer | The broadcast                     |
| `version` | integer | Grows with each change of the row |
| `name`    | text    | Its name in Sphericon now         |

### `automations`

| Column    | Type    | What it holds                     |
| --------- | ------- | --------------------------------- |
| `id`      | integer | The automation                    |
| `version` | integer | Grows with each change of the row |
| `name`    | text    | Its name in Sphericon now         |

### `tags`

| Column    | Type    | What it holds                     |
| --------- | ------- | --------------------------------- |
| `id`      | integer | The tag                           |
| `version` | integer | Grows with each change of the row |
| `name`    | text    | Its name in Sphericon now         |

## The views

One for each event that Sphericon records. The name is that of the event with `_` for the dot: `message_clicked` shows the
rows of `events` whose `action` is `message.clicked`. Besides the columns below, each has
[the six that every view has](#columns-that-every-view-has).

| View | When | Its own columns |
| --- | --- | --- |
| `contact_created` | A contact was created | `source` |
| `contact_tagged` | A contact got a tag | `tag` |
| `contact_untagged` | A contact lost a tag | `tag` |
| `contact_field_changed` | A field of a contact changed | `core_field`, `custom_field_key`, `field_kind`, `new_value`, `operation` |
| `contact_erased` | A contact was erased. It does not say who | `identifier_kind`, `requester_id`, `requester_kind` |
| `contact_consent_superseded` | News of a consent arrived that was older than what is known. It changed nothing | `integration_id`, `observation`, `provenance`, `scope`, `via` |
| `contact_opt_outs_carried` | A contact's email or phone changed, and the opt-outs of the old one were recorded for the new one | `sources`, `via` |
| `message_clicked` | A person clicked a tracked link in a message | `automation_step_id`, `automation_version`, `enrollment_id`, `integration_id`, `outbound_message_id`, `provider_message_id`, `sending_domain`, `sending_source`, `surface`, `url` |
| `message_sent` | The provider accepted a message | `automation_step_id`, `automation_version`, `captured`, `enrollment_id`, `integration_id`, `outbound_message_id`, `provider_message_id`, `reason`, `sending_domain`, `sending_source`, `surface` |
| `message_skipped` | A message was not sent, on purpose | `automation_step_id`, `automation_version`, `captured`, `enrollment_id`, `integration_id`, `outbound_message_id`, `provider_message_id`, `reason`, `sending_domain`, `sending_source`, `surface` |
| `message_failed` | A message failed for good | `automation_step_id`, `automation_version`, `captured`, `enrollment_id`, `integration_id`, `outbound_message_id`, `provider_message_id`, `reason`, `sending_domain`, `sending_source`, `surface` |
| `message_unconfirmed` | The provider may have accepted a message, but its answer is unknown | `automation_step_id`, `automation_version`, `captured`, `enrollment_id`, `integration_id`, `outbound_message_id`, `provider_message_id`, `reason`, `sending_domain`, `sending_source`, `surface` |
| `message_delivered` | The provider reported a message delivered | `automation_step_id`, `automation_version`, `bounce_kind`, `captured`, `enrollment_id`, `error_code`, `integration_id`, `outbound_message_id`, `provider`, `provider_message_id`, `sending_domain`, `sending_source`, `status_code`, `surface` |
| `message_undelivered` | The provider reported that a message did not reach the person | `automation_step_id`, `automation_version`, `bounce_kind`, `captured`, `enrollment_id`, `error_code`, `integration_id`, `outbound_message_id`, `provider`, `provider_message_id`, `reason`, `sending_domain`, `sending_source`, `status_code`, `surface` |
| `email_delayed` | The recipient's server deferred an email | `automation_step_id`, `automation_version`, `bounce_kind`, `captured`, `enrollment_id`, `outbound_message_id`, `provider`, `provider_message_id`, `sending_domain`, `sending_source`, `status_code`, `surface` |
| `email_dropped` | The provider dropped an email without sending it | `automation_step_id`, `automation_version`, `bounce_kind`, `captured`, `enrollment_id`, `outbound_message_id`, `provider`, `provider_message_id`, `sending_domain`, `sending_source`, `status_code`, `surface` |
| `email_opened` | A person opened an email | `automation_step_id`, `automation_version`, `captured`, `outbound_message_id`, `provider_message_id`, `sending_domain`, `sending_source`, `surface`, `url`, `via` |
| `email_unsubscribed` | A person unsubscribed from email | `outbound_message_id`, `scope`, `sending_source`, `topic_id`, `via` |
| `email_bounced` | An email bounced | `automation_step_id`, `automation_version`, `bounce_kind`, `captured`, `enrollment_id`, `outbound_message_id`, `provider`, `provider_message_id`, `sending_domain`, `sending_source`, `status_code`, `surface` |
| `email_complained` | A person reported an email as spam | `automation_step_id`, `automation_version`, `bounce_kind`, `captured`, `enrollment_id`, `outbound_message_id`, `provider`, `provider_message_id`, `sending_domain`, `sending_source`, `status_code`, `surface` |
| `email_confirmed` | A person confirmed their address for marketing | `brand`, `captured`, `ip`, `provenance`, `source`, `via`, `wording` |
| `email_engagement_tracking_granted` | A person allowed tracking of opens and clicks in email | `captured`, `provenance` |
| `email_engagement_tracking_denied` | A person refused tracking of opens and clicks in email | `captured`, `provenance` |
| `email_resubscribed` | A person returned to email after an unsubscribe | `captured`, `source`, `topic_id`, `via` |
| `sms_received` | A person sent you a text | `integration_id`, `text` |
| `sms_confirmed` | A person confirmed their number for marketing texts | `brand`, `lifted_refusal`, `provenance`, `source`, `wording` |
| `sms_unsubscribed` | A person stopped marketing texts | `via` |
| `sms_engagement_tracking_granted` | A person allowed tracking of opens and clicks in texts | `captured`, `provenance` |
| `sms_engagement_tracking_denied` | A person refused tracking of opens and clicks in texts | `captured`, `provenance` |
| `whatsapp_received` | A person wrote to you in WhatsApp | `integration_id`, `text` |
| `whatsapp_read` | A person read a WhatsApp message | `automation_step_id`, `automation_version`, `enrollment_id`, `integration_id`, `outbound_message_id`, `provider_message_id`, `sending_source`, `surface` |
| `whatsapp_confirmed` | A person confirmed their number for WhatsApp marketing | `brand`, `lifted_refusal`, `provenance`, `source`, `wording` |
| `whatsapp_unsubscribed` | A person stopped WhatsApp marketing | `scope`, `via` |
| `whatsapp_resubscribed` | A person returned to WhatsApp messages | `source`, `via` |
| `whatsapp_number_changed` | A person changed their WhatsApp number. The numbers are not copied | None |
| `whatsapp_engagement_tracking_granted` | A person allowed tracking of opens and clicks in WhatsApp | `captured`, `provenance` |
| `whatsapp_engagement_tracking_denied` | A person refused tracking of opens and clicks in WhatsApp | `captured`, `provenance` |
| `telegram_bound` | A Telegram chat was bound to a contact | `integration_id` |
| `telegram_unbound` | A Telegram chat left a contact | `integration_id`, `machine`, `via` |
| `telegram_received` | A person wrote to you in Telegram | `integration_id`, `text` |
| `telegram_unsubscribed` | A person stopped Telegram marketing | `integration_id`, `scope`, `via` |
| `telegram_resubscribed` | A person returned to Telegram messages | `integration_id`, `source`, `topic_id`, `via` |
| `telegram_engagement_tracking_granted` | A person allowed tracking of opens and clicks in Telegram | `captured`, `provenance` |
| `telegram_engagement_tracking_denied` | A person refused tracking of opens and clicks in Telegram | `captured`, `provenance` |
| `automation_enrolled` | A contact entered an automation | `automation_version`, `enrollment_id` |
| `automation_completed` | A contact went through it to the end | `automation_version`, `enrollment_id`, `step_id` |
| `automation_goal_reached` | A contact reached its goal | `automation_version`, `deciding_action`, `enrollment_id`, `step_id` |
| `automation_exited` | A contact left it early | `automation_version`, `deciding_action`, `enrollment_id`, `reason`, `step_id` |
| `automation_failed` | A run of it failed for a contact | `automation_version`, `enrollment_id`, `failure_kind`, `step_id` |
| `onsite_form_shown` | A visitor saw an on-site form | `device`, `form_id`, `form_name`, `step`, `version`, `version_id` |
| `onsite_form_closed` | A visitor closed it | `device`, `form_id`, `form_name`, `step`, `version`, `version_id` |
| `onsite_form_clicked` | A visitor clicked in it | `device`, `form_id`, `form_name`, `step`, `version`, `version_id` |
| `onsite_form_submitted` | A visitor submitted it | `device`, `form_id`, `form_name`, `step`, `version`, `version_id` |

### Columns that every view has

| Column          | Type                  | What it holds                         |
| --------------- | --------------------- | ------------------------------------- |
| `id`            | integer               | The event, `id` in `events`           |
| `occurred_at`   | time                  | When it happened                      |
| `contact_id`    | integer, can be empty | The person, `id` in `contacts`        |
| `broadcast_id`  | integer, can be empty | The broadcast, `id` in `broadcasts`   |
| `automation_id` | integer, can be empty | The automation, `id` in `automations` |
| `channel`       | text, can be empty    | The channel                           |

### Columns of the views

Each of them can be empty: an event has only the properties that apply to it. Sphericon may record a new value in any of the
columns with a list of words, so let a report show a word it does not know.

| Column | Type | What it holds |
| --- | --- | --- |
| `automation_step_id` | text | The step of the automation that sent the message |
| `automation_version` | integer | The version of the automation |
| `bounce_kind` | text | `hard`, `soft`, or `sender` when the mail server refused the sender and not the address |
| `brand` | text | The brand that the proof of consent names |
| `captured` | boolean | False or empty in every row: what a Test inbox captured is not copied |
| `core_field` | text | Which of the ordinary fields changed |
| `custom_field_key` | text | Which custom field changed |
| `deciding_action` | text | The event that brought the person to the goal or out of the automation |
| `device` | text | `desktop` or `mobile` |
| `enrollment_id` | integer or text | The person's run through the automation. A text in the views `automation_…` and an integer in the others: cast one of them to join |
| `error_code` | text | The provider's own code of the failure |
| `failure_kind` | text | Why the run failed: `timeout`, `http_status`, `dns`, `tls`, `network` and the like |
| `field_kind` | text | `core` for an ordinary field, `custom` for a custom one |
| `form_id` | text | The on-site form |
| `form_name` | text | Its name |
| `identifier_kind` | text | What named the person to erase: `email`, `phone`, `user_id`, `contact_id` or `visitor_id` |
| `integration_id` | integer | The sender the message went through or came to |
| `ip` | text | The IP address the person confirmed from, kept as proof |
| `lifted_refusal` | boolean | True when the confirmation ended an earlier refusal |
| `machine` | boolean | True when Telegram no longer reaches the chat and nobody left it |
| `new_value` | text | The new value of the field |
| `observation` | text | What the late news said: a stop, a start, or tracking denied or granted |
| `operation` | text | `set` or `cleared` |
| `outbound_message_id` | integer | The message. It is the same in every event of one message, so join its sending, opens and clicks by it |
| `provenance` | text | How the consent was given: `double_opt_in`, `keyword`, `imported`, `grandfathered` or `carried` for a confirmation, `page`, `manual`, `imported` or `onsite_form` for tracking |
| `provider` | text | The provider that reported it |
| `provider_message_id` | text | The provider's own id of the message |
| `reason` | text | Why, in a word: `suppressed`, `frequency_cap` or `no_confirmation` for a message not sent, `configured` or `reply` for an exit from an automation, `dead_number` or `opted_out` for a message not delivered |
| `requester_id` | integer | The user or the API token that asked for the erasure |
| `requester_kind` | text | `user` or `api_token` |
| `scope` | text | What the person left: `everything`, `broadcasts`, `automation` or `topic` |
| `sending_domain` | text | The domain the email was sent from |
| `sending_source` | text | What the message belongs to and a person can leave by itself: `everything`, `broadcasts`, `automation` or `topic` |
| `source` | text | In `contact_created`, how the contact came to be, as in `contacts`. In a view of a confirmation, where the consent was collected. In a view of a return, what the person returned to, as in `scope` |
| `sources` | list of JSON | The kinds of sending whose opt-outs were carried over |
| `status_code` | text | The mail server's status code, such as `5.1.1` |
| `step` | text | The step of the form |
| `step_id` | text | The last step of the automation the person reached |
| `surface` | text | What sent the message: `broadcast`, `automation`, `transactional`, `confirmation`, `preference` or `test` |
| `tag` | text | The name the tag had |
| `text` | text | What the person wrote, cut at 1 KiB |
| `topic_id` | integer | The topic the person left or returned to |
| `url` | text | The link that was clicked. Empty in `email_opened` |
| `version` | integer | The version of the form. It is not the `version` of a row |
| `version_id` | text | The id of that version |
| `via` | text | How it came about: `link`, `one_click`, `keyword`, `button`, `manual`, `api` and the like. Empty in `email_opened` |
| `wording` | text | The words the person agreed to |
