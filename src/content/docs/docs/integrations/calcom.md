---
title: "Cal.com"
---

Connect a Cal.com account to start Automations when a person books, moves, cancels or misses a meeting, and to
import past bookings. Only the hosted Cal.com at `cal.com` is supported, not an installation of your own.

## Connect

1. In Cal.com, open **Settings → Developer → API keys** and [create a key](https://cal.com/help/api-keys). It
   starts with `cal_`. Cal.com shows it once.
2. In Sphericon, open **Settings → Data sources → Add source → Cal.com**. Choose **Add store connection**, give
   the account a name and paste the key.

**Choose when the key expires.** By default a Cal.com key works for 30 days, and for a year at most. Create a
new key before then and replace the credentials in Sphericon. Otherwise no-shows and imports stop, and so do all
bookings if the webhook is ever lost, since Sphericon can no longer restore it.

## Receive bookings

Open the connection. Under **Subscriptions**, choose **Subscribe** for **Bookings**. Sphericon creates one
webhook of your own Cal.com user, and applies the subscription again every six hours, so a webhook removed in
Cal.com comes back. **Remove subscription** removes it.

**The webhook receives the bookings of your own event types, not those of team event types.** To receive the
bookings of several people, connect the account of each.

| Event                 | When                                                                               |
| --------------------- | ---------------------------------------------------------------------------------- |
| `Meeting Booked`      | A meeting is booked. One that needs your confirmation is booked once you accept it |
| `Meeting Rescheduled` | A meeting is moved to another time                                                 |
| `Meeting Canceled`    | A meeting is canceled, or the host asks the person to choose another time          |
| `Meeting No-Show`     | The person is marked as absent                                                     |

Each event carries `eventTypeId`, `eventTypeName`, `startTime` and `endTime`, and a cancellation also
`canceledBy`, `host` or `invitee`, where Cal.com tells it. A no-show has the time the meeting was to start.

An event is about the person who booked, by email address, or by phone number for a booking made with a phone
number alone. It brings the name and the phone number. If no Contact has it, the event creates one.

- Guests whom the person adds to a booking get no event.
- In a booking with seats, each person has events of their own.
- The answers to your booking questions are not read.

## Marketing consent

Booking a meeting is not a marketing consent, so none is recorded. Sphericon sends marketing email only to
people whose consent is recorded.

## Import past bookings

Under **Data sync**, open **Past bookings**, choose **Save import settings**, then **Start import**. It reads
the bookings you host, as booked, moved and no-show events. They add events to the Contacts you already have and
create no Contacts. Cal.com keeps no time of a cancellation, so a canceled booking is imported as
`Meeting Booked` alone. Meetings you only attend are not imported.
