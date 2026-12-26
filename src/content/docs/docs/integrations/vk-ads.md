---
title: "VK Ads"
---

Connect a VK Ads account to receive the leads of its lead forms and to start Automations from them.

## Before you start

You need API access of your own. In [VK Ads](https://ads.vk.ru), open **Settings → API access** and send a
request. VK reviews it. Once access is given, copy the **client ID** and the **client secret** from the
same page. The secret is shown for a short time only, so save it at once.

A lead form asks for a name and a phone number by default. Add the email question to reach people by email
too.

## Connect

1. In Sphericon, open **Settings → Data sources → Add source → VK Ads** and add a connection. Give it a
   name, and enter the client ID and the client secret.
2. Open the connection. Under **Data sync**, open **Leads**, choose **Save import settings**, then **Start
   import**.

VK Ads has no webhook for leads, so Sphericon reads the new ones every five minutes.

## What a lead becomes

A lead left after you started the import creates a Contact, or finds the one with the same email address or
phone, and starts Automations. If the email address and the phone belong to two Contacts, the lead goes to
the one with the email address, and the two are not merged.

A lead from before that is recorded as history of a Contact you already have. It creates no Contact and
starts nothing.

The Contact gets the event `Lead Form Submitted`:

| Property                            | What it holds                                        |
| ----------------------------------- | ---------------------------------------------------- |
| `leadId`                            | The lead's ID in VK Ads                              |
| `formId`, `formName`                | The form                                             |
| `campaignId`, `adGroupId`, `adId`   | The campaign, the ad group and the ad                |
| `vkConversionId`                    | VK's ID of the conversion                            |
| `birthDate`, `city`, `socialProfile` | What the form asked for besides the contact details |
| `answers`                           | The other answers, by the text of the question       |

A lead with neither a valid email address nor a phone number that can be read is skipped. The import counts it as
skipped, together with the earlier leads of people you do not have.

VK Ads does not mark a test lead, so one may be recorded like any other.

## Marketing consent

A lead form holds an agreement to process personal data, not one to receive marketing. People from leads
arrive without marketing consent, and receive marketing email only once it is recorded.

## The limit of access tokens

VK Ads gives an account at most five access tokens at a time, for all the programs that use the same keys.
Sphericon keeps one and renews it. Each failed attempt to connect can use another.

If Sphericon says that the provider issues no more access tokens, wait until an unused one expires, which
takes a month. VK can also delete all tokens at once through
[its API](https://ads.vk.ru/en/doc/api/info/Authorization), which stops every program that uses the keys
until it gets a new one.
