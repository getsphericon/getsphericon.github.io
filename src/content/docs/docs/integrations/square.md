---
title: "Square"
---

Connect a Square seller account to import its customers and past orders and to start Automations when an order
is paid, online or at the point of sale.

## Connect

1. In the Square Developer Console, sign in as the seller and
   [create an application](https://developer.squareup.com/docs/square-get-started) for your own account.
2. On the application's **Credentials** page, copy the access token: the **Production** one for real sales, or
   the **Sandbox** one for testing.
3. In Sphericon, open **Settings → Data sources → Add source → Square**. Choose **Add store connection** and
   give the account a name.

| Field        | What to enter                               |
| ------------ | ------------------------------------------- |
| Access token | The token you copied                        |
| Environment  | **Production** or **Sandbox**, as the token |

**The token gives
[full access to the seller account](https://developer.squareup.com/docs/build-basics/access-tokens), so treat it
as a password.** Sphericon only reads with it, and creates one webhook subscription.

## What is imported

Open the connection. Under **Data sync**, import **Customers** first, then **Orders**: a past order of someone
who is not among your Contacts is not recorded. For customers, choose the fields, then **Save import settings**
and **Start import**. For orders, choose **Save import settings**, then **Start import**.

**Customers** are the customer directory, with email, phone and names. After the import, Sphericon reads the
changed customers every hour.

**Orders** are the paid orders of every location. The import shows how many records it skipped and why the last
one was.

## How an order is recorded

A paid order is recorded as `Order Completed`. What happens to it later is recorded as `Order Updated`,
`Order Refunded` for each refund and `Order Cancelled`.

- **Paid**: an order counts once a payment of it is completed, by card, in cash or taken elsewhere and recorded
  in Square. An order paid in part counts too.
- **Time**: that of the first completed payment.
- **Total**: Square's total, tips included.
- **Lines**: what was sold, without a product ID. The name of a custom amount is left out.
- **Refund**: each completed refund, with its amount and time.
- **Exchange**: an order that returns goods and sells others is recorded with the difference as its total and no
  lines, and left out if nothing was paid on top.

The buyer is the email address of the order's customer, or the one given with the payment or for a pickup. **A
sale that names no email address is left out**, such as an anonymous sale at the counter or one to a customer
known by phone alone.

## Orders as they happen

Open the connection. Under **Subscriptions**, choose **Subscribe** for **Orders**. Sphericon creates the webhook
subscription in your application and reads its key: leave **Signature key** in the reception settings empty. It
applies the subscription again every six hours, so one removed in Square comes back. **Remove subscription**
removes it.

While **Orders** is subscribed, Sphericon also reads the changed orders again every 15 minutes. If no Contact
has the email address of a new order, the order creates one, without marketing consent.

## Marketing consent

A customer who unsubscribed from your Square marketing emails is imported as unsubscribed. Square records no
opt-in of the person's own, so nobody is imported as subscribed. Sphericon sends marketing email only to people
whose consent is recorded.
