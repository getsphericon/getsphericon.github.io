---
title: "Postmark"
---

Send email through Postmark over SMTP and receive delivery and complaint reports. You need a Postmark server and a verified sender or domain.

## Choose a message stream

Postmark separates mail into message streams. Use a **broadcast** stream for newsletters and campaigns, and a **transactional** stream for receipts, password resets and other mail a person triggers. To send both from Sphericon, create a Connection and a sender for each.

## Create an SMTP token

1. In Postmark, open your server and then the message stream.
2. Open the stream's **Settings** and check that SMTP is enabled.
3. Generate an SMTP token. Copy the **Access Key** and the **Secret Key**. Postmark cannot show a lost Secret Key again, so generate a new token if you lose it.

The token belongs to this stream. A Server API token also works as both the username and the password, but mail sent with it goes to the default transactional stream. See [sending email with SMTP](https://postmarkapp.com/developer/user-guide/send-email-with-smtp) in Postmark's guide.

## Connect

In **Settings → Connections**, open **Browse catalog** and choose **Connect** on the Postmark card.

| Field     | What to enter                                                                                                   |
| --------- | --------------------------------------------------------------------------------------------------------------- |
| Message type | The type of the stream you send through: **Broadcast** or **Transactional**. Sphericon picks the SMTP server from it. |
| SMTP port | `587`. If your network blocks it, use `2525`. Postmark does not support port `465`.                             |
| Username  | The Access Key of the SMTP token.                                                                               |
| Password  | The Secret Key of the same token.                                                                               |

Select this Connection when setting up the email sender. Use a From address that Postmark has verified and send a test email to an inbox you control.

## Connect delivery reports

1. In Sphericon, open the sender's inbound settings. Make up a user name and a long random password for the webhook, and copy the callback URL. These are new values, not your Postmark sign-in or the SMTP token.
2. In Postmark, open the same message stream and add a webhook. Use the callback URL and enter the matching username and password for HTTP Basic authentication.
3. Enable **Delivery**, **Bounce** and **Spam complaint**. Send a test email and check for a delivery report in Sphericon.

## If something fails

- **The connection times out or TLS fails.** Check that the port is `587` or `2525`.
- **SMTP authentication fails.** Check that SMTP is enabled for the stream and that both keys come from the same token.
- **Postmark reports an authentication failure on the webhook.** Check the webhook credentials. Changing the SMTP password will not change how Sphericon authenticates incoming reports.
