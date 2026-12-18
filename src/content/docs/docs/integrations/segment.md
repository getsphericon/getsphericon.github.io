---
title: "Segment"
---

Sphericon receives the events and identifies of a Segment workspace through an **Event source**: Segment
forwards every message to its generic webhook destination, and Sphericon records each one as the
external API would.

## Connect

1. In the integrations catalog, select **Segment** and connect the Event source. Copy the Key
   now: it is shown once.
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
| `page`     | A `page.view` Event                                              |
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
send the new `email` with the same `userId`.

## Disconnect

**Disconnect** revokes the Key: Segment's messages are refused from then on. The people and settings
are kept, and connecting again gives a new Key.
