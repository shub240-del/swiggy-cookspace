Hero footage slot
=================

The landing hero can play a muted, looping background video behind the copy.
No footage ships with the repo: the best footage is your own, shot in a real
mess or canteen kitchen after service (it doubles as evidence for judges).
Second best is free-licence stock you download yourself (for example from
Pexels or Pixabay; check the licence and keep the credit).

1. Export a 6-12 second loop, 1920x1080, H.264, no audio, under ~4 MB:
     ffmpeg -i input.mov -t 10 -an -vf scale=1920:-2 -c:v libx264 -preset veryfast -crf 28 -movflags +faststart hero.mp4
2. Grab a still for the poster:
     ffmpeg -i hero.mp4 -ss 1 -frames:v 1 -q:v 3 hero.jpg
3. Put hero.mp4 and hero.jpg in this folder.
4. Set NEXT_PUBLIC_HERO_VIDEO=true (locally in .env.local, on Vercel in
   Settings > Environment Variables) and redeploy.

The video is hidden automatically when a visitor switches motion off or their
device asks for reduced motion; the animated kitchen illustration is the
fallback.
