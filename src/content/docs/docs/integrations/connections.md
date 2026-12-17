---
title: "Connections and upgrades"
---

These instructions apply to releases with the provider catalog. A Connection holds account access in one Workspace. A Sending integration chooses how to use that access, including the sender and its sending limits.

For example, connect one [Vonage account](/docs/integrations/vonage) and create separate senders for reminders and support. Disable the reminders sender to stop only that traffic. Pause the Connection to stop both. When you resume it, senders that were individually disabled stay disabled.

## Change credentials

Check which senders depend on the Connection first. Rotate credentials on the same account. To switch accounts, create a new Connection, move each use and check it before deleting the original Connection. For a Managed Connection, ask the Instance operator to make restricted changes.

A successful access check does not prove that a specific sender can deliver or receive replies. Check the sender and its webhook separately. If a send is Unconfirmed, check the provider’s history before sending again. The provider may already have accepted the message.

## Upgrade from SMS over HTTP or generic Ingest

This upgrade removes both adapters. Schedule a quiet period and take a database backup before upgrading. Reverting the running image alone cannot restore removed settings.

1. Stop scheduling sends on SMS over HTTP routes and drain pending work. Record where each route is used, including the Workspace default and explicit routes.
2. Set up a supported replacement such as [Twilio](/docs/integrations/twilio). Move references to the replacement and verify delivery and opt-outs before resuming sends. If the replacement requires the new release, keep sending paused until you finish the move.
3. For SMTP senders using generic Ingest, record which reports you need. Configure provider-specific feedback and check a signed notification before relying on those reports.

The migration disables and retires SMS over HTTP routes while retaining message history. It clears generic Ingest settings. SMTP can still send without feedback. Automation HTTP steps, outgoing Webhooks and Event sources remain available.
