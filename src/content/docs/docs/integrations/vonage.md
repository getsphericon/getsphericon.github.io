---
title: "Vonage"
---

Send SMS through the Vonage Messages API. You need a Vonage account and a number or sender ID allowed in the countries you send to.

## Find the credentials

Open [API settings](https://dashboard.nexmo.com/settings) in the Vonage dashboard. It shows the **API key** and the **API secret** of the account. The **Signature secret** is a different value on the same page, under **Signed webhooks**. Vonage describes the page in [API settings](https://developer.vonage.com/en/dashboard/control/api-settings).

## Connect

In **Settings → Sending providers**, choose **Add provider** and then **Vonage**. Enter the account's access, choose
**Next**, enter the first sender and choose **Connect**. If Vonage is already marked **Connected**, its card
opens its page: choose **Add account** there. **Account name**, under **Advanced settings**, tells this account apart from your others.

| Field            | What to enter                                                                               |
| ---------------- | ------------------------------------------------------------------------------------------- |
| API key          | The short key from API settings.                                                            |
| API secret       | The secret of the same key.                                                                 |
| Signature secret | Under **Advanced settings**. Needed for delivery reports. Copy it from **Signed webhooks**. It is not the API secret. |

Add each further sender to the same account with **Add sender** on its page, so that they share the credentials. In **Sender**, enter one of these:

- a phone number in international format, such as `+12025550123`;
- a name of up to 11 letters, digits and spaces, such as `Example`. Some countries do not allow names or require registering them, and people cannot reply to one.

A successful balance lookup confirms access to the account but cannot tell you whether a particular sender can reach a destination. Send a test SMS to a number you control.

## Delivery reports

Enable [signed webhooks in Vonage](https://developer.vonage.com/en/getting-started/concepts/webhooks) and enter the signature secret in the account's access, when you add it or later with **Replace credentials**. Sphericon supplies the callback URL with each send.

## If something fails

- **Access is refused.** Check that the key and the secret belong to the same account.
- **Accepted messages never show a delivery result.** Check that the public URL is reachable and the proxy forwards the Authorization header and original request body. Use the signature secret for the same API key.

The adapter handles delivered, rejected and undeliverable SMS reports. It does not process incoming replies.
