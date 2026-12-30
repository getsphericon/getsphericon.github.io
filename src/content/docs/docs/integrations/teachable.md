---
title: "Teachable"
---

Connect a Teachable school to import its users and past sales and to start Automations when a person buys,
enrolls in or completes a course.

## Connect

You need to be the school's owner, and the school needs
[a plan that includes the API](https://docs.teachable.com/docs/quickstart-guide).

1. In the school's admin, open **Settings → API** and choose
   [**Create API Key**](https://docs.teachable.com/docs/authentication).
2. In Sphericon, open **Settings → Data sources → Add source → Teachable**. Choose **Add store connection**,
   give the school a name and paste the key.

Sphericon knows the school by its owner's user. If that user is deleted, connect the school again.

## What is imported

Open the connection. Under **Data sync**, import **Users** first, then **Transactions**: a past sale to someone
who is not among your Contacts is not recorded. For users, choose the fields, then **Save import settings** and
**Start import**. For transactions, choose **Save import settings**, then **Start import**.

**Users** bring the email address and the name: its first word is the first name, the rest is the last name.

**Transactions** are the paid ones, each as an order. Each renewal of a subscription and each installment of a
payment plan is an order of its own. Compare the total of the first imported order with Teachable before you
rely on revenue.

Later changes are not read by themselves: import again to bring them in, or [receive events](#events). The
import shows how many records it skipped and why the last one was.

## Marketing consent

Teachable's API tells no marketing consent. Sphericon imports everyone, so you can use them in segments, and
sends marketing email only to people whose consent is recorded.

## Events

1. In Sphericon, open the connection. Under **Direct callbacks**, choose the pencil beside **Receiving
   address**. Enter a **Webhook token** of your own, at least 16 letters, digits, hyphens and underscores, and
   save.
2. Copy the **Receiving address** and add `?token=` and your token to its end, or `&token=` if the address
   already has a question mark. Keep the whole address secret: the token in it is what proves that an event
   comes from your school.
3. In the school's admin, open **Settings → Webhooks**, choose
   [**Add Webhook**](https://docs.teachable.com/docs/add-and-manage-webhooks) and paste the address.
4. Choose **Custom** and select **New enrollment**, **Enrollment completed**, **New transaction** and
   **Transaction refunded**.

| Event              | When                               |
| ------------------ | ---------------------------------- |
| `Course Enrolled`  | A person is enrolled in a course   |
| `Course Completed` | A person completes a course        |
| `Order Completed`  | A transaction is paid              |
| `Order Refunded`   | Money of a transaction is returned |

Course events carry `courseId` and `courseName`. An order has the price with tax as its total and the course as
its line.

An event is about the user's email address. If no Contact has it, the event creates one, without marketing
consent.

**Teachable turns a webhook off after failed deliveries.** To turn it on again, edit it under **Settings →
Webhooks** and choose **Re-enable**.

## Limits

- A second partial refund of the same transaction is not added, and a chargeback is not recorded as a refund.
- Unenrollments, canceled subscriptions, abandoned checkouts, lecture progress and email leads are not reported.
