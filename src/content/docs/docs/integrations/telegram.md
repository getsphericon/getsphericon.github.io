---
title: "Telegram"
---

Create a dedicated bot using [BotFather](https://core.telegram.org/bots/features) and keep its token private. Use the token when setting up Telegram in the Workspace. Check the bot’s username before enabling it.

Sphericon registers a webhook for the bot. A bot can have only one active webhook, so use a separate bot for each Workspace and for testing. Switching a bot away from another application interrupts that application’s updates.

## Check the connection

Start a conversation with the bot from a test account. If updates never arrive, check that Telegram can reach the public HTTPS address and that the proxy passes the webhook secret header. Check whether another application has replaced the webhook. Avoid posting tokens, request bodies or private callback URLs in support tickets.
