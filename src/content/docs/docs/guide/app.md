---
title: "The Sphericon app"
---

Everything in the app happens inside a [workspace](/docs/guide/introduction#the-model-in-five-ideas).
The sidebar lists its sections, some of them grouped (**People**, **Emails**, **Analytics**), with **Needs attention**
and **Settings** at its foot; **Settings** has a sidebar of its own. The workspace switcher in
the header moves you between workspaces, and **Docs** in the header opens this documentation.

## Sections

**Overview.** The landing page of a workspace: the setup checklist until the workspace sends its first message,
recent sends, the period's sending and audience, and revenue once the first order arrives.

**Needs attention.** Open this page from the sidebar footer to see what needs action, such as a sending
domain that lost its DKIM record, a workspace that sends email but has no postal address, a broadcast on
hold or a disabled webhook. Without a postal address no marketing email goes out until you set one in
**Settings → General**. A badge on the sidebar entry counts the items open on the page; with nothing open
there is no badge. The most urgent item
comes first and opens when you enter the page. Select another title to open its details and close
the previous item. The details explain what happened, list the affected objects and link to where
you can fix the problem when an action is available.

**People.** A group of the pages that describe or select the people a workspace talks to: Contacts, Segments, Tags,
Custom fields and the Suppression list.

**Contacts.** Every person the workspace knows, identified or anonymous. Filter by status, open a
contact to see its fields, tags and event history, edit custom fields, export its data or erase it
(owners and admins only, as is importing a file of contacts; see [Answering a GDPR request](/docs/guide/gdpr)). See
[Tracking visitors and events](/docs/guide/tracking).

**Segments.** Saved rules that select contacts by attributes, tags and behavior. **Preview
audience** shows how many contacts match right now; membership is always evaluated live. See
[Segments](/docs/guide/segments).

**Broadcasts.** One-off emails to a segment (or to all active contacts), sent now or scheduled,
with a test send and a report of recipients, opens and clicks. Unsubscribed and suppressed
contacts are always excluded. See [Sending email](/docs/guide/sending).

**Tags, Custom fields and Suppression list.** The tags you apply to contacts, the typed
[custom fields](/docs/guide/tracking#custom-fields) they carry, and the addresses that are never mailed.

**Emails.** A group with **Templates**, **Transactional emails**, **Brand kit** and **Captured messages**.

**Templates.** Reusable email bodies written in MJML with merge tags such as
`{{ first_name }}`, shared by broadcasts and automations.

**Automations.** Sequences started by an event and run once per contact: send an email, apply or
remove a tag, wait, post JSON to a URL. An edit is a draft until you publish it; you can also
deactivate an automation (its API resource reports this as `activityState`), end enrollments early with exit and goal events, read its results and
revenue, and inspect failed enrollments. See [Sending email](/docs/guide/sending#automations).

**Rules.** A single reaction to an event, without a sequence: tag the contact, enroll them in an
automation, record an opt-out or call a URL. Rules are drafted and published like automations and list their firings. A rule on an
order event runs after the order is recorded, and a condition can test a contact's orders.
See [Sending email](/docs/guide/sending#rules).

**Transactional emails.** The log of single emails your app triggered over the
[API](/docs/guide/api): recipient, status, send time and the error when delivery failed.

**Analytics.** A group of reports over the last 7, 30 or 90 days, counted by calendar day in the workspace time
zone: email metrics, clicks by link, opens by hour, new people, subscribed people, events and recent
activity.

**Live Events.** The live feed of events arriving in the workspace, from the tracker, the API and
Sphericon's own delivery events. Filter by action and open an event to see its properties.

**Settings.** Configuration of the workspace, described below.

## Settings

**General.** Set the workspace name and the postal address that recipients see in every marketing
email footer. Choose the country first. The form shows the fields that country uses and marks the
required ones. Enter your street address, registered PO box or registered private mailbox on the
first line. If a postal code looks unusual, the form saves the address and shows a warning so you
can double-check it.

You can update the address at any time. You can clear it once no email broadcast is scheduled
or sending and no active automation has an email send step.

**Team.** Members and their [roles](#roles), and pending invitations.

**Security.** The requirement that every member uses two-factor authentication (a sign-in with a Passkey meets it, a
password sign-in needs an authenticator app), and the join domains that admit people who prove an address on them.

**Audit log.** The log of changes (an Enterprise feature, with a configurable retention).

**Privacy requests.** Look up what the workspace holds for an email address or a phone number, and erase it, to answer
a GDPR request. See [Answering a GDPR request](/docs/guide/gdpr).

**Domains.** The sending domains with the DKIM and DMARC records to publish and, when the Instance has them switched
on, the tracking domain. Mail to contacts is sent only from a verified sending domain: sending or scheduling a
broadcast and publishing an automation are refused while the sender's domain is not verified, though an integration
can be saved first. A verified domain without a [DMARC record](/docs/guide/deliverability#dmarc) still sends, and
**Needs attention** lists it as a degraded item. See [Deliverability and consent](/docs/guide/deliverability).

**Tracking.** The snippet to paste into the `<head>` of your site, a way to send a test event from
your terminal, the installation status that flips once the first event arrives, and the event sources (such as Segment and
RudderStack) that forward events from a customer data platform. The optional tracking domain that serves the
snippet and the links in your mail on a host of your own is set up on **Domains**. See
[Tracking visitors and events](/docs/guide/tracking) and
[Tracking domain](/docs/guide/deliverability#tracking-domain).

**Channels.** One page for each of **Email**, **SMS** and **Telegram**: the integrations the workspace sends
through (for email, SMTP or SES-compatible providers, with the inbound hook for bounces and complaints) and each
integration's envelope, where SPF is checked. See
[Deliverability and consent](/docs/guide/deliverability).

**API access and Webhooks.** API keys and webhook endpoints. See [API](/docs/guide/api) and
[Webhooks](/docs/guide/webhooks).

**AI agents (MCP).** The address to add as a connector in Claude or any MCP client so an agent can
work in the workspace. Any member can approve the connection; it acts as that member and can do no more than their
role allows. See
[MCP for agents](/docs/guide/mcp).

## Roles

Every member is an owner, an admin or a member. Access is checked on every operation, in the app,
the API and over MCP, and the app hides the controls a role cannot use.

| What                                                                                     | Owner | Admin | Member |
| ---------------------------------------------------------------------------------------- | :---: | :---: | :----: |
| Contacts, segments, tags, templates, broadcasts, automations, rules and sending          |   ✓   |   ✓   |   ✓    |
| Read the suppression list                                                                |   ✓   |   ✓   |   ✓    |
| Import, export or erase contacts, custom fields, add or lift suppressions                |   ✓   |   ✓   |        |
| Invite and remove members, change roles, see anyone's connections                        |   ✓   |   ✓   |        |
| API tokens, webhooks, integrations, event sources, sending domains, tracking domain      |   ✓   |   ✓   |        |
| Audit log, two-factor requirement                                                        |   ✓   |   ✓   |        |
| Workspace name, address and time zone, brand kit, join domains                           |   ✓   |   ✓   |        |
| Reporting currency and attribution window                                                |   ✓   |   ✓   |        |
| Make someone an owner, change or remove an owner                                         |   ✓   |       |        |
| Delete and restore the workspace                                                         |   ✓   |       |        |

A member can still send, but cannot import or export the contacts or lift a suppression: those are
bulk actions on personal data and on consent.

## Signing up

Whether a person can create an account is a setting of the Instance, not of a workspace. A Staff member turns it on or off
in the Staff console (**Instance**, **Sign-up**). Its default follows the Instance's mode (`SPHERICON_MODE`):

| Mode                   | Sign-up by default | New account                                                   |
| ---------------------- | ------------------ | ------------------------------------------------------------- |
| `selfhosted` (default) | Closed             | Verified at once, with no email sent, once sign-up is opened. |
| `saas`                 | Open               | Unverified until the person proves the address from an email. |

While the Instance has no user, sign-up is open whatever the switch, so the first account is created on the first run. After
that, a `selfhosted` Instance admits people by invitation or with `sphericon user create-owner`, both of which work
whether sign-up is open or not. A closed sign-up also admits a sign-in provider (Google or GitHub) that proves an address on a
workspace's verified join domain; any other new address is refused and told to ask for an invitation. Sign-up checks the address
(it refuses a disposable domain or a domain without a mail server) and is limited per IP address.

If the Instance has [Cloudflare Turnstile keys](/docs/configuration#sign-up-and-the-bot-check), sign-up, the verification
resend and password recovery ask for a Turnstile check first.
