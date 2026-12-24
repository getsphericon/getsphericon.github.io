---
title: "Postmark"
---

Send email through Postmark over SMTP and receive delivery and complaint reports. You need a Postmark server and a verified sender or domain.

## Choose a message stream

Postmark separates mail into message streams. Use a **broadcast** stream for newsletters and campaigns, and a **transactional** stream for receipts, password resets and other mail a person triggers. To send both from Sphericon, add an account and a sender for each.

## Create an SMTP token

1. In Postmark, open your server and then the message stream.
2. Open the stream's **Settings** and check that SMTP is enabled.
3. Generate an SMTP token. Copy the **Access Key** and the **Secret Key**. Postmark cannot show a lost Secret Key again, so generate a new token if you lose it.

The token belongs to this stream. A Server API token also works as both the username and the password, but mail sent with it goes to the default transactional stream. See [sending email with SMTP](https://postmarkapp.com/developer/user-guide/send-email-with-smtp) in Postmark's guide.

## Connect

In **Settings → Sending providers**, choose **Add provider** and then **Postmark**. Enter the account's access, choose
**Next**, enter the first sender and choose **Connect**. If Postmark is already marked **Connected**, its card
opens its page: choose **Add account** there.

| Field     | What to enter                                                                                                   |
| --------- | --------------------------------------------------------------------------------------------------------------- |
| Message type | The type of the stream you send through: **Broadcast** or **Transactional**. Sphericon picks the SMTP server from it. |
| SMTP port | Under **Advanced settings**. `587`; if your network blocks it, use `2525`. Postmark does not support port `465`. |
| Username  | The Access Key of the SMTP token.                                                                               |
| Password  | The Secret Key of the same token.                                                                               |

The sender is a **From address** that Postmark has verified, with an optional **From name**. Once the sending domain is verified, send a test email to an inbox you control with **Send a test email** on the account's page.

## Connect delivery reports

1. In Sphericon, open **Settings → Sending providers → Postmark** and your account. In your sender's **Delivery notifications** section, copy the **Hook URL**: the app shows it only until you save.
2. Make up a user name and a long random password for the webhook. These are new values, not your Postmark sign-in or the SMTP token.
3. Choose the pencil beside **Inbound adapter**, pick `postmark`, enter them as **Webhook username** and **Webhook password** and **Save**.
4. In Postmark, open the same message stream and add a webhook. Use the hook URL and enter the same user name and password for HTTP Basic authentication.
5. In Postmark, enable **Delivery**, **Bounce** and **Spam complaint**. Send a test email and check for a delivery report in Sphericon.

## If something fails

- **The connection times out or TLS fails.** Check that the port is `587` or `2525`.
- **SMTP authentication fails.** Check that SMTP is enabled for the stream and that both keys come from the same token.
- **Postmark reports an authentication failure on the webhook.** Check the webhook credentials. Changing the SMTP password will not change how Sphericon authenticates incoming reports.
