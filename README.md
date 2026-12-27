# Baby Maxwell: the July celebration

The page: **https://christopher-guyon.github.io/baby-maxwell/**

One page: the garden globe, the July celebration, the Babylist registry and where to send gifts, a soft soundtrack with
a mute button, and an RSVP form.
Each reply is one person: whether they hope to come, their name, and an optional email and note. Replies go into a
private Google Sheet and the parents get an email for every reply. Guests who give an email get a confirmation with a
private link to change their answer; the others are told to text Erika.

Plain HTML, CSS and JavaScript, hosted free on GitHub Pages. Nothing to install.

## 1. What is where

| File | What it is |
| --- | --- |
| `index.html` | The page. |
| `css/styles.css` | Colors, fonts and layout. |
| `js/config.js` | **The settings**: names, date and time, place, who guests text, and the RSVP address. |
| `js/main.js` | Fills in the words from `config.js`; the calendar and map links; the garden globe; the music. |
| `js/rsvp.js` | The RSVP form. |
| `assets/images/` | The globe layers, the registry's QR code (it shows only on a printed page), icons and the link-preview picture (`share.jpg`). |
| `assets/audio/` | *Cradle of Warm Light*. It loads only after a guest taps the page. Its fade-in is part of the file (section 8). |
| `assets/fonts/` | Gelasio, used only on phones without Georgia (most Android phones). Free license: `OFL.txt`. |
| `assets/baby-maxwell.ics` | The calendar file behind *Add to calendar*. |
| `.nojekyll` | Tells GitHub Pages to publish the files exactly as they are. |
| `backend/Code.gs` | The part that saves replies and sends the emails. It runs inside the Google Sheet. **It is kept off GitHub** (see `.gitignore`); the copy lives in this folder on your computer. |
| `originals/` | Your full-size picture files, before they were made smaller for the page. Kept off GitHub. |

**Public or private?** Everything on GitHub is public, so nothing private goes there. Guest replies live only in the
Google Sheet. The parents' email addresses live only in `backend/Code.gs` (on your computer and in the Sheet's
script), and the key that signs the private links only in the script's Script Properties. The page asks search
engines not to list it. The gift address and the address of the July celebration are on the page, so
they are public like the rest of it.

## 2. Before you send the link

1. Check that the live RSVP script is the newest one (section 5, *When `Code.gs` changes later*). An old copy's
   emails give guests old details.
2. Send yourself a test reply (section 7).
3. Share the Sheet with Erika (section 5, step 7).

**If the date, time or place changes,** tell Claude. These change together:

- `js/config.js`: `eventStart`, `eventEnd`, `venueName` and `venueAddress`.
- `index.html`: the description, the link preview, and the first card: the same words, and the *Directions* link.
- `assets/baby-maxwell.ics`: the start, the end and the place. Keep the `UID` and raise `SEQUENCE` by one, so a calendar
  that already has the event can update it instead of adding a second one.
- `backend/Code.gs`: `EVENT_START`, `EVENT_END` and the venue. Then put it online (section 5).

Who guests text is in `js/config.js` and at the bottom of `index.html`. The gift address is only in `index.html`.

## 3. How changes go live

Every change pushed to the `main` branch is live in about a minute. Claude can make the change and push it for you.
On GitHub you can also edit a file in the browser (pencil icon) and commit it to `main`.

## 4. Preview on your computer

Run `python3 -m http.server 5510 --bind 127.0.0.1` in this folder and open http://localhost:5510/. The RSVP form there sends replies to
the real Sheet, so delete any test replies afterwards.

## 5. Turn on RSVPs (about 15 minutes, in your Google account)

1. **Make the Sheet.** Go to https://sheets.new, signed in to the Google account that should own the replies.
   Name it *Baby Maxwell RSVPs*.
2. **Add the script.** In the Sheet: **Extensions → Apps Script**. Delete what's in the editor, paste everything from
   `backend/Code.gs`, and save (**⌘S**, or **Ctrl+S** on Windows). Name the project *Baby Maxwell RSVP*.
