---
title: "Campaign report"
---

The report of campaigns puts what each campaign cost beside the new contacts and orders it brought. Find it under
**Analytics → Campaigns**. It needs two things: [links tagged with UTM parameters](/docs/guide/contact-sources#tag-your-ad-links)
and [ad spend](/docs/guide/ad-spend).

## Columns

| Column                  | What it holds                                                                   |
| ----------------------- | ------------------------------------------------------------------------------- |
| **Campaign**            | The campaign's name, with its ID below; the ID alone when no name is known      |
| **Spend**               | The ad spend of the period, in each currency; **Unknown** when there is none, which is not zero |
| **Impressions**, **Clicks** | As your ad spend rows give them; `-` when none does                         |
| **New contacts**        | Contacts whose [first source](/docs/guide/contact-sources) names the campaign and came in the period |
| **New buyers**          | People who placed their first order ever in the period                          |
| **Cost of a new buyer** | Spend ÷ new buyers                                                              |
| **Orders**              | Orders placed in the period                                                     |
| **Revenue**             | What those orders come to, after their refunds and cancellations to date        |
| **Return on ad spend**  | Revenue ÷ spend, shown as `3×`                                                  |

Both formulas need all of the campaign's known spend to be in the reporting currency, and are `-` otherwise or when
spend is unknown. **Cost of a new buyer** is also `-` with no new buyer. **Return on ad spend** is also `-` when spend
is zero; it is `0×` when money was spent and no revenue came. A
[shared name](#one-name-on-several-campaigns) can make both unknown.

A cancelled order still counts in **Orders** and **New buyers**, with no revenue.

The totals above the table cover all campaigns and the rows without one, on every page, and count each order once.

## Which campaign an order belongs to

An order belongs to the **last source before it**, direct visits aside, within the **ad window**: 30 days unless
you set another, from 1 to 90. Owners and admins change it under **Settings → General**, in **Ad window (days)**.
The report is worked out as you read it, so a change applies to past orders too.

A new contact counts for the campaign of its **first** source, whatever the ad window.

For example, Ann clicks your Google ad on March 1, comes back on March 10 by typing your address, and places her
first order, for $120, on March 12. The ad's campaign gets one new buyer, one order and $120. Had she come on March
10 from a search or an untagged link in your newsletter instead, the order would be under **Visits without a
campaign**.

With $400 spent, 8 new buyers and $1,200 of revenue from 10 orders, a campaign's cost of a new buyer is $50 and its
return is 3×.

## How visits are matched with spend

- A visit or a lead with a `utm_id` (or the lead's campaign ID) belongs to the spend with that campaign ID.
- Without one, a `utm_campaign` that is a campaign ID of your spend matches that ID. Otherwise it matches by the
  **exact name**, so `spring_sale` is not `Spring sale`.
- A `utm_id` that no spend has matches no other campaign ID. It can join only spend that has the same name and no ID.
  Otherwise the campaign has its own row, with unknown spend.

Names are compared with all your spend, not only that of the period.

### One name on several campaigns

When several campaigns have a name, a visit that gives the name without `utm_id` matches none of them. What came by
it has a row of its own under that name, and each of these rows says that the name is shared. Once that row has an
order, the cost of a new buyer and the return are unknown for all of them. Add `utm_id` to your links. A name that
a new campaign reuses becomes shared in reports of the past too.

## Rows that are no campaign

- **Visits without a campaign**: new contacts and orders whose source names no campaign, such as an organic search.
- **Orders without a source**: there was no visit or lead within the ad window before the order, or only direct
  visits.

A campaign marked **No visits** has spend, but no visit or lead of the period names it. Check that its links carry
UTM parameters, and that `utm_id` or `utm_campaign` matches the campaign ID or name in your spend.
[Tagged visits](/docs/guide/contact-sources#check-that-tagged-visits-arrive) shows which paid visits arrive without a
`utm_id`. A campaign with an order from a visit before the period is not marked.

## Reading the figures

- **Currencies are not converted.** Spend is shown in each currency. An order in a currency other than the reporting
  currency is in no figure, and the page says how many there are.
- **Spend from several origins adds up.** The page warns when two origins hold spend of a campaign for the same
  days, and the row names them. See [Spend from several places](/docs/guide/ad-spend#spend-from-several-places).
- **Days.** Spend is by the days of the ad account's time zone, orders by those of the workspace.
- **Refunds** lower the revenue of the day of their order, unlike in the revenue report, where a refund counts on
  its own day.
- **This is not the revenue credited to your messages.** That follows
  [another rule](/docs/guide/tracking#orders-and-revenue), so an order may be in both. Do not add the two up.
- **A recent campaign looks worse than it is** until its people buy.
- **Up to 10,000 campaigns** are read from visits, and as many from leads, the most frequent first. Past that the page
  says so, a campaign that only visits name may be missing, and none is marked **No visits**.

## API and MCP

`GET /analytics/campaigns` (MCP: `analytics_campaigns_list`) returns the same report. The token needs both
`analytics:read` and `ad_spend:read`.

```sh
curl "https://sphericon.example.com/api/analytics/campaigns?from=2026-03-01&to=2026-03-31" \
  -H "Authorization: Bearer $SPHERICON_TOKEN"
```

`from` and `to` are dates in the workspace's time zone, at most 366 days; without them you get the last 30 days.
Rows come [by page](/docs/guide/api#pagination), and `total` covers all of them.
