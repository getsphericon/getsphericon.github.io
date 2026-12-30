---
title: "CloudPayments"
---

Connect a CloudPayments site to record its payments and refunds as orders, and to react when a payment fails or
a subscription starts or ends.

**Connect it only if no connected store already reports the same orders.** Otherwise their revenue is counted
twice.

## Connect

1. In CloudPayments, open the settings of your site and copy its **Public ID** and **API Secret**.
2. In Sphericon, open **Settings → Integrations → Add integration → CloudPayments** and add a connection with both.

People are matched by email address. Pass the payer's address with each payment: a payment without one is not
recorded.

## Receive events

Under **Subscriptions**, choose **Subscribe** for **Payments and subscriptions**. Sphericon sets the site's
**Pay**, **Fail**, **Confirm**, **Refund** and **Recurrent** notification addresses for you.

A site holds one address for each notification. If your shop or another system already uses one of the five,
Sphericon changes nothing and says **Subscription change failed**. Leave those addresses as they are, choose
**Remove subscription**, and [import the payments](#import-payments) instead. While the subscription is there,
an import reads only the payments made before it.

| Event                   | When                                                                     |
| ----------------------- | ------------------------------------------------------------------------ |
| `Order Completed`       | A payment is completed. A two-stage payment counts once it is confirmed  |
| `Order Refunded`        | A refund is completed                                                    |
| `Payment Failed`        | A payment is declined                                                    |
| `Subscription Started`  | A subscription becomes active                                            |
| `Subscription Canceled` | A subscription is cancelled, rejected or expired                         |

CloudPayments sends no list of items, so an order has a total and no lines. Chargebacks and card payouts are not
recorded. Test payments are not either, but the subscriptions of a site in test mode are recorded as real
ones.

## Import payments

Under **Data sync**, open **Payments**, choose **Save import settings**, then **Start import**. It reads the past
payments and refunds of the Contacts you already have. Without a subscription, later payments are not read by
themselves: import again to get them.

## Marketing consent

CloudPayments records no marketing consent. A Contact created by a payment receives marketing email only once
its consent is recorded.
