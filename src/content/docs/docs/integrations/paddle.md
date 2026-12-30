---
title: "Paddle"
---

Connect a Paddle Billing account to import its customers and to start Automations when a subscription starts,
changes or is canceled, and a payment succeeds or fails. Paddle Classic is not supported.

## Connect

1. In Paddle, open **My account → Settings → Authentication**, then the **API keys** tab, and
   [create an API key](https://developer.paddle.com/api-reference/about/authentication) with these
   [permissions](https://developer.paddle.com/api-reference/about/permissions):

   | Permission            | Access         | What it is for                                  |
   | --------------------- | -------------- | ----------------------------------------------- |
   | Account               | Read           | To know which account the key is of             |
   | Customers             | Read           | The import and the events                       |
   | Subscriptions         | Read           | The events                                      |
   | Subscription history  | Read           | The events                                      |
   | Notification settings | Read and write | To create the destination that sends the events |

   Without the last two, customers can be imported but events cannot be turned on. Paddle shows the key once.
2. In Sphericon, open **Settings → Data sources → Add source → Paddle**. Choose **Add store connection**, give
   the account a name and paste the key.

The key starts with `pdl_live_apikey_`. A key of a [sandbox](https://developer.paddle.com/sdks/sandbox) starts
with `pdl_sdbx_apikey_` and is connected as a separate account, so test data does not mix with live data. An
older key, without `pdl_`, is not accepted.

**Check when the key expires.** Paddle gives a new key 90 days unless you choose another date, and at most a
year. Replace it before then, or the import and the events stop.

## What is imported

| In Paddle | In Sphericon             |
| --------- | ------------------------ |
| Email     | The email of the Contact |
| Name      | `paddle.custom.name`     |
| Locale    | The locale               |

Paddle keeps one name field, so it is not split into a first and a last name. Archived customers are not
imported.

Open the connection. Under **Data sync**, open **Customers**, choose the fields, then **Save import settings**
and **Start import**. Later changes are not read by themselves: import again to bring in new customers and
changes. The import shows how many records it skipped and why the last one was.

## Marketing consent

A customer who ticked the
[marketing box of Paddle Checkout](https://developer.paddle.com/api-reference/customers/get-customer) is
imported as subscribed. Any other has given no answer: Sphericon imports them, so you can use them in segments,
and sends marketing email only to people whose consent is recorded.

## Events

Open the connection. Under **Subscriptions**, choose **Subscribe** for **Subscriptions and payments**. Sphericon
creates the notification destination in Paddle for you; there is nothing to copy, and the **Webhook secret key**
in the reception settings stays empty. Sphericon applies the subscription again every six hours, so a
destination removed in Paddle comes back. **Remove subscription** removes it.

| Event                                 | When                                                                      |
| ------------------------------------- | ------------------------------------------------------------------------- |
| `Subscription Started`                | A subscription starts, with or without a trial                            |
| `Subscription Changed`                | An item or its quantity changes, or a planned cancellation is withdrawn   |
| `Subscription Cancellation Scheduled` | A cancellation is set for later, such as the end of the paid period       |
| `Subscription Canceled`               | The subscription ends                                                     |
| `Invoice Paid`                        | A payment for more than zero is completed, the first one and each renewal |
| `Payment Failed`                      | An attempt to collect a payment fails                                     |

Subscription events carry `subscriptionId`, `status` in Paddle's words, `plan`, `priceId`, `productId`,
`quantity`, `unitAmount`, `currency`, `interval`, `currentPeriodEndsAt`, and where they apply `trialEndsAt` and
`cancelsAt`. A subscription of several items is described by its first recurring one.

Payment events carry `invoiceId` (the ID of Paddle's transaction), `invoiceNumber`, `subscriptionId`, `total`,
`currency`, `billingReason` for a renewal (`subscription_cycle`) or a change (`subscription_update`), and
`amountPaid`, or `amountDue` and `attemptCount` for a failure. Amounts are in the currency's main unit: `29.00`
is 29 euros.

Each event belongs to the customer's email address. If no Contact has it, the event creates one, without
marketing consent.

## Limits

- Paddle sends no notice that a trial is about to end, so there is no such event.
- Pausing and resuming a subscription is not reported.
- A transaction of zero and one without a customer are not reported. One paid wholly by credit is
  `Invoice Paid`.
