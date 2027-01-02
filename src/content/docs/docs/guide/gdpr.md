---
title: "Answering a GDPR request"
---

If you send to people in the EU, your Workspace is the data controller and Sphericon is your processor.
When a contact asks what you hold about them (access, GDPR Art. 15/20) or asks you to delete them
(erasure, Art. 17), you answer it from your Workspace. There is no self-service form for the
contact: both actions are done by your own team. The design is recorded in
[ADR 0021](https://github.com/getsphericon/sphericon/blob/main/docs/adr/0021-gdpr-erasure-and-export.md).

## Access request: export one contact

Export produces one JSON file with everything held about a single contact. It is streamed as a
download, so a contact with many events is fine.

- **Site UI:** open the contact and choose **Export**. Owners and admins can do it.
- **External API, by email:** `POST /api/privacy-data-exports` with the `email` in the body, so no
  address is ever put in a URL. It answers `404` when no contact holds the address.
- **External API, by id:** `POST /api/contacts/{id}/data-exports`, with no body.

Both need the `contacts:export` scope, and MCP exposes both (`privacy_data_exports_create` and
`contact_data_exports_create`).

```sh
curl https://sphericon.example.com/api/privacy-data-exports \
  -H "Authorization: Bearer $SPHERICON_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"email":"ada@example.com"}' \
  -o ada-export.json
```

The file contains the contact (`contact`), its `tags`, `visitors` (each with its `visitorId` and
`namespace`), all `events` (each with its `visitorNamespace`), the `unsubscribes`,
`suppressions` and `confirmations` for its addresses, and the delivery metadata of its
`outboundMessages` and `broadcastRecipients`. Rendered message bodies are not included: the file
holds the person's data, not your campaign content.

The file follows a documented schema, `ContactExportDocument` in the OpenAPI document: keys are
camelCase, ids are strings, timestamps are RFC 3339, and a value the contact has none of is `null`. The Workspace id and internal references (idempotency keys, run ids) are not part of it.

To show a person the proof of their consent without a full export, read it from the API: `GET
/api/contacts/{id}/consent` gives, per channel, the confirmation (when and how the address
consented, with the wording, source and brand kept), the standing suppression and opt-outs, the
engagement tracking consent and the history of every address the contact held. For an address that
holds no contact, `POST /api/destination-lookups` takes the address in the body, as `destination`, and answers its
suppression, confirmation, unsubscribes and engagement tracking consent. Both need `contacts:read`.

## Erasure request: erase one contact

Deleting a contact is erasure. There is no softer delete that keeps personal data, and no way to
undo it.

- **Site UI, from the contact:** open the contact and choose **Erase**, then confirm. Only Workspace
  owners and admins see the action; anyone else is refused. The Contacts list has no delete action.
- **Site UI, from an address:** use Privacy requests (below).
- **External API, by id:** `DELETE /api/contacts/{id}` with a token that has the `contacts:erase`
  scope. A token with only `contacts:write` is refused. MCP inherits the scope (`contacts_delete`).
- **External API, by email:** `POST /api/privacy-erasures` with the `email` in the body, under the
  same `contacts:erase` scope (MCP: `privacy_erasures_create`). The address travels in the body, never in a URL. By email it erases the contact with that
  address and also anonymizes the delivery records of an address that never had a contact (for
  example a one-off transactional send). It succeeds also when nothing holds the address.
- **External API, by visitor id:** `DELETE /api/visitors/{visitorId}`, under the same scope (MCP:
  `visitors_delete`). It erases the contact the visitor is bound to, or, for an anonymous visitor that
  never identified, the visitor and its events, and succeeds also when nothing is found. A visitor id
  belongs to a [namespace](/docs/guide/tracking#visitor-ids-and-their-namespace): add
  the query parameter `visitorNamespace` with the permanent platform ID (for example, `segment` or `rudderstack`)
  for an id a customer data platform assigned. The default is `tracker`.

Erasure is synchronous and atomic: it either completes or
changes nothing, and it answers `204` with no body. A contact id that names no contact of the Workspace is
reported as not found.

### Privacy requests: start from an address

A request usually arrives as an email address, and your Workspace may hold no contact for it any
more. **Privacy requests**, under **Settings → Privacy and consent**, start from the address instead of
a contact. Only Workspace owners and admins see it; anyone else is refused.

1. Choose **Look up an address**, type the address the person wrote from and choose **Look up**.
2. The result shows counts only, never content: whether a contact is held, and how many events,
   delivery records, unsubscribes and suppressions the Workspace holds for the address. Nothing
   held is a valid answer: the lookup shows that nothing is held, not an error.
3. **Export** downloads the data export file described above. It is enabled only while a contact
   is held for the address.
4. **Erase** asks you to confirm, then runs the same erasure as the API does by email. It is offered
   only while a contact or delivery records hold the address: opt-outs alone are not erasable.

A second lookup after an erasure shows the result of the first request: no contact, no events,
anonymous delivery records no longer counted against the address, and only the kept unsubscribes
and suppressions. Those opt-outs stay so the person is still never mailed; Erase is disabled, and
if nothing else remains the lookup says nothing is held.

### Work already under way

Erasure also stops what was about to happen to the person, in the same transaction:

- The contact's automation runs are deleted, so no further step is sent.
- The contact's recipients in Broadcasts that have not been sent are removed, and the Broadcast's
  recipient total shrinks with them. A Broadcast left with nothing pending settles as sent.
- Queued background work that refers to the contact or its address is deleted from the internal
  queues: the domain-event jobs that name the contact by id, address or phone (waiting, retrying
  or failed and kept for a retry alike), queued automation work, queued Broadcast sends and
  queued webhook deliveries whose payload names the contact or its address, and queued
  **Call a URL** steps of its automation runs. A failed step's response excerpt is kept on the run,
  so it is deleted with the run.
- A send that was queued just before the request is dropped at the last check before delivery,
  because the contact no longer exists. A message already handed to the email provider is not
  recalled.
- Work that is already running when the erasure runs is not interrupted, and it finishes with what
  it does next. An event of the contact that was being processed at that moment may still reach
  your webhook endpoints, or a member's notification, after the `contact.erased` delivery; a
  webhook delivery already in progress keeps retrying for up to 72 hours. These go only to your
  own endpoints and members. If you erase downstream copies on `contact.erased`, also drop a
  delivery that arrives later for a contact you have already erased.

### What Erasure removes, anonymizes and keeps

| Data                                                     | Result                                                                                             |
| -------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| The contact, its tags and custom field values            | Deleted                                                                                            |
| Visitors (anonymous devices) bound to the contact        | Deleted                                                                                            |
| Events you tracked for the contact                       | Deleted                                                                                            |
| `email.confirmed` and `sms.confirmed` events and the confirmation record | Deleted (a new confirmation is needed if the person returns)                                       |
| Automation runs                                          | Deleted                                                                                            |
| System events of messages and opt-outs (`message.sent`, `email.opened`, `email.bounced`, `email.unsubscribed` and the like) and `contact.created` | Kept as anonymous rows: identity cleared, properties reduced to facts such as the channel, the sending domain, the reason and the bounce kind |
| Other system events: tags and fields, automations, on-site forms, visits to your site, messages the person sent, tracking consent they gave | Deleted |
| Outbound messages and broadcast recipients               | Kept as anonymous rows: address and contact reference cleared                                      |
| Unsubscribes and suppressions                            | Kept with the plain address, contact reference cleared                                             |

The anonymous rows keep their status and timing, so your complaint rate, bounce rate and billable
usage do not change after a request. Unsubscribes and suppressions are the minimum kept to keep
honoring the person's refusal: if the same person is imported or identified again they become a new,
clean contact, but mail to an address they opted out of is still refused. Erasure does not block
re-creating a contact.

Application logs carry no email addresses or phone numbers, so there is nothing to scrub there.

## Downstream cleanup: the `contact.erased` webhook

Each Erasure records one immutable `contact.erased` event: when it happened, which requester (a user
or an API token) made it, and what kind of identifier was used. The stored event holds no email and
no contact id, so it is not personal data; keep it as your proof that the request was honored.

To let you erase your own copies (CRM, warehouse, product database), the same event is delivered to
your [webhook endpoints](/docs/guide/api#webhooks) (an endpoint with no event filter receives it, or
select `contact.erased`). The delivery body is the standard webhook payload; its `data` carries:

```json
{
  "type": "contact.erased",
  "workspaceId": "42",
  "data": {
    "subjectId": "user-1234",
    "identifierKind": "contact_id",
    "requesterKind": "api_token",
    "requesterId": "7",
    "contactId": "1234",
    "visitors": [{ "visitorId": "v_1", "namespace": "tracker" }],
    "emailHash": "9f86d081884c7d659a2f...",
    "phoneHash": null
  }
}
```

`data.subjectId` is the contact's own `subjectId` (your user id for the person) or, when the
contact had none, its Sphericon contact id; an Erasure by an address that matched no contact has
none. It exists only in the delivered payload and is never stored on the event. The payload also
carries the keys the Erasure matched on: `contactId` (`null` when no contact matched), `visitors`,
and `emailHash` and `phoneHash` (lowercase hex SHA-256 of the lowercased address and of the phone
number, `null` when there was none). `visitors` lists each erased anonymous device as
`{visitorId, namespace}`, with the namespace of its id (`tracker` or the permanent platform ID). A device is matched on both. The address and the phone themselves are
never in the message.

If you keep a copy in a warehouse, delete the rows that match any of these keys. Deliveries are retried, so a receiver may see duplicates; dedupe on the delivery id
(the `webhook-id` header).

A [Warehouse feed](/docs/guide/warehouse-feed#when-a-person-is-erased) takes the person out of its own tables by itself,
at its next load.

## Visitors who never became contacts

A visitor who never became a contact is deleted some time after their last visit, with their events. No one has to ask
for it. Under **Settings → Privacy and consent**, in **Unidentified visitors**, an owner or an admin sets how long they are
kept: 1, 3, 6, 13 or 25 months. The default is 13 months.

- **The deletion runs once a day and cannot be undone.** A longer period set later brings nobody back. Before a shorter
  one is saved, the page says how many visitors are past it now.
- **What stays:** contacts and all their events, and every order, also one of a guest. The system events that an erasure
  [keeps without the person](#what-erasure-removes-anonymizes-and-keeps) are kept here the same way.
- **A person who becomes a contact after the deletion starts anew:** what they did before it, and the
  [source](/docs/guide/contact-sources) that first brought them, are gone.
- **A visitor with more than 100,000 events is not deleted.** A script makes that many, not a person.
- **Reports say so.** The reports of events, results, campaigns and ad links show a note when their period reaches back
  to where visitors were deleted, since some events may be missing there.
- **A [Warehouse feed](/docs/guide/warehouse-feed) follows:** its next load takes the same events out of your database.
- **It is not an erasure:** it records no `contact.erased` event and calls no webhook.

If you run Sphericon yourself, the first run after the upgrade to the release that adds this deletes the visitors past 13
months in every workspace, at 02:00 UTC. To keep them longer, set the period after the upgrade and before that hour. Back up
the database before the upgrade if you need that history.

## Backups

Erasure does not rewrite backups. A backup taken before a request still contains the person until
it ages out under your backup rotation. Two obligations follow:

1. **State your rotation window.** Know how long your backups are kept (on a self-hosted instance
   this is your own policy) and say so in your privacy policy.
2. **A restore must re-apply erasures.** After restoring a backup, erase again every contact erased
   since that backup was taken, before the data is used. The ledger is the `contact.erased` events
   recorded in the Workspace's event log (list them with `GET /events?action=contact.erased` and the
   `events:read` scope, or in the app under **Live Events**) together with your own request
   records. Because the stored events deliberately carry no identifier, map each one back to the
   person through your request records, or through the `subjectId` your webhook receivers logged.
