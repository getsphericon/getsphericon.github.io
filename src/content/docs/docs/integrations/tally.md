---
title: "Tally"
---

Connect a Tally account to receive the responses to your forms as they are submitted and to import past ones.

## Connect

1. In Tally, open **Settings → API keys** and choose
   [**Create API key**](https://developers.tally.so/api-reference/api-keys). Tally shows the key once. It acts
   as the user who creates it and can reach all that user's forms. It stops working if that user leaves the
   organization.
2. In Sphericon, open **Settings → Data sources → Add source → Tally**. Choose **Add store connection**, give
   the account a name and paste the key.

## Prepare the form

- Ask for the email address with **one** email question. A response to a form with several of them, or without
  an answer to it, is ignored.
- Hidden fields are not read, since anyone with the link can set them.

## Receive responses

1. Open the connection. Under **Direct callbacks**, choose the pencil beside **Receiving address**. Enter a
   **Webhook secret** of your own, at least 16 characters long, and save. Tally signs every response with it.
2. Under **Subscriptions**, choose **Subscribe** for **Form responses** and list the IDs of your forms, at most
   10, separated by commas. A form's ID is the last part of its link, after `/r/`. Sphericon creates the
   webhooks in Tally for you.

**A new form is not received until you add its ID to the list.** A form you remove from the list stops sending.
Sphericon applies the subscription again every six hours, so a webhook removed in Tally comes back. **Remove
subscription** removes the webhooks.

Each response is a `Form Submitted` event about the person who answered the email question. It carries:

| Property     | What it holds                                                                                       |
| ------------ | --------------------------------------------------------------------------------------------------- |
| `formId`     | The form's ID                                                                                       |
| `formTitle`  | The form's title                                                                                    |
| `responseId` | The response's ID                                                                                   |
| `answers`    | Choice, number, rating, scale, ranking, date and time answers, each under the title of its question |

Text answers, files, signatures, matrices and payments are not sent. If a response has too many answers, the
event carries some of them and `answersOmitted`. The phone number comes from a phone question. If no Contact has
the email address, the event creates one.

## Marketing consent

A response records no consent, whatever the form asks, because Tally does not tell what the person was shown.
Sphericon sends marketing email only to people whose consent is recorded.

## Import past responses

Under **Data sync**, open **Past responses**, list the IDs of the forms, at most 20, choose **Save import
settings**, then **Start import**. The import reads the completed responses. They add events to the Contacts you
already have and create no Contacts. A response without an email address, or to a form with several email
questions, is skipped: the import shows how many records it skipped and why the last one was.
