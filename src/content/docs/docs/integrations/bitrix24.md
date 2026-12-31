---
title: "Bitrix24"
---

Connect a Bitrix24 account to import its contacts and to start Automations when a deal moves.

Only cloud accounts on a Bitrix24 domain can be connected, not a self-hosted installation or an account on a
domain of its own. The account needs a plan that includes the REST API.

## Connect

1. In Bitrix24, open **Developer resources → Other → Inbound webhook** and give it the **CRM (crm)**
   permission. The webhook sees what its user sees, so create it as a user who can read every contact and
   deal.
2. Copy the webhook's address up to and including the code, such as `https://example.bitrix24.com/rest/1/code/`.
   Whoever has this address can read and change your CRM, so keep it secret.
3. In Sphericon, open **Settings → Integrations → Add integration → Bitrix24** and add a connection. Paste the
   address into **Inbound webhook address**.

If you rename the account's address in Bitrix24, connect it again.

## What is imported

Under **Data sync**, open **Contacts**, choose the fields, then **Save import settings** and **Start import**. After
the import, Sphericon reads the changed contacts every hour.

| In Bitrix24                 | In Sphericon                                                                                      |
| --------------------------- | ------------------------------------------------------------------------------------------------- |
| First email address, names  | The same fields of the Contact                                                                    |
| Phone                       | The phone                                                                                         |
| Owner, source, contact type | Their IDs and codes, as properties of the Contact                                                 |
| Your own contact fields     | `bitrix24.custom.<label>_<end of the field's code>`, such as `bitrix24.custom.lead_source_044129` |

Only Latin letters and digits of a label are kept: one in another alphabet becomes `field`, such as
`bitrix24.custom.field_044129`. Renaming a field in Bitrix24 can start a new property in Sphericon. Files and
texts longer than 512 bytes are left out.

A phone number without a country code is left out. A person without an email address is imported too.

## Marketing consent

Bitrix24 records no marketing consent on a contact. Sphericon imports everyone, so you can use them in
segments, and sends marketing email only to people whose consent is recorded.

## Deal events

Bitrix24 does not let Sphericon create this webhook, so add it by hand:

1. In Sphericon, open the connection and copy the **Receiving address** under **Direct callbacks**.
2. In Bitrix24, open **Developer resources → Other → Outbound webhook**. Paste the address and choose the
   events `ONCRMDEALADD` and `ONCRMDEALUPDATE`. Save it and copy the **application token** it shows.
3. In Sphericon, choose the pencil beside **Receiving address**, paste the token into **Application token** and
   save.

| Event                | When                          |
| -------------------- | ----------------------------- |
| `Deal Created`       | A deal is added               |
| `Deal Stage Changed` | A deal moves to another stage |
| `Deal Won`           | A deal is won                 |
| `Deal Lost`          | A deal is lost                |

Each event carries `dealId`, `value`, `currency`, `stage` and `pipeline`, and belongs to the deal's primary
contact. A deal whose primary contact has no email address records nothing.

To count the revenue of won deals, see [Won deals in a CRM](/docs/guide/tracking#won-deals-in-a-crm).

Bitrix24 does not say what was edited in a deal, which has these effects:

- A deal edited again within ten seconds of a move can record the same move twice.
- A move whose event Bitrix24 sends more than ten seconds later is not recorded.
- A move to another pipeline from the deal form is not recorded.

Bitrix24 does not repeat a failed delivery, so an event sent while Sphericon cannot be reached is lost.
