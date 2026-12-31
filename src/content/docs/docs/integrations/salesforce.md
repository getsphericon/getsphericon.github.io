---
title: "Salesforce"
---

Connect a Salesforce organization to import its contacts and leads and keep them up to date.

## Connect

You need a Salesforce administrator and an edition with API access.

1. In Salesforce **Setup**, open **External Client App Manager** and create an app with OAuth enabled.
   Add the scope **Manage user data via APIs (api)** and enable the **client credentials flow**.
   Salesforce asks for a callback URL, which this flow does not use.
2. In the policies of the app, enable the client credentials flow too and choose the user it runs as.
   Sphericon sees what that user sees. Give the user the **API Enabled** permission and read access to
   contacts, leads, the fields to import and **Email Opt Out**.
3. In Sphericon, open **Settings → Integrations → Add integration → Salesforce**. Choose **Add connection**
   and give the organization a name.

   | Field           | What to enter                                                                          |
   | --------------- | -------------------------------------------------------------------------------------- |
   | My Domain       | The address that ends with `.my.salesforce.com`, without `https://`. It is in Setup under **My Domain** |
   | Consumer key    | The key from the OAuth settings of the app                                             |
   | Consumer secret | The secret beside it                                                                   |

## What is imported

Contacts and leads are separate imports. A converted lead goes on as a contact, so import both: with
leads alone, Sphericon does not learn that a person opted out after the lead was converted.

| In Salesforce                         | In Sphericon                                                                           |
| ------------------------------------- | -------------------------------------------------------------------------------------- |
| Email, first and last name            | The same fields of the Contact                                                         |
| Phone, or mobile phone                | The phone, a number in international format first, such as `+14155550100`              |
| Title, lead source, owner             | `salesforce.custom.Title`, `salesforce.custom.LeadSource`, `salesforce.custom.OwnerId` |
| A contact's department and account    | `salesforce.custom.Department`, `salesforce.custom.AccountId`                          |
| A lead's company, industry and status | `salesforce.custom.Company`, `salesforce.custom.Industry`, `salesforce.custom.Status`  |
| Your own fields                       | `salesforce.custom.<API name>`, such as `salesforce.custom.Score__c`                   |

A phone number that Sphericon cannot read is left out, and so are long text areas, texts
longer than 512 bytes and fields whose API name is longer than 40 characters.

Open the connection. Under **Data sync**, open **Contacts**. To [carry consent over](#marketing-consent), first
fill in **Consent checkbox**. Choose the fields, then **Save import settings** and **Start import**. Do the same
for **Leads**. After an import, Sphericon reads its changed records every hour.

## Marketing consent

A contact or a lead in Salesforce is not a subscriber by itself. Sphericon imports everyone, so you can
use them in segments, and sends marketing email only to people whose consent is recorded.

If a checkbox on the record says that the person agreed to marketing email, enter its API name, such as
`Marketing_Consent__c`. People with the box checked are imported as subscribed. It has to be a checkbox of
your own that is unchecked by default and is not a formula, since a box that checks itself is nobody's
consent.

An unchecked box is not an answer and changes nothing, even if it was checked before. When a person
withdraws their consent, check **Email Opt Out**.

A person with **Email Opt Out** is unsubscribed in Sphericon too, whatever that checkbox says. Changes
made in Sphericon are not written back to Salesforce.

## Opportunities

The user the app runs as also needs read access to opportunities and their **Amount** and **Stage**
fields, and sees only the opportunities that sharing shows it. After you import contacts, open
**Opportunities** under **Data sync** and choose **Start import**. Sphericon then reads changes from the
stage history every hour, as the events `Deal Created`, `Deal Stage Changed`, `Deal Won` and `Deal Lost`.
An event belongs to the contact of the primary contact role, who needs an email address.

To count this revenue, see [Won deals in a CRM](/docs/guide/tracking#won-deals-in-a-crm).

## If an import stops

- **The service rejected the authorization.** Check the domain, the key and the secret, and that the app
  belongs to the organization you connected first.
- **The account lacks a permission this stream needs.** The user the app runs as cannot read contacts or
  leads.
- **The service needs more setup for this stream.** The client credentials flow is not enabled in the
  policies of the app or has no user, the user cannot read **Email Opt Out**, or the consent field is not a
  checkbox that can record consent.
