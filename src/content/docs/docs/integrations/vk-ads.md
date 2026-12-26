---
title: "VK Ads"
---

Connect a VK Ads account to receive the leads of its lead forms, and to keep an audience there in step with a
Segment: to show ads to these people, or to keep ads away from them. One connection serves both.

## Before you start

You need API access of your own. In [VK Ads](https://ads.vk.ru), open **Settings → API access** and send a
request. VK reviews it. Once access is given, copy the **client ID** and the **client secret** from the
same page. The secret is shown for a short time only, so save it at once.

A lead form asks for a name and a phone number by default. Add the email question to reach people by email
too.

## Receive leads

1. In Sphericon, open **Settings → Data sources → Add source → VK Ads** and add a connection. Give it a
   name, and enter the client ID and the client secret.
2. Open the connection. Under **Data sync**, open **Leads**, choose **Save import settings**, then **Start
   import**.

VK Ads has no webhook for leads, so Sphericon reads the new ones every five minutes.

### What a lead becomes

A lead left after you started the import creates a Contact, or finds the one with the same email address or
phone, and starts Automations. If the email address and the phone belong to two Contacts, the lead goes to
the one with the email address, and the two are not merged.

A lead from before that is recorded as history of a Contact you already have. It creates no Contact and
starts nothing.

The Contact gets the event `Lead Form Submitted`:

| Property                            | What it holds                                        |
| ----------------------------------- | ---------------------------------------------------- |
| `leadId`                            | The lead's ID in VK Ads                              |
| `formId`, `formName`                | The form                                             |
| `campaignId`, `adGroupId`, `adId`   | The campaign, the ad group and the ad                |
| `vkConversionId`                    | VK's ID of the conversion                            |
| `birthDate`, `city`, `socialProfile` | What the form asked for besides the contact details |
| `answers`                           | The other answers, by the text of the question       |

A lead with neither a valid email address nor a phone number that can be read is skipped. The import counts it as
skipped, together with the earlier leads of people you do not have.

VK Ads does not mark a test lead, so one may be recorded like any other.

### Marketing consent

A lead form holds an agreement to process personal data, not one to receive marketing. People from leads
arrive without marketing consent, and receive marketing email only once it is recorded.

## Keep an audience in step with a Segment

You need:

- a Segment of at least 100 people with an email address or a phone number. VK takes no shorter list, and may
  need more of them before it shows ads;
- a ground for passing these people on to VK for advertising. It is a separate purpose from sending them email,
  and Sphericon asks you to state that you have it.

An owner or an admin of the Workspace can turn it on:

1. If the account is not connected yet, open **Settings → Ad platforms → Add ad platform → VK Ads**, and enter the
   client ID and the client secret.
2. Open the Segment and its **Ads** tab, and choose **Turn on ad audience**.
3. Choose the connection, confirm that these people may be passed on to VK Ads for advertising, and turn it on.

The audience appears in VK Ads under the name of your Segment with a few characters added. Choose it there in your
ad groups.

### Who is in it

The people of the Segment who have an email address or a phone number, except:

- those who unsubscribed from everything, or whose email address or phone number is suppressed;
- those in the Control group.

Only hashes (MD5, the kind VK takes) of the email addresses and the phone numbers are sent. VK gets no names, no
events and no other data. By VK's own word it recognizes fewer people by hashes than by plain addresses.

### How it stays up to date

Sphericon sends the whole list again once a day. VK cannot replace a list, so the new one is added to the audience
beside the one before, and the old one is deleted once VK has processed the new one. Your ads run on meanwhile. A
person who unsubscribed or left the Segment is out of the next list, within 24 hours, and out of the audience once
VK has processed it.

Leave the lists whose names have `#sync-` in them to Sphericon. You may add other sources to the audience: Sphericon
does not touch them.

If you edit the Segment's conditions, the audience keeps the version you turned on. To move it to the new one,
choose **Take version** on the **Ads** tab and confirm again.

If the Segment shrinks below 100 people, Sphericon deletes the audience, so that nobody who left stays in it, and
makes a new one when the Segment has grown. Choose the new one in your ads again. VK deletes no audience that a campaign uses: the
**Ads** tab then says that something has to be done at VK first.

### Turn it off

**Turn off** deletes the audience and its lists at VK too. Take the audience out of your campaigns first. VK keeps a
list that a look-alike audience was built from: delete that one, and Sphericon tries again.

If you choose **Leave list at platform** instead, people who unsubscribe later stay in it until you delete it there.

## The limit of access tokens

VK Ads gives an account at most five access tokens at a time, for all the programs that use the same keys.
Sphericon keeps one and renews it. Each failed attempt to connect can use another.

If Sphericon says that the provider issues no more access tokens, wait until an unused one expires, which
takes a month. VK can also delete all tokens at once through
[its API](https://ads.vk.ru/en/doc/api/info/Authorization), which stops every program that uses the keys
until it gets a new one.
