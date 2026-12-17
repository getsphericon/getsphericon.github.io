---
title: "Mailgun"
---

Send email through Mailgun over SMTP and receive delivery and complaint reports. You need a Mailgun account with a verified sending domain.

## Find the SMTP credentials

Mailgun keeps separate SMTP credentials for every sending domain. They are not your Mailgun sign-in or an API key.

1. In Mailgun, open **Send → Sending → Domain settings** and select your domain.
2. Open the **SMTP credentials** tab. The login looks like an email address, for example `postmaster@mg.example.com`.
3. If you do not have the password, choose **Reset password**. Copy the new one at once, since Mailgun does not show it again. Resetting it stops any other application that uses the old password.

See [where to find SMTP credentials](https://help.mailgun.com/hc/en-us/articles/203380100-Where-can-I-find-my-API-keys-and-SMTP-credentials) in Mailgun's help.

## Connect

In **Settings → Connections**, open **Browse catalog** and choose **Connect** on the Mailgun card.

| Field     | What to enter                                                                                              |
| --------- | ---------------------------------------------------------------------------------------------------------- |
| SMTP host | `smtp.mailgun.org` for a domain in the US region, `smtp.eu.mailgun.org` for a domain in the EU region.     |
| SMTP port | `587`. If your network blocks it, use `2525`, or `465` for TLS from the start.                              |
| Username  | The full SMTP login, including the part after `@`.                                                         |
| Password  | The SMTP password of that login.                                                                           |

Choose this Connection when setting up the email sender. Use a From address on the same Mailgun domain and send a test email to an inbox you control.

## Connect delivery reports

1. In Mailgun, open **Settings → API Security** and copy the **HTTP webhook signing key**. One key covers every domain of the account.
2. In Sphericon, open the sender's inbound settings, enter the signing key and copy the callback URL.
3. In Mailgun, add the URL to the sending domain’s delivered, failed and complained webhooks.
4. Send a test email and compare the delivery event in Mailgun with the report in Sphericon.

## If something fails

- **Authentication fails (535).** Check that the host matches the domain's region, and that the username and password belong to that domain.
- **Mailgun shows a delivery and Sphericon does not.** Check that the webhook belongs to the same domain and that the signing key matches the account. The SMTP password and an API key do not work in its place.
