---
title: "Mailgun"
---

Choose Mailgun in the Connections catalog to send email over SMTP and receive delivery and complaint reports. Enter the SMTP host, port, username and password for the sending domain. Choose this Connection when setting up the email sender.

## Connect delivery reports

1. Enter the Mailgun webhook signing key in Sphericon. The SMTP password is only for sending.
2. Copy the callback URL from Sphericon. In Mailgun, add it to the sending domain’s delivered, failed and complained webhooks.
3. Send a test email and compare the delivery event in Mailgun with the report in Sphericon.

If Mailgun shows a delivery and Sphericon does not, check that the webhook belongs to the same domain and that the signing key matches the account.
