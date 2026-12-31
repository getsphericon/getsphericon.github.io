---
title: "Segments"
---

A segment is a named, reusable rule that answers "which contacts match?". It is the one way to
choose who receives a broadcast.

## Build a rule

In **Segments**, combine conditions with all/any and nest groups where needed. A condition can
look at:

- **Attributes**: email, name, time zone, country, locale, city, birthday and the other core fields.
- **Custom fields**: any field your tracking or import created, with the operators its type
  supports: text is compared, a number is greater or less than a value, and a date is before or
  after a moment or within the last N days. A rule that names a field your workspace does not have is rejected when you save
  the segment.
- **Tags**: whether the contact has a tag or not. A tag name matches across Unicode forms and
  case: `VIP` and `vip`, or a composed and a decomposed accent, are one tag.
- **Sources**: what brought the contact first or last, such as an ad or a search. See
  [Find contacts by source](/docs/guide/contact-sources#find-contacts-by-source).
- **Events**: whether the contact did, or did not do, something, or did it at least or at most
  N times, optionally within the last N days. Because delivery facts are events, you can target on `email.opened` or `message.clicked`
  the same way. An open is a weak signal, so build on clicks where you can: see
  [Follow up on those who did not click](#follow-up-on-those-who-did-not-click).
- **Orders**: what the contact bought, read from their Orders rather than counted from order
  events (see [Orders and revenue](/docs/guide/tracking#orders-and-revenue)). Choose **Number of
  Orders** (at least or at most N), **Net revenue of Orders** (at least or at most an amount in one
  currency, nothing converted) or **Last Order placed** (before or after a moment, or within the
  last N days). The count and the revenue may be limited to the last N days, and any of the three
  to Orders with a line that matches a filter on its `product_id`, `sku`, `name`, `category`,
  `brand`, `variant`, `quantity` or `price`. A cancelled Order counts in none of them; a refunded
  one still counts as an Order, with its net revenue. "No Order in 90 days" is at most 0 Orders
  within 90 days. Revenue of Orders with a line for a product is the whole net revenue of those
  Orders, not the product's share, and an Order stored before lines were kept matches no line
  filter.

A live preview shows how many contacts match as you edit.

## Evaluated live

Membership is never stored. A segment is a query that runs when you preview it and when a
broadcast starts sending, so it reflects your data at that moment.

There is deliberately no list or "subscribed to X" group. Tags and custom fields describe a
contact; a segment decides who to target; and the opt-out rules described in
[Deliverability and consent](/docs/guide/deliverability) always subtract from the result.

## Segments through the API

A segment's `condition` is a group: `kind` `group`, a `combinator` (`and` or `or`), an optional
`not` and `entries`, each a test or a nested group, told apart by `kind`. An empty group matches
every contact, and a condition that names a property the API does not declare is refused with `400`.

| `kind`               | Tests                                    | Fields                                                                                  |
| -------------------- | ---------------------------------------- | --------------------------------------------------------------------------------------- |
| `attribute`          | A text attribute of the contact          | `attribute` (`email`, `phone`, `subject_id`, `first_name`, `last_name`, `time_zone`, `country`, `locale`, `city`) and a `test` |
| `birthday`           | The birthday                             | a `test` of the kind `moment` or `withinLast`                                           |
| `tag`                | Whether the contact has a tag            | `name`, `operator` (`has`, `doesNotHave`)                                               |
| `customField`        | A custom field of the workspace          | `key` and a `test`, of the kinds its type takes                                         |
| `channelState`       | The contact's state on a channel         | `channel`, `operator` (`is`, `isNot`), `states`                                         |
| `engagementTracking` | The engagement tracking consent          | `channel` and a `test`                                                                  |
| `source`             | The kind of the first or last source     | `position` (`first`, `last`) and a `test`                                               |
| `sourceDetail`       | A detail of the first or last source     | `position`, `detail` and a `test`; see [contact sources](/docs/guide/contact-sources#find-contacts-by-source) |
| `event`              | How many times the contact did something | `selection`, `operator` (`atLeast`, `atMost`), `times`, optional `withinDays` and `filter` |
| `order`              | The contact's Orders                     | a `test` with a `measure`: `count`, `revenue` or `last`                                 |
| `group`              | Nested entries                           | `combinator`, optional `not`, `entries`                                                 |

An `event` test's `selection` names what is counted: `{"kind":"customer","action":"signed_up"}` for
an action you send, or `{"kind":"system","action":"message.clicked","channels":["email"]}` for one
Sphericon records. Its `filter` is a group of tests of the one event.

An `order` test's `measure` is `count` (`operator`, `times`, optional `withinDays` and `line`),
`revenue` (`operator`, `amount` in the minor unit of its `currency`, optional `withinDays` and
`line`) or `last` (`when`, a `moment` or `withinLast` test, and optional `line`); `line` is a group
of tests over the line keys.

A `test` is told apart by its own `kind`: `text` (`operator` `eq`, `neq`, `contains` or
`beginsWith`, and a `value`), `presence` (`operator` `set` or `notSet`), `number` (`gt`, `gte`,
`lt` or `lte` and a `value`), `moment` (`before` or `after` a timestamp `at`) and `withinLast`
(`days`). Which tests a custom field takes depends on its type, and `GET /custom-fields` lists
them as `conditionTests`. "Did it" is `atLeast` 1 and "did not do it" is `atMost` 0. A date counts
only with a UTC offset, and a missing value makes a test false.

The preview takes a token with `segments:read` and `contacts:read`:

```sh
curl https://sphericon.example.com/api/segments/preview \
  -H "Authorization: Bearer $SPHERICON_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"condition":{"kind":"group","combinator":"and","entries":[
        {"kind":"customField","key":"plan","test":{"kind":"text","operator":"eq","value":"pro"}},
        {"kind":"event","selection":{"kind":"customer","action":"signed_up"},"operator":"atLeast","times":1,"withinDays":30}]}}'
```

The answer counts the contacts that match (`count`). Saving the segment is the same condition in
`POST /segments` with a `name`; changing it is a merge-patch `PATCH /segments/{id}` with
`If-Match`.

A Rule's condition and an Automation Branch's may hold an `order` test too. For an order event,
the Rules and Triggers it starts run after the Order is recorded, so "at least 2 Orders" on
`Order Completed` counts the Order that fired it.

## Follow up on those who did not click

To write again to the people a broadcast reached but who did not click it, save a segment of those
with at least one `message.delivered` from that broadcast and at most 0 `message.clicked` from it,
then send a new broadcast to the segment. The `sentBy` test in each filter names the broadcast by its
`id`, which `GET /broadcasts` lists. Here it is `42`, with a token with `segments:write`:

```sh
curl https://sphericon.example.com/api/segments \
  -H "Authorization: Bearer $SPHERICON_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Spring sale: no click","condition":{"kind":"group","combinator":"and","entries":[
        {"kind":"event","selection":{"kind":"system","action":"message.delivered","channels":["email"]},
         "operator":"atLeast","times":1,
         "filter":{"kind":"group","combinator":"and","entries":[{"kind":"sentBy","sender":"broadcast","id":"42"}]}},
        {"kind":"event","selection":{"kind":"system","action":"message.clicked","channels":["email"]},
         "operator":"atMost","times":0,
         "filter":{"kind":"group","combinator":"and","entries":[{"kind":"sentBy","sender":"broadcast","id":"42"}]}}]}}'
```

`message.delivered` comes from your provider's delivery reports. If your integration has none, count
`message.sent` instead. The segment is read when the follow-up starts sending, so give people time to
click first.

- **Clicks, not opens.** A mail client's privacy proxy loads the tracking pixel without the person,
  a client that blocks images never reports an open, and a message sent untracked has none. So a
  report gives every open figure with `confidence: low`, and counts the messages opened by software
  apart, in `machineOpenedCount`. A click needs a person's act, and one made by software is not
  counted.
- **An ordinary broadcast.** The follow-up passes every check a broadcast passes, a frequency cap
  included, so it never mails anyone more than any other send could.
- **Recipients who refused tracking** are neither clickers nor non-clickers. Whether they clicked is
  unknown, so they are not in the segment and do not get the follow-up.
