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
