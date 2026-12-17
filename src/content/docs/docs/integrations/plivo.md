---
title: "Plivo"
---

In **Settings → Connections**, open **Browse catalog** and choose **Connect** on the Plivo card. Enter the Auth ID and Auth Token from your Plivo account. Select the Connection when creating an SMS sender and enter a number or sender ID authorized for your destination.

## Check delivery

Send a test SMS to a number you control. Sphericon supplies the callback URL with the [Plivo send request](https://docs.plivo.com/docs/messaging/api/message/send-a-message). Compare the message status in Plivo with the delivery report in Sphericon.

If reports are missing, check that Plivo can reach the callback URL and that your proxy forwards the Plivo signature and nonce headers. Sphericon uses the account’s Auth Token to verify delivery callbacks. Update the Connection when you rotate the token.
