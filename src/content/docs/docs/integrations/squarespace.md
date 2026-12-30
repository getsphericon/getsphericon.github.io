---
title: "Squarespace"
---

Connect a Squarespace site to import its contacts and paid orders and to read new orders every 15 minutes.

## Connect

The site needs a plan with the Orders and Transactions APIs.
[Squarespace's help](https://support.squarespace.com/hc/en-us/articles/236297987-Squarespace-API-keys) names the
Core, Plus, Advanced and Commerce Advanced plans in one place and only Commerce Advanced in another, so check
which permissions your site offers before you count on it.

1. In the site, open the **Developer tools** panel, then **Developer API Keys**, and choose **Generate Key**. In
   some sites the page is under **Settings → Advanced**. Give the key the **Orders**, **Transactions** and
   **Contacts** [permissions](https://developers.squarespace.com/commerce-apis/authentication-and-permissions),
   each **Read Only**. Copy it at once: Squarespace shows it once.
2. In Sphericon, open **Settings → Data sources → Add source → Squarespace**. Choose **Add store connection**,
   give the site a name and paste the key.

## What is imported

Open the connection. Under **Data sync**, import **Contacts** first, then **Orders**: a past order of someone
who is not among your Contacts is not recorded. For contacts, choose the fields, then **Save import settings**
and **Start import**. For orders, choose **Save import settings**, then **Start import**.

**Contacts** bring the email, the names and the locale. Squarespace cannot list the contacts changed since a
time, so import them again to bring in changes, also of consent.

**Orders** are those money was received for: paid, partly paid or refunded. After the import, Sphericon reads
the changed orders every 15 minutes, since
[Squarespace sends no live events](https://developers.squarespace.com/commerce-apis/webhook-subscriptions-overview)
to an API key. An order placed after you started the first import is a live event: it starts Automations, and
creates the Contact if there is none, without marketing consent.

The import shows how many records it skipped and why the last one was.

## How an order is recorded

A paid order is recorded as `Order Completed`. What happens to it later is recorded as `Order Updated`,
`Order Refunded` for each refund and `Order Cancelled`.

- **Time**: when the order was created. Squarespace does not say when it was paid.
- **Total**: the order's grand total. Refunds leave it be.
- **Refund**: each refund made in Squarespace, with its amount and time. While a refund is pending, or if it
  failed, the order is recorded without refunds. **A refund made in Stripe or PayPal itself is not seen.**
- Test orders, orders that cost nothing and orders without an email address, such as a sale at the counter, are
  left out.

## Marketing consent

A contact who accepts marketing in Squarespace is imported as subscribed, and one who left the list as
unsubscribed, each with the date Squarespace has.

**Squarespace also marks as accepting marketing the people the site's owner added or imported that way**, and
does not tell them apart from those who signed up themselves. They are imported as subscribed too. If you added
people without their consent, remove them from the list in Squarespace before you import.
