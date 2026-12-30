---
title: "Connections and upgrades"
---

These instructions apply to releases with the provider catalog. A Connection holds account access in one Workspace, and a sender is what the app sends through with it. In the app, a sending provider's Connection is an account under **Settings → Sending providers** with its senders, and the Connection of any other service is under **Settings → Integrations**.

For example, connect one [Vonage account](/docs/integrations/vonage) and create separate senders for reminders and support. Disable the reminders sender to stop only that traffic. Pause the Connection to stop both. When you resume it, senders that were individually disabled stay disabled.

## Change credentials

Check which senders depend on the Connection first. Rotate credentials on the same account. To switch accounts, create a new Connection, move each use and check it before deleting the original Connection. For a Managed Connection, ask the Instance operator to make restricted changes.

A successful access check does not prove that a specific sender can deliver or receive replies. Check the sender and its webhook separately. If a send is Unconfirmed, check the provider’s history before sending again. The provider may already have accepted the message.

## Move credentials from an existing sender

Existing senders keep their saved credentials until you move them. To change credentials, create a Connection for the same account. For SMTP, Amazon SES or Telegram, select it in the existing sender’s settings. Check that the sender still delivers and that its callbacks reach the Workspace.

For an existing Twilio sender with its own credentials, create a replacement SMS sender on the Connection. Pause sends and drain pending deliveries before moving a number or Messaging Service. Record the old sender’s default and explicit routes. Move those routes to the replacement, check the callback URL in Twilio and verify delivery and replies before resuming. Keep the old sender’s history for reference.

If you use the API or an SDK, send the Connection ID and sender settings when creating or reconfiguring a sender. Supply credentials when authorizing the Connection. Test inboxes need no Connection.
