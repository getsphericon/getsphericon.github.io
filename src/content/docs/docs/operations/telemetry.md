---
title: "Telemetry and the Release check"
---

An Instance talks to the outside world on two channels
([ADR 0032](https://github.com/getsphericon/sphericon/blob/main/docs/adr/0032-instance-telemetry-report-and-release-check.md)).
This page says exactly what each one does, how to turn it off and how to see what would be sent.

| Channel          | What it does                                                                | Sends data about your Instance |
| ---------------- | --------------------------------------------------------------------------- | ------------------------------ |
| Telemetry report | Sends the project one anonymous report a day.                               | Yes, the fields listed below.  |
| Release check    | Asks GitHub once a day for the newest stable release, for an update banner. | No.                            |

Both are on by default on a self-hosted Instance. Refusing the report does not hide the update banner: a self-hoster who
declines telemetry still learns about a security release.

## The Telemetry report

Once a day the Instance sends one JSON document to `https://telemetry.getsphericon.com`. The
receiver stores no source address. The report carries:

- **Identity of the Instance:** a random `instanceId` stored in your database and derived from
  nothing, and a `schemaVersion`.
- **The build:** `appVersion`, `edition` (`core` or `ee`), `os`, `arch` and the deploy shape
  (`binary`, `container`, `kubernetes` or `unknown`).
- **The environment:** the Postgres major version, the configured locale (`en`) and
  `instanceAgeDays`, the whole days since the first start.
- **Order-of-magnitude counts:** `workspaces`, identified `contacts` (erased ones excluded) and
  `emailsSent30d`. A count is a bucket (`0`, `1-9`, `10-99`, `100-999`, `1000-9999`, `10000-99999`,
  `100000-999999`, `1000000+`), never an exact number.
- **Usage flags:** whether a Broadcast was sent in the last 30 days (`usedBroadcasts30d`), an
  Automation is active (`automationsActive`), the tracker recorded a visit in the last 30 days
  (`usedTracker30d`), an external API token was used in the last 30 days (`usedExternalApi30d`) and
  a webhook endpoint is configured (`webhooksConfigured`).
- **`integrationKinds`:** which sending Integrations are in use (`smtp`, `ses`), each at most once.

The [report schema](/docs/operations/telemetry-schema) is the contract: it lists every field, and every report an
Instance builds is checked against it. A new field is a schema change documented in the same commit.

### When it is sent

The Instance checks every hour whether a report is due and sends at most one a day. Each Instance
reports at its own fixed time of day, 0 to 6 hours after midnight UTC, derived from its Instance
id, so Instances that started together do not all report in the same minute. The first report
waits until a Staff member has seen the one-time notice in the Staff console and then until
that offset has passed. A send has a five-second timeout and no retry queue: a failed send is logged
at debug level and the next hourly check is the retry. It never affects boot, readiness or health.

Nothing is sent from a development or test environment or from a build that
is not a release (a prerelease or a development build).

## The Release check

Once a day, and at start, the Instance does one `GET` of the public GitHub Releases `latest`
(prereleases are excluded). It sends nothing about your Instance: no id, no version, no counts. If
a newer stable release exists, every Workspace Owner sees an update banner and the log
shows a line pointing to `sphericon upgrade --check`. An unreachable GitHub changes nothing. A
build that is not a release never asks.

## The switches

| Setting                         | Effect                                                                                                                                                                 |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `SPHERICON_MODE`                | `selfhosted` (the default) enables automatic Release checks and leaves the report to the Staff console. `saas` disables both. |
| `SPHERICON_DO_NOT_TRACK`        | `1` turns off the report and automatic Release checks and locks the console's report switch. |
| The Staff console's switch      | Staff can turn the report on or off on a self-hosted Instance unless the environment locks the setting. The report is on by default. |

`SPHERICON_MODE` and `SPHERICON_DO_NOT_TRACK` are in the [configuration reference](/docs/configuration).
When the environment locks the report setting, the console shows which setting controls it.
You can still check for a release manually with `sphericon upgrade --check`.

When upgrading a deployment that sets `DO_NOT_TRACK`, rename the variable to `SPHERICON_DO_NOT_TRACK`.

## What is never sent

No name, domain, email address, host name, error text,
licence key, Contact, message content or exact number. Nothing identifies a Workspace or a person.
The Instance id is random and cannot be tied to you. A database cloned from another Instance (a
staging copy) shares its id.

## Preview the report

In the Staff console a Staff member can open "Preview the report": the body exactly as the Instance
would send it now, built by the code that sends it. It works whether or not sending is on, and
opening it sends nothing.
