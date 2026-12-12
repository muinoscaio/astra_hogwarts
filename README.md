# Astra Hogwarts

[Play in your browser](https://hogwarts.muinos.dev/) · [Explore the castle](CASTLE.md) · [Learn to fly](FLIGHT.md)

[![The castle in daylight across the lake](docs/lake.jpg)](https://hogwarts.muinos.dev/)

Arrive by Black Lake in daylight. Press **N** to cycle through dusk, moonlight and daylight. Click to enter the Entrance Hall, then walk straight into the Great Hall for breakfast or turn left to catch a moving staircase. If you’d rather see the towers from above, press **T**.

Astra Hogwarts is an unofficial, single-player fan project built with Three.js. The map connects 80 destinations across the castle and grounds. Pick a house and follow nine activities in the student journal, explore at your own pace, or play a three-a-side Quidditch match.

The smaller east arch in the Viaduct Courtyard leads to the boathouse. Descend the 176 steps and walk through the boat shed to the piers, or open **M → Ground Floor → Boathouse**. The Wooden Bridge by the Clock Tower leads west to the Stone Circle.

The lake reflects the viaduct and boathouse as you fly past. Along the banks, ripples follow the rock, timber and stone at the waterline. The reflections are lighter on software renderers.

## A little magic indoors

Press **F** to light your wand and hear “Lumos” when sound is on. Try the seventh-floor Room of Requirement and press **E** to summon the bookshelves. Look for the embroidered house animals above the fireplaces and around the windows of the four common rooms.

## The secret library wing

Books flutter between the shelves on the fourth floor. Follow them past the velvet cords into the Restricted Section. Search the west aisle for a silver spine and press **E** to pull it. A hidden bookcase swings open. Walk through and read the Midnight Atlas on the central lectern. The passage stays open for your return.

| The Library | Behind the bookcase |
| --- | --- |
| ![Open books flying along the centre aisle](docs/library.jpg) | ![The hidden reading room with a golden orrery](docs/secret-wing.jpg) |

## Free flight

Inspect the **Nimbus 2000** with **I** or the broom icon. Drag to turn it, scroll to zoom and fold out the footrests. Select **Take flight** to leave the case and fly.

Press **T** to start above the entrance, **Space** to climb and **C** to dive. Try a pass between the viaduct piers, then climb past the spires. The free-flight controls have no fixed altitude ceiling. Press **R** over a clear walking surface to land.

| The Nimbus 2000 | The new skyline |
| --- | --- |
| ![The polished handle and brass footrests](docs/nimbus.jpg) | ![The clock and the bell towers in daylight](docs/skyline.jpg) |
| **North elevation** | **Quidditch pitch** |
| ![Windows overlooking the lake](docs/north.jpg) | ![The house stands and goal hoops](docs/pitch.jpg) |

## Inside the castle

| Great Hall | The East Wing |
| --- | --- |
| ![Tables and house banners in the Great Hall](docs/great-hall.jpg) | ![Students walking under the vaulted ceiling](docs/east-wing.jpg) |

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
| Cycle daylight, dusk and moonlight | **N** |
| Revisit the lake view while on foot | **L** |
| Inspect the Nimbus 2000 | **I** |
| Mount or land your broom | **R** |
| Start flying above the viaduct | **T** |
| Start or pause a match | **Q** |
| Toggle sound | **B** or the speaker button · **Y** also works while exploring |
| Show or hide the interface | **V** |
| View controls, adjust music volume or switch the score | **H** |

On a touchscreen, move with the left stick and drag the view to look around. Tap the minimap to travel. Your house and journal progress stay in this browser when local storage is available.

## Sound

The theme starts on arrival. If your browser requires a gesture, click **Enter the castle**. The same track continues through flight and Quidditch. Press **H** to adjust the volume or choose **Follow the scene** for the adaptive score.

## Build an offline copy

Use a WebGL 2 browser with hardware acceleration. A desktop with a keyboard and mouse works best. The first load can take longer on devices that render graphics in software.

With Node.js and npm installed, run these commands in the project directory.

```sh
npm ci
npm run build
```

Open `dist/index.html` in your browser. The file includes the game, textures, models, fonts and music. It works offline.

The source distribution includes three original compositions. To include a continuous main theme at build time, run `node build.mjs --theme /path/to/music.m4a --title "Main theme"`. Add `--local` to write the same game to `Hogwarts.html`.

### Tests

Run `node match-test.mjs` for the match simulation and `node flight-test.mjs` for the broom collision checks. The browser tests use Playwright and Chrome. Set `CHROME_PATH` if your Chrome executable is outside the default location, `/usr/bin/google-chrome`.

| Command | Coverage |
| --- | --- |
| `npm test` | Flight routes and landings, room intersections, the library passage, equipment, stairs, map and journal |
| `npm run smoke` | Desktop and touch controls |
| `npm run test:game` | Takeoff, a complete match and landing |
| `node dorm-check.mjs` | Dormitory exits in all four houses |
| `node theme-check.mjs` | Offline playback and music changes |
