---
title: "BigCommerce"
---

Connect a BigCommerce store to import its customers and past orders and to start Automations when an order is
paid.

## Connect

1. In the BigCommerce control panel, open **Settings → Store-level API accounts** and
   [create an API account](https://docs.bigcommerce.com/developer/learn/courses/catalog-rest-api/getting-started/lab-setup)
   with the token type **V2/V3 API token**. Set the **Customers** and **Orders** scopes to **read-only**. No
   other scope is needed.
2. Copy the access token at once: BigCommerce shows it once. Copy the API path shown with it too.
3. In Sphericon, open **Settings → Data sources → Add source → BigCommerce**. Choose **Add store connection**
   and give the store a name.

| Field        | What to enter                                                                                                                              |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Store hash   | The part of the API path after `/stores/`: in `https://api.bigcommerce.com/stores/abc123/v3/` it is `abc123`. You can paste the whole path |
| Access token | The token of the API account                                                                                                               |

## What is imported

Open the store. Under **Data sync**, import **Customers** first, then **Orders**: a past order of someone who is
not among your Contacts is not recorded. For customers, choose the fields, then **Save import settings** and
**Start import**. For orders, choose **Save import settings**, then **Start import**.

**Customers** are the registered customers, with their email, phone and names, and the people who signed up to
the newsletter on the storefront. After the import, Sphericon reads the changed customers every hour.

**Orders** are the paid ones, each as it stands now, whether it was later refunded or not. The import shows how
many records it skipped and why the last one was.

## How an order is recorded

A paid order is recorded as `Order Completed`. What happens to it later is recorded as `Order Updated`,
`Order Refunded` for each refund and `Order Cancelled`. Orders are matched to people by the email of the billing
address.

| In Sphericon | From BigCommerce                                                                                         |
| ------------ | -------------------------------------------------------------------------------------------------------- |
| Time         | When the order was created: BigCommerce keeps no time of payment                                         |
| Total        | The order total with tax, before store credit and gift certificates, in the currency the shopper paid in |
| Line price   | One unit, with tax if the store's prices include it                                                      |
| Refund       | Each refund that returned money, with its amount and time                                                |

- **Paid outside BigCommerce**, such as cash on delivery: the order counts once its status is **Completed**, or
  once money of it was refunded.
- **Paid and cancelled with nothing refunded**: BigCommerce does not tell such an order from one that was never
  paid, so it is left out, and its cancellation is not recorded.
- Archived, incomplete and declined orders are left out.

## Orders as they happen

1. Open the store. Under **Direct callbacks**, choose the pencil beside **Receiving address**, enter a **Webhook
   secret** of your own and save. It is 16 to 128 letters, digits, hyphens and underscores.
2. Under **Subscriptions**, choose **Subscribe** for **Orders**.

Sphericon creates three webhooks in your store, for created and updated orders and for refunds. While **Orders**
is subscribed, it also reads the changed orders again every 15 minutes.

BigCommerce [turns a webhook off](https://docs.bigcommerce.com/developer/docs/integrations/webhooks/overview)
after two days of failed deliveries, or 90 days without events. Sphericon applies the subscription again every
six hours, which turns it back on.

**Before you replace the API account, choose Remove subscription for Orders.** Only the API account that created
the webhooks can see them, so the new one cannot remove them. Subscribe again after you enter the new token, or
delete the old API account.

## Marketing consent

People who signed up to the newsletter on the storefront are imported as subscribed. A sign-up at checkout and a
subscriber the store added are not taken for consent, since the store can tick that box for the shopper.
BigCommerce's list keeps no refusals, so nobody is imported as unsubscribed. A person who later leaves the
newsletter in BigCommerce stays subscribed in Sphericon: record the opt-out here too. Sphericon sends marketing
email only to people whose consent is recorded.
