---
title: "Shopify"
---

Connect a Shopify store to import its customers and paid orders and to receive new orders and their later changes.

## Connect

Open **Settings → Data sources → Add source → Shopify**. Choose **Add store connection**, give the store a name and enter its domain.

| Field                | What to enter                                                                                                                                 |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Shopify store domain | The address that ends with `.myshopify.com`, such as `example-store.myshopify.com`, without `https://`. A custom domain does not work here. |

Every store has a `myshopify.com` address, even with a domain of its own. Find it in the Shopify admin under [**Settings → Domains**](https://admin.shopify.com/settings/domains).

Continue to Shopify, check the store and the permissions, and approve them. Sphericon asks to read customers and orders. To connect another store, open **Shopify** in **Data sources** and choose **Add store connection** again. Each row opens the settings and history of one store.

If Sphericon says the Shopify app is not configured, ask the Instance operator [to set it up](#for-the-instance-operator).

## Import history

Grant customer read access for customers and order read access for purchases. Importing a purchase does not grant marketing consent.

Open the store. Under **Data sync**, import **Customers** first, then **Orders**: a past order of someone who is not among your Contacts is not recorded. For customers, choose the fields, then **Save import settings** and **Start import**. **Include selected fields** keeps a fixed list of fields. For orders, choose **Save import settings**, then **Start import**.

Historical purchases are backfilled without starting live Automations. The import shows how many records it skipped, such as a paid order Sphericon cannot record, and why the last one was.

By default, [Shopify gives an app the orders of the last 60 days](https://shopify.dev/docs/api/admin-graphql/latest/objects/Order), and Sphericon does not ask for access to older ones. A later refund or cancellation of an older order is not recorded.

## Orders as they happen

Open the store and, under **Subscriptions**, choose **Subscribe** for **Orders**. New paid orders, later changes, refunds and cancellations arrive as they happen. Sphericon also reads changed orders again every 5 minutes, and applies the subscription again every six hours, so one that Shopify removed comes back.

## How an order is recorded

A paid order is recorded as `Order Completed`. What happens to it later is recorded as `Order Updated`, `Order Refunded` for each refund and `Order Cancelled`. An order that was never paid is left out.

- **Total**: the money received for the order, before refunds. Editing an order changes it only when more money is received; money returned is a refund.
- **Lines**: the units on the order now. An item removed by editing the order is gone. A refunded item stays, and its money is the refund.
- **Refund**: the money Shopify returned, in the store's currency. It is recorded once all its payments back have gone through. A refund that only restocks returns no money and is not recorded.
- **Partly paid**: an order such as a deposit is recorded when it is fully paid, or once money of it is refunded or it is cancelled.

## Recover an interrupted import

Check the authorization and permissions for the affected store; for a denied access, see [below](#access-denied). Resume the import on the same Connection to continue from its saved progress. Check the order history before retrying a failed delivery. If a purchase conflicts with an existing record, compare the source and financial details before retrying.

### Access denied

An import that Shopify denies access to says **The account lacks a permission this stream needs.** A stream is what is imported: customers or orders. Ask the Instance operator to check that:

- the app's released version has both scopes, and the store approved them;
- the app has the [protected customer data access](#create-the-app);
- the app's [IP allowlist](#allow-the-instances-ip-addresses), if it has one, has the Instance's current addresses;
- for an app of the store's own organization, the store's plan includes the customer fields.

Then resume the import. Since December 10, 2026, [a new custom app cannot read customer data until the access is enabled](https://shopify.dev/changelog/posts/new-custom-apps-must-enable-access-to-protected-customer-data). An app made before that date keeps its access.

## For the Instance operator

The Instance holds one Shopify app, which serves every store connected to it. A custom app serves one merchant: [Shopify's API terms](https://www.shopify.com/legal/api-terms) do not let a second merchant install it, though one merchant may have several stores. So stores of different merchants cannot share an Instance today.

You make the app in the [Dev Dashboard](https://dev.shopify.com/dashboard/), as [an app can no longer be made in a store's admin](https://shopify.dev/changelog/posts/legacy-custom-apps-can-t-be-created-after-january-1-2026). Which organization owns it depends on whose store you connect. To make apps in an organization you need its [permission to develop apps](https://shopify.dev/docs/apps/build/dev-dashboard/user-permissions); its owner has it.

- **A store of your own Shopify organization**: make the app in that organization, which you can [open from the store's admin](https://shopify.dev/docs/apps/build/dev-dashboard). You do not choose how the app is distributed, and the app [installs only on stores of that organization](https://help.shopify.com/en/manual/apps/app-types/custom-apps).
- **Another merchant's store**: make the app in a Partner organization of yours and give it [custom distribution](https://shopify.dev/docs/apps/launch/distribution/select-distribution-method), which only an app of a Partner organization offers. It installs on [one store, or on stores of one Plus organization](https://shopify.dev/docs/apps/launch/distribution).

### Create the app

1. In the Dev Dashboard, select the organization, open **Apps** and choose **Create app**. Choose **Start from Dev Dashboard**, name the app and choose **Create**.
2. On the app's **Versions** page, [fill in the version](https://shopify.dev/docs/apps/build/dev-dashboard/create-apps-using-dev-dashboard#step-2-create-a-version) and choose **Release**.

   | Field                          | What to enter                                                                                       |
   | ------------------------------ | --------------------------------------------------------------------------------------------------- |
   | **App URL**                    | `https://shopify.dev/apps/default-app-home`, as Sphericon does not run inside the Shopify admin. |
   | **Allowed redirection URL(s)** | `<SPHERICON_APP_URL>/oauth/provider`                                                                |
   | **Webhooks API version**       | The newest version.                                                                                 |
   | **Scopes**                     | `read_customers,read_orders`                                                                        |

3. Open the app's **Settings → Access requests**. Under **Protected customer data access**, choose **Manage**, select customer data with the **Name**, **Email** and **Phone** fields, and choose **Request access**. Shopify [grants it at once, without a review](https://shopify.dev/docs/apps/launch/protected-customer-data#request-access-for-a-custom-app). **Included by default** means the app already has it. The import of customers reads their names, email addresses and phone numbers, and the import of orders reads the email address of each order.

For an app of the store's own organization, those three fields also [depend on the store's plan](https://help.shopify.com/en/manual/apps/app-types/custom-apps#custom-level2-pii-app): Shopify requires the Grow plan or higher.

### Allow the Instance's IP addresses

For another merchant's store, Shopify requires an [IP allowlist](https://shopify.dev/docs/apps/build/dev-dashboard/ip-allowlist) before the app is installed, and from January 1, 2027 for every such app, whenever it was made. For a store of your own organization it is recommended, not required.

1. In the app's **Settings**, on the **IP allowlist** card, choose **Create policy** and name it.
2. Under **Network access**, select **Allow some external requests**. Choose **Add rule** and add the public addresses from which the Instance calls Shopify, IPv6 ones included. If they change, Shopify also takes the ranges of a cloud provider or a network (ASN). If a separate provider executor calls Shopify, add its addresses instead.
3. Under **Assigned apps**, choose **Add apps** and select the app.
4. Under **Enforcement**, select **Enforced** and save. The change can take up to 30 minutes.

Shopify refuses the app's API requests from any other address, so update the policy when the addresses change.

### Install the app and give Sphericon its credentials

1. Install the app on the store.
   - **Your own organization**: on the app's **Installs** card, [choose **Install app**](https://shopify.dev/docs/apps/build/dev-dashboard/create-apps-using-dev-dashboard#step-3-install-your-app), select the store and choose **Install**.
   - **Another merchant**: on the app's **Home**, on the **Distribution** card, choose **Select distribution method**, select **Custom distribution** and confirm. You cannot change the method later. Enter the store's `myshopify.com` domain, choose **Generate link** and [send the install link to the store owner](https://shopify.dev/docs/apps/launch/distribution/select-distribution-method).
2. In the app's **Settings**, under [**Credentials**](https://shopify.dev/docs/apps/build/authentication-authorization/manage-credentials), copy the **Client ID** and **Client secret**.
3. Add a `shopify` entry to the JSON object in `SPHERICON_PROVIDER_OAUTH_APPS`. Replace the placeholders with the two values and keep any entries for other providers. Set the variable on every replica and restart them.

   ```json
   {
     "shopify": {
       "clientId": "<client ID>",
       "clientSecret": "<client secret>"
     }
   }
   ```

The store can now be [connected](#connect).

### Delete the data after an uninstall

[Shopify's API terms](https://www.shopify.com/legal/api-terms) require you to delete a store's data within 30 days after the app is uninstalled from it.
