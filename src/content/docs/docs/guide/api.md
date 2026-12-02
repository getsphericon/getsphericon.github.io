---
title: "API"
---

Sphericon exposes three HTTP surfaces. All are described by OpenAPI documents generated from
TypeSpec, which is the single source of truth; you will find them in the repository under
`openapi/`. Every operation of the external API is documented in the [API reference](/docs/api/).

| Surface      | Base path  | Used by                             | Auth                            |
| ------------ | ---------- | ----------------------------------- | ------------------------------- |
| **External** | `/api`     | Your backend and automation         | `Authorization: Bearer <token>` |
| **Collect**  | `/collect` | The browser tracker and your server | `x-collect-key` header          |
| **Site**     | `/site`    | The Sphericon web app itself        | Session, per workspace          |

The site API is the web app's own backend and may change with the UI. Build on the external and
collect APIs.

## Tokens and scopes

Create an API token under **Settings → Developers**. Each token carries scopes, so you can hand an
integration only what it needs, for example:

- `contacts:read`, `contacts:write`, and the separate `contacts:erase` to delete (erase) a contact
- `contacts:export` to export one contact's data (`POST /contacts/export`)
- `suppressions:write` to add a suppression (`POST /suppressions`)
- `events:write`
- `segments:read`, `segments:write`
- `broadcasts:write`, and the separate `broadcasts:send` to actually send
- `automations:read`, `automations:write`, and the separate `automations:publish` to make a draft live (these cover rules too)
- `enrollments:read` to read where each Contact is in an automation, and why a failed one failed
- `emails:send` for transactional mail
- `webhooks:read`, `webhooks:write`, and the separate `webhooks:regenerate` (replace an endpoint's signing secret) and `webhooks:test` (send it a sample event)
- `integrations:read`, `integrations:write` for sending providers (credentials are write-only: no response ever contains a password or secret key)
- `sending_domains:read`, `sending_domains:write` for sending domains: create one, publish the returned DKIM record, then `POST /sending-domains/{id}/verify` and read the domain to see whether it verified (the DKIM private key is never returned)
- `tracking_domains:read`, `tracking_domains:write` for the workspace's [tracking domain](/docs/guide/deliverability#tracking-domain): `POST /tracking-domains` sets a host, publish the returned CNAME, then `POST /tracking-domains/{id}/verify`; `tracking_domains:write` needs an Owner or an Admin
- `captured_messages:read`, `captured_messages:write` for the [Test inbox](/docs/guide/sending#test-inbox): list and read what it kept, delete one or all
- `export:read` (Enterprise) for the Export streams, `GET /export/events` and the other streams, which read a Workspace's rows page by page into a warehouse; see the [Export streams guide](/docs/export-streams) for the cursor, the overlap and a ClickHouse example

Sending, publishing, erasing, exporting and suppressing have their own scopes, so a token that can edit drafts cannot send mail and a token that can write contacts cannot erase, export or suppress them.

## Personal tokens

A member can also create a **personal token** in **Settings → Developers**, for the scripts and tools
they run. It is shown once, may expire, and acts as its member: it can do no more than the member's
role allows at the moment of each request, and it stops working when the member leaves the
workspace. What it does is recorded in the audit log as done by that member. Owners and admins see
and revoke everyone's personal tokens, and API tokens, which belong to the workspace and outlive
whoever made them, are managed by owners and admins only.

## What the external API covers

| Area                | Endpoints                                                            |
| ------------------- | -------------------------------------------------------------------- |
| Contacts            | `/contacts`, `/contacts/batch`, `/contacts/{id}/tags`                |
| Custom fields, tags | `/custom-fields`, `/tags`                                            |
| Events              | `/events`, `/events/batch`, `/events/actions`                        |
| Segments            | `/segments`, `/segments/preview`                                     |
| Templates           | `/templates`                                                         |
| Broadcasts          | `/broadcasts`, `…/segment`, `…/schedule`, `…/test-send`, `…/report` |
| Automations         | `/automations`, `…/publish`, `…/revert`, `…/deactivate`, `…/report` |
| Rules               | `/rules`, `…/publish`, `…/dry-run`, `/rules/{id}/firings`            |
| Enrollments         | `/automations/{id}/enrollments`                                      |
| Transactional       | `/emails`                                                            |
| Consent             | `/unsubscribes`, `/suppressions`                                     |
| Sending domains     | `/sending-domains`, `/sending-domains/rates`                         |
| Test inbox          | `/captured-messages`                                                 |
| Webhooks            | `/webhooks`                                                          |

### Example: upsert contacts

```sh
curl https://sphericon.example.com/api/contacts/batch \
  -H "Authorization: Bearer $SPHERICON_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"contacts":[{"subjectId":"user_42","email":"ada@example.com","firstName":"Ada"}]}'
```

## Ids

Every resource is named by its id, the number of its row, written as a decimal string so that
JavaScript never rounds it: `"57"`, in a body and in a path (`/contacts/57`). A Workspace is named
the same way. Webhook bodies carry the same ids as JSON numbers.

## Pagination

List endpoints take `page` (1-based, default 1) and `pageSize` (default 25) and return:

```json
{ "items": [], "page": 1, "pageSize": 25, "totalItems": 0, "totalPages": 0 }
```

## Batches

`POST /contacts/batch` and `POST /events/batch` take up to 1000 items. Items are processed
independently: one failure does not roll back the others. The response has one result per item,
in request order, with its zero-based `index`:

```json
{
  "results": [
    { "index": 0, "status": "created", "contactId": "101" },
    { "index": 1, "status": "failed", "error": "email is invalid" }
  ]
}
```

Contact items have the status `created`, `updated` or `failed`; event items `accepted` or
`failed`. Contacts are matched by their alias keys (`subjectId`, `email`, `phone`), so a batch is
safe to repeat.

## Errors

Errors are [RFC 7807](https://www.rfc-editor.org/rfc/rfc7807) `application/problem+json`:

```json
{
  "status": 422,
  "title": "Unprocessable Entity",
  "detail": "…what went wrong…"
}
```

`status` and `title` are always present, and `detail` for client errors. Server errors (`5xx`)
carry no detail; quote the `X-Request-Id` response header when you report one.

| Status | Meaning                                                               |
| ------ | --------------------------------------------------------------------- |
| `400`  | The request could not be parsed, or its body has an unknown property. |
| `401`  | The token is missing, invalid, revoked or expired.                    |
| `403`  | The token lacks the required scope.                                   |
| `404`  | The resource does not exist in this workspace.                        |
| `413`  | The body is larger than the configured limit.                         |
| `409`  | A request with the same `Idempotency-Key` is still in flight.         |
| `422`  | Validation failed, or a reference points at another workspace's row.  |

A request body is a closed object: a property the API does not declare, at any depth, is refused
with `400` instead of being ignored. A misspelt optional field (`segment_id` for `segmentId`) never
goes through as if it had been left out. `errors` names the property by its path:

```json
{
  "status": 400,
  "title": "Bad Request",
  "detail": "…",
  "errors": { "content.subjct": ["unknown property: the contract does not declare it"] }
}
```

An item of an array is named by its index, counted from 0: `condition.rules.1.field` is the field
of a Segment condition's second rule.

The maps whose keys are yours stay open: a Contact's `customFields`, an Event's `properties` and an
email's `variables` take any key. Responses stay open too: a later release may add a property to a
response, so ignore the ones you do not know.

## Idempotent sends

`POST /emails` accepts an `Idempotency-Key` header. Repeating a request with the same key replays
the original result without sending a second email, so it is safe to retry after a timeout. A
repeat that arrives while the first is still running gets `409`.

## Operating Sphericon with an agent

The same binary serves an MCP endpoint at `/mcp`. Its tools are projected from the external API
contract, so token scopes, workspace scoping and errors behave exactly as they do over `/api`.
See [MCP for agents](/docs/guide/mcp).

## Webhooks

Register an endpoint with `POST /api/webhooks` to be notified when things happen. See
[Webhooks](/docs/guide/webhooks) for the events, payload, signature check and retries.
