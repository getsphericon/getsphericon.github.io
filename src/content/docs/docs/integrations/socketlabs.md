---
title: "SocketLabs"
---

Send email through SocketLabs over SMTP and receive delivery and complaint reports.

## Find the SMTP credentials

1. In SocketLabs, select your server or subaccount and open **Configuration → Key Manager**.
2. Under [**SMTP Credentials**](https://help.socketlabs.com/docs/finding-your-smtp-credentials), copy the address, the username and the password. Your portal password or an API key does not work in their place.

If you do not see **Configuration**, your SocketLabs user lacks the permission for it.

## Turn off SocketLabs' tracking

Open **Configuration → Advanced Authentication**. In **Engagement Tracking**, turn off **Automatic Tracking** and the tracking of unsubscribes, for each tracking domain. Sphericon tracks opens, clicks and unsubscribes itself.

## Connect

In **Settings → Sending providers**, choose **Add provider** and then **SocketLabs**. Enter the account's access, choose
**Next**, enter the first sender and choose **Connect**. If SocketLabs is already marked **Connected**, its card
opens its page: choose **Add account** there.

| Field         | What to enter                                                                                                            |
| ------------- | ------------------------------------------------------------------------------------------------------------------------ |
| SMTP server   | Under **Advanced settings**. The address shown with the credentials: `smtp.socketlabs.com`, or `smtp-cx.socketlabs.com`. |
| SMTP port     | Under **Advanced settings**. `587`; if your network blocks it, use `2525`, or `465` for TLS from the start.              |
| SMTP username | The username from the same place.                                                                                        |
| SMTP password | The password from the same place.                                                                                        |

The sender is a **From address** you may send from in SocketLabs, with an optional **From name**. Send a test email to an inbox you control with **Send a test email** on the account's page.

## Connect delivery reports

1. In Sphericon, open your account. In your sender's **Delivery notifications** section, copy the **Hook URL**: the app shows it only until you save.
2. In SocketLabs, open **Configuration → Event Webhooks** for the same server or subaccount and add a webhook with the hook URL. Select the delivered, deferred, failed and complaint [events](https://help.socketlabs.com/docs/event-webhooks-events). Copy the webhook's **Secret Key**.
3. In Sphericon, choose the pencil beside **Inbound adapter**, pick `socketlabs`, enter it as **Webhook secret key** and **Save**.
4. In SocketLabs, [validate the webhook](https://help.socketlabs.com/docs/event-webhooks-authentication-and-access). Do it after you saved the key.
5. Send a test email and check for a delivery report.

## If something fails

- **Authentication fails (535).** Check that the server address, the username and the password come from the same **SMTP Credentials**.
- **The webhook does not validate.** Check that the hook URL is complete, that your public URL has HTTPS with a valid certificate, and that the Secret Key is saved in Sphericon.
