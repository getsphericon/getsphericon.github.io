---
title: "RetailCRM (Simla.com)"
---

Connect a RetailCRM (Simla.com) account to import its customers and paid orders and keep them up to date.

## Connect

1. In RetailCRM, open the integration settings, then **API access keys**, and add a key. Allow it to read
   orders, customers and reference books: `order_read`, `customer_read` and `reference_read`. It needs no write
   access. Choose the stores it reaches, and copy the key at once: it is not shown in full again.
2. In Sphericon, open **Settings → Integrations → Add integration → RetailCRM (Simla.com)** and add a connection.
   Enter the **Account address** you open the system at, such as `example.retailcrm.ru` or
   `example.simla.com`, and the **API key**. A domain of your own does not work.

## What is imported

Open the connection. Under **Data sync**, import **Customers** first, then **Orders**: a past order of someone
who is not among your Contacts is not recorded. For customers, choose the fields, then **Save import settings**
and **Start import**. For orders, choose **Save import settings**, then **Start import**.

Orders are matched to people by email address. An order without one is recorded without a Contact.

There are no webhooks to set up. After the import, Sphericon reads the changed customers and orders every 15
minutes, and orders paid from then on start Automations.

- **Customers** arrive with their email address, phone and name. Corporate customers are left out, their contact
  persons are not. A phone number without a country code is left out.
- **Orders** are recorded as `Order Completed` once fully paid. An order in a cancelled status is recorded as
  cancelled.

**No refund is recorded**, full or partial, because RetailCRM does not say whether the order's total is already less
by it. When two paid orders are merged, both stay counted.

## Marketing consent

An unsubscribe from email is imported where RetailCRM dates it on the customer. One recorded only in a
subscription category can be missed, so check those before your first broadcast.

Nobody is imported as subscribed, because a subscription category can subscribe new customers by itself.
Customers receive marketing email only once their consent is recorded.
