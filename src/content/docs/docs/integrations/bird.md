---
title: "Bird"
---

Send SMS through your Bird workspace and receive delivery reports, replies and opt-outs.

## Prepare the workspace

1. In the Bird dashboard, open **SMS → Senders** and [add a sender](https://bird.com/docs/guides/sms/senders): a phone number, a short code or an alphanumeric sender ID.
2. Open **SMS → Destinations** and enable the countries you send to. [A new workspace has only its own country](https://bird.com/docs/get-started/send-your-first-sms), and Bird refuses messages to the others.
3. Open **Platform tools → Developer tools → API keys** and [create a key](https://bird.com/docs/guides/authentication) with the scopes `sms:write` and `workspace:read`. Bird shows it once. It starts with `bk_` and the workspace's region. An access key of the older MessageBird API does not work here.

## Connect

In **Settings → Sending providers**, choose **Add provider** and then **Bird**. Enter the account's access, choose
**Next**, enter the first sender and choose **Connect**. If Bird is already marked **Connected**, its card
opens its page: choose **Add account** there.

| Field                  | What to enter                                                                                                              |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Region                 | The region the API key names: `us1` or `eu1`.                                                                              |
| API key                | The key you created.                                                                                                       |
| Webhook signing secret | Under **Advanced settings**. Leave it empty for now: you get it in [the next step](#receive-reports-replies-and-opt-outs). |

The sender has these fields:

| Field            | What to enter                                                                                                                                                                                    |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Sender type      | **Phone number or short code**, **Alphanumeric sender ID** or **Messaging profile**.                                                                                                             |
| Sender           | The number such as `+12025550123`, the name of 3 to 11 characters, or the profile's ID, which starts with `mpr_`.                                                                                |
| Message category | Why you send these messages: **Marketing**, **Transactional**, **One-time passcodes** or **Customer service**. Carriers see it, and the registration of a sender covers certain categories only. |

Send a test SMS to a number you control.

## Receive reports, replies and opt-outs

The sender's page says **Callbacks not configured**, because Sphericon does not change your Bird workspace.

1. Copy the **Hook URL** shown there.
2. In Bird, open **Platform tools → Webhooks** and [create an endpoint](https://bird.com/docs/guides/webhooks) with this URL. Subscribe it to `sms.delivered`, `sms.undelivered`, `sms.failed`, `sms.rejected`, `sms.expired`, `sms.received` and `sms_suppression.created`.
3. Copy the endpoint's signing secret, which starts with `whsec_`. Bird shows it once.
4. In Sphericon, open the account, choose **Replace credentials** and enter it as **Webhook signing secret**, under **Advanced settings**.
5. Leave the callback URLs of your messaging profiles in Bird empty. If a profile has one, its events go there and not to this endpoint.

The endpoint receives the events of the whole workspace, so one is enough for all your senders.

When a person replies with an opt-out keyword or a carrier blocks the number, Bird stops messages to it and Sphericon records the opt-out. **Bird recognizes opt-out keywords only in some countries.** A number you suppress in Bird by hand is not recorded until a message to it is refused.

## If something fails

- **The key is refused.** Check that the region matches the one in the key.
- **Messages to one country are refused.** Enable the country under **SMS → Destinations**.
- **Reports, replies and opt-outs do not arrive.** Check the signing secret and that your server's clock is right: Sphericon refuses an event signed more than five minutes ago.
