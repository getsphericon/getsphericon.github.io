---
title: "The Sphericon app"
---

Everything in the app happens inside a [workspace](/docs/guide/introduction#the-model-in-five-ideas).
The sidebar reads from the top. The workspace's menu shows which workspace you are in: switch to another
one, listed under the name of its [Organization](#organizations), create one, restore a deleted one or open
**Team** from it. With a role in an Organization you open its pages from the same menu. Below it are the
sections, some of them grouped (**Automations**, **People**, **Content**, **Analytics**, **Activity**), and the
navigation ends with **Needs attention** and **Settings**; **Settings** has a sidebar of its own. At the foot is your own menu, with **Profile**,
**Security**, **Docs**, which opens this documentation, and **Sign out**. The header shows the path to the
page you are on.

## Sections

**Overview.** The landing page of a workspace: the setup checklist until the workspace sends its first message,
recent sends, the period's sending and audience, and revenue once the first order arrives.

**Broadcasts.** One-off emails to a segment (or to all active contacts), sent now or scheduled,
with a test send and a report of recipients, opens and clicks. Unsubscribed and suppressed
contacts are always excluded. See [Sending email](/docs/guide/sending).

**Broadcast series.** A series sends what is new in a feed on a schedule, such as a weekly digest of your blog. See
[A digest of a feed](/docs/guide/sending#a-digest-of-a-feed).

**Automations.** A group with **Automations** and **Rules**. An automation is a sequence started by an event
and run once per contact: send an email, apply or remove a tag, wait, post JSON to a URL. An edit is a draft
until you publish it; you can also deactivate an automation (its API resource reports this as
`activityState`), end enrollments early with exit and goal events, read its results and revenue, and inspect
failed enrollments. See [Sending email](/docs/guide/sending#automations).

**Rules.** A single reaction to an event, without a sequence: tag the contact, enroll them in an
automation, record an opt-out or call a URL. Rules are drafted and published like automations and list their firings. A rule on an
order event runs after the order is recorded, and a condition can test a contact's orders.
See [Sending email](/docs/guide/sending#rules).

**On-site.** The forms and banners shown on your website: popups, slide-ins, bars and blocks inside a page.
Each is drafted and published, and has a report of its views, closes and clicks. See
[On-site forms and banners](/docs/guide/onsite-forms).

**People.** A group of the pages that describe or select the people a workspace talks to: Contacts, Segments,
the Suppression list, Tags and Custom fields.

**Contacts.** Every person the workspace knows, identified or anonymous. Filter by status, tag or the day
they were created or last changed, open a contact to see its fields, tags and event history, edit custom
fields, export its data or erase it (owners and admins only, as is importing a file of contacts; see
[Answering a GDPR request](/docs/guide/gdpr)). See [Tracking visitors and events](/docs/guide/tracking).

**Segments.** Saved rules that select contacts by attributes, tags and behavior. **Preview
audience** shows how many contacts match right now; membership is always evaluated live. See
[Segments](/docs/guide/segments).

**Tags, Custom fields and Suppression list.** The tags you apply to contacts, the typed
[custom fields](/docs/guide/tracking#custom-fields) they carry, and the addresses that are never mailed.

**Content.** A group with what messages and forms are made of: **Templates** and **Brand kit**.

**Templates.** Reusable email bodies written in MJML with merge tags such as
`{{ first_name }}`, shared by broadcasts and automations.

**Analytics.** A group of reports over the last 7, 30 or 90 days or any dates you pick, up to 366 days, each
compared with as many days just before. Days are counted in the workspace time zone, and a chart of more than
92 days has a point per week. The period you pick stays when you go from one report to another. The group holds:

- **Summary**, the workspace's figures in one place.
- **Channels**, with a tab for each channel: Email, Telegram, SMS and WhatsApp. The email report links to
  opens by hour and deliverability.
- **People**, with the tabs **New**, **Subscribed** and **Recently active**.
- **Clicks by link**.
- **Events**, with the tabs **Report** and **Feed**.
- **Results**, the events you count as what your messages are for, such as a started trial.
- [**Ad spend**](/docs/guide/ad-spend), a list of what your ad campaigns spent, by campaign and day.
- **Control group**, a share of contacts that receives no marketing message, so that you can see what your
  marketing adds.

**Activity.** A group with **Messages** and **Live Events**.

**Messages.** The **Sent** tab lists every message the workspace sent or decided not to send, on any channel:
those of broadcasts and automations, and the single emails your app triggered over the
[API](/docs/guide/api). Each shows its recipient, delivery status, send time and the error when delivery
failed. Narrow the list by kind, channel, status, period or address. The **Test inbox** tab holds the messages
that a [test inbox](/docs/guide/sending#test-inbox) kept instead of delivering them.

**Live Events.** The live feed of events arriving in the workspace, from the tracker, the API and
Sphericon's own delivery events. Filter by action and open an event to see its properties.

**Needs attention.** Open this page from the sidebar, above **Settings**, to see what needs action, such as a sending
domain that lost its DKIM record, a workspace that sends email but has no postal address, a broadcast on
hold or a disabled webhook. Without a postal address no marketing email goes out until you set one in
**Settings → General**. A badge on the sidebar entry counts the items open on the page; with nothing open
there is no badge. The most urgent item
comes first and opens when you enter the page. Select another title to open its details and close
the previous item. The details explain what happened, list the affected objects and link to where
you can fix the problem when an action is available.

**Settings.** Configuration of the workspace, described below.

## Settings

The sidebar of the settings has three headings: **Workspace** (General, Team, Security, Privacy and consent,
Audit log), **Sending** (Sending providers, Domains, Sending rules, Topics) and **Connect** (Data sources,
Integrations, AI agents, API access, Webhooks).

**General.** Set the workspace name, its time zone and the postal address that recipients see in every marketing
email footer. Choose the country first. The form shows the fields that country uses and marks the
required ones. Enter your street address, registered PO box or registered private mailbox on the
first line. If a postal code looks unusual, the form saves the address and shows a warning so you
can double-check it.

You can update the address at any time. You can clear it once no email broadcast is scheduled
or sending and no active automation has an email send step.

The same page holds the reporting currency and the attribution window, and lets you leave or delete the
workspace.

**Team.** Three tabs: **Members** and their [roles](#roles), **Pending invitations**, and **Access**, with
the invite link and the join domains that admit people who prove an address on them. **Deactivate** takes a
member's access to this workspace away at once and revokes their personal tokens, agent connections and the
pending invitations they sent; **Reactivate** brings them back, but not what was revoked. To do it in every
workspace at once, see [Organizations](#organizations).

**Security.** The requirement that every member uses two-factor authentication (a sign-in with a Passkey meets it, a
password sign-in needs an authenticator app).

**Privacy and consent.** What the workspace states and requires about consent:

- **Consent statement:** marketing email goes out only after an owner or an admin states that the people on
  the workspace's list agreed to receive it. A verified address does not stand for this statement.
- **[Verified addresses](/docs/guide/verified-address)** decides whether marketing email goes only to addresses
  that the person showed to be theirs. It does by default.
- **Engagement tracking default** decides whether opens and clicks are tracked for a recipient who has neither
  granted nor refused it.
- **[Unidentified visitors](/docs/guide/gdpr#visitors-who-never-became-contacts)** sets how long a visitor who never became
  a contact is kept after their last visit, 13 months by default.
- **Privacy requests** looks up what the workspace holds for an email address or a phone number, and erases it,
  to answer a GDPR request (see [Answering a GDPR request](/docs/guide/gdpr)).

**Audit log.** The log of changes (an Enterprise feature, with a configurable retention).

**Sending providers.** The services the workspace sends email, SMS and Telegram messages through. **Add
provider** connects one; a provider's page lists your accounts with it, and an account's page holds its
credentials, its senders and what is left to set up, such as delivery notifications for bounces and
complaints. The [Test inbox](/docs/guide/sending#test-inbox) is here too. See
[Sending email](/docs/guide/sending#transports).

**Domains.** The sending domains with the DKIM and DMARC records to publish and, when the Instance has them switched
on, the tracking domain. Mail to contacts is sent only from a verified sending domain: sending or scheduling a
broadcast and publishing an automation are refused while the sender's domain is not verified, though a sender
can be saved first. A verified domain without a [DMARC record](/docs/guide/deliverability#dmarc) still sends, and
**Needs attention** lists it as a degraded item. See [Deliverability and consent](/docs/guide/deliverability).

**Sending rules.** **Frequency caps** set how many marketing messages one recipient gets on a channel in a
period, and **Sending windows** set the hours in which marketing texts and WhatsApp messages go out. Where
the platform limits how many messages the workspace sends in 24 hours, its **Send cap** is shown here too.

**Topics.** The subjects a person can leave as a whole, such as "Promotions". See
[Unsubscribing](/docs/guide/deliverability#unsubscribing).

**Data sources.** Where events and contacts come from. **Website** holds the snippet to paste into the
`<head>` of your site, the installation status, a test event, the list of
[your sites](/docs/guide/tracking#two-domains-of-one-company), identity verification, link identity tokens and
tracker consent. **Mobile app** shows how to send events from an app. Your backend, the HTTP API, on-site
forms and CSV import are here too. See [Tracking visitors and events](/docs/guide/tracking).

**Integrations.** The outside services that do not send for you: shops, CRMs, ad platforms, and customer data
platforms such as Segment and RudderStack. **Add integration** opens the catalog. A service's connection has one
page for its account and for everything it does here.

**AI agents (MCP).** The address to add as a connector in Claude or any MCP client so an agent can
work in the workspace. Any member can approve the connection, with their password or another proof that it is them; it acts as that
member and can do no more than their role allows. See
[MCP for agents](/docs/guide/mcp).

**Warehouse feed.** A copy of the workspace's events, contacts and orders in a database of your own, for reports in
SQL. It is turned on at the connection of that database, [ClickHouse](/docs/integrations/clickhouse) or
[PostgreSQL](/docs/integrations/postgres#keep-a-copy-of-your-data). See [Warehouse feed](/docs/guide/warehouse-feed).

**API access and Webhooks.** API tokens and webhook endpoints. See [API](/docs/guide/api) and
[Webhooks](/docs/guide/webhooks).

## Roles

Every member is an owner, an admin or a member. Access is checked on every operation, in the app,
the API and over MCP, and the app hides the controls a role cannot use.

| What                                                                                     | Owner | Admin | Member |
| ---------------------------------------------------------------------------------------- | :---: | :---: | :----: |
| Contacts, segments, tags, templates, broadcasts, automations, rules and sending          |   ✓   |   ✓   |   ✓    |
| Read the suppression list                                                                |   ✓   |   ✓   |   ✓    |
| Read ad spend                                                                            |   ✓   |   ✓   |   ✓    |
| Import, export or erase contacts, custom fields, add or lift suppressions                |   ✓   |   ✓   |        |
| Invite and remove members, change roles, see anyone's connections                        |   ✓   |   ✓   |        |
| API tokens, webhooks, integrations, event sources, sending domains, tracking domain      |   ✓   |   ✓   |        |
| Add, change and delete [ad spend](/docs/guide/ad-spend)                                  |   ✓   |   ✓   |        |
| Audit log, two-factor requirement                                                        |   ✓   |   ✓   |        |
| Workspace name, address and time zone, brand kit, join domains                           |   ✓   |   ✓   |        |
| Reporting currency and attribution window                                                |   ✓   |   ✓   |        |
| Make someone an owner, change or remove an owner                                         |   ✓   |       |        |
| Delete and restore the workspace                                                         |   ✓   |       |        |

A member can still send, but cannot import or export the contacts or lift a suppression: those are
bulk actions on personal data and on consent.

## Organizations

Every workspace belongs to one Organization, the group of workspaces that one party runs. It holds one list
of people and none of the data: its workspaces share nothing with each other. Every Edition and Mode has
it. A `selfhosted` Instance has a single Organization, which every workspace made there joins.

Most people have no role in it, and see only its name in the workspace's menu. There are two roles:

- An **Organization Owner** manages its people and workspaces. The role alone opens no workspace's data.
  On a `selfhosted` Instance the first one is its first user.
- A **Billing member** opens the **Billing** page and nothing else, and needs no workspace.

An Organization Owner finds **Manage** with the Organization's name in the workspace's menu:

- **General.** Rename the Organization, or delete it once it has no live workspace. Deleted workspaces that
  could still be restored are then erased at once. The Organization of a `selfhosted` Instance is not deleted.
- **People.** Everyone in any of its workspaces, with their roles. **Invite people** sends one email that
  admits to several workspaces, with a role in each; the daily limit of invited addresses is counted over
  the whole Organization. Appoint Organization Owners here and, where there is a Billing page, Billing members.
  You can also hand the Organization over: the last Organization Owner does that, or deletes the Organization,
  before giving up the role or deleting their account.
- **Workspaces.** Every workspace with its owners and status. Create one, or press **Make me an owner** to
  get into one, its contacts included; its audit log records that you did.
- **Organization tokens.** Credentials for [scripts](/docs/guide/api#organization-tokens) that manage
  workspaces and people, and the [connected agents](/docs/guide/mcp#connect-an-agent-to-an-organization).
- **Audit log.** Changes to the Organization itself: its name, owners, Billing members, tokens and connected
  agents (an Enterprise feature). Filter it by period, actor and action, or export it as CSV; the export is
  recorded too. What happens in a workspace is in that workspace's audit log.
- **Billing.** Shown only when the Instance has an external account page configured. It opens that page.

**Deactivate everywhere**, on **People**, deactivates a person in every workspace of the Organization and ends
their pending invitations; their personal tokens, agent connections and join links are revoked, and a Billing
member loses that role. Where they were
the only owner, you become the owner. An Organization Owner loses that role first. Reactivation is one
workspace at a time.

Who creates a workspace follows the Instance's mode. On a `selfhosted` Instance any verified user does, and it
joins the Instance's Organization. On `saas` only an Organization Owner creates one in an Organization; anyone
else who creates a workspace makes it in an Organization of their own.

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

Once the address is verified, by a password or a sign-in provider alike, a new person names their
Organization on one screen, filled in from the domain of the address unless it is a free mailbox. Their first
workspace is made with it and named by the domain, such as "acme.com", or, for a free mailbox, after the
Organization, such as "Acme workspace". Both can be renamed. On a `selfhosted` Instance only the first person is
asked, since the Organization exists from then on. Someone who arrives by an invitation, a join link or a join
domain is not asked.

If the Instance has [Cloudflare Turnstile keys](/docs/configuration#sign-up-and-the-bot-check), sign-up, the verification
resend and password recovery ask for a Turnstile check first.
