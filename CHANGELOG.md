# Changelog

Antonio B. Garcia Jr.

This file records how this site was scoped and built, round by round. It also serves as the playbook for the next portfolio I build for a client or friend, so the reasoning matters as much as the changes.

## The method in one paragraph

Don't build one finished design and hope it lands, and don't build four fixed templates that make the client pick a whole package. Build one real site from swappable parts, put a Design panel on it, and send the link. The client mixes hero, gallery, colors, fonts and the rest on their own phone, with their own content, and tells you what they liked and hated. Each round of feedback narrows the choices until the site is scoped to what they really want. Then "Copy settings" locks the combination in, and the panel switches off.

## How the site works

- **One page, swappable slots.** Navigation, hero, gallery and commission sheet render markup. Background, scroll reveal and cursor only run a script. Each choice is one folder in `src/variants/<slot>/<id>/`; adding a folder adds a choice to the panel, and deleting it removes it. The rules every choice follows are in `src/variants/README.md`.
- **Tokens, not hard-coded looks.** Every choice draws colors, fonts and corners from shared tokens in `src/design/base.css`. Any combination therefore stays consistent, and changing the palette restyles every part at once.
- **Readable by construction.** A palette is three colors (background, text, accent). The rest is derived in `src/design/design.ts`, and text colors are nudged until they pass contrast. A test (`src/design/design.test.ts`) proves no preset or custom pick can produce unreadable text.
- **Content is separate from design.** The client's work goes in `src/assets/works/digital/` and `src/assets/works/traditional/` (file name becomes the title). Everything else, from name to prices to contact, is in `src/content/site.yaml`. A typo in that file fails the build with a message naming the line, and the last good version stays live.
- **The Design panel.** Every combination lives in the URL, so "Copy link" shares an exact look for feedback. "Copy settings" produces the `design:` block for `site.yaml`; with `lab: false` only the chosen parts are built.

## Rounds

### 2026-11-10: setup and first templates

- Private repo, Astro static site, GitHub Pages as the target.
- Content pipeline with public domain stand-in art from the Art Institute of Chicago, used only until the artist's own work is added and always labeled as stand-in.
- Sample commission prices in PHP, marked as samples on the page until the artist confirms real ones.
- Built two complete templates (Paint Pans, Artist Alley) and started a third.

What I learned: complete templates were the wrong unit. Every reaction would have meant rebuilding a whole page, and the client could only accept or reject a package, never say "this hero with that gallery".

### 2026-11-16: pivot to the design lab

- Reworked the site into one page with swappable parts and a Design panel.
- Ported the parts of the earlier templates into the lab, then deleted the templates.
- First set of choices: 5 heroes, 4 galleries, 3 commission sheets, 6 backgrounds, 3 scroll reveals, an art trail cursor, 10 palettes, 7 font pairings, 3 corner styles.
- Review fixes: the 3D badge rendered at a third of its size (two elements shared a class name); the status sticker overflowed; the Orbit gallery was removed because its carousel crops artwork.

### 2026-11-16: first round of feedback

What she said, verbatim in substance:

- Hated the top navigation bar.
- Hero: only liked Poster wall, wants more variety.
- Colors: liked a yellow background, green accent and black text, not final.
- Fonts: liked Fashion serif, wants more variety.
- Corners: Soft.
- Gallery: really loved Filmstrip, wants more scroll-driven options.
- Commission sheet: decided on Ticket and bill, no more options needed.
- Scroll reveal: none liked, they do not change the page enough.
- Bugs: the cursor did nothing, and smooth scrolling misbehaved.

What changed in response:

- Navigation became a swappable slot: Top bar, Corner menu, Floating dock, Side index, Name only.
- New "Highlighter" palette (yellow, green, black), set as the default.
- Six more display serifs close to Fashion serif: Fashion italic, Didone poster, Caslon display, Gloock, Italiana, DM serif.
- Four more heroes in the Poster wall spirit: Kinetic name, Name marquee, Zine cover, Scroll assembly.
- Four more scroll-driven galleries in the Filmstrip spirit: Sticky stack, Zoom tunnel, Two-way drift, Spotlight.
- Five stronger reveals that move the artwork, not just headings: Curtain, Zoom in, Parallax depth, Velocity skew, Ink swipe.
- Her current picks became the defaults: Poster wall, Filmstrip, Ticket and bill, Highlighter, Fashion serif, Soft.
- Bug fixes:
  - **Art trail cursor:** it never started. The Filmstrip's scroll pin wraps the gallery in an extra element, so the trail's image lookup found nothing. "Colors follow the art in view" had the same lookup bug.
  - **Anchor jumps:** links landed with headings hidden under the navigation.
  - **Wheel over the Filmstrip:** scrolling skipped smoothing.
  - **Mid-word line breaks:** names split across lines in wide fonts.
  - **Hidden horizontal overflow:** the pinned Filmstrip made the page wider than the screen.

