---
title: "SES"
---

In a Workspace with the provider catalog, connect Amazon SES using the region, access key ID and secret access key. For an SES-compatible service, enter its HTTPS API endpoint. Check the sending identity and quota in the same region as the Connection.

Choose the Connection when configuring the sender. Verify the sending domain and publish the DNS records shown for it. If the account is in the SES sandbox, use a verified test recipient.

## Feedback

Configure [SES notifications through Amazon SNS](https://docs.aws.amazon.com/ses/latest/dg/monitor-sending-activity-using-notifications-sns.html) for the sending identity. Use the callback URL shown by Sphericon for the HTTPS subscription and check that the subscription is confirmed.

If reports are missing, check the topic, region and subscription status. Confirm that the endpoint can receive signed SNS notifications. An SES-compatible service may accept email without supporting the same feedback mechanism. Missing complaint reports do not establish a zero complaint rate.
