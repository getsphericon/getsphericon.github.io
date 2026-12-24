---
title: "Twilio"
---

Send SMS and receive replies through your Twilio account. You need an SMS-capable phone number or a Messaging Service.

## Find the credentials

Open the [Twilio Console](https://console.twilio.com/). The home page shows the **Account SID** and the **Auth Token**.

You can also use an API key, so that you can revoke API access without replacing the Auth Token. Open **Settings → Account settings → API keys & auth tokens**, choose **Create API key** and select the **Standard** type. Copy the secret before you close the page. See [API keys in the Console](https://www.twilio.com/docs/iam/api-keys/keys-in-console).

## Connect

In **Settings → Sending providers**, choose **Add provider** and then **Twilio**. Enter the account's access, choose
**Next**, enter the first sender and choose **Connect**. If Twilio is already marked **Connected**, its card
opens its page: choose **Add account** there.

| Field          | What to enter                                                                                                                                 |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Account SID    | The value from the Console that starts with `AC`.                                                                                             |
| Auth Token     | The Auth Token of the same account. It is required even with an API key, because Twilio signs its callbacks with it.                          |
| API Key SID    | Optional, under **Advanced settings**. The value that starts with `SK`. Fill in the secret too.                                               |
| API key secret | Optional, under **Advanced settings**. The secret shown when you created the key.                                                             |

For the sender, choose the **Sender type** and then the **Sender**:

- **Phone number**: one phone number of the account.
- **Messaging Service**: it picks a number from its sender pool.

Sphericon loads the available senders from Twilio. If a sender is missing, check the selected account and its permissions to list those resources. A sender already claimed by another sender of the workspace cannot be reused.

## Receive replies

Sphericon sets the webhook in Twilio itself when it can, and the account's page then says **Delivery callbacks registered with Twilio**. If it says **Callbacks not configured** instead, set it by hand:

1. Copy the **Hook URL** shown there.
2. For a number, open it in the Twilio Console and edit its messaging configuration. Set **A message comes in** to a webhook with that URL and HTTP POST. See [configuring a phone number](https://help.twilio.com/articles/223136047-Configuring-Phone-Numbers-to-Receive-and-Respond-to-SMS-and-MMS-Messages).
3. For a Messaging Service, open **Messaging → Services**, select the service and then **Integration**. Choose **Send a webhook** and enter the URL.

Changing an existing webhook can interrupt another application.

## If something fails

- **Reports arrive but replies do not.** Sphericon supplies the delivery status URL when sending. Check the incoming webhook independently.
- **Callbacks are refused.** Check that the Auth Token is current. Preserve the public URL and the Twilio signature header through any proxy.

Verify opt-out handling with a test recipient before starting a campaign.
