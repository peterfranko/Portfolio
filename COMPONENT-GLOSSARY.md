# Component glossary

One page: `index.html`, `style.css`, `main.js`, and `city.js` with its five maps in `cities/`. No build step, and nothing comes from another site: the typeface, Hanken Grotesk, is `hanken-grotesk.woff2`. Rebuilt 2027-01-01; the earlier designs are in git history.

## The idea

One pen. It signs, it stamps the five icons, it highlights, and it draws the cities. Each job appears twice, as a phrase in the paragraph and as a bar in the log, with the same icon and colour. Choosing either runs the highlighter through both, and at the end of the bar the ink spills out and runs through that city's real streets. Everything not chosen goes grey.

## Copy

- Every fact comes from Peter. Past tense, except for the first job: *building apps for Studio Spreza*, 2026–, which he added on 2027-01-01 with one link to the studio's home page. Nothing else about the studio belongs here: no app names, no teasers.
- The search description and the share card still lead with the Meta work.
- Cities live in the bars and stay out of the paragraph (Peter, 2027-01-01).
- After a copy change, check the line breaks at 320, 375, 402 and 1280 wide, in Safari and in Chrome, which break `text-wrap: pretty` differently. The `&nbsp;`s keep each sentence's opening with its verb, and stop "app." from standing alone in a bar of its own.

## Parts

| Name | What it is |
| --- | --- |
| `.sig` | The signature: two outline paths. While `.intro` is on, a mask of 26 pen strokes, in writing order, uncovers them. `--t` and `--d` are when each stroke starts and how long it takes. |
| `.say` | The paragraph. Its type size, `--size`, sets every other measure on the page. |
| `.job` | A phrase. `data-j` gives it its colour and ties it to its row. `.n` keeps the icon with its first word. |
| `.i` | An icon: solid ink on a 24-unit grid, with its cuts (`.gap`, `.dot`, `.tick`) painted in `--cut`, the colour of whatever is behind it. The named parts inside are what moves. |
| `.pen` | The highlighter in the paragraph: one bar per line, placed by `main.js`. `::before` is the wash; `::after` is the dab, which runs to the end when chosen. |
| `.log button` | A row, with the same two layers. These are the real controls: `aria-pressed` says what is held and `aria-describedby` reads the phrase. `data-city` names its map. |
| `.visit` | The studio's address. It comes up in the chosen bar, under the name on a phone and beside it from `45em`. It sits next to the button in the page, because a link can't go inside one. It waits for the ink, so the tap that chooses the bar can't open the site as well. On paper and without scripts it is always there. |
| `.place`, `time` | City and dates, both right aligned (Peter, 2027-01-01). From `45em` the first years line up, so an open date (2026–) leaves its second half blank. Stacked on a phone, side by side from `45em`, and under the name when very large type meets a narrow screen. |
| `.city` | The map: one WebGL canvas behind everything, drawn by `city.js`. |

## The grid

A line of the paragraph is one `--step` tall, and from `45em` (720px at the usual text size) so is a row in the log, so the page is one run of evenly spaced bars. Every measure is rounded to a whole pixel and `main.js` snaps the bars to the screen's own pixels. The column sits left of centre: the open side is where the city comes up.

- **A phone shows the whole page without scrolling**, links included, from 360×640 up. The links are the page's only action. Measured at 360×640, 375×632, 390×664, 393×659, 402×714 and 440×796: 22px or more under them. There the column is 18.2 times the type size, which sets the paragraph in nine lines. A tenth would push the links off.
- **From `45em` the column is 26 times the type size**: six lines, each at least 0.89 full, and two of them start on an icon. At 25 it is seven, and past 30 the last line is a stub.
- **Type follows the reader's own text size.** Sizes are in `rem`, and `--more` carries anything above the usual 16px. At double, type is 1.7 to 2 times larger with no sideways scroll. Breakpoints are in `em` so the layout gives way with it. `city.js` uses the same `45em`.

## The maps

- Real streets and shorelines from US Census TIGER/Line, which is public domain and needs no credit.
- Each point carries the moment the ink reaches it: the distance from the pin along the street network, with long streets and highways cheaper, so avenues run ahead. Water gets engraver's lines that step away from the shore.
- The pin is the right end of the chosen bar, or 70% along it on a phone. Pins are public places picked for the composition, and nothing on the page names them.
- Wet ink is strong, it dries faint, and then the map steps back. Between 0.9 and 2.6 seconds after the ink reaches a line, its strength falls to itself squared times `QUIET`: the shore keeps about a quarter and side streets about a tenth, so the city's outline stays and its grid recedes. Peter, 2027-01-01: keep the pulse, but the resting state "should be more quiet", then "even *more* quiet or subdued". Tune the rest with `QUIET`; the pulse runs on `LOOK` too, so changing that changes both.
- `LOOK` in `city.js` holds each line's width, dry strength and reach. `SPREAD` and `DRY` are the timing. Strengths came down 22% on 2027-01-01 (Peter: "a tad more faint"), and a phone takes a third more off, because there the words sit on top.
- On a phone the page covers most of its map, so the bars that are not chosen turn to tracing paper (`--film`): the same grey, with the streets running on underneath. That took the visible share of the map from about 30% to over 80%.
- A map that fails to load is forgotten, so choosing that job again asks for it again.
- The map only draws while something is changing. With Reduce Motion on nothing sweeps: the whole map fades in at its dry strength, then steps back at half the pace. Going straight to the quiet end would mean those visitors never really see the city. Without WebGL 2 there is no map and nothing else changes.

## Colour

