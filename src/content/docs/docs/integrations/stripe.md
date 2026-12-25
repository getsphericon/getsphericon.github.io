---
title: "Stripe"
---

Connect a Stripe account to import its customers and to start Automations when a trial is about to end,
a subscription starts, changes or is canceled, and a payment succeeds or fails.

## Connect

1. In the Stripe Dashboard, open **API keys**, choose **Create secret key**, then custom permissions. Set
   **Read** for **Customers**, **Products** and **Accounts** (listed under Connect), and leave everything
   else at **None**.
2. In Sphericon, open **Settings → Data sources → Add source → Stripe**. Choose **Add store connection**,
   give the account a name and paste the key.

The key starts with `rk_live_`. A key of a sandbox or of test mode starts with `rk_test_` and is
connected as a separate account, so test data does not mix with live data. A full-access key (`sk_`) is
not accepted.

## What is imported

| In Stripe                    | In Sphericon                |
| ---------------------------- | --------------------------- |
| Email                        | The email of the Contact    |
| Phone                        | The phone                   |
| First preferred language     | The locale                  |
| Name                         | `custom.name`               |

Stripe keeps one name field, so it is not split into a first and a last name.

Open the connection and start the **Customers** import under **Data sync**. Later changes are not read by
themselves: import again to bring in new customers and changes. The import shows how many records it skipped.

## Marketing consent

A customer in Stripe has given no marketing consent. Sphericon imports everyone, so you can use them in
segments, and sends marketing email only to people whose consent is recorded.

## Events

Stripe shows the signing secret only after the endpoint exists, and Sphericon shows the address for the
endpoint only after a signing secret is saved. So save a temporary value first:

1. In Sphericon, open the connection. Under **Direct callbacks**, choose the pencil beside **Receiving
   address**, enter `whsec_temporary` as **Signing secret** and save.
2. Copy the **Receiving address**.
3. In the Stripe Dashboard, open **Webhooks** and add a destination for events of **your account**.
4. Choose the **Snapshot** payload style and the latest API version.
5. Select `customer.subscription.created`, `customer.subscription.updated`,
   `customer.subscription.deleted`, `customer.subscription.trial_will_end`, `invoice.paid` and
   `invoice.payment_failed`.
6. Choose **Webhook endpoint** and enter the address you copied.
7. Copy the endpoint's signing secret, which starts with `whsec_`, and replace the temporary value in
   Sphericon with it.

Until the real secret is saved, Sphericon refuses what Stripe sends.

| Event                                 | When                                                                  |
| ------------------------------------- | --------------------------------------------------------------------- |
| `Subscription Started`                | A subscription starts, with or without a trial                        |
| `Trial End Approached`                | A trial is about to end: by default three days before                 |
| `Subscription Changed`                | The plan or quantity changes, or a planned cancellation is withdrawn  |
| `Subscription Cancellation Scheduled` | A cancellation is set for later, such as the end of the paid period   |
| `Subscription Canceled`               | The subscription ends                                                 |
| `Invoice Paid`                        | An invoice for more than zero is paid, the first one and each renewal |
| `Payment Failed`                      | An attempt to collect an invoice fails, once for each attempt         |

A subscription whose first payment is still pending has not started. A plan change made together with a
scheduled cancellation is reported as the cancellation.

Subscription events carry `subscriptionId`, `status`, `plan`, `priceId`, `productId`, `quantity`,
`unitAmount`, `currency`, `interval`, `currentPeriodEndsAt`, and where they apply `trialEndsAt`,
`cancelsAt`, `cancellationReason` and `cancellationFeedback`. A subscription of several items is described
by its first one.

Invoice events carry `invoiceId`, `invoiceNumber`, `subscriptionId`, `total`, `currency`, `billingReason`,
and `amountPaid`, or `amountDue`, `attemptCount` and `nextPaymentAttemptAt` for a failure. Amounts are in
the currency's main unit: `29.00` is 29 euros.

Each event belongs to the customer's email address. If no Contact has it, the event creates one, without
marketing consent. A customer without an email address records nothing.

## Limits

- A one-time payment without an invoice is not reported.
- A trial that ends with the subscription paused records nothing, and neither does resuming it, apart from the
  invoices the resumption raises.
- Events of connected accounts are ignored.
