---
title: "API"
---

Sphericon exposes three HTTP surfaces. All are described by OpenAPI documents generated from
TypeSpec, which is the single source of truth; you will find them in the repository under
`openapi/`. Every operation of the external API is documented in the [API reference](/docs/api/).

| Surface      | Base path  | Used by                             | Auth                            |
| ------------ | ---------- | ----------------------------------- | ------------------------------- |
| **External** | `/api`  | Your backend and automation         | `Authorization: Bearer <token>` |
| **Collect**  | `/collect` | The browser tracker and your server | `x-collect-key` header          |
| **Site**     | `/ui`      | The Sphericon web app itself        | Session, per workspace          |

The site API is the web app's own backend and may change with the UI. Build on the external and
collect APIs.

## Versions

The path names no version: everything here is under `/api`. The version is a date, sent in the
`Sphericon-Version` request header, as in `Sphericon-Version: 2026-12-10`, and every response names
the version it was answered at in the same header. The header is optional: an API token, an Agent
connection and a Webhook endpoint each pin the version that was current when they were created, and
a request without the header is answered at its token's pin. A client that never sends the header
therefore keeps its behaviour when the instance upgrades; it moves to a newer version by sending
the header, or by using a new token. An unknown or retired version, sent or pinned, is refused with
`400` and the code `unknown_api_version`. The official SDKs send the version they were generated
for. `/mcp` takes no header: each tool call is answered at its Agent connection's pin, and each
webhook delivery names its endpoint's version in the same header.

Within a version the API only adds: a new operation, a new optional field, a new value in an enum a
response carries. A client
therefore ignores a response property it does not know and treats an enum value it does not know as
"other", while an enum in a request is closed and refuses a value the contract does not list. A
removal is marked `deprecated` in the OpenAPI document and answered with `Deprecation` and `Sunset`
headers before a later version drops it. Ids are opaque strings, and property names are camelCase
everywhere: in a body and in a webhook payload.

## Tokens and scopes

Create an API token under **Settings → API access**. Each token carries scopes, so you can hand an
integration only what it needs, for example:

