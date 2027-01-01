---
title: "Verified addresses"
---

A **verified address** is an email address that the person showed to be theirs. Sphericon keeps this fact
beside the contact's address. Broadcasts and automations send email only to verified addresses, unless an owner or
admin turns **Settings → Privacy and consent → Send marketing email only to verified addresses** off.

:::note
This page describes the releases from 0.34.0 on, where the setting is on by default. The upgrade to 0.34.0 turns it
on in existing workspaces too, also where it was turned off in 0.33.0. It stays off only in a workspace with a
published form that asks for an email and no confirmation email set up on a verified sending domain: **Needs
attention** says what to set up there.
:::

If your site already verifies the addresses of the people who register, you need no second email from
Sphericon: tell it what your site knows.

## Register, verify, tell us

1. **The person registers.** Send the contact from your server, with your own user ID as `subjectId`. In this
   request and the later one, replace `user_42` and `ada@example.com` with your user ID and the person's real
   address: `example.com` accepts no mail, so a new contact with that address is refused. The address starts
   out not verified:

   ```sh
   curl https://sphericon.example.com/api/contacts/batch \
     -H "Authorization: Bearer $SPHERICON_TOKEN" \
     -H "Content-Type: application/json" \
     -d @- <<'JSON'
   {"contacts":[{"subjectId":"user_42","email":"ada@example.com"}]}
   JSON
   ```

   The item is written, and its result carries the warning `email_not_verified`. The warning refuses
   nothing, and does not depend on the workspace's setting. `POST /contacts` and `POST /contacts/batch` give
   it, and only when they bring an address that the contact did not have. So it does not come when an
   `identify` of the tracker wrote the address first, as is usual on a website, or when you send the same
   address again. `PATCH /contacts/{id}` never gives it: read `emailVerified` in its answer.

2. **You verify the address on your site**, for example with a link that you email to the person. You can
   send that email as a [transactional email](/docs/guide/sending): it reaches an unverified address.

3. **You tell us.** When the person has opened the link, send the same address with `emailVerified: true`:

   ```sh
   curl https://sphericon.example.com/api/contacts/batch \
     -H "Authorization: Bearer $SPHERICON_TOKEN" \
     -H "Content-Type: application/json" \
     -d @- <<'JSON'
   {"contacts":[{"subjectId":"user_42","email":"ada@example.com","emailVerified":true}]}
   JSON
   ```

The token needs the scope `contacts:write`. If the address is verified before you first send the contact, one
request with `emailVerified: true` is enough.

- **A write verifies only the address it names.** `emailVerified: true` without `email` is refused.
- **`emailVerified: false` takes it back**, whoever verified the address: a click of the person's own in your
  confirmation email is undone too. It works without `email`. If your site has only not verified the address yet,
  leave the field out: that changes nothing.
- **A new address starts again.** When a contact's email changes, the new address is not verified until you say
  so or the person confirms it.
- **`emailVerified` records no consent.** It says whose address it is, not that the person agreed to marketing.
  Send the consent on its own, as `emailConsent`. A consent verifies no address either.

`POST /contacts` and `PATCH /contacts/{id}` take `emailVerified` by the same rules, and so do the contact tools
of the [MCP server](/docs/guide/mcp).

### From the browser

The collect key is public, so anyone could vouch for anyone's address with it. An `emailVerified` sent beside an
`identify` of the tracker is therefore ignored. Put it inside the
[identity token](/docs/guide/tracking#prove-who-is-signed-in) that your server signs, beside the `email`, and
only when your site has verified the address:

```js
const identityToken = jwt.sign(
  { sub: user.id, email: user.email, ...(user.emailVerified === true && { emailVerified: true }) },
  process.env.SPHERICON_IDENTITY_SECRET,
  { algorithm: 'HS256', expiresIn: '1h' },
)
```

A claim of `false` takes back any verification the address has. Any other value, such as the date of the
verification, refuses the whole `identify`: if your site keeps a date, test that it is set.

### From Segment or RudderStack

Send the trait `emailVerified`, as `true`, beside `email` in an `identify`. It counts only through an
[Event source](/docs/guide/tracking#event-sources-for-customer-data-platforms) with **Only server-side sources are
connected** turned on. Any other Event source ignores it. An `identify` with `emailVerified` and no `email`
verifies nothing, and **Live Events** says so.

## What else verifies an address

| What happens | Verifies the address |
| ------------ | -------------------- |
| The person confirms with the link in your confirmation email | Yes, and records their consent |
| The person returns from "unsubscribed from everything" on the Preference page, by a fresh link | Yes, and records their consent |
| A CSV import with a column that says so, or the importer's answer for the whole file | Yes |
| A connected service recorded that the person pressed a link in an email to that address, as in Shopify's confirmed opt-in | Yes |
| An owner or admin vouches for the subscribers of a connected service | Yes, for people whose consent is recorded, until that word is taken back |
| A connected service says only that the person agreed to marketing | No |
| A form is submitted | No. The person confirms with the confirmation email |
| A member adds a contact by hand | No. Send a confirmation request from the contact's page |
| An event is sent to `POST /events` | No |
| An order receipt is delivered or opened | No |

If your site does not verify addresses, let Sphericon do it. Set up the **Confirmation email** in the workspace
settings, then send it from the contact's page or with `POST /contacts/{id}/confirmation-requests`.

## What an unverified address gets

| Message | Setting on | Setting off |
| ------- | ---------- | ----------- |
| Transactional email | Sent | Sent |
| Confirmation email | Sent | Sent |
| Broadcasts and marketing email of automations | Skipped, with the reason `address_not_verified` | Sent |

The other rules of [who may be mailed](/docs/guide/deliverability#who-may-be-mailed) apply in both cases. A
verified address that unsubscribed still gets no marketing. Texts and Telegram messages do not depend on the
email address.

The contact's page shows whether the address is verified and how. In the API it is `emailVerified` on the
contact.

### Start a welcome email at the right moment

A welcome email started by the registration is skipped while the setting is on, because the address is not
verified yet. Start the automation from the event `email.verified` instead. An address brought as
history, by an import or with `"backfill": true`, starts no automation, unless the importer chose **Treat them as new
sign-ups**.

## Bring a list that is already verified

Turning the setting on verifies nobody. Neither does an upgrade: people who pressed **Confirm** in a
confirmation email before 0.33.0 are not verified by that click. If another system verified your list, say so when you bring it:

- **By CSV.** Map the column that holds the answer for each person, or answer once for the whole file.
- **By API.** Send `emailVerified: true` beside each `email` in `POST /contacts/batch`. Add `"backfill": true` so
  that nothing starts for these people, as in
  [loading history](/docs/guide/tracking#loading-history-into-a-new-setup). Contacts that are already here
  can be sent again the same way.

Say it only of addresses that the person showed to be theirs. Sphericon cannot check it, and a wrong answer comes
back as bounces and spam complaints. For the other addresses, send a confirmation request.
