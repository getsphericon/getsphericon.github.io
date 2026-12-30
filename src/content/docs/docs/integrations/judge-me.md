---
title: "Judge.me"
---

Connect a store's Judge.me account to receive a `Review Submitted` event for each new review and to import past
ones.

## Connect

1. In the Judge.me admin, open **Settings → Integrations** and choose
   [**View API token**](https://judge.me/help/en/articles/8409180-using-judge-me-api). Copy the **Private API
   token**, not the public one, and the **Shop domain** shown beside it.
2. In Sphericon, open **Settings → Data sources → Add source → Judge.me**. Choose **Add store connection** and
   give the store a name.

| Field             | What to enter                                              |
| ----------------- | ---------------------------------------------------------- |
| Shop domain       | The domain Judge.me shows, such as `example.myshopify.com` |
| Private API token | The private token                                          |

## Receive reviews

Open the connection. Under **Subscriptions**, choose **Subscribe** for **Reviews**. Sphericon creates the
webhook in Judge.me for you, and applies the subscription again every six hours, so a webhook removed in
Judge.me comes back. **Remove subscription** removes it.

Judge.me signs its webhooks with the private token, and the subscription saves it: leave **Webhook signing key**
in the reception settings empty. If Judge.me replaces the token, replace the credentials in Sphericon, then
choose **Remove subscription** and **Subscribe**. Otherwise Sphericon learns the new token only when it next
applies the subscription, within six hours, and refuses the events until then.

A review is a `Review Submitted` event about its author's email address, whether you publish the review or not.
It carries:

| Property        | What it holds                                             |
| --------------- | --------------------------------------------------------- |
| `reviewId`      | The review's ID                                           |
| `rating`        | The rating                                                |
| `productId`     | The product's ID; a review of the store itself has none   |
| `productName`   | The product's name                                        |
| `verifiedBuyer` | Whether Judge.me knows that the author bought the product |

The review's title, text and pictures and the author's name are not read. If no Contact has the email address,
the event creates one.

Anyone can write a review on the web under an email address they did not confirm; `verifiedBuyer` is then
`false`. Check it before an Automation gives something away for a review.

## Marketing consent

A review records no consent, and neither a consent nor an opt-out is read from Judge.me. Sphericon sends
marketing email only to people whose consent is recorded.

## Import past reviews

Under **Data sync**, open **Past reviews**, choose **Save import settings**, then **Start import**. It reads the
reviews written before. The reviews add events to the Contacts you already have and create no Contacts. A review
without an email address is skipped: the import shows how many records it skipped and why the last one was.

## Limits

- Reviews imported into Judge.me from another shop, app or file, and those the store wrote in its admin, are
  left out.
- Judge.me [sends nothing for imported or synced reviews](https://judge.me/help/en/articles/15000656), so those
  synced from the Shop app, Etsy or Google never arrive as they happen.
- A later change of a review is not reported.
