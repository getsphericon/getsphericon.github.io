---
title: "Twilio"
---

In a Workspace with the provider catalog, create a Twilio Connection with the Account SID and Auth Token. You can also supply an API Key SID and its secret for API calls. Keep the Auth Token configured so Sphericon can verify Twilio signatures.

Choose a phone number or Messaging Service when you create a Sending integration. The choices depend on the sender type. If a sender is missing, check the selected account and its permissions to list those resources. A sender already claimed by another integration cannot be reused.

## Receive replies

Copy the Sending integration’s callback URL. Configure the number’s [incoming message webhook](https://www.twilio.com/docs/messaging/guides/webhook-request) to use HTTP POST at that URL. For a Messaging Service, choose **Send a webhook**. Changing an existing webhook can interrupt another application.

Sphericon supplies the delivery status URL when sending. If reports arrive but replies do not, check the incoming webhook independently. Preserve the public URL and the Twilio signature header through any proxy. Verify opt-out handling with a test recipient before starting a campaign.
