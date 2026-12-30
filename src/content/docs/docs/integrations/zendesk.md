---
title: "Zendesk"
---

Connect a Zendesk account to import its end users and to start Automations when a ticket is opened or
solved.

## Connect

1. In Zendesk Admin Center, open **Apps and integrations → APIs → OAuth clients** and create a
   **confidential** client. If you set its allowed scopes, include `users:read`, and `webhooks:read` and
   `webhooks:write` for the ticket events.
2. Copy the **Identifier** and the **Secret**. Zendesk shows the secret once.
3. In Sphericon, open **Settings → Data sources → Add source → Zendesk**. Choose **Add store connection** and
   enter your subdomain (`example` for `example.zendesk.com`), the identifier and the secret.

The client acts as the person who created it. That person has to stay an administrator.

## What is imported

| In Zendesk    | In Sphericon                                             |
| ------------- | -------------------------------------------------------- |
| Email         | The email of the Contact                                 |
| Name          | The first word as the first name, the rest as the last   |
| Phone, locale | The same fields of the Contact                           |

Open the connection. Under **Data sync**, open **End users**, choose the fields, then **Save import settings**
and **Start import**. Only end users are imported. Agents, deleted and suspended users are left out. An end user
with neither an email address nor a phone number is not imported: the import shows how many records it skipped
and why. After the first import, Sphericon reads the changed users every hour.

## Marketing consent

An end user is not a subscriber. Sphericon imports them, so you can use them in segments, and sends
marketing email only to people whose consent is recorded.

## Ticket events

In Sphericon, open the connection and, under **Subscriptions**, choose **Subscribe** for **Tickets**.
Sphericon creates a webhook of the **Ticket created** and **Ticket status changed** events in your account and
takes its signing secret from Zendesk, so you have nothing to copy. **Remove subscription** removes that
webhook. Sphericon applies the subscription again every six hours, so a webhook that was deactivated or
deleted in Zendesk comes back.

A Zendesk trial account allows
[ten webhooks](https://developer.zendesk.com/api-reference/webhooks/webhooks-api/webhooks/). If yours has
reached the limit, remove one and subscribe again.

| Event           | When                                                                  |
| --------------- | --------------------------------------------------------------------- |
| `Ticket Opened` | A ticket is created                                                   |
| `Ticket Closed` | A ticket is solved, or closed without having been solved              |

Zendesk moving a solved ticket to Closed by itself records nothing more. A ticket that is reopened and
solved again is closed again. A ticket closed because it was merged into another records no
`Ticket Closed`.

Each event carries `ticketId` and `channel`, and belongs to the ticket's requester. A ticket requested
by an agent, a suspended user or someone without an email address records nothing. If no Contact has the
requester's email address, the event creates one, without marketing consent. The subject and the text of a
ticket are never stored.
