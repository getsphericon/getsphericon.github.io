---
title: "Pipedrive"
---

Connect a Pipedrive company to import its people and to start Automations when a deal moves.

## Connect

1. In Pipedrive, open your account menu, then **Company settings → Personal preferences → API**, and copy
   your personal API token. The token sees what its user sees, so take it from a user who can see every
   person and deal.
2. In Sphericon, open **Settings → Integrations → Add integration → Pipedrive**. Choose **Add connection**,
   give the company a name and paste the token.

## What is imported

| In Pipedrive           | In Sphericon                                                                                              |
| ---------------------- | --------------------------------------------------------------------------------------------------------- |
| Primary email, names   | The same fields of the Contact                                                                            |
| Phone                  | The phone, a number in international format first, such as `+14155550100`                                 |
| Owner                  | `pipedrive.custom.owner_id`, the owner's ID                                                               |
| Labels                 | `pipedrive.custom.labels`, joined by commas                                                               |
| Your own person fields | `pipedrive.custom.<field name>_<start of the field's key>`, such as `pipedrive.custom.lead_source_9dc80c` |

Pipedrive identifies a field by a long key, and two fields may share a name, so the property carries
both. Renaming a field in Pipedrive starts a new property in Sphericon.

A phone number that Sphericon cannot read is left out, and so is a text longer than 512 bytes.

Open the connection. Under **Data sync**, open **People**, choose the fields, then **Save import settings** and
**Start import**. After the import, Sphericon reads the changed people every hour.

## Marketing consent

A person in Pipedrive is not a subscriber by itself. Sphericon imports everyone, so you can use them in
segments, and sends marketing email only to people whose consent is recorded.

If your company uses Campaigns by Pipedrive, the marketing status comes along: **Subscribed** is
imported as subscribed and **Unsubscribed** as unsubscribed. Any other status is not an answer and
changes nothing. Changes made in Sphericon are not written back to Pipedrive.

## Deal events

Open the connection. Set a webhook password, a long random value of your own. Then, under **Subscriptions**,
choose **Subscribe** for **Deals**. Sphericon creates the webhook in Pipedrive for you. The token's user needs permission to manage webhooks.

| Event                | When                                |
| -------------------- | ----------------------------------- |
| `Deal Created`       | A deal is added                     |
| `Deal Stage Changed` | A deal moves to another stage       |
| `Deal Won`           | A deal is marked as won             |
| `Deal Lost`          | A deal is marked as lost            |

One change of a deal is one event: a deal added as won is `Deal Created`, and one that is won while it
changes stage is `Deal Won`.

Each event carries `dealId`, `value`, `currency`, `stage` and `pipeline`, and belongs to the deal's
contact person. A deal without a person, or whose person has no email address, records nothing.

To count the revenue of won deals, see [Won deals in a CRM](/docs/guide/tracking#won-deals-in-a-crm).

If Sphericon cannot be reached, Pipedrive repeats a delivery three times within a few minutes. Deal
events lost after that are not recovered; people are, by the hourly read.
