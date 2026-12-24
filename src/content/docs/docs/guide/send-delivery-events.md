---
title: "Delivery events from your own source"
---

Since version 0.18.0 Sphericon takes no delivery events in a format of your own: the `generic` inbound
adapter, which read signed Delivery notices from a forwarder, was removed. Bounces and complaints come back
through an adapter for Amazon SES, Postmark or Mailgun. The steps to set one up are in
[Deliverability](/docs/guide/deliverability#bounces-and-complaints).

If you use a forwarder, [move its senders](/docs/integrations/connections#upgrade-from-sms-over-http-or-generic-ingest)
before you upgrade.
