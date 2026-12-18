---
title: "RudderStack"
---

Sphericon receives the events and identifies of a RudderStack workspace through an **Event source**: RudderStack
forwards every message to its generic webhook destination, and Sphericon records each one as the
external API would.

## Connect

1. In the integrations catalog, select **RudderStack** and connect the Event source. Copy the Key
   now: it is shown once.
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
| `page`     | A `page.view` Event                                              |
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
send the new `email` with the same `userId`.

## Disconnect

**Disconnect** revokes the Key: RudderStack's messages are refused from then on. The people and settings
are kept, and connecting again gives a new Key.
