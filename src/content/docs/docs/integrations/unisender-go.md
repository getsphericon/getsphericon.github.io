---
title: "Unisender Go"
---

Send email through Unisender Go over SMTP and receive delivery and complaint reports. You need a Unisender Go account with a [confirmed sending domain](https://godocs.unisender.ru/dns-setup).

## Ask support before you send anything

By default Unisender Go adds its own unsubscribe footer and tracking to every message, also to a receipt or a password reset. Sphericon asks it on each message not to, but Unisender Go listens only after its support has allowed it. Write to support once and ask, for the user or project you will send with:

- for the dynamic switching off of the [unsubscribe link](https://godocs.unisender.ru/unsubscribe-link), the `skip_unsubscribe` parameter. The forced switching off is not the one you need;
- to allow `track_links=0` and `track_read=0`.

Support may ask you to sign a supplementary agreement. **Send nothing until support has confirmed.**

## Connect

In **Settings → Sending providers**, choose **Add provider** and then **Unisender Go**. Enter the account's access, choose
**Next**, enter the first sender and choose **Connect**. If Unisender Go is already marked **Connected**, its card
opens its page: choose **Add account** there.

| Field              | What to enter                                                                                                |
| ------------------ | ------------------------------------------------------------------------------------------------------------ |
| Account server     | The server you registered on, as in the address of your dashboard: `go1.unisender.ru` or `go2.unisender.ru`. |
| SMTP port          | Under **Advanced settings**. `587`; if your network blocks it, use `465`.                                    |
| User or project ID | Your user ID, shown under your email address in Unisender Go, or the ID of a project.                        |
| API key            | The API key of that user or project.                                                                         |

The sender is a **From address** on the verified domain, with an optional **From name**. Send a test email to an inbox you control with **Send a test email** on the account's page.

## Connect delivery reports

1. In Sphericon, open your account. In your sender's **Delivery notifications** section, copy the **Hook URL**: the app shows it only until you save.
2. Choose the pencil beside **Inbound adapter**, pick `unisender-go`, enter the same **API key** you connected the account with and **Save**. Unisender Go signs each report with the key the webhook is registered with.
3. Register the webhook with the [Unisender Go API](https://godocs.unisender.ru/web-api-ref). Put your key and the hook URL into this request:

   ```sh
   curl https://goapi.unisender.ru/ru/transactional/api/v1/webhook/set.json \
     -H "Content-Type: application/json" \
     -H "X-API-KEY: $UNISENDER_GO_API_KEY" \
     -d '{"url":"https://example.com/callback","status":"active","event_format":"json_post","delivery_info":1,"events":{"email_status":["delivered","soft_bounced","hard_bounced","spam"]}}'
   ```

   Do it after you saved the key: Unisender Go checks at once that the address answers.
4. Send a test email and check for a delivery report.

## If something fails

- **Authentication fails (535).** Check that the API key belongs to the user or project whose ID you entered, and that the account server is the one you registered on.
- **Messages carry a footer or tracked links of Unisender Go.** Support has not allowed the switching off for this user or project yet. Stop sending until it has.
- **No report arrives.** Check that the key in the `X-API-KEY` header is the one you saved in Sphericon. Unisender Go stops a webhook after repeated failures: register it again.
