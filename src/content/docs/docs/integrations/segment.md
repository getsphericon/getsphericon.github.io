---
title: "Segment"
---

Sphericon receives the events and identifies of a Segment workspace through an **Event source**: Segment
forwards every message to its generic webhook destination, and Sphericon records each one as the
external API would.

## Connect

1. Open **Settings → Integrations → Add integration → Segment**. Choose **Add connection**,
   name the input (for example, Website) and copy its Key. Sphericon shows the Key only once.
2. In Segment, add the **Webhooks (Actions)** destination and connect the sources it should receive. Set its URL
   to the one Sphericon shows beside **Segment** (`https://<your Sphericon>/sources/segment`), the
   method to `POST`, and a header `Authorization: Bearer <Key>`.
3. Map the original, nonblank `messageId` on every `track`, `page`, `screen` and `identify`.
   Keep it unchanged on retries. If Live Events reports a missing ID, fix the mapping and resend.
   See [Batch delivery and retries](/docs/guide/tracking/#batch-delivery-and-retries).
4. Send a test event from Segment and watch it arrive in Sphericon's **Live Events**.

Segment's own guide to the destination: [Segment webhook destination](https://segment.com/docs/connections/destinations/catalog/actions-webhook/).

## What Sphericon does with a message

| Call       | In Sphericon                                                     |
| ---------- | ---------------------------------------------------------------- |
| `track`    | An Event whose action is the event name as sent                  |
| `page`     | A `page.view` Event, and a [visit](/docs/guide/tracking/#visits) when one starts |
| `screen`   | A `screen.view` Event                                            |
| `identify` | An Identify; a `userId` that matches no Contact creates one      |
| `group`, `alias` | Accepted and ignored                                     |

Segment sends an Identify's traits in `traits`. A message with only an `anonymousId` records its Event on a visitor of the
`segment` namespace, apart from the tracker's visitors.

**Server-side sources only.** By default an `identify` through Segment is a claim: it fills a
Contact's empty fields and overwrites nothing, as Segment also forwards calls made in browsers. If the
destination receives only server-side sources, turn on **Only server-side sources are connected**
in Sphericon: its identifies are then trusted, overwrite a person's details and declare the custom
fields they name. They also [change a person's email or phone](/docs/guide/tracking/#change-a-persons-email-or-phone):
send the new `email` with the same `userId`. Only such an input can
[verify an address](/docs/guide/verified-address/#from-segment-or-rudderstack), by the trait `emailVerified`.

## Manage separate inputs

To send events from a second destination, open **Segment** in **Settings → Integrations** and choose
**Add connection** again. Give the new input its own name and use its Key in that destination.
Both inputs share visitor identity. Sphericon checks for duplicate message IDs separately for each input.

Open an input to check its deliveries or rotate its Key. **Disable intake** refuses new deliveries
and keeps the Keys. The sender may discard messages while intake is disabled. **Revoke access**
invalidates all Keys for that input immediately. Issue a fresh Key to resume delivery.
Other inputs keep receiving messages.