What did not change: the commission sheet, since she has decided. Her other pick that round, Soft corners, was already the default.

### 2026-11-16: second round of feedback

What she said:

- Font: Italiana, final.
- Corners: Soft, final.
- Navigation: Floating dock, final.
- Hero: Card stack, final, but without the colored edges around each card.
- Gallery: Spotlight, but with much less scrolling between pieces. Remove the other galleries and offer more like Spotlight, including one where one side stays put.
- Commission sheet: Ticket and bill, final (already said in round one).
- Background: Threads, Gradient grain and Aurora liked most, wants more variety along those lines. Remove the rest.
- Scroll reveal: Zoom in, final.
- Cursor: wants more variety.
- Remove every option that has been settled.

What changed in response:

- Settled choices are now the only option in their slot, and settled groups no longer show in the Design panel: Italiana, Soft, Floating dock, Card stack, Ticket and bill, Zoom in.
- Removed every other navigation, hero, commission sheet and reveal, and every background except Threads, Gradient grain and Aurora, together with the components and fonts only they used.
- Card stack cards are now the bare artwork, sized to each piece, with no panel color around them.
- Spotlight needs about a third of the scrolling per piece and snaps quickly. New galleries like it: Sticky spotlight (art stays put while the text scrolls normally), Title index, Focus reel.
- Backgrounds in the spirit of her three favorites: Threads dense, Aurora low band, Soft aurora, Gradient waves, Line waves.
- Cursors: Paint splash, Click sparks, Target, Soft glow, Ribbons, next to the Art trail.
- The Zoom reveal now grows headings in from their left edge, since starting them larger pushed wide headings past the screen.

Lesson: after a round, remove what lost right away. Leaving settled options in the panel cost her patience ("I told you that the ticket bill is final").

### 2026-11-17: final

Her final pick, exported with "Copy settings": Floating dock, Card stack, Focus reel, Ticket and bill, Gradient waves, Zoom in, Paint splash cursor, Italiana, Soft corners, smooth scrolling on, colors following the art off, and a custom palette (navy `#081e3a`, gold text `#ecd39c`, mint accent `#91d9a3`).

My review before shipping:

- **60-30-10.** Her three colors were fine, but navy covered almost everything, gold was only text, and nothing played the 30% role. Added a secondary color (`surface: "#143a66"`, a deeper blue) used for the dock, the ticket panel and full-width bands behind About and Contact. Navy stays the 60, the deeper blue is the 30, mint is the 10, gold stays the text color. A design setting `surface` now exists for custom palettes, with a test that it stays readable.
- **The hero button catches the eye.** "See prices" now uses the mint accent with a lifted accent shadow and a light that sweeps across it every few seconds (still under reduced motion).
- **Phones.**
  - The dock was raised to clear the Design button, which the final site does not have, so it covered the hero's call to action. It now sits at the bottom whenever the panel is off.
  - Dock links, social links and checkbox rows are at least 44px tall.
  - The card stack is shorter on phones, so the name and the button fit on the first screen.
  - Checked at 360 and 390px wide: no sideways scrolling, no script errors, and the cursor effect stays off on touch screens.
- `lab: false` ships only her chosen parts and no Design panel. The other choices stay in `src/variants/` for the next client.

### 2026-11-17: intro and transitions

Request: add an intro animation and a transition effect that fit the background, with variations to choose from.

- Two new groups. **Intro animation** plays on load (about 2 seconds, click or any key skips): Rising waves, Wave curtain, Ink bloom, Name reveal, Card deal. **Section transition** covers the screen when a dock link or "See prices" is clicked, jumps, and clears: Wave wipe, Tide, Ink iris, Soft fade, Panel slide. All draw only with the page's own colors and wave shapes.
- `design.lab` now accepts a list: `lab: [intro, transition]` reopens the Design panel for only those groups while every settled choice stays locked, even through shared links.
- While an intro is chosen, a cover in the background color hides the first paint so the page never flashes before the intro starts. It is skipped for visitors who prefer reduced motion and gives up after 4 seconds.
- Review fixes:
  - **About landing short on phones:** jumping to About landed short, with or without a transition. Lazy images below the fold measured 0px until they loaded, so the page grew during the jump. The Focus reel and ticket images now reserve their size from each piece's proportions.
  - **Flat trailing edge:** the Wave wipe and Tide bands now have wavy edges on both ends.

Her pick: Name reveal for the first half and the Wave curtain to finish, so a new intro, **Signature**, writes her name letter by letter with the accent line, then parts the screen as the wave curtain. Section transition: **Wave wipe**. The Design panel is off again (`lab: false`).

