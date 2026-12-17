---
title: "Plivo"
---

Send SMS through your Plivo account. You need a number, short code or sender ID that Plivo allows for your destination.

## Find the credentials

Sign in to the Plivo console. The **Auth ID** and the **Auth Token** are at the top of the **Overview** page. The Auth ID never changes. If you regenerate the Auth Token, update the Connection.

## Connect

In **Settings → Connections**, open **Browse catalog** and choose **Connect** on the Plivo card. If the card is missing, ask the Instance operator to make Plivo available.

| Field      | What to enter                                                              |
| ---------- | -------------------------------------------------------------------------- |
| Auth ID    | The 20-character value from the Overview page, in capitals and digits.     |
| Auth Token | The token beside it. Sphericon also uses it to verify delivery callbacks.  |

Select the Connection when creating an SMS sender. In **Sender**, enter one of these:

- a phone number in international format, such as `+12025550123`;
- a short code;
- a name of up to 11 letters and digits, without spaces. Messages to the US and Canada need a Plivo phone number instead.

## Check delivery

Send a test SMS to a number you control. Sphericon supplies the callback URL with the [Plivo send request](https://docs.plivo.com/docs/messaging/api/message/send-a-message). Compare the message status in Plivo with the delivery report in Sphericon.

If reports are missing, check that Plivo can reach the callback URL and that your proxy forwards the Plivo signature and nonce headers. Check that the Connection holds the account's current Auth Token.
