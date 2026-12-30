---
title: "Webflow"
---

Connect a Webflow site to receive the submissions of its forms as they are made and to import past ones.

## Connect

You need to be an administrator of the site.

1. In Webflow, open the site's settings, then **Apps & integrations → API access**, and
   [generate an API token](https://developers.webflow.com/data/reference/authentication/site-token) with read
   access to **Forms** and read and write access to **Sites**. The token is for this one site. It expires after
   a year without use.
2. In Sphericon, open **Settings → Data sources → Add source → Webflow**. Choose **Add store connection**, give
   the site a name and paste the token as **Site token**.

## Prepare the form

- The form needs an **Email** field, and a submission one address, the person's own. A submission with no
  address in an **Email** field, or with several different addresses in any of its fields, is ignored.
- **Do not connect a site whose forms ask for a date of birth or an identity number** unless you need those
  answers in Sphericon: numbers are sent whatever the question.

## Receive submissions

1. Publish the site.
2. In Sphericon, open the connection. Under **Subscriptions**, choose **Subscribe** for **Form submissions**.
   Sphericon creates one webhook in Webflow, for every form of the site, and saves its secret: leave **Webhook
   secret** and **Webhook ID** in the reception settings empty.

Webflow [turns off a webhook](https://developers.webflow.com/data/docs/working-with-webhooks) that keeps
failing. To replace it, choose **Remove subscription** and subscribe again.

Each submission is a `Form Submitted` event about the person of the **Email** field. It carries:

| Property     | What it holds                                                               |
| ------------ | --------------------------------------------------------------------------- |
| `formId`     | The form's element ID, which stays the same when you publish the site again |
| `formTitle`  | The form's name                                                             |
| `responseId` | The submission's ID                                                         |
| `answers`    | Yes/no answers and numbers, each under the name of its field                |

Nothing else a person entered is sent: no text, no chosen option, no name and no phone number. A number with
more than six digits before the point is left out too, and so is a field whose name speaks of a password, a PIN
or a code. If a submission has too many answers, the event carries some of them and `answersOmitted`.

If no Contact has the email address, the event creates one.

## Marketing consent

A submission records no consent, whatever the form asks, because Webflow does not keep what the person was
shown. Sphericon sends marketing email only to people whose consent is recorded.

## Import past submissions

Under **Data sync**, open **Past submissions**, choose **Save import settings**, then **Start import**. It reads
the submissions of every form of the site. They add events to the Contacts you already have and create no
Contacts. A submission without an address in an **Email** field, or with several addresses, is skipped: the
import shows how many records it skipped and why the last one was. The address is found by the form's fields as
they are now, so a submission older than a change of them may be skipped. Submissions of deleted forms are not
read.
