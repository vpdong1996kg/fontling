# Fontling

**Yes, he's a font. What can yours do?**

![A snowman hiding behind the word sauna](website/card.jpg)

A fontling is a little creature that lives in a font. Fontling, the tool, puts one inside a real font file. As you type, it walks along your words, celebrates the ones you taught it to love, hides behind the ones it can't stand, and trips on your typos with the right spelling written underneath.

There is no JavaScript in the finished font. The spelling rules, the reactions and every pose are ordinary font tables. The page that makes the font runs entirely in your browser: no server, no account, and pictures you add are never uploaded.

> **Inspired by [Shu Ding](https://x.com/shuding).** [His post](https://x.com/shuding/status/2135014212271550877) on 21 December 2026 introduced [Geist Mono Highlight](https://geist-mono-highlight.vercel.app), a font that colors code with no JavaScript. Seeing it is what started this project. Fontling is separate work with its own code and rules, and is not affiliated with him or Vercel.

## Run it

```
cd website
python3 -m http.server 8000
```

Open http://localhost:8000. It must be served; opening the file directly won't load its data.

## Host it

`website` is a plain static folder. Put it on any static host.

- **GitHub Pages:** in Settings > Pages, set the source to GitHub Actions. Every push to `main` then publishes the site.
- **Anywhere else:** upload `website`, and replace `https://example.com` near the top of `index.html` with your address so link previews show the picture.

## Use a font you made

```html
<link rel="stylesheet" href="fontling.css">
<textarea class="fontling" spellcheck="false">no sauna please</textarea>
```

The download includes `fontling.css`. The movement is one font axis, `LIFE`, moved from 0 to 1 by a CSS animation.

## How it works

1. **Reading.** A dictionary of 79,044 words and about 12,000 known typos is folded into a compact word tree, stored as ligatures: *where we are* + *next letter* = *where that leads*. All of it is OpenType substitution (`GSUB`).
2. **Judging.** At the end of a word, the rules know if it is right, wrong or unfinished, and swap in letters to match. A handful of pair rules catch mix-ups such as *should of*.
3. **Your words.** The rules hold 48 spare slots that never match. The page points them at the words you chose, two slots for each word, without rebuilding the rest.
4. **Acting.** One invisible marker follows the last letter typed. The rules turn it into a pose: walk, jump, wobble, trip, cheer, love or hide.
5. **Moving.** Each pose is colored layers (`COLR`) whose points shift along the `LIFE` axis (`gvar`).

| File | What it does |
|---|---|
| `website/engine.js` | Draws and rigs characters, writes the font file |
| `website/trace.js` | Turns a picture into flat shapes |
| `website/brain.json` | The compiled spelling and reaction rules |
| `website/letters.json` | Six letter styles |
| `build/` | The scripts that make the two JSON files |

### Rebuild the rules

Only needed if you change the words or the reactions. It takes about three minutes.

```
pip install fonttools wordfreq
cd build
python3 words.py      # dictionary and typos -> dawg.pkl
python3 brain.py      # rules -> website/brain.json
python3 letters.py    # letter styles -> website/letters.json
node test.mjs
```

## Limits

- Spelling is English only. Letters with accents are not drawn yet, and can confuse the character.
- Tested in Chrome, and in the engine Safari uses. Firefox is not tested yet.
- In Word, design apps and phones it may stand still, show in one color, or not react. Not tested.
- It reads one paragraph at a time, and a word that isn't in the dictionary counts as a typo. Teach it names by adding them to the words it loves.

## Thanks

- **Shu Ding**, for Geist Mono Highlight, which started this one.
- **Michael Mulet**, for [Fontemon](https://www.coderelay.io/fontemon.html), a whole game inside a font, back in 2021.
- The makers of the letters, word lists and libraries in `THIRD-PARTY.md`.

## License

The code is MIT (see `LICENSE`). Letters, and the fonts you make from them, are under the SIL Open Font License 1.1. Word lists and bundled libraries keep their own licenses: see `THIRD-PARTY.md` and `website/licenses.txt`.
