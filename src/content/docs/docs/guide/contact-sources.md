---
title: "Contact sources"
---

A contact's sources say what brought the person to your site: an ad, a search, a link in your message, another
site. Each contact has two:

- the **first source** is the earliest one seen, a direct visit included;
- the **last source** is the latest one that is not direct. It is direct only when there is no other.

So a person who clicks an ad and comes back a week later by typing your address keeps the ad as the last source.

Sources are read from the [visits](/docs/guide/tracking#visits) that the tracker or an
[event source](/docs/guide/tracking#event-sources-for-customer-data-platforms) records, and from the leads of ad
platforms' forms, such as [Meta Lead Ads](/docs/integrations/meta-lead-ads) and
[Google Ads lead forms](/docs/integrations/google-lead-forms). Nobody sets them by hand, and an import cannot.
They are not the contact's **Created via**, which says how the record came to exist.

## Where you see them

- **The contact's profile** shows **First source** and **Last source**: the kind, the time, and the campaign, UTM
  values and referrer when there are any. For your own message it links to the report of the broadcast or
  automation.
- **The CSV export** of contacts has **First source** and **Last source** columns to choose. Each adds a column per
  field, such as `firstSource.kind` and `lastSource.campaignName`.
- **Conditions** can test them. See [Find contacts by source](#find-contacts-by-source).
- **The API and MCP** return them on every contact, and the
  [data export of one contact](/docs/guide/gdpr#access-request-export-one-contact) includes them. See
  [In the API](#in-the-api).

## Kinds of source

| Kind               | API value        | How it is told                                                                                    |
| ------------------ | ---------------- | ------------------------------------------------------------------------------------------------- |
| **Your message**   | `message`        | The visit follows a click on a link in your broadcast or automation. See [below](#visits-from-your-messages). |
| **Paid search**    | `paid_search`    | A paid `utm_medium` (such as `cpc`, `ppc` or one starting with `paid`) that names search or comes with a search engine as `utm_source`, or a `gclid`, `gbraid`, `wbraid` or `msclkid` click ID |
| **Paid social**    | `paid_social`    | A paid `utm_medium` that names social or comes with a social network as `utm_source`, a `ttclid` click ID, or a lead from a social network's ad |
| **Other ads**      | `paid_other`     | A display or banner `utm_medium`, another paid one, or a lead from an ad whose placement the integration does not report, such as a Google Ads lead form |
| **Organic search** | `organic_search` | A search engine, by the referrer or the UTM values, with nothing that says it was paid            |
| **Organic social** | `organic_social` | A social network in the same way, an `fbclid` click ID alone, or a lead Meta reports as not from an ad |
| **AI assistant**   | `ai_assistant`   | The referrer or `utm_source` is an AI assistant                                                   |
| **Email**          | `email`          | An email `utm_medium` or `utm_source` (`email`, `newsletter`), or a referrer that is a webmail    |
| **Referral**       | `referral`       | Another site, or a `utm_source` or `utm_medium` that fits nothing above                                                |
| **Direct**         | `direct`         | A visit with no referrer, no `utm_source` or `utm_medium`, and no click ID                                           |

UTM values are read first, then a click ID, then the referrer. A `utm_source` with no `utm_medium` beside an ad's
click ID counts as that ad.

**Unknown is not direct.** A direct visit is one that was seen and had nothing to tell it by. A contact is
**Unknown** when no visit or lead gave a source: it was imported or added through the API, the person refused
[tracker consent](/docs/guide/tracker-consent#visits-and-consent), or every visit came from a
[page that is left out](#pages-that-are-never-a-source).

## Visits from your messages

A visit counts as your message's when the person clicked a link in a broadcast or an automation **at most five
minutes before** it, and:

- no other visit of the person came between the click and this one;
- the link leads to the same site, subdomains included;
- the link carries every UTM parameter and click ID that the visit has (`fbclid` aside);
- if the referrer is a search engine, a social network or an AI assistant, the visit also enters on the page the
  link leads to, or carries the link's own campaign. Webmail and web messengers you send to do not count as such a
  referrer.

You add nothing to your links for this. Some clicks cannot be matched:

- **Clicks made by software**, such as a mail scanner's, bring nobody.
- **Clicks through iCloud Private Relay** count as made by software. The visit is then **Email** if its UTM values
  or referrer say so, and **Direct** if they say nothing.
- **A person who refused engagement tracking** has no click recorded, so the visit is told by its address and
  referrer alone.

A transactional message is of no broadcast or automation, so its visits are told the same way.

## Pages that are never a source

A person who returns from a payment or sign-in page, or moves between your sites, keeps the source that brought
them. An entry from such a page changes nothing, even when its address has campaign parameters. Left out
automatically:

- common payment and sign-in pages, such as PayPal, Stripe Checkout and Google sign-in;
- the domain of the page the person enters, with its subdomains;
- the sites listed under [Your sites](/docs/guide/tracking#two-domains-of-one-company), with their subdomains.

List a site of yours on another domain under **Your sites** when it loads the tracker: the visitor then stays the same there
too, and with it the source. Add any other payment page or site, such as a checkout that does not load the tracker, under
**Excluded referrers**:

1. Open **Settings → Data sources → Website**.
2. Under **Excluded referrers**, choose **Edit excluded referrers** (owners and admins).
3. Add host names such as `pay.example.com`, up to 100, and save. Each stands for its subdomains too.

A change to this list or to **Your sites** recounts the sources of all your contacts, earlier visits
included.

## Find contacts by source

A condition can test the first or the last source. It works in four places: a
[segment](/docs/guide/segments), a rule, an automation's branch and its wait for event.

Choose the field by its position, such as **Last source: kind** or **First source: campaign name**:

- **kind**: **is** or **is not** one of [the kinds](#kinds-of-source), or **is known** or **is unknown**;
- **campaign ID**, **campaign name**, **UTM source**, **UTM medium**, **UTM term**, **UTM content** and
  **referring page**: **is**, **is not**, **contains**, **begins with**, **is set** or **is not set**.

**contains** ignores letter case. The other comparisons do not, so `Google` is not `google`. The referring page is
compared as the whole address without its query, such as `https://news.example.com/post`, so test for a site with
**contains** `news.example.com`.

**Unknown is not direct here either.** A contact whose source is unknown matches **is unknown**, but neither
**is Direct** nor **is not Direct**. The same holds for a detail the source does not have: it matches
**is not set**, and fails **is not**. To include these contacts, put the test in a group and choose
**Negate group**: the negation of **Last source: kind** is **Paid search** matches every other kind and unknown.

For example, to find contacts an ad brought who have not bought, require all of:

1. any of **Last source: kind** is **Paid search**, is **Paid social** or is **Other ads**;
2. **Number of Orders** at most 0.

A rule, a branch or a wait for event that runs on an ad platform's lead reads sources that already count that lead.
The same goes for a form: the condition sees the visits the form has just tied to the contact.

In the API, the tests are of the `kind` `source`, with a `position` (`first` or `last`) and a `test`, and
`sourceDetail`, which also names a `detail`: `campaignId`, `campaignName`, `utmSource`, `utmMedium`, `utmTerm`,
`utmContent` or `referrer`.

```json
{"kind":"source","position":"last","test":{"kind":"text","operator":"eq","value":"paid_search"}}
```

## Tag your ad links

Add UTM parameters to the address your ad links to, so that the source says which ad brought the person:

| Parameter      | What to put in it                              | Shown as        |
| -------------- | ---------------------------------------------- | --------------- |
| `utm_source`   | The platform, such as `google` or `facebook`   | **UTM source**  |
| `utm_medium`   | How you pay, such as `cpc` or `paid_social`    | **Medium**      |
| `utm_campaign` | The campaign's name                            | **Campaign**    |
| `utm_id`       | The campaign's ID on the ad platform           | **Campaign ID** |
| `utm_term`     | The keyword or audience                        | **Term**        |
| `utm_content`  | The ad or creative, to tell two of them apart  | **Content**     |

```
https://www.example.com/pricing?utm_source=facebook&utm_medium=paid_social&utm_campaign=spring_sale&utm_id=120200000000000000
```

Send `utm_id` as well as the name: a campaign can be renamed, and its ID stays. Set `utm_medium` on Meta links in
particular. Meta adds `fbclid` to unpaid links too, so without a paid medium an ad there counts as
**Organic social**.

### Copy a ready suffix

**Analytics → Ad links** has a suffix to copy for Google Ads, Meta Ads, Microsoft Advertising and TikTok Ads. Each
ad platform puts the campaign's ID and name into it when a person clicks:

| Platform              | Where to put it                                                                     |
| --------------------- | ----------------------------------------------------------------------------------- |
| Google Ads            | **Final URL suffix**, and a custom parameter on each campaign (see below)           |
| Meta Ads              | **URL parameters** of the ad                                                        |
| Microsoft Advertising | **Final URL suffix**                                                                |
| TikTok Ads            | The website address of each ad, before any `#`, with **Auto-attach** turned off     |

Google Ads has no placeholder for a campaign's name. On each campaign, add a custom parameter `campaignname` with the
campaign's name, without spaces or `&`. Without it the visits still carry the campaign's ID, and the name is empty.

Keep `&` and `#` out of campaign names on every platform, or a name may arrive cut short.

### Check that tagged visits arrive

**Tagged visits**, on the same page, covers the last 30 days. It shows when the last visit with a `utm_id` came, and
the paid visits that came without one, up to 20 groups by source, medium, campaign and click ID. Tag the ads those
visits came from.

If the platform does not fill a placeholder, such as `{campaignid}`, the value counts as missing: the visit is listed
as one without a `utm_id`, and no contact gets a campaign of that name.

`GET /analytics/ad-links` (MCP: `ad_links_get`) returns the suffixes and the same figures.

The [campaign report](/docs/guide/campaign-report) shows what the tagged campaigns cost and brought.

## Changes over time

- **Contacts from before the upgrade** have no sources at first. A contact gets them, from its earlier visits and
  leads too, with its next visit or lead, when an identify brings it earlier visits, when it is merged, or when
  the [list of pages left out](#pages-that-are-never-a-source) changes. A `page.view` gives no source.
- **Merging two contacts** keeps the earliest first source and the latest last source of both, whichever contact
  you keep.
- **Refusing engagement tracking** deletes the recorded clicks, and the sources are counted again without them.
- **[Erasing a contact](/docs/guide/gdpr#erasure-request-erase-one-contact)** deletes its sources with its visits.

## In the API

A contact from `GET /contacts`, `GET /contacts/{id}` and `POST /contacts/lookups` (MCP: `contacts_list`,
`contacts_get`, `contact_lookups_create`) has `firstSource` and `lastSource`. Each is `null` when unknown, or:

| Field                        | What it holds                                                    |
| ---------------------------- | ---------------------------------------------------------------- |
| `kind`                       | An API value from [the table](#kinds-of-source)                  |
| `occurredAt`                 | When the visit started or the lead was left                      |
| `campaignId`, `campaignName` | `utm_id` and `utm_campaign`, or the lead's campaign              |
| `utmSource`, `utmMedium`     | `utm_source` and `utm_medium`                                    |
| `utmTerm`, `utmContent`      | `utm_term` and `utm_content`                                     |
| `referrer`                   | The page before the visit, without its query                     |
| `broadcastId`, `automationId` | Whose message it was, for `message`                             |

A value that was not given is `null`. In the CSV export an unknown source has `unknown` in its `kind` column and
the other columns are empty.

A change of sources alone does not move the contact's `updatedAt` or `revision`, so a sync by `updatedAfter` does
not pick it up.
