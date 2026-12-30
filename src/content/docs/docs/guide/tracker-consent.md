---
title: "Connect a consent banner"
---

In your Workspace, open **Settings → Data sources → Website** and, under **Consent**, turn on
**Require visitor consent before tracking**.
Your banner records the visitor's choice and reports it to the browser tracker on every page.
Tracking waits for a grant. On-site forms that need no personalization can still display and
accept submissions.

Leave the [installation snippet](/docs/guide/tracking#add-the-tracker) on the page so
the tracker can load these forms. Configure your banner to control Tracker consent through the
SDK. If your banner blocks the script or the Form host, the forms cannot load.

## Report the visitor's choice

| State | Effect |
| --- | --- |
| `pending` | The choice is unknown. The tracker leaves any existing Visitor cookie, saved events and saved visit untouched and unread. |
| `granted` | The tracker can use the Visitor cookie, send events and Identify calls, and record visits. |
| `denied` | Tracking stops. The tracker clears its Visitor cookie, for every subdomain of the site, and this address's unsent events and saved visit, and tells other open tabs on this address for the same Workspace. If the visitor grants again, tracking starts with a new Visitor. Events already sent stay in the Workspace. |

With the switch on, the Workspace defaults to `pending`. With it off, the default is `granted`.
An explicit choice from the site takes precedence. Your site or banner must persist the visitor's
choice, restore it on every full page load, and report changes, including refusals and withdrawals.
Apply your site's policy for Global Privacy Control (GPC) and Do Not Track (DNT) before reporting
a grant. The tracker relies on the choice you send. Tracker consent and consent to receive marketing
messages are separate.

Put the following helper in an inline script or load it before the installation snippet and the
banner callbacks. It uses the public command queue, which accepts commands before the async
tracker arrives. Each time the choice changes to `granted`, the helper records the page the
visitor is on at that moment. If your site already records that page view when consent takes
effect, omit the helper's page-view call to avoid counting it twice.

```js
window._spq = window._spq || []

let lastTrackerChoice

function reportTrackerChoice(choice) {
  window._spq.push(['setTrackerConsent', choice])

  if (choice === 'granted' && lastTrackerChoice !== 'granted') {
    window._spq.push(['track', 'page.view', {
      path: location.pathname,
      url: location.href,
      title: document.title,
      referrer: document.referrer,
      locale: navigator.language,
    }])
  }

  lastTrackerChoice = choice
}
```

During startup the SDK briefly holds eligible commands in page memory while it loads the
Workspace policy. It drops those commands if startup times out or the policy and the choice at
the time of each call did not allow them. Calls made while waiting for the visitor are discarded.
After a grant, send the current page view as shown above and track new activity from that point
forward.

While the page is visible, the tracker reads the Workspace policy again about once a minute. Calls
made under a grant while it waits for the answer, or in a hidden tab, are held in page memory, at
most 100 of them. They are sent once the new answer still permits tracking, each event with the time
of its call. A withdrawal or a full page load drops them.

## Visits and consent

The tracker records the [start of a visit](/docs/guide/tracking#visits) only with a grant. Before it, nothing of
the visit is sent or stored. The entry page's address and referrer, already without anything but the campaign
parameters of the query, are held in page memory.

- **A grant on the same page**, or after moves inside a single-page app, sends the visit of the entry page as it
  was, dated when that page opened. It is also kept if your consent tool reloads the page before any visit was
  recorded in that browser.
- **A move to another page that loads anew** forgets the entry. A grant there records that page, with the page of
  your site before it as the referrer and without the first page's campaign parameters.
- **A refusal** removes the saved visit, `sph_visit_<collect key>` in `localStorage`. The refused time is not sent
  later: if the visitor grants again, the visit counts from that grant.

## Cookiebot

Map Cookiebot's statistics category to Tracker consent if that category covers your Sphericon
tracking. Register before Cookiebot loads to receive its ready event with the saved choice.
Handle accept and decline events as well so the same callback handles changes. If Cookiebot
has already loaded, read its current state immediately.

```js
function syncCookiebotChoice() {
  const banner = window.Cookiebot
  if (!banner) return

  reportTrackerChoice(
    !banner.hasResponse ? 'pending' : banner.consent.statistics ? 'granted' : 'denied',
  )
}

window.addEventListener('CookiebotOnConsentReady', syncCookiebotChoice)
window.addEventListener('CookiebotOnAccept', syncCookiebotChoice)
window.addEventListener('CookiebotOnDecline', syncCookiebotChoice)
syncCookiebotChoice()
```

[Cookiebot API and browser events](https://www.cookiebot.com/en/developer/)

## OneTrust

Register before the OneTrust script so you receive `OneTrustGroupsUpdated` on startup and after
preference changes. Replace `C0002` with the group your OneTrust configuration uses for Sphericon
tracking, and configure the group to require a visitor choice. Use your banner's choice status
to distinguish refusal from an unanswered banner. Grant only after a choice is recorded and
the group is active.

```js
function syncOneTrustChoice(activeGroups) {
  if (!window.OneTrust?.IsAlertBoxClosed?.()) {
    reportTrackerChoice('pending')
    return
  }

  reportTrackerChoice(activeGroups.includes('C0002') ? 'granted' : 'denied')
}

window.addEventListener('OneTrustGroupsUpdated', (event) => syncOneTrustChoice(event.detail))
if (window.OnetrustActiveGroups) {
  syncOneTrustChoice(window.OnetrustActiveGroups.split(','))
}
```

[OneTrust browser events](https://developer.onetrust.com/onetrust/docs/javascript-events-guide)

## Google Consent Mode

Use the consent banner's analytics choice for both systems. For example, if your own banner
already calls `gtag('consent', 'update', …)`, add the Sphericon call to the same callback.
Restore the saved choice with that callback and call it again on changes. Set Google's consent
defaults separately as prescribed by your Google tag setup.

```js
function publishAnalyticsChoice(choice) {
  if (choice !== 'pending') {
    gtag('consent', 'update', { analytics_storage: choice })
  }
  reportTrackerChoice(choice)
}
```

If your consent platform or Tag Manager template already updates Google Consent Mode, connect
`reportTrackerChoice` to the banner's own read and change callbacks. Sphericon receives its choice
through its SDK.

[Google Consent Mode setup](https://developers.google.com/tag-platform/security/guides/consent)

## Custom banner

For a banner you build yourself, save the choice when the visitor answers. This example assumes
the banner has already applied the site's privacy-signal policy.

```js
const consentKey = 'site-analytics-choice'
const saved = localStorage.getItem(consentKey)
reportTrackerChoice(saved === 'granted' || saved === 'denied' ? saved : 'pending')

// Call this from the banner's accept, refuse and withdrawal handlers.
function saveAnalyticsChoice(allowed) {
  const choice = allowed ? 'granted' : 'denied'
  localStorage.setItem(consentKey, choice)
  reportTrackerChoice(choice)
}
```

## Read and subscribe with the module

With the [browser SDK module](/docs/sdk/analytics/), use `setTrackerConsent` in place of the
queue command. To display the effective tracker state, subscribe with
`onTrackerConsentChange` and read the current value with `getTrackerConsent`. The listener
receives changes, including changes to the effective Workspace default. Use the returned
function when your UI unmounts.

```js
import { getTrackerConsent, onTrackerConsentChange } from '@sphericon/analytics'

function observeTrackerConsent(renderConsentState) {
  const unsubscribe = onTrackerConsentChange(renderConsentState)
  renderConsentState(getTrackerConsent())
  return unsubscribe
}
```
