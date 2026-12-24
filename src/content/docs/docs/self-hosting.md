---
title: "Self-hosting Sphericon"
---

Sphericon is **one program and one database**: a Go binary (or Docker image) with the web app, the
tracker snippet and the migrations built in, and PostgreSQL. There is no Redis and no separate worker;
its keys and the pictures Members upload need somewhere to live besides the database: one directory, or an
object store for the pictures.

> Would rather not run it? [Sphericon Cloud](/docs/guide/cloud) is the hosted edition.

You need:

- A server or cluster that runs Docker, a plain binary or Kubernetes.
- **PostgreSQL 16 to 18** (the test suite runs on 18). `sphericon doctor` checks it.
- A domain with HTTPS for the public address, such as `https://mail.example.com`.
- A mail provider: any SMTP server, or an SES-compatible service (Amazon SES or another that implements the same API).

## Quick start

### Try it on your machine

With Docker Compose, which runs PostgreSQL, the migrations and the app together:

```sh
curl -fsSLO https://github.com/getsphericon/sphericon/releases/latest/download/compose.yaml
docker compose up -d
```

Open `http://localhost:3000` and create your account. Nothing has to be set: the first start makes the
encryption key and the session secret. `docker compose down --volumes` removes it all, the data included.

<a id="docker-compose-recommended"></a>

### Install on a server with Docker Compose

