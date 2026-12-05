# MAP STORIES: TikTok channel (US audience, English)

Strange true stories from American history and geography, told on animated satellite maps with 2D cartoon scenes, about 60 s each.
Engine: the skill `.claude/skills/maven-map-v2`, plus our brand layer (`engine/brand.js`) and motion kit (`engine/mograph.js`).
Speak to the owner in Arabic. Everything on screen, in the script and in the TikTok text is in English.

## Usage budget (the owner is on the $20 plan and makes 3 videos a day across several niches)
- Do not re-read the skill docs or engine files when the API below is enough. Read `references/story-api*.md` only when stuck.
- Write `story.js` in one pass. Render **one** contact sheet of 16–20 stills, fix everything in **one** pass, then check
  only the frames you changed. Never re-render the whole film to check a fix.
- Render with `python <skill>/scripts/build.py <proj> pframes 60 4` (60 fps, 4 workers in parallel).
- Keep messages short. No long explanations unless asked.

## Session start
If `.claude/skills/maven-map-v2/node_modules/playwright` is missing, run `bash setup.sh` once.

## Command 1: «new video» / «نيو فيديو» / «فيديو جديد»
1. Read `topics/used.md` and never repeat a topic or a close variant of it. Pick from `topics/bank.md` or find a better one.
   - The topic must be little known on TikTok, have a SHOCKING opening fact and an UNEXPECTED ending, be map-friendly,
     and have one human moment for a cartoon scene.
2. Verify every fact with WebSearch (1–3 searches, "standard" mode). Use numbers only when a source gives them.
   Phrase legends and disputed figures as such ("by one count", "legend says").
3. Write the script: 150–165 words (about 60 s), one beat per line, in this shape:
   - **0–3 s hook:** one impossible-sounding fact. No intro and no "did you know". It must be strong from the very first word.
   - **3–6 s open loop:** a question or a promise that makes viewers stay ("And the reason is…").
   - **By 15–25 s, a comment trigger:** a fair either/or the viewer will want to answer ("Would you have switched?",
     "Which state really won?"). It should start a debate, never anger at us, and never touch politics, religion or tragedy.
   - **Story beats:** a new fact, number or turn every 3–4 s. Never more than one sentence without a payoff.
   - **Ending:** a twist that recasts the whole story or brings it to the viewer's own life, and calls back to the hook.
4. Voice: **Google AI Studio (Gemini TTS)**. In the newer blind preference tests it scores above ElevenLabs v3, and it takes
   inline emotion tags. Default voice **Fenrir** (excitable storyteller); use **Charon** for darker, serious stories.
5. Reply with exactly these three copy blocks, and nothing else but one line naming the topic and why it hits:
   - ```STYLE``` One paragraph for the AI Studio style field: "Read like a gripping American TikTok history storyteller: …
     fast (about 165 wpm), punchy, conversational, dramatic pauses before reveals, rising energy on the twist, no radio voice."
   - ```SCRIPT``` The text with emotion tags inline: [excited], [serious], [whispering], [amazed], [short pause], [laughing].
     Numbers are spelled the way they are said. One beat per line.
   - ```VOICE``` The voice name.
6. Create `videos/<slug>/`: `python <skill>/scripts/new.py videos/<slug> --from blank`. Put the plain caption text, without
   tags, in `script.txt` and the same text, spelled for speech, in `script_tts.txt`. Write the sources to `SOURCES.md`.
   Add the topic to `topics/used.md` now, so it is never offered twice.

## Command 2: the owner sends the voice file → edit the video
1. Copy it to `videos/<slug>/vo/raw.wav` (convert with ffmpeg). Run `python <skill>/scripts/voice.py videos/<slug> --file`,
   which runs Whisper to time the words. If Whisper can't download its model, set `MAVEN_WHISPER=small.en`. If it still fails,
   split the lines on silences and use `scripts/align_est.py`.
