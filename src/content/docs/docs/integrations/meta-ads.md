---
title: "Meta Ads"
---

Keep a custom audience of Meta in step with a Segment in Sphericon, and use it on Facebook and Instagram: to show
ads to these people, or to keep ads away from them.

To receive the leads of Meta lead forms, connect [Meta Lead Ads](/docs/integrations/meta-lead-ads) instead. The two are separate connections.

## Before you start

You need:

- an ad account that belongs to your business portfolio, and the right to manage that portfolio;
- a Meta app of your own. Meta does not have to review it, since it works only on your ad account;
- a ground for passing these people on to Meta for advertising. It is a separate purpose from sending them email,
  and Sphericon asks you to state that you have it.

### Create the access token

1. In the [Meta app dashboard](https://developers.facebook.com/apps), create a Business app in the business portfolio
   that owns the ad account. Leave **Require app secret** off in its advanced settings.
2. In Meta Business Settings, open **Users → System users** and add an admin system user. Assign it the ad
   account with **full control**, and the app.
3. Generate a token of that user for the app, with the permission `ads_management`. Choose a token that never
   expires, and copy it.

### Accept the terms

A person of your business has to accept Meta's Custom Audience terms once; the system user cannot. Open
`https://business.facebook.com/ads/manage/customaudiences/tos/?act=` followed by the digits of your ad account ID,
without `act_`.

## Connect

1. In Sphericon, open **Settings → Integrations → Add integration** and choose **Meta Ads**, then **Add connection**.
2. Enter the ad account ID, with or without `act_`, and the access token.

If Sphericon says that something has to be done at Meta first, check that the terms are accepted and that the ad
account is active.

## Turn on an Ad audience

An owner or an admin of the Workspace can do this.

1. Open the Segment and its **Ads** tab, and choose **Turn on ad audience**.
2. Choose the connection.
3. Confirm that these people may be passed on to Meta Ads for advertising, and turn it on.

The audience appears in Meta's list of audiences under the name of your Segment with a few characters added. Meta sees that
name, so do not put anything about people's health or money in it: Meta flags such audiences.

## Who is in it

The people of the Segment who have an email address or a phone number, except:

- those who unsubscribed from everything, or whose email address or phone number is suppressed;
- those in the Control group.

Only hashes (SHA-256) of the email addresses and the phone numbers are sent. Meta gets no names, no events and no
other data.

## How it stays up to date

Sphericon sends the whole list again once a day, and it replaces the one before. A person who unsubscribed or left
the Segment is out of the next list, within 24 hours. The processing by Meta comes on top and can take another day.

If you edit the Segment's conditions, the Ad audience keeps the version you turned on. To move it to the new one,
choose **Take version** on the **Ads** tab and confirm again.

Meta shows ads only to an audience of some size, and does not say which. The **Ads** tab tells you when the audience
is too small. When nobody is left in the Segment, Sphericon deletes the audience, and makes a new one once there are
people again. Ads that used the deleted one stop, and you have to choose the new one in them. A Segment of more than
1,000,000 people is not sent.

The **Ads** tab says so when a list could not be sent. People who left are then still in the audience at Meta.

## Turn it off

**Turn off** deletes the audience at Meta too. Ads that use it stop, so take it out of them first. Meta keeps an
audience that a look-alike audience was built from: delete that one, and Sphericon tries again.

If you choose **Leave list at platform** instead, people who unsubscribe later stay in it until you delete it there.

## End the access

After you delete the connection in Sphericon, remove the system user's access to the ad account in Meta Business
Settings, or revoke its token there.
