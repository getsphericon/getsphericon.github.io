---
title: "Wix"
---

Connect a Wix site to import its contacts and paid orders and keep both up to date.

## Connect

1. In the Wix [**API Keys Manager**](https://manage.wix.com/account/api-keys), as the account's
   [owner or a co-owner](https://dev.wix.com/docs/overview/auth-permissions/authentication-methods), generate a
   key for this site only, with the **Read Contacts** and **Read Orders** permissions. Copy it at once.
2. Open the site's dashboard and copy its address: the site's ID is the part after `/dashboard/`.
3. In Sphericon, open **Settings → Data sources → Add source → Wix**. Choose **Add store connection** and give
   the site a name.

| Field   | What to enter                                 |
| ------- | --------------------------------------------- |
| API key | The key you created                           |
| Site ID | The ID, or the whole address of the dashboard |

## What is imported

Open the connection. Under **Data sync**, import **Contacts** first, then **Orders**: a past order of someone
who is not among your Contacts is not recorded. For contacts, choose the fields, then **Save import settings**
and **Start import**. For orders, choose **Save import settings**, then **Start import**.

**Contacts** are those with an email address or a phone number. They bring both, the names and the locale. After
the import, Sphericon reads the changed contacts every hour. Addresses, labels, birth dates and custom fields
are not read.

**Orders** are the paid ones, whether paid online, offline or at a point of sale. After the import, Sphericon
reads the changed orders every 15 minutes. An order placed after you started the first import is a live event:
it starts Automations, and creates the Contact if there is none, without marketing consent.

The import shows how many records it skipped and why the last one was, such as an order without the buyer's
email address.

## How an order is recorded

A paid order is recorded as `Order Completed`. What happens to it later is recorded as `Order Updated`,
`Order Refunded` for each refund and `Order Cancelled`.

- **Time**: when the order was made. Wix does not say on it when it was paid.
- **Total**: the order's price, or what was paid of it where that is less, such as a refunded deposit.
- **Partly paid**: such an order is recorded once it is paid in full, money of it is refunded or it is
  cancelled.
- **Refund**: each refund, once its money has gone back, with its amount and time. Chargebacks are not recorded.
- Test orders, rejected ones, those that cost nothing and unfinished checkouts are left out.

## Marketing consent

Consent is the subscription status Wix keeps for the contact's email address: **subscribed** and
**unsubscribed** are imported so, with their time. Any other status is no answer. Sphericon sends marketing
email only to people whose consent is recorded.

An opt-out in Wix may not mark the contact as changed. Import the contacts again from time to time to be sure
that every opt-out has arrived.

## Orders as they happen

This is optional: without it, orders arrive within about 15 minutes. Wix creates webhooks only for an app, so
you make one for your own site. It needs no review.

1. In Sphericon, open the connection and copy the **Receiving address** under **Direct callbacks**.
2. In your Wix account, open [**Custom Apps**](https://manage.wix.com/account/custom-apps),
   [create an app](https://support.wix.com/en/article/wix-studio-creating-custom-apps) and give it the **Read
   Orders** permission.
3. On the app's **Webhooks** page, add the eCommerce webhooks **Order Approved**, **Payment Status Updated**,
   **Order Canceled** and
   [**Order Transactions Refund Completed**](https://dev.wix.com/docs/api-reference/business-solutions/e-commerce/orders/order-transactions/order-transactions-refund-completed)
   with the address you copied.
4. Release a version of the app and install it on the site. A webhook you add or change later needs a new
   version too.
5. Copy the
   [public key](https://dev.wix.com/docs/build-apps/develop-your-app/api-integrations/events-and-webhooks/about-webhooks)
   from the app's **Webhooks** page.
6. In Sphericon, choose the pencil beside **Receiving address**, paste it as **Public key** and save.
