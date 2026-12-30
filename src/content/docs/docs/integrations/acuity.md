---
title: "Acuity Scheduling"
---

Connect an Acuity Scheduling account to start Automations when a person books, moves, cancels or misses an
appointment, and to import past appointments.

## Connect

[Acuity offers its API](https://acuityscheduling.com/pricing) on some of its plans only.

1. In Acuity Scheduling, open **Integrations** and find the API credentials. Copy the numeric
   [**User ID** and the **API Key**](https://developers.acuityscheduling.com/reference/quick-start).
2. In Sphericon, open **Settings → Data sources → Add source → Acuity Scheduling**. Choose **Add store
   connection**, give the account a name and enter both values.

## Receive appointments

Open the connection. Under **Subscriptions**, choose **Subscribe** for **Appointments**. Sphericon creates three
webhooks in Acuity for you, and applies the subscription again every six hours, so a webhook removed in Acuity
comes back. **Remove subscription** removes them. An Acuity account holds at most 25 webhooks.

Acuity signs the webhooks with your API key, and the subscription saves it: leave **Webhook signing key** in the
reception settings empty. After you reset the key in Acuity, replace the credentials in Sphericon, then choose
**Remove subscription** and **Subscribe**. Otherwise Sphericon learns the new key only when it next applies the
subscription, within six hours, and refuses the events until then.

| Event                 | When                                                    |
| --------------------- | ------------------------------------------------------- |
| `Meeting Booked`      | An appointment is made                                  |
| `Meeting Rescheduled` | An appointment is moved to another time                 |
| `Meeting Canceled`    | An appointment is canceled                              |
| `Meeting No-Show`     | A canceled appointment is marked as a no-show in Acuity |

An appointment first canceled and later marked as a no-show has both events.

Each event carries `eventTypeId`, `eventTypeName`, `startTime` and `endTime`. Acuity does not say when an
appointment was moved or canceled, so those two events have the time they arrived at. A no-show has the time the
appointment was to start.

An event is about the client's email address and brings the first and last name. An appointment without an email
address is left out. If no Contact has the address, the event creates one.

## Marketing consent

Booking an appointment is not a marketing consent, so none is recorded. Sphericon sends marketing email only to
people whose consent is recorded.

## Import past appointments

Under **Data sync**, open **Appointments**, choose **Save import settings**, then **Start import**. It reads the
past appointments as `Meeting Booked` and `Meeting No-Show` events. They add events to the Contacts you already
have and create no Contacts. Acuity keeps no time of a move or a cancellation, so neither is imported: a
canceled appointment brings its `Meeting Booked`, and a `Meeting No-Show` if it is marked so.

## Limits

- Acuity's clients are not imported, and intake forms and notes are not read.
- An appointment moved to a time, away from it and back to it again records the second move to that time once.
- The import stops with an error when one calendar has 100 or more appointments of one type on one day, as
  Acuity does not give the rest.
