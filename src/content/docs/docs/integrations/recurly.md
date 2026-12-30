---
title: "Recurly"
---

Connect a Recurly site to import its accounts and to start Automations when a trial is about to end, a
subscription starts, changes or is canceled, and a payment succeeds or fails.

## Connect

1. In Recurly, open **Integrations → API Credentials** and
   [add a private API key](https://docs.recurly.com/recurly-subscriptions/docs/api-keys). Your role needs the
   Integration permission. If Recurly offers a read-only key, choose it: Sphericon only reads. The key must be
   of one site.
2. In Sphericon, open **Settings → Data sources → Add source → Recurly**. Choose **Add store connection** and
   give the site a name.

| Field           | What to enter                                                                                                           |
| --------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Private API key | The key you created                                                                                                     |
| Region          | [Where the site is kept](https://docs.recurly.com/recurly-subscriptions/docs/data-hosting): the United States or Europe |

A sandbox site has keys of its own and is connected as a separate account, so test data does not mix with live
data.

## What is imported

| In Recurly                     | In Sphericon             |
| ------------------------------ | ------------------------ |
| Email                          | The email of the Contact |
| Phone of the account's address | The phone                |
| First and last name            | The same fields          |
| Preferred locale               | The locale               |
| Company                        | `recurly.custom.company` |

Open the connection. Under **Data sync**, open **Accounts**, choose the fields, then **Save import settings**
and **Start import**. Once it finishes, Sphericon reads the changed accounts every hour. The import shows how
many records it skipped and why the last one was.

## Marketing consent

Recurly records no marketing consent. Sphericon imports everyone, so you can use them in segments, and sends
marketing email only to people whose consent is recorded.

## Events

1. In Sphericon, open the connection and copy the **Receiving address** under **Direct callbacks**.
2. In Recurly, open **Integrations → Webhooks** and add an endpoint with that address and the **JSON** format.
   [Recurly does not sign XML webhooks](https://docs.recurly.com/recurly-subscriptions/docs/overview-webhooks),
   so Sphericon refuses them.
3. Select these events:
   - subscription: created, updated, canceled, expired and reactivated;
   - subscription trial expiring. Recurly sends it only after you
     [enable prerenewal events](https://docs.recurly.com/recurly-subscriptions/docs/prerenewal-notifications) in
     its webhook settings and choose how many days ahead they fire;
   - charge invoice: paid;
   - invoice: closed, only if the site has invoices issued before it had credit invoices;
   - payment: failed.
4. Copy the endpoint's secret key.
5. In Sphericon, choose the pencil beside **Receiving address**, enter it as **Webhook secret key** and save.

Until the key is saved, Sphericon refuses what Recurly sends.

| Event                                 | When                                                                               |
| ------------------------------------- | ---------------------------------------------------------------------------------- |
| `Subscription Started`                | A subscription starts, with or without a trial                                     |
| `Trial End Approached`                | A trial is about to end: as many days before as you chose in Recurly               |
| `Subscription Changed`                | The subscription changes or is reactivated                                         |
| `Subscription Cancellation Scheduled` | A subscription is canceled in Recurly and will not renew: it runs until it expires |
| `Subscription Canceled`               | The subscription expires                                                           |
| `Invoice Paid`                        | An invoice for more than zero is paid, the first one and each renewal              |
| `Payment Failed`                      | A payment fails                                                                    |

Subscription events carry `subscriptionId`, `status`, `plan`, `priceId`, `productId`, `quantity`, `unitAmount`,
`currency`, `currentPeriodEndsAt`, and where they apply `trialEndsAt`, `cancelsAt` and `cancellationReason`.
`priceId` is the plan's code. `status` is `trialing`, `active`, `paused` or `canceled`.

Invoice events carry `invoiceId`, `invoiceNumber`, `subscriptionId`, `total`, `currency`, `billingReason` for a
renewal (`subscription_cycle`) or an immediate change (`subscription_update`), and `amountPaid`, or for a
failure `amountDue`, the sum of the payment that failed. Amounts are in the currency's main unit: `29.00` is 29
euros.

Each event belongs to the account's email address. If no Contact has it, the event creates one, without
marketing consent. An account without an email address records nothing.

## Limits

- An event names only the object it is about, so Sphericon reads the subscription or the invoice when the event
  arrives. The properties are as of that read.
- A subscription that is to start later is not reported when it starts.
- Pauses are not reported.
