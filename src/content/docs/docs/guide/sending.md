---
title: "Sending email"
---

Sphericon has three send surfaces. They differ in who triggers them, and they share templates,
sending domains and consent rules.

## Templates

Templates carry email-ready HTML (tables and inline styles, so the message works across mail clients).
A body that is not valid HTML, or a Liquid syntax error, is refused when it is saved and again when a
send is planned. Subjects and bodies support [Liquid](https://shopify.github.io/liquid/)
(conditionals and filters). Merge tags come from the contact: <code>{{ email }}</code>, <code>{{ first_name }}</code>,
<code>{{ last_name }}</code> and any of its custom fields; transactional calls can add their own variables.
Tracking (an open pixel, click rewriting and the unsubscribe footer) is layered on after
rendering, and a plain-text part is generated for you.

A render is bounded, so one template cannot slow down sending for everyone: at most 5,000 loop
iterations, assigns and captures together, values of at most 256 KiB of text and 1,000 items, at most
1 MiB of output, and ranges written as two numbers at most 1,000 apart (`(1..10)`, not `(1..n)`). A
message that goes past a bound is not sent, and the error names the bound; a template that reaches
one with its sample data is refused when it is saved.

For marketing sends the template content is **copied** into the broadcast or automation step when
you author it, so editing a template later never rewrites mail that is already queued.
Transactional sends do the opposite and bind the template **by reference**, so your app can
update its receipt wording without a deploy.

## Broadcasts

A broadcast is one email to a segment.

1. Set a name, sender, subject and body.
2. Choose the audience segment.
3. Send a test. Without a verified sending domain it goes only to your own address, from the
   platform's sender (the editor shows which From it used); with one, to any address you name,
   through your Integration. See the [Quickstart](/docs/guide/quickstart#see-an-email-before-dns).
4. Send it now, or schedule it: for one moment, or for a
   [local time in each recipient's time zone](#local-time-in-each-recipients-time-zone). A scheduled
   broadcast can be unscheduled again.

Sending or scheduling is refused while the From address (the broadcast's own, else its Integration's)
is on no verified sending domain. The refusal names the From field, and the From picker offers only
verified domains. A broadcast sent through a Test inbox is never refused for its From. A broadcast
whose domain loses its verification after it started is held with `unverified_domain` and sends the
rest once the domain verifies again (see [Deliverability](/docs/guide/deliverability#sending-domains)).

A broadcast's `sendState` moves through `draft`, `scheduled`, `sending`, `sent`, `failed` or
`cancelled`. Its report lists
sent, opened, clicked and unsubscribed counts. Sending runs on a durable job queue backed by
PostgreSQL, so a restart does not lose work.

### Local time in each recipient's time zone

A broadcast can be scheduled for a date and a time of day that each recipient
reaches in their own time zone: "21 November at 10:00" is 10:00 in Berlin, in New York and in Tokyo.
The zone is the contact's; a contact without one, or with one Sphericon does not know, gets the
broadcast at that time in the workspace time zone, or in UTC when the workspace has none.

- **The send takes about a day.** It starts when the time comes in UTC+14, the first time zone to reach
  it, and ends when it comes in UTC−12, 26 hours later. The broadcast is `sending` all that while, and
  the confirmation shows the start and the end before you schedule.
- **Schedule it before the time has come anywhere.** Once it has come in UTC+14, scheduling is refused
  with the code `local_time_passed`, and the refusal names the earliest date you can still pick.
- **The recipients are fixed at the start of the send**, each with its own moment. A contact who joins the
  segment before the start is included; a time zone changed after it moves nothing.
- **Everything else is checked when each message is sent**: unsubscribes, suppressions and sending
  limits. A limit or a hold can make a message later than its local time, never earlier.
- **Cancelling stops everyone not yet sent**, so a mistake noticed in the first time zones does not reach
  the last ones.

The report gives the first and the last moment a recipient is due and, while the broadcast sends, how
many recipients are not due yet. Over the API, see
[Scheduling a broadcast](/docs/guide/api#scheduling-a-broadcast).

### A digest of a feed

A **broadcast series** sends what is new in a feed on a schedule, such as a weekly digest of your blog. Each time, it makes
an ordinary broadcast, an **issue**, with a report of its own. A series is written for one channel: email, SMS,
Telegram or WhatsApp.

1. Open **Broadcast series** and choose **Add series**.
2. Set the **Feed address**: an RSS, Atom or JSON Feed that starts with `https://`. A feed that redirects to another
   address cannot be read, so enter its final one.
3. Set **Items in an issue**, from 1 to 50.
4. Pick the days of the week or a day of the month, and the time. The time is in the workspace time zone. All seven days
   make a daily digest, and a month without the chosen day uses its last day.
5. Choose the segment, and write the message with the [tags of the feed](#tags-of-the-feed).
6. **Publish.** You see how many recipients an issue would reach now. From then on the series sends by itself.

**What an issue holds.** What the feed has when you first publish is not sent: the first issue starts with what
appears after that. An issue takes the newest of the new items, up to your number. The rest is not sent later, so choose a
number that fits how often you publish.

**Changes.** An edit is a draft until you publish it, as in an automation. That goes for the segment too: an issue goes to
the version of the segment that was published with the series, and the series says when there is a newer one. **Revert**
drops the draft, and **Deactivate** stops the series, while an issue that is already sending goes on.

**Unsubscribing.** An issue counts as a broadcast: whoever left your broadcasts does not get it. Give the series a
Topic to let readers leave the digest alone (see [Unsubscribing](/docs/guide/deliverability#unsubscribing)).

:::caution
Nobody reviews an issue before it is sent, and its links and images are those of the feed. Whoever controls the feed controls them, so use
only a feed you trust.
:::

#### Tags of the feed

| Tag | What it prints |
| --- | --- |
| `{{ feed.list }}` | Every item of the issue, newest first. An email shows the title with a link, the picture and the summary; Telegram the title with a link; SMS and WhatsApp the title and the address. |
| `{{ feed.count }}` | How many items the issue has. |
| `{{ feed.items.first.title }}` | The title of the newest item, for a subject for example. |

For a layout of your own, loop over `feed.items`. Each item has `title`, `url`, `summary`, `image_url` and `published_at`.
One that the feed leaves out is empty:

```liquid
{% for item in feed.items %}
  <p><a href="{{ item.url }}">{{ item.title }}</a></p>
{% endfor %}
```

What the feed holds is printed as text: a merge tag or a script inside it does nothing.

#### When an issue is skipped

The page of the series lists its issues, and the times it sent none with the reason:

- there is nothing new in the feed, or the feed could not be read;
- the previous issue was still sending, or sending was on hold;
- Sphericon came to it more than an hour late, after an outage for example;
- the message was too long for the channel;
- the sender, the topic, the template or the address it is sent from could not be used.

A skipped issue is not sent later. Its items wait for the next one. A feed that cannot be read is also listed under **Needs
attention**, and is tried again about every hour until it reads.

## Automations

An automation starts when a contact does something and then runs an ordered list of steps.

| Step         | What it does                                                                                 |
| ------------ | -------------------------------------------------------------------------------------------- |
| `email`      | Send a message with its own subject and HTML body.                                           |
| `wait`       | Pause for a number of seconds before the next step.                                          |
| `apply_tag`  | Add a tag to the enrolled contact.                                                           |
| `remove_tag` | Remove a tag from the enrolled contact.                                                      |
| `http`       | `POST` a JSON body to a URL, with up to five headers of your own and an optional signature. |
| `record_opt_out` | Opt the contact out of a sending source on a channel, as an unsubscribe by any other route does. |

Steps also exist for Telegram and SMS messages, a wait until a calendar moment or for an event, a
branch on a condition, a weighted split and an early end of the path.

The trigger is an event action, such as `signed_up`. A contact is enrolled once. The steps can
use the event that started the enrollment as `event.action` and `event.properties`, next to the
contact's own fields. An `http` step's body is a Liquid template that has to render to valid JSON;
dry-run it for a contact before you publish. Its URL, headers and signing secret are never returned
once saved. Moving the URL to another scheme, host or port asks for the header values and the signing
secret again; a changed path or query keeps them.

**Leaving early.** An automation can name **exit events** and one **goal event**. When the contact
records one of them, the enrollment ends at once: an exit event as an early exit, the goal event as
`goal_reached`. Neither may be the trigger. Each automation is its own unsubscribe scope, so
leaving one sequence does not silence the others, unless both belong to a Topic the person left
(see [Unsubscribing](/docs/guide/deliverability#unsubscribing)). An email opt-out skips the steps it
covers and the enrollment goes on; it ends only through an exit event you configured for it.

**Draft and publish.** An edit never changes a live automation. It writes a draft, and **Publish**
makes the draft live. Contacts already enrolled finish on the version they began on. **Revert**
drops the draft, and **Deactivate** stops new enrollments and keeps the live version. A new
automation is inactive until you publish it, and publishing needs its own scope (see
[API](/docs/guide/api)). Publishing is refused, with the code `unverified_from`, while an email step
would send from a From on no verified sending domain: a step has no From of its own, so it is its
Integration's. A step through a Test inbox is never refused. The `activityState` of an automation (and
of a rule) is `active` or `inactive`.

**Results.** The automation's report shows its emails' engagement and, over the last 7, 30
or 90 days or any dates you pick, up to 366 days, how many enrollments began, completed, reached the
goal, left early or failed, and the revenue credited to it (see [Orders and revenue](/docs/guide/tracking#orders-and-revenue)).

## Rules

A rule is a single reaction to a single event, with no sequence behind it: when one of its trigger
events is recorded for a contact and the contact matches its condition, its actions run at once.
Use it for "tag whoever clicked this link" or "tell the CRM a trial started". Anything with a delay
or an email stays an automation.

| Action              | What it does                                                           |
| ------------------- | ---------------------------------------------------------------------- |
| `apply_tag`         | Add a tag to the contact.                                              |
| `remove_tag`        | Remove a tag from the contact.                                         |
| `enroll`            | Enroll the contact in an automation, once ever.                        |
| `set_field`         | Set a custom field of the contact.                                     |
| `notify`            | Email one to ten members of the workspace a text of yours.             |
| `http`              | `POST` to a URL, as an automation's `http` step does.                  |
| `record_opt_out`    | Opt the contact out of a sending source on a channel.                  |

The condition is the same one a [segment](/docs/guide/segments) uses, and it may also test the
triggering event's own properties. A rule fires on every matching event, so "once per contact" is a
condition plus an `apply_tag` action. Use `record_opt_out`, not a custom field, when your system says a
person turned marketing off: a field stops nothing. It names a channel and a sending source (on email
`everything`, `broadcasts`, an automation or a Topic) and has no counterpart that lifts the opt-out. An
opt-out it records has the `via` `action`, which an API token does not lift. A contact with no address
on the channel is skipped, not failed. A rule has at most 20 actions, of which at most 5 call a URL.

Rules follow the same draft and publish cycle as automations, and act only on events recorded after
they were published. Dry-run a rule on a stored event to see what would fire; nothing runs. Every
time a rule fires it leaves a **firing**, which records how each action ended.

## Transactional email

Your application sends a single email to one address with `POST /api/emails`, naming a template
and the variables to fill it with:

```sh
curl https://sphericon.example.com/api/emails \
  -H "Authorization: Bearer $SPHERICON_TOKEN" \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: $(uuidgen)" \
  -d '{
    "templateId": "12",
    "destination": "ada@example.com",
    "variables": { "reset_url": "https://app.example.com/reset?token=..." }
  }'
```

The answer is `202` with the Message that was queued: its `id`, `deliveryState`, `destination`
and `templateId`. Read it again with `GET /api/messages/{id}` (scope `messages:read`) to follow
the delivery as its `deliveryState` moves from `pending` to `sent`, `delivered`, `bounced` or `failed`. Send an
`Idempotency-Key` so that a retry after a timeout does not send a second email: a repeat with the
same key returns the original answer.

The token needs the `emails:send` scope. Transactional mail skips marketing unsubscribes, since
nobody can opt out of their own password reset, but it still respects the suppression list: an
address that hard-bounced or complained is never mailed. A suppressed destination answers a Message
with the `deliveryState` `skipped` and the `skippedReason` `suppressed`. Transactional mail from an
unverified sending domain is refused too.

### Copies, a reply address and files

The same request takes four optional fields:

```json
{
  "templateId": "12",
  "destination": "ada@example.com",
  "replyTo": "billing@example.com",
  "cc": ["accounts@example.com"],
  "bcc": ["archive@example.com"],
  "attachments": [
    { "filename": "receipt.pdf", "contentType": "application/pdf", "content": "JVBERi0xLjcK" }
  ]
}
```

- **`replyTo`** is where a reply goes. Without it the sending domain's default Reply-To applies.
- **`cc` and `bcc`** take up to 5 addresses each. The Message you read back is the destination's alone.
  A copy to a suppressed address is left out and the rest goes; a suppressed destination sends nothing
  to anyone. Copies cannot go with `track`, which could not tell who opened the email.
- **`attachments`** take up to 10 files, each in base64 and together at most 2 MiB before it. A file's name
  is at most 255 bytes. A type that mailbox providers refuse, such as `.exe` or `.js`, is a `400`. Files are
  not kept after the send: for anything larger or private, link to a page of yours.

## Test inbox

A **test inbox** is an integration that sends nothing outside. What a send through it would have
delivered is kept as a **captured message**, with its headers, its HTML and text and its links, and
you read it in the app. Use it to see what your mail looks like and does before a real provider or
DNS exists. Pick it, make it the default and rate-limit it like any other integration. Every report
of such a send says it was captured, not delivered. It keeps at most 200 messages for 7 days and
takes at most 200 a day, and erasing a contact erases the messages captured for its address.

The links of a captured message work. An opt-out made through one counts for every send. Consent given
through one, such as a confirmation, counts only for sends through a test inbox, because the person
never received the message. The contact's page and its consent history say that it was captured.

The messages are also available over the [API](/docs/guide/api).

## Transports

Connect one or more providers in **Settings → Sending providers** with **Add provider**. A provider
holds your accounts with it, and each account holds its senders, the From addresses it sends with
(**Add sender** on the account's page adds another). For email:

- **SMTP**: any server that accepts SMTP. [Mailgun](/docs/integrations/mailgun),
  [Postmark](/docs/integrations/postmark), [SendGrid](/docs/integrations/sendgrid),
  [Resend](/docs/integrations/resend), [Brevo](/docs/integrations/brevo),
  [Mailjet](/docs/integrations/mailjet), [SMTP2GO](/docs/integrations/smtp2go),
  [SocketLabs](/docs/integrations/socketlabs) and [Unisender Go](/docs/integrations/unisender-go) are providers of their own,
  which also report bounces and complaints.
- **Amazon SES**: Amazon SES, or any service that implements the same API, as long as it does. For such a
  service, set **Compatible API endpoint** under **Advanced settings** to its URL; leave it blank for
  Amazon SES itself.

A saved secret is never shown again: **Replace credentials** on the account's page enters new ones.

A sender may be saved with a From on no verified sending domain, so you can connect the
provider first and add the domain after. The check comes when a send starts, as above.

Bounces and complaints become suppressions only through the sender's hook, set up under **Delivery
notifications** on the account's page with an inbound adapter (Amazon SES, Postmark, Mailgun, SendGrid,
Resend, Brevo, Mailjet, SMTP2GO, SocketLabs or Unisender Go). An SMTP
sender takes any of them, for a relay that reports in that form. A sender may be saved with no adapter at
all, in which case **Needs attention** says that no bounce or complaint of its mail comes back: see
[Bounces and complaints](/docs/guide/deliverability#bounces-and-complaints).

Credentials are encrypted at rest. Because DKIM signing happens in Sphericon itself, switching
transport does not mean re-verifying your domain.
