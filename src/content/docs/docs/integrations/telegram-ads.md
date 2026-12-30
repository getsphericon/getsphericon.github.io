---
title: "Telegram Ads"
---

Keep an audience of Telegram Ads in step with a Segment in Sphericon, to show ads in Telegram to these people or to
keep ads away from them.

To send messages through a bot, connect [Telegram](/docs/integrations/telegram) instead. The two are separate connections.

## Before you start

You need:

- a Telegram Ads account with audiences enabled. Telegram does not enable them for every account; Sphericon tells you
  when you connect;
- people with a phone number. **Telegram takes phone numbers only**, so people without one are left out;
- a ground for passing these people on to Telegram for advertising. It is a separate purpose from sending them email,
  and Sphericon asks you to state that you have it.

## Connect

1. Sign in to Telegram Ads as the owner of the advertiser account, open
   [ads.telegram.org/account/api](https://ads.telegram.org/account/api) and copy the access token.
2. In Sphericon, open **Settings → Integrations → Add integration** and choose **Telegram Ads**, then **Add connection**.
3. Paste the token.

If Sphericon says that something has to be done at the platform first, audiences are not enabled for your account. Ask
Telegram about it.

## Turn on an Ad audience

An owner or an admin of the Workspace can do this.

1. Open the Segment and its **Ads** tab, and choose **Turn on ad audience**.
2. Choose the connection.
3. Confirm that these people may be passed on to Telegram Ads for advertising, and turn it on.

The audience appears in Telegram Ads under the name of your Segment with a few characters added. Telegram takes short
names only, so a long one is cut there. Choose the audience when you create an ad, to include these people or to exclude
them.

## Who is in it

The people of the Segment who have a phone number, except:

- those who unsubscribed from everything, or whose email address or phone number is suppressed;
- those in the Control group.

Only hashes (SHA-256) of the phone numbers are sent. Telegram gets no names, no email addresses, no events and no other
data. The number of people Sphericon shows can be larger than the audience at Telegram, since not every number has a
Telegram account.

## How it stays up to date

Sphericon sends the whole list again once a day, and it replaces the one before. A person who unsubscribed or left the
Segment is out of the next list, within 24 hours.

While a list is sent, the audience holds only a part of it. If you use the audience to keep ads away from people, some
of them may see an ad in that time. If the sending breaks off, Sphericon tries again in an hour, and the **Ads** tab
says that a list could not be sent.

If you edit the Segment's conditions, the Ad audience keeps the version you turned on. To move it to the new one,
choose **Take version** on the **Ads** tab and confirm again.

When nobody with a phone number is left in the Segment, the audience is emptied and stays, so your ads keep it. A Segment
of more than 1,000,000 people is not sent.

## Turn it off

**Turn off** deletes the audience at Telegram too. Telegram keeps an audience that ads use: Sphericon then empties it,
says so, and tries again each day. Delete those ads, or make them without the audience.

If you choose **Leave list at platform** instead, people who unsubscribe later stay in it until you delete it there.

## End the access

After you delete the connection in Sphericon, replace the token at
[ads.telegram.org/account/api](https://ads.telegram.org/account/api), so that the old one stops working.
