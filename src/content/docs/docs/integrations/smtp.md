---
title: "SMTP"
---

Use SMTP to send email through a relay: your hosting provider's, your company's mail server or an email service without its own card in the catalog. If you also need delivery, bounce and complaint reports, choose [Mailgun](/docs/integrations/mailgun) or [Postmark](/docs/integrations/postmark) for the corresponding relay. SMTP itself provides no feedback about what happens after the relay accepts a message. [SendGrid](/docs/integrations/sendgrid), [Resend](/docs/integrations/resend) and [Brevo](/docs/integrations/brevo) have their own guides too. If your relay reports in the form of Amazon SES, Postmark, Mailgun, SendGrid, Resend or Brevo, set up the matching adapter under the sender's **Delivery notifications**.

## Find the settings

Look for a page named “SMTP settings”, “SMTP relay” or “Outgoing mail” in your provider's dashboard or help. You need the host, the port, the username and the password. Many providers issue a separate SMTP password or an app password, and refuse the one you sign in with.

## Configure the relay

1. In **Settings → Sending providers**, choose **Add provider** and then **SMTP**. If SMTP is already marked **Connected**, its card opens its page: choose **Add account** there.
2. Fill in the fields below and choose **Next**. All but **SMTP host** are under **Advanced settings**, as is **Account name**, which tells your accounts apart.
3. Enter the sender, a **From address** the relay allows and an optional **From name**, and choose **Connect**.
4. Once the sending domain is verified, send a test email to an inbox you control with **Send a test email** on the account's page.

| Field     | What to enter                                                                                       |
| --------- | --------------------------------------------------------------------------------------------------- |
| SMTP host | The server name only, such as `smtp.example.com`, without `https://` or a port.                     |
| SMTP port | The port your provider names, usually `587`. See the list below.                                    |
| Username  | The SMTP login. It is often a full email address. Leave blank if the relay needs no authentication. |
| Password  | The SMTP or app password for that login.                                                            |

- `587` starts with STARTTLS. Try it first.
- `465` uses TLS from the start.
- `2525` works like 587. Some services offer it for networks that block the usual ports.
- `25` is for mail between servers. Many hosting providers block it.

On every port except 465 a public relay must offer STARTTLS.

## If something fails

- **The connection times out.** Your hosting provider may block the port. Try another one that the relay supports.
- **TLS fails.** Check the host and port together.
- **Authentication fails.** Check whether the provider requires an SMTP or app password.
- **The relay refuses the sender.** Use a From address on a domain the relay has verified.
- **The relay accepts the email but it does not arrive.** Check the relay’s delivery log for the recipient.
