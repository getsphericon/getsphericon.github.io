---
title: "Meta Lead Ads"
---

Connect a Facebook Page to receive the leads of its Facebook and Instagram ads as people submit the
form, and to start Automations from them.

## Before you start

You need a Page that runs ads with an instant form, a Meta business portfolio that owns it, and a Meta
app of your own.

1. In the [Meta app dashboard](https://developers.facebook.com/apps/), create an app of the **Business**
   type in the same business portfolio. Use one app per Page: Meta sends the events of all Pages of an
   app to one address.
2. In **Business Settings → Users → System users**, add a system user, and assign the Page and the app
   to it.
3. Generate an access token of that system user for the app, with these permissions:
   `leads_retrieval`, `pages_show_list`, `pages_read_engagement`, `pages_manage_metadata`,
   `pages_manage_ads` and `ads_management`. Choose a token that does not expire, or replace it before
   it does.
4. If your business limits who may see leads, open **Business Settings → Integrations → Leads access**
   and add the system user and the app for the Page.

Leave **Require app secret** off in the app's advanced settings.

## Connect

1. In Sphericon, open **Settings → Data sources → Add source → Meta Lead Ads**. Choose **Add store
   connection**, give the Page a name, and enter its Page ID and the access token.
2. Under event reception, enter the **App ID** and **App secret** from the app's **App settings →
   Basic**. If the form has a consent checkbox, choose it here too ([Marketing
   consent](#marketing-consent)): leads received before that keep no consent.
3. Turn on **Leads**. Sphericon registers the webhook in your Meta app and installs the app on the Page.

If turning on Leads asks you to finish the setup, check the App ID, and check that the app does not
already send Page events to another address. Sphericon does not replace an address that is not its own.

To try it, send a test lead with Meta's
[Lead Ads Testing Tool](https://developers.facebook.com/tools/lead-ads-testing).

## What a lead becomes

A lead creates a Contact, or finds the one with the same email address and fills in what it lacks: first
name, last name and phone. A work email counts when the form asks for no other. A lead without an email
address records nothing.

The Contact gets the event `Lead Form Submitted`:

| Property                     | What it holds                                             |
| ---------------------------- | --------------------------------------------------------- |
| `formId`, `formName`         | The form                                                  |
| `leadId`                     | The lead's ID in Meta                                     |
| `platform`, `organic`        | Where the form was shown, and whether without an ad       |
| `campaignId`, `campaignName` | The campaign                                              |
| `adId`, `adName`             | The ad                                                    |
| `answers`                    | The other answers, by the question's key in the form      |

Without access to the ads, the token reads the lead without its campaign and ad.

## Marketing consent

Filling in a form is not a subscription. Sphericon sends marketing email to a lead only when the person
agreed to it in the form:

1. In the form, add a **custom disclaimer** with a consent checkbox, such as "Send me news by email".
   Make it optional and leave it unticked.
2. In Sphericon, open the event reception of the Page and choose that checkbox for the form.

From then on, a lead who ticked it is recorded as subscribed, with the wording they saw. Everyone else
arrives without consent and still gets transactional email.

A required checkbox is ticked by everyone who submits the form, so it records no consent. A checkbox that
is ticked from the start is not offered. Choose the checkbox again for each new form: leads received
before that keep no consent.

## Limits

- Only leads submitted after you turn on **Leads** are received. Import earlier ones from a CSV file.
- If Sphericon cannot be reached, Meta repeats a delivery for up to 36 hours.
- A lead that Meta does not let Sphericon read is retried, then kept as failed in the Page's deliveries,
  where you can retry it.
