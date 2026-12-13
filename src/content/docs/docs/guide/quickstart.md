---
title: "Quickstart"
---

This walks you from a new account to your first broadcast. The first two steps below, connecting a channel and
adding a contact, are the **Setup checklist** on the Overview of a new workspace.

:::tip[Need an instance?]
Use [Sphericon Cloud](/docs/guide/cloud), the hosted edition, or [run Sphericon yourself](/docs/self-hosting).
:::

## Create an account and a workspace

Open the app, register, and create a workspace. A workspace is where everything else lives.
You can invite teammates later from **Settings**.

On a self-hosted Instance, sign-up is open only until the first account exists: after that it is closed by default, and
new people join by invitation. A Staff member can open it again in the Staff console, see
[Signing up](/docs/guide/app#signing-up).

The Overview of a new workspace shows the **Setup checklist**: connect a channel and add a contact. A step turns done
by itself when the thing exists, so you can take them in either order. The checklist goes away once both are done.

## See an email before DNS

An aside, not one of the steps: you do not have to finish them to see Sphericon send. Open a broadcast, write something
and press **Send test**. While the workspace has no verified sending domain, the test goes out from
the Instance's own sender (the one that sends verification and password reset mail) and needs no
Integration. It has two limits:

- It goes only to your own address, the one you registered with. Any other address is refused.
- Its From is the platform's address, not your domain. The editor shows the address it used, so
  you know it is not what your contacts will see. It is not signed with your domain either.

It is capped per person and per workspace, so it is for looking at an email, not for sending one.
A test send is not a real send: it never shows in Live Events or the rates. On an instance with no outbound mail configured there is no such sender,
and the test is refused with that reason. Once a sending domain is verified, a test goes through
your Integration and your domain, to any address you name.

## The four steps

### 1. Connect an Integration

In **Settings → Channels → Email** choose **Add integration** and add an SMTP server or an SES-compatible service.
(**SMS** and **Telegram** have their own pages under **Channels**.) Credentials are stored
encrypted with your `SPHERICON_ENCRYPTION_KEY`.

### 2. Verify a sending domain

In **Settings → Domains** add a **sending domain** and publish the DKIM record Sphericon
shows you. Mail to contacts can only be sent from a verified domain: you can save an Integration first, but a broadcast
will not send or schedule, nor an automation publish, until its sender is on a verified domain. See
[Deliverability and consent](/docs/guide/deliverability).

DNS can take time, and nothing else waits for it. While the record has not propagated the domain
shows as waiting for DNS, and you can go on with the next steps and prepare your first broadcast.

### 3. Bring in contacts

Either [track your site or product](/docs/guide/tracking) so contacts appear as people identify
themselves, or create and import them through the [API](/docs/guide/api). One contact completes this step.

### 4. Send your first email

1. Create a template, or write the body directly in the broadcast.
2. Create a broadcast, set the sender and subject, and choose an audience. Optionally define a
   [segment](/docs/guide/segments) first and use it as the audience.
3. Send a test to yourself, then send it or schedule it. Sending to contacts needs a verified
   sending domain.

The broadcast report shows sent, opened, clicked and unsubscribed counts. Details are in
[Sending email](/docs/guide/sending).
