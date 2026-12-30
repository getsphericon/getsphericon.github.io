---
title: "Intercom"
---

Connect an Intercom workspace to import its users and leads and to start Automations when a
conversation or a ticket is opened or closed.

## Connect

1. In the Intercom Developer Hub, create an app for your own workspace.
2. Give it the permissions **Read and list users and companies**, **Read conversations** and **Read
   tickets**.
3. Open **Configure → Authentication** and copy the access token.
4. In Sphericon, open **Settings → Data sources → Add source → Intercom**. Choose **Add store
   connection**, choose your workspace's region (United States, Europe or Australia) and paste the token.

The token reaches only the conversations that the teammate who installed the app, or last regenerated the
token, [may see](https://developers.intercom.com/docs/build-an-integration/learn-more/authentication).

## What is imported

| In Intercom       | In Sphericon                                           |
| ----------------- | ------------------------------------------------------ |
| Email             | The email of the Contact                               |
| Name              | The first word as the first name, the rest as the last |
| Phone             | The phone of the Contact                               |
| Language override | The locale                                             |
| Role              | `intercom.custom.role`: `user` or `lead`               |

Open the connection. Under **Data sync**, open **Users and leads**, choose the fields, then
**Save import settings** and **Start import**. Users and leads with an email address or a phone number are
imported. A contact with neither, such as an anonymous lead, is not imported: the import shows how many records
it skipped and why. After the first import, Sphericon reads the changed contacts every hour.

## Marketing consent

A contact who unsubscribed from emails, or marked one as spam, is imported as unsubscribed. No one is
imported as subscribed: Intercom records no agreement. Changes made in Sphericon are not written back.

The flag in Intercom is not always the person's own act: a teammate, or an import through Intercom's
API, can set it too. Intercom also gives no time of it, so Sphericon dates the refusal when it first reads
it. A person who subscribes in Sphericon afterwards stays subscribed while Intercom keeps reporting the same
refusal. If the flag is cleared in Intercom and set again, it counts anew.

## Conversation and ticket events

1. In Sphericon, open the connection. Under **Direct callbacks**, choose the pencil beside **Receiving
   address**, enter the app's **Client secret** (on the app's **Basic information** page) and save.
2. Copy the **Receiving address**.
3. In the Developer Hub, open **Configure → Webhooks**, enter the address and subscribe to
   `conversation.user.created`, `conversation.admin.closed`, `ticket.created` and `ticket.closed`.

| Event                 | When                          | Carries                     |
| --------------------- | ----------------------------- | --------------------------- |
| `Conversation Opened` | A contact starts a conversation | `conversationId`, `channel` |
| `Conversation Closed` | A teammate closes a conversation | `conversationId`, `channel` |
| `Ticket Opened`       | A customer ticket is created  | `ticketId`                  |
| `Ticket Closed`       | A ticket is closed            | `ticketId`                  |

A conversation turned into a ticket records `Ticket Opened` besides its `Conversation Opened`. A conversation
with several contacts, and a contact without an email address, record nothing. Only customer tickets are
reported, not back-office or tracker tickets. If no Contact has the person's email address, the event creates
one, without marketing consent. The text and titles of conversations and tickets are never stored.
