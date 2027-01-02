---
title: "Tracking visitors and events"
---

Tracking turns anonymous visits into contacts you can segment on. A small script runs in the
browser, assigns each device a visitor id, and sends events to your Sphericon instance.

## Add the tracker

Copy the installation snippet from **Settings → Data sources → Website** and add it to every page.
The same snippet installs tracking and [on-site forms and banners](/docs/guide/onsite-forms). It uses
the Workspace's collect key and two origins:

- The **Form host** serves `/t.js`, public configuration and forms. It uses
  `SPHERICON_FORM_URL` or falls back to `SPHERICON_APP_URL`.
- The **tracking origin** receives events and Identify calls at `/collect`. It uses the Workspace's
  serving [Tracking domain](/docs/guide/deliverability#tracking-domain) when set up. Otherwise it
  uses `SPHERICON_TRACKER_URL` or falls back to `SPHERICON_APP_URL`.

If you install the tracker with a plain tag, use the Form host in `src` and the tracking origin
in `data-collect-url`:

```html
<script
  async
  src="https://forms.example.com/t.js"
  data-collect-key="YOUR_COLLECT_KEY"
  data-collect-url="https://t.example.com"
></script>
```

For a Content Security Policy, allow the Form host in `script-src` and both origins in
`connect-src`. Authorize the inline installation snippet using your site's CSP nonce or hash.
A browser that blocks the tracking origin can still use non-personalized forms as long as it
can reach the Form host.

A site built with a bundler can import the tracker as a module instead, `@sphericon/analytics`:
`initTracking`, `track`, `identify`, `reset` and the rest are in the
[browser SDK reference](/docs/sdk/analytics/).

With Tracker consent, the tracker stores a first-party `sph_vid_<collect key>` cookie as the visitor id. The cookie is
set on your site's main domain, so `www.example.com` and `shop.example.com` share one visitor. Sites on different
domains can [hand the visitor over](#two-domains-of-one-company). The current
[visit](#visits) is kept in `localStorage` as `sph_visit_<collect key>`: the time of the latest activity, and the
campaign parameters and referrer of the entry. The
tracker batches events and flushes them shortly after they are queued and when the page is hidden.
[Connect your consent banner](/docs/guide/tracker-consent) if the site asks visitors for consent.

## Visits

The tracker records a `visit.started` event by itself when a visit to your site starts. There is nothing to set up:
the installation snippet is enough. It needs the same [Tracker consent](/docs/guide/tracker-consent#visits-and-consent)
as any other event.

A visit starts on a page when:

- the browser has had no activity on your site for 30 minutes, or has no visit yet. Pages and tracked events
  count as activity;
- the visitor enters from another site. Your subdomains are the same site;
- the page address has campaign parameters (`utm_*` or a click ID) that differ from those of the current visit,
  such as after a click on another Google Ads or Meta Ads ad.

Otherwise the visit goes on. A move inside a single-page app, a reload and a step back or forward are not new
entries, and neither is a second entry from the same referring page within 30 minutes. After 30 minutes without
activity, a move inside a single-page app starts a visit with no campaign, and a reload or a step back or forward
starts one with no campaign and no referrer. A page that the browser loads ahead of time counts once it is shown.
`reset` ends the visit, and the next page starts a visit of the new visitor.

The event carries:

| Property                                                       | What it holds                                  |
| -------------------------------------------------------------- | ---------------------------------------------- |
| `url`                                                          | The entry page, without its query and fragment |
| `referrer`                                                     | The page before it, without its query and fragment, when the browser gives one |
| `utm_source`, `utm_medium` and other `utm_*`                   | The campaign parameters of the entry page      |
| `gclid`, `gbraid`, `wbraid`, `msclkid`, `fbclid`, `ttclid`     | The click IDs of the entry page                |

The rest of the query, the fragment and any credentials in the address are dropped before the event is sent, since
they may hold a token or an email address. The path stays: if yours can hold such a thing,
[hide that part of it](#hide-a-part-of-a-path).

You can count `visit.started` in [conditions](/docs/guide/segments), for example to find contacts whose visit came
with a given `utm_campaign`, and send it to a [webhook](/docs/guide/webhooks). It does not start a rule or an
automation, cannot be an automation's goal, exit or wait, and does not count as a result.

The tracker does not send `page.view`: [`trackPageView`](/docs/sdk/analytics/), or a `track` call with `page.view`,
stays yours to make, and its properties are sent as you give them. [On-site forms](/docs/guide/onsite-forms) count
visits of their own, by the 30 minutes alone.

Pages from an [event source](#event-sources-for-customer-data-platforms) start visits too.

A contact's [first and last source](/docs/guide/contact-sources) are read from its visits.

A visitor who never becomes a contact is
[deleted with their events](/docs/guide/gdpr#visitors-who-never-became-contacts) some time after their last visit, 13
months by default.

### Hide a part of a path

The path of a page may hold a secret or a name, as an invitation link, a password reset link or a customer's page
does. Give the tracker a `maskPath` function, and it writes the path before an address is stored or sent:

```js
window._spq = window._spq || []
_spq.push(['init', {
  maskPath: (url) => url.pathname.replace(/^\/invitations\/[^/]+/, '/invitations/:token'),
}])
```

It has to be queued before `t.js` runs. With a plain tag, put this above the tag. In the installation snippet, add
`maskPath` to the `init` command that is there, and with the module, to `initTracking`.

- **What it covers:** the addresses of your own site, subdomains included, in the page and the referrer of a visit, in
  what on-site forms record, and in `trackPageView`. It gets the address to write as a `URL`, which is not always the
  current page's.
- **It changes the path only.** Campaign parameters, click IDs and another site's referrer stay, so a contact's
  [source](/docs/guide/contact-sources) is still found.
- **If it fails**, or returns something that is not a path starting with `/`, the path is `/`. The visit is still
  recorded, and the error is reported to the page.
- **What it does not cover:** the properties you give to `track`, the page title, other scripts on the page, and events
  recorded before you added it. A visit already under way keeps the referrer it has.

An on-site form's rule about the entry referrer sees the masked path when the referrer is a page of your own site. The rules about
the page itself read its real address.

### Two domains of one company

A browser shares no cookie between `acme.example` and `acme-app.example`, so a person who goes from your site to your
app would be a new visitor there. To keep the visitor the same:

1. Load the tracker on both, with the same collect key.
2. Open **Settings → Data sources → Website** and, under **Your sites**, choose **Edit your sites** (owners and admins).
3. Add the host names of both. A host is matched exactly, so list `www.acme-app.example` on its own.

Someone who follows a link from one to the other then stays the same visitor, and the campaign that brought them to the
first is their [source](/docs/guide/contact-sources) when they sign up on the second. Anyone can read the list, since the
tracker loads it in the page.

Your links need no change. As one is followed, the tracker adds the visitor id to its fragment, and the tracker of the
other site takes it out of the address again. When your code opens the page, write the address as the person leaves:

```js
location.assign(window.sphericon.withVisitor('https://acme-app.example/signup'))
```

The second site starts a new visitor of its own when:

- the link is not `https`, or leads to a host that is not listed;
- the page opens more than 2 minutes after the click;
- either site has no [Tracker consent](/docs/guide/tracker-consent). Each site asks for its own. On the second, the
  visitor waits in the page until consent is given there;
- the link is opened with **Open in new tab** from the browser's menu, or its click handler calls `preventDefault()` or
  `stopPropagation()`. For such a handler, use `withVisitor`;
- a form on the first site submits to the second.

A browser that already has a visitor on the second site keeps that one. Whoever opens the address within the 2 minutes, before
the page has cleaned it, is taken for the same visitor.

## Send events and identify people

Commands queue on `window._spq`, so you can call them before the script has loaded.

```js
window._spq = window._spq || []

// Record something a visitor did
_spq.push(['track', 'viewed_pricing', { plan: 'team' }])

// Tell sphericon who this visitor is
_spq.push(['identify', { email: 'ada@example.com', subjectId: 'user_42' }])
```

`identify` binds the visitor to a contact and names its alias keys: `subjectId`, `email` and
`phone`. A phone that cannot be read as a number is left out when the call names another key.
Everything that visitor did earlier, while anonymous, is stitched onto the contact, so
pre-signup behavior becomes visible to segments.

The collect key sits in your page, so anyone can call `identify` with any address. On its own an
identify is therefore a **claim**: it finds or creates the contact by its keys, but gives a contact
that already exists no key it lacks and only the values it has none of, never replacing or clearing
one, and binds the visitor only while the visitor belongs to no other contact. A Telegram chat
started from the browser stays with the visitor and reaches no contact.

### Prove who is signed in

When a person signs in to your site, prove it with an **identity token**. Generate the identity
secret in **Settings → Data sources → Website**, under **Identity verification** (owners and admins,
**Generate secret**), keep it on your server, and have the server sign a JWT with HS256 for the
signed-in person when it renders the page:

```js
// On your server, for example with the jsonwebtoken package
const identityToken = jwt.sign(
  { sub: user.id, email: user.email, ...(user.emailVerified === true && { emailVerified: true }) },
  process.env.SPHERICON_IDENTITY_SECRET,
  { algorithm: 'HS256', expiresIn: '1h' },
)
```

`sub` is the `subjectId`; `email` and `phone` are optional, and at least one of the three is
required. `emailVerified`, as `true` beside `email`, says that your site has
[verified the address](/docs/guide/verified-address#from-the-browser). Leave it out otherwise: `false` takes back
any verification the address has, and a value that is not `true` or `false` refuses the identify. `exp` is
required and may be at most a day ahead. Pass the token to the page and send it with the identify:

```js
_spq.push(['identify', { identityToken: '<the token your server signed>', traits: { firstName: 'Ada' } }])
```

An identify that carries the token is **proven**: the contact's keys are the token's, it fills keys
and replaces values, [changes the email and phone](#change-a-persons-email-or-phone) of the contact its
`sub` finds, moves the visitor from another contact, and gives the contact the Telegram
chats started in that browser. A token that does not verify, or a key sent beside it that differs
from the token's, is refused with `422`. After a proven identify, `telegramStartLink()` asks for a
link of the proven contact. Regenerating the secret replaces it at once.

When the person signs out, tell the tracker, so the next person on the same browser is not taken
for them:

```js
_spq.push(['reset'])
```

`reset` forgets the identity token and starts a new visitor id; events already queued keep the
visitor they were made for.

### Recognize recipients who follow a tracked link

A person who follows a link of your message to your site lands as an anonymous visitor. Open
**Settings → Data sources → Website** (owners and admins). Under **Your sites**, list the host names of your
own sites, such as `shop.example.com`. A host is matched exactly,
so list a subdomain on its own. Then edit **Link identity tokens** and turn on
**Add link identity tokens to tracked links**. From then on, the click of a tracked link to an `https` address on
a listed host adds a signed token naming the recipient, in the `sph_lit` query parameter. The
token is added only when the click is recorded, so a message whose recipient refused tracking never
carries it, and it is ignored 7 days after its message was sent.

The tracker on the page removes the token from the address as it loads, and sends it on the
person's first click, key press or touch, so a link scanner that only loads the page binds no one.
The visitor is then bound to the recipient's contact and its earlier page views are stitched onto
it, as a claim binds: a visitor that already belongs to another contact stays where it is, and the
contact gets none of the visitor's Telegram chats. If the message was forwarded, whoever follows
the link is taken for the recipient; only a proven identify moves that visitor to someone else.

The same contract is available as an HTTP API if you would rather send from your server, using
the collect key in an `x-collect-key` header:

| Endpoint                        | Purpose                                                                                             |
| ------------------------------- | --------------------------------------------------------------------------------------------------- |
| `POST /collect/identify`        | Bind a `visitorId` to alias keys and traits, with an optional `identityToken`.                      |
| `POST /collect/events`          | Record a batch of events for visitors.                                                              |
| `POST /collect/link-identities` | Bind a `visitorId` with the link identity token of a tracked link; answers `204` whatever it binds. |

## Retrying from a server client

`/collect` is safe to retry. Give every event in `POST /collect/events` a `clientEventId`: an
id you choose, unique within the workspace (a UUID), generated once when the event happens and
reused on every retry. Give the batch the time you send it as `sentAt`, set again on every attempt.

```json
{
  "sentAt": "2026-03-14T09:30:05Z",
  "events": [
    {
      "visitorId": "v_1",
      "action": "viewed_pricing",
      "occurredAt": "2026-03-14T09:30:00Z",
      "clientEventId": "0b0a3c2e-6f0e-4d0e-9a41-5d0c2f8f6f11"
    }
  ]
}
```

- The answer is `200` with a result per event, in order. An event that is refused (a reserved action,
  an action over 255 characters, an event over 32 KB) is `failed` with its `error` and does not affect
  the others. Do not send it again.
- An event is dated by its age, `sentAt` less `occurredAt`, counted back from the moment it is received,
  so a client clock that is wrong moves nothing. Without `occurredAt` it happened when it was received.
- Resend the same events after a lost response: each `clientEventId` counts once. Two workspaces may
  use the same ID.
- When the database cannot be reached, `/collect` answers `503` with a `Retry-After` header (in
  seconds). Wait that long, then send the same batch with the same
  ids; back off exponentially if it keeps answering `503`. A restart of a single-host instance
  takes seconds, so a few retries cover it.
- `429` also carries `Retry-After`; retry it the same way. Other `4xx` answers refuse the whole batch
  and are not retryable: fix the request, or split it when it is over the size cap (`413`).

The browser tracker (`t.js`) does this for you: it gives every event a `clientEventId`, keeps
events it could not send (network error, `429`, `5xx`) in a bounded `localStorage` queue of 100
events (the oldest is dropped first), retries them with backoff (honouring `Retry-After`) and sends
what is left on the next page load. It retries an `identify` for up to half a minute.

## Contacts and identity

A contact is anchored by an internal id. Email, phone and `subject_id` are alias keys: each is
unique within the workspace and any of them may be absent. Events attach to the resolved
contact at ingest, never by email, so changing someone's email does not orphan their history.

### Change a person's email or phone

When a person changes their address on your site, send the new one as `email` (or `phone`) together
with your user id for them. The contact that id finds takes the new address. It works in the writes
your server vouches for:

- the API's batch upsert, with the `subjectId`:

  ```sh
  curl https://sphericon.example.com/api/contacts/batch \
    -H "Authorization: Bearer $SPHERICON_TOKEN" \
    -H "Content-Type: application/json" \
    -H "Idempotency-Key: $(uuidgen)" \
    -d '{"contacts":[{"subjectId":"user_42","email":"ada.new@example.com"}]}'
  ```

- an `identify` through an [Event source](#event-sources-for-customer-data-platforms) declared to
  receive only from server-side sources, with the `userId` and the new `email` among the traits;
- a tracker `identify` whose [identity token](#prove-who-is-signed-in) names the `sub` and the new
  `email`.

Any other identify, a form and a CSV import never replace an address: they only fill one the contact
lacks.

- **Send the new address under its own name.** A trait such as `newEmail` is an ordinary custom field
  and changes no address.
- **An address another contact holds is left out.** The rest is written, both contacts keep their
  addresses, and the item of a batch upsert carries the `keys_name_two_contacts` warning.
- **`null` removes no address** in these writes. `PATCH /contacts/{id}` does.
- **Opt-outs follow the person.** What they unsubscribed from at the old address stays unsubscribed at
  the new one, whichever way the address changed, in the app included. This is no new unsubscribe: it
  is recorded as `contact.opt_outs_carried`.
- **A confirmation and a suppression stay with the old address.** Texts always need the consent of the
  number they go to, so after a change of phone they stop until the new number has one. Marketing
  email stops the same way only while your workspace sends it only to
  [verified addresses](/docs/guide/verified-address): send `emailVerified: true` beside the new address if your
  site has verified it. No confirmation email is sent by itself: request one with `POST /contacts/{contactId}/confirmation-requests`. If the person
  gave you their consent for the new address or number, send its evidence in the same batch upsert
  item, as `emailConsent` or `smsConsent`.

### Visitor ids and their namespace

An anonymous device is a visitor, and a visitor id belongs to a **namespace**: `tracker` for the
ids the browser tracker and `/collect` assign. For an [Event source](#event-sources-for-customer-data-platforms),
use its permanent platform ID, such as `segment` or `rudderstack`. This ID survives a display name
change, reconnection or executor switch. The same text
in two namespaces is two visitors, so stitching, erasure and the data export always match an id
together with its namespace. Wherever a visitor id is shown it carries its namespace beside it:
`visitorNamespace` on an event in the data export and in the customer event webhook, and `visitors[]` (`visitorId` and `namespace`) in the
`contact.erased` webhook. Erasing by visitor id takes an optional
`visitorNamespace`; see [Answering a GDPR request](/docs/guide/gdpr).

## Core attributes

A trait named after a core attribute writes that attribute: `firstName`, `lastName`, `timeZone`,
`country`, `locale`, `birthday`, `city` and `avatar`. In a proven identify or through the API a value
you assert overwrites the stored one, `null` clears it and a missing key keeps it; a claimed identify
only fills an attribute the contact has none of. A value that is not valid for its attribute, such as
an unknown time zone, `USA` as a country or a photo address that is not https, is dropped, and the
rest of the identify still succeeds. `subjectId` only fills a contact that has none; `email` and
`phone` do too, unless the write [changes the person's address](#change-a-persons-email-or-phone). A
claimed identify fills none of the three on an existing contact. The tracker also sends the browser's time zone and language, which fill the time zone and
locale only while the contact has none.

## Custom fields

A trait you send through the API or an import under an unknown key is created as a typed **custom
field** with an inferred type, or you set the type yourself, for example a date-time. The tracker's
`identify` writes only custom fields the workspace has defined and drops other traits, so define the
fields your site sends first. A date without an offset is
read in the workspace time zone. From that moment it is a first-class, renameable field the segment builder
offers, not an anonymous bag of keys.

## Server-side events

Events you record from your backend use the API with a bearer token and the `events:write`
scope. `POST /events` takes a list of up to 1000 events, one for a single event, and answers a
result per event, in order, so one that fails does not affect the others:

```sh
curl https://sphericon.example.com/api/events \
  -H "Authorization: Bearer $SPHERICON_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"events":[{"action":"subscription_started","subjectId":"user_42"}]}'
```

```json
{ "results": [{ "index": 0, "status": "accepted", "error": null }] }
```

An event names its person by `subjectId`, `email` or `phone`, at least one of them. With several, the
first that finds a contact wins, in that order, and the event changes nothing on that contact. An event
of a person the workspace does not know creates the contact with the keys the event carries. That is not
a consent: the new contact gets no marketing email until one is recorded, with
`POST /confirmations` or with the contact in `POST /contacts/batch`.

### Loading history into a new setup

Bring the people and the events of an earlier system in this order. `"backfill": true` marks both as
history: segments see them, but no Automation enrolls on them and no webhook endpoint receives them,
so loading history never sends mail.

1. **Contacts**, to `POST /contacts/batch` with `"backfill": true`:

   ```sh
   curl https://sphericon.example.com/api/contacts/batch \
     -H "Authorization: Bearer $SPHERICON_TOKEN" \
     -H "Content-Type: application/json" \
     -d '{"backfill":true,"contacts":[{"subjectId":"user_42","email":"ada@example.com","firstName":"Ada","tags":["student"]}]}'
   ```

   Give each one the `subjectId` its events will name. Without `backfill` every new contact is a live
   `contact.created`, which starts a welcome Automation. A Member can load a CSV file in the app
   instead; it is history unless they choose to treat its contacts as new sign-ups.

2. **Opt-outs**, to [`POST /unsubscribes`](/docs/guide/api#recording-and-lifting-an-opt-out), one
   address per request, before the first broadcast. A CSV import can carry them in a column.

3. **Events**, to `POST /events` with `"backfill": true`, each with its original `occurredAt` and a
   `clientEventId` that stays the same whenever you send that event again. Your system's own event id
   is best; a UUID works only if you store it with the event:

   ```sh
   curl https://sphericon.example.com/api/events \
     -H "Authorization: Bearer $SPHERICON_TOKEN" \
     -H "Content-Type: application/json" \
     -d '{"backfill":true,"events":[{"action":"order_paid","subjectId":"user_42","occurredAt":"2024-03-01T10:00:00Z","clientEventId":"order-1001"}]}'
   ```

   Load the contacts first, and see that none of them `failed`: with `backfill` an event creates no
   contact. An event of a person the workspace does not know is `accepted` with the warning
   `contact_not_found`: it is recorded without a contact, for good. Loading the contact afterwards
   does not link it, and neither does sending the event again: that repeat no longer warns, though
   the recorded event is still without a contact.

Size and retry the requests like this:

- **Start with 200 items a request, one request at a time.** The limit is 1000, but each item is
  written in a transaction of its own and a request may run for 30 seconds, so a small database may
  not finish a full one. Raise the size while the answers stay within a few seconds. A body is at
  most 1 MiB. By default a workspace also runs only one `backfill` batch at a time, contacts and
  events together: another one is refused whole with `429`, the code `backfill_in_progress` and
  `Retry-After`.
- **Read `results` and `warnings`.** The answer is `200` even when some items failed. An item with
  the code `not_processed` is one the server did not get to in time: wait the seconds of the
  `Retry-After` header, then send those items again. One with `internal_error` can be sent again
  too. An error with a `4xx` status is a refusal: fix the item before you send it again.
- **An [`Idempotency-Key`](/docs/guide/api#idempotency) works again after `not_processed` or
  `internal_error`**, since that answer is not kept. An answer whose only failures are refusals is
  kept: send the corrected items under a new key, and the old request under the old key just replays
  its answer.
- **An interrupted load is safe to repeat.** A request you gave up on may still have been written,
  so send it again in full. Contacts are matched by their keys, and an event by its
  `clientEventId`, which is unique within the Workspace and does not expire. An `Idempotency-Key`
  does not replace it: it covers a retry of the same request within 24 hours, not a load you restart
  later or split into other requests.
- **A repeated `Order Completed` must agree with the first.** One with another `occurredAt`,
  amount, currency or `products` is refused, not taken as a duplicate, and the error's `detail` names
  what differs. A correction is an [`Order Updated`](#orders-and-revenue) with a `clientEventId` of
  its own; it corrects the amount, not the currency.

What the events of a load must hold:

- Every backfilled event needs a `clientEventId`; one without it is refused.
- Every backfilled event needs an `occurredAt` that has already passed.
- Without `backfill`, an event whose `occurredAt` is more than 72 hours old is refused with a
  message that names `backfill`. `/collect` is not limited.
- Actions starting with `email.`, `marketing.`, `contact.` or `visit.` belong to sphericon and are refused
  from every event you send. `POST /collect/events` takes one of them, `visit.started`, which the tracker
  sends there to record [visits](#visits).

## Event sources for customer data platforms

An **Event source** receives Contacts and Events from a customer data platform.
Segment and RudderStack are included. Operators can register additional adapters.
Only select a trusted executor. It receives the full message body, which can include personal
data. Sphericon checks the bearer Key locally and keeps the Workspace and trust settings private.

As an Owner or Admin, open **Settings → Integrations → Add integration** and choose **Segment** or
**RudderStack**. Choose **Add connection**, name the input and copy its **Key**, shown once. Add the
URL shown for the platform, `https://sphericon.example.com/sources/segment` or
`https://sphericon.example.com/sources/rudderstack` (on `SPHERICON_INGEST_URL` when the instance sets
it), as a webhook destination in the platform and send the Key in an `Authorization: Bearer` header. A
platform can have several inputs, each with a Key of its own. On an input, **Rotate Key** issues a new
Key while the previous one keeps working for a while, and **Revoke access** stops all its Keys at once
and keeps its settings and history; **Issue a Key** resumes delivery. Use the instance host for this
URL. A tracking domain does not serve it.

If a platform is unavailable, restore the selected executor or explicitly select a compatible
replacement. There is no automatic fallback. An outage preserves the Key, history, Visitor
namespace and trust setting. A previously revoked Key stays revoked.

Segment and RudderStack use the following mapping.

| Call of the platform            | What Sphericon records                                                                        |
| ------------------------------- | --------------------------------------------------------------------------------------------- |
| `track`                         | An event whose action is the event name as sent; order events are read as in [Orders and revenue](#orders-and-revenue). |
| `page`, `screen`                | `page.view` and `screen.view`. A `page` can also start a [visit](#visits)                     |
| `identify`                      | An identify, binding the `anonymousId` to the contact the `userId` names                      |
| `group`, `alias`                | Answered `2xx` and ignored                                                                    |

- A `page` with a web address in its `url` property records `visit.started` when it starts a visit, by the
  [rules of the tracker](#visits): after 30 minutes without activity, on an entry from another site named in
  `referrer`, or with other campaign parameters. Any event of the platform's visitor counts as activity; an event
  that only names a contact does not. A reload, a second tab and a single-page app that repeat the entry's
  referrer and campaign stay in the same visit.
- `messageId` is the `clientEventId`, so a retried message counts once. The time is `timestamp`,
  and `originalTimestamp` only when `timestamp` is absent.
- A message with only an `anonymousId` is recorded on a visitor of that platform's
  [namespace](#visitor-ids-and-their-namespace).
- A `userId` that matches no contact creates one, as a claim: its subject id is the `userId`, and
  its email is `context.traits.email` when contact intake accepts it.
- An `identify` is a **claim**, as an [identify without a token](#send-events-and-identify-people),
  unless an owner or admin turns on **Only server-side sources are connected** for the Event
  source; its identify is then proven, and its trait `emailVerified` beside `email` can
  [verify the address](/docs/guide/verified-address#from-segment-or-rudderstack). Turn it on only when the platform connects no browser
  source, or a call made in a browser could overwrite contacts. The change is in the audit log.
- An event older than the live window is recorded as history, as a backfill: segments see it and
  nothing triggers on it, instead of the refusal the external API gives.
- Tracker consent does not apply: the platform filters by consent before it forwards.

### Batch delivery and retries

For Segment and RudderStack, send one message or a JSON object with a `batch` array.
Send 1 to 100 items per batch. Larger batches return `400`. The whole request, including
the JSON envelope, can contain up to 32,768 bytes. A larger request returns `413`. Split it before retrying.

Include a distinct, nonblank `messageId` on each `identify`, `track`, `page` and `screen`,
even when sending just one message. Keep the original ID when retrying.

```json
{
  "batch": [
    {"type":"identify","messageId":"m1","userId":"u42","anonymousId":"v7"},
    {"type":"track","messageId":"m2","anonymousId":"v7","event":"Article opened"}
  ]
}
```

Sphericon processes items in order within a request. Here the Event sees the Visitor binding
from the Identify. Separate requests can arrive in any order.

- **2xx** means processing finished. Check **Live Events** for individual refusals. Fix and
  resend only refused items. A deliberately ignored message also counts as a success.
- **400** means the request is malformed or every item was refused. Correct the reported
  problem before resending. For a missing ID, check the destination mapping.
- **401** means the Key failed authentication. Check the bearer header and the platform URL.
- **429** means the rate limit was reached. Wait before retrying.
- **5xx** stops processing. After a temporary failure or a lost response, retry the whole
  request with the same IDs. If the selected adapter is unavailable (`503`), restore it.
  The original URL and active Key still work when it returns.

Each Event source deduplicates Events independently. For seven days after a successful Identify,
a retry with the same ID skips both the Contact update and Visitor binding. After seven days it
can apply again. Send a new ID for a correction. A distinct Identify can update the Contact
even if its timestamp is older.

## Orders and revenue

Sphericon reports what your email earned from the orders your shop sends as events, in the shape
of the [RudderStack E-Commerce Events spec](https://www.rudderstack.com/docs/event-spec/ecommerce-events-spec/ordering/):
`Order Completed`, `Order Updated`, `Order Refunded` and `Order Cancelled`. Send them from your
server: through the API or an event source. Sphericon reads `order_id`, `total`,
`currency` and a refund's optional `refund_id`; every other property is kept as sent.

If you sell through a CRM, its [won deals](#won-deals-in-a-crm) can be Orders too.

The collect key is public, so an order event sent from the tracker or `/collect` is an ordinary
event. It can start an automation or match a segment, but it creates no order and adds no revenue.
If you send the same purchase from both places, give the browser's event another name, such as
`checkout_finished`, so that an automation on `Order Completed` starts once.

A customer data platform can forward order events too, and sphericon records orders from them.
Send those from the platform's server source as well: a browser can lose an event or send one that is
not true.

```json
{
  "events": [
    {
      "action": "Order Completed",
      "subjectId": "user_42",
      "properties": { "order_id": "1001", "total": 27.5, "currency": "USD" }
    }
  ]
}
```

- `Order Completed` must name its `currency`, an ISO 4217 code in capitals. Updates, refunds
  and cancellations may omit it and use the order's currency. If they name a currency for a
  known order, it must match. An unknown code or an amount with too many decimal places for
  its currency (two for USD, none for JPY) is refused with a reason in the response.
- On `Order Completed` and `Order Updated`, send the purchase amount after discounts and before
  refunds in `total`. On `Order Refunded`, send the amount of that refund. For example, a purchase
  of 100, a refund of 20 and a revised purchase of 130 leave 110 in revenue. Revenue stops at
  zero, but the full refund still counts toward later revisions. Cancelling the order sets its
  revenue to zero permanently.
- Give each event a stable `clientEventId`. Completion also uses `order_id` to recognize a retry,
  and a refund can use `refund_id` within its order. Send a separate event for each distinct
  refund. A retry may omit `occurredAt` to reuse its accepted time. Changing the order, action,
  amount, currency, `products` or explicit time under an existing identity is refused. Send a new
  `Order Updated` event to correct the purchase amount.
- Movements are dated by `occurredAt`. An adjustment received before completion waits for the
  order. A late event can revise earlier report days while keeping the order's original attribution.
- The first `Order Completed` a workspace sends sets its **reporting currency**; an owner or admin
  can choose another in **Settings → General**. Revenue is summed in that currency only: an
  order in another currency is kept but counted in no sum, and no exchange rate is applied.
- An order is credited to the broadcast or automation whose message the contact clicked last, within
  the **attribution window** (5 days unless changed in **Settings → General**). Opens do not count,
  and neither does a click made by software, such as a mail scanner's.
- Order history loads as a backfill, like any other event. A backfilled order is credited by the same
  rule, by a click in the window before its own `occurredAt`, however long ago that was. With no such
  click it counts in revenue alone.

See [API](/docs/guide/api) for tokens and the other endpoints.

To keep what your campaigns spent beside these orders, see [Ad spend](/docs/guide/ad-spend).

### Won deals in a CRM

A connection to HubSpot, Salesforce, Pipedrive or another supported CRM can count its won deals as
Orders. Each one then counts in revenue at the time it was won, works in order conditions of
segments, and can be credited to a message the contact clicked, like any other Order. It is off until
you turn it on. An owner or an admin can change it.

1. Make sure deals reach Sphericon:

   | CRM                                                       | What to turn on                                  | What the account needs                                                                       |
   | --------------------------------------------------------- | ------------------------------------------------ | -------------------------------------------------------------------------------------------- |
   | [HubSpot](/docs/integrations/hubspot#deals)               | Start the **Deals** import                       | A service key with `crm.objects.deals.read`                                                  |
   | [Salesforce](/docs/integrations/salesforce#opportunities) | Start the **Opportunities** import               | Read access to opportunities, their Amount and Stage                                         |
   | [Pipedrive](/docs/integrations/pipedrive#deal-events)     | Subscribe to **Deals**                           | A token whose user sees the deals and people and may manage webhooks                         |
   | [amoCRM](/docs/integrations/amocrm#deal-events)           | Subscribe to **Deals**                           | Access to contacts, deals and webhooks, and a plan with webhooks                             |
   | [Bitrix24](/docs/integrations/bitrix24#deal-events)       | Set up the outbound webhook for direct callbacks | The CRM permission, a user who can read every contact and deal, and a plan with the REST API |

2. Open **Settings → Integrations**, open the CRM's connection and, under **Won deals**, turn on
   **Count won deals as Orders**.

The section warns you while deals are not coming in. It also warns you if the workspace already gets
Orders from another source, such as a shop or the API: **a purchase reported there and as a won deal
counts twice in revenue**. Sphericon does not match the two.

#### What is counted

Only deals won from the moment you turn the setting on are counted. The time the deal was won decides,
not the time Sphericon reads it, so importing years of history adds no old revenue.

- **A deal leaves Won.** Its Order is cancelled. Win it again and it makes a new Order.
- **A deal is deleted.** Its Order stays. To cancel it, move the deal out of Won before you delete it,
  and let Sphericon receive that change.
- **The amount changes after the win.** HubSpot's Order follows at the next hourly read. With the
  other CRMs the Order keeps its amount; moving the deal out of Won and winning it again replaces it.
- **The currency changes after the win.** An Order never changes currency. A report in another one
  changes nothing and is shown as a skipped record of the import.

These won deals make no Order:

- **No contact, or a contact with no email address.** The **Won deals** section does not count them.
  A HubSpot or Salesforce import counts them among its skipped records. A delivery from Bitrix24,
  amoCRM or Pipedrive shows as **Ignored** in the connection's deliveries, except a Pipedrive deal
  with no person, which is not listed.
- **No amount or currency that can be used.** A zero amount counts as none, and so does an amount with
  too many decimal places for its currency. The **Won deals** section says how many there were. Fill
  these in before you mark a deal won. HubSpot also picks up a value added later.

Orders from won deals start the Automations that wait for `Order Completed`. The exception is a deal
won before the first HubSpot or Salesforce deal import began: it starts none, even if it was won after
you turned the setting on.

#### Turning it off

No more Orders are made, the ones already made stay, and a deal that leaves Won no longer cancels its
Order. Turn it on again and counting starts from that moment: what was won or left Won in between
changes nothing. One case does: if a deal left Won while the setting was off and is won again after it
is back on, the new Order replaces the old one.

#### API

A connection has `wonDealsCountedSince`: the time counting started, or `null` while it is off. Set it
with `countWonDeals` in [`PATCH /api/connections/{id}`](/docs/api), with the `integrations:write`
scope, the connection's `name` and the `ETag` you last read in `If-Match`:

```bash
curl -X PATCH https://sphericon.example.com/api/connections/12 \
  -H "Authorization: Bearer $SPHERICON_TOKEN" \
  -H "Content-Type: application/merge-patch+json" \
  -H 'If-Match: "3"' \
  -d '{"name":"HubSpot","countWonDeals":true}'
```
