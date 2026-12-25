---
title: "Telnyx"
---

Send SMS through your Telnyx account and receive delivery reports and replies. You need a sender that Telnyx allows for your destination.

## Prepare the sender

In the Telnyx portal, create a messaging profile under **Messaging** and assign your phone number or short code to it. To send from a name, add an alphanumeric sender ID to the profile. A name cannot receive replies, and the US and Canada do not take one. US numbers need 10DLC registration or toll-free verification.

## Find the credentials

Under **Keys & Credentials**, create an API key. It starts with `KEY`. On the **Public Key** page, copy the public key: Sphericon uses it to check that callbacks come from Telnyx.

## Connect

In **Settings → Sending providers**, choose **Add provider** and then **Telnyx**. Enter the account's access, choose
**Next**, enter the first sender and choose **Connect**. If Telnyx is already marked **Connected**, its card
opens its page: choose **Add account** there.

| Field                | What to enter                                                                  |
| -------------------- | ------------------------------------------------------------------------------ |
| API key              | The key you created.                                                           |
| Public key           | The public key of the account.                                                 |
| Sender type          | **Phone number or short code**, **Alphanumeric sender ID** or **Messaging profile (number pool)**. |
| Sender               | The number such as `+12025550123`, the name, or the messaging profile ID.      |
| Messaging profile ID | Only for a name: the profile that holds it.                                    |

## Receive replies

The sender's page says **Callbacks not configured**, because Sphericon does not change your messaging profile.
Copy the **Hook URL** shown there and set it as the inbound webhook URL of the messaging profile in Telnyx.
That one webhook receives the replies to every number of the profile.

Telnyx answers opt-out keywords such as `STOP` itself and blocks further messages to that person for the whole
messaging profile. Sphericon recognizes that opt-out in the reply and records it. See
[opt-in and opt-out management](https://developers.telnyx.com/docs/messaging/messages/advanced-opt-in-out) in
Telnyx's documentation.

## Check delivery

Send a test SMS to a number you control. Each message carries its own callback URL, so delivery reports need no setting. If reports are missing, check that Telnyx can reach the URL, that your proxy forwards the `telnyx-signature-ed25519` and `telnyx-timestamp` headers, and that your server's clock is right.