1. Point your domain, such as `mail.example.com`, at the server and open ports 80 and 443.
2. Download the file, as above, and put two lines into a file named `.env` beside it:

   ```sh
   SPHERICON_APP_URL=https://mail.example.com
   COMPOSE_PROFILES=https
   ```

   The second line runs [Caddy](https://caddyserver.com), which gets and renews the certificate. Leave it out when
   the server has a proxy already, and [point that proxy at port 3000](#https-and-reverse-proxy).
3. Start it: `docker compose up -d`.
4. Open your address and create your account right away: until then anyone who finds it can
   ([First run](#first-run)).
5. Back up the keys, apart from the database:

   ```sh
   docker compose exec sphericon sphericon keys
   ```

### Install on a server without Docker

A `.deb` for Debian and Ubuntu and an `.rpm` for RHEL and its relatives, for `amd64` and `arm64`, carry the program
and its systemd service. These steps use a PostgreSQL on the same server.

1. Install PostgreSQL and the package:

   ```sh
   sudo apt install postgresql
   curl -fsSLO https://github.com/getsphericon/sphericon/releases/latest/download/sphericon_linux_amd64.deb
   sudo dpkg -i sphericon_linux_amd64.deb
   ```

2. Make the database. The service reaches it over the local socket, so there is no password:

   ```sh
   sudo -u postgres createuser sphericon
   sudo -u postgres createdb -O sphericon sphericon
   ```

3. Set `SPHERICON_APP_URL=https://mail.example.com` in `/etc/sphericon/env`, and `SPHERICON_DATABASE_URL` there when
   the database is somewhere else. Then start the service:

   ```sh
   sudo systemctl enable --now sphericon
   ```

4. Put a [reverse proxy with HTTPS](#https-and-reverse-proxy) in front of port 3000 and create your account
   ([First run](#first-run)). [systemd](#systemd) has the backup of the keys and the upgrades.

### One binary

The [release archives](https://github.com/getsphericon/sphericon/releases) hold one program, for Linux and macOS. It needs
a database and a directory for its own files:

```sh
SPHERICON_DATABASE_URL=postgres://user:pass@localhost:5432/sphericon SPHERICON_DATA_DIR=./data ./sphericon
```

It makes the directory, its keys and the tables, and serves `http://localhost:3000`.

### Docker

You already have PostgreSQL somewhere.

1. Run the image. The `sphericon` volume holds the keys and the uploaded pictures, and the database is
   migrated on start:

   ```sh
   docker run -d --name sphericon -p 127.0.0.1:3000:3000 --stop-timeout 40 \
     -v sphericon:/var/lib/sphericon -e SPHERICON_DATA_DIR=/var/lib/sphericon \
     -e SPHERICON_DATABASE_URL="postgres://user:pass@db:5432/sphericon?sslmode=require" \
     -e SPHERICON_APP_URL="https://mail.example.com" \
     ghcr.io/getsphericon/sphericon:latest
   ```

   `--stop-timeout 40` gives sphericon time to hand its running jobs back to the queue on a stop:
   Docker kills a container 10 seconds after the stop signal by default, and a shutdown takes up to
   30. The Compose file, the packages and the Helm chart set the same 40 seconds.

2. Back up the keys: `docker exec sphericon sphericon keys`.
3. Put a [reverse proxy with HTTPS](#https-and-reverse-proxy) in front of port 3000. The command publishes it
   on `127.0.0.1` only, for a proxy on the same host; for one elsewhere, see
   [a proxy in another container or on another host](#a-proxy-in-another-container-or-on-another-host).
4. Go to [First run](#first-run).

### Kubernetes

1. Create a Secret with `SPHERICON_DATABASE_URL`, `SPHERICON_JWT_SECRET` and `SPHERICON_ENCRYPTION_KEY`:

   ```sh
   kubectl create secret generic sphericon-secrets \
     --from-literal=SPHERICON_DATABASE_URL="postgres://user:pass@host:5432/sphericon?sslmode=require" \
     --from-literal=SPHERICON_JWT_SECRET="$(openssl rand -hex 32)" \
     --from-literal=SPHERICON_ENCRYPTION_KEY="<sphericon genkey>"
   ```

2. Install the chart:

   ```sh
   helm install sphericon oci://ghcr.io/getsphericon/charts/sphericon \
     --set existingSecret=sphericon-secrets --set appUrl=https://mail.example.com
   ```

3. Expose the Service through your ingress with TLS, then go to [First run](#first-run). The
   [Kubernetes](#kubernetes-details) section below has the rest.

## First run

Sign-up follows the Mode ([ADR 0237](https://github.com/getsphericon/sphericon/blob/main/docs/adr/0237-sign-up-follows-the-mode-and-a-bot-check-guards-what-anyone-can-trigger.md)).
`SPHERICON_MODE` defaults to `selfhosted`, and on a `selfhosted` Instance sign-up is **open until
the first User exists and closed after it**. Until then anyone who reaches the Instance can register
and gets a Workspace of their own, so create your account right after the first start. Once there is a
User, a stranger can no longer sign up: the sign-up page says the Instance takes new people by
invitation only. A team joins a Workspace through an Invitation, and a sign-in provider (Google or
GitHub) admits an address on a verified Join domain whose Workspace has Domain join on; both work
whether sign-up is open or closed, and so does `sphericon user create-owner`.

To let people register on their own, a Staff member opens it in the Staff console, under
**Instance**, in the **Sign-up** card (the switch "Anyone can sign up"). The same switch closes
it again. An open `selfhosted` Instance creates verified users at once and sends no verification
mail, so anyone who can reach it can create an account with any address; keep it on a private
network or behind a firewall rule if that is not what you want, and consider the
[bot check](#bot-check-cloudflare-turnstile).

1. **Create the first owner.** Register in the app (sign-up is open while the Instance has no
   User), or on the server run

   ```sh
   sphericon user create-owner ada@example.com Ada Lovelace
   ```

   It creates a verified user and its first workspace and prints a one-time password; sign in with
   it and change it in your profile. The workspace is named "Personal".

2. **Create a Staff member** for the Instance's own settings (the Staff console, where the
   Telemetry report is switched and previewed): `sphericon staff create ops@example.com`, which
   prints a one-time password. The Staff console needs `SPHERICON_STAFF_JWT_SECRET` (see the
   [Configuration reference](/docs/configuration)). Nobody needs a Staff member to use the product, but
   opening sign-up again later is done there.

Then run `sphericon doctor` (in Docker: `docker exec sphericon sphericon doctor`). It checks the
database, `SPHERICON_APP_URL` and your mail setup and says what to fix
([Diagnosing with doctor](/docs/operations/doctor)). Finish in the app with the
[Quickstart](/docs/guide/quickstart): connect a mail provider, verify a sending domain, send your first email.

---

## In detail

Everything below is reference for the steps above. Read what you need.

## Bot check (Cloudflare Turnstile)

Three public requests create a User or make the Instance mail an address the caller may not own:
sign-up, the verification resend and the password recovery request. Sphericon can guard them with
[Cloudflare Turnstile](https://developers.cloudflare.com/turnstile/), on any Instance whatever its
sign-up setting. Create a Turnstile widget in your Cloudflare account and set both keys:

| Variable                        | What to put there                                                    |
| ------------------------------- | -------------------------------------------------------------------- |
| `SPHERICON_TURNSTILE_SITE_KEY`  | The widget's site key, public: the three pages render the widget with it. |
| `SPHERICON_TURNSTILE_SECRET_KEY`| The widget's secret key, with which the server verifies each token.  |

Both empty (the default) leaves the check off and nothing is sent to Cloudflare; one without the other
stops the start. With both set, the server verifies every guarded request with Turnstile before it
does anything, and refuses the request when Turnstile says no **or does not answer**, so an outage at
Cloudflare asks people to try again rather than letting a script through. Login, the second factor and
passkeys take no bot check, nor does a sign-up through a sign-in provider. Turnstile receives the
visitor's IP address and browser signals, so name Cloudflare in your privacy notice. Sign-up also has
a limit of its own per client address, `SPHERICON_RATE_LIMIT_SIGNUP_IP_PER_HOUR` (5 an hour by
default).

## Generate the keys

With `SPHERICON_DATA_DIR`, which the Compose file and the packages set, the first start makes both keys and
keeps them in `keys/` there; `sphericon keys` prints them for a backup. It makes them for a new database only. When the
directory is lost, the server refuses to start instead of making others: put the directory back, or set the
two variables from your backup.

Everywhere else, on Kubernetes above all, they are random values you create once and set:

```sh
openssl rand -hex 32          # SPHERICON_JWT_SECRET
docker run --rm ghcr.io/getsphericon/sphericon:latest genkey   # SPHERICON_ENCRYPTION_KEY (or: ./sphericon genkey)
```

Back up `SPHERICON_ENCRYPTION_KEY` with your database. It encrypts the stored SMTP and SES-compatible credentials, and
without it they cannot be read again. The first start ties the database to its key, and the server refuses to start
with another one ([when the key does not fit](/docs/operations/security#wrong-encryption-key)). Rotate it and `SPHERICON_JWT_SECRET` as described in [Security hardening](/docs/operations/security#rotating-secrets).

## Database migrations

Migrations are embedded in the binary. You apply them one of two ways:

- **Single replica:** set `SPHERICON_DB_AUTO_MIGRATE=true` and the binary migrates on startup. It is on by itself
  with `SPHERICON_DATA_DIR`.
- **Multiple replicas:** leave `SPHERICON_DB_AUTO_MIGRATE` off, so a heavy migration never runs
  under an orchestrator's liveness probe. Run the migration step once before rolling out the new
  version:

  ```sh
  ./sphericon migrate      # applies pending migrations and exits
  ```

  `migrate` has no time limit and takes a database lock, so two migrations started together run
  one after the other and the second finds nothing to do. `./sphericon migrate --status` prints the
  schema's current state, the newest state the binary knows and the pending migrations, and changes
  nothing. With auto-migrate on, a start waits for the lock and the run for at most
  `SPHERICON_DB_MIGRATE_TIMEOUT` and fails when it runs out.

  Use it as a pre-deploy job or a Kubernetes init container, then start the servers
  without `SPHERICON_DB_AUTO_MIGRATE`.

Before upgrading, take a database backup; see [Upgrading](/docs/operations/upgrading) for the
full procedure and [Backup and restore](/docs/operations/backup) for what to protect.

> The binary tracks applied migrations (via goose) in its own `goose_db_version` table.

## Docker and Compose

The image declares a `HEALTHCHECK` against `/healthz`, so `docker ps` reports `healthy`
once the process is serving.

The `compose.yaml` from the quick start runs Postgres (18, in a named volume), a one-shot `migrate` service
(`sphericon migrate`, exits 0) and the app, which starts only after Postgres is healthy and `migrate`
has succeeded. The app keeps the image's `HEALTHCHECK`. The keys and the uploaded pictures are on the volumes
`keys` and `uploads`, which you back up with the database. Mailpit is not included: configure an SMTP or
SES provider in the app.

Every setting of the [Configuration reference](/docs/configuration) goes into `.env`; the app reads the file as a
whole, and `compose.yaml` stays as you downloaded it. Put a value that contains `$` in single quotes. PostgreSQL
publishes no port and has a default password; to use your own, set `POSTGRES_PASSWORD` (letters and digits) before the first start.

Each release has its own `compose.yaml`, with its version inside. To upgrade, back up, download the new file
over the old one and run `docker compose up -d`: `migrate` runs first, and the app is recreated once it
succeeds. See [Upgrading](/docs/operations/upgrading#docker) for the Majors and refusals.

An installation made with an older file, which had `SPHERICON_VERSION` and both keys in `.env`: keep the keys and the
password there, remove `SPHERICON_VERSION`, and move what you added to the `environment` block into `.env`.

## systemd

The packages install a unit, a system user `sphericon`, the settings in `/etc/sphericon/env` and the data directory
`/var/lib/sphericon`. After a change of the settings run `sudo systemctl restart sphericon`; change the unit itself with
`sudo systemctl edit sphericon`.

A command of the program needs the same user and settings as the service:

```sh
sudo systemd-run --pipe --wait --quiet -p User=sphericon -p EnvironmentFile=/etc/sphericon/env sphericon keys
```

`keys` prints the keys for a backup; `doctor` and the other commands run the same way.

To upgrade a package, back up, download the new one and install it over the old (`sudo dpkg -i`, or `sudo rpm -U`). It keeps
your settings and restarts the service, which migrates the database on start. Removing the package keeps the settings
you changed and the data.

For the binary of a release archive, write the unit yourself, with a user and a settings file of your own:

```ini
# /etc/systemd/system/sphericon.service
[Unit]
Description=sphericon
After=network-online.target postgresql.service
Wants=network-online.target

[Service]
User=sphericon
EnvironmentFile=/etc/sphericon/env
ExecStart=/usr/local/bin/sphericon
StateDirectory=sphericon
Restart=on-failure
TimeoutStopSec=40
NoNewPrivileges=true

[Install]
WantedBy=multi-user.target
```

```ini
# /etc/sphericon/env, readable by root only
SPHERICON_DATABASE_URL=postgres://user:pass@host:5432/sphericon?sslmode=require
SPHERICON_DATA_DIR=/var/lib/sphericon
SPHERICON_APP_URL=https://mail.example.com
```

To upgrade this unit, run one command; there is no second unit file to install:

```sh
sudo /usr/local/bin/sphericon upgrade --restart
```

It reads this unit's `User` and `EnvironmentFile` with `systemctl show`, runs the new binary's
`migrate` as a transient unit with them (`systemd-run`) while the old binary keeps serving,
swaps `/usr/local/bin/sphericon` (the old one stays as `sphericon.old`) and runs
`systemctl restart sphericon`. It exits non-zero if the service is not active afterwards. A unit
with another name is passed as `--service <name>`. Without `--restart` it prints
`systemctl restart sphericon` and leaves that step to you. See [Upgrading](/docs/operations/upgrading)
for `--check`, `--version`, `--from` (offline) and what to do when a step refuses.

## Bounces, complaints and Suppression

Bounces and complaints are ingested only through an Integration's hook, read by an **Inbound adapter**:
`sns` or `eventPublishing` for Amazon SES, `postmark` or `mailgun`, and any of the four for an SMTP relay
([ADR 0254](https://github.com/getsphericon/sphericon/blob/main/docs/adr/0254-a-providers-inbound-callbacks-are-parsed-by-its-go-adapter.md)).
**Plain SMTP with no provider callback gets no Suppression**, so SMTP alone is for tests and small
volumes. The hook URL must be reachable from the provider, so serve the Instance over public HTTPS
(see below). Setup steps for each adapter are in
[Deliverability](/docs/guide/deliverability#bounces-and-complaints).

## HTTPS and reverse proxy

Sphericon speaks plain HTTP on `PORT`. Put a reverse proxy in front for TLS, and set `SPHERICON_APP_URL` to the
public `https://` origin: tracking pixels, click links, unsubscribe links and OAuth metadata are
built from it, so a wrong value breaks mail already sent. `sphericon doctor` checks that it is well formed, https
and reachable, and warns when it differs from the origin in recently sent mail
([Diagnosing with doctor](/docs/operations/doctor)).

Caddy gets and renews certificates by itself:

```txt
mail.example.com {
  reverse_proxy 127.0.0.1:3000
}
```

nginx:

```nginx
server {
  listen 443 ssl;
  server_name mail.example.com;
  # ssl_certificate / ssl_certificate_key ...

  client_max_body_size 1m;

  location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $remote_addr;
    proxy_set_header X-Forwarded-Proto $scheme;
  }
}
```

Do not expose `SPHERICON_METRICS_ADDR` through the proxy.

Sphericon reads a client's address (for the rate limits and the proof kept with a consent) from
`X-Forwarded-For` only when the connection comes from a trusted proxy,
`SPHERICON_TRUSTED_PROXY_CIDRS`: loopback and the private networks by default, so a proxy on the same
host, in a Docker network or in a cluster needs nothing. A proxy that connects from a public address
must be listed there, or every client looks like the proxy. A client with a public address that reaches port
3000 directly is never believed about its address. One that connects from a trusted range is believed, so let
nothing but the proxy reach that port. Such a client is one on your private network, or any client when the
container runtime shows the app its own private gateway address in place of the client's (Docker Desktop,
rootless Docker), which is why the Compose file and the `docker run` command publish the port on `127.0.0.1`
only. Use Docker Engine 28 or newer: an older one lets hosts on the same network segment reach such a port.

### A proxy in another container or on another host

A proxy in another container needs no published port. Attach it to the app's Docker network and point it at
`sphericon:3000`, then remove `ports` from `compose.yaml` (or `-p` from `docker run`):

- With the Compose file the network is `sphericon_default`; declare it as an external network in the proxy's
  Compose file.
- With `docker run`, create a network (`docker network create web`) and start both containers with
  `--network web`.

For a proxy on another host, publish the port on the interface the proxy connects to, such as
`10.0.0.5:3000:3000` in place of `127.0.0.1:3000:3000`, and let only the proxy reach it with a firewall in
front of the host (Docker's published ports bypass `ufw`). Set `SPHERICON_TRUSTED_PROXY_CIDRS` to the proxy's
address, such as `10.0.0.2/32`: in `.env` with Compose, or with `-e` on `docker run`.
This needs a runtime that shows the app the proxy's own address, as Docker Engine on Linux does; where the app
sees the runtime's gateway address instead, the proxy is not recognized and every client looks like the gateway.

### Tracking domains

A workspace can serve its mail's links and its tracker on a host of its own, such as `t.example.com`
(see [Tracking domain](/docs/guide/deliverability#tracking-domain)). The core never terminates TLS for those hosts:
your proxy does, and Sphericon only answers three questions ([ADR 0038](https://github.com/getsphericon/sphericon/blob/main/docs/adr/0038-tracking-domains-are-core-and-the-edge-is-not.md)).

1. Which edge host should customers CNAME to? Set `SPHERICON_TRACKING_CNAME_TARGET` (for example
   `edge.example.com`, a name that resolves to your proxy). Unset, the Tracking settings page shows no
tracking domain section and none can be set.
2. Which host did the request ask for? Your proxy sets the header named by
   `SPHERICON_TRACKING_HOST_HEADER` (for example `X-Forwarded-Host`) to the customer's host. It is
   believed only from a peer inside `SPHERICON_TRACKING_EDGE_CIDRS`, which defaults to loopback. When
   your proxy or ingress runs elsewhere (another container, a load balancer in your VPC), list its
   range explicitly, for example `SPHERICON_TRACKING_EDGE_CIDRS=172.18.0.0/16` for a Docker network or
   your VPC CIDR; keep it as narrow as the proxy's addresses, since any peer in it can set the host.
3. May a certificate be issued for this host? `GET /tls/ask?domain=<host>` on the internal listener
   (`SPHERICON_INTERNAL_ADDR`) answers 200 when the host is a workspace's Tracking domain whose CNAME is
   verified (a retired one included), 404 otherwise. It is on the internal listener only, so publish that port to the
   proxy and never through the public ingress.

Caddy's on-demand TLS fits directly: it asks the endpoint before it requests a certificate.

```txt
{
  on_demand_tls {
    ask http://127.0.0.1:3400/tls/ask
  }
}

# the Instance's own host: drop the header so nobody can forge a tracking host
mail.example.com {
  reverse_proxy 127.0.0.1:3000 {
    header_up -X-Forwarded-Host
  }
}

# every customer Tracking domain; the certificate is issued on the first request
https:// {
  tls {
    on_demand
  }
  reverse_proxy 127.0.0.1:3000 {
    header_up X-Forwarded-Host {host}
  }
}
```

with `SPHERICON_INTERNAL_ADDR=127.0.0.1:3400`, `SPHERICON_TRACKING_CNAME_TARGET=edge.example.com`
and `SPHERICON_TRACKING_HOST_HEADER=X-Forwarded-Host`. Point `edge.example.com` at the same machine.

A host goes `pending`, then `dns_verified` (CNAME correct, `ask` answers 200), then `serving`
(Sphericon fetched its own well-known path over HTTPS). A job rechecks every `dns_verified` and
`serving` host every 15 minutes. Until a workspace's current host is `serving`, and again if it
regresses, its mail uses `SPHERICON_LINK_URL` and its snippet `SPHERICON_TRACKER_URL`, each `SPHERICON_APP_URL` when unset. A host the
workspace replaced or removed after it served is retired: it keeps serving, and `ask` keeps answering
200, until its CNAME no longer points at the edge or the workspace forgets it. Only then is it reported
removed to the edge.

The external API can also live on its own host, such as `api.example.com`, if the proxy rewrites
`/*` to `/api/*` (`rewrite ^/(.*)$ /api/$1 break;` in nginx, `rewrite * /api{uri}` in Caddy). The
binary itself stays path-based.

### Hosts for links and for inbound addresses

Links in delivered mail and addresses pasted into a provider cannot be edited later. By default they are
on `SPHERICON_APP_URL`, the host your team signs in on. Two optional settings move them:

| Setting                | What is on it                                                                                       | Example                      |
| ---------------------- | --------------------------------------------------------------------------------------------------- | ---------------------------- |
| `SPHERICON_LINK_URL`   | Links and uploaded pictures in messages of a workspace whose own tracking domain is not `serving`   | `https://links.example.net`  |
| `SPHERICON_INGEST_URL` | `/hooks/` and `/sources/`, the addresses you give to providers, stores and data platforms           | `https://ingest.example.com` |

Choose them before the first real message. If other people send through your instance, put links on
another domain than the app's, not on a subdomain: a registrar can suspend a whole domain over one
sender's links, and every name under it stops.

Point both hosts at the same proxy and pass the `Host` header on, as for the app:

```
links.example.net, ingest.example.com {
  reverse_proxy 127.0.0.1:3000
}
```

- Each host serves its own paths and the health checks. The console is not served there.
- The root of the link host says what the address is and shows `SPHERICON_SUPPORT_EMAIL` for abuse
  reports, so set it too.
- Unsubscribe and confirmation pages still open on `SPHERICON_APP_URL`, so recipients must reach it.
- Addresses given out earlier on `SPHERICON_APP_URL` keep working.
- A host once used has to go on serving: see
  [a changed address](/docs/operations/doctor#a-changed-address).

## Backups and upgrades

All state is in PostgreSQL, so a backup is a database backup plus your `SPHERICON_ENCRYPTION_KEY`
(and the uploaded pictures, if you store them: see [Backup and restore](/docs/operations/backup)):

```sh
pg_dump --format=custom --file=sphericon-$(date +%F).dump "$SPHERICON_DATABASE_URL"
```

To upgrade, back up, then run the one command for how you run the Instance: `sphericon upgrade`
for a bare binary (`--restart` on systemd), `helm upgrade` on Kubernetes, `docker pull` and
recreate for the image. None of them stops a running Instance; see
[Upgrading](/docs/operations/upgrading) for each, the offline path and the refusals. Pin a version tag
rather than `latest` in production. Migrations only move forward, so to roll back restore the
backup taken before the upgrade.

Going to 0.11.0 or 0.12.0 has steps of its own: see
[Upgrade notes for 0.11.0 and 0.12.0](/docs/operations/upgrading#upgrade-notes-0110-0120).

### Upgrading to 0.8.0: plain ids

Every id is now the row's number: a Workspace is at `/workspaces/7/...` and a Broadcast at
`/workspaces/7/broadcasts/57`, and the API writes each id as a decimal string (`"57"`). The
8-character Workspace ids and the 22-character ids of other resources are refused. After the
upgrade:

- Bookmarks and links that carry an old id stop working; replace any stored id with the one the
  API now returns (list the resources again).
- `sphericon workspace suspend <id> <reason...>`, `sphericon workspace unsuspend <id>` and
  `sphericon events --workspace <id>` take the number.
- A link in a message sent before the upgrade (unsubscribe, confirmation, click tracking) carries
  the old ids and no longer resolves.

### Upgrading to the Workspace id release

Workspace slugs are gone (ADR 0043): every Workspace has an 8-character id, such as `k3Fz9aQ1`, and
it is the only address. The migration refuses to run until every Workspace has one, so upgrade
through the release that backfills the ids first if you skipped it. After the upgrade:

- Bookmarks and links that carry a slug stop working: a Workspace is now at `/workspaces/{id}/...`.
  The id never changes, not even when the Workspace is renamed.
- `sphericon workspace suspend <id> <reason...>` and `sphericon workspace unsuspend <id>` take the
  Workspace id, not the slug.
- A deleted Workspace stays restorable by its Owners for 30 days, then its data is erased and only a
  tombstone row remains.

## Kubernetes details

The chart lives in `charts/sphericon` and is published at every release as an OCI artifact,
`oci://ghcr.io/getsphericon/charts/sphericon`, with the chart version equal to the app version.
Create a Secret with `SPHERICON_DATABASE_URL`, `SPHERICON_JWT_SECRET` and `SPHERICON_ENCRYPTION_KEY` first and
pass its name as `existingSecret` (the chart refuses to render without it); the chart exports every key of
the Secret as an environment variable, so put any other secret variable, such as `SPHERICON_SMTP_PASS`, in
it too.

```sh
helm install sphericon oci://ghcr.io/getsphericon/charts/sphericon \
  --set existingSecret=sphericon-secrets --set appUrl=https://mail.example.com
helm upgrade sphericon oci://ghcr.io/getsphericon/charts/sphericon --reuse-values
```

Without `--version` Helm takes the latest release; name one to pin it.

The chart runs `sphericon migrate` as a pre-install and pre-upgrade hook Job and keeps
`SPHERICON_DB_AUTO_MIGRATE=false` on the Deployment, so a failed migration fails the release before a
pod is replaced. It sets `/healthz` as the liveness probe and `/readyz` as the readiness probe, runs
one replica by default (`replicaCount`; with more than one it adds a disruption budget), and leaves metrics off unless you set `metrics.enabled`
(`metrics.serviceMonitor.enabled` adds a Prometheus Operator ServiceMonitor that scrapes the
internal listener only). To deploy without the chart, a Deployment needs only the required settings (see the [Configuration reference](/docs/configuration))
and those two probes, with `sphericon migrate` as a pre-deploy Job.

Pictures Members upload to a Workspace's image library are stored where `blobUrl`
(`SPHERICON_BLOB_URL`) points; unset, upload is off and the editor takes a picture by its URL. With
more than one replica the app refuses to start unless `blobUrl` names storage every replica shares
(`s3://`, `gs://` or `azblob://`); a `file://` directory serves one replica only. See
`SPHERICON_BLOB_URL` and `SPHERICON_MEDIA_URL` in the [Configuration reference](/docs/configuration).

## Health checks

| Endpoint       | Purpose   | Behaviour                                                                               |
| -------------- | --------- | --------------------------------------------------------------------------------------- |
| `GET /healthz` | Liveness  | Always `200 {"status":"ok"}` while the process serves; touches no dependency.           |
| `GET /readyz`  | Readiness | Pings the database; `200` when reachable, `503` (`application/problem+json`) otherwise. |

Wire `/healthz` to liveness and `/readyz` to readiness probes (Kubernetes, load
balancers, the Docker `HEALTHCHECK`).

## Service credentials

A service can call the Staff surface without a human login, with a **Service credential**
(ADR 0026). It needs the `staff` license feature; without it nothing is served and the commands
refuse.

The service endpoints are served only by a separate internal listener, never on the public port.
It is off by default: set `SPHERICON_INTERNAL_ADDR` (`host:port`, for example `127.0.0.1:3400` or
`0.0.0.0:3400` in a container) to bind it, and publish that port only to the calling service, never
through the public ingress. An empty `SPHERICON_INTERNAL_ADDR` means no listener and no route for the endpoints
anywhere. Without the `staff` license the listener still serves `GET /tls/ask?domain=<host>` for the edge
(200 for a workspace's Tracking domain whose CNAME is verified, 404 otherwise), and `/service` is 404. An address using the same port as `PORT` or `SPHERICON_METRICS_ADDR`, a malformed one, or one already
in use fails startup. The endpoints live under `/service` on that listener.

A credential is created, rotated and revoked only from the command line; no endpoint can mint or
change one. It carries a name and one or more scopes (`usage:read`, `workspaces:read`,
`domains:read`, `holds:write`) and an optional expiry. Its value is shown once and only a hash is stored.

```sh
sphericon service-credential create --expires-in 8760h service-a usage:read,workspaces:read
sphericon service-credential rotate 7      # a second credential with the same name and scopes
sphericon service-credential revoke 7      # once the service has switched over
sphericon service-credential list service-a
```

A service may hold two active credentials at once, so a rotation needs no downtime. `list` shows each
credential's state, expiry and when it was last used. The service presents the value as
`Authorization: Bearer <value>`; a revoked or expired credential, and one used outside its scopes, is
refused. Every write made under a credential is recorded in the Audit log under its name. `GET
/service/identity` answers with the credential's own name, scopes and expiry.

## Prometheus metrics

Metrics are off by default and are never served on the public port. Set `SPHERICON_METRICS_ADDR` to
start a dedicated listener that serves `GET /metrics` (Prometheus exposition) and nothing
else. There is no token and no allowlist: the network boundary is the control (ADR 0018).

- Single host: `SPHERICON_METRICS_ADDR=127.0.0.1:9090` so only local scrapers can reach it.
- Container: `SPHERICON_METRICS_ADDR=0.0.0.0:9090`, and publish that port only to your Prometheus
  (a network policy or an internal network), never through the public ingress. An empty host (`:9090`) binds every interface, like
  the container form.

A `SPHERICON_METRICS_ADDR` using the same port as `PORT`, or a malformed value, fails startup, as does
a metrics address that is already in use. The Dockerfiles need no change (`EXPOSE 3000` and
the `HEALTHCHECK` stay). Scrape example:

```yaml
scrape_configs:
  - job_name: sphericon
    static_configs:
      - targets: ['sphericon:9090']
```

Pushing telemetry elsewhere (OTLP, stdout, several destinations at once) is configured in the file `OTEL_CONFIG_FILE` names; it is independent of the scrape endpoint, which stays served whatever the file says. The standard `OTEL_EXPORTER_OTLP_*` variables are not read: name the endpoint in the file (it can reference environment variables as `${VAR}`).

## Operations

Sizing, [backup and restore](/docs/operations/backup) and [upgrading](/docs/operations/upgrading)
(including PostgreSQL major upgrades) are covered in the [Operations](/docs/operations) section.
[Telemetry and the Release check](/docs/operations/telemetry) explains what the Instance sends,
how to preview the report, and how to turn off the report and automatic release checks with
`SPHERICON_DO_NOT_TRACK`.
