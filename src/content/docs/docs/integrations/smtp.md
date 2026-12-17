---
title: "SMTP"
---

Use SMTP to send email through a relay. If you also need delivery, bounce and complaint reports, choose [Mailgun](/docs/integrations/mailgun) or [Postmark](/docs/integrations/postmark) for the corresponding relay. Plain SMTP provides no feedback about what happens after the relay accepts a message.

## Configure the relay

1. In **Settings → Connections**, open **Browse catalog** and choose **Connect** on the SMTP card.
2. Name the Connection and enter the relay host, port and SMTP credentials. Port 465 starts with TLS. On other ports a public relay must offer STARTTLS.
3. Choose **Configure** to open email settings and select the Connection for your sender. Use a From address the relay allows and send a test email to an inbox you control.

If the connection fails, check the host and port together. If the relay accepts the email but it does not arrive, check the relay’s delivery log for the recipient.
