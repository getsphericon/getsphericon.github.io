---
title: "RudderStack"
---

Sphericon receives the events and identifies of a RudderStack workspace through an **Event source**: RudderStack
forwards every message to its generic webhook destination, and Sphericon records each one as the
external API would.

## Connect

1. Open **Settings → Integrations → Add integration → RudderStack**. Choose **Add connection**,
   name the input (for example, Website) and copy its Key. Sphericon shows the Key only once.
2. In RudderStack, add the **Webhook** destination and connect the sources it should receive. Set its URL
   to the one Sphericon shows beside **RudderStack** (`https://<your Sphericon>/sources/rudderstack`), the
   method to `POST`, and a header `Authorization: Bearer <Key>`.
3. Map the original, nonblank `messageId` on every `track`, `page`, `screen` and `identify`.
   Keep it unchanged on retries. If Live Events reports a missing ID, fix the mapping and resend.
   See [Batch delivery and retries](/docs/guide/tracking/#batch-delivery-and-retries).
4. Send a test event from RudderStack and watch it arrive in Sphericon's **Live Events**.

RudderStack's own guide to the destination: [RudderStack webhook destination](https://www.rudderstack.com/docs/destinations/webhooks/setup-guide/).

## What Sphericon does with a message

| Call       | In Sphericon                                                     |
| ---------- | ---------------------------------------------------------------- |
| `track`    | An Event whose action is the event name as sent                  |
| `page`     | A `page.view` Event, and a [visit](/docs/guide/tracking/#visits) when one starts |
| `screen`   | A `screen.view` Event                                            |
| `identify` | An Identify; a `userId` that matches no Contact creates one      |
| `group`, `alias` | Accepted and ignored                                     |

RudderStack's SDKs send an Identify's traits in `context.traits`; Sphericon reads them there when `traits` is absent. A message with only an `anonymousId` records its Event on a visitor of the
`rudderstack` namespace, apart from the tracker's visitors.

**Server-side sources only.** By default an `identify` through RudderStack is a claim: it fills a
Contact's empty fields and overwrites nothing, as RudderStack also forwards calls made in browsers. If the
destination receives only server-side sources, turn on **Only server-side sources are connected**
in Sphericon: its identifies are then trusted, overwrite a person's details and declare the custom
fields they name. They also [change a person's email or phone](/docs/guide/tracking/#change-a-persons-email-or-phone):
send the new `email` with the same `userId`. Only such an input can
[verify an address](/docs/guide/verified-address/#from-segment-or-rudderstack), by the trait `emailVerified`.

## Manage separate inputs

To send events from a second destination, open **RudderStack** in **Settings → Integrations** and choose
**Add connection** again. Give the new input its own name and use its Key in that destination.
Both inputs share visitor identity. Sphericon checks for duplicate message IDs separately for each input.

Open an input to check its deliveries or rotate its Key. **Disable intake** refuses new deliveries
and keeps the Keys. The sender may discard messages while intake is disabled. **Revoke access**
invalidates all Keys for that input immediately. Issue a fresh Key to resume delivery.
Other inputs keep receiving messages.
