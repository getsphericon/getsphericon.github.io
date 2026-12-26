---
title: "SMSC"
---

Send SMS and receive delivery reports and replies through your SMSC (smsc.ru) account.

## Before you start

1. Sign in to [SMSC](https://smsc.ru) and create an **API key** on the
   [API page](https://smsc.ru/api/http/send/sms/), beside the `apikey` parameter. If the account limits the IP
   addresses that may call it, allow the address of your Sphericon server.
2. Register a sender name and wait until the operators of your recipients accept it.
3. In the API settings, leave the **test mode** (virtual sending) off. In that mode nothing is sent, while SMSC
   accepts every message.

## Connect

In **Settings → Sending providers**, choose **Add provider** and then **SMSC**. Enter the account's access,
choose **Next**, enter the first sender and choose **Connect**. If SMSC is already marked **Connected**, its card
opens its page: choose **Add account** there.

| Field           | What to enter                                                                                      |
| --------------- | -------------------------------------------------------------------------------------------------- |
| API key         | The key you created                                                                                |
| Callback secret | Your own random string of 16 to 128 Latin letters, digits, `_` or `-`. Needed for reports and replies |
| Sender name     | The registered name, up to 11 characters, or a number of up to 15 digits                           |

A message holds at most 1000 characters.

## Receive delivery reports and replies

1. Copy the **Hook URL** of the sender.
2. In the user settings of SMSC, set the handler address to that URL followed by
   `?charset=utf-8&sha1=SECRET`, where `SECRET` is your callback secret. Do not add `fmt`.

The account has one such address. If another system uses it, changing it stops the reports there. Replies also
need a number rented from SMSC.

## Opt-outs

SMSC has no opt-out of its own. Sphericon reads the replies: one that says only **STOP** or **СТОП** opts the
person out of SMS. This needs the rented number and the handler address above. Without them, give people another
way to unsubscribe.

Verify opt-out handling with a test recipient before starting a campaign.

## If something fails

- **Messages are accepted, but nobody receives them.** Check that the test mode is off.
- **Callbacks are refused.** Check that the secret in the handler address is the one saved in Sphericon.
- **A message is refused because of its text.** SMSC reads some texts as commands: a line of `~~~`, or a start
  such as `__CALL__` or `__MAIL__`. Remove it.
