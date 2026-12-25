---
title: "SendGrid"
---

Send email through Twilio SendGrid over SMTP and receive delivery and complaint reports. You need a SendGrid account with an authenticated sending domain or a verified sender.

## Create an API key

In SendGrid, open **Settings → API Keys** and create a key with the **Mail Send** permission. Copy it at once: SendGrid shows it only once. It is the SMTP password; the username is the same for every account, so Sphericon does not ask for it.

## Turn off SendGrid's tracking

Sphericon tracks opens, clicks and unsubscribes itself. Under **Settings → Tracking**, disable **Open Tracking**, **Click Tracking** and **Subscription Tracking**. Otherwise SendGrid rewrites links and adds to your mail.

## Connect

In **Settings → Sending providers**, choose **Add provider** and then **SendGrid**. Enter the account's access, choose
**Next**, enter the first sender and choose **Connect**. If SendGrid is already marked **Connected**, its card
opens its page: choose **Add account** there.

| Field      | What to enter                                                                                   |
| ---------- | ----------------------------------------------------------------------------------------------- |
| Region     | Under **Advanced settings**. **Global**, or **EU** if your SendGrid subuser sends with EU data residency. |
| Account ID | The Account ID under **Settings → Account Details**. It tells this account apart from others.   |
| SMTP port  | Under **Advanced settings**. `587`; if your network blocks it, use `2525` or `465`.             |
| API key    | The key you created.                                                                            |

The sender is a **From address** that SendGrid allows you to send from, with an optional **From name**. Send a test email to an inbox you control with **Send a test email** on the account's page.

## Connect delivery reports

1. In Sphericon, open your account. In your sender's **Delivery notifications** section, copy the **Hook URL**: the app shows it only until you save.
2. In SendGrid, open **Settings → Mail Settings**, and under **Webhook Settings** choose **Event Webhooks → Create new webhook**. Use the hook URL as the **Post URL**.
3. Select **Delivered**, **Deferred**, **Dropped**, **Bounced** and **Spam Reports**.
4. Under **Security features**, turn on **Enable Signed Event Webhook** and save. Open the webhook again and copy the verification key.
5. In Sphericon, choose the pencil beside **Inbound adapter**, pick `sendgrid`, enter the key as **Verification key** and **Save**.
6. Send a test email and check for a delivery report.

## If something fails

- **Authentication fails (535).** Check that the key has the **Mail Send** permission and that **Region** matches the account.
- **SendGrid shows a delivery and Sphericon does not.** Check that the webhook is enabled and signed, and that the verification key is the one of this webhook.
