# Original score

The three tracks below accompany the optional **Follow the scene** setting. Press **B** to pause or resume sound. Press **H** to change music volume or return to the main theme. The sample licences below apply to these three arrangements only.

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

## Wand sound

[Lumos](Lumos.mp3) is a short, locally synthesized voice effect. The game includes the finished audio and plays it offline. It was rendered with [Piper's British English VCTK model](https://huggingface.co/rhasspy/piper-voices/blob/main/en/en_GB/vctk/medium/MODEL_CARD), then trimmed, equalized and mixed with a short stereo reverb.

The model uses the [CSTR VCTK Corpus 0.92](https://datashare.ed.ac.uk/handle/10283/3443) by Junichi Yamagishi, Christophe Veaux and Kirsten MacDonald, University of Edinburgh, 2019, under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