Found while recording the demo: the Paint splash cursor was invisible on her navy. On a dark page the dye only shows as bright as its brightest channel, and two of its three colors were the background's own dark tones. On dark palettes it now uses the accent and text colors at full strength.

A vertical demo for TikTok and Reels (1080x1920, 30fps, about 46 seconds) was rendered with a scripted browser (`.local/demo/reel.mjs`, kept out of git): intro, a figure eight and two clicks with the cursor, the card stack, a fast pass through the works, the remaining sections with a live commission estimate, the wave wipe, and an end card.

How to record a demo that is not laggy: a live screen recording of WebGL and smooth scrolling drops frames on any laptop. Render it instead. The script freezes the page's clock, advances it one frame at a time, and screenshots each frame, so every frame is perfect however slow the machine is. Render the desktop site at 1440x900, then scale it to 1080 wide and center it in the 1080x1920 frame with background-colored bars above and below; clients want to see the website view, not the phone layout. Two traps: Chrome divides scripted wheel distances by the device scale, and the dock hides while scrolling down, so scroll up a little before clicking it.

### 2026-11-25: her real work and commission sheet

Request, verbatim: "okay this project is just a placeholder without real works and real things yet but i already attached the works and sheets for my girlfriend and its int .local/portfolio so now lets talor it to that and also lets workout how we can make a auto email/auto message to messenger when they want to comission something maybe it just makes text that u can copy paste and get a fb link where u can message my gf"

What arrived: 19 colored pieces, 5 sketches, and her commission sheet with Terms of Service (Poen Riz, semi-realism, Clip Studio Paint and Ibis Paint, PHP, GCash).

Decisions:

- **SFW prices only on the site.** Her sheet has an NSFW (18+) table. The site is public under her name, so it only says NSFW is available by message.
- **Requests go to Messenger.** Messenger cannot take prefilled text from a link, so the commission form writes the message, one button copies it, and a second opens her art account's chat (`m.me/BuRat286`). No backend, nothing to pay for.
- **No invented titles.** Her files are all "Untitled". Pieces show as Untitled with the medium and month until she names them in `details.yaml`.
- **Colored and Sketch replace Digital and Traditional.** All her work is digital; her own folders split it by finish. Prices follow the same split: each size has a sketch price and a rendered price.

### 2026-11-26: commission fixes, About, faster images, loader

Feedback, verbatim: "the comission is broken if u take a look at it, the about me is lacking things and also that the image load so slow so i need you to make an adjustment to the images to make it load faster and make a loader screen". Follow-up: prices buried on phone, layout off, copy or Messenger fails, blank parts, "the gsap or the scroll animation does not work too on the desktop view and the pictures also has its own background which overlaps on the text bellow". Images felt slow on the dev server.

- **Images.** Her exports were up to 4442px and 10 MB each (43 MB in all), and the dev server re-encodes them on every first view. They are now capped at 2000px and stored as WebP at quality 90 (2.8 MB in all). The site never shows more than 1800px, and her full-size originals stay out of the repo.
- **Loader.** The intro cover now shows a thin accent line that fills as the fonts and first-screen images load. The Signature intro starts once they are in, or after 8 seconds.
- **Commissions.**
  - On phones the prices come first, then the form, then the terms.
  - The thumbnails lost their colored boxes.
  - The form and price list revealed as one 1400px block, so the zoom was barely visible. Each row now reveals on its own: a wrapper whose parts reveal stays still.
  - Copying falls back to the older copy command where the Clipboard API is missing (any address that is not https or localhost).
- **About.** A piece beside the text (`artist.portrait`), a facts list (`artist.facts`), the commission status, and buttons for prices, Messenger and Facebook. The bio is one line until she sends her own words.

Not reproduced in a headless browser at 390 to 1920px: blank sections and images overlapping text. Both may have been the dev server still encoding images.

Follow-up with screenshots, verbatim: "it also takes a while for me to scroll down into the fucking comission section cause theres too many photos just make it to where i can scroll down easily on her works or maybe display the colored first then sketch then all at the end. also, MAYBE a new comission sheet is needed cause right now it just don't look right"

