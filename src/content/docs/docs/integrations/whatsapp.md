---
title: "WhatsApp"
---

Send approved WhatsApp marketing templates from your own business number, and receive replies, delivery reports and
opt-outs. Sphericon works with Meta's Cloud API directly. The integration is in beta.

## Before you start

You need:

- a Meta app of your own with WhatsApp added to it;
- a WhatsApp Business account with a phone number that is connected at Meta;
- at least one approved template of the **marketing** category. You write templates at Meta, and Sphericon sends no
  other category;
- the consent of the people you write to. An SMS consent does not cover WhatsApp.

Keep the contact book of your business portfolio on in Meta Business Suite. Without it, Meta's webhooks leave out the
numbers of people who have a username.

## Find the credentials

1. In [Meta Business Settings](https://business.facebook.com/settings), open **Users → System users**. Choose a system
   user that has access to the app and to the WhatsApp Business account, and generate a token for the app with the
   permissions `whatsapp_business_messaging` and `whatsapp_business_management`.
2. In the [Meta app dashboard](https://developers.facebook.com/apps), open **App settings → Basic** and copy the
   **App ID** and the **App secret**.
3. In the same dashboard, open **WhatsApp → API Setup** and copy the **Phone number ID** and the
   **WhatsApp Business account ID**. The phone number ID is not the phone number itself.

Anyone with the token can send from your numbers, so keep it private.

## Connect

In **Settings → Sending providers**, choose **Add provider** and then **WhatsApp (Meta Cloud API)**. Enter the
account's access, choose **Next**, enter the number and choose **Connect**. If the provider is already marked
**Connected**, its card opens its page: choose **Add account** there.

| Field                | What to enter                                                                                       |
| -------------------- | --------------------------------------------------------------------------------------------------- |
| Access token         | The token of the system user.                                                                       |
| App ID               | The ID of your Meta app.                                                                            |
| App secret           | The secret of the same app. Meta signs its webhooks with it, and Sphericon checks the signature.    |
| Webhook verify token | Any string you choose. Meta sends it back when it checks the callback address.                      |

For the number:

| Field                        | What to enter                                                  |
| ---------------------------- | -------------------------------------------------------------- |
| Phone number ID              | The ID of the sending number.                                  |
| WhatsApp Business account ID | The ID of the WhatsApp Business account that owns the number.  |

One account in Sphericon is one Meta app. To send from another number of the same app, open the account and choose
**Add sender**.

## Receive replies and delivery reports

Meta keeps two callback addresses: one of the number, for messages and delivery reports, and one of the app, for
changes of marketing preferences. Sphericon sets both itself when it can.

If the sender's page says **Callbacks not configured** or **App callback address not configured**, set the address by
hand:

1. Copy the address and the verify token shown there.
2. In the Meta app dashboard, open **WhatsApp → Configuration** and paste them as the callback URL and the verify
   token.
3. For the app's address, subscribe to the fields `messages` and `user_preferences`.

Changing an existing webhook can interrupt another application.

## Get consent

A WhatsApp message goes only to a number that has a WhatsApp confirmation. There are two ways to get one:

- **Record the consent you collected.** Send it through the [API](/docs/guide/api) or with a contact import, with where
  you collected it and the words the person agreed to.
- **Let the person write first.** On the contact's page, choose **Copy WhatsApp link** and give the link to that person.
  It opens WhatsApp with a message ready to send, and sending it confirms the number. The link works once and lapses in
  30 days.

## Write a message

In a broadcast or an automation step, pick an approved template and fill in its variables. The text is kept by Meta
and can change there. A template that needs a value Sphericon cannot send, such as a coupon code or a location, is not
offered.

Clicks are counted only on a button whose address is on your tracking domain.

Send a test message to your own number before you start a campaign.

## Opt-outs

A person stops all WhatsApp messages from you when they:

- send `STOP` or another stop word, such as `UNSUBSCRIBE`, as the whole message;
- tap the opt-out button of a template. Sphericon knows it by its label: **Stop promotions**, or the same in Spanish
  (**Detener promociones**) and Russian (**Остановить рекламу**);
- turn off marketing messages from your business in WhatsApp.

The editor marks the button it reads as an opt-out. If none is marked, a tap on a quick reply unsubscribes nobody.

A person who turns marketing messages back on in WhatsApp is no longer opted out, but gets marketing again only after
sending `START` or after you record a new consent.

## Limits

Meta limits a number in messages per second, and a business portfolio in people per 24 hours. Sphericon reads both
from Meta and keeps to them. Numbers of the same account in Sphericon share the lowest 24-hour limit among them, so
connect the numbers of different portfolios through separate Meta apps.

## If something fails

- **The credentials are refused.** Check that the token has both permissions and has not been revoked. A refused token
  stops every number of the app. Enter a new one with **Replace credentials**.
- **One number is held.** Meta refused that number, its WhatsApp Business account or its payment method. Fix it at
  Meta, then save the sender again.
- **A broadcast waits for its template.** Meta paused or disabled the template. The broadcast goes on once the template
  is approved again, or you can pick another one.
- **Messages go out but replies do not arrive.** Check both callback addresses on the sender's page, and that Meta can
  reach your public HTTPS address.
