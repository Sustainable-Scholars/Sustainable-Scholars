# Postiz and Instagram Trial Reels (checked 2026-12-10)

Postiz (github.com/gitroomhq/postiz-app, AGPL-3.0) schedules posts to Instagram, TikTok, YouTube and others. Verified in its source (`libraries/nestjs-libraries/src/integrations/social/instagram.provider.ts` and the Instagram composer settings):
- **Trial Reel is a built-in option** on Instagram posts: "Trial Reel (share only to non-followers first)". It must be one video file. Postiz sends Instagram's `trial_params` with a **graduation strategy**: `MANUAL` (default; you graduate it yourself in Instagram) or `SS_PERFORMANCE` (Instagram graduates it based on performance; the label in the UI should be checked once installed).
- Instagram can refuse: error 2207081 means the account does not support Trial Reels; 2207078 means the trial publish limit is reached.
- Needs an Instagram professional account connected through a Meta (Facebook) app. Audio attachment works only with the Facebook Business connection.
- Postiz does not auto-reply to comments.

## Two ways to get it
1. **Postiz Cloud (easiest).** Sign up at postiz.com, pick a plan (per the docs there is no free tier; new organisations are usually offered a 7-day trial; price not verified). Add Channel, Instagram, authorise. No Meta developer app needed.
2. **Self-host (free software, more work).** Needs a server or computer with Docker, plus your own Meta developer app (`FACEBOOK_APP_ID`, `FACEBOOK_APP_SECRET`; for public use Meta business verification). Use the repo's `docker-compose.yaml` (Postiz, Postgres, Redis and a Temporal stack), set `JWT_SECRET` to a long random string, then open port 4007. Install docs: docs.postiz.com, Self-Hosting, Installation options.

## Safety rules for us
- A human approves every post before it is queued; nothing is auto-published.
- Verified deadlines and amounts only; no student or parent personal data in captions.
- Log each trial reel and what graduated in `results-log.md`.
