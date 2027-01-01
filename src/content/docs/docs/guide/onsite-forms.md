---
title: "On-site forms and banners"
---

An on-site form is something Sphericon shows on your own website. There are two types:

- A **form** asks the visitor for an answer, such as an email address.
- A **banner** only tells them something, such as a sale or a new course. It has no fields.

Both are made, published and measured on the **On-site** page. Your site needs the
[tracker](/docs/guide/tracking#add-the-tracker), and nothing else is installed for each form. To
connect a cookie or consent banner of your own, see
[Connect a consent banner](/docs/guide/tracker-consent).

## Formats

| Format       | Where it shows                                  | Form | Banner |
| ------------ | ----------------------------------------------- | ---- | ------ |
| **Popup**    | Over the page, which waits until it is closed   | Yes  | No     |
| **Slide-in** | In the bottom right corner                      | Yes  | Yes    |
| **Bar**      | Across the top of the window                    | Yes  | Yes    |
| **Embedded** | Inside the page, in an element you reserve      | Yes  | Yes    |

The format is chosen when you add the form and cannot be changed later.

## Add a banner

1. Open **On-site** and choose **Add on-site form**.
2. Under **What to show**, choose **Banner**, then a **Format** and a name. An embedded one also asks
   for a [placement name](#embedded-forms-and-banners).
3. In the editor, change the heading and the link button, and add text or an image if you need them.
   The button needs a full address that starts with `http://` or `https://`. The colors come from your
   **Brand kit**, as it was when you added the banner.
4. Set the [display rules](#choose-when-and-where-it-shows) and choose **Save draft**.
5. [Preview](#preview-a-draft) the draft on your site, then choose **Publish**.

A visitor can always close a banner: it gets a **Close** button even when you add none. A banner that
you give a field, a checkbox or a submit button becomes a form, with the rules of one.

## Add a form

Choose **Form** under **What to show**. The editor opens with two steps. The **capture step** needs one
email field and one submit button, and can also hold a first name field and a checkbox that allows
engagement tracking. The **thank-you step** shows after the visitor submits, and needs some content.

Filling in a form does not show whose address it is. So each submit sends your **confirmation email**, and the
person gets marketing email after pressing its link. Ask for that on the thank-you step: the **Check your inbox**
block is made for it. Until the confirmation email is set up on a verified sending domain, in the workspace settings,
a form is not published. Both hold while marketing email goes only to
[verified addresses](/docs/guide/verified-address), which is the default.

## Choose when and where it shows

Open **Display rules** in the editor.

**How it opens.** A popup, a slide-in or a bar opens **Automatically**, when the visitor clicks an
element that matches a CSS selector, or when your site's code asks for it. Automatic opening can wait
for a delay, a scroll depth, an event on the page or exit intent (on a desktop only). The first of them
that happens opens it; with none set, it opens at once. On a phone, a popup first shows as a small tab
that opens it, unless you turn on **Open directly on phones**. An event on the page counts only for a
visitor with [tracker consent](/docs/guide/tracker-consent).

To open one from your site's code, choose **From the site code** and send its ID, the number at the end
of its page's address in the app:

```js
window.dispatchEvent(new CustomEvent('sphericon:show-form', { detail: 'FORM_ID' }))
```

**Conditions.** All that you set must hold: the page's URL, the device, the pages seen in this visit, a
new or returning visitor, and the referrer and UTM values the visit began with. The conditions about the
visit apply only to visitors with tracker consent; for the others they are skipped.

**Audience.** A new banner is shown to **Everyone**, and a new form to **Anonymous Visitors**, so that
people you already know are not asked again. **Known Contacts** needs tracker consent.

**Schedule.** Set a start and an end to show it for a limited time, such as the days of a sale.

**Show again after dismissal.** After a visitor closes it, it returns after a number of days (7 unless
you change it), on the next visit, or never. A form that the visitor submitted does not return. Without
tracker consent, both are remembered only until the visitor closes the browser tab.

**On-site priority.** When several could show at once, the one with the higher priority wins, and on a
tie the one published last. A page view shows at most one popup or slide-in and one bar, so a bar can
stand beside a popup.

## Embedded forms and banners

Reserve an element on your page and give it a placement name:

```html
<div data-sphericon-placement="newsletter"></div>
```

Enter the same name, here `newsletter`, as the **Placement name** of the form or banner. The name
belongs to the place and not to one form: to show another one there, publish it with the same placement
name, and your site stays as it is. If several share a placement, the
[on-site priority](#choose-when-and-where-it-shows) picks one.

An embedded form or banner cannot be published without a placement name.

## Preview a draft

Save the draft, choose **Preview saved draft** and enter the address of a page that has the tracker. The
link opens that page with the draft on it and works for 30 minutes. A preview ignores the display rules,
sends nothing and is not counted. It shows an embedded form as a popup.

To look at a published one the same way, add `?sph_form=FORM_ID` to the address of the page.

## Publish and stop

Only owners and admins can publish. Your site picks up a published version, or a later change, within
about a minute, without a new snippet. Edits to a published form stay a draft until you publish again.

**Deactivate** stops showing it, and **Publish** brings it back. **Archive** also takes it off the list;
the **Archived** filter shows it again.

## Read the results

The form's page shows the last 30 days in the workspace's time zone:

- **For both types:** views, closes and URL clicks, which are clicks on a link button.
- **For a form only:** submits, submit rate, new contacts, email confirmations and spam.

Views, closes and clicks are counted only for visitors with tracker consent, so the real numbers can be
higher.

On the **On-site** page, filter the list by **Type** to see only banners or only forms, and sort it by
**On-site priority** to see which one goes first.
