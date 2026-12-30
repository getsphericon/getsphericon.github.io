---
title: "Mailjet"
---

Send email through Mailjet over SMTP and receive delivery and complaint reports. You need a Mailjet account with a verified sending domain or address.

## Find the SMTP credentials

1. In Mailjet, open **Account settings → SMTP and SEND API settings**.
2. Copy the **API Key** and the **Secret Key**: they are [the login and the password for SMTP](https://dev.mailjet.com/docs/smtp-relay/smtp-overview). Mailjet shows the Secret Key only once, when it is created.

Domains and addresses are verified for each API key, so verify yours for the key you use here.

## Turn off Mailjet's tracking

In Mailjet, open **Account → Account settings → Account tracking settings** and disable **Track openers** and **Track clicks**. Sphericon tracks opens and clicks itself, and Mailjet would rewrite the mail. The change can take 10 minutes.

## Connect

In **Settings → Sending providers**, choose **Add provider** and then **Mailjet**. Enter the account's access, choose
**Next**, enter the first sender and choose **Connect**. If Mailjet is already marked **Connected**, its card
opens its page: choose **Add account** there.

| Field      | What to enter                                                                                               |
| ---------- | ----------------------------------------------------------------------------------------------------------- |
| SMTP port  | Under **Advanced settings**. `587`; if your network blocks it, use `2525`, or `465` for TLS from the start. |
| API key    | The API Key.                                                                                                |
| Secret key | The Secret Key that belongs to it.                                                                          |

The sender is a **From address** that Mailjet has verified, with an optional **From name**. Send a test email to an inbox you control with **Send a test email** on the account's page.

## Connect delivery reports

1. In Sphericon, open your account. In your sender's **Delivery notifications** section, copy the **Hook URL**: the app shows it only until you save.
2. Make up a user name and a long random password for the webhook. Use only letters and digits, since both go into a URL. These are new values, not your Mailjet keys.
3. Choose the pencil beside **Inbound adapter**, pick `mailjet`, enter them as **Webhook username** and **Webhook password** and **Save**.
4. Write the same two values into the hook URL: `https://username:password@…`. This is [how Mailjet sends them](https://dev.mailjet.com/docs/email-api/webhooks/webhooks-overview).
5. In Mailjet, open **Account settings** and, under **REST API**, choose **Event notifications (webhooks)**. Enter this URL for the **Sent**, **Bounce**, **Blocked** and **Spam** events. Turn on [**Group events**](https://dev.mailjet.com/docs/email-api/webhooks/event-types) to receive them in batches.
6. Send a test email and check for a delivery report.

Mailjet does not report that a message is delayed.

## If something fails

- **Authentication fails (535).** Check that the API Key and the Secret Key belong together. If you lost the Secret Key, reset it in Mailjet.
- **Mailjet refuses the sender.** Check that the From address or its domain is verified for this API key.
- **Mailjet shows a delivery and Sphericon does not.** Check the user name and password in the webhook's URL.
