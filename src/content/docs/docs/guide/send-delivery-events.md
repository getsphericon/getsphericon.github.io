---
title: "Send delivery events from any source"
---

Some providers post no events over HTTP, and a mail server of your own posts none either. For such a
source, a small forwarder of yours converts its events to **Delivery notices** and posts them to an
Integration's hook URL, and the `generic` Preset takes them. Yandex Cloud Postbox is one example: it
publishes its events only to a Yandex Data Streams stream, so a function triggered by that stream has
to do the posting. The [example below](#example-yandex-cloud-postbox) is that function.

For a provider that does post its own events, use its [Preset](/docs/guide/presets) instead; the
setup steps are in [Deliverability](/docs/guide/deliverability#bounces-and-complaints).

## Connect the Integration

1. In **Settings → Channels → Email**, open the actions menu of the Integration's row, choose
   **Inbound** and copy the **Hook URL**.
2. In the same dialog, choose the `generic` **Preset**.
3. Set `secret` to a `whsec_` signing secret and keep it for the forwarder. Standard Webhooks
   secrets are `whsec_` followed by a base64 string, for example the output of
   `echo "whsec_$(openssl rand -base64 32)"`.
4. Set `reports` to the kinds your source sends besides bounces: `complaint`, `delivery`, both, or
   neither (see [What you declare](#what-you-declare)).

## The request

`POST` the hook URL with a JSON body of one Delivery notice or an array of them, so a batch of events
can travel as one request. Sign the exact bytes you send with
[Standard Webhooks](https://www.standardwebhooks.com/) and send its three headers: `webhook-id`,
`webhook-timestamp` (Unix seconds) and `webhook-signature`. A request older or newer than five minutes,
unsigned, or signed with another secret is refused. Ready-made libraries for signing are listed in the
[standard-webhooks repository](https://github.com/standard-webhooks/standard-webhooks) (JavaScript,
Python, Go, Java, Ruby, PHP, Rust, C# and more).

A Delivery notice has these fields; no other field is accepted:

| Field            | Meaning                                                                                                                      |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `id`             | The source's event id, a non-empty string of at most 255 bytes. With `destination` it dedupes a redelivery.                  |
| `destination`    | The recipient's email address (trimmed and lower-cased by Sphericon).                                                        |
| `kind`           | `bounce`, `complaint`, `delivery`, `delay` or `drop`.                                                                        |
| `hard`           | For a bounce: `true` for a permanent one, which suppresses the address at once. Otherwise it is a soft bounce.               |
| `message_id`     | Optional. The id of the message as the source knows it; Sphericon matches it to the message it sent.                         |
| `sending_domain` | Optional. The domain the message was sent from.                                                                              |
| `reason`         | Optional. A short explanation of a bounce, delay or drop; at most 500 characters.                                            |
| `status_code`    | Optional. An enhanced status code such as `4.2.2`. Without it, Sphericon reads one from `reason` if there is one.            |
| `test_send`      | Optional. `true` when the source echoed that the message was a test send.                                                    |

An array carries at most 100 notices, and the body at most 1 MiB. The meaning of each field is the one given for
[`transform`](/docs/guide/presets#transform) in Presets. Send a notice once per recipient address.

## What you declare

A source with no Preset cannot say what it reports, so you do, in the `reports` param of the
Integration. A bounce, a delay and a drop are always carried. For the other two kinds:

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
just counts in no rate and no run. A hard bounce and a complaint suppress the address whatever you
declare. Declare a kind only when the forwarder really sends every event of it.

The declaration is read when a notice arrives and kept on its Event. Changing `reports` later changes
no past figure, so declare before the first notice arrives.

## Example: Yandex Cloud Postbox

Postbox publishes its events in the SES event publishing format to a Data Streams stream (see
Yandex's [event notification format](https://yandex.cloud/en/docs/postbox/concepts/notification) and
its [tutorial on forwarding them with a function](https://yandex.cloud/en/docs/postbox/tutorials/postbox-webhook)).
A Cloud Functions [Data Streams trigger](https://yandex.cloud/en/docs/functions/concepts/trigger/data-streams-trigger)
calls the function with `{"messages": [...]}`; Yandex documents that the trigger passes JSON messages
only, so each element is one Postbox event as a parsed object.

:::caution
Postbox documents a `Complaint` event in its notification format, but the list of event types its API
accepts for publishing (`MatchingEventTypes` of
[CreateConfigurationSetEventDestination](https://yandex.cloud/en/docs/postbox/aws-compatible-api/api-ref/create-configuration-set-event-destinations))
is `SEND`, `BOUNCE`, `SUBSCRIPTION`, `DELIVERY`, `DELIVERY_DELAY`, `OPEN` and `CLICK`, with no
`COMPLAINT`. Look at what your stream actually receives, and declare `complaint` only once you see a
`Complaint` event arrive. Declaring it without complaints reaching the stream gives a Complaint rate
that is too low.
:::

The function converts these events: `Bounce` to a `bounce`, `Complaint` to a `complaint`, `Delivery` to
a `delivery` and `DeliveryDelay` to a `delay`; every other type is skipped. Postbox documents only
`Permanent` as a bounce type, so the example reads that as a hard bounce. One event can name several
recipients, so one notice is made per recipient. The notice `id` is the event's `eventId`, which
Yandex says is the same for a resent notification, joined to the event type and the recipient, so a
redelivery dedupes and two events never share an `id`. With the Postbox events above, set `reports` to
`["delivery"]`, and to `["complaint", "delivery"]` once complaints are confirmed.

Create a Node.js function on the `nodejs22` runtime (the supported one in Yandex's [runtime list](https://yandex.cloud/en/docs/functions/lang/nodejs/), with the entry point `index.handler`), with the
`standardwebhooks` package from npm in its `package.json`, and set two environment variables:
`HOOK_URL` (the Integration's hook URL) and `HOOK_SECRET` (its `whsec_` secret).

```js
// index.js
const { randomUUID } = require('node:crypto')
const { Webhook } = require('standardwebhooks')

const wh = new Webhook(process.env.HOOK_SECRET)

function toNotices(e) {
  const base = { message_id: e.mail?.messageId }
  const each = (addresses, extra) =>
    addresses.map(([destination, more]) => ({
      ...base,
      ...extra,
      ...more,
      id: `${e.eventId}:${e.eventType}:${destination}`,
      destination,
    }))
  switch (e.eventType) {
    case 'Bounce':
      return each(
        e.bounce.bouncedRecipients.map((r) => [
          r.emailAddress,
          {
            reason: r.diagnosticCode,
            ...(/^\d\.\d{1,3}\.\d{1,3}$/.test(r.status) && { status_code: r.status }),
          },
        ]),
        { kind: 'bounce', hard: e.bounce.bounceType === 'Permanent' },
      )
    case 'Complaint':
      return each(e.complaint.complainedRecipients.map((r) => [r.emailAddress]), { kind: 'complaint' })
    case 'Delivery':
      return each(e.delivery.recipients.map((a) => [a]), { kind: 'delivery' })
    case 'DeliveryDelay':
      return each(
        e.deliveryDelay.delayedRecipients.map((r) => [r.emailAddress, { reason: r.diagnosticCode }]),
        { kind: 'delay' },
      )
    default:
      return []
  }
}

module.exports.handler = async function (event) {
  const notices = event.messages.flatMap(toNotices)
  if (notices.length === 0) return { statusCode: 200 }

  const body = JSON.stringify(notices)
  const id = `msg_${randomUUID()}`
  const now = new Date()
  const res = await fetch(process.env.HOOK_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'webhook-id': id,
      'webhook-timestamp': String(Math.floor(now.getTime() / 1000)),
      'webhook-signature': wh.sign(id, now, body),
    },
    body,
  })
  if (!res.ok) throw new Error(`Sphericon answered ${res.status}`)
  return { statusCode: 200 }
}
```

Create a trigger of type Data Streams for the stream that receives the Postbox events and point it at
the function; Yandex's tutorial above shows the steps. A failed function run (the `throw` above) makes
the trigger deliver the batch again, and a redelivered event changes nothing, because `id` with
`destination` dedupes it. A request carries at most 100 notices, so a batch of more is refused.

To check a notice before real mail flows, run a sample through the Preset with
`sphericon preset test generic --payload ./notice.json` (add `--header` and `--param secret=…` for
the signature, see [Presets](/docs/guide/presets#test-a-preset-before-using-it)).

If the source is another service that publishes in the SES event publishing format, the same function
applies with its own event types.
