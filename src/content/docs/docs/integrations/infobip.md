---
title: "Infobip"
---

Send SMS through your Infobip account and receive delivery reports and replies. You need a sender that Infobip allows for your destination.

## Find the credentials

Sign in to the Infobip web interface. The **Base URL** of your account is on the home page and on the **API keys** page, such as `example.api.infobip.com`. Create an API key with the scope `sms:message:send`. To see the account balance in Sphericon, also give it `account-management:manage`, which grants much more than reading the balance.

## Connect

In **Settings → Sending providers**, choose **Add provider** and then **Infobip**. Enter the account's access, choose
**Next**, enter the first sender and choose **Connect**. If Infobip is already marked **Connected**, its card
opens its page: choose **Add account** there.

| Field              | What to enter                                                      |
| ------------------ | ------------------------------------------------------------------ |
| Base URL           | The host alone, in lower case, without `https://`.                 |
| API key            | The key you created.                                               |
| Webhook secret key | Under **Advanced settings**. The secret key of the HMAC authentication settings, described below. Needed for delivery reports and replies. |

In **Sender**, enter a phone number in international format, a short code, or a name of up to 11 letters and digits.

## Sign the callbacks

Infobip signs nothing until you set it up, and Sphericon rejects an unsigned callback.

1. Open **Developer Tools → Subscriptions Management → Authentication settings** and create **HMAC** settings with a secret key of your own and the algorithm `HMAC_SHA_256`. Keep the signature header `X-Hub-Signature`.
2. On the **Notification profiles** tab, create a profile with those authentication settings. Its webhook URL is
   the **Hook URL** shown on the sender's page in Sphericon, where the page says **Callbacks not configured**.
3. Enter the same secret key in Sphericon, when you add the account or later with **Replace credentials**.

## Receive replies

Create a subscription for the SMS channel with the **Inbound message** event and that notification profile, and keep the default format. Add a resource filter with the sender's number to the subscription. In the inbound configuration of your number, choose **Apply subscription**. A name cannot receive replies.

Replies and delivery reports can use the same URL and arrive mixed in one request. Sphericon reads both.

## Check delivery

Send a test SMS to a number you control. If reports are missing or rejected, check that the profile's URL is exactly the callback URL, that its secret matches and that your proxy forwards the `X-Hub-Signature` header.
