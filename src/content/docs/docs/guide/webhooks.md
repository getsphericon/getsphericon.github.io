---
title: "Webhooks"
---

Webhooks push things that happen in a workspace to your own HTTP endpoint, so you can react
without polling.

## Register an endpoint

Create one with `POST /api/webhooks` (token scope `webhooks:write`) or in the app:

```sh
curl https://sphericon.example.com/api/webhooks \
  -H "Authorization: Bearer $SPHERICON_TOKEN" \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: $(uuidgen)" \
  -d '{"url":"https://app.example.com/hooks/sphericon","eventTypes":[{"kind":"system","action":"email.bounced"},{"kind":"system","action":"email.complained"}]}'
```

`eventTypes` selects events, each by its `kind` and `action`; leave it empty to receive every ordinary
event of the workspace. The `kind` is `system` for an event Sphericon records, `customer` for an
action of your own, such as `{"kind":"customer","action":"signed_up"}`, and `operational` for
`audit.entry`, `needs_attention.opened`, `needs_attention.resolved`, `suppression.added` and
`suppression.lifted`. The operational ones are delivered only when named: a token names `audit.entry`
only with the `audit:read` scope, and the suppression ones only with `suppressions:write`. `enabled: false` pauses
an endpoint without deleting it. The URL must be an absolute `http` or `https` address.

Creating or reading an endpoint does not return its signing secret. Read it in the app, where the
endpoint is shown.

## Replace the secret and send a test event

If a secret leaks, replace it: `POST /api/webhooks/{id}/secret-rotations` (token scope
`webhooks:rotate`) or **Rotate secret** in the app. The answer shows the new secret once. It signs at
once, and the old one signs beside it for 24 hours, with both signatures in one `webhook-signature`
header, so your receiver verifies with either while you update it. A second rotation in those
24 hours is refused with `409`.

To check a URL and your signature verification before a real event, send a sample:
`POST /api/webhooks/{id}/test-deliveries` with
`{"eventType":{"kind":"system","action":"contact.created"}}` (token scope
`webhooks:test`), or **Send test event** in the app. The sample is signed like a real delivery and
sent at once, even to a disabled endpoint. The response says whether the receiver answered 2xx
(`delivered`), its `status`, and otherwise the error `kind` (`timeout`, `blocked_address`,
`http_status` or `network`). A test never changes the endpoint's failure state. Both actions are
recorded in the Audit log.

## Events

| Event                   | When                                                |
| ----------------------- | --------------------------------------------------- |
| `contact.created`       | A new contact is created.                           |
| `email.sent`            | A message was handed to the transport.              |
| `email.delivered`       | The provider reported a message delivered.          |
| `email.delayed`         | The provider reported a delivery as delayed.        |
| `email.dropped`         | The provider dropped a message before sending it.   |
| `email.opened`          | A recipient opened a message.                       |
| `email.clicked`         | A recipient clicked a tracked link.                 |
| `email.unsubscribed`    | A recipient unsubscribed; `topicId` names the Topic when they left one. |
| `sms.unsubscribed`      | A contact's number stopped receiving texts.         |
| `telegram.unsubscribed` | A contact stopped Telegram messages.                |
| `email.bounced`         | A message bounced; `bounceKind` says how.           |
| `email.complained`      | A recipient reported a message as spam.             |
| `marketing.confirmed`   | A contact confirmed their double opt-in.            |
| `contact.erased`        | A contact was erased.                               |
| `contact.tagged`, `contact.untagged` | A tag was applied to or removed from a contact. |
| `contact.field_changed` | A custom field of a contact changed.                |
| `contact.consent_superseded` | A newer consent observation replaced an earlier one. |
| `contact.opt_outs_carried` | A contact's email or phone changed, and its earlier opt-outs were recorded for the new one. Not an unsubscribe. |
| `email.resubscribed`    | An address returned after an unsubscribe: `via` is `confirmation`, `page` or `api`; `topicId` names a Topic. |
| `automation.enrolled`, `automation.completed`, `automation.goal_reached`, `automation.exited` | A contact's enrollment in an automation moved. |
| `sms.sent`, `sms.delivered`, `sms.undelivered`, `sms.received`, `sms.clicked`, `sms.confirmed` | Text message events. |
| `telegram.sent`, `telegram.received`, `telegram.clicked`, `telegram.bound`, `telegram.unbound`, `telegram.resubscribed` | Telegram events. |
| `email.`, `sms.` and `telegram.engagement_tracking_granted` / `_denied` | A contact granted or denied engagement tracking on a channel. |
| `audit.entry`           | An entry of the Audit log (only when named).        |
| `needs_attention.opened`, `needs_attention.resolved` | A **Needs attention** item that blocks sending was opened or resolved (only when named). `data.kind` says what is wrong and `data.object` where: a broadcast or a sending domain, for example, or the workspace itself (`type` is `workspace`), as when its postal address is missing. |
| _your own actions_      | Every event you record, under the action name used. |