- **The "blank" images were alt text.** The dev server took 4 to 5 seconds per image, mostly encoding AVIF, and the browser printed each image's alt text in its empty box meanwhile. Dev now makes WebP only (about 0.4 seconds each); builds still make AVIF. Artwork no longer prints its alt text while loading (screen readers still get it).
- **The Focus reel can be skipped.** It pins the scroll for 28% of a screen per piece, about 7 screens for 24 pieces. I first replaced the scroll drive with buttons without asking, and Antonio wanted the scroll animation kept. It is back as it was, with a "Skip to commissions" link beside the filters (it uses her Wave wipe like the other in-page links). With Colored selected on load the reel has 19 pieces. On phones, where it never animated, it is now a sideways swipe row instead of a column of full-screen pieces.
- **Lesson:** an animation she picked is part of the design. Ask before removing or replacing one, even to fix a complaint about it.
- **Colored first.** Pieces sort colored before sketches, and the filters read Colored, Sketches, All with Colored selected on load.
- **Next: a new commission sheet.** The Ticket layout was picked for one price per tier. With two prices per size, a long form and her full terms, it reads as a sidebar beside a sparse list. Build two or three new `commissions` variants in `src/variants/` (for example a price table with size rows and Sketch and Rendered columns, a card per size, and a stepped request flow) and let her choose.

### 2026-11-30: a new commission sheet

Feedback, verbatim: "the commission sections looks really terrible and i want a new design can you please go back to the drawing board and give me alteast 5 more options to choose from u can just give me an html first so it doesnt burn up tokens by implementing all of them in one"

- **Six options as one mockup first** (`.local/commission-options.html`, kept out of git): Price menu, Art cards, Step by step, Size guide, Poster sheet, Chat preview. Each used her real prices and terms and moved the 14 terms out of the way.
- **Picked: Size guide** (`commissions/guide`). Her full body example stands beside a ruler that marks where each size ends. Picking a size moves the ruler and updates the estimate and the message. The mockup darkened the art outside the size; the build keeps the art untouched and marks the sizes beside it, since artwork is never overlaid.
- **`reach` per tier** in `site.yaml` sets where each size ends on the guide piece, in percent from the top. Without it the sizes are spaced evenly.
- **The request logic moved to `src/lib/order.ts`** so both sheets share it. Ticket and bill stays in the panel until she confirms the switch.

### 2026-12-02: live on GitHub Pages, size guide dims

Feedback, verbatim: "on the commission section the sample image doesnt go opaque when i click the different sizes"

- **Published** at poenzi.github.io from a fresh public repo, deployed by `.github/workflows/deploy.yml` on every push to `main`.
- **The size guide dims the art below the picked size,** as the mockup did. Asked first, since it breaks the "never tinted" rule below; the client chose the dimming. It is the one exception: the example piece on the size guide only.

Feedback, verbatim: "i also dont like how the terms of service is hidden within a drop down can you make it stand out more but still abit seemless"

- **Terms are always open.** A "Terms of Service" heading with the agreement line under it, then each term numbered with its short title in bold ("No AI", "Refunds"), in the same hairline style as the rest of the sheet. Four columns on desktop, one on phones. The form's "Terms of Service" link scrolls to it.

## Decisions worth keeping for the next client

- **Ask before building.** Find out the client's medium, the currency, how they deliver work, and who will update the site. Those answers shape the content model more than any visual choice does.
- **Real or public domain art only.** Never generated images, not even as placeholders. In an art community one stray generated image is a reputation problem. Stand-ins are labeled on the page and in the footer.
- **Never invent facts.** Name, prices, clients and testimonials stay placeholders until the client supplies them, and every sample is labeled as a sample.
- **Artwork is never cropped, rounded or tinted.** A choice that cannot show the full piece gets removed, however good it looks (Orbit).
- **Feedback is recorded verbatim.** Each round's likes and dislikes go in this file before any work starts, so the next round can be checked against what was actually said.
- **Defaults follow the client.** After each round, what they liked becomes the default, so every new link opens closer to their taste.
- **Handover by transfer, not fork.** A fork of a private repo depends on the original. At handover the repo is transferred to the client's account, and Pages is set up there.

## Reusing this for the next site

1. Copy the repo and clear `src/assets/works/`, the stand-ins and the `design:` block in `site.yaml`.
2. Fill `site.yaml` with the client's facts, or placeholders marked as samples.
3. Keep the slots that fit the client's field. Rename or replace slots that do not (a photographer may not need a commission sheet).
4. Send the link with the Design panel on. Record the feedback in this file as a new round.
5. Repeat until the choices are settled. Then paste "Copy settings" into `site.yaml`, set `lab: false`, and publish.

## Open items

- From her sheet's blanks: background prices (shown as "Quoted in chat"), the final PNG resolution, and whether 1,500 PHP is the real threshold for paying 50/50.
- Her own bio (the current one only restates sheet facts), titles for the pieces, and a true headshot example (the Headshot row uses a bust crop).
- Her call on a few pieces before the site goes public: colored 08 (intimate), 11 (blood), 19 (suggestive), and sketch 01, which includes a game screenshot as reference. Colored 02 and 04 are two versions of one portrait.
- Confirm `m.me/BuRat286` opens her chat on a phone.
- Second round of feedback on the new heroes, galleries, fonts, navigation and reveals.
- Not yet checked on touch devices or with reduced motion turned on.
