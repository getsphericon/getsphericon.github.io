---
title: "Calendly"
---

Connect a Calendly account to start Automations when a person books, moves, cancels or misses a meeting, and to
import past meetings.

## Connect

1. In Calendly, open your profile menu, then **Developer → Personal access tokens**, and
   [create a token](https://developer.calendly.com/docs/authentication/how-to-authenticate-with-personal-access-tokens)
   with the scopes `users:read`, `organizations:read`, `scheduled_events:read`, `webhooks:read` and
   `webhooks:write`. Calendly shows it once.
2. In Sphericon, open **Settings → Data sources → Add source → Calendly**. Choose **Add store connection**, give
   the account a name and paste the token.

**Whose meetings are read depends on whose token it is.** The token of an organization's owner or admin reads
the meetings of the whole organization. The token of any other member reads that member's own meetings. This is
settled when you connect: if a member becomes an admin later, add another connection to read the whole
organization. If an owner or admin loses that role, Calendly refuses the connection.

## Receive meetings

Open the connection. Under **Subscriptions**, choose **Subscribe** for **Meetings**. Sphericon creates one
webhook in Calendly, and applies the subscription again every six hours, so a webhook removed or disabled in
Calendly comes back. **Remove subscription** removes it.
[Calendly offers these events](https://developer.calendly.com/api-docs/calendly-api/webhooks/create-webhook-subscription)
on every plan, the free one too. If the subscription fails with **Finish setting up signed delivery callbacks.**,
Calendly asks for a paid plan, or a webhook already at the address cannot be replaced.

| Event                 | When                                                         |
| --------------------- | ------------------------------------------------------------ |
| `Meeting Booked`      | A meeting is booked                                          |
| `Meeting Rescheduled` | A meeting is moved to another time; no cancellation is added |
| `Meeting Canceled`    | A meeting is canceled                                        |
| `Meeting No-Show`     | The person is marked as a no-show in Calendly                |

Each event carries `eventTypeId`, `eventTypeName`, `startTime` and `endTime`, and a cancellation also
`canceledBy`, `host` or `invitee`.

An event is about the invitee's email address and brings the first and last name. In a group meeting each
invitee has events of their own. If no Contact has the address, the event creates one. The answers to your
booking questions and the reasons of cancellations are not read.

## Marketing consent

Booking a meeting is not a marketing consent, so none is recorded. Sphericon sends marketing email only to
people whose consent is recorded.

## Import past meetings

Under **Data sync**, open **Past meetings**, choose **Save import settings**, then **Start import**. It reads
the meetings booked before as the same events, cancellations included. They add events to the Contacts you
already have and create no Contacts.
