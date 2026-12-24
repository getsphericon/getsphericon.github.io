---
title: "Telegram"
---

Send messages and receive replies with your own Telegram bot. You need a Telegram account to create it.

A bot can have only one active webhook, so use a separate bot for each Workspace and for testing. Switching a bot away from another application interrupts that application’s updates.

## Create a bot

1. In Telegram, open [@BotFather](https://t.me/botfather) and send `/newbot`.
2. Enter the bot's display name, then its username. People see both.
3. Copy the token from the reply. It looks like `123456789:AAExampleExampleExampleExample`.

If you lose the token, send `/token` to BotFather. Anyone with the token controls the bot, so keep it private. See [Telegram's guide to bots](https://core.telegram.org/bots/features).

## Connect

In **Settings → Sending providers**, choose **Add provider** and then **Telegram**. Enter the token and choose
**Next**. If Telegram is already marked **Connected**, its card opens its page: choose **Add bot** there.

| Field     | What to enter                                                                         |
| --------- | ------------------------------------------------------------------------------------- |
| Bot token | The whole token from BotFather, including the digits before the colon. Not the username. |

Check the **Bot username** on the second step and choose **Connect**. Sphericon registers the webhook for the bot, so you do not set one in Telegram.

## Check the connection

Start a conversation with the bot from a test account. A bot can write only to people who started a conversation with it.

If updates never arrive, check that Telegram can reach the public HTTPS address and that the proxy passes the webhook secret header. Check whether another application has replaced the webhook. Avoid posting tokens, request bodies or private callback URLs in support tickets.
