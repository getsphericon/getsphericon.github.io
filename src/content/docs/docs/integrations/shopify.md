---
title: "Shopify"
---

Connect a Shopify store to import its customers and paid orders and to receive new orders.

## Connect

Open **Settings → Data sources → Add source → Shopify**. Choose **Add connection**, give the store a name and enter its domain.

| Field                | What to enter                                                                                                                                 |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Shopify store domain | The address that ends with `.myshopify.com`, such as `example-store.myshopify.com`, without `https://`. A custom domain does not work here. |

Every store has a `myshopify.com` address, even with a domain of its own. Find it in the Shopify admin under [**Settings → Domains**](https://admin.shopify.com/settings/domains).

Continue to Shopify, check the store and the permissions, and approve them. Sphericon asks to read customers and orders. To connect another store, open **Shopify** in **Data sources** and choose **Add connection** again. Each row opens the settings and history of one store.

If Sphericon says the Shopify app is not configured, ask the Instance operator to set it up.

### For the Instance operator

Register a Shopify app with `<SPHERICON_APP_URL>/oauth/provider` as its redirect URL. Add a `shopify` entry to the JSON object in `SPHERICON_PROVIDER_OAUTH_SECRETS`. Replace the placeholders below with the app credentials and keep any entries for other providers.

```json
{
  "shopify": {
    "clientId": "<client ID>",
    "clientSecret": "<client secret>"
  }
}
```

## Import history

Grant customer read access for customers and order read access for purchases. Review the customer fields before starting. Use manual selection to keep a fixed list of fields. Importing a purchase does not grant marketing consent.

The order import reads paid orders. By default, [Shopify order access](https://shopify.dev/docs/api/admin-graphql/latest/objects/Order) covers the last 60 days. Older orders require additional access. Historical purchases are backfilled without starting live Automations.

## Recover an interrupted import

Check the authorization and permissions for the affected store. Resume the import on the same Connection to continue from its saved progress. Check the order history before retrying a failed delivery. If a purchase conflicts with an existing record, compare the source and financial details before retrying. Live purchase notifications are configured separately from historical imports.
