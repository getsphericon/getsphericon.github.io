---
title: "Sinch"
---

Send SMS through the Sinch Conversation API and receive delivery reports, replies and opt-outs.

## Prepare the app

1. In the Sinch dashboard, open **Conversation API → Apps** and [create an app](https://developers.sinch.com/docs/conversation/getting-started), or open one you have. Note its region and its ID. The region cannot be changed later.
2. [Set up its SMS channel](https://developers.sinch.com/docs/conversation/channel-support/sms/set-up) with your number or sender ID, in the same region.
3. Open **Settings → Access keys**, copy the project ID and [create an access key](https://developers.sinch.com/docs/identity-access-management/access/access-keys). Sinch shows its secret once.

## Connect

In **Settings → Sending providers**, choose **Add provider** and then **Sinch**. Enter the account's access, choose
**Next**, enter the first sender and choose **Connect**. If Sinch is already marked **Connected**, its card
opens its page: choose **Add account** there.

| Field             | What to enter                                                                       |
| ----------------- | ----------------------------------------------------------------------------------- |
| Region            | The app's region: **US**, **Europe** or **Brazil**.                                 |
| Project ID        | The ID shown under **Settings → Access keys**.                                      |
| App ID            | The ID of the app.                                                                  |
| Access key ID     | The ID of the access key.                                                           |
| Access key secret | Its secret.                                                                         |
| Webhook secret    | A long random value of your own. You enter the same one in the app's webhook below. |

In **Sender**, enter a number or a short code of your account, or an alphanumeric sender ID of up to 11 characters. Send a test SMS to a number you control.

## Receive reports, replies and opt-outs

The sender's page says **Callbacks not configured**, because Sphericon does not change your Sinch app.

1. Copy the **Hook URL** shown there.
2. In Sinch, open the app and [add a webhook](https://support.sinch.com/hc/en-us/articles/53565846743059-How-to-add-a-webhook-to-a-Conversation-API-app) with the Hook URL as its target URL, the **Webhook secret** you chose as its secret token, and exactly these triggers: `MESSAGE_DELIVERY`, `MESSAGE_INBOUND` and `OPT_OUT`.
3. To have Sinch report opt-outs by keyword, turn on [consent management](https://developers.sinch.com/docs/conversation/consent-management) for the app.

Without the webhook no delivery report, reply or opt-out arrives. One webhook serves every sender of the app.

## If something fails

- **Setup is required.** The app has no SMS channel yet.
- **Access is refused.** Check that the access key belongs to the project, and that the region is the app's.
- **Messages are accepted, but nothing comes back.** Check that the webhook has the three triggers and the same secret, and that your server's clock is right.
