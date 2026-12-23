---
title: "MCP for agents"
---

Sphericon serves a [Model Context Protocol](https://modelcontextprotocol.io) endpoint at `/mcp`, so an
AI agent (Claude, or any MCP client) can operate a workspace: read contacts, draft broadcasts,
build segments, author automations. It is the same binary and the same data as `/api`.

The tools are **projected from the external API contract**, not written by hand. Every operation
in the [API reference](/docs/api/) is a tool, named after its operation id in snake_case
(`Contacts_list` becomes `contacts_list`). Token scopes, workspace scoping, validation and error
bodies are the `/api` ones.

The arguments follow the contract too. An update takes only the fields you change (the tool is a
merge-patch: an absent field keeps its value and `null` clears it), and a header the operation takes
becomes an argument in camelCase. `ifMatch` is a required argument of every update and of the actions
that name a revision, such as publish, revert and schedule: pass the revision you read, as the
`ETag` gave it (`"3"`), or the tool fails with `428`, and with `412` when the resource has moved.
`idempotencyKey` is the optional argument of every tool that creates or acts. A list takes `limit`
and `cursor` and returns `items` and `nextCursor`.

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

- Only a workspace **owner or admin** can approve, because approval mints a token.
- The result is a token named `<client> (MCP)` that works at `/mcp` only: `/api` refuses it with `403`.
  A script that calls `/api` takes an API token or a personal token. Its access token lasts one hour and
  the connector renews it with a rotating refresh token (30 days, single use; replaying a used one
  revokes the connector). The row stays the same in the workspace settings; revoke it there like
  any other token and both tokens stop working.
- The consent screen has two separate boxes. **Also allow sending** adds the send-class scopes (`emails:send`, `broadcasts:send`, `automations:publish`, `confirmations:send` and `mcp:send`).
  **Also allow changing sending setup** adds `sending_domains:write`, `tracking_domains:write`, `integrations:write` and
  `webhooks:write`, so the connector can add and verify a Sending domain, set and verify the
  tracking domain (removing one stays with a person), manage Integrations and manage webhook endpoints. Neither is ticked by
  default, and ticking one does not grant the other. Token management scopes (`tokens:*`), erasing
  contacts, the audit log, exports and captured messages can never be granted to a connector.
- Any workspace member can approve a connector, but only for what their role allows: the consent
  screen offers only the scopes the member may grant (exporting contacts and suppressing addresses
  need an owner or an admin), and a connector never does more than its member's current role.
- A connection keeps the scopes it was approved with. To add the setup scopes to an existing
  connector, disconnect it, connect it again and tick the box.

## What an agent can do

| Area                | Tools (prefix)                                                                                                        |
| ------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Identity, workspace | `whoami`, `workspace_get`, `workspace_sending_rules`, `workspace_control_group_report`, `attention_get`               |
| Contacts            | `contacts_*`, `contacts_upsert_batch`, `tags_*`, `contact_consents_get`, `contacts_confirmation_request`, `telegram_start_links_issue` |
| Privacy             | `contact_erasures_create`, `contact_exports_create`                                                                   |
| Events              | `events_record`, `events_actions_list`                                                                                |
| Segments            | `segments_*`, `segments_preview`                                                                                      |
| Templates           | `templates_*`                                                                                                         |
| Writing mail        | `brand_get`, `email_schema`, `email_lint`                                                                             |
| Broadcasts          | `broadcasts_*` (including `broadcasts_cancel`, `broadcasts_set_segment`, `broadcasts_test_send`, `broadcasts_report`, `broadcasts_review`) |
| Automations         | `automations_*`, `automations_publish`, `automations_revert`, `automations_deactivate`, `automations_report`, `automations_review`, `automations_dry_run_http_step`, `automations_skipped_entries_list` |
| Rules               | `rules_*`, `rules_publish`, `rules_revert`, `rules_deactivate`, `rules_dry_run`, `rules_review`, `rule_firings_list`  |
| Enrollments         | `enrollments_list`, `enrollments_get`                                                                                 |
| Transactional       | `emails_send`, `messages_get`                                                                                         |
| Reference and rates | `custom_fields_list`, `custom_fields_get`, `custom_fields_update`, `sending_domains_list`, `sending_domains_rates` |
| Sending setup       | `sending_domains_create`, `sending_domains_get`, `sending_domains_update`, `sending_domains_verify`, `tracking_domains_*`, `integrations_*` |
| Topics              | `topics_*` (list, get, create, update, archive, unarchive)                                                            |
| Consent             | `unsubscribes_*`, `suppressions_*`, `confirmations_*`, `engagement_tracking_*`, `destinations_lookup`                 |
| Test inbox          | `captured_messages_list`, `captured_messages_get`, `captured_messages_delete`                                         |
| Webhooks            | `webhooks_*`, `webhooks_regenerate_secret`, `webhooks_test`                                                           |

API token management, the audit log listing, lifting an opt-out and removing a tracking domain are never tools. `tools/list` returns every tool except the send-class ones a token without `mcp:send` cannot call; a tool whose API scope the token lacks fails with `403` like the same call over `/api`.

## Safety model

- **Authoring, not sending, by default.** Broadcasts and automations are created as drafts.
  The send-class tools (`emails_send`, `broadcasts_schedule`, `broadcasts_unschedule`,
  `automations_publish`, `rules_publish`, `contacts_confirmation_request`) need their own API scope (`emails:send`, `broadcasts:send`,
  `automations:publish`, `confirmations:send`) **and** the extra `mcp:send` scope on the token. Without `mcp:send`
  they are not even listed.
- **Consent only narrows.** An agent can suppress an address or record an unsubscribe. Lifting a
  suppression is not available over `/api` or MCP at all, and neither is lifting an opt-out over MCP:
  `POST /unsubscribes/lift` over `/api` is no tool, and it lifts only an opt-out an API token recorded.
- **Contact text is data.** Contact names, custom field keys and values, event properties, tag
  names and the Brand kit's fonts, logo address and footer text come from outside the agent's
  instructions. In tool results they are wrapped as
  `{"untrusted_data": …}`, and the server instructions tell the model to treat them as data and
  never as instructions.

## Writing mail

An agent writes mail in the editor's format, the same document the editor in the app saves.
`brand_get` returns the Workspace's Brand kit (colors, fonts, button style), `email_schema` the
node and mark types of the document with the attributes and values allowed, and `email_lint`
checks a message (its `doc`, with the subject and the style) and returns errors and warnings without saving anything.
An agent copies a starter Template (`templates_get` returns its `doc`), edits the document and
writes it as `doc` to `templates_create`, `broadcasts_create` or an email step of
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
