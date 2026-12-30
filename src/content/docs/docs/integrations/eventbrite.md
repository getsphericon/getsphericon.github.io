---
title: "Eventbrite"
---

Connect an Eventbrite organization to import its attendees and to start Automations when a ticket is bought or
canceled and when a person comes to an event.

## Connect

1. In Eventbrite, open your [**API Keys** page](https://www.eventbrite.com/platform/api-keys) and copy the
   [private token](https://www.eventbrite.com/platform/docs/authentication) of your account.
2. In Sphericon, open **Settings → Data sources → Add source → Eventbrite**. Choose **Add store connection** and
   give the organization a name.

| Field           | What to enter                                                                      |
| --------------- | ---------------------------------------------------------------------------------- |
| Private token   | The token you copied                                                               |
| Organization ID | Only if the account belongs to several organizations: the ID of the one to connect |

One connection covers one organization. Eventbrite tells the ID of an organization only
[through its API](https://www.eventbrite.com/platform/new/api), as the answer to
`GET /v3/users/me/organizations/`. The number in the address of an organizer's profile is another ID and does
not work here.

## What is imported

| Import           | What it brings                                                            |
| ---------------- | ------------------------------------------------------------------------- |
| **Attendees**    | The people of the tickets, with their email address and name, as Contacts |
| **Past tickets** | `Ticket Purchased` and `Event Attended` events for the tickets still held |

Open the connection. Under **Data sync**, import **Attendees** first, then **Past tickets**, which add events to
the Contacts you already have and create no Contacts. For attendees, choose the fields, then **Save import
settings** and **Start import**. For past tickets, choose **Save import settings**, then **Start import**.

After the first import Sphericon reads changed attendees every hour. The import shows how many records it
skipped and why the last one was.

## Marketing consent

Buying a ticket is not a marketing consent, so none is recorded, and Eventbrite's own record of who opted in is
not read. Sphericon sends marketing email only to people whose consent is recorded.

## Events

Open the connection. Under **Subscriptions**, choose **Subscribe** for **Tickets**. Sphericon creates one
webhook in your organization, and applies the subscription again every six hours, so a webhook removed in
Eventbrite comes back. **Remove subscription** removes it.

| Event              | When                                                 |
| ------------------ | ---------------------------------------------------- |
| `Ticket Purchased` | A person gets a ticket, a free one too               |
| `Ticket Canceled`  | The person holds none of the order's tickets anymore |
| `Event Attended`   | A person's ticket is checked in                      |

Each event carries `orderId`, `attendeeId`, `eventId`, `eventName`, `ticketClassName`, `startTime` and
`endTime`.

An event is about the email address on the ticket. A ticket without one belongs to the buyer. If no Contact has
the address, the event creates one.

- Tickets of one email address in one order count as one.
- A ticket refunded only in part stays valid and is not canceled.
- When the address on a ticket is changed, the new holder gets a `Ticket Purchased` and the old one nothing.
- Of an order with more than 100 email addresses, the first 100 are recorded. An order with more than 50 brings
  no names.
- The answers to your order questions are not read.