3. **Set up the tabs.** In the toolbar, pick **setup** from the function list and press **Run**.
   Google asks for permission: **Review permissions** → your account → *Google hasn't verified this app* →
   **Advanced** → **Go to Baby Maxwell RSVP (unsafe)** → **Allow**. This warning shows for every personal script.
   The script can open only this one Sheet and send email as you.
   The Sheet now has three tabs, **Dashboard**, **RSVPs** and **Guest List**, and an **RSVP tools** menu
   (reload the Sheet if you don't see the menu).
   The email for every RSVP goes to Erika and Chris: their addresses are already in the script. To change them:
   **RSVP tools → Set parent notification emails…**
4. **Put it online.** In Apps Script: **Deploy → New deployment** → gear icon → **Web app**.
   *Execute as:* **Me**. *Who has access:* **Anyone**. Press **Deploy**, then copy the **Web app URL** (it ends in `/exec`).
   "Anyone" lets guests' phones send a reply; it does not open the Sheet to anyone.
5. **Connect the page.** Send the `/exec` address to Claude and ask it to connect the RSVP form, or paste it
   between the quotes of `rsvpEndpoint` in `js/config.js` yourself and publish.
6. **Test it** (section 7), then delete the test rows.
7. **Share the Sheet with Erika:** **Share** → her email → *Editor*. Leave *General access* on *Restricted*.

**When `Code.gs` changes later:** paste the new version, save, then **Deploy → Manage deployments** → pencil icon →
*Version:* **New version** → **Deploy**. The `/exec` address stays the same. (**New deployment** makes a new address
instead; then `rsvpEndpoint` in `js/config.js` has to change too.) To check which copy is live, open the `/exec`
address in a browser: it shows the `version` written near the top of `Code.gs`.

## 6. Invitations and personal links (optional)

The **Guest List** tab tracks who hasn't replied yet.

1. Type one invited household per row in **Household** (like *The Johnson family*). Add their **Email** if you know it.
2. **RSVP tools → Fill in missing invitation IDs** gives each household a short code.
3. The **Personal link** column now has a link for each household. When they reply through it, or with the email
   on their row, their **Status** fills in by itself.

The **Dashboard** counts invitations sent, replies received, guests hoping to come (one per reply), those who can't,
households awaiting a response and the response percentage.

## 7. Test before you send the link

Use your own email addresses. After each step, look at the **RSVPs** tab, the **Dashboard** and your inbox.

1. **New reply:** *I hope to be there* with your email. You see the thank-you, a burst of petals and *Add to calendar*.
   One row appears; you get the confirmation and the parent notice (*Baby Maxwell RSVP — Your Name (hopes to come)*).
   Dashboard: 1 reply, 1 hoping to come.
2. **Update:** open **View or change your RSVP** in the confirmation. The form opens filled in, titled
   *Update your RSVP*. Change to *I can’t make it* and save. The same row changes to Declined; you get
   *Baby Maxwell RSVP updated — Your Name (can’t make it)*. Dashboard: 0 hoping to come, 1 can’t make it.
3. **Duplicate:** on another phone or browser, reply again with the same email. The page says you've already
   replied and emails the private link again. Still one row.
4. **No email:** reply with another name and *I can’t make it*. You see *Thank you for letting us
   know.* and a line to text Erika if anything changes. A second row appears; only the parent notice is sent.
5. **Headcount:** add three households to the Guest List and reply once through one household's personal link.
   Its Status changes; the Dashboard shows 2 awaiting and 33%.
6. Delete the test rows on **RSVPs** and the Guest List. (RSVP numbers keep counting up; that's on purpose, so an old
   link can never open someone else's reply.)

## 8. Good to know

- **Email limit:** a personal Google account can send emails to about 100 people a day from a script. Each reply
  uses up to 3 (the guest, if they gave an email, and the two parents), so about 30 replies a day. Past that,
  replies are still saved; only the emails are skipped.
- **Music** starts with the guest's first tap, because phones and browsers block sound until then. The button in the
  top corner mutes it, and the page remembers. iPhones ignore a volume set by a page, so the two-second fade-in and the
  soft level (60% of the original) are built into the song file. A new song needs the same treatment: ask Claude.
- **Tilt:** on phones and tablets the scene in the globe turns as the phone tilts, the light on the glass slides the
  other way, and the petals drift downhill. iPhones and iPads ask permission first, the first time a guest taps the
  globe (*Allow*). Android doesn't ask.
- **Sending an RSVP takes a few seconds:** Google saves the reply and sends the emails before the page hears back.
  The page wakes the script up as soon as a guest starts the form, so it's ready by the time they press Send.
- **Editing replies by hand** in the RSVPs tab is fine. Don't rename or reorder its columns. Three columns from the
  first version of the form (party size, guest names, dietary) stay hidden on purpose, so nothing else moves.
- **Safety built in:** each reply is saved once even if a guest taps twice or their connection drops; replies are
  saved one at a time; a hidden spam trap and rate limits stop robots; text that looks like a spreadsheet formula
  is stored as plain text; private links are signed and can't be guessed.

**If something goes wrong**

- *"Online RSVP isn't set up yet"*: the `rsvpEndpoint` in `js/config.js` is empty.
- *"Sorry, your RSVP didn't go through"*: in Apps Script, open **Executions** to see the error. Check the deployment
  is a **Web app** with access **Anyone**.
- *No emails:* check spam, **RSVP tools → Send a test notification email**, and **Executions** for errors.
