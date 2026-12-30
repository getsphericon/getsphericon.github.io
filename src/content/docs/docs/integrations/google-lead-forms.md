---
title: "Google Ads lead forms"
---

Receive the leads of your Google Ads lead forms as they are submitted. Google sends them to Sphericon with a
webhook, so there is no account to connect. To send audiences to Google Ads, see
[Google Ads](/docs/integrations/google-ads).

## Prepare the form

The lead form needs the **Email** or the **Work Email** question: a lead without an email address is ignored.

## Connect

1. In Sphericon, open **Settings → Data sources → Add source → Google Ads lead forms**. Choose **Add store
   connection** and give it a name.
2. Open the connection. Under **Direct callbacks**, choose the pencil beside **Receiving address**. Enter a
   **Webhook key** of your own, a long random value of at least 16 characters, and save.
3. Copy the **Receiving address**.
4. In Google Ads, edit the lead form asset and open **Export leads from Google Ads → Other data integration
   options**; it may also be called **Lead delivery option**. Under
   [**Webhook integration**](https://support.google.com/google-ads/answer/16729613), enter the address and the
   same key.
5. Choose **Send test data** in the same place. Google Ads reports success. A test lead adds no Contact and no
   event in Sphericon.

Use the same address and key for each lead form you want to receive.

## Events

Each lead is a `Lead Form Submitted` event about the person of the email question. It carries:

| Property                                          | What it holds                                             |
| ------------------------------------------------- | --------------------------------------------------------- |
| `leadId`, `formId`                                | The lead and the form                                     |
| `campaignId`, `adGroupId`, `adId`, `assetGroupId` | Where the lead came from, as far as Google says           |
| `leadSource`                                      | `LEAD_FORM` or `CONVERSATIONAL_AGENT`                     |
| `phoneVerified`                                   | Whether Google verified the phone number, when it says so |

The first and last name come from the name questions and the phone number from the **Phone** or **Work phone**
question. Answers to other questions are not read. If no Contact has the email address, the event creates one.

## Marketing consent

Google sends no consent answer, so a lead records none. Sphericon sends marketing email only to people whose
consent is recorded.

## Limits

Past leads are not imported.
