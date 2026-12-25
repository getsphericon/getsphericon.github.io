---
title: "Resend"
---

Send email through Resend over SMTP and receive delivery and complaint reports. You need a Resend account with a verified sending domain.

## Create an API key

In Resend, open **API Keys** and create a key that may send. Copy it at once. It is the SMTP password; the username is the same for every account, so Sphericon does not ask for it.

## Keep Resend's tracking off

Sphericon tracks opens and clicks itself. Resend leaves open and click tracking disabled for a domain by default; keep it so.

## Connect

In **Settings → Sending providers**, choose **Add provider** and then **Resend**. Enter the account's access, choose
**Next**, enter the first sender and choose **Connect**. If Resend is already marked **Connected**, its card
opens its page: choose **Add account** there.

| Field          | What to enter                                                                              |
| -------------- | ------------------------------------------------------------------------------------------ |
| Sending domain | A domain verified in this Resend account. It tells this account apart from others.         |
| SMTP port      | Under **Advanced settings**. `587`; if your network blocks it, use `465`.                  |
| API key        | The key you created.                                                                       |

The sender is a **From address** on a verified domain, with an optional **From name**. Send a test email to an inbox you control with **Send a test email** on the account's page.

## Connect delivery reports

1. In Sphericon, open your account. In your sender's **Delivery notifications** section, copy the **Hook URL**: the app shows it only until you save.
2. In Resend, open **Webhooks** and add a webhook with that URL.
3. Select `email.delivered`, `email.bounced`, `email.delivery_delayed`, `email.complained`, `email.suppressed` and `email.failed`.
4. Copy the webhook's signing secret, which starts with `whsec_`.
5. In Sphericon, choose the pencil beside **Inbound adapter**, pick `resend`, enter the **Webhook signing secret** and **Save**.
6. Send a test email and check for a delivery report.

## If something fails

- **Authentication fails (535).** Create a new API key and replace the credentials.
- **Resend shows a delivery and Sphericon does not.** Check the signing secret of this webhook. The API key does not work in its place.