- `contacts:read`, `contacts:write`, and the separate `contacts:erase` to erase a contact (`DELETE /contacts/{id}`), an address (`POST /privacy-erasures`) or an anonymous visitor (`DELETE /visitors/{visitorId}`)
- `contacts:export` to export one contact's data (`POST /contacts/{id}/data-exports`, or `POST /privacy-data-exports` by email)
- `suppressions:write` to add a suppression (`POST /suppressions`)
- `events:write`
- `ad_spend:read`, `ad_spend:write` for [ad spend](/docs/guide/ad-spend#send-spend-through-the-api); `ad_spend:write` needs an Owner or an Admin
- `segments:read`, `segments:write`; `POST /segments/preview` counts contacts, so it takes `contacts:read` too, and `GET /contacts?segmentId=…` takes `segments:read` beside `contacts:read`
- `broadcasts:write`, and the separate `broadcasts:send` to actually send
- `automations:read`, `automations:write`, and the separate `automations:publish` to make a draft live (these cover rules too)
- `enrollments:read` **and** `contacts:read` to read where each Contact is in an automation, and why a failed one failed: an Enrollment holds the Contact's data, so its list, its get and its timeline take both
- `emails:send` for transactional mail, and `messages:read` to list messages (`GET /messages`) and read one back (`GET /messages/{id}`)
- `confirmations:send` to send a Contact the confirmation email (`POST /contacts/{id}/confirmation-requests`)
- `templates:read`, `templates:write`, which also read and fill the image library (`/images`); `custom_fields:read`, `custom_fields:write`; `broadcasts:read`; `events:read`; `attention:read` for what needs attention in the workspace; `audit:read` for the audit log
- `webhooks:read`, `webhooks:write`, and the separate `webhooks:rotate` (replace an endpoint's signing secret) and `webhooks:test` (send it a sample event); an endpoint that selects `audit.entry` also takes `audit:read`
- `integrations:read`, `integrations:write` for sending providers (credentials are write-only: no response ever contains a password or secret key)
- `sending_domains:read`, `sending_domains:write` for sending domains: create one, publish the returned DKIM record, then `POST /sending-domains/{id}/verify` and read the domain to see whether it verified (the DKIM private key is never returned)
- `tracking_domains:read`, `tracking_domains:write` for the workspace's [tracking domain](/docs/guide/deliverability#tracking-domain): `POST /tracking-domains` sets a host, publish the returned CNAME, then `POST /tracking-domains/{id}/verify`; `tracking_domains:write` needs an Owner or an Admin
- `captured_messages:read`, `captured_messages:write` for the [Test inbox](/docs/guide/sending#test-inbox): list and read what it kept, delete one or all

A token that expires can create only tokens that expire no later than it does.

Sending, publishing, erasing, exporting and suppressing have their own scopes, so a token that can edit drafts cannot send mail and a token that can write contacts cannot erase, export or suppress them.

## Personal tokens

A member can also create a **personal token** in **Settings → API access**, for the scripts and tools
they run. It is shown once, may expire, and acts as its member: it can do no more than the member's
role allows at the moment of each request, and it stops working when the member leaves the
workspace. What it does is recorded in the audit log as done by that member.

Creating one asks for your password, or for a fresh passkey check or provider sign-in when your
account has no password, and mails you its name, the workspace and the page that revokes it. The
form suggests a lifetime of 365 days. Changing or resetting your password and signing out everywhere
end sessions and leave personal tokens and [connected agents](/docs/guide/mcp) working. **Revoke
all of mine**, under **Settings → API access** and **Settings → AI agents**, ends every one of yours in
every workspace at once.

Owners and admins see and revoke everyone's personal tokens, and API tokens, which belong to the
workspace and outlive whoever made them, are managed by owners and admins only.

## Organization tokens

An Organization Owner creates an **Organization token** on the **Organization tokens** page of the
[Organization](/docs/guide/app#organizations), which also shows the Organization's id. It manages the
Organization's workspaces and people and reads none of their data. It may expire, and it outlives the person
who made it until it is revoked. Its scopes are its own:

| Scope              | What it allows                                                                    |
| ------------------ | --------------------------------------------------------------------------------- |
| `workspaces:read`  | List and read the workspaces                                                      |
| `workspaces:write` | Create and rename workspaces                                                      |
| `people:read`      | List the people, with their workspaces and pending invitations                    |
| `people:write`     | Invite into several workspaces, change a role, deactivate a person everywhere     |

Its operations are under `/organizations/{organizationId}`, with the errors, pages, versions and
`Idempotency-Key` of the rest of the API. An operation of a workspace refuses it with `403` and the code
`api_token_required`, and an Organization's operation refuses an API or personal token with
`organization_token_required`.

| Endpoint                                                                              | What it does                  |
| ------------------------------------------------------------------------------------- | ----------------------------- |
| `GET`, `POST /organizations/{organizationId}/workspaces`                              | List and create workspaces    |
| `GET`, `PATCH /organizations/{organizationId}/workspaces/{workspaceId}`               | Read and rename one           |
| `GET /organizations/{organizationId}/people`                                          | List the people               |
| `POST /organizations/{organizationId}/invitations`                                    | Invite into several workspaces |
| `PATCH /organizations/{organizationId}/workspaces/{workspaceId}/memberships/{membershipId}` | Change a person's role  |
| `POST /organizations/{organizationId}/people/{userId}/deactivate`                     | Deactivate everywhere         |

- **Owners stay in the app.** A role is given or changed up to `admin`. Deactivating everywhere is refused with
  `409` for an Organization Owner and for the only owner of a workspace.
- **A new workspace needs an owner**, who is an Organization Owner: `ownerEmail`, else the person who made the
  token while they hold that role, else the oldest Organization Owner. The create can also answer with one API
  token for the new workspace (`apiToken`), shown once. No token is made for a workspace that already exists.
- **An invitation made with a token works while the token does**, so revoking a leaked token takes back what it
  offered. The answer carries no invitation link.

## What the external API covers

| Area                | Endpoints                                                                                            |
| ------------------- | ---------------------------------------------------------------------------------------------------- |
| Contacts            | `/contacts`, `/contacts/batch`, `/contacts/{id}/tags`, `/contacts/{id}/consent`, `/contacts/{id}/confirmation-requests`, `/contacts/{id}/telegram-start-links` |
| Privacy             | `/privacy-erasures`, `/privacy-data-exports`, `/contacts/{id}/data-exports`, `/visitors/{visitorId}`, `/destination-lookups` |
| Custom fields, tags | `/custom-fields`, `/tags`                                                                            |
| Events              | `/events`, `/events/{eventId}`, `/events/actions`, `/events/properties`                              |
| Ad spend            | `/ad-spend`, `/ad-spend/batch`, `/ad-spend/{id}`, `/ad-spend-loads`, `/connections/{id}/ad-spend-reading`                |
| Segments            | `/segments`, `/segments/preview`                                                                     |
| Templates           | `/templates`                                                                                         |
| Images              | `/images`, `/images/{id}`                                                                            |
| Broadcasts          | `/broadcasts` lists every channel; `/email-broadcasts`, `/sms-broadcasts` and `/telegram-broadcasts` create, read and update, with `…/segment`, `…/schedule`, `…/report` and, for email and SMS, `…/test-send` |
| Automations         | `/automations`, `…/publish`, `…/revert`, `…/deactivate`, `…/report`                                  |
| Rules               | `/rules`, `…/publish`, `…/revert`, `…/deactivate`, `…/firing-previews`, `/rules/{id}/firings`        |
| Enrollments         | `/automations/{id}/enrollments`                                                                      |
| Transactional       | `/emails`, `/email-lint-reports`, `/emails/schema`                                                   |
| Messages            | `/messages`, `/messages/{id}`, `/contacts/{id}/messages`                                             |
| Consent             | `/unsubscribes`, `/unsubscribe-lifts`, `/suppressions`, `/confirmations`, `/engagement-tracking-consents` |
| Topics              | `/topics`, `…/archive`, `…/unarchive` (scopes `topics:read`, `topics:write`)                         |
| Sending domains     | `/sending-domains`, `/sending-domains/rates`                                                         |
| Tracking domains    | `/tracking-domains`                                                                                  |
| Test inbox          | `/captured-messages`                                                                                 |
| Integrations        | `/integrations`, `/integrations/{id}/key-rotations`                                                  |
| Webhooks            | `/webhooks`, `…/secret-rotations`, `…/test-deliveries`, `…/attempts`, `…/redeliveries`               |
| Workspace           | `/workspace`, `/workspace/sending-rules`, `/workspace/control-group-report`, `/attention`, `/brand-kit`, `/audit-entries` |

### Example: upsert contacts

```sh
curl https://sphericon.example.com/api/contacts/batch \
  -H "Authorization: Bearer $SPHERICON_TOKEN" \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: $(uuidgen)" \
  -d '{"contacts":[{"subjectId":"user_42","email":"ada@example.com","firstName":"Ada"}]}'
```

### Example: upload an image

`POST /images` takes the file's bytes as the body and answers its permanent public `url`, which you put
in an email. It takes a PNG, a JPEG or a GIF, told from the bytes, up to 5 MiB unless the instance sets
another limit. An instance with no storage for uploads answers `409` with the code
`image_storage_not_configured`.

```sh
curl https://sphericon.example.com/api/images \
  -H "Authorization: Bearer $SPHERICON_TOKEN" \
  -H "Content-Type: application/octet-stream" \
  -H "Idempotency-Key: $(uuidgen)" \
  --data-binary @logo.png
```

## Ids

Every resource is named by its id, an opaque string: `"57"`, in a body and in a path
(`/contacts/57`). Store it and send it back as you got it; do not parse it, compare it by size or
build one. A Workspace is named the same way, and so is every id in a webhook body. An id the
contract's `EntityId` pattern does not admit (`^[1-9][0-9]{0,17}$`: digits, no leading zero) is
refused with `400` before anything looks it up, not answered `404`.

## Creating and updating

A create answers `201` with the new resource and its address in the `Location` header.

A read of a resource, and every write that answers one, carries its revision as the `ETag` header
(`"3"`). An update is a `PATCH` with `Content-Type: application/merge-patch+json`
([RFC 7396](https://www.rfc-editor.org/rfc/rfc7396)): a field the body leaves out keeps its value,
and `null` clears it. It names the revision it was made on in `If-Match`, so an edit never undoes
one made since the read: `428` without the header, `412` when the resource has moved. Read it again
and retry. The same holds for the actions that publish, revert, schedule or set a Broadcast's
segment, and for MCP tools. A `DELETE` names no revision.

```sh
# Read the contact and keep its ETag
curl -i https://sphericon.example.com/api/contacts/57 \
  -H "Authorization: Bearer $SPHERICON_TOKEN"
# HTTP/2 200
# etag: "3"

# Change one field; every other field is kept
curl -X PATCH https://sphericon.example.com/api/contacts/57 \
  -H "Authorization: Bearer $SPHERICON_TOKEN" \
  -H "Content-Type: application/merge-patch+json" \
  -H 'If-Match: "3"' \
  -d '{"firstName":"Ada","city":null}'
```

An action that is not an update is `POST /{id}/<verb>`, for example
`POST /email-broadcasts/{id}/cancel`.
A resource's state is read-only: you move it by an action. A Broadcast's `sendState`, an Automation's and a Rule's `activityState`, an Enrollment's `progressState`, a Message's `deliveryState` and a Tracking domain's `rotationState` and `servingState` are fields you read and filter by, never ones you write.

### Scheduling a broadcast

`POST /email-broadcasts/{id}/schedule`, and the same under `/sms-broadcasts` and
`/telegram-broadcasts`, takes a `schedule` of one of two kinds. It needs the `broadcasts:send` scope and the broadcast's revision in `If-Match`:

```sh
# One moment
curl https://sphericon.example.com/api/email-broadcasts/57/schedule \
  -H "Authorization: Bearer $SPHERICON_TOKEN" \
  -H "Content-Type: application/json" \
  -H 'If-Match: "3"' \
  -d '{"schedule":{"kind":"moment","at":"2027-04-01T08:00:00Z"}}'

# 10:00 in each recipient's time zone
curl https://sphericon.example.com/api/email-broadcasts/57/schedule \
  -H "Authorization: Bearer $SPHERICON_TOKEN" \
  -H "Content-Type: application/json" \
  -H 'If-Match: "3"' \
  -d '{"schedule":{"kind":"localTime","date":"2027-04-01","time":"10:00"}}'
```

A broadcast answers the same `schedule`, or `null` when it has none; a `localTime` one adds `startsAt` and
`endsAt`, between which the send runs. A local time that has already come in UTC+14 is a `409` with the
code `local_time_passed`. How such a send behaves is in
[Sending email](/docs/guide/sending#local-time-in-each-recipients-time-zone).

## Pagination

A list takes `page` (from 1, the default) and `pageSize` (25 by default, at most 100), and answers the
exact totals beside the items:

```json
{ "items": [], "totalItems": 0, "totalPages": 0 }
```

Read pages up to `totalPages`; a page past the last one is empty. History, such as Audit entries,
Messages and Enrollments, comes newest first, and so do Images, and the other lists by ascending id. A list has no `sort` and no
field selection; it filters by named parameters of its own, such as `channel` or `archived` on Broadcasts and `progressState` on an automation's Enrollments. A set that does not grow with a Workspace's data, such as a
Sending domain's rates, answers `{ "items": [] }` in one response with no pages.

```sh
curl "https://sphericon.example.com/api/contacts?page=2&pageSize=100" \
  -H "Authorization: Bearer $SPHERICON_TOKEN"
```

The lists you are most likely to filter; the filters of one request combine with AND:

| List            | Filters                                                                                           |
| --------------- | ------------------------------------------------------------------------------------------------- |
| `GET /contacts` | `segmentId`, `tag`, `createdAfter`, `updatedAfter`                                                |
| `GET /events`   | `action`, `contactId`, `broadcastId`, `automationId`, `createdAfter`, `createdBefore`             |
| `GET /messages` | `broadcastId`, `automationId`, `kind`, `deliveryState`, `createdAfter`, `createdBefore`           |

An `…After` includes its moment and a `…Before` does not. To keep a copy of your contacts current, ask for
`updatedAfter` a few minutes before your last read and match them by `id`: a write that was still running
then shows up in the overlap. A deleted contact is in no list; the `contact.erased`
[webhook](/docs/guide/webhooks) reports it. No filter takes an address: find the contact with
`POST /contacts/lookups`, then read `GET /contacts/{id}/messages`.

## Batches

`POST /contacts/batch` takes up to 1000 contacts and `POST /events` up to 1000 events. A full batch
may not finish within the time a request has, so start with 200 items and see
[Loading history into a new setup](/docs/guide/tracking#loading-history-into-a-new-setup) before you
raise that. `POST /ad-spend/batch` takes up to 1000
[ad spend rows](/docs/guide/ad-spend#send-spend-through-the-api). Items are processed independently: one
failure does not roll back the others. The response is `200` with one result per item, in request order, with its zero-based `index`:

```json
{
  "results": [
    { "index": 0, "status": "created", "contactId": "101", "error": null },
    {
      "index": 1,
      "status": "failed",
      "error": {
        "status": 400,
        "title": "Bad Request",
        "code": "invalid_request",
        "detail": "…",
        "errors": [{ "pointer": "/contacts/1/email", "code": "invalid_value", "detail": "…" }]
      }
    }
  ]
}
```

Contact items have the status `created`, `updated` or `failed`; event items `accepted` or
`failed`. A failed item carries its `error` shaped like a [problem](#errors) (`code`, `status`,
`detail` and `errors`, whose pointers are into the request, such as `/contacts/1/email` or
`/events/1/action`); `error` is `null` on a success. Both also take `backfill: true` to load
history: it is recorded and segments see it, but no automation enrolls on it and no webhook endpoint
receives it. See [Loading history into a new setup](/docs/guide/tracking#loading-history-into-a-new-setup).
A request refused as a whole, such as a body that is not valid or more than 1000 items, is a `400`
problem; a `backfill` batch sent while another one runs is refused whole with `429`
(`backfill_in_progress`). Contacts are matched by their alias keys (`subjectId`, `email`, `phone`), so a batch is
safe to repeat. An item whose `subjectId` finds a contact replaces its `email` and `phone`; see
[Change a person's email or phone](/docs/guide/tracking/#change-a-persons-email-or-phone). `POST /events` takes one event as a list of one.

## Errors

Errors are [RFC 9457](https://www.rfc-editor.org/rfc/rfc9457) `application/problem+json`, and every
one carries a `code`, the machine-readable reason to branch on:

```json
{
  "status": 400,
  "title": "Bad Request",
  "code": "invalid_request",
  "detail": "…what went wrong…",
  "errors": [
    { "pointer": "/email", "code": "invalid_value", "detail": "…why this field was refused…" }
  ]
}
```

`status`, `title` and `code` are always present, and `detail` for client errors. `errors` lists
each field of the request body the problem is about: `pointer` is a
[JSON Pointer](https://www.rfc-editor.org/rfc/rfc6901) into the body (`/content/subject`; an item
of an array is named by its index, counted from 0, as in `/entries/1/name`), and each has its own
`code` and `detail`. Server errors (`5xx`) carry no detail; quote the `X-Request-Id` response
header when you report one. The catalog of codes only grows within a
[version](#versions): treat a code you do not know as the generic one of the status.

| Status | Meaning                                                                                      |
| ------ | -------------------------------------------------------------------------------------------- |
| `400`  | The input was refused: it could not be parsed, a field is invalid, or it names a property the API does not declare. |
| `401`  | The token is missing, invalid, revoked or expired.                                           |
| `403`  | The token lacks the required scope.                                                          |
| `404`  | The resource does not exist in this workspace, or belongs to another.                        |
| `409`  | The state of the resource refuses the action, or a request with the same `Idempotency-Key` is still in flight (`idempotency_key_in_use`). |
| `412`  | `If-Match` names a revision the resource has moved past (`revision_changed`).                |
| `413`  | The body is larger than the configured limit.                                               |
| `422`  | An `Idempotency-Key` was reused with another request body (`idempotency_key_reused`).        |
| `428`  | A write that needs `If-Match` came without it (`precondition_required`).                     |
| `429`  | A rate limit was reached; wait for `Retry-After` seconds.                                    |

A request body is a closed object: a property the API does not declare, at any depth, is refused
with `400` and the code `unknown_property` instead of being ignored. A misspelt optional field
(`segment_id` for `segmentId`) never goes through as if it had been left out.

The maps whose keys are yours stay open: a Contact's `customFields`, an Event's `properties` and an
email's `variables` take any key. Responses stay open too: a later release may add a property to a
response, so ignore the ones you do not know. Every property a response declares is present, `null`
when it has no value.

## Idempotency

Every `POST` that creates or acts accepts an optional `Idempotency-Key` header (a read-only `POST`
such as `/privacy-data-exports`, `/destination-lookups` or `/segments/preview` does not): a value you
choose, such as a UUID, at most 255 characters. The key is held whatever the case of the `Bearer`
scheme in `Authorization`. Repeating a request with the same key replays the stored
response without doing the work again, so a retry after a timeout is safe, for example for
`POST /emails`, which would otherwise send a second email. A key belongs to the API token that used
it and is kept for 24 hours. Reusing a key with another request is a `422` (`idempotency_key_reused`), and a repeat that
arrives while the first request is still running gets `409` (`idempotency_key_in_use`). A `5xx`
or `429` answer is not kept: the key is freed and the retry runs the request again. Nor is a
[batch](#batches)'s `200` kept when an item in it failed with a `5xx` status, such as
`internal_error` or `not_processed`: send the whole batch, or just those items, under the same key. A replayed response carries the
`Idempotent-Replayed` header. An Event's `clientEventId` is its own, longer-lived deduplication and
works without the header.

## Rate limits

A response carries the token's remaining allowance in the `RateLimit` header and its quotas in
`RateLimit-Policy`, as the [IETF draft](https://datatracker.ietf.org/doc/draft-ietf-httpapi-ratelimit-headers/)
defines them: `"default";q=100;w=60` is 100 requests in a window of 60 seconds, and
`"default";a=94;w=41` is 94 left for 41 more seconds. A request over a limit is answered `429` with
`Retry-After`, the seconds to wait; the problem body repeats it as `retryAfter`. There are no
`X-RateLimit-*` headers.

## Recording and lifting an opt-out

An unsubscribe on email names its sending source, with no default: `broadcasts` is too little for a
person who left all marketing and `everything` too much for one who left a newsletter. A request
without `sendingSource` is refused. On SMS and Telegram only `everything` is accepted and it is the
default.

```sh
curl https://sphericon.example.com/api/unsubscribes \
  -H "Authorization: Bearer $SPHERICON_TOKEN" \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: $(uuidgen)" \
  -d '{"channel":"email","destination":"ada@example.com","sendingSource":{"kind":"broadcasts"}}'
```

A source is `broadcasts`, `everything`, an automation or a Topic (`{"kind":"topic","topicId":"…"}`).
An opt-out your token records has the `via` `api`. When the person ticks the box again in your own
account page, `POST /unsubscribe-lifts` (same body, `contacts:write`) lifts it. It lifts only an
email opt-out an API token recorded: any other (the person's link, a mailbox provider's button, a
member, an import, a rule's `record_opt_out`) is a `409` `unsubscribe_not_liftable` whose `via` says
how the person stopped, so your page can tell them how to come back. It lifts no suppression and
records no confirmation, and it is no MCP tool.

## Personal data stays out of URLs

An email address or a phone number never travels in a path or a query string, where proxies and traces log
it. To erase or export a contact by email, name it in the body:
`POST /privacy-erasures` and `POST /privacy-data-exports` (see
[Answering a GDPR request](/docs/guide/gdpr)), and to read the state of an address with no Contact,
`POST /destination-lookups`. A Contact's own consent is `GET /contacts/{id}/consent`, and the
records themselves are read by id (`GET /suppressions/{id}`, `GET /unsubscribes/{id}`).

## Operating Sphericon with an agent

The same binary serves an MCP endpoint at `/mcp`. Its tools are projected from the external API
contract, so token scopes, workspace scoping and errors behave exactly as they do over `/api`.
See [MCP for agents](/docs/guide/mcp).

## Webhooks

Register an endpoint with `POST /api/webhooks` to be notified when things happen. See
[Webhooks](/docs/guide/webhooks) for the events, payload, signature check and retries.
