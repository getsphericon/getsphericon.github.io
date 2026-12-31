---
title: "amoCRM"
---

Connect an amoCRM or Kommo account to import its contacts and to start Automations when a deal moves.

## Connect

1. Sign in to amoCRM as an administrator. Open the integrations marketplace and create a **private
   integration** with access to contacts, deals and webhooks. On an ordinary account, amoCRM may ask you to
   accept its terms on technical support first.
2. On the integration's **Keys and scopes** tab, generate a **long-lived token** and copy it at once: it is
   shown once. It stops working on the date you choose, so replace it before then.
3. In Sphericon, open **Settings → Integrations → Add integration → amoCRM** and add a connection. Enter the
   **Account address**, such as `example.amocrm.ru` or `example.kommo.com`, and the **Long-lived token**.

## What is imported

Under **Data sync**, open **Contacts**, choose the fields, then **Save import settings** and **Start import**.

| In amoCRM                  | In Sphericon                                                                     |
| -------------------------- | -------------------------------------------------------------------------------- |
| First email address, names | The same fields of the Contact                                                   |
| Phone                      | The phone                                                                        |
| Owner                      | The owner's ID, as a property of the Contact                                     |
| Tags                       | A property of the Contact                                                        |
| Your own contact fields    | `amocrm.custom.<code or name>_<field ID>`, such as `amocrm.custom.position_1003` |

A name in another alphabet than Latin becomes `field`, such as `amocrm.custom.field_1004`. Dates, files, fields
made of several parts and texts longer than 512 bytes are left out.

A phone number without a country code is left out. A person without an email address is imported too.

After the import, Sphericon reads the changed contacts every hour. This needs **API filtering**, an add-on of
the amoCRM subscription. Without it only the import works: start it again to get the changes.

## Marketing consent

amoCRM records no marketing consent on a contact. Sphericon imports everyone, so you can use them in segments,
and sends marketing email only to people whose consent is recorded.

## Deal events

Under **Subscriptions**, choose **Subscribe** for **Deals**. Sphericon creates the webhook in amoCRM for you,
which needs a plan that includes webhooks. Leave the **Webhook token** empty: Sphericon fills it in.

| Event                | When                          |
| -------------------- | ----------------------------- |
| `Deal Created`       | A deal is added               |
| `Deal Stage Changed` | A deal moves to another stage |
| `Deal Won`           | A deal is won                 |
| `Deal Lost`          | A deal is lost                |

Each event carries `dealId`, `value`, `currency`, `stage` and `pipeline`, and belongs to the deal's main
contact. A deal whose main contact has no email address records nothing.

To count the revenue of won deals, see [Won deals in a CRM](/docs/guide/tracking#won-deals-in-a-crm).

If a deal moves twice in a moment, only the later move may be recorded. amoCRM turns a webhook off after many
failed deliveries. Sphericon turns it on again within about six hours. To do it at once, choose **Remove
subscription**, then **Subscribe**. Events lost meanwhile are not recovered.
