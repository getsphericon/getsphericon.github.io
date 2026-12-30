---
title: "Yandex Audience"
---

Keep a segment of Yandex Audience in step with a Segment in Sphericon, and use it in Yandex Direct: to show ads
to these people, or to keep ads away from them.

## Before you start

- The Instance operator has to register an application at Yandex once. If you run Sphericon yourself, see
  [For the Instance operator](#for-the-instance-operator).
- A Segment needs at least 100 people with an email address or a phone number. Yandex takes no smaller list, and
  shows ads once it has recognized 100 of them.
- You need a ground for passing these people on to Yandex for advertising. It is a separate purpose from sending
  them email, and Sphericon asks you to state that you have it.

## Connect

1. Open **Settings → Integrations → Add integration** and choose **Yandex Audience**, then **Add connection**.
2. Enter your Yandex login and continue to Yandex.
3. Sign in as that login and allow access. If Yandex signs you in as someone else, Sphericon refuses the account.

## Turn on an Ad audience

An owner or an admin of the Workspace can do this.

1. Open the Segment and its **Ads** tab, and choose **Turn on ad audience**.
2. Choose the connection.
3. Confirm that these people may be passed on to Yandex Audience for advertising, and turn it on.

The segment appears in Yandex Audience under the name of your Segment with a few characters added. Yandex takes up
to 24 hours to process a list.

## Who is in it

The people of the Segment who have an email address or a phone number, except:

- those who unsubscribed from everything, or whose email address or phone number is suppressed;
- those in the Control group.

Only hashes (SHA-256) of the email addresses and the phone numbers are sent. Yandex gets no names, no events and
no other data.

## How it stays up to date

Sphericon sends the whole list again once a day, and it replaces the one before. A person who unsubscribed or left
the Segment is out of the next list, within 24 hours. The processing by Yandex comes on top, so allow two days in
all.

If you edit the Segment's conditions, the Ad audience keeps the version you turned on. To move it to
the new one, choose **Take version** on the **Ads** tab and confirm again.

If the Segment shrinks below 100 people, Yandex may refuse the shorter list. Sphericon then deletes the segment
there, so that nobody who left stays in it, and makes it again when the Segment has grown.

The **Ads** tab says so when a list could not be sent. People who left are then still in the segment at Yandex.

## Turn it off

**Turn off** deletes the segment at Yandex too. Take it out of your ads in Yandex Direct first. Yandex keeps a
segment that a look-alike segment was built from: delete that one, and Sphericon tries again.

If you choose **Leave list at platform** instead, people who unsubscribe later stay in it until you delete it there.

## End the access

Yandex lets no program give up its access. After you delete the connection in Sphericon, remove the application in
your [Yandex ID](https://id.yandex.ru/personal/data-access).

## For the Instance operator

1. Open <https://oauth.yandex.ru/client/new> and choose an application for the authorization of users.
2. Enter `<SPHERICON_APP_URL>/oauth/provider` as the redirect address.
3. Give it both rights of Yandex Audience: to read the parameters of segments, and to create and change them.
4. Add a `yandex-audience` entry to the JSON object in `SPHERICON_PROVIDER_OAUTH_APPS`, and keep any entries for
   other providers:

```json
{
  "yandex-audience": {
    "clientId": "<client ID>",
    "clientSecret": "<client secret>"
  }
}
```
