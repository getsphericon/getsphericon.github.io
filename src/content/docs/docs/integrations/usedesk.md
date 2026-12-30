---
title: "Usedesk"
---

Connect a Usedesk account to import its clients and to start Automations when a client's ticket is opened or
closed.

Only accounts in the Usedesk cloud can be connected, not a self-hosted Usedesk.

## Connect

1. In Usedesk, open **Каналы → Добавить канал → API** and give the channel a name. Leave **Redirect URL** empty
   for now and save the channel.
2. Copy the channel's **секретный ключ** (secret key). It reads and changes your clients and tickets, so keep it
   secret.
3. In Sphericon, open **Settings → Integrations → Add integration → Usedesk**. Choose **Add connection**, give the
   account a name and paste the key into **Secret key**.

An account that has neither clients nor groups of agents yet cannot be connected: add one of them first.

## What is imported

| In Usedesk | In Sphericon                                           |
| ---------- | ------------------------------------------------------ |
| Email      | The email of the Contact                               |
| Phone      | The phone                                              |
| Name       | The first word as the first name, the rest as the last |

Open the connection. Under **Data sync**, open **Clients**, choose the fields, then **Save import settings** and
**Start import**. A client with neither an email address nor a phone number is skipped: the import shows how many
records it skipped and why the last one was.

Usedesk does not tell which clients changed, so run the import again to get later changes.

Usedesk keeps a phone number without its plus. A number of Russia, Kazakhstan, Belarus, Ukraine, Moldova, Armenia,
Azerbaijan, Georgia, Kyrgyzstan, Tajikistan, Turkmenistan or Uzbekistan is recognised by its country code. Any other
number is left out.

## Marketing consent

Usedesk records no marketing consent. Sphericon imports everyone, so you can use them in segments, and sends
marketing email only to people whose consent is recorded.

## Ticket events

Usedesk does not let Sphericon create this webhook, so set it up by hand:

1. In Usedesk, open the API channel and copy its **ID приложения** (application ID).
2. In Sphericon, open the connection. Under **Direct callbacks**, choose the pencil beside **Receiving address**,
   paste the ID into **Application ID** and save. Copy the **Receiving address**. Some Usedesk accounts send their
   events with the secret key in its place: if no events arrive, enter that key here.
3. In Usedesk, paste the address into the channel's **Redirect URL** and turn on **JSON запрос**. Without it
   Sphericon cannot read the events.
4. Choose the channels to follow. Under **Отслеживание запросов**, turn on the events of a new ticket and of a
   changed ticket, and save.

| Event           | When                                                                               |
| --------------- | ---------------------------------------------------------------------------------- |
| `Ticket Opened` | A client's ticket is created                                                       |
| `Ticket Closed` | A client's ticket becomes **Выполнен** or **Закрыт**; closing it again counts again |

Both carry `ticketId`. A ticket moved from **Выполнен** to **Закрыт** is closed once. The subject and the text of a
ticket are never kept.

An event is about the ticket's client, by email address, or by phone number when there is none. If no Contact has it,
the event creates one, without marketing consent. A client with no email address whose number is left out, as above,
records nothing.

An event also fills in what the Contact has no value of: the first and last name, and the city and country of the
client's address in Usedesk. It never replaces what is there. A country is recognised by its code, such as `KZ`, or by
its name in Russian or English; any other is left out. The import does not bring the city and the country.

An import does replace the names. Usedesk keeps a name as one text, so for clients saved with the last name first,
leave the first and last name out of the fields to import.

## Limits

- A ticket started by your team, a mailing, spam, a deleted or merged ticket, and a client marked as spam are not
  reported.
- Ratings of tickets are not imported.
