---
title: "WooCommerce"
---

Connect a WooCommerce store to import its customers and past orders and to start Automations when an order is
paid.

## Before you start

Your store needs:

- WooCommerce 7.6 or newer;
- HTTPS with a valid certificate on the standard port, reachable from the internet;
- permalinks set to anything but **Plain** (WordPress **Settings → Permalinks**).

## Connect

1. In the WordPress admin, open **WooCommerce → Settings → Advanced → REST API** and add a key for a user who is
   an administrator or shop manager. Set the permissions to **Read/Write**: receiving orders creates webhooks,
   which needs write access.
2. Copy the consumer key (`ck_…`) and the consumer secret (`cs_…`). WooCommerce shows them once.
3. In Sphericon, open **Settings → Data sources → Add source → WooCommerce**. Choose **Add store
   connection**, enter the store's address, such as `https://example.com` or `https://example.com/shop`, and
   paste both values.

Enter the **Site Address** exactly as WordPress shows it under **Settings → General**, with `www` if it has it.
Sphericon refuses another spelling, so that one store is not connected twice.

## If the connection fails

- **A correct key is refused.** Some hosts remove the `Authorization` header before WordPress sees it. Ask your
  host to pass it on to PHP. Sphericon does not put the key into the address instead, where server logs would
  keep it.
- **The store is reported as unavailable.** A security plugin, a firewall or a maintenance page may be answering
  instead of the store. Allow requests to `/wp-json/`, and check the permalink setting.

## What is imported

Open the store. Under **Data sync**, import **Customers** first, then **Orders**: a past order of someone who
is not among your Contacts is not recorded. For customers, choose the fields, then **Save import settings** and
**Start import**. For orders, choose **Save import settings**, then **Start import**.

**Customers** are the registered customers: email, names and the billing phone. A guest has no customer record,
so a guest's past order is recorded only if a Contact with that email address already exists. A new order
creates the Contact, without marketing consent.

**Orders** are the paid ones, each as it stands now: an order with a payment date, whether it was later refunded
or cancelled or not. An order that was never paid, a **Failed** order and an order in the trash are left out.

| In Sphericon | From WooCommerce                                                             |
| ------------ | ---------------------------------------------------------------------------- |
| Time         | When the order was paid                                                      |
| Total        | The order total, with tax and shipping, after discounts. Refunds leave it be |
| Line price   | One unit before discounts, with tax if your prices include it                |
| Refund       | Each refund of the order that returns money, with its amount                 |
| Cancellation | The order is **Cancelled**                                                   |

The import dates each refund by when you made it. A refund that arrives as it happens, and a cancellation, are
dated by the last change of the order. If you edit a paid order, Sphericon records the new total and lines.

Order lines carry the product and variation, but no SKU: WooCommerce reads the SKU from the product as it is
today, not as it was sold. A line sold by weight keeps its fraction of a unit.

A paid order is recorded as `Order Completed`. What happens to it later is recorded as `Order Updated`,
`Order Refunded` for each refund and `Order Cancelled`.

Cash on delivery counts as paid when you complete the order, a bank transfer or cheque when you move it on from
**On hold**. Sphericon cannot recognize an offline payment method added by a plugin: if it puts an unpaid order
in **Processing**, WooCommerce marks it paid and Sphericon records it.

The import shows how many records it skipped and why the last one was, such as an order in points instead of a
currency.

While **Orders** is subscribed, Sphericon also reads changed orders again every 15 minutes. WooCommerce cannot
list the customers changed since a time, so import customers again to bring in changes.

## Orders as they happen

1. Open the store. Under **Direct callbacks**, choose the pencil beside **Receiving address**, enter a
   **Webhook secret** of your own and save. It is 16 to 128 letters, digits, hyphens and underscores.
2. Under **Subscriptions**, choose **Subscribe** for **Orders**.

Sphericon creates two webhooks in your store, for created and updated orders. It records each order when it is
paid, and later its changes, refunds and cancellation.

WooCommerce sends webhooks from the background, so an event can arrive some minutes late. It also turns a webhook
off after repeated failed deliveries. Sphericon applies the subscription again every six hours, which turns the
webhook back on. The orders missed meanwhile are read with the changed orders.

## Marketing consent

WooCommerce records no email marketing consent, so none is imported. Sphericon sends marketing email only to
people whose consent is recorded.
