---
title: "Kajabi"
---

Connect a Kajabi site to import its contacts and to start Automations when a person buys an offer, pays, or
starts or completes a course.

## Connect

The Public API needs
[a Kajabi plan or an add-on](https://help.kajabi.com/en/articles/17175718-use-kajabi-s-public-api) that includes
it.

1. In Kajabi, open **Settings → Public API**. Under **User API Keys**, copy the **Client ID** and the **Client
   Secret** of the key named after the account's owner. A key made with **Create User API Key** can import
   contacts, but cannot create the webhooks.
2. In Sphericon, open **Settings → Data sources → Add source → Kajabi**. Choose **Add store connection** and
   give the site a name.

| Field         | What to enter                                                                              |
| ------------- | ------------------------------------------------------------------------------------------ |
| Client ID     | The Client ID of the owner's key                                                           |
| Client Secret | The Client Secret of the same key                                                          |
| Site ID       | Only if the account has several sites: the number Kajabi's API gives the site              |

One connection covers one site. With several sites, find the site's number in the answer to
[`GET https://api.kajabi.com/v1/sites`](https://developers.kajabi.com/api-reference/sites/list-sites).

## What is imported

| In Kajabi | In Sphericon                                                |
| --------- | ----------------------------------------------------------- |
| Email     | The email of the Contact                                    |
| Phone     | The phone                                                   |
| Name      | The first word is the first name, the rest is the last name |

Open the connection. Under **Data sync**, open **Contacts**, choose the fields, then **Save import settings**
and **Start import**. Later changes are not read by themselves: import again to bring in new contacts and
changes. A contact with neither an email address nor a phone number is skipped: the import shows how many
records it skipped and why the last one was.

## Marketing consent

A contact Kajabi shows as subscribed is imported as subscribed, also one you added to Kajabi yourself. A contact
who opted out, or whom you unsubscribed by hand, is imported as unsubscribed. Any other has given no answer.
Sphericon sends marketing email only to people whose consent is recorded.

An opt-out made in Kajabi after the import arrives with the next import.

## Events

Open the connection. Under **Subscriptions**, choose **Subscribe** for **Purchases and courses**. Sphericon
creates the webhooks in Kajabi, and applies the subscription again every six hours, so a webhook removed in
Kajabi comes back. **Remove subscription** removes them.

| Event                  | When                                                                                      |
| ---------------------- | ----------------------------------------------------------------------------------------- |
| `Offer Purchased`      | A person gets an offer with a one-off payment or for free                                 |
| `Subscription Started` | A person buys a subscription or a payment plan                                            |
| `Subscription Changed` | A subscription or a payment plan replaces another purchase, named in `replacedPurchaseId` |
| `Invoice Paid`         | A payment succeeds, one-off or recurring                                                  |
| `Course Started`       | A person completes the first lesson of a course                                           |
| `Course Completed`     | A person completes a course                                                               |

- **Purchases** carry `purchaseId`, `offerId`, `offerName`, `unitAmount`, `currency` and `quantity`, and where
  they apply `plan` and `couponCode`. A subscription also has `subscriptionId`, `status` (`active` or
  `trialing`), `trialEndsAt`, and for a payment plan `paymentPlanPayments`, the number of payments. `unitAmount`
  is the list price, not the money received.
- **Payments** carry `invoiceId`, `total`, `amountPaid` and `currency`, and for a payment of one purchase
  `purchaseId`, `offerId`, `offerName` and, when it recurs, `subscriptionId`.
- **Courses** carry `courseId` and `courseName`. Each is recorded once for a person and a course.

Amounts are in the currency's main unit: `29.00` is 29 dollars. An amount in a currency without cents is left
out.

An event is about the customer's email address. If no Contact has it, the event creates one, without marketing
consent.

## Limits

- **Kajabi does not send a failed delivery again.** An event sent while your Sphericon cannot be reached is
  lost.
- Purchases are not recorded as orders, and past ones are not imported.
- Refunds, cancellations, failed payments and form submissions are not reported.
- Cohort courses are not reported.
