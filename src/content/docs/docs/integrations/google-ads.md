---
title: "Google Ads"
---

Keep a Customer Match list of Google Ads in step with a Segment in Sphericon, to reach these people with ads or to
leave them out. The same connection can also [read what your campaigns spent](#read-what-campaigns-spent).

## Before you start

You need:

- an administrator of the Google Ads account, and a Google Cloud project of your own. Google does not have to
  approve anything;
- at least 100 people in the Segment. A shorter list is not sent;
- to accept Google's Customer Match terms: by connecting the account you state that you do;
- a ground for passing these people on to Google for advertising. It is a separate purpose from sending them email,
  and Sphericon asks you to state that you have it.

**What your account may do with a list is up to Google.** An account with less than 90 days of history or
USD 50,000 of lifetime spend can use a list only to observe and to exclude, not to target ads. See
[Google's Customer Match policy](https://support.google.com/adspolicy/answer/6299717).

### Make a service account

1. In [Google Cloud](https://console.cloud.google.com/), open your project and enable the **Data Manager API**.
2. Under **IAM & Admin → Service accounts**, create a service account and give it the role
   **Service Usage Consumer**.
3. Open it, and under **Keys** create a key of the type JSON. The file is downloaded once. If Google says that keys
   are not allowed, an administrator of your organization has to allow them first.

### Add it to Google Ads

1. In Google Ads, open **Admin → Access and security**.
2. Add the email address of the service account with **Standard** access. Another administrator may have to approve it.

## Connect

1. In Sphericon, open **Settings → Integrations → Add integration** and choose **Google Ads**, then **Add connection**.
2. Enter the customer ID, which Google Ads shows at the top as `123-456-7890`.
3. Fill in the manager account ID only if you added the service account to a manager account instead.
4. Paste the whole text of the key file.
5. Choose what you state about the consent of people in the European Economic Area.

### Consent in the European Economic Area

Google's consent policy covers people of the European Economic Area, the United Kingdom and Switzerland. Google does
not process those of the European Economic Area unless you state that they agreed to the use of their data for ads
and to personalized ads. Sphericon states nothing by default, and these people are then left out by
Google. The statement covers every list sent through this connection, so choose it only if every person in them gave
both consents.

## Read what campaigns spent

A connection can read each campaign's spend into [Ad spend](/docs/guide/ad-spend#read-spend-from-google-ads).
Beside the setup above, do this:

1. In the same Google Cloud project, enable the **Google Ads API**.
2. On the overview page of the Google Ads API, apply for **Explorer access**. A new project has Test access,
   which reads test accounts only.
3. Make sure the service account has at least **Read only** access in Google Ads. The **Standard** access that
   audiences need is enough.
4. Connect the customer ID of an account that runs ads. A manager account has no spend of its own, so connect
   each account under it.

Then open the connection and, under **Ad spend**, press **Turn on**. Removed and paused campaigns are read too,
since they spent money.

## Turn on an Ad audience

An owner or an admin of the Workspace can do this.

1. Open the Segment and its **Ads** tab, and choose **Turn on ad audience**.
2. Choose the connection.
3. Confirm that these people may be passed on to Google Ads for advertising, and turn it on.

The list appears in Google Ads under the name of your Segment with a few characters added.

## Who is in it

The people of the Segment who have an email address or a phone number, except:

- those who unsubscribed from everything, or whose email address or phone number is suppressed;
- those in the Control group.

Only hashes (SHA-256) of the email addresses and the phone numbers are sent. Google gets no names, no events and no
other data.

## How it stays up to date

Sphericon sends the whole list again about once a day. A person who unsubscribed or left the Segment is not in the
next list. Google first takes the new list in, which can take up to 24 hours, and only then are the people who are
not in it removed.

If you edit the Segment's conditions, the Ad audience keeps the version you turned on. To move it to the new one,
choose **Take version** on the **Ads** tab and confirm again.

When fewer than 100 people are left in the Segment, Sphericon deletes the list, and makes a new one once there are
enough again. A list that your campaigns use cannot be deleted: Sphericon takes the people out of it and tells you.
A Segment of more than 1,000,000 people is not sent.

The **Ads** tab says so when a list could not be sent. People who left are then still in the list at Google.

## Turn it off

**Turn off** deletes the list at Google too. Take it out of your campaigns first: Google may keep a list they use.

If you choose **Leave list at platform** instead, people who unsubscribe later stay in it until you delete it there.

## End the access

After you delete the connection in Sphericon, remove the service account under **Admin → Access and security** in
Google Ads, and delete its key in Google Cloud.
