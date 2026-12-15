---
title: "Send delivery events from any source"
---

Some providers post no events over HTTP, and a mail server of your own posts none either. For such a
source, a small forwarder of yours converts its events to **Delivery notices** and posts them to an
Integration's hook URL, and the `generic` inbound adapter takes them. Azure Communication Services (ACS) Email
is one example: it reports delivery only through Azure Event Grid, so a function subscribed to those
events has to do the posting. The [example below](#example-azure-communication-services-email) is that
function.

For a provider that does post its own events, use its own inbound adapter instead; the
setup steps are in [Deliverability](/docs/guide/deliverability#bounces-and-complaints).

## Connect the Integration

1. In **Settings → Channels → Email**, open the actions menu of the Integration's row, choose
   **Inbound** and copy the **Hook URL**.
2. In the same dialog, choose **Generic (signed Delivery notices)** as the **Inbound adapter**.
3. Set **Signing secret** to a `whsec_` secret and keep it for the forwarder. Standard Webhooks
   secrets are `whsec_` followed by a base64 string, for example the output of
   `echo "whsec_$(openssl rand -base64 32)"`.
4. Under **Also sends**, tick the kinds your source sends besides bounces: **Complaints**, **Deliveries**,
   both, or neither (see [What you declare](#what-you-declare)). Over the API these are `complaint` and
   `delivery` in `inbound.reports`.

## The request

`POST` the hook URL with a JSON body of one Delivery notice or an array of them, so a batch of events
can travel as one request. Sign the exact bytes you send with
[Standard Webhooks](https://www.standardwebhooks.com/) and send its three headers: `webhook-id`,
`webhook-timestamp` (Unix seconds) and `webhook-signature`. A request older or newer than five minutes,
unsigned, or signed with another secret is refused. Ready-made libraries for signing are listed in the
[standard-webhooks repository](https://github.com/standard-webhooks/standard-webhooks) (JavaScript,
Python, Go, Java, Ruby, PHP, Rust, C# and more).

A Delivery notice has these fields; no other field is accepted:

| Field            | Meaning                                                                                                           |
| ---------------- | ----------------------------------------------------------------------------------------------------------------- |
| `id`             | The source's event id, a non-empty string of at most 255 bytes. With `destination` it dedupes a redelivery.       |
| `destination`    | The recipient's email address (trimmed and lower-cased by Sphericon).                                             |
| `kind`           | `bounce`, `complaint`, `delivery` (the receiving server accepted the message), `delay` (the source is still retrying) or `drop` (never attempted, or given up on). |
| `hard`           | For a bounce: `true` for a permanent one, which suppresses the address at once. Otherwise it is a soft bounce.    |
| `message_id`     | Optional. The id of the message as the source knows it; Sphericon matches it to the message it sent.              |
| `sending_domain` | Optional. The domain the message was sent from.                                                                   |
| `reason`         | Optional. A short explanation of a bounce, delay or drop; at most 500 characters.                                 |
| `status_code`    | Optional. An enhanced status code such as `4.2.2`. Without it, Sphericon reads one from `reason` if there is one. |
| `test_send`      | Optional. `true` when the source echoed that the message was a test send.                                         |

An array carries at most 100 notices, and the body at most 1 MiB. A bounce whose
status code is about the sender or the message, such as `5.7.1`, is a
[Sender rejection](/docs/guide/deliverability#sender-rejections) and suppresses no one, even with `hard: true`.
A bounce without a code keeps the verdict you send. Send a notice once per recipient address.

## What you declare

A source of your own cannot say what it reports, so you do, under **Also sends** on the Integration. A bounce, a delay and a drop are always carried. For the other two kinds:

- **`complaint` and `delivery` together** let an Event count in the Complaint rate, which is
  complaints over delivered mail to recipient domains at mailbox providers that report complaints.
  An Event counts only when the source reports both: deliveries without complaints would show a rate
  of zero.
- **`delivery`** lets a soft bounce count in a Soft bounce run (at least five soft bounces for an
  address, the first and the latest at least seven days apart, with no delivery between) and lets a
  delivery break one. Only a soft bounce whose enhanced status code is about the address or the
  mailbox (`4.1.x` or `4.2.x`) counts; one with no code does not. Without `delivery`, a destination
  the mail reaches could be suppressed by soft bounces alone.

With neither declared, which is the default, a notice of any kind is still stored as its Event; it
just counts in no rate and no run. A hard bounce that is no Sender rejection and a complaint suppress the address whatever you
declare. Declare a kind only when the forwarder really sends every event of it.

The declaration is read when a notice arrives and kept on its Event. Changing it later changes
no past figure, so declare before the first notice arrives.

## Example: Azure Communication Services Email

ACS Email publishes its delivery reports as the Event Grid event
`Microsoft.Communication.EmailDeliveryReportReceived` (see Microsoft's
[ACS Email events](https://learn.microsoft.com/en-us/azure/event-grid/communication-services-email-events)).
The `data` of one event describes one recipient: `sender`, `recipient`, `messageId`, `status`,
`deliveryStatusDetails.statusMessage` and `deliveryAttemptTimeStamp`. An Azure Function with an
[Event Grid trigger](https://learn.microsoft.com/en-us/azure/azure-functions/functions-bindings-event-grid-trigger?pivots=programming-language-javascript)
runs once for each event, and the example posts that event to Sphericon.

:::caution
ACS reports no complaints. Its other event, `EmailEngagementTrackingReportReceived`, is only about a
message being opened or a link clicked. So never declare `complaint` for this source: a Complaint
rate computed from deliveries with no complaints would be too low. Event Grid also delivers at least
once, so the same event can arrive twice; the notice `id` below makes that harmless.
:::

The `status` values map to notice kinds where the meaning in Microsoft's description is clear:

| `status`       | Notice                                                                            |
| -------------- | --------------------------------------------------------------------------------- |
| `Delivered`    | `delivery`: the message was handed to the recipient's mail server.                |
| `Bounced`      | `bounce` with `hard: true`: Microsoft describes it as a hard bounce.              |
| `Suppressed`   | `drop`: the address hard bounced before, so ACS did not send the message.         |
| `Failed`       | `drop`: the message was not delivered.                                            |
| `FilteredSpam` | `drop`: the message was rejected or blocked as spam.                              |
| `Quarantined`  | Skipped: the message is held, and Microsoft does not say it was refused.          |
| `Expanded`     | Skipped: a distribution group was expanded, and the members get their own events. |

The notice `reason` is `statusMessage` and `message_id` is `messageId`. `sending_domain` is the part of
`sender` after the `@`. The notice `id` is the Event Grid event's `id` joined to the recipient, so a
redelivery of the same event dedupes; each event names one recipient, so two notices never share an
`id`. Microsoft does not say in these pages that a retry keeps the event `id`, but its dead-letter
examples show the same `id` as the original event. With these events tick only **Deliveries**.

Create an Azure Function app on Node.js 24 (Node.js 22 is also supported) with the v4 programming
model, which needs the `@azure/functions` and `standardwebhooks` packages from npm, and set two app
settings: `HOOK_URL` (the Integration's hook URL) and `HOOK_SECRET` (its `whsec_` secret).

```js
// src/functions/forwardEmailEvent.js
const { app } = require("@azure/functions");
const { randomUUID } = require("node:crypto");
const { Webhook } = require("standardwebhooks");

const wh = new Webhook(process.env.HOOK_SECRET);

const KINDS = {
  Delivered: { kind: "delivery" },
  Bounced: { kind: "bounce", hard: true },
  Suppressed: { kind: "drop" },
  Failed: { kind: "drop" },
  FilteredSpam: { kind: "drop" },
};

function toNotice(event) {
  const d = event.data;
  const extra = KINDS[d.status];
  if (!extra) return null; // Quarantined, Expanded and any status not listed
  return {
    ...extra,
    id: `${event.id}:${d.recipient}`,
    destination: d.recipient,
    message_id: d.messageId,
    sending_domain: d.sender.split("@").pop(),
    reason: d.deliveryStatusDetails?.statusMessage?.slice(0, 500),
  };
}

app.eventGrid("forwardEmailEvent", {
  handler: async (event, context) => {
    if (
      event.eventType !== "Microsoft.Communication.EmailDeliveryReportReceived"
    )
      return;
    const notice = toNotice(event);
    if (!notice) return;

    const body = JSON.stringify([notice]);
    const id = `msg_${randomUUID()}`;
    const now = new Date();
    const res = await fetch(process.env.HOOK_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "webhook-id": id,
        "webhook-timestamp": String(Math.floor(now.getTime() / 1000)),
        "webhook-signature": wh.sign(id, now, body),
      },
      body,
    });
    if (!res.ok) throw new Error(`Sphericon answered ${res.status}`);
  },
});
```

Create an Event Grid event subscription on the Communication Services resource, with the
`Microsoft.Communication.EmailDeliveryReportReceived` event type and the function as its endpoint. A failed function run (the `throw` above) makes Event Grid retry the event, and a
redelivered one changes nothing, because `id` with `destination` dedupes it. The function posts one
notice per request, well under the limit of 100.

To check the forwarder before real mail flows, post one signed `delivery` notice for an address of your own to the
hook URL. An answer of `2xx` means that the signature and the notice were accepted; a `4xx` means that
one of them was refused.
