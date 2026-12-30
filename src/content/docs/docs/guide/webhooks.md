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

A `message.` event is recorded for every channel that reports it, and its `data.channel` says which one:
`email`, `sms` or `telegram`. To receive it for some channels only, name them:
`{"kind":"system","action":"message.sent","channels":["email"]}`.

| Event | When |
| ----- | ---- |
| `contact.created` | A new contact is created. |
| `contact.erased` | A contact was erased. |
| `contact.tagged`, `contact.untagged` | A tag was applied to or removed from a contact. |
| `contact.field_changed` | A field of a contact changed. |
| `contact.consent_superseded` | A consent observation arrived that is older than the standing one. It changed nothing. |
| `contact.opt_outs_carried` | A contact's email or phone changed, and its earlier opt-outs were recorded for the new one. Not an unsubscribe. |
| `message.sent` | The provider accepted a message. |
| `message.skipped` | A message was not sent, on purpose; `reason` says why, such as `suppressed` or `frequency_cap`. |
| `message.failed` | A message failed for good; `reason` says why, such as `provider_refused`. |
| `message.unconfirmed` | The provider may have accepted a message, but its answer is unknown. |
| `message.delivered` | The provider reported an email or a text delivered. |
| `message.undelivered` | The provider reported that a text did not reach the person; `errorCode` is its code. |
| `message.clicked` | A tracked link in a message was clicked; `url` is the link. |
| `email.opened` | A recipient opened an email. |
| `email.delayed` | The recipient's server deferred an email. |
| `email.dropped` | The provider dropped an email without sending it. |
| `email.bounced` | An email bounced; `bounceKind` says how. |
| `email.complained` | A recipient reported an email as spam. |
| `email.confirmed`, `sms.confirmed` | A contact confirmed their address or number for marketing. |
| `email.unsubscribed` | A recipient unsubscribed; `topicId` names the Topic when they left one. |
| `sms.unsubscribed` | A contact's number stopped receiving marketing texts. |
| `telegram.unsubscribed` | A contact stopped Telegram marketing. |
| `email.resubscribed` | An address returned after an unsubscribe: `via` is `confirmation`, `page` or `api`; `topicId` names a Topic. |
| `telegram.resubscribed` | A contact returned to Telegram messages; `via` says how. |
| `sms.received`, `telegram.received` | A contact sent you a message; `text` is what they wrote. |
| `telegram.bound`, `telegram.unbound` | A Telegram chat was bound to a contact or moved away from it. |
| `email.`, `sms.` and `telegram.engagement_tracking_granted` / `_denied` | A contact granted or denied engagement tracking on a channel. |
| `automation.enrolled`, `automation.completed`, `automation.goal_reached`, `automation.exited`, `automation.failed` | A contact's enrollment in an automation moved or ended. |
| `onsite_form.shown`, `onsite_form.closed`, `onsite_form.clicked`, `onsite_form.submitted` | A visitor saw an on-site form or acted on it. |
| `suppression.added`, `suppression.lifted` | An address or a number was suppressed, or its suppression was lifted (only when named). |
| `audit.entry` | An entry of the Audit log (only when named). |
| `needs_attention.opened`, `needs_attention.resolved` | A **Needs attention** item that blocks sending was opened or resolved (only when named). `data.kind` says what is wrong and `data.object` where: a broadcast or a sending domain, for example, or the workspace itself (`type` is `workspace`), as when its postal address is missing. |
| _your own actions_      | Every event you record, under the action name used. |

Events you send through `/api/events` or the tracker are delivered under their own action name,
for example `page_view` or `signed_up`, so an endpoint can subscribe to exactly the ones it needs.

## Payload

Each delivery is a `POST` with a JSON body:

```json
{
  "id": "0b6f3f0e-…",
  "type": "message.clicked",
  "occurredAt": "2026-10-09T12:30:00Z",
  "workspaceId": "7",
  "subject": "ada@example.com",
  "contactId": "42",
  "changeSource": { "kind": "contact", "apiTokenId": null },
  "data": {}
}
```

