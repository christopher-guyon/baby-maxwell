# Baby Maxwell's baby shower

The invitation: **https://christopher-guyon.github.io/baby-maxwell/**

One page: the snow globe, the party details, the Babylist registry, a soft soundtrack with a mute button, and an RSVP form.
Replies go into a private Google Sheet. The parents get an email for every reply, and each guest gets a confirmation
with a private link to change their answer.

Plain HTML, CSS and JavaScript, hosted free on GitHub Pages. Nothing to install.

## 1. What is where

| File | What it is |
| --- | --- |
| `index.html` | The page. |
| `css/styles.css` | Colors, fonts and layout. |
| `js/config.js` | **The settings**: names, date and time, place, RSVP deadline, largest party, who guests text, and the RSVP address. |
| `js/main.js` | Fills in the words from `config.js`; the calendar and map links; the snow globe; the music. |
| `js/rsvp.js` | The RSVP form. |
| `assets/images/` | The globe layers, title script, QR code, icons and the link-preview picture (`share.jpg`). |
| `assets/audio/` | *Cradle of Warm Light*. It loads only after a guest taps the page. |
| `assets/fonts/` | Gelasio, used only on phones without Georgia (most Android phones). Free license: `OFL.txt`. |
| `assets/baby-shower.ics` | The calendar file behind *Add to calendar*. |
| `.nojekyll` | Tells GitHub Pages to publish the files exactly as they are. |
| `backend/Code.gs` | The part that saves replies and sends the emails. It runs inside the Google Sheet. **It is kept off GitHub** (see `.gitignore`); the copy lives in this folder on your computer. |

**Public or private?** Everything on GitHub is public, so nothing private goes there. Guest replies live only in the
Google Sheet. The parents' email addresses and the key that signs the private links live only in the script's
Script Properties. The page asks search engines not to list it.

## 2. Before you send the link

Some details are still the ones from the first draft. Replace them with the real ones:

- the phone number **(507) 555-0142** and **Emma**, who guests text with questions
- the address **123 Evergreen Lane**
- the RSVP deadline **January 23**

The easiest way: tell Claude the real details. It changes every place they appear (`js/config.js`, `index.html`,
`assets/baby-shower.ics`, `backend/Code.gs`) and publishes the update. To do it yourself, change `js/config.js`
and the `CONFIG` block at the top of `backend/Code.gs`, then ask Claude to update the calendar file and the
link-preview text.

## 3. How changes go live

Every change pushed to the `main` branch is live in about a minute. Claude can make the change and push it for you.
On GitHub you can also edit a file in the browser (pencil icon) and commit it to `main`.

## 4. Preview on your computer

Run `python -m http.server 5510` in this folder and open http://localhost:5510/. While the RSVP address is empty,
replies sent from your own computer aren't saved; the page says so.

## 5. Turn on RSVPs (about 15 minutes, in your Google account)

1. **Make the Sheet.** Go to https://sheets.new, signed in to the Google account that should own the replies.
   Name it *Baby Maxwell RSVPs*.
2. **Add the script.** In the Sheet: **Extensions → Apps Script**. Delete what's in the editor, paste everything from
   `backend/Code.gs`, and press **Ctrl+S**. Name the project *Baby Maxwell RSVP*.
