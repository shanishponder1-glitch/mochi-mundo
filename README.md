# Che, hablemos

משחק אישי ללימוד ספרדית ארגנטינאית, כאפליקציית אנדרואיד.

- `www/` המשחק עצמו (`game.js` משותף עם גרסת הדפדפן).
- `src/native.js` שכבת הטלפון: קול, מיקרופון, תזכורות, גיבוי, חבילות מילים.
- `packs/` חבילות מילים שהאפליקציה מורידה לבד, בלי גרסה חדשה. להוסיף קובץ `<id>.json` ושורה ב-`index.json`.
- כל שינוי ב-main בונה APK חתום ומפרסם אותו ב-Releases.

Pack format: `{"kind":"mochi-pack","id":"viajes-1","version":1,"lang":"es","level":6,"words":[["el pasaje","כרטיס נסיעה","נסיעות"]]}`; index entry: `{"id":"viajes-1","version":1}`.
Append only: a word's Spanish text is its identity in the spaced-repetition data.

## Music

The songs are in `www/musica.js`: traditional songs, as notes, words and chords. `node tools/render-music.mjs` turns them into `www/audio/*.mp3` (needs `fluidsynth`, `ffmpeg` and the FluidR3 sound font by Frank Wen, MIT licence; on Ubuntu: `apt install fluidsynth ffmpeg fluid-soundfont-gm`). Add only songs whose tune and words are in the public domain.
