---
title: "Magento and Adobe Commerce"
---

Connect a Magento Open Source or Adobe Commerce store to import its customers and paid orders and keep both up
to date. Sphericon reads the store regularly; no webhooks are used.

## Before you start

- The store needs HTTPS with a valid certificate on the standard port, and must be reachable from the internet.
- Adobe Commerce as a Cloud Service is not supported: it has
  [no integration tokens](https://developer.adobe.com/commerce/webapi/rest/authentication/).

## Connect

1. In the store's admin, open **System → Extensions → Integrations** and
   [add an integration](https://experienceleague.adobe.com/en/docs/commerce-admin/systems/integrations).
2. Under **API**, give it only these resources:
   - **Sales → Operations → Orders → Actions → View**;
   - **Sales → Operations → Credit Memos**. There is another **Credit Memos** under **Orders → Actions**, which
     is not the one you need;
   - **Customers**.
3. Save it, choose **Activate**, allow the access and copy the four values it shows.
4. In Sphericon, open **Settings → Data sources → Add source → Magento and Adobe Commerce**. Choose **Add store
   connection** and give the store a name.

| Field                                                            | What to enter                                                                                                 |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Store address                                                    | The base URL as the store's configuration has it, such as `https://example.com` or `https://example.com/shop` |
| Consumer key, Consumer secret, Access token, Access token secret | The four values of the integration                                                                            |

Magento has no read-only permission for customers. Sphericon only reads.

## If correct values are refused

- **The server's clock is wrong.** Every request is signed with its time.
- **A proxy removes the `Authorization` header** before Magento sees it.
- **The address differs from the one the store sees itself at.** Use the scheme and host of its base URL.

If the store is reported as unavailable, a firewall or a maintenance page may be answering instead of it.

## What is imported

Open the store. Under **Data sync**, import **Customers** first, then **Orders**: a past order of someone who is
not among your Contacts is not recorded. For customers, choose the fields, then **Save import settings** and
**Start import**. For orders, choose **Save import settings**, then **Start import**.

**Customers** are the registered customers: email, names, and the phone of the default billing address or else
of another one. After the import, Sphericon reads the changed customers every hour.

**Orders** are those the store received money for: paid in full, or in part and then refunded. After the import,
Sphericon reads the changed orders every 15 minutes. An order placed after you started the first import is a
live event: it starts Automations, and creates the Contact if there is none, without marketing consent.

The import shows how many records it skipped and why the last one was.

## How an order is recorded

A paid order is recorded as `Order Completed`. What happens to it later is recorded as `Order Updated`,
`Order Refunded` for each refund and `Order Cancelled`.

| In Sphericon | From Magento                                                                                                        |
| ------------ | ------------------------------------------------------------------------------------------------------------------- |
| Time         | When the order was created: Magento keeps no time of payment on it                                                  |
| Total        | The money received, with tax and shipping after discounts. In Adobe Commerce, store credit and gift cards count too |
| Currency     | The store's base currency                                                                                           |
| Lines        | The units not cancelled. A configurable product is one line with the chosen variant                                 |
| Refund       | Each refunded credit memo, with its amount and time                                                                 |

## Marketing consent

A customer subscribed to the store's newsletter is imported as subscribed. Magento says the same of a person who
unsubscribed and of one who never subscribed, so nobody is imported as unsubscribed. Sphericon sends marketing
email only to people whose consent is recorded.

A change of the newsletter subscription alone does not mark the customer as changed in Magento. Import the
customers again to bring in new subscriptions.

**An unsubscription in Magento never reaches Sphericon**: the person stays subscribed here, so record the
opt-out in Sphericon too.
