<a href="https://claude.ai/artifact/EhXHJYFQCCHKHrspiAWfKs">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/title.jpg">
    <source type="image/avif" srcset="docs/play.avif">
    <img src="docs/title.jpg" width="100%" alt="The word Snake, written as one glowing neon tube with a snake's head, mirrored in dark water under a striped sunset. In the moving version it slithers out of the word, swims onto the grid, eats seven suns, reaches level 2 and takes a prism that bursts into rainbow sparks.">
  </picture>
</a>

# Retrowave snake

Snake, in neon. You steer a tube of light across a liquid mirror, in time with a synthwave score that's played live and builds as you do.

**[Play it in your browser](https://claude.ai/artifact/EhXHJYFQCCHKHrspiAWfKs)**, or download `index.html` and open it. There's nothing to install or build. Best with the sound on.

## How to play

Eat the little suns to grow. The walls and your own body are fatal.

- **Combos.** Every sun you eat starts a timer, shown as a ring around the big sun. Reach the next one before it runs out and your combo climbs, up to ×8. A sun scores 10 × your combo.
- **Levels.** Every fifth sun is a new level. The music speeds up, from 104 to 144 bpm, and the snake speeds up with it. Every second level also changes the colours, through the five schemes below.
- **Prisms.** Every sixth sun, a prism appears for a few seconds. It scores 50 × your combo and takes up to six segments off your tail.

![The same moment of play in all five colour schemes, side by side: Sunset, Lagoon, Midnight, Infrared and Vapor.](docs/palettes.jpg)

## Controls

|             | Keyboard           | Touch                                           |
| ----------- | ------------------ | ----------------------------------------------- |
| Start       | Space or Enter     | Tap                                             |
| Steer       | Arrow keys or WASD | Swipe; one long stroke can hold several turns   |
| Pause       | Space, P or Esc    | Pause button                                    |
| Sound       | M                  | Speaker button                                  |
| Full screen | F                  | Full-screen button, where the browser allows it |

Turning is forgiving. A turn still counts up to halfway across a square, you can line up three in advance, and the snake slows for a moment just before a crash.

## How it works

Everything is in `index.html`: about 3,500 lines of plain JavaScript and GLSL in labelled sections, with no libraries.

- **It all runs on the beat.** Time is counted in sixteenth notes and the snake crosses one square per note, so every sun you eat lands in time. A new tempo waits for the next bar line.
- **There are no audio files.** The drums are computed when the page loads, and everything else is synthesised with Web Audio as you play: bass, pads, arpeggio, a gliding lead, and bells tuned to the current chord. The arrangement fills out with your combo, pausing puts it under water, and crashing stops it like a tape.
- **The floor is a liquid.** Ripples solve the wave equation on the graphics card 120 times a second. The ink trailing from the snake drifts in a small fluid simulation, and each spark that lands makes a ripple of its own.
- **The snake is one continuous tube.** Its body follows the exact path its head took, so it flows round corners instead of jumping from square to square. The title is the same tube following a line of handwriting.
- **It adapts.** The board is shaped to fit the window, the resolution drops if frames run slow, and it respects the reduced-motion setting.

## Make it yours

Search `index.html` for these names:

| To change                           | Look for                      |
| ----------------------------------- | ----------------------------- |
| Starting and top speed              | `BASE_BPM`, `TOP_BPM`         |
| Starting length, and growth per sun | `START_LEN`, `GROW`           |
| Colours                             | `PALETTES`                    |
| Chords and melodies                 | `CHORDS`, `PARTS`             |
| Keys                                | `KEYS`                        |
| What the title spells               | `WORD`, which is an SVG path  |

Speed and tempo are the same setting here, so changing one changes the other.

## Good to know

- It needs WebGL 2, which current versions of Chrome, Edge, Firefox and Safari all have.
- Your best score and sound setting are kept in your own browser. The game sends nothing anywhere; the only outside request is for two Google Fonts, [Krona One](https://fonts.google.com/specimen/Krona+One) and [Saira](https://fonts.google.com/specimen/Saira).
- The ink follows Jos Stam's paper *Stable Fluids*. The grid borrows an idea, though no code, from Ben Golus's article on grids that don't shimmer: fade the lines to their average once they're too fine to draw.

## Checks

On every push, GitHub plays the game in Chromium and WebKit, as a desktop, an Android phone, an iPhone and an iPad. It keeps the pictures they make for three days under the run's Artifacts. To run them on your own machine:

```bash
npm install --no-save @playwright/test
npx playwright install chromium webkit
npx playwright test -c tests/playwright/playwright.config.mjs
```

## License

[MIT](LICENSE). The two fonts are not part of this repo; they load from Google Fonts under their own licenses.
