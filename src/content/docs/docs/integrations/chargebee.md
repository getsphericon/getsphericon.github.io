---
title: "Chargebee"
---

Connect a Chargebee site to import its customers and to start Automations when a trial is about to end, a
subscription starts, changes or is canceled, and a payment succeeds or fails.

## Connect

The site needs Product Catalog 2.0.

1. In Chargebee, open **Settings → Configure Chargebee → API Keys and Webhooks**, then the **API Keys** tab, and
   [add an API key](https://www.chargebee.com/docs/billing/2.0/site-configuration/api_keys) of the type
   **Read-Only Key**. Choose the read-only key for **All**, or a **Restricted** one that may read both
   transactional data and your product catalog.
2. In Sphericon, open **Settings → Data sources → Add source → Chargebee**. Choose **Add store connection** and
   give the site a name.

| Field             | What to enter                                                                 |
| ----------------- | ----------------------------------------------------------------------------- |
| Site name         | The part of your Chargebee address before `.chargebee.com`, such as `example` |
| Read-only API key | The key you created                                                           |

A test site, whose name ends in `-test`, has keys of its own and is connected as a separate account, so test
data does not mix with live data. If you rename the site, connect it again under the new name.

## What is imported

| In Chargebee        | In Sphericon               |
| ------------------- | -------------------------- |
| Email               | The email of the Contact   |
| Phone               | The phone                  |
| First and last name | The same fields            |
| Locale              | The locale                 |
| Company             | `chargebee.custom.company` |

Open the connection. Under **Data sync**, open **Customers**, choose the fields, then **Save import settings**
and **Start import**. Once it finishes, Sphericon reads the changed customers every hour. The import shows how
many records it skipped and why the last one was.

## Marketing consent

Chargebee records no marketing consent. Sphericon imports everyone, so you can use them in segments, and sends
marketing email only to people whose consent is recorded.

## Events

1. In Sphericon, open the connection and copy the **Receiving address** under **Direct callbacks**.
2. Choose the pencil beside **Receiving address**. Make up a **Webhook username** and a long random **Webhook
   password** of at least 16 characters, and save. Use a password of its own for each site: Chargebee does not
   say in an event which site it is from.
3. In Chargebee, open **Settings → Configure Chargebee → API Keys and Webhooks**, then the **Webhooks** tab, and
   [add a webhook](https://www.chargebee.com/docs/billing/2.0/site-configuration/webhook_settings) with the
   address you copied.
4. Turn on **Protect webhook URL with basic authentication** and enter the same user name and password. If
   Chargebee asks for an API version, choose version 2: events of version 1 are refused.
5. Under **Events to Send**, choose these [events](https://apidocs.chargebee.com/docs/api/events):
   - `subscription_created`, `subscription_created_with_backdating` and `subscription_started`
   - `subscription_changed`, `subscription_changed_with_backdating`, `subscription_cancellation_scheduled` and
     `subscription_scheduled_cancellation_removed`
   - `subscription_cancelled` and `subscription_canceled_with_backdating`
   - `subscription_reactivated` and `subscription_reactivated_with_backdating`
   - `subscription_trial_end_reminder`
   - `payment_succeeded` and `payment_failed`

| Event                                 | When                                                                  |
| ------------------------------------- | --------------------------------------------------------------------- |
| `Subscription Started`                | A subscription starts, with or without a trial, or is reactivated     |
| `Trial End Approached`                | A trial ends in six days                                              |
| `Subscription Changed`                | The subscription changes, or a planned cancellation is withdrawn      |
| `Subscription Cancellation Scheduled` | A cancellation is set for later, such as the end of the paid period   |
| `Subscription Canceled`               | The subscription ends                                                 |
| `Invoice Paid`                        | An invoice for more than zero is paid, the first one and each renewal |
| `Payment Failed`                      | An attempt to collect a payment fails                                 |

Subscription events carry `subscriptionId`, `status`, `plan`, `priceId`, `productId`, `quantity`, `unitAmount`,
`currency`, `interval`, `currentPeriodEndsAt`, and where they apply `trialEndsAt`, `cancelsAt` and
`cancellationReason`. `status` is `trialing`, `active`, `paused` or `canceled`.

Invoice events carry `invoiceId`, `invoiceNumber`, `subscriptionId`, `total`, `currency`, and `amountPaid`, or
`amountDue`, `attemptCount` and `nextPaymentAttemptAt` for a failure. Amounts are in the currency's main unit:
`29.00` is 29 euros.

Each event belongs to the customer's email address. If no Contact has it, the event creates one, without
marketing consent. A customer without an email address records nothing.

## Limits

- A subscription that is to start later is reported when it starts.
- A renewal is reported by its payment alone.
- A payment that leaves the invoice open is not `Invoice Paid`, and an invoice covered wholly by credits is not
  reported.
