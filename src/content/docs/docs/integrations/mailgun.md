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

In **Settings → Sending providers**, choose **Add provider** and then **Mailgun**. Enter the account's access, choose
**Next**, enter the first sender and choose **Connect**. If Mailgun is already marked **Connected**, its card
opens its page: choose **Add account** there.

| Field     | What to enter                                                                                              |
| --------- | ---------------------------------------------------------------------------------------------------------- |
| Region | The region your sending domain belongs to, **US** or **EU**. Sphericon picks the SMTP server from it. |
| SMTP port | Under **Advanced settings**. `587`; if your network blocks it, use `2525`, or `465` for TLS from the start.  |
| Username  | The full SMTP login, including the part after `@`.                                                         |
| Password  | The SMTP password of that login.                                                                           |

The sender is a **From address** on the same Mailgun domain, with an optional **From name**. Once the sending domain is verified, send a test email to an inbox you control with **Send a test email** on the account's page.

## Connect delivery reports

1. In Mailgun, open **Settings → API Security** and copy the **HTTP webhook signing key**. One key covers every domain of the account.
2. In Sphericon, open **Settings → Sending providers → Mailgun** and your account. In your sender's **Delivery notifications** section, copy the **Hook URL**: the app shows it only until you save.
3. Choose the pencil beside **Inbound adapter**, pick `mailgun`, enter the **Webhook signing key** and **Save**.
4. In Mailgun, add the URL to the sending domain’s delivered, failed and complained webhooks.
5. Send a test email and compare the delivery event in Mailgun with the report in Sphericon.

## If something fails

- **Authentication fails (535).** Check that **Region** matches the domain's region, and that the username and password belong to that domain.
- **Mailgun shows a delivery and Sphericon does not.** Check that the webhook belongs to the same domain and that the signing key matches the account. The SMTP password and an API key do not work in its place.
