---
title: "Ad spend"
---

A workspace keeps what its ad campaigns spent beside its [orders](/docs/guide/tracking#orders-and-revenue),
a row for each campaign and day, so that the cost of your Google Ads or Meta Ads campaigns is in the same place
as what your shop sold. A [connection of Google Ads](#read-spend-from-google-ads) reads it for you, and for any
platform you add it by hand, from a CSV file or through the API. Find it under **Analytics → Ad spend**, where you
can search by campaign and filter by origin: **Entered by hand**, **File**, **API** or **Connection**.

The [campaign report](/docs/guide/campaign-report) shows it beside the orders each campaign brought.

Every member can read ad spend. Only owners and admins add, change and delete it.

Each row holds the day, the campaign's name, ID or both, the amount spent and its currency. An ad account,
impressions and clicks are optional. An empty number of impressions or clicks means unknown, not zero.
Currencies are not converted: each amount stays in the currency you gave.

## Read spend from Google Ads

A [connection of Google Ads](/docs/integrations/google-ads#read-what-campaigns-spent) can read what your campaigns
spent each day. It is off until you turn it on: open the connection and, under **Ad spend**, press **Turn on**.
It takes both the permission to manage integrations and the permission to change ad spend, which owners and
admins have. Every member can see where the reading stands.

The connected account needs at least the **Read only** right in Google Ads, and your Google Cloud project needs
[a setup of its own](/docs/integrations/google-ads#read-what-campaigns-spent). When the right is missing, a read
fails with **The connected account may not read reports** and names it. **Test connection** shows
**Permission to read ad spend** as unavailable; it shows the same while the Google Cloud project is not set up.
Ad audiences on the connection go on either way.

### What is read

- **The history comes first**: the last 1,095 days, which is three years.
- **Then the last 30 days are read again each day**, since Google corrects its figures. A corrected figure
  replaces the old one, and a campaign and day that Google no longer reports goes to zero.
- **A day is the ad account's own**, by its time zone.

The rows have the origin **Connection**. You can select and delete them, but a later read of the same days brings
them back.

### Spend you already have

A read may meet spend that was entered by hand, imported from a file or sent through the API for the same
campaigns and days. It then waits for your choice, so that nothing is counted twice, and the connection's page
shows each place that holds such spend: its origin and ad account. Choose one:

- **Replace older spend** deletes that spend, and spend given there later for days the connection still reads.
  An entry by hand is deleted whole, with every day of its period.
- **Keep both and add them up** keeps it, and both count.

Your choice holds for the places listed. When a later read meets spend in another place, it waits and asks about
that one too.

### When a read fails

The connection's page says why the last read failed and, where it can, what to do. **Recent reads** lists the
reads of the last 30 days, and [**Needs attention**](/docs/guide/app) tells you about a reading that waits for
your choice or needs your help. What was read before stays, and Sphericon tries again by itself. Press
**Read now** after you fix the cause, or to get the latest figures.

**Turn off** stops the reading. The spend it read stays and is no longer corrected. It also stays when the connection
is paused or deleted. If you turn the reading on again, it reads the history again over the same rows and asks
again about spend you have elsewhere.

### Through the API

The paths start with `/connections/{connectionId}/ad-spend-reading`.

| Operation               | MCP tool                            | Scopes                                  |
| ----------------------- | ----------------------------------- | --------------------------------------- |
| `GET …`                 | `ad_spend_readings_get`             | `integrations:read`, `ad_spend:read`    |
| `POST …/turn-on`        | `ad_spend_readings_turn_on`         | `integrations:write`, `ad_spend:write`  |
| `POST …/settle-overlap` | `ad_spend_readings_settle_overlap`  | `integrations:write`, `ad_spend:write`  |
| `POST …/read`           | `ad_spend_readings_read`            | `integrations:write`, `ad_spend:write`  |
| `POST …/turn-off`       | `ad_spend_readings_turn_off`        | `integrations:write`, `ad_spend:write`  |
| `GET …/sync-runs`       | `ad_spend_readings_list_sync_runs`  | `integrations:write`                    |

While a reading waits, `GET` answers the state `overlap` and lists the places in `overlap`. Send every one of
them as `places` to `…/settle-overlap`, with the `choice` `replace` or `add`:

```sh
curl https://sphericon.example.com/api/connections/$CONNECTION_ID/ad-spend-reading/settle-overlap \
  -H "Authorization: Bearer $SPHERICON_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"places":[{"origin":"file","accountId":null}],"choice":"replace"}'
```

If the read waits for other places by then, it answers `409`: read them again. `…/read` also answers `409`
while the reading waits or the connection is paused.

## Add spend by hand

Press **Add spend** and give the campaign name, the first and last day of the period, the amount and its
currency. The campaign ID is optional. This also works for a cost that no ad platform reports, such as a fee
you pay a blogger.

A period is at most 366 days, both ends included. The amount is spread evenly over its days and the days add up
to it exactly: what does not divide goes to the first days, so 100.00 USD over three days is 33.34, 33.33 and
33.33.

Two entries of one campaign may not share a day. Change the entry you have, or choose other days. Editing any
day of an entry opens the whole period and spreads the amount again, and deleting it deletes every day of it.

## Import a CSV file

Choose **Import CSV** from the menu beside **Add spend**, pick the file, the **Date format** and the
**Decimal separator**, and press **Check file**.

The first row names the columns, so delete any report title above it. Each row below is one campaign on one
day: break a report down by day before you export it. Names are matched in any letter case, ignoring spaces
and punctuation:

| Value         | Column names that are recognized | Required                      |
| ------------- | -------------------------------- | ----------------------------- |
| Day           | `Day`, `Date`                    | Yes                           |
| Campaign name | `Campaign`, `Campaign name`      | This or the campaign ID       |
| Campaign ID   | `Campaign ID`                    | This or the campaign name     |
| Currency      | `Currency`, `Currency code`      | Yes, or in the amount's name  |
| Amount spent  | `Spend`, `Cost`, `Amount spent`  | Yes                           |
| Ad account    | `Account ID`, `Customer ID`      | No                            |
| Impressions   | `Impressions`, `Impr.`           | No                            |
| Clicks        | `Clicks`, `Clicks (all)`         | No                            |

The amount's column may name the currency, as in `Amount spent (USD)`. A currency column, when there is one,
goes first. Other columns are not imported, and the check lists them. A file that lacks a required column, or
has two columns for one value, is refused whole.

- **Dates** are `yyyy-mm-dd` (the default), day, month and year or month, day and year with slashes, dots or
  dashes, or a date and time in RFC 3339, of which the date as written counts. For a US date such as
  `03/14/2026` choose `mm/dd/yyyy`.
- **Numbers** use the point (`1,234.56`) or the comma (`1.234,56`) you choose as the decimal separator. Leave
  out currency symbols. An amount is never negative and has no more decimal places than its currency.
- **The file** is UTF-8 with cells separated by commas, semicolons or tabs, and has at most 50,000 rows and
  200 columns. Its size limit is that of a contact import, 50 MiB unless a self-hosted Instance sets
  [`SPHERICON_CSV_IMPORT_MAX_BYTES`](/docs/configuration).

The check keeps nothing. It shows how many rows can be added, their period and totals by currency, which is
where a wrong date format or separator shows. Each wrong row is named by its line in the file, with the column
and the reason; the first 100 are listed and the rest counted. Then press the button that adds the rows, such as
**Add 120 rows**, to keep the right ones. The wrong ones are left out, so correct them and import the file again.

Rows of one file with the same ad account, campaign and day are **all** left out, since one alone would lose
what the others spent. Add them up first, for example when a report has a line for each ad group.

## Undo an imported file

Press **Imported files** above the ad spend list. It lists the CSV files that members imported, the latest first:

| Column          | What it shows                                                           |
| --------------- | ----------------------------------------------------------------------- |
| **Imported**    | When the file was imported                                              |
| **Imported by** | The member who imported it, or **Former member** once they have left    |
| **Rows**        | How many rows the file gave                                             |
| **Rows left**   | How many are still from this file: what an undo deletes                 |

Every member can see the list. Owners and admins can undo a file: choose **Undo import** in the menu of its row.
Before you confirm, Sphericon says how many rows go: **1,180 rows of ad spend are deleted. To have them back,
import the file again.** When some of them replaced a row that was there before, it adds: **300 of the rows had
replaced earlier ones, which do not come back.** To get such earlier figures again, import or send them again.

An undo deletes only the rows that are still from that file:

- A row that a later file gave again belongs to the later file, also when its figures are the same. Undoing the
  earlier file leaves it.
- A row you deleted, or a connection replaced, is gone already.
- Entries by hand, rows sent through the API and rows that a connection of an ad platform read stay.

When none of its rows are left, a file stays in the list with nothing to undo. If the rows left change before you
confirm, nothing is deleted: **The rows of this file have changed. Look at how many are left, and undo it again.**

A file imported before this list was kept is not in it. To delete its rows, select them in the ad spend list.

## Send spend through the API

| Operation                   | MCP tool                | Scope            |
| --------------------------- | ----------------------- | ---------------- |
| `GET /ad-spend`             | `ad_spend_list`         | `ad_spend:read`  |
| `POST /ad-spend/batch`      | `ad_spend_upsert_batch` | `ad_spend:write` |
| `DELETE /ad-spend/{id}`     | `ad_spend_delete`       | `ad_spend:write` |
| `GET /ad-spend-loads`       | `ad_spend_loads_list`   | `ad_spend:read`  |
| `POST /ad-spend-loads/{adSpendLoadId}/undo` | `ad_spend_loads_undo` | `ad_spend:write` |

Only a person who may change ad spend, an owner or an admin, can give a token or an agent `ad_spend:write`.

A batch takes 1 to 1,000 rows and accepts an [`Idempotency-Key`](/docs/guide/api#idempotency):

```sh
curl https://sphericon.example.com/api/ad-spend/batch \
  -H "Authorization: Bearer $SPHERICON_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"rows":[{"campaignId":"1234567890","campaignName":"Spring sale","day":"2026-03-14",
        "currency":"USD","spend":"125.40","impressions":5200,"clicks":140}]}'
```

The response has a result for each row, in request order, with its zero-based `index` and a `status` of
`saved` or `failed`. A failed row carries its [error](/docs/guide/api#errors), with pointers such as
`/rows/1/spend`, and does not stop the others. Two rows of one request for the same ad account, campaign and
day both fail. A row that breaks the schema, such as negative `clicks` or a too long `campaignId`, refuses the
whole request, and nothing is saved.

The list comes latest day first, [by page](/docs/guide/api#pagination), and `from` and `to` narrow it to a
period. A row of an entry made by hand cannot be deleted over the API: it answers `409`, and a member changes
the entry in the app.

`GET /ad-spend-loads` lists the [imported files](#undo-an-imported-file), with `rowCount`, `rowsLeft` and
`replacedRows`, the number of rows left that had replaced an earlier one. Rows sent through the API are not
listed there. To undo a file, send the `rowsLeft` you read as `confirmedRows`:

```sh
curl https://sphericon.example.com/api/ad-spend-loads/$LOAD_ID/undo \
  -H "Authorization: Bearer $SPHERICON_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"confirmedRows":1180}'
```

It answers `409` when another number of rows is left, or none: read the list again.

## Send a row again

A row from a file or the API replaces the one the same origin gave before for that ad account, campaign and
day. It replaces every value, so impressions or clicks you leave out become unknown; only a campaign name you
leave out is kept. Ad platforms correct their figures, so send the last days again whenever they change. Send
a day the platform no longer reports as a row that spent `0`. To delete rows of a file or the API in the app,
select them in the list, or
[undo a whole imported file](#undo-an-imported-file).

A campaign goes by its ID, else by its exact name, letter for letter. Send the ID whenever you know it, since
a campaign can be renamed. Within one origin, ad account and day:

- A row with only a name and a row with an ID and that name are one campaign, so the one sent last replaces
  the other. The campaign keeps its ID.
- If several campaign IDs have the name that day, a row with only the name is refused. Give the ID.
- In one file or batch, such a pair counts as repeated, and both rows are refused.

Send the ad account ID always or never: a row without one does not replace a row with one.

## Spend from several places

Rows of different origins and ad accounts stand side by side and add up. If you enter by hand what you also
import, it counts twice. The app warns you when another origin or ad account already holds spend of the
campaign on those days: in the check of a file, and when you save an entry, where **Save anyway** keeps it.
The API gives no such warning.

A [connection that reads Google Ads](#spend-you-already-have) is the one origin that can replace what you gave.
If you chose **Replace older spend** for a place, its next read of those days deletes what you add there.