3. **Set up the tabs.** In the toolbar, pick **setup** from the function list and press **Run**.
   Google asks for permission: **Review permissions** → your account → *Google hasn't verified this app* →
   **Advanced** → **Go to Baby Maxwell RSVP (unsafe)** → **Allow**. This warning shows for every personal script.
   The script can open only this one Sheet and send email as you.
   The Sheet now has three tabs, **Dashboard**, **RSVPs** and **Guest List**, and an **RSVP tools** menu
   (reload the Sheet if you don't see the menu).
4. **Who gets the notices.** In the Sheet: **RSVP tools → Set parent notification emails…** and type Erika's and
   Chris's addresses, separated by a comma. Until then, notices go only to you.
5. **Put it online.** In Apps Script: **Deploy → New deployment** → gear icon → **Web app**.
   *Execute as:* **Me**. *Who has access:* **Anyone**. Press **Deploy**, then copy the **Web app URL** (it ends in `/exec`).
   "Anyone" lets guests' phones send a reply; it does not open the Sheet to anyone.
6. **Connect the page.** Send the `/exec` address to Claude and ask it to connect the RSVP form, or paste it
   between the quotes of `rsvpEndpoint` in `js/config.js` yourself and publish.
7. **Test it** (section 7), then delete the test rows.
8. **Share the Sheet with Erika:** **Share** → her email → *Editor*. Leave *General access* on *Restricted*.

**When `Code.gs` changes later:** paste the new version, save, then **Deploy → Manage deployments** → pencil icon →
*Version:* **New version** → **Deploy**. The `/exec` address stays the same.

## 6. Invitations and personal links (optional)

The **Guest List** tab tracks who hasn't replied yet.

1. Type one invited household per row in **Household** (like *The Johnson family*). Add their **Email** if you know it.
2. **RSVP tools → Fill in missing invitation IDs** gives each household a short code.
3. The **Personal link** column now has a link for each household. When they reply through it, or with the email
   on their row, their **Status** fills in by itself.

The **Dashboard** counts invitations sent, households responded, confirmed attendees, declined households,
households awaiting a response, the response percentage and dietary restrictions reported.

## 7. Test before you send the link

Use your own email addresses. After each step, look at the **RSVPs** tab, the **Dashboard** and your inbox.

1. **New reply:** *Joyfully accept*, 2 attending, one guest name. You see the thank-you and a burst of snow. One row
   appears; you get the confirmation and the parent notice (*Baby Maxwell RSVP — Your Name (2 attending)*).
   Dashboard: 1 responded, 2 confirmed.
2. **Update:** open **View or change your RSVP** in the confirmation. The form opens filled in, titled
   *Update your RSVP*. Change to *Regretfully decline* and save. The same row changes to Declined, 0; you get
   *Baby Maxwell RSVP updated — Your Name (declined)*. Dashboard: 0 confirmed, 1 declined.
3. **Duplicate:** on another phone or browser, reply again with the same email. The page says you've already
   replied and emails the private link again. Still one row.
4. **Decline:** reply with a second email and *Regretfully decline*. You see *Thank you for letting us know.*
   The row shows Declined, 0.
5. **Headcount:** add three households to the Guest List and reply once through one household's personal link.
   Its Status changes; the Dashboard shows 2 awaiting and 33%.
6. Delete the test rows on **RSVPs** and the Guest List. (RSVP numbers keep counting up; that's on purpose, so an old
   link can never open someone else's reply.)

## 8. Good to know

- **Email limit:** a personal Google account can send emails to about 100 people a day from a script. Each reply
  uses 1 + the number of parent addresses (3 with two parents), so about 30 replies a day. Past that, replies are
  still saved; only the emails are skipped.
- **Music** starts with the guest's first tap, because phones and browsers block sound until then. The button in the
  top corner mutes it, and the page remembers.
- **Editing replies by hand** in the RSVPs tab is fine. Don't rename or reorder its columns.
- **Safety built in:** each reply is saved once even if a guest taps twice or their connection drops; replies are
  saved one at a time; a hidden spam trap and rate limits stop robots; text that looks like a spreadsheet formula
  is stored as plain text; private links are signed and can't be guessed.

**If something goes wrong**

- *"Online RSVP isn't set up yet"*: the `rsvpEndpoint` in `js/config.js` is empty.
- *"Sorry, your RSVP didn't go through"*: in Apps Script, open **Executions** to see the error. Check the deployment
  is a **Web app** with access **Anyone**.
- *No emails:* check spam, **RSVP tools → Send a test notification email**, and **Executions** for errors.
