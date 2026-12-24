---
title: "Plivo"
---

Send SMS through your Plivo account. You need a number, short code or sender ID that Plivo allows for your destination.

## Find the credentials

Sign in to the Plivo console. The **Auth ID** and the **Auth Token** are at the top of the **Overview** page. The Auth ID never changes. If you regenerate the Auth Token, choose **Replace credentials** on the account's page in Sphericon.

## Connect

In **Settings → Sending providers**, choose **Add provider** and then **Plivo**. Enter the account's access, choose
**Next**, enter the first sender and choose **Connect**. If Plivo is already marked **Connected**, its card
opens its page: choose **Add account** there. If there is no Plivo card, ask the Instance operator to make Plivo available.

| Field      | What to enter                                                              |
| ---------- | -------------------------------------------------------------------------- |
| Auth ID    | The 20-character value from the Overview page, in capitals and digits.     |
| Auth Token | The token beside it. Sphericon also uses it to verify delivery callbacks.  |

In **Sender**, enter one of these:

- a phone number in international format, such as `+12025550123`;
- a short code;
- a name of up to 11 letters and digits, without spaces. Messages to the US and Canada need a Plivo phone number instead.

## Check delivery

Send a test SMS to a number you control. Sphericon supplies the callback URL with the [Plivo send request](https://docs.plivo.com/docs/messaging/api/message/send-a-message). Compare the message status in Plivo with the delivery report in Sphericon.

If reports are missing, check that Plivo can reach the callback URL and that your proxy forwards the Plivo signature and nonce headers. Check that the account in Sphericon holds Plivo's current Auth Token.
