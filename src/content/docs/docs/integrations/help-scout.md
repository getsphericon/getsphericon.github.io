---
title: "Help Scout"
---

Connect a Help Scout account to import its customers and to start Automations when a customer's conversation is
opened or closed.

## Connect

Your Help Scout user needs access to the contacts and companies directory, and the right to manage apps to
receive conversation events. The app you create acts as you.

1. In Help Scout, open **Your Profile → My apps** and choose
   [**Create My App**](https://developer.helpscout.com/mailbox-api/overview/authentication/). The form asks for
   a redirection URL, which Sphericon does not use: enter any address of yours.
2. Copy the **App ID** and the **App Secret**.
3. In Sphericon, open **Settings → Data sources → Add source → Help Scout**. Choose **Add store connection**,
   give the account a name and enter both values.

## What is imported

| In Help Scout       | In Sphericon             |
| ------------------- | ------------------------ |
| Email               | The email of the Contact |
| Phone               | The phone                |
| First and last name | The same fields          |

Open the connection. Under **Data sync**, open **Customers**, choose the fields, then **Save import settings**
and **Start import**. Once it finishes, Sphericon reads the changed customers every hour. A customer with
neither an email address nor a phone number is skipped: the import shows how many records it skipped and why the
last one was.

## Marketing consent

Help Scout records no marketing consent. Sphericon imports everyone, so you can use them in segments, and sends
marketing email only to people whose consent is recorded.

## Events

Open the connection. Under **Subscriptions**, choose **Subscribe** for **Conversations**. Sphericon creates one
webhook in Help Scout, for all inboxes, and applies the subscription again every six hours, so a webhook removed
or turned off in Help Scout comes back. **Remove subscription** removes it.

| Event                 | When                                                                       |
| --------------------- | -------------------------------------------------------------------------- |
| `Conversation Opened` | A customer starts a conversation                                           |
| `Conversation Closed` | A conversation a customer started is closed; closing it again counts again |

Both carry `conversationId` and `channel`, such as `email`. The subject and the text of a conversation are never
kept.

An event is about the conversation's primary customer, by email address, or by phone number when there is none.
If no Contact has it, the event creates one, without marketing consent.

## Limits

- A conversation started by your team, a draft, a deleted one and spam are not reported.
- Merging conversations is not reported.