`data` carries the details specific to the event type (for example the message and link for a
click, or the properties of a custom event). `subject` and `contactId` are `null` for events with
no contact yet, such as an anonymous page view, and `subject` is also `null` for an audit entry or
a needs-attention change. `changeSource` says [what made the change](#what-made-the-change).

The `data` of `email.bounced` has a `bounceKind`: `hard`, `soft`, or `sender` for a
[Sender rejection](/docs/guide/deliverability#sender-rejections). With `sender` the address is fine, so do
not delete it on your side. `statusCode` is the enhanced status code, when the provider gave one.

The `data` of a custom event and of an `onsite_form.` one has `contactId`, `visitorId`, `visitorNamespace` (`tracker`, `segment` or
`rudderstack`; `null` without a visitor), `subjectId`, `email`, `phone` and `properties`.
The `data` of a `suppression.` event has `suppressionId`, `channel`, `reason` and `origin`.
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

## What made the change

Every delivery, whatever its event type, says in `changeSource` what made the change. Its `kind` is one of:

| Kind                 | Who or what made the change                                                                     |
| -------------------- | ----------------------------------------------------------------------------------------------- |
| `contact`            | The person themselves, known or not: by a page, a link, a form, or a message or a reply to you  |
| `user`               | A user in the app                                                                               |
| `api_token`          | A request with an API token of the workspace; `apiTokenId` is the token's ID                    |
| `organization_token` | A request with an organization token                                                            |
| `personal_token`     | A request with a personal token                                                                 |
| `agent_connection`   | A request through an agent connection                                                           |
| `staff`              | The staff of the platform                                                                       |
| `system`             | Sphericon itself, or a provider or another connected service that reported it, such as a bounce |

A later release may add a kind, so accept a value you do not know. `apiTokenId` is `null` for every kind but
`api_token`. `changeSource` never says which user or staff member it was. An `audit.entry` still names its
actor, in `data`.

The source is that of the request that made the change. What Sphericon does later in answer to it is
`system`: a rule's action, a step of an automation, or work a request left to a background job, such as a bulk
erasure. A delivery sent again has the source it had the first time.

### Leave out your own changes

A server that writes over the API and also listens to webhooks hears of its own changes too. To leave them out,
choose the server's token under **API tokens left out** in the endpoint's form, or list its ID in
`excludedApiTokenIds` when you create or update the endpoint; an update replaces the whole list.
`GET /api/tokens` lists the tokens with their IDs. By default nothing is left out.

- The changes made with the token are not sent to this endpoint, whatever events it selects. Other endpoints
  still get them.
- **Any other system that listens on the same endpoint does not learn of these changes either.** Give each system
  an endpoint of its own.
- What Sphericon does later in answer to a change is still sent, since your server does not know of it. What happens at
  once with the change is left out with it, such as an automation enrollment that an opt-out ends.
- Only an API token of the workspace can be named, not a personal token, an organization token or an agent
  connection.
- A revoked token stays in the list until you take it out. Add the token that replaces it yourself.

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

An automation can POST to a third-party hook (Slack, Zapier) with a **Call a URL** step. It goes through
the same hardened client and the same retry policy as a webhook delivery, on a queue of its own, so a
slow receiver never delays event deliveries or other automation steps.

- The body is a Liquid JSON template over the Contact. It is checked again when the step runs; a
  body that does not render to valid JSON fails the enrollment at once.
- A `2xx` moves the enrollment on to its next step. Anything else is retried for about three days;
  a `429` waits for `Retry-After` without spending an attempt. A blocked address is not retried.
- When the retries are spent, or the address is blocked, the enrollment's `progressState` becomes `failed`. It keeps
  the closed error kind (`invalid_body`, `timeout`, `blocked_address`, `http_status`, `network`),
  the receiver's status and the first 1 KiB of its answer. Read them in the automation's editor,
  or with `GET /api/automations/{id}/enrollments` (filter `progressState=failed`; scopes `enrollments:read` and `contacts:read`, MCP tools `enrollments_list` and
  `enrollments_get`). Nothing after the failed step runs.
