---
title: "Tilda"
---

Receive the submissions of the forms on your Tilda site as people send them.

## Prepare the form

The form needs an email field with the variable name `Email`: a submission without an email address is
ignored, and so is one with several different addresses. Fields named `Name` and `Phone` are read too.

## Connect

1. In Sphericon, open **Settings → Integrations → Add integration → Tilda**, add a connection and give it a name.
   Open it and copy the **Receiving address** under **Direct callbacks**. Choose the pencil beside the
   address, enter a **Webhook key**, a long random value of your own, at least 16 characters, and save.
2. In Tilda, open **Site Settings → Forms → Webhook** and paste the address.
3. Add an API key named `webhookKey` with the same value, and choose to send it by **POST**.
4. Leave **Send JSON** off, and save.
5. In the content settings of each form block, tick **Webhook**, then publish the page.

Submissions without the key, or with another one, are refused.

## What a submission becomes

A submission creates a Contact, or finds the one with the same email address and fills in what it lacks. The
Contact gets the event `Form Submitted` with two properties:

| Property     | What it holds       |
| ------------ | ------------------- |
| `formId`     | The form's block    |
| `responseId` | The lead's number   |

Other fields are not read. A cart's submission is a `Form Submitted` event too, not an order: Tilda does not
tell a paid order from an unpaid one.

## Marketing consent

Tilda does not tell what a person ticked or was shown, so no consent is recorded. These people receive
marketing email only once it is.

## Limits

- Past submissions cannot be imported from Tilda. Export them there and use a CSV import.
- If Sphericon cannot be reached, Tilda tries twice more. A submission lost after that is not recovered.
