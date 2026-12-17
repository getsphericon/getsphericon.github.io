---
title: "Vonage"
---

Use the Vonage Messages API to send SMS. In a Workspace with the provider catalog, create a Vonage Connection using the API key and API secret from the dashboard. Give the Connection a name that distinguishes this account from other accounts.

Create one Sending integration for each number or alphanumeric sender ID. Select the same Connection to share credentials. Check access before sending. A successful balance lookup confirms access to the account but cannot tell you whether a particular sender can reach a destination.

## Delivery reports

Enable [signed webhooks in Vonage](https://developer.vonage.com/en/getting-started/concepts/webhooks) and add the signature secret to the Connection. Sphericon supplies the callback URL with each send.

If accepted messages never show a delivery result, check that the public URL is reachable and the proxy forwards the Authorization header and original request body. Use the signature secret for the same API key. The adapter handles delivered, rejected and undeliverable SMS reports. It does not process incoming replies.
