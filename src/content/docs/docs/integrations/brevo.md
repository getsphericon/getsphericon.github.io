---
title: "Brevo"
---

Send email through Brevo over SMTP and receive delivery and complaint reports. You need a Brevo account with an authenticated sending domain or a verified sender.

## Create an SMTP key

1. In Brevo, open **SMTP & API** and then the **SMTP** tab.
2. Copy the **Login**, which often ends in `@smtp-brevo.com`. It is not a From address.
3. Generate an SMTP key. An API key does not work in its place.

If your account blocks unknown IP addresses for SMTP keys, authorize the address Sphericon sends from.

## Brevo's tracking

Brevo tracks opens and clicks of SMTP mail by default: it rewrites links and adds a tracking pixel, beside the tracking Sphericon does. Ask Brevo support to turn it off for transactional email.

## Connect

In **Settings → Sending providers**, choose **Add provider** and then **Brevo**. Enter the account's access, choose
**Next**, enter the first sender and choose **Connect**. If Brevo is already marked **Connected**, its card
opens its page: choose **Add account** there.

| Field      | What to enter                                                                     |
| ---------- | --------------------------------------------------------------------------------- |
| SMTP port  | Under **Advanced settings**. `587`; if your network blocks it, use `2525` or `465`. |
| SMTP login | The **Login** from the SMTP page.                                                 |
| SMTP key   | The key you generated.                                                            |

The sender is a **From address** that Brevo allows you to send from, with an optional **From name**. Send a test email to an inbox you control with **Send a test email** on the account's page.

## Connect delivery reports

1. In Sphericon, open your account. In your sender's **Delivery notifications** section, copy the **Hook URL**: the app shows it only until you save.
2. Make up a user name and a long random password for the webhook. Use only letters and digits, since step 4 may put both into a URL. These are new values.
3. Choose the pencil beside **Inbound adapter**, pick `brevo`, enter them as **Webhook username** and **Webhook password** and **Save**.
4. In Brevo, open **Integrations → Webhooks** and add an outbound webhook for the hook URL. Choose basic authentication and enter the same user name and password. If your console does not offer it, write them into the URL instead: `https://username:password@…`.
5. Select the transactional email events **Delivered**, **Soft bounce**, **Hard bounce**, **Invalid email**, **Deferred**, **Blocked**, **Error** and **Spam**, and **Complaint** if it is listed apart.
6. Send a test email and check for a delivery report.

## If something fails

- **Authentication fails (535).** Check the SMTP login and that the password is an SMTP key.
- **Brevo refuses the connection (525).** Authorize the sending IP address in Brevo.
- **Brevo shows a delivery and Sphericon does not.** Check the webhook's user name and password.
