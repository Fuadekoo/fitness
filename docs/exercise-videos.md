# Adding coach videos

Exercises can be shown as an animation or as a short video of a real coach. An exercise
without a video always uses its animation, so you can add videos gradually.

## 1. Film the clip

- **Length:** 3–5 seconds, showing exactly one clean repetition (or a few seconds of a hold)
  so it loops seamlessly.
- **Framing:** square (1:1), the whole body in frame and centred, camera at hip height,
  plain background. The app crops the clip to a circle, so leave space around the coach.
- **Look:** good light, gym or brand clothing. Use a real Landmark trainer who has agreed
  to appear in the app.
- **Sound:** none. Clips always play muted.

## 2. Export it

- MP4 (H.264) at 720 × 720 or smaller, 24–30 fps, **under 1 MB** if possible
  (members often train on mobile data). WebM also works.
- Optional poster image (the first frame) as JPG or WebP, shown while the clip loads.

## 3. Name it after the exercise id and add it

Put the files in `public/videos/`, named with the exercise `id` from `lib/data/exercises.ts`:

```
public/videos/squats.mp4
public/videos/squats.jpg      (optional poster)
```

Then run:

```
npm run videos
```

This registers every clip in `lib/data/exercise-videos.generated.ts`. It also runs
automatically before every `npm run build`. Files that don't match an exercise id are
skipped with a warning.

## How the app chooses

Members pick **Settings → Exercise demos**:

- **Auto** (default): plays videos only when the device and connection can handle them.
  Data saver, 2G, low-memory devices or a reduced-motion preference all mean animations.
- **Video:** always plays videos where they exist.
- **Animation:** never downloads videos.

If a clip fails to load, or hasn't started after 4 seconds, the animation takes over for
the rest of the session.

## Current clips

The 25 clips in `public/videos/` are free stock footage from [Mixkit](https://mixkit.co/license/#videoFree) (free for commercial use, no credit required). Each was cut to a short loop, cropped square around the person, and compressed to 480 × 480 with no sound. Replace any of them with your own trainer's clip using the same file name, then run `npm run videos`.

| Exercise | Source clip (Mixkit id) | Segment used |
| --- | --- | --- |
| `arm-circles` | https://mixkit.co/free-stock-video/52118/ | 2s – 7.0s |
| `bodyweight-squats` | https://mixkit.co/free-stock-video/44438/ | 2.4s – 4.6s |
| `brisk-walk` | https://mixkit.co/free-stock-video/23818/ | 1s – 6.0s |
| `crunches` | https://mixkit.co/free-stock-video/48939/ | 1s – 6.0s |
| `cycle-easy` | https://mixkit.co/free-stock-video/50961/ | 1s – 6.0s |
| `cycle-sprint` | https://mixkit.co/free-stock-video/52086/ | 7s – 12.0s |
| `cycle-tempo` | https://mixkit.co/free-stock-video/52086/ | 2s – 7.0s |
| `downward-dog` | https://mixkit.co/free-stock-video/892/ | 7s – 11.0s |
| `dumbbell-row` | https://mixkit.co/free-stock-video/23416/ | 1s – 6.0s |
| `easy-walk` | https://mixkit.co/free-stock-video/23818/ | 1s – 6.0s |
| `goblet-squat` | https://mixkit.co/free-stock-video/52106/ | 3.5s – 8.5s |
| `hamstring-stretch` | https://mixkit.co/free-stock-video/5064/ | 1s – 7.0s |
| `high-knees` | https://mixkit.co/free-stock-video/48633/ | 1s – 6.0s |
| `jab-cross` | https://mixkit.co/free-stock-video/40145/ | 15s – 20.0s |
| `jog` | https://mixkit.co/free-stock-video/40776/ | 1s – 6.0s |
| `knee-push-ups` | https://mixkit.co/free-stock-video/15080/ | 3s – 8.0s |
| `lunges` | https://mixkit.co/free-stock-video/42898/ | 1s – 7.0s |
| `pull-ups` | https://mixkit.co/free-stock-video/44410/ | 4s – 9.0s |
| `push-ups` | https://mixkit.co/free-stock-video/731/ | 3s – 8.0s |
| `romanian-deadlift` | https://mixkit.co/free-stock-video/49436/ | 0.5s – 5.5s |
| `run-fast` | https://mixkit.co/free-stock-video/32792/ | 1s – 5.0s |
| `shadow-boxing` | https://mixkit.co/free-stock-video/40145/ | 9s – 14.0s |
| `sprint-in-place` | https://mixkit.co/free-stock-video/48633/ | 1s – 6.0s |
| `swim-easy` | https://mixkit.co/free-stock-video/33192/ | 4s – 9.0s |
| `warrior-two` | https://mixkit.co/free-stock-video/1053/ | 5s – 10.0s |
