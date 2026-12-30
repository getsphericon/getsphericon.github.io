---
title: "AWS End User Messaging SMS"
---

Send SMS through your AWS account and receive delivery reports and replies. To send email through AWS, see [SES](/docs/integrations/ses).

AWS takes the address for reports and replies only through an Amazon SNS topic, so you prepare the topic first, connect the account, and then subscribe the sender's address to the topic. Do everything in one AWS region.

## Prepare a sender

In the AWS End User Messaging SMS console, request a phone number or a sender ID. A new account is in the [SMS sandbox](https://docs.aws.amazon.com/sms-voice/latest/userguide/sandbox.html): it sends only to destination numbers you verified. Verify yours for a test, and request production access before you send to customers. Each region has a sandbox of its own.

## Prepare the topic

1. In Amazon SNS, create a **standard** topic and copy its ARN.
2. Let AWS publish to it: add this statement to the topic's access policy, with your topic's ARN. A topic encrypted with a KMS key of your own needs the same service in the key's policy.

   ```json
   {
     "Effect": "Allow",
     "Principal": { "Service": "sms-voice.amazonaws.com" },
     "Action": "sns:Publish",
     "Resource": "arn:aws:sns:eu-west-1:123456789012:sms-events"
   }
   ```

3. In the AWS End User Messaging SMS console, open **Configurations → Configuration sets** and create a set. [Add an event destination](https://docs.aws.amazon.com/sms-voice/latest/userguide/configuration-sets-sns-add.html) of the type **Amazon SNS** with your topic and **All SMS events**.

## Create an access key

In IAM, create a user with this policy, and an access key for it. The second permission is optional: it lets Sphericon say whether the account is still in the sandbox.

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["sms-voice:SendTextMessage", "sms-voice:DescribeAccountAttributes"],
      "Resource": "*"
    }
  ]
}
```

## Connect

In **Settings → Sending providers**, choose **Add provider** and then **AWS End User Messaging SMS**. Enter the account's access, choose
**Next**, enter the first sender and choose **Connect**. If AWS End User Messaging SMS is already marked **Connected**, its card
opens its page: choose **Add account** there.

| Field             | What to enter                           |
| ----------------- | --------------------------------------- |
| Region            | The region of the sender and the topic. |
| Access key ID     | The access key of the IAM user.         |
| Secret access key | Its secret.                             |
| SNS topic ARN     | The ARN of the topic.                   |

The sender has these fields:

| Field                | What to enter                                                                                                                         |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Origination identity | The phone number, the sender ID or the phone pool: the number or name itself, its ID or its ARN.                                      |
| Message type         | **Promotional**, or **Transactional** for messages that are critical or time-sensitive. Match the type your number is registered for. |
| Configuration set    | Required. The name of the configuration set. AWS publishes delivery reports only through it.                                          |

## Receive delivery reports

The sender's page says **Callbacks not configured**, because Sphericon does not change your AWS account.

1. Copy the **Hook URL** shown there.
2. In Amazon SNS, create a subscription of the topic with the protocol **HTTPS** and the Hook URL as its endpoint. Leave **Enable raw message delivery** off. Sphericon confirms the subscription by itself.
3. Send a test SMS to a number you control and check for a delivery report.

## Receive replies

On the number's [**Two-way SMS** tab](https://docs.aws.amazon.com/sms-voice/latest/userguide/two-way-sms-phone-number.html), enable two-way messages with Amazon SNS, choose the same existing topic, and choose **Use Amazon SNS topic policies** as the **Two-way channel role**. For a phone pool, do it on the pool. A sender ID cannot receive replies, and neither can a number in some countries.

**AWS answers `STOP` and `HELP` itself and does not pass them on.** It refuses later messages to a person who replied `STOP`, and Sphericon learns of the opt-out only when AWS refuses the next message.

To get these replies, choose [**Enable self-managed opt-out**](https://docs.aws.amazon.com/sms-voice/latest/userguide/opt-out-list-self-managed.html) on the **Opt-out list** tab. AWS then neither answers them nor stops messages to the person. Sphericon records the opt-out from a reply that is just `STOP` and sends that person no more marketing texts. Answering `STOP` and `HELP` is then up to you.

## If something fails

- **The account is reported as being in the sandbox.** Request production access in this region.
- **Accepted messages never show a delivery result.** Check that the sender names the configuration set, that its event destination is the topic, and that the subscription is confirmed with raw message delivery off.