Events you send through `/api/events` or the tracker are delivered under their own action name,
for example `page_view` or `signed_up`, so an endpoint can subscribe to exactly the ones it needs.

## Payload

Each delivery is a `POST` with a JSON body:

```json
{
  "id": "0b6f3f0e-…",
  "type": "email.clicked",
  "occurredAt": "2026-10-09T12:30:00Z",
  "workspaceId": "7",
  "subject": "ada@example.com",
  "contactId": "42",
  "data": {}
}
```

`data` carries the details specific to the event type (for example the message and link for a
click, or the properties of a custom event). `subject` and `contactId` are `null` for events with
no contact yet, such as an anonymous page view, and `subject` is also `null` for an audit entry or
a needs-attention change.

The `data` of `email.bounced` has a `bounceKind`: `hard`, `soft`, or `sender` for a
[Sender rejection](/docs/guide/deliverability#sender-rejections). With `sender` the address is fine, so do
not delete it on your side. `statusCode` is the enhanced status code, when the provider gave one.

A custom event's `data` has `contactId`, `visitorId`, `visitorNamespace` (`tracker`, `segment` or
`rudderstack`; `null` without a visitor), `subjectId`, `email`, `phone` and `properties`.
`contact.erased` carries the erased person's keys so you can erase your own copies: `subjectId`,
`identifierKind`, `requesterKind`, `requesterId`, `contactId`, `emailHash`, `phoneHash` and
`visitors`, a list of `{ "visitorId": "…", "namespace": "tracker" }` for each anonymous device
erased with the person. `visitors` replaces the earlier `visitorIds`.

`type` is the event name; route a delivery by it. `id` is the delivery's id, the same on every retry,
and it is also the `webhook-id` header. Every event type has a schema in the OpenAPI document,
gathered in `WebhookEvent`, which tells them apart by `type`; ids in the payload are strings, like
everywhere in the API.

Headers:

| Header              | Meaning                                                                 |
| ------------------- | ----------------------------------------------------------------------- |
| `webhook-id`        | Unique delivery id. Use it to deduplicate.                              |
| `webhook-timestamp` | Unix seconds when the delivery was signed.                              |
| `webhook-signature` | HMAC signature of the body.                                             |
| `Sphericon-Version` | The API version the endpoint pinned when it was created; see [API](/docs/guide/api/#versions). |

## Verify the signature

Signatures follow the [Standard Webhooks](https://www.standardwebhooks.com) scheme, so any of its
[libraries](https://github.com/standard-webhooks/standard-webhooks) verifies a delivery: pass it
the raw request body, the three `webhook-*` headers and your endpoint secret. Reject the request
if verification fails, and use the timestamp to refuse stale replays.

## Delivery and retries

- Respond with any `2xx` status to acknowledge. Anything else, or a connection failure, is retried
  for up to 72 hours, the wait doubling from 30 seconds to 6 hours, so your handler may see the **same delivery more than once**. Deduplicate
  on `webhook-id`.
- Redirects are not followed; a `3xx` counts as a failure.
- Endpoints that resolve to private, loopback, link-local or cloud-metadata addresses are refused,
  so you cannot point a webhook at an internal service. Use a public URL, or a tunnel for local
  development.
- An endpoint disables itself, and the workspace owners are emailed, when it answers `410 Gone`, or
  when at least 20 deliveries in a row have failed over more than 2 hours. The workspace's Audit
  log records the change by the `system` actor. Enabling the endpoint again clears its failure
  history.
- Deliveries run on the same durable PostgreSQL job queue as sending, so a restart does not lose
  them. There is no ordering guarantee between events.

## Calling a hook from an automation

An automation can POST to a third-party hook (Slack, Zapier) with an **HTTP step**. It goes through
the same hardened client and the same retry policy as a webhook delivery, on a queue of its own, so a
slow receiver never delays event deliveries or other automation steps.

- The body is a Liquid JSON template over the Contact. It is checked again when the step runs; a
  body that does not render to valid JSON fails the enrollment at once.
- A `2xx` moves the enrollment on to its next step. Anything else is retried for about three days;
  a `429` waits for `Retry-After` without spending an attempt. A blocked address is not retried.
- When the retries are spent, or the address is blocked, the enrollment's `progressState` becomes `failed`. It keeps
  the closed error kind (`invalid_body`, `timeout`, `blocked_address`, `http_status`, `network`),
  the receiver's status and the first 1 KiB of its answer. Read them in the automation's editor,
  or with `GET /api/automations/{id}/enrollments` (filter `progressState=failed`; scope `enrollments:read`, MCP tools `enrollments_list` and
  `enrollments_get`). Nothing after the failed step runs.
