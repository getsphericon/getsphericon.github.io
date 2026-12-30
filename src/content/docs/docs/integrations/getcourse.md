---
title: "GetCourse"
---

Connect a GetCourse account to import its users and paid orders.

## Connect

1. In GetCourse, open the account settings, then **API**, and create a **secret key**. The API needs a paid
   plan.
2. In Sphericon, open **Settings → Integrations → Add integration → GetCourse** and add a connection. Enter the
   **Account name**, which is `example-school` for `example-school.getcourse.ru`, and the **Secret key**.

An account whose `getcourse.ru` address leads on to a domain of its own cannot be connected.

## What is imported

Open the connection. Under **Data sync**, import **Users** first, then **Paid orders**: a past order of someone
who is not among your Contacts is not recorded. For users, choose the fields, then **Save import settings** and
**Start import**. For paid orders, choose **Save import settings**, then **Start import**.

- **Users** arrive with their email address, phone and name. A user without a valid email address is skipped,
  and a phone number without a country code is left out. Later changes are not read by themselves: import
  again to get them.
- **Paid orders** are recorded as `Order Completed`. After the import, Sphericon reads the changed orders every
  six hours. One that is cancelled later is recorded as cancelled.

New, partly paid and unpaid orders are left out. An order in a status Sphericon does not know is skipped, and so
is one paid below its cost.

**A refund is not seen.** GetCourse's export does not tell it, so a refunded order keeps its full revenue
unless the order is cancelled.

## The request limit

GetCourse takes 100 export requests in two hours from the whole account and builds one export at a time. A
large import can use all of them. It then waits and goes on by itself, but your other tools that export
through the API wait too.

## Marketing consent

GetCourse's export tells no marketing consent or unsubscribe. Imported people receive marketing email only once
their consent is recorded. If you already send from GetCourse, bring its unsubscribes over with a CSV import.
