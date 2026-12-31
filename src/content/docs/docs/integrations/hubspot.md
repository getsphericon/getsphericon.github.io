---
title: "HubSpot"
---

Connect a HubSpot account to import its contacts and keep them up to date.

## Connect

1. In HubSpot, open **Development → Keys → Service keys** and create a key with these scopes:

   | Scope                            | What it is for                                        |
   | -------------------------------- | ----------------------------------------------------- |
   | `crm.objects.contacts.read`      | Read the contacts                                     |
   | `crm.schemas.contacts.read`      | Read the names of the contact properties              |
   | `communication_preferences.read` | Optional: read who subscribed to your marketing email |
   | `crm.objects.deals.read`         | Optional: read [deals](#deals)                        |

2. In Sphericon, open **Settings → Integrations → Add integration → HubSpot**. Choose **Add connection**,
   give the account a name and paste the key.

To replace the key, rotate it in HubSpot and paste the new one into the same connection. Sphericon
recognizes the account by its Hub ID, so its contacts and history stay.

## What is imported

| In HubSpot                  | In Sphericon                                                              |
| --------------------------- | ------------------------------------------------------------------------- |
| Email, first and last name  | The same fields of the Contact                                            |
| Phone, or mobile phone      | The phone, a number in international format first, such as `+14155550100` |
| Lifecycle stage             | `hubspot.custom.lifecyclestage`                                           |
| Contact owner               | `hubspot.custom.hubspot_owner_id`, the owner's ID                         |
| Your own contact properties | `hubspot.custom.<property name>`                                          |

A phone number that Sphericon cannot read is left out, and so is a text longer than 1,024 bytes.

Open the connection. Under **Data sync**, open **Contacts**. To [carry consent over](#marketing-consent), first
fill in **Marketing subscription type**. Choose the fields, then **Save import settings** and **Start import**.
After the import, Sphericon reads the changed contacts every hour.

## Marketing consent

A contact in HubSpot is not a subscriber by itself. Sphericon imports everyone, so you can use them in
segments, and sends marketing email only to people whose consent is recorded.

To carry consent over, add the scope `communication_preferences.read` and enter the name of the
HubSpot subscription type that means marketing email, exactly as HubSpot shows it. People subscribed
to that type are imported as subscribed. A subscription that HubSpot records on a legitimate interest
or a contract is not consent and is not carried over.

A contact who opted out of all email in HubSpot is unsubscribed in Sphericon too, with or without that
scope. Changes made in Sphericon are not written back to HubSpot.

## Deals

After you import contacts, open **Deals** under **Data sync** and choose **Start import**. Sphericon then
reads changes from each deal's stage history about once an hour, as the events `Deal Created`,
`Deal Stage Changed`, `Deal Won` and `Deal Lost`. An event belongs to a contact of the deal, who needs
an email address.

To count this revenue, see [Won deals in a CRM](/docs/guide/tracking#won-deals-in-a-crm).

## If an import stops

- **The service rejected the authorization.** The key was deleted or rotated. Paste the current one.
- **The account lacks a permission this stream needs.** The key lacks a scope from the table above.
- **The service needs more setup for this stream.** No active subscription type has the name you entered,
  or several do. Check the name in HubSpot.
