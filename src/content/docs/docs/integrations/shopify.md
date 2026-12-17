---
title: "Shopify"
---

In a Workspace with the provider catalog, select Shopify and authorize the store. The Instance operator must configure the Shopify OAuth application first. Check the store domain before granting access. Connect a different store separately.

## Import history

Grant customer read access for customers and order read access for purchases. Review the customer fields before starting. Use manual selection to keep a fixed list of fields. Importing a purchase does not grant marketing consent.

The order import reads paid orders. By default, [Shopify order access](https://shopify.dev/docs/api/admin-graphql/latest/objects/Order) covers the last 60 days. Older orders require additional access. Historical purchases are backfilled without starting live Automations.

## Recover an interrupted import

Check the authorization and permissions for the affected store. Resume the import on the same Connection to continue from its saved progress. Check the order history before retrying a failed delivery. If a purchase conflicts with an existing record, compare the source and financial details before retrying. Live purchase notifications are configured separately from historical imports.
