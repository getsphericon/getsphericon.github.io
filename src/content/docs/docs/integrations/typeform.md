---
title: "Typeform"
---

Connect a Typeform account to receive the responses to your forms as they are submitted, and to record
consent from each person's own answer.

## Connect

1. In Typeform, open your account menu, then **Account → Personal tokens** and generate a token with the
   scopes `workspaces:read`, `forms:read`, `responses:read` and `webhooks:write`.
2. In Sphericon, open **Settings → Data sources → Add source → Typeform**. Choose **Add store
   connection**, paste the token and choose the data center your account keeps its
   responses in. If you belong to several organizations, also enter the **Organization ID**: in Typeform, open the Organization menu,
   **Admin settings**, and copy what follows `/accounts/` in the address bar.

## Prepare the form

- Ask for the email address with **one** email question. A response to a form with two or more email
  questions is ignored, because one of them may ask for somebody else's address. So is a response
  without an answer to it. Hidden fields are not read, since anyone with the link can set them.
- To collect consent, add a **Legal**, **Yes/No** or **Checkbox** question and turn **Required** off.
  A required question shows no choice, so no consent is recorded from it. A question whose text pulls in an
  earlier answer cannot record consent either.

## Receive responses

1. Open the connection. Under **Direct callbacks**, choose the pencil beside **Receiving address**. Enter a
   **Webhook secret** of your own, at least 16 characters long.
2. In the same form, choose the **Marketing consent question** of each form, and save. A response received
   before you chose it keeps no consent.
3. Under **Subscriptions**, choose **Subscribe** for **Form responses** and list the IDs of your forms, at most
   10, separated by commas. A form's ID is the last part of its link, after `/to/`. Sphericon creates the
   webhooks in Typeform for you.

**A new form is not received until you add its ID to the list.** A form you remove from the list stops
sending. Typeform limits how often it may be asked, so subscribing can fail; try again later. Sphericon applies
the subscription again every six hours, so a webhook removed or disabled in Typeform comes back.

Each response is a `Form Submitted` event about the person who answered the email question. It carries:

| Property     | What it holds                                                             |
| ------------ | ------------------------------------------------------------------------- |
| `formId`     | The form's ID                                                             |
| `formTitle`  | The form's title                                                          |
| `responseId` | The response's ID                                                         |
| `answers`    | Yes/No, Legal, checkbox, choice, number, rating, scale and date answers, each under the title of its question |

Text answers, links, files, signatures and payments are not sent. The phone number comes from a phone
question, and the first and last name from a Contact Info block.

## When consent is recorded

The wording recorded with a consent is the question's title, its description and, for a checkbox, the
text beside the box. Sphericon reads them from the form when it processes the response, so it records
consent only if the form has not been updated since the person opened it.

**Editing a form costs the consents still waiting.** After any change to a form, not only to its consent
question, responses opened before the change and not yet processed carry no consent.

**Translated forms.** Sphericon reads the form in its main language. A person who answered a translation
may get no consent recorded, or have it recorded with the main-language description. To keep the exact
wording, use a separate form for each language.

A response that answers a Legal, Yes/No or Checkbox question is kept until it is processed. If its
answers are very long, the event carries only some of them and `answersOmitted`.

A response from someone whose email address no Contact has creates the Contact.

## Import past responses

Open the connection. Under **Data sync**, open **Past responses**, list the IDs of the forms, at most 20,
choose **Save import settings**, then **Start import**. The import reads the completed responses. They add events
to the Contacts you already have, create no Contacts and record no consent. A response without an email address,
or to a form with several email questions, is skipped: the import shows how many records it skipped and why. Typeform may
[leave out responses of the last half hour](https://www.typeform.com/developers/responses/reference/retrieve-responses/).