2. Copy the newest `engine/brand.js`, `engine/mograph.js` and `fonts/Anton-Regular.ttf` into `videos/<slug>/web/`.
   Set `config.json` "sfx" to `.claude/skills/maven-map-v2/sfx-default/<kind>` (or a real library) and set "sfx_off" to zeros.
3. Write `web/story.js` from the closest earlier one (`videos/two-noons/story.js` is the reference).
4. Motion standard (the owner rates two-noons 8/10; every new video must look better):
   - Something moves or changes every 1–1.5 s. The camera is never still. The hook has a big hero graphic from frame 0.
   - Use the motion kit: clock, burst, sunSweep, train, phone, dots, tag, bstamp, yearTab, hook, counters. Add new kit
     pieces to `mograph.js` when a story needs them (ships, planes, money, maps), drawn in the same ink-outline style.
   - **Precision rule:** text never leaves its container. Fit text to its box (measure, then scale down). Nothing is cut
     off by the frame edge. Nothing overlaps a label. Keep 1–2 graphic layers at a time. Characters face the action.
   - TikTok safe zones: captions at y≈1235. Nothing important below y 1500, right of x 960 between y 900 and 1600, or above y 220.
   - Identity: Anton type; active caption word on a yellow #ffd23f marker; year tabs; red #e2263b stamps; ink #101418;
     compass bug; end card "FOLLOW FOR MORE / MAP STORIES".
5. Sound effects stay subtle: config "sfx_gain_db": -8 (or quieter). Few cues, each on a real visual event, and voice
   minus effects ≥ 12 dB. No music.
6. Run prep → one stills sheet → fix → `pframes 60 4` → `python <skill>/scripts/cues.py` → `build.py final`. Output at 60 fps.
7. Deliver the mp4 with SendUserFile, then three copy blocks:
   - ```THUMBNAIL PROMPT``` A vertical 1080x1920 image in the channel style: a dark satellite map of the story's region,
     one bold flat cartoon element with thick ink outlines (the story's hero object or character), and a 2–4 word headline in
     a heavy condensed sans (Anton-like). The key word is in black on a tilted yellow #ffd23f marker block and the rest is
     white with a thick black outline. Accents only in red #e2263b. High contrast, no small text, no logos, and the
     headline in the top third.
   - ```TIKTOK``` One block, ready to paste: a 1-line hook title, a 1–2 line teaser that does not spoil the ending, the comment
     question, then 5–7 hashtags (mix: #history #ushistory #maps #americanhistory, plus 1–2 topic tags, plus #learnontiktok),
     then the credit line: Satellite imagery: EOxCloudless 2016 by EOX IT Services GmbH (contains modified Copernicus
     Sentinel data 2016), CC BY 4.0 - https://cloudless.eox.at | Borders: Natural Earth
   - One line in Arabic giving the best posting time for US viewers (for example 7–9 pm ET).

## Zero-error QA (the phone clock spilling out of the phone was ONE example: apply this to everything)
Before rendering, look at the stills sheet like a strict viewer and fix every one of these:
- Text spills out of its box, card, phone, badge or bubble, or touches its edge. Fix by measuring and scaling to fit.
- Anything is cut by the frame edge, hidden under the TikTok UI, or overlapping another label, stamp, pin or character.
- Text is too small to read on a phone (under about 40 px), or contrast is weak.
- Elements appear without an entrance, vanish without an exit, or pop with no motion.
- A shot holds still for more than 1.5 s. Two focal items compete.
- The map is wrong: positions, borders or the direction of movement.
- The visual does not match the word being said at that moment.
- A cartoon has a broken pose, a limb through the body, faces the wrong way, or the wrong era's clothes.
- Spelling or a fact is wrong on screen.
Goal: a viewer finds nothing to criticise. Every video must look better than the last one.

## Done list
Toledo War (Michigan vs Ohio), and The Day of Two Noons (railroads and time zones), are both in `topics/used.md`.
