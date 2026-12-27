# Baby Maxwell: project handoff

For Claude and Codex. Codex loads this file by itself; `CLAUDE.md` points Claude here.
Read `README.md` next: it covers the files, the RSVP setup and the test checklist.
Keep this current: update **Where things stand** and **Open items** at the end of each working session.
The repo is public, so nothing private goes in here.

## The project

A one-page site for Erika and Chris's son Maxwell: a garden globe, an invitation to meet him in July, the registry,
music and an RSVP form. Plain HTML, CSS and JavaScript on GitHub Pages, with no build step. Replies go through Google
Apps Script into a private Google Sheet.

Live: https://christopher-guyon.github.io/baby-maxwell/

## The plan (Chris and Erika, December 27, 2026)

- One celebration, once Maxwell can make the trip: Saturday, July 10, 2027, 12–4 PM, at Erika's parents' home in
  Brownstown, Michigan. The reason the page gives is that they live out of state.
- That is the only plan the page gives. Leave earlier dates and drafts out of its wording.
- Gifts: people are asked to send them now, before he arrives in April, to the Minnesota address.
- Books instead of cards are for the July celebration, so they sit in the July card, not with the gifts. There is no
  raffle.
- RSVP: "I hope to be there" or "I can't make it", a name, and an optional email and note. No mobile number: the script
  can email guests for free, while texts would have to be sent by hand or through a paid service.
- The street address is on the page because Chris asked for it.

## Chris's rules

- **Ask before committing, pushing or publishing.** A push to `main` is live in about a minute.
- **No design changes without direction.** Don't rebuild what works: RSVP, registry, books instead of cards, artwork,
  animations.
- Never expose RSVP replies, credentials or guest information.
- No paid services and no unnecessary dependencies.
- Direction: a spring garden. Chris supplied the art on December 27, 2026, in place of "Baby, it's cold outside", then
  had its "Baby in Bloom" title taken off the page, the tab and the link picture. Soft French blue, premium
  typography, refined motion, mobile first, warm and personal, never like a template.
- Learned in December 2026: keep copy short and simple. One early build was rejected as over-engineered, another as
  one large block of information. Ask before adding features.
- Keep the cards consistent. Chris called a gifts card that mixed a tan box with centered text bad and inconsistent, so
  the July and gifts cards now share one row: drawing, words, button (`.row` in `css/styles.css`).

## Event details

| What | Value |
| --- | --- |
| When | Saturday, July 10, 2027, 12–4 PM (Michigan time) |
| Where | Erika's parents' home in Brownstown, Michigan (street address in `js/config.js`) |
| RSVP by | No deadline |
| Questions | Text Erika (number in `js/config.js`) |

The date, time and place are written in four files. README section 2 lists them: change them together, and put the
script online before the site. An old script emails guests old details.

**Calendar times carry Michigan's time zone** (`TZID=America/Detroit` in the file, `ctz` in the Google link). Don't store
them as UTC: iPhones then show the hours in GMT.

## Setting up on another Mac

1. Clone to `~/Developer/baby-maxwell`, outside Google Drive.
2. Copy in the three folders git ignores (`backend/`, `originals/`, `.claude/`) from the last Mac. The copies in Chris's
   Google Drive are older: don't use them.
3. Set the commit identity for this repo, so no private email address lands in the public history:

   ```
   git config user.name ChristopherGuyon
   git config user.email 342646433+christopher-guyon@users.noreply.github.com
   ```

4. Preview: `python3 -m http.server 5510 --bind 127.0.0.1`, then open http://localhost:5510/.

**The preview's RSVP form is the real one.** Sending it writes to the live Sheet and emails both parents, so never send
a test without telling Chris. To see the thank-you screen without sending anything, empty `rsvpEndpoint` in
`js/config.js` on your computer, and put it back before committing.

## RSVP script

- `backend/Code.gs` is the source. The live copy is pasted into the Apps Script project attached to the Sheet.
- To change it: raise `VERSION`, paste it in, then **Deploy → Manage deployments → edit → New version**. Never
  **New deployment**, which changes the address. Open the `/exec` address to confirm the version.
- Don't rename or reorder the columns on the RSVPs tab.
- Real replies start at RSVP-006. The first five were tests, and their rows are deleted.

## Where things stand (December 27, 2026)

- **The July version is live**, published December 27: the site, and RSVP script `2026-12-27.2` (version 3 at the same
  `/exec` address).
- **Chris is about to share the link with guests, so treat every new row in the Sheet as a real reply.** The Sheet was
  empty on December 27.
- The new script works in the live Sheet: it saved two test replies in about 3 seconds each, and Chris got the emails.
- Neither test gave an email, so the guest confirmation and its private link have only been tested against a stand-in
  Sheet, like lost connections and every other kind of reply.
- The live Sheet's Dashboard keeps its older title and labels until Chris runs **RSVP tools → Set up or repair the
  tabs** there. Its counts are right either way, and replies aren't touched.
- Measured: the alignment at 30 window sizes from 320 to 2560 px wide, and again with the Android font. iPhone Safari in
  the simulator, from the keyboard to the thank-you.
- Not tested: tilt and music on a real iPhone (the simulator can't play any MP3 in a web page), *Add to calendar* on a
  real Android phone, and whether *Directions* lands on the right house.
- The full-size spring art is in `originals/baby-in-bloom/`, with the title that came off the page.
- The Sheet isn't shared with Erika yet (README section 5, step 7). Chris does that.

## Open items

None of these is fixed. Each needs Chris's go-ahead.

1. **Couples are undercounted.** One reply counts as one guest, but the page never says so. "Jane and John Smith" counts
   as 1. If John reuses Jane's email he is told he already replied, and if he then follows the emailed private link, his
   reply replaces hers. Chris was offered a line on the form on December 27 and didn't pick it. (`showThanks` in
   `js/rsvp.js`; `earlier` and `headcount_` in `backend/Code.gs`)
2. **Small polish**
   - Letting go of a mouse drag cancels the globe's sideways swirl, because the click shakes it again (the two
     `globe` listeners after `paint` in `js/main.js`).
   - The paper tile's left and right edges don't match, which leaves a faint vertical line every 160 px
     (`assets/images/paper.webp`).
   - Buttons keep their hover look after a tap on phones. Wrap the hover styles in `@media (hover: hover)`.
   - Form field borders are faint: 1.6:1 contrast, where 3:1 is the usual minimum (`--edge` in `css/styles.css`).
