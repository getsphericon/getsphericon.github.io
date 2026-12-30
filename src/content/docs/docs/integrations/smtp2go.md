---
title: "SMTP2GO"
---

Send email through SMTP2GO over SMTP and receive delivery and complaint reports. You need an SMTP2GO account with a verified sender domain.

## Create an SMTP user

1. In SMTP2GO, open **Sending → SMTP Users** and choose **Add SMTP user**.
2. Copy its username and password. Your SMTP2GO login password or an API key does not work in their place.
3. Open the user's **Tracking & Status** tab and keep open tracking and click tracking off. Keep the unsubscribe footer off too. Sphericon tracks opens and clicks and adds the unsubscribe link itself, and SMTP2GO would rewrite the mail.

## Connect

In **Settings → Sending providers**, choose **Add provider** and then **SMTP2GO**. Enter the account's access, choose
**Next**, enter the first sender and choose **Connect**. If SMTP2GO is already marked **Connected**, its card
opens its page: choose **Add account** there.

| Field         | What to enter                                                                                               |
| ------------- | ----------------------------------------------------------------------------------------------------------- |
| SMTP port     | Under **Advanced settings**. `587`; if your network blocks it, use `2525`, or `465` for TLS from the start. |
| SMTP username | The username of the SMTP user.                                                                              |
| SMTP password | Its password.                                                                                               |

Sphericon connects to `mail.smtp2go.com`. The region-specific servers of SMTP2GO cannot be chosen here.

The sender is a **From address** on a domain SMTP2GO has verified, with an optional **From name**. Send a test email to an inbox you control with **Send a test email** on the account's page.

## Connect delivery reports

1. In Sphericon, open your account. In your sender's **Delivery notifications** section, copy the **Hook URL**: the app shows it only until you save.
2. Make up a user name and a long random password for the webhook. These are new values.
3. Choose the pencil beside **Inbound adapter**, pick `smtp2go`, enter them as **Webhook username** and **Webhook password** and **Save**.
4. In SMTP2GO, open **Settings → Webhooks** and [add a webhook](https://developers.smtp2go.com/docs/setup-a-webhook) with the hook URL for this SMTP user.
5. Fill in the rest of the webhook:
   - **Authorization header**: basic, with the same user name and password. You can write them into the URL instead, if they are only letters and digits: `https://username:password@…`.
   - **Output type**: **JSON**.
   - **Events**: **Delivered**, **Bounce**, **Spam** and **Reject**.
   - **Email headers**: `X-Sphericon-Origin`.
6. Send a test email and check for a delivery report.

SMTP2GO does not report that a message is delayed.

## If something fails

- **Authentication fails (535).** Check that you entered an SMTP user, not your SMTP2GO login.
- **SMTP2GO shows a delivery and Sphericon does not.** Check the webhook's user name and password, that its output is JSON, that `X-Sphericon-Origin` is among its email headers, and that it covers this SMTP user.
