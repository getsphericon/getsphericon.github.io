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
- **Tags**: whether the contact has a tag or not.
- **Events**: whether the contact did, or did not do, something, or did it at least or at most
  N times, optionally within the last N days. Because delivery facts are events, you can target on `email.opened` or `email.clicked`
  the same way.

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
| `event`              | How many times the contact did something | `action`, `operator` (`atLeast`, `atMost`), `times`, optional `withinDays` and `filter` |
| `group`              | Nested entries                           | `combinator`, optional `not`, `entries`                                                 |

A `test` is told apart by its own `kind`: `text` (`operator` `eq`, `neq`, `contains` or
`beginsWith`, and a `value`), `presence` (`operator` `set` or `notSet`), `number` (`gt`, `gte`,
`lt` or `lte` and a `value`), `moment` (`before` or `after` a timestamp `at`) and `withinLast`
(`days`). Which tests a custom field takes depends on its type, and `GET /custom-fields` lists
them as `conditionTests`. "Did it" is `atLeast` 1 and "did not do it" is `atMost` 0. A date counts
only with a UTC offset, and a missing value makes a test false.

```sh
curl https://sphericon.example.com/api/v1/segments/preview \
  -H "Authorization: Bearer $SPHERICON_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"condition":{"kind":"group","combinator":"and","entries":[
        {"kind":"customField","key":"plan","test":{"kind":"text","operator":"eq","value":"pro"}},
        {"kind":"event","action":"signed_up","operator":"atLeast","times":1,"withinDays":30}]}}'
```

The answer counts the contacts that match (`count`). Saving the segment is the same condition in
`POST /segments` with a `name`; changing it is a merge-patch `PATCH /segments/{id}` with
`If-Match`.
