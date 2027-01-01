---
title: "MCP for agents"
---

Sphericon serves a [Model Context Protocol](https://modelcontextprotocol.io) endpoint at `/mcp`, so an
AI agent (Claude, or any MCP client) can operate a workspace: read contacts, draft broadcasts,
build segments, author automations. It is the same binary and the same data as `/api`.

The tools are **projected from the external API contract**, not written by hand. An operation in the
[API reference](/docs/api/) is a tool, named after its operation id in snake_case (`Contacts_list`
becomes `contacts_list`), with the operation's title and description. Token scopes, workspace scoping,
validation and error bodies are the `/api` ones.

The arguments follow the contract too:

- **An update** takes only the fields you change: an absent field keeps its value and `null` clears it.
- **`ifMatch`** is required by every update of a resource that has a revision, and by the actions that
  name one, such as publish, revert and schedule. Pass the `revision` you read, in double quotes
  (`"3"`). The tool fails with `428` without it, and with `412` when the resource has moved.
- **`idempotencyKey`** is an optional argument of the tools that create or act, and makes a retry safe.
- **A list** takes `page` and `pageSize` and answers `items`, `totalItems` and `totalPages`; a short one,
  such as the tracking domains, answers all its `items` at once. The lists of
  templates, automations, rules and segments leave out the long documents; read one by its id for those.
- **`tool_schema`** is the one tool that is no operation. The few arguments with a very long schema, such
  as a segment's condition or an automation's steps, are listed by type alone, and this tool answers
  their schema.

## Connect

The endpoint speaks Streamable HTTP and is stateless. Create an API token under
**Settings → API access** (see [scopes](/docs/guide/api#tokens-and-scopes)), then point your client at
`https://sphericon.example.com/mcp` with the token as a Bearer credential.

If you serve MCP from its own host (`SPHERICON_MCP_URL`, for example `https://mcp.sphericon.example.com`),
use `${SPHERICON_MCP_URL}/mcp` instead; sign-in and consent still happen on the app host.

Claude Code:

```sh
claude mcp add --transport http sphericon https://sphericon.example.com/mcp \
  --header "Authorization: Bearer $SPHERICON_TOKEN"
```

Any client that takes a JSON configuration:

```json
{
  "mcpServers": {
    "sphericon": {
      "type": "http",
      "url": "https://sphericon.example.com/mcp",
      "headers": { "Authorization": "Bearer <token>" }
    }
  }
}
```

### Connectors that sign in (OAuth)

Clients that cannot hold a static header, such as claude.ai custom connectors, use OAuth 2.1:
add `https://sphericon.example.com/mcp` as the connector URL and approve the consent screen in the
Sphericon app. Sphericon serves the discovery metadata (RFC 9728 and RFC 8414), dynamic client
registration and PKCE (S256 only).

- **Any member can approve a connector**, for one workspace (an Organization Owner can also approve it
  [for the Organization](#connect-an-agent-to-an-organization)). It acts as that member: the consent screen
  offers only the scopes their role allows, and the connector never does more than their current role.
- **Approving asks for proof that it is you**: your password, or a fresh passkey check or provider sign-in
  when your account has no password. Sphericon mails you when an agent is connected. Denying asks for nothing.
- **It works at `/mcp` only**: `/api` refuses its token with `403`. A script that calls `/api` takes an API
  token or a personal token.
- **Its access token lasts one hour**, and the connector renews it with a rotating refresh token (30 days,
  single use; replaying a used one revokes the connector).
- **It is listed in the workspace settings under AI agents.** Revoke it there and it stops working at once.
  **Revoke all of mine** ends every connection and [personal token](/docs/guide/api#personal-tokens) of yours, in every
  workspace. A new password and signing out everywhere revoke none of them.
- **It keeps the scopes it was approved with.** To change them, revoke it, connect it again and choose again.

The consent screen asks separately for what matters most. No box is ticked by default, and a box is
shown only for what the connector asked for:

| Box                                           | What it allows                                                                                                                                                                                                    |
| --------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Allow sending**                             | The scopes that send: `emails:send`, `broadcasts:send`, `automations:publish`, `confirmations:send` and `mcp:send`. You still [approve each send](#you-approve-what-an-agent-sends)                               |
| **Send to single addresses without asking me** | Messages to one address go out without a question. Available once **Allow sending** is ticked                                                                                                                       |
| **Also allow changing sending setup**         | Sending domains, tracking domains, integrations, connections to other services and webhook endpoints: `sending_domains:write`, `tracking_domains:write`, `integrations:write`, `webhooks:write`, `contacts:import` |

A connector can never be given API token management (`tokens:*`), erasing contacts, the audit log or
captured messages.

## Connect an agent to an Organization

An agent can also manage an [Organization](/docs/guide/app#organizations)'s workspaces and people. Choose the
Organization on the consent screen, which offers it to its Organization Owners beside their workspaces, or use
an [Organization token](/docs/guide/api#organization-tokens) as the Bearer credential.

Its tools are the Organization's and no workspace's: `organization_workspaces_list`, `_get`, `_create` and
`_update`, and `organization_people_list`, `_invite`, `_change_role` and `_deactivate`. It reads no workspace's
data and is never handed a credential, so creating a workspace gives it no API token.

**Every change asks a person first**, each time: creating or renaming a workspace, inviting, changing a role
and deactivating everywhere. The question says who gets access to what, or loses it, with the workspaces'
names. No permission to skip the question covers these, and a client that cannot show it is refused with a link
to the page where you do it yourself. Reading asks nothing.

A connection to an Organization is listed on its **Organization tokens** page, under **Connected agents**, and
ends when the person who approved it stops being an Organization Owner. The permission boxes and scopes above
are those of a workspace connection.

## What an agent can do

| Area                 | Tools                                                                                                                                   |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Token and workspace  | `me_get`, `workspace_*`, `attention_get`                                                                                                |
| Contacts             | `contacts_*`, `contact_lookups_create` (find one by email, phone or your own id), `tags_*`, `custom_fields_*`                           |
| Consent              | `contact_consents_get`, `destination_lookups_create`, `unsubscribes_*`, `suppressions_*`, `confirmations_*`, `engagement_tracking_*`, `topics_*` |
| Privacy requests     | `contact_data_exports_create`, `privacy_data_exports_create`, `privacy_erasures_create`, `visitors_delete`                              |
| Events               | `events_record`, `events_list`, `events_get`, `events_actions_list`, `events_properties_list`                                           |
| Ad spend             | `ad_spend_list`, `ad_spend_upsert_batch`, `ad_spend_delete`, `ad_spend_loads_*`, `ad_spend_readings_*` (see [Ad spend](/docs/guide/ad-spend)) |
| Segments             | `segments_*`, `segment_versions_*`, `segment_uses_list`                                                                                 |
| Writing mail         | `templates_*`, `images_list`, `images_get`, `brand_get`, `email_schema`, `email_lint_reports_create`                                    |
| Broadcasts           | `broadcasts_list` for every channel, then `email_broadcasts_*`, `sms_broadcasts_*` and `telegram_broadcasts_*`                          |
| Automations          | `automations_*`, `enrollments_*`, `http_step_previews_create`                                                                           |
| Rules                | `rules_*`, `rule_firings_list`, `firing_previews_create`                                                                                |
| Single messages      | `emails_send`, `contacts_confirmation_request`, `telegram_start_links_issue`                                                            |
| What was sent        | `messages_list` (the whole workspace), `messages_list_for_contact` (what one contact got, and why a message was not sent), `messages_get` |
| Results              | `analytics_overview_get` (the whole workspace by channel, over dates you name), `*_broadcasts_report`, `automations_report`             |
| Sending setup        | `sending_domains_*`, `tracking_domains_*`, `integrations_*`                                                                             |
| Connected services   | `providers_list`, `connections_*`, `stream_imports_*`, `business_event_deliveries_*`                                                    |
| Webhooks             | `webhooks_*`, `webhook_attempts_*`, `webhook_redeliveries_create`                                                                       |
| Test inbox           | `captured_messages_*`                                                                                                                   |

The event tools let an agent check that your server's events arrive (`events_list`, then `events_get` for one
event with its properties), and see what an action's properties hold before it writes a condition over them
(`events_properties_list`). One scope, `events:read`, opens all these reads. An event can hold personal
data, such as an address or an order: leave the scope out for an agent that should not see it.

The `enrollments_*` tools take `contacts:read` next to `enrollments:read`, since an Enrollment holds the
Contact's data.

A client is shown only the tools its token may call: a tool whose scope the token lacks is not listed,
and a call of it fails with `403` like the same call over `/api`.

Some operations need a person and are never tools: managing API tokens, reading the audit log, lifting an
opt-out, making a preference page link, rotating an integration's hook key or a webhook endpoint's
signing secret, removing a tracking domain and emptying the test inbox.

## You approve what an agent sends

An agent writes drafts freely. Before anything it sends reaches another person, Sphericon asks you, in the
app the agent runs in. The question says what would happen: for a broadcast its name, how many people
would get it and when; for an automation or a rule what starts it and how much it sends; for a single
email the address, its copies, reply address and files, the template, the subject and what the agent fills
in. It also names the sites the
message links to that your workspace has never sent before.

| The agent wants to                                                                                               | Sphericon asks                                       |
| ---------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| Schedule a broadcast, publish an automation or a rule                                                            | Every time                                           |
| Send a transactional email, a confirmation request or a test to someone else, or edit a template such emails use | Every time, unless you allowed single addresses      |
| Send a test email to your own address, write a draft, unschedule a broadcast                                     | Never                                                |

- **Your answer holds for that one call.** If the broadcast, its segment or the template changes while the
  question waits, your answer no longer counts: nothing is sent, and the agent has to
  ask again. A question is good for an hour.
- **If you decline**, nothing is sent and the agent is told not to try again unless you ask it to.
- **What cannot be sent is refused without a question**, with the reason: no postal address, nobody in the
  segment, a draft that is not ready.
- **Events are not asked about.** An event an agent records can start an automation you already published.
- **Your app has to be able to show the question** (MCP calls this form elicitation, in protocol version
  2026-07-28). In one that cannot, a broadcast or an automation is refused with a link to its page in
  Sphericon, where you do it yourself. For single addresses you can connect the app again and tick **Send
  to single addresses without asking me**. An email with copies is still asked about.

An API token used at `/mcp` is asked in the same way. Give it the `mcp:persistent_approval` scope to send
to single addresses without a question. A script with no person at hand sends over
[`/api`](/docs/guide/api), which never asks.

## Safety model

- **Drafts by default.** Broadcasts, automations and rules are created as drafts. The tools that send
  (`emails_send`, the `schedule` and `unschedule` of each channel's broadcasts, `automations_publish`,
  `rules_publish`, `contacts_confirmation_request`) need the scope of the operation **and** `mcp:send` on the
  token. Without `mcp:send` they are not listed.
- **A person approves each send.** See [above](#you-approve-what-an-agent-sends).
- **Consent only narrows.** An agent can suppress an address or record an unsubscribe. No tool lifts a
  suppression or an opt-out.
- **Contact text is data.** Contact names, custom field keys and values, event properties, tag
  names and the Brand kit's fonts, logo address and footer text come from outside the agent's
  instructions. In tool results they are wrapped as
  `{"untrusted_data": …}`, and the server instructions tell the model to treat them as data and
  never as instructions.

## Writing mail

An agent writes mail in the editor's format, the same document the editor in the app saves.
`brand_get` returns the Workspace's Brand kit (colors, fonts, button style), `email_schema` the
node and mark types of the document with the attributes and values allowed, and
`email_lint_reports_create` checks a message (its `doc`, with the subject and the style) and returns errors and warnings without saving anything.
An agent copies a starter Template (`templates_get` returns its `doc`), edits the document and
writes it as `doc` to `templates_create`, `email_broadcasts_create` or an email step of
`automations_create`. The server renders the body from the document in the same save and refuses
an invalid one with the reason (`400`, with a pointer to each field); nothing is repaired or stored.

## Prompts

The server also publishes MCP prompts that walk an agent through common jobs, always leaving the
final send to a human:

- **welcome**: draft a welcome automation for new contacts.
- **win-back**: draft a broadcast for contacts who went quiet.
- **list-hygiene**: audit audience health and propose cleanup.
- **set-up-sending-domain**: add a Sending domain, publish its DNS records, verify it and report
  what is still missing.

## Let an agent set up your sending domain

The **set-up-sending-domain** prompt takes an agent from "I want to send from `mail.example.com`"
to a verified domain. The agent adds the domain, reads its DKIM and DMARC records and the envelope
of each email integration, where SPF is checked, publishes the records, triggers the check and reports back. A DNS change takes minutes to hours to be
seen, so a failed check right after publishing is expected; the agent says so and checks again
later instead of looping.

It needs two things next to Sphericon:

1. **Write access to Sending domains.** With an API token, give it `sending_domains:write`. With an
   OAuth connector, tick **Also allow changing sending setup** on the consent screen.
2. **A way to change your DNS.** Sphericon never touches your DNS. Connect your DNS provider to the
   same agent, for example through its MCP server or CLI. Any provider works. Without one, the
   agent stops with the records as a table (host, type, value) for you to publish by hand, then
   verifies once you tell it they are in.

In the app, **Settings → Domains** shows the same records for a domain, with a **Copy prompt for
agent** button that puts the records and the steps on the clipboard so you can paste them into any
agent, with or without MCP.

The agent changes only the domain you named and only the records Sphericon lists. It creates
missing records, leaves existing ones alone and deletes nothing. If a DMARC record already exists at
that host, it does not overwrite it and asks you to merge the values. It publishes no SPF record for
the domain and never sets a custom MAIL FROM in Amazon SES: it tells you what the envelopes show,
and you set it there.
