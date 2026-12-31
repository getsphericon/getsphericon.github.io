---
title: "Deliverability and consent"
---

Sphericon treats staying out of the spam folder, and out of trouble, as part of the product rather
than an add-on. This page describes what happens for you and what you set up once.

## Sending domains

You can only send from a domain you control and have verified. Add the domain in **Settings →
Domains**; Sphericon generates a DKIM keypair, you publish one TXT record at
`selector._domainkey`, and verification flips the domain on. From then on every message is
signed by Sphericon itself, whichever transport carries it. A send starts only from a
verified domain, on all three surfaces: sending or scheduling a broadcast (and publishing a broadcast
series), publishing an automation and a transactional request are refused while the From they would
send from (their own, else the Integration's) is on no verified domain. An Integration itself can be
saved with any From, so the provider can be connected first. A Test inbox is never refused for its From.
The one exception is a broadcast's test send to your own address, which falls back to the platform's
sender until a domain is verified ([Quickstart](/docs/guide/quickstart#see-an-email-before-dns)). A
send that started from a verified domain which later lost its verification, or whose Integration's
From was moved to another domain, is held with `unverified_domain` instead of refused, and resumes
when the domain is verified again. DNS can take time and nothing else in setup waits for it.

A sending domain has no SPF record of its own. Receivers check SPF on the envelope domain (the
`MAIL FROM`, or `Return-Path`) your provider sends with, not on the domain in the From address. So
the domain's records show, for each email integration, where that envelope is set:

- **SMTP**: set by the relay that carries your mail, so the SPF that passes is the relay's domain's,
  not yours. Configure SPF at the relay.
- **Amazon SES**: Sphericon reads the domain's identity using the integration's
  `ses:GetEmailIdentity` permission. If SES uses its default MAIL FROM, the page suggests a
  subdomain such as `mailfrom.example.com`. To align SPF with your sending domain, set that
  custom MAIL FROM on the identity in SES and publish the MX and SPF TXT records shown on the
  page. Both records belong on the MAIL FROM subdomain. Use the MX value for the integration's
  AWS region.

For a custom MAIL FROM, the page shows the status reported by SES and checks each record against
DNS during verification, on a manual check and at the daily recheck. If SES reports a failure or a
record is missing, **Needs attention** shows what the integration's MX failure setting means for
delivery. **Blocked** means SES is configured to reject mail on MX failure. **Degraded** means it
falls back to its own envelope domain and loses SPF alignment. After you fix the setup, run the
check again to clear the item. Sphericon continues to gate sending on DKIM alone.

Through an SMTP relay, then, SPF passes for the relay's domain and does not align with your From
domain. That is enough for DMARC: it needs SPF or DKIM to pass and align, and Sphericon signs every
message with a DKIM key on your sending domain, so alignment comes from DKIM.

### DMARC

Sphericon suggests a starting record at `_dmarc.<your domain>`: `v=DMARC1; p=none;`. It only needs
to exist for the domain to be in good standing with Gmail, Yahoo and Microsoft. **Needs attention**
lists a verified domain that has none as a degraded item: its mail still goes out, but Gmail and Yahoo
may reject its bulk mail or put it in spam. Sphericon finds a policy by the
[RFC 9989](https://www.rfc-editor.org/rfc/rfc9989) tree walk, so a record on a parent domain counts. Past that starting
record:

- **Point `rua=` at a report processor.** Add `rua=mailto:...` with an address your DMARC
  report service gives you. Sphericon does not read aggregate reports (RFC 9990), and the raw XML is not
  something to send to a person's inbox.
- **Do not stay at `p=none`.** It only watches. Once the reports show your own mail passing, move to
  `p=quarantine`, then `p=reject`.
- **`pct` is gone.** RFC 9989 removed it, so a gradual ramp by percentage no longer exists. The
  `t=y` tag, a testing mode, replaces it, though few receivers act on it yet. Step the policy up
  only after the reports look clean.
- **Take care before `p=reject` on a general-purpose domain**, one whose people have mailboxes
  (staff or customers on the domain itself). Rejecting there breaks their mail sent through
  forwarders and mailing lists. A domain used only for sending avoids that, so a subdomain such
  as `mail.example.com` is the usual choice for Sphericon.

### Running your own SMTP host

If the SMTP Integration points at a mail server you run, its reputation is yours, and receivers check
what Sphericon cannot see. [Spamhaus's sender guidelines](https://www.spamhaus.org/sender-guidelines/)
ask for the following, and begin to require it in November 2026:

- A **HELO/EHLO name** that is a real host name, the same on every connection, and resolves to the sending IP.
- A **PTR record** on every sending IP that names that host, and an **A record** for the host that
  points back at the same IP (forward-confirmed reverse DNS). Google and Yahoo ask for it too.
- A **postal address** in the footer of every marketing email: set it in **Settings → General**.
- The **Tracking domain** under your sending domain, such as `t.mail.example.com` for the sending
  domain `mail.example.com`, so links and the From domain share a registered domain.

A relay such as Amazon SES or Postmark does the first two for you.

## Tracking domain

By default the links in your mail (opens, clicks, the one-click unsubscribe) and the tracking snippet
on your site point at your Sphericon instance's own host. To serve them on a host of your own, such as
`t.example.com`, set a tracking domain in **Settings → Domains**, under the sending domains. It belongs to the workspace, not to
a sending domain, so a workspace that only runs the tracker or popups can have one too. The section
appears only when your instance has an edge set up for it (`SPHERICON_TRACKING_CNAME_TARGET`, see
[Self-hosting](/docs/self-hosting#tracking-domains)); on Sphericon Cloud it is always there. Setting
it up takes an Owner or an Admin.

1. Enter the host. Any name below a domain you own works (`t.example.com`, `links.mail.example.com`),
   but not the domain itself.
2. At your DNS provider, add the two records the page shows, and keep both: the `CNAME` of the host,
   pointing at the edge host, and the `TXT` record `_sphericon-tracking.<your host>`, whose value
   names this workspace's tracking domain. The CNAME sends the host to your instance; the TXT shows it
   is this workspace's, since every workspace on the instance points its hosts at the same edge.
3. Click **Verify**, or wait: a host that is DNS verified or Serving is rechecked every 15 minutes. A
   **Pending** host is only checked when you click **Verify**.
4. The host shows where it stands:
   - **Pending**: the CNAME is missing or does not point at the edge host yet, or the TXT record is
     missing or holds another value.
   - **DNS verified**: both records are right, so the edge may now get a certificate for the host. Mail
     and the snippet still use the instance's host.
   - **Serving**: Sphericon fetched `https://<your host>/.well-known/sphericon-tracking` and got the
     expected answer, so HTTPS works. All new tracked mail of the workspace builds its links on the
     host, and the snippet on the Tracking page loads from it.

A certificate takes time to issue, so a host stays **DNS verified** until HTTPS answers. Until it is
**Serving**, no message carries a link that could fail TLS. Every check needs both records, not only
the first one. If a later check finds the CNAME or the TXT gone, or HTTPS broken, the host drops back, new mail goes out on the instance's host again, and the workspace
Owners are told.

If the host stays **Pending** with a note that another workspace has already verified it, the host
belongs to a different workspace on this instance (a host belongs to one workspace at a time). Your
records may be right, but the host is still that workspace's. Once the TXT names only your
workspace, the other workspace loses the host at its next check, and yours verifies it. The same
fact is the `reason` (`host_taken`) of the tracking domain in the API, which also shows both records
(`record` and `ownershipRecord`). In the API the host's step is `servingState` (`pending`,
`dns_verified` or `serving`) and its place in a change is `rotationState` (`current`, `replacement`
or `retired`).

The host serves only the tracking paths: clicks, opens, the one-click unsubscribe, and the tracker
(`/t.js` and `/collect`) for your workspace's own collect key. The unsubscribe and confirm pages
redirect to the instance's own host, and everything else on it answers 404.

### Changing or removing the host

Links already in recipients' inboxes and snippets already on your pages keep the host they were
built with, so Sphericon never drops a host that has served while it may still be in use.

- **Change** sets a new host as the **replacement**. The current host keeps serving until the
  replacement is **Serving** too; then the replacement takes over and the old host is **retired**,
  and the Owners are told. If the current host never served, the new one replaces it at once. Setting
  a third host while a replacement waits discards that replacement.
- **Remove** retires the current host if it has served and deletes it if it never did. A waiting
  replacement becomes the current host.
- A **retired** host gets no new mail and no new snippet, but keeps serving the links and snippets
  already out there, and no other workspace can take it. It goes when its CNAME no longer points at
  the edge or its TXT record is gone (the Owners are told), or when you click **Forget**, which breaks those old links at once.
  Setting a retired host again brings it back.

So once you have moved to a new host, keep the old CNAME and TXT in place for as long as old mail may still be
opened or clicked and old snippets may still run. Removing a host is not available to agents over MCP
for the same reason. The design is in
[ADR 0071](https://github.com/getsphericon/sphericon/blob/main/docs/adr/0071-a-tracking-domain-is-the-workspaces-own-not-a-sending-domains.md),
[ADR 0038](https://github.com/getsphericon/sphericon/blob/main/docs/adr/0038-tracking-domains-are-core-and-the-edge-is-not.md),
[ADR 0173](https://github.com/getsphericon/sphericon/blob/main/docs/adr/0173-a-tracking-domain-is-held-by-the-workspace-its-txt-names.md)
and [ADR 0036](https://github.com/getsphericon/sphericon/blob/main/docs/adr/0036-paths-embedded-in-sent-mail-and-customer-sites-outlive-a-major.md).

## Who may be mailed

There is no "subscribed" status on a contact. Whether a message may reach an address is decided
in layers, for each channel and destination:

1. **Suppressed** addresses are never mailed. A hard bounce, a spam complaint, a qualifying run of soft bounces
   or a manual ban keeps the address here until a Member lifts the Suppression.
2. An address that **unsubscribed from everything** is never mailed.
3. An address that **unsubscribed from this sending source** is never mailed. For a broadcast that is
   `broadcasts` or its Topic; for an automation's message, the automation or its Topic.
4. If your workspace sends marketing email only to **verified addresses**, an address that is not a
   [verified address](/docs/guide/verified-address) is not mailed.
5. Otherwise it is sent.

Transactional mail skips layers 2 to 4 but still respects suppression.

That makes the Transactional surface the way to reach someone who opted out of marketing when the
law requires the message (an invoice, a security notice, a change to terms). It never reaches a
suppressed address, and nothing on it may be promotional: it is not a way around an opt-out.

Opt-outs are keyed by address rather than by contact, so they survive deleting and re-importing a
contact. That is the minimum data kept to honor a refusal.

## Unsubscribing

Every marketing email carries an unsubscribe link and a one-click `List-Unsubscribe` header
(RFC 8058), which mailbox providers expect from bulk senders. Both opt the person out of the **sending
source** that sent the mail: all broadcasts share one source, and each automation is its own, so
leaving one drip leaves the others untouched. "Unsubscribe from everything" is a separate,
deliberate action.

A **Topic** is an optional sending source you add when several senders share a subject, such as
"Promotions". Automations and broadcasts each belong to one Topic or to none. When a
sender has a Topic, its link and one-click header opt the person out of the Topic, so the next
sender under it stays silent too, including one you publish later. Any opt-out that covers a message
stops it: a broadcast by everything, `broadcasts` or its Topic; an automation's message by
everything, its Topic or the automation. A Topic only subtracts, it is never an audience, and a person
receives it until they leave it. Add a Topic at any time; once a message has gone out under it, a
sender's Topic is not changed or removed, since moving it would mail someone who refused the first. A
Topic is archived, never deleted, and its opt-outs keep stopping mail.

Opening the link in a browser shows the **Preference page** of that address and changes nothing. The
opt-out happens on submit, so link scanners that visit every URL in an email cannot unsubscribe your
readers by accident. From the page a person leaves everything, a Topic or one automation. Leaving
takes effect from any link, however old. Coming back is the person's own act: on a link from a message
of the last 7 days the page does it at once, and from an older link it first sends a fresh link to the
address. Only the person lifts a refusal, with one exception for the API below.

## Verified addresses and consent

Whose address it is and whether the person agreed to marketing are two facts, kept apart.

- A **[verified address](/docs/guide/verified-address)** is one the person showed to be theirs. While **Send
  marketing email only to verified addresses** is on in **Settings → Privacy and consent**, marketing email
  skips every other address. Your site can verify the address and tell Sphericon.
- A **consent** says that the person agreed to receive marketing. It verifies no address, and a verified
  address is no consent.

The link in Sphericon's confirmation email gives both: the click verifies the address and records the
consent, as the events `email.verified` and `email.confirmed`. Either can start an automation. This is what
Spamhaus means by confirmed opt-in.

A consent or a verified address that you bring with an import or through the API is recorded as your assertion.
Sphericon does not check it, and consent is never transferable: do not import a purchased, rented or
harvested list.

## List hygiene

Mailboxes that stay inactive for about 12 months can be recycled into spam traps, so mail to an
address nobody has opened or clicked in that long hurts your reputation. Re-permission or sunset
them: ask the unengaged contacts once whether they want to stay, and stop mailing those who do
not answer. Stagger the re-permission send over several days instead of mailing the whole group at once.
Segments help to find the
group, and the **list-hygiene** and **win-back** prompts of the [MCP server](/docs/guide/mcp) narrow reach to it.

## Deleting a sending domain or workspace

Sphericon never touches your DNS, so removing the records is up to you. One left pointing at a service
you no longer use can be taken over by someone else, but one removed too early breaks mail you still
need.

**After deleting a sending domain**, which is never restored, remove:

- the DKIM TXT at `<selector>._domainkey.<your domain>`. Copy its host from the domain's DNS records
  before you delete it, since Sphericon no longer shows them afterwards;
- the custom MAIL FROM records of an Amazon SES identity, if you set one, once SES no longer uses it.

Keep the DMARC record while anything else sends from the domain. Keep the tracking domain's `CNAME` and
`_sphericon-tracking.<host>` TXT too: the host belongs to the workspace, not to the sending domain, and
links in mail already sent depend on it (see [Changing or removing the host](#changing-or-removing-the-host)).

**After deleting a workspace**, leave its records in place for the 30 days in which you can restore it.
Its data is then erased, and you can remove all of them, the tracking domain's included.

## Dedicated IPs on Amazon SES

SES sends from the account's shared pool unless a message names a **configuration set** that
routes it to a dedicated IP pool, standard or managed (a managed pool warms itself up there). Name
the set on the SES Integration (its **Configuration set** field, `configurationSet` in the
API) and every message sent through it names that set; leave it empty to send through the default
pool. A name is up to 64 letters, digits, hyphens and underscores.

To keep the reputation of marketing mail apart from transactional mail, connect one SES Integration
per stream, each with its own configuration set:

1. A `transactional` Integration whose set routes to the transactional pool. Make it the email
   default: transactional mail always goes through the default.
2. A `marketing` Integration whose set routes to the marketing pool. Choose it on each broadcast
   and on each email step of an automation.

Add both as senders of one account: they then share its Provider limit, which keeps them together within
the SES account's send quota. Each has its own hook, so give
each set an SNS destination for bounces and complaints as in [Amazon SES](#amazon-ses-ses) below.

Saving the Integration asks SES whether the set exists. If SES answers that it has no such set, the
Integration still saves, and its status on the account's page
(**Settings → Sending providers**, then the provider and the account) says **Configuration set not found**
(a `settingNotFound` warning in the API). Until the set exists SES refuses every message the Integration sends, and a refused message is
not sent again. If SES does not answer (the credentials may not call `ses:GetConfigurationSet`, or
an SES-compatible service has no such call), the check is skipped.

## Bounces and complaints

Bounces and complaints reach the suppression list only through an Integration's **hook**. An email
Integration may have no inbound adapter, and one saved that way sends but hears of no bounce or complaint:
**Needs attention** lists it (a degraded item, "has no inbound adapter") and leads to its inbound settings. The Test inbox
is not one. Through the hook: the
provider posts a callback to the Integration's hook URL, and its **inbound adapter** verifies the request and
turns it into a **Delivery notice** for one address: a bounce, a spam complaint, a delivery, a delay
or a drop. A hard bounce or a spam complaint suppresses the address immediately;
a [Sender rejection](#sender-rejections) never does.

Repeated soft bounces can also suppress an address, including for Transactional email. At least
five must concern the address or mailbox (for example, a full inbox), with at least seven days
between the first and latest. Only notices from a source that reports deliveries count. A delivery
breaks the run. Sphericon looks back through the delivery events the Instance still retains.
Unclassified bounces and Sender rejections do not count. Sphericon excludes test sends it can
identify from the provider's metadata or message ID. If a callback cannot be matched to a message and a recent test send to the same address
through the same Integration could explain it, that callback does not change the run.
The Suppressions list shows the reason `soft_bounce_run`. When a Member lifts the Suppression,
the count starts again. Soft bounces still count in no deliverability rate.

The Complaint rate is
complaints over delivered mail, so it needs a provider that reports deliveries. The design is
recorded in
[ADR 0254](https://github.com/getsphericon/sphericon/blob/main/docs/adr/0254-a-providers-inbound-callbacks-are-parsed-by-its-go-adapter.md).

:::caution
Plain SMTP with no provider callback gets no Suppression: Sphericon never learns that a message
bounced. SMTP alone is for tests and small volumes; for real sending use a provider below, connected
through its hook.
:::

Each Integration has its own hook URL (`hookUrl`, shown on every read of the integration). In the app an
Integration is a sender. To connect a provider:

1. Open **Settings → Sending providers**, then the provider and your account.
2. In your sender's **Delivery notifications** section, copy the **Hook URL**.
3. Choose the pencil beside **Inbound adapter**, pick the adapter, fill in its fields and **Save**.

Copy the URL before you save: once delivery notifications are set up, the section says only that they are
done. A secret is stored encrypted and never shown again. To change them later, use the
[API](/docs/guide/api): `POST /integrations/{integrationId}/key-rotations` replaces the hook URL, and the
old one keeps working for 24 hours; a changed secret keeps the old one valid until you retire it
(`retireSecrets` on the integration), so you can rotate without dropping callbacks. The Workspace also
tracks the bounce, sender rejection and complaint rates of each sending domain; read them from
`GET /api/sending-domains/rates`.

### Sender rejections

A bounce is one of three kinds. The provider's verdict makes it **hard** (permanent) or **soft**
(temporary), unless its enhanced status code says that the receiving side refused the sender or the
message, not the address. That is a **Sender rejection**, whether it is permanent or temporary:

| Code                 | What was refused                                                                   |
| -------------------- | ---------------------------------------------------------------------------------- |
| `x.7.*`              | Authentication, policy or reputation, such as Gmail's `5.7.26` for unauthenticated mail |
| `x.6.*`              | The content of the message                                                         |
| `x.3.4`, `x.2.3`     | A message that is too large                                                        |
| `x.1.7`, `x.1.8`     | The sender's own address                                                           |

The address is fine, so a Sender rejection suppresses no one, however often it repeats, and the next
message is sent as usual. It counts in no Bounce rate, which measures the hygiene of your list, and has
a rate of its own: Sender rejections over sent, for each sending domain. It is on the
**Deliverability** page of the email report and is `senderRejectionRate` in the API.

When a mailbox provider rejected at least 20 messages of a sending domain within 7 days, and at least
10% of what the domain sent there, **Needs attention** says so, with the most frequent code and the
provider's latest answer. Start with the domain's DNS records: a lost DKIM record or an SPF break is the
likeliest cause. If they are in order, look up the code in the provider's answer, which usually links to
its own explanation. The item closes by itself once the rejections are older than 7 days or fall under
those limits, so it can stay for a few days after the fix.

### Amazon SES (`ses`)

Also for SES-compatible services that publish to SNS.

SES's events arrive in one of two forms, each with an inbound adapter of its own. The usual one is SNS
notifications, the `sns` adapter:

1. In SES, publish bounce, complaint, delivery, delay and reject notifications to one SNS topic.
2. On the sender, copy the hook URL, choose the `sns` adapter, set **SNS topic ARN** to that topic's ARN
   and save. A signed notification from any other topic is refused, and without a topic every
   notification is refused.
3. Subscribe an HTTPS endpoint on the topic with the hook URL. Sphericon confirms the subscription itself
   once the request is verified.

With the `eventPublishing` adapter, the events come through Amazon EventBridge, without an SNS topic:

1. On the sender, copy the hook URL, choose the `eventPublishing` adapter, set a **User name** and a
   **Password** (you pick both) and save.
2. In SES, add an [Amazon EventBridge event
   destination](https://docs.aws.amazon.com/ses/latest/dg/event-publishing-add-event-destination-eventbridge.html)
   to the configuration set you send with, for bounces, complaints, deliveries, delivery delays, rejects and
   rendering failures.
3. In EventBridge, create an [API
   destination](https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-api-destinations.html) with the hook
   URL, the method `POST` and a connection that uses basic authorization with the same user name and password.
4. Create a rule on the default event bus with the pattern `{"source": ["aws.ses"]}` and the API destination as
   its target. Pass the whole event: set no input path and no input transformer.

A wrong user name or password answers 403, and EventBridge does not retry a 403: give the target a dead-letter
queue to keep the events it could not deliver.

A forwarder of your own can post the same shape with the same basic auth: `{"id": "...", "detail": {...}}`,
where `detail` is the SES event (the one with `eventType` and `mail`) and `id` is unique to the event and the
same on a retry. A body without either is refused with a 400.

#### An address on SES's own suppression list

SES keeps suppression lists of its own, apart from Sphericon's. It accepts a message to a listed address
but does not send it. Sphericon records that as `email.dropped`, not as a bounce: it suppresses no one
and counts in no rate. The address gets no mail until it leaves SES's list, and lifting a Suppression in
Sphericon does not remove it there. The reason of the event says which list it is on:

- **Your account's list** holds hard bounces and complaints, separately in each AWS Region. In the SES
  console, in the Region you send from, open **Configuration → Suppression list**, select the address
  and choose **Remove**, or run the command below. The address must match the listed one exactly, upper
  and lower case included.

  ```sh
  aws sesv2 delete-suppressed-destination --region eu-west-1 --email-address ada@example.com
  ```

- **A tenant's list** exists only if you use SES tenants with lists of their own. Remove the address from
  that tenant's list.
- **The global list** belongs to SES, and you cannot remove an address from it. It holds an address that
  hard bounced for up to 14 days.

Remove an address only when you know that it works: one that does not exist bounces again and returns to
the list. See
[Amazon's guide to the account's list](https://docs.aws.amazon.com/ses/latest/dg/sending-email-suppression-list.html).

### Postmark (`postmark`)

Postmark does not sign webhooks; the adapter checks HTTP basic auth.

1. On the sender, copy the hook URL, choose the `postmark` adapter, set the **Webhook username** and the
   **Webhook password** (you pick both) and save. Use only letters and digits, since step 2 puts both into
   a URL.
2. In Postmark, for each message stream add a webhook with the URL
   `https://user:password@host/hooks/key` (the hook URL with the user and password in front of the
   host), enabling the **Delivery**, **Bounce** and **Spam complaint** triggers.

Hard bounces and bad addresses are permanent. Postmark's `SoftBounce` counts toward a run.
Unclassified bounces do not. `Blocked` and `DMARCPolicy` are [Sender rejections](#sender-rejections). A `Transient` bounce is a delay. Postmark has no webhook for a rejected send, so this
adapter reports no drop. Postmark reports its own message id, which links a notice to the message only
when that is the id recorded for the send; for mail sent over SMTP a notice usually stays at the
address. Other record types are ignored.

### Mailgun (`mailgun`)

1. In Mailgun, copy the account-wide **HTTP webhook signing key** (Settings, API Security; it is not
   an API key).
2. On the sender, copy the hook URL, choose the `mailgun` adapter, set the **Webhook signing key** and save.
3. In Mailgun, add the hook URL as the webhook for the **delivered**, **permanent failure**,
   **temporary failure**, **rejected** and **spam complaint** events.

`delivered` is a delivery and `complained` a complaint. A `failed` event with severity `permanent`
is a permanent bounce, unless the reason names a suppression list, which is a drop, or its code makes it
a [Sender rejection](#sender-rejections); severity
`temporary` is a delay; `rejected` is a drop. Every other event is ignored.

### SendGrid, Resend and Brevo (`sendgrid`, `resend`, `brevo`)

Choose the adapter on the sender and set up the webhook as the guide describes:
[SendGrid](/docs/integrations/sendgrid#connect-delivery-reports),
[Resend](/docs/integrations/resend#connect-delivery-reports) or
[Brevo](/docs/integrations/brevo#connect-delivery-reports).

### Mailjet, SMTP2GO, SocketLabs and Unisender Go (`mailjet`, `smtp2go`, `socketlabs`, `unisender-go`)

These work the same way: see the guide of
[Mailjet](/docs/integrations/mailjet#connect-delivery-reports),
[SMTP2GO](/docs/integrations/smtp2go#connect-delivery-reports),
[SocketLabs](/docs/integrations/socketlabs#connect-delivery-reports) or
[Unisender Go](/docs/integrations/unisender-go#connect-delivery-reports). Mailjet and SMTP2GO report no delays.

### Any other sender

There is no inbound adapter for a format of your own: callbacks are read only in the
forms of Amazon SES, Postmark, Mailgun, SendGrid, Resend and Brevo. An SMTP sender takes any of those
adapters, for a relay that reports in that form, and a forwarder of yours can post the [`eventPublishing`](#amazon-ses-ses) shape.
