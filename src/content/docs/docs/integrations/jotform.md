---
title: "Jotform"
---

Connect a Jotform account to receive the submissions of your forms as they are made and to import past ones.

## Connect

1. In Jotform, open **My Account → API**, choose **Create New Key** and
   [give the key **Full Access**](https://www.jotform.com/help/253-how-to-create-a-jotform-api-key/). With
   **Read Access** Sphericon can import past submissions, but cannot create the webhooks that send new ones.
2. In Sphericon, open **Settings → Data sources → Add source → Jotform**. Choose **Add store connection** and
   give the account a name.

| Field   | What to enter                                                                                                   |
| ------- | --------------------------------------------------------------------------------------------------------------- |
| API key | The key you created                                                                                             |
| Region  | Where the account keeps its data: **Standard**, **European Union** for an account in EU Safe mode, or **HIPAA** |

A Jotform Enterprise account, which has an address of its own, cannot be connected.

## Prepare the form

- The form needs an **Email** field, and a submission one address in it, the person's own. A submission with no
  address, or with several different ones, is ignored.
- Hidden fields are not read.
- **Do not connect a form that asks for a date of birth or an identity number** unless you need those answers in
  Sphericon: dates and numbers are sent whatever the question.

## Receive submissions

Open the connection. Under **Subscriptions**, choose **Subscribe** for **Form submissions** and list the IDs of
your forms, at most 10, separated by commas. A form's ID is
[the number at the end of its link](https://www.jotform.com/help/401-where-to-find-my-form-url/). Sphericon
creates the webhooks in Jotform for you, and applies the subscription again every six hours, so a webhook
removed in Jotform comes back. **Remove subscription** removes them.

**A new form is not received until you add its ID to the list.** A form you remove from the list stops sending.

Each submission is a `Form Submitted` event about the person of the **Email** field. It carries:

| Property     | What it holds                                                                                |
| ------------ | -------------------------------------------------------------------------------------------- |
| `formId`     | The form's ID                                                                                |
| `formTitle`  | The form's title                                                                             |
| `responseId` | The submission's ID                                                                          |
| `answers`    | The chosen options, numbers, ratings, scales and dates, each under the title of its question |

Text a person typed is not sent, and neither is an "Other" answer. If a submission has too many answers, the
event carries some of them and `answersOmitted`. No answers are sent from a HIPAA account, since a choice can
tell of a person's health.

The first and last name come from a **Full Name** field and the phone number from a **Phone** field, when the
form has only one of them. If no Contact has the email address, the event creates one.

## Marketing consent

A submission records no consent, whatever the form asks, because Jotform does not tell what the person was
shown. Sphericon sends marketing email only to people whose consent is recorded.

## Import past submissions

Under **Data sync**, open **Past submissions**, list the IDs of the forms, at most 20, choose **Save import
settings**, then **Start import**. The submissions add events to the Contacts you already have and create no
Contacts. A submission without an email address, or with several, is skipped: the import shows how many records
it skipped and why the last one was. The email address is found by the form's fields as they are now, so a
submission older than a change of them may be skipped.

## Limits

[Jotform limits API calls per day by plan](https://www.jotform.com/help/406-daily-api-call-limits/). Each
submission received takes three calls, and so does each page of 100 past ones.
