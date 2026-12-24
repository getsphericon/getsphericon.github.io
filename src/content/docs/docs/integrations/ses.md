---
title: "SES"
---

Send email through your own Amazon SES account. You need an AWS account, a verified sending domain in SES and an IAM access key.

## Choose a region

SES keeps verified domains, quotas and the sandbox separately in each AWS region. Use the region where your sending domain is verified. The region selector in the AWS console shows its code, for example `eu-central-1` for Europe (Frankfurt) or `us-east-1` for US East (N. Virginia). AWS lists every code in [SES endpoints and quotas](https://docs.aws.amazon.com/general/latest/gr/ses.html).

## Create an access key

1. In the AWS console, open **IAM → Users** and create a user for Sphericon, or select an existing one.
2. Give the user a policy with the permissions below.
3. Open the user, then **Security credentials → Access keys → Create access key**.
4. Copy the access key ID and the secret access key. AWS shows the secret only once. If you lose it, create another key.

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "ses:SendEmail",
        "ses:SendRawEmail",
        "ses:GetAccount",
        "ses:GetEmailIdentity",
        "ses:GetConfigurationSet"
      ],
      "Resource": "*"
    }
  ]
}
```

The first two actions send email. `ses:GetAccount` reads your sending quota, and the last two check the sending domain and the configuration set. AWS describes the console steps in [managing IAM user access keys](https://docs.aws.amazon.com/IAM/latest/UserGuide/access-keys-admin-managed.html).

## Connect

In **Settings → Sending providers**, choose **Add provider** and then **Amazon SES**. Enter the account's access, choose
**Next**, enter the first sender and choose **Connect**. If Amazon SES is already marked **Connected**, its card
opens its page: choose **Add account** there.

| Field                   | What to enter                                                                                                                              |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Region                  | The code of the region where the domain is verified, such as `eu-central-1`.                                                               |
| Access key ID           | The ID of the IAM user's access key. It is not your AWS sign-in name.                                                                      |
| Secret access key       | The secret shown when you created the key.                                                                                                 |
| Compatible API endpoint | Under **Advanced settings**. Leave blank for Amazon SES. For a service with an SES-compatible API, enter its `https://` address, and in **Region** the region name that service gives you. |

Then enter the sender:

| Field             | What to enter                                                                                                               |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------- |
| From address      | An address on the verified domain, such as `news@example.com`.                                                              |
| From name         | Optional. The name recipients see.                                                                                          |
| Configuration set | Optional. The name of a set that exists in the same region. Use one to send through a dedicated IP pool or to publish events. |

On the account's page, verify the sending domain by publishing the DNS records shown for it. Then send a test email to an inbox you control with **Send a test email** there.

## Leave the sandbox

A new SES account starts in the sandbox. It can send only to verified addresses, at most 200 messages in 24 hours and one per second. In the SES console, open **Account dashboard** and [request production access](https://docs.aws.amazon.com/ses/latest/dg/request-production-access.html) for the same region. Until AWS approves it, use a verified test recipient.

## Connect delivery reports

1. In Amazon SNS, create a **Standard** topic in the same region as SES.
2. In Sphericon, open **Settings → Sending providers → Amazon SES** and your account. In your sender's **Delivery notifications** section, copy the **Hook URL**: the app shows it only until you save.
3. Choose the pencil beside **Inbound adapter**, pick `sns`, enter the topic ARN in **SNS topic ARN** and **Save**.
4. In SNS, add an HTTPS subscription with the hook URL to the topic. Check that SNS shows it as confirmed.
5. In the SES console, open **Identities**, select the domain, then **Notifications → Feedback notifications → Edit**. Choose the topic for bounces, complaints and deliveries.

AWS explains the topic's access policy in [configuring SNS notifications](https://docs.aws.amazon.com/ses/latest/dg/configure-sns-notifications.html).

## If something fails

- **The credentials are refused.** Check that the key is active and that both values belong to the same key.
- **The quota cannot be read.** Add `ses:GetAccount` to the user's policy. Sending still works without it.
- **SES says the address is not verified.** Check that the account uses the region where the domain is verified. In the sandbox the recipient must be verified too.
- **Reports are missing.** Check the topic, its region and the subscription status. Confirm that the endpoint can receive signed SNS notifications.

An SES-compatible service may accept email without supporting the same feedback mechanism. Missing complaint reports do not establish a zero complaint rate.
