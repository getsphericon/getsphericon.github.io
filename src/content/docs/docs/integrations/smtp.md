---
title: "SMTP"
---

Use SMTP to send email through a relay: your hosting provider's, your company's mail server or an email service without its own card in the catalog. If you also need delivery, bounce and complaint reports, choose [Mailgun](/docs/integrations/mailgun) or [Postmark](/docs/integrations/postmark) for the corresponding relay. Plain SMTP provides no feedback about what happens after the relay accepts a message.

## Find the settings

Look for a page named “SMTP settings”, “SMTP relay” or “Outgoing mail” in your provider's dashboard or help. You need the host, the port, the username and the password. Many providers issue a separate SMTP password or an app password, and refuse the one you sign in with.

## Configure the relay

1. In **Settings → Connections**, open **Browse catalog** and choose **Connect** on the SMTP card.
2. Name the Connection and fill in the fields below.
3. Choose **Configure** to open email settings and select the Connection for your sender. Use a From address the relay allows and send a test email to an inbox you control.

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