- Each highlighter is the colour of its city: Brooklyn's Dodgers, New York's taxis, San Francisco's bridge, Menlo Park's oaks, the University of Washington's purple. `--tint` is the stroke, `--wash` its ghost, `--wet` and `--dry` the map's ink (hex, because `city.js` reads them).
- `--mid` is the contrast floor: at least 4.5:1 on `--paper`, on all five washes and on the two quiet greys, in both schemes. Lowest measured: 4.79 light, 5.69 dark. On a full highlighter the lettering is black in both schemes: at least 11.3 light, 9.4 dark, and 6.3 on a dab at rest in the dark.
- In the dark the highlighters stay bright, because a dark yellow is brown. Dark bars with bright lettering were tried and dropped (2027-01-01; Peter asked for whichever was more legible): lettering 6.3:1 against 9.4, and the chosen bar stood out from the page by 1.4:1 against 8.4. These are the lowest of the five colours. The stroke goes over the lettering with `mix-blend-mode: difference`, and the lettering takes the colour of the ink, so it turns black exactly as far as the stroke has run. That needs a solid `--wash` under the stroke, black while chosen.
- What is not chosen loses its dab as well as its colour.
- While a job is chosen, loose type carries an outline in `--paper`, so the map's lines break around the words the way they do on a printed map.
- These tokens are local to this site. Nothing here is shared with another project.

## Behaviour

- A mouse previews. A click or a tap holds. The same again, anywhere else, or Esc lets go. Keyboard focus previews, and Return holds.
- A press answers before it is over. While the finger or the button is down, `.down` soaks the ink in (`--soak`, and `--damp` for how much reaches the wash) and stamps the icon, in the phrase and its row together. Words stay at 6.5:1 or better. On a click the icon acts again, because the mouse may have lit the bar already.
- The typeface is preloaded and `font-display: block`: the words wait for it, so no other face flashes first. After three seconds Helvetica stands in.
- The opening lasts about two and a half seconds. `.intro` is set by a line in `<head>`, and `main.js` removes it when the animations finish. Set any later, the finished page would flash before it was drawn.
- Bars placed during the opening read the log's own animation clock (`--late`), so a slow typeface cannot put a phrase and its row out of step.
- Each icon acts out its word when chosen: the last tile turns into place and stays there, the teen grows up, one bubble types and the other replies, the check is signed, the cap is tossed. `.act` lets an act finish after the mouse has gone.
- Reduced motion drops the opening and every gesture. Without scripts each phrase carries its own highlight, the same rule paper uses, and nothing looks choosable.

## On paper

One page, Letter or A4, and the same from every window, light or dark. It is the page at rest: `beforeprint` lets go of a chosen job, and the map stays behind. Sizes are in points, because `vw` follows the window there, and 15.7 sets the same six lines on both papers even though Safari prints about 7% large. Phrases highlight themselves, because paper breaks the lines somewhere else. `data-paper` in the LinkedIn link finishes the word as an address. The dark rules say `screen and`, so they never reach paper.

## Traps

- `getClientRects()` can return an icon and the words beside it as two pieces of one line. `lines()` joins them; without it, bars double up.
- Helvetica Neue sets this copy within 0.1% of Hanken Grotesk's width, and Arial within 1%, so the fallback face only corrects heights. Measure again if the typeface changes.
- When a long press turns into a text selection, Safari on iPhone never ends it: no `pointerup`, no `pointercancel`. `selectionchange` ends the press instead, and a bar can't be selected by touch.
- A finger held past about half a second gets no `click` there either, so lifting it chooses. `hold()` ignores the click that follows a quicker tap, and the second half of a double click.
- In the dark the stroke is a difference, so anything that lightens the wash under it dims it. A chosen bar's wash stays black while pressed.
- The halo's `-webkit-text-stroke` goes on each link, never on `nav`: in Chromium a visited link fills an inherited stroke with its own text colour, and the word becomes a solid block (LinkedIn, 2027-01-01). Safari doesn't, and no test browser with an empty history shows it.
- Safari on iPhone clips the page above its toolbar, so the map fades out by `100svh` there. Without the fade it ends in a hard line.

## Files

| File | Made by |
| --- | --- |
| `cities/*.bin` | `python3 /Users/peter/Developer/Scripts/portfolio_cities.py FOLDER_OF_ZIPS`, or one map with `--only CITY`. Its first lines say which Census files it needs and how a `.bin` is packed. |
| `hanken-grotesk.woff2` | Google Fonts, Hanken Grotesk 3.013, the Latin file, unchanged. SIL Open Font License 1.1: keep the notice at the top of `style.css`. |
| Icons in `index.html` | Drawn by hand, straight into the page. Each appears twice, so change both. |
| Signature in `index.html` | `/Users/peter/Developer/Scripts/trace-wordmark.py`, from `Assets/Brand/peterfranko-script-light.png`. It gives nine pieces; counting from 0, PETER is 1, 4 and 5, and FRANKO is the rest. The mask's strokes were drawn by hand over it: a new signature needs new ones. |
| `og-image.png` | `python3 /Users/peter/Developer/Scripts/make-og-card.py` photographs the page itself, New York's map included. It leaves out the studio's phrase, so the card stays on the Meta work. Run it after any change to the first two sentences, the signature, the colours or `city.js`. |
| `favicon.svg`, `.png`, `.ico`, `apple-touch-icon.png` | `python3 /Users/peter/Developer/Scripts/make-portfolio-favicons.py`, from `pf-highlight-small.svg` and `pf-highlight.svg` in `Assets/Brand/`. The same drawing as the vermilion "Upright" mark Peter chose on 2026-12-26, in this page's ink and its yellow highlighter. The ICO holds only 16 and 32, because Safari shrinks its largest picture to fit a tab. |
