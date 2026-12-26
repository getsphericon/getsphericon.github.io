---
title: "SMS.ru"
---

Send SMS and receive delivery reports through your SMS.ru account.

## Before you start

1. Sign in to [SMS.ru](https://sms.ru) and copy the **api_id** shown on the main page of your account.
2. Under **Senders**, request a sender name of up to 11 characters. Wait until the operators of your recipients
   approve it: each approves it separately.

## Connect

In **Settings → Sending providers**, choose **Add provider** and then **SMS.ru**. Enter the account's access,
choose **Next**, enter the first sender and choose **Connect**. If SMS.ru is already marked **Connected**, its
card opens its page: choose **Add account** there.

| Field       | What to enter                          |
| ----------- | -------------------------------------- |
| API ID      | The `api_id` of the account            |
| Sender name | A sender name approved in the account  |

## Receive delivery reports

1. Copy the **Hook URL** of the sender.
2. In SMS.ru, open **API Callback** and add that address.

SMS.ru sends the reports of the whole account to every address on that list.

## Opt-outs

SMS.ru passes on no replies, so a person cannot opt out by answering **STOP** to a message. Give them another
way to unsubscribe.

A number that SMS.ru itself blocked after a spam complaint is recorded as opted out. One in the stop list
of your account is refused, but not recorded as opted out.

## If something fails

- **A number is refused.** The sender name may not be approved by that number's operator yet, or the number is in
  a stop list.
- **Messages go out but no reports arrive.** Check that the Hook URL is on the API Callback list.
