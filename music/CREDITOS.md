# Original score

Astra Hogwarts switches between three original compositions as you walk, fly and play Quidditch. Press **B** to pause or resume sound. Outside a match, press **H** to change the music volume or select a local audio file. The browser plays your file directly on your device and can remember it between visits. Use **Restore defaults** to remove the saved track.

| Scene | Track | Length |
| --- | --- | --- |
| Castle | [The Glass Clock](O-relogio-de-vidro.mp3) | 1 min 48 sec |
| Broom flight | [Above the Towers](Acima-das-torres.mp3) | 52 sec |
| Quidditch | [House Cup](Taca-das-casas.mp3) | 50 sec |

The arrangements use CC0 orchestral samples from [Versilian Studios Chamber Orchestra 2 Community Edition](https://github.com/sgossner/VSCO-2-CE) and the [Versilian Community Sample Library](https://versilian-studios.com/vcsl/). The celesta combines additive synthesis with a sampled glockenspiel.

## Render the music

The game includes the finished MP3s. To change the arrangements, edit [arrange.py](arrange.py). Download the WAV files listed in [samples.txt](samples.txt), keeping their filenames. The script searches subdirectories of the sample folder and writes the three MP3s to `music/`.

From the project directory, run the following commands in a Python environment.

```sh
python3 -m pip install numpy scipy soundfile lameenc
python3 music/arrange.py --samples /path/to/samples
npm run build
```
