# Astra Hogwarts

[Play in your browser](https://muinoscaio.github.io/astra_hogwarts/) · [Explore the castle](CASTLE.md) · [Learn to fly](FLIGHT.md)

[![The moonlit castle seen across the lake](docs/lake.jpg)](https://muinoscaio.github.io/astra_hogwarts/)

Arrive by the lake after dark. Click to enter the Entrance Hall, then walk straight into the Great Hall for breakfast or turn left to catch a moving staircase. If you’d rather see the towers from above, press **T**.

Astra Hogwarts is an unofficial, single-player fan project built with Three.js. The map connects 79 destinations across the castle and grounds. Pick a house and follow nine activities in the student journal, explore at your own pace, or play a three-a-side Quidditch match.

The smaller east arch in the Viaduct Courtyard leads to the boathouse. Descend the 176 steps and walk through the boat shed to the piers, or open **M → Ground Floor → Boathouse**. The Wooden Bridge by the Clock Tower leads west to the Stone Circle.

| Boathouse Steps | Wooden Bridge |
| --- | --- |
| ![Stone flights winding down to the lake](docs/boathouse-steps.jpg) | ![The covered bridge with its stone piers and oak arches](docs/wooden-bridge.jpg) |

## Inside the castle

| Viaduct Courtyard | The East Wing |
| --- | --- |
| ![Rose window and lanterns seen from the courtyard](docs/courtyard.jpg) | ![Students walking under the vaulted ceiling](docs/east-wing.jpg) |
| **Potions** | **Grand Staircase** |
| ![Bottles, books and steaming cauldrons](docs/potions.jpg) | ![Moving steps and a passing ghost](docs/grand-staircase.jpg) |

## Controls

| Action | Keyboard and mouse |
| --- | --- |
| Walk or run | **WASD** · hold **Shift** to run |
| Look around | Mouse or arrow keys · **Esc** releases the pointer |
| Use a passage, talk or perform the action on screen | **E** |
| Light or extinguish your wand | **F** |
| Open the map and travel | **M**, then select a name or number |
| Choose a house or jump to a lesson | **J** |
| Return from a dormitory to its common room | **X** |
| Switch between moonlight and dusk | **N** |
| Revisit the lake view while on foot | **L** |
| Mount or land your broom | **R** |
| Start flying above the viaduct | **T** |
| Start or pause a match | **Q** |
| Toggle sound | **B** or the speaker button · **Y** also works while exploring |
| Show or hide the interface | **V** |
| View controls, adjust music volume or choose a local track | **H** |

On a touchscreen, move with the left stick and drag the view to look around. Tap the minimap to travel. Your house and journal progress stay in this browser when local storage is available.

## Personal music

Choose **H → Use my audio** to play one track throughout the walk, flight and match. The public game keeps a copy in this browser’s local storage using IndexedDB. No audio leaves your device. **Restore defaults** removes it and brings back the three original tracks. In private browsing or if saving fails, select your music again next time.

## Build an offline copy

Use a WebGL 2 browser with hardware acceleration. A desktop with a keyboard and mouse works best. The first load can take longer on devices that render graphics in software.

With Node.js and npm installed, run these commands in the project directory.

```sh
npm ci
npm run build
```

Open `dist/index.html` in your browser. The file includes the game, textures, models, fonts and three original music tracks. You can copy it to another computer and play offline.

To keep a piece of music in a separate offline copy, run `node build.mjs --local /path/to/track.mp3 --title "My soundtrack"`. The personal file goes into `Hogwarts.html` only. The public build in `dist/` keeps the three game tracks.

### Tests

Run `node match-test.mjs` for the match simulation and `node flight-test.mjs` for the broom collision checks. The browser tests use Playwright and Chrome. Set `CHROME_PATH` if your Chrome executable is outside the default location, `/usr/bin/google-chrome`.

| Command | Coverage |
| --- | --- |
| `npm test` | Destinations, walking routes, stairs, bridge foundations, sightlines, map and journal |
| `npm run smoke` | Desktop and touch controls |
| `npm run test:game` | Takeoff, a complete match and landing |
| `node dorm-check.mjs` | Dormitory exits in all four houses |
| `node theme-check.mjs` | Offline playback and music changes |

## Credits

[Hogwarts After Dark](https://www.callmesensei.app/experiments/hogwarts-after-dark) served as a visual reference for moonlight, window light and atmosphere. The [castle guide](CASTLE.md) explains the architectural references, the routes and where this interpretation takes liberties. Some towers are exterior scenery. The project has no official affiliation with the Harry Potter rights holders.

- [Characters and hair](assets/students/CREDITOS.md) · [Paintings](assets/art/CREDITOS.md) · [Materials and furnishings](assets/decor/CREDITOS.md) · [Original music](music/CREDITOS.md)
- [Poly Haven](https://polyhaven.com/license) provided the CC0 [sky](https://polyhaven.com/a/kloppenheim_06_puresky), [stone blocks](https://polyhaven.com/a/medieval_blocks_03), [wall slates](https://polyhaven.com/a/castle_wall_slates), [roof](https://polyhaven.com/a/roof_slates_02), [paving](https://polyhaven.com/a/cobblestone_floor_02), [wood](https://polyhaven.com/a/brown_planks_05) and [rock](https://polyhaven.com/a/rock_face_04) textures.
- Rode raaf and Tom-L created the [heraldic lion](https://commons.wikimedia.org/wiki/File:Heraldic_Lion_Rampant_-_Or.svg), released under CC0.
- The built HTML includes the Three.js MIT license and the SIL Open Font License notices for Cinzel, EB Garamond and Manrope.
