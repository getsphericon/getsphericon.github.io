---
title: "InSales"
---

Connect an InSales store to import its customers and paid orders and to receive new orders as they are paid.

## Connect

1. In the InSales admin, open **Extensions** (or **Applications**) **→ For developers** and create an access
   key. It gives an identifier and a password. Do not use your own admin login.
2. In Sphericon, open **Settings → Integrations → Add integration → InSales**, add a connection and fill in:

| Field      | What to enter                                                                                            |
| ---------- | -------------------------------------------------------------------------------------------------------- |
| Shop host  | The technical domain, such as `example.myinsales.ru`, without `https://`. Your own domain does not work. The example address next to the access key shows it |
| Identifier | The identifier of the access key                                                                         |
| Password   | The password shown with it                                                                               |

## Import history

Open the connection. Under **Data sync**, import **Customers** first, then **Orders**: a past order of someone
who is not among your Contacts is not recorded. For customers, choose the fields, then **Save import settings**
and **Start import**. For orders, choose **Save import settings**, then **Start import**. Past orders start no
Automations.

Orders are matched to people by email address. An order without one is recorded without a Contact.

Customers arrive with their email address, phone and name. The name of a legal entity is left out, and
so is a phone number without a country code. After the import, Sphericon reads the changed customers every hour.

## Orders as they happen

Under **Subscriptions**, choose **Subscribe** for **Orders**. Sphericon creates the webhooks in the store for you.
Leave the **Webhook token** empty: Sphericon fills it in. InSales does not promise to deliver every webhook, so
Sphericon also reads the changed orders again every 15 minutes.

An order is recorded as `Order Completed` once its payment status is paid. One that is declined or returned
later is recorded as cancelled. InSales tells no refunded amount, so no refund is recorded.

## Marketing consent

InSales marks a new customer as subscribed unless told otherwise, so its subscription says nothing about
consent and is not imported. Customers receive marketing email only once their consent is recorded.
