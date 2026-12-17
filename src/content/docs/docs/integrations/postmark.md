---
title: "Postmark"
---

Choose Postmark in the Connections catalog and enter the SMTP host, port and credentials for the message stream you plan to use. Select this Connection when setting up the email sender.

## Connect delivery reports

1. Set a webhook username and password in Sphericon and copy the callback URL.
2. Add a webhook to the same message stream in Postmark. Use the callback URL and enter the matching username and password for HTTP Basic authentication.
3. Enable **Delivery**, **Bounce** and **Spam complaint**. Send a test email and check for a delivery report in Sphericon.

If Postmark reports an authentication failure, check the webhook credentials. Changing the SMTP password will not change how Sphericon authenticates incoming reports.
