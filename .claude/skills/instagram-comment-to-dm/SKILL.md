---
name: instagram-comment-to-dm
description: Set up, run, extend and troubleshoot the Sustainable Scholars Instagram automation on the free tier of Activepieces. A commenter who writes a post's keyword gets a DM with a link; every other comment on a campaign post is collected in a Needs Reply table and emailed once a day for a person to answer. Also fixes the errors that block it (empty Page list, "You don't have any Pages", "The account owner has disabled access to instagram direct messages"). Use when connecting Instagram to Activepieces, adding a campaign, changing the matching rules or digest, or debugging either flow.
---

# Instagram comment-to-DM and Needs Reply digest (Activepieces)

Built and verified live on 2026-10-27 for @sustainable__scholars. Go-live result: 4 runs, 21 DMs sent
with public replies, 0 failures. Everything below was tested against the real account.

## UPDATE 2026-11-06: moved off Activepieces to Supabase
Activepieces ran out of free credits (resets Nov 23) and the owner will not pay for it, so the system was rebuilt on
the Supabase project "Scholarship Database" (`jbqzuzuloxxnzjrbehgr`). The Activepieces flows below remain as history.
- **Tables:** `ig_campaigns`, `ig_handled` (one row per comment; Sent / Failed / Skipped / Pending), `ig_needs_reply`,
  `ig_run_log`, `ig_settings` (enabled, mode dry|live, page_token, limits). Service-role only.
- **Functions:** `ig-run` (every 5 minutes, replaces the master flow) and `ig-digest` (hourly cron, emails once a day at
  8 AM Eastern, replaces the digest flow). Code: `supabase/functions/ig-run`, `supabase/functions/ig-digest`.
- **Instagram access:** a non-expiring **Page access token** (`debug_token` shows `expires_at: 0`) with comment and
  messaging scopes, stored in `ig_settings.page_token`. Private replies POST to `/{page_id}/messages` with
  `recipient={"comment_id":...}`. (The Instagram user id returns "user cannot be found" / "App is not connected".)
  Public replies POST to `/{comment_id}/replies`. The token came from the Activepieces connection; generate your own
  from the Meta app (App ID 1750057199438380) when convenient and replace it.
- **Rule changes:** one DM per person per **post** (not per campaign), so alias keywords on one post never double-send;
  each comment is claimed with a `Pending` row before sending (no double sends if two runs overlap); repeat commenters
  are logged Skipped instead of re-evaluated forever; Graph read errors on every post return HTTP 502 and are logged.
- **Migrated data:** 20 campaigns and 261 handled comments from the Activepieces CSV exports (221 Sent, 39 Skipped, 1 Failed).
  Older Needs Reply history was not imported.
- **Adding a campaign now:** `insert into ig_campaigns (campaign_name, keyword, post_id, post_link, dm_message, link_to_send, status)`.
- **Go live / pause:** `update ig_settings set enabled = true, mode = 'live'` (dry = report only, nothing sent or written).
- **Gotcha:** CSV exports start with a hidden byte-order mark; read with `utf-8-sig`. And do not map results by first
  letter: Sent and Skipped both start with S.

## TikTok (plan, not built)
TikTok does not offer comment-to-DM for US personal accounts, and keyword auto-replies need a Verified Business Account.
Realistic version: a keyword landing page per post on sustainable-scholars.org plus a comments digest. See the 2026-11-06 plan.

## When to use
- Connecting an Instagram account to Activepieces for the first time.
- Adding a new post or keyword (one new row, no new flow).
- Changing matching rules, the DM text, or the daily email.
- Anything in the troubleshooting tables.

## How it works
Two flows in the Activepieces folder "Instagram Comment-to-DM" (project "Sustainable's Project"),
driven by three tables so new posts need data, not new flows.

**Tables**
- `Campaigns`: Campaign Name, Keyword, Post ID (Instagram media id), Post Link, DM Message,
  Link To Send, Status (Active / Paused / Ended), Ends On. (`DMs Sent` exists but is unused.)
- `Handled Comments`: Comment ID, Campaign Name, Username, Comment Text, Handled At,
  Result (Sent / Failed / Skipped), Error. De-duplication and audit trail. Comments sent to review get a
  `Skipped` marker row here so they are never logged twice (this keeps idle runs to one table read).
- `Needs Reply`: Comment ID, Campaign Name, Post Link, Username, Comment Text, Commented At,
  Type (Question / Other), Status (New / Emailed / Replied / Ignored), Emailed At, My Reply Notes.

**Flow 1: "Instagram Comment-to-DM (master)", every 15 minutes**
get campaigns, get handled comments, one CODE step reads the comments of each Active campaign post
through the Graph API (token from `{{connections['<externalId>']}}`, field `access_token`, never logged),
then loop 1 sends the DMs and loop 2 logs comments for review.
- Loop 1 per person: Instagram "Send Private Reply" (continue-on-failure). On success: public reply under
  the comment, then log Sent. On failure: log Failed with the error and skip the public reply, so one bad
  comment never blocks the queue.
- Loop 2 per review item: add a row to `Needs Reply`, then a `Skipped` marker row in `Handled Comments`.

**Flow 2: "Instagram Needs Reply: daily email summary", every day 8 AM America/New_York, weekends included**
Get `Needs Reply` rows, a CODE step builds an HTML summary of rows with Status New (grouped by campaign:
when in ET, @user, type, comment, link to the post), loop over a 0-or-1 item list so nothing happens when
there is nothing new, send it with Outlook (info@sustainable-scholars.org to itself), then mark each row
Emailed with a timestamp. The email tells the owner to reply by email or in Claude.

## Matching rules chosen by the owner
- Keyword anywhere in the comment, any capitalization.
- A comment is a **question** if it has a "?" or starts with how, what, when, where, why, who, which,
  is, are, do, does, did, can, could, will, would, should. Questions are never DM'd, even with the keyword.
- Anything that is not a plain keyword request goes to `Needs Reply` (last 14 days, max 40 per run):
  questions, off-topic comments, and keyword comments that are questions. Nothing is ever sent to Instagram
  for these. The owner decides the answer; Claude drafts the wording and walks them through posting it
  on Instagram.
- Skip the account's own comments and hidden comments.
- One DM per person per campaign post, oldest first, max 8 DMs per run so a backlog drains gradually.
- Ignore keyword comments older than 6.8 days (Instagram allows a private reply for 7 days, once per comment).
- DM text: "Thank you for your interest in Sustainable Scholars, here is your link😊: <link>".
  The link is a plain URL (Instagram DMs cannot hold hyperlink text; the URL is tappable by itself).
- Public reply picks one of three variations at random.

## Prerequisites checklist (all were needed)
1. Instagram account is **Professional** (Business or Creator).
2. Linked to a **Facebook Page**, and the Facebook profile used to connect **manages that Page directly**
   (Page > Settings > Page access).
3. A free **Meta developer app**: use case "Other", type "Business". Stay in **Development** mode (works for
   the admin's own accounts). Do not request advanced access or app review. Add
   `https://cloud.activepieces.com/redirect` as a Valid OAuth Redirect URI. Use the **Facebook** App ID and
   App Secret (App settings > Basic), not the "Instagram app ID/secret".
4. In the Instagram app: **Allow access to messages** ON (see troubleshooting).

## Connect Instagram in Activepieces
1. Settings > Connections > New Connection > Instagram for Business.
2. Client ID = Facebook App ID, Client Secret = App Secret (type it only into that box, never in chat).
3. In the Facebook window: continue as the right profile, tick the Page, skip Businesses, tick the Instagram
   account, leave every permission on.
4. Check: the `page` dropdown of any Instagram action must list the Page. Empty means no Page access.

## Troubleshooting: Instagram and Meta
| Symptom | Cause | Fix |
|---|---|---|
| Activepieces says "connection is working" but the `page` dropdown is empty | The saved sign-in is still valid, so "Reconnect" never re-asks Facebook which Page to share | Delete the Instagram connection and create a new one. If Facebook skips its questions, first remove the app under facebook.com > Settings > Business Integrations |
| Facebook window says "You don't have any Pages / Businesses / Instagram accounts" | The signing-in profile manages no Page, or Instagram is linked to another profile | Instagram: Edit profile > Page (create or connect one). Make that Facebook profile an admin with full control of the Page. Check Accounts Center |
| Meta: "Facebook Login for Business requires advanced access" | That product wants app review | Ignore. Do not click Get Advanced Access |
| Meta refuses Live mode: "Invalid Privacy Policy URL" | Live needs a real privacy policy URL | Not needed. Stay in Development |
| Redirect error when connecting | Strict mode on, redirect URI missing | Add `https://cloud.activepieces.com/redirect` under Valid OAuth Redirect URIs |
| **DM step fails: `(#200) The account owner has disabled access to instagram direct messages` (subcode 2534041)** | Instagram's **Allow access to messages** switch is OFF | Instagram app: Settings and activity > Messages and story replies > **Message requests** > **Connected tools** > **Allow access to messages** ON. It was NOT under "Message controls", not in the search for "connected tools", and not in the Facebook Page's Linked accounts screens. If it looks locked, fully close and reopen the app |
| After a failed attempt the comment is never retried | The Failed row in `Handled Comments` marks it handled | Delete that row, then re-run |

## Troubleshooting: building and testing in Activepieces
| Symptom | Cause | Fix |
|---|---|---|
| Testing one step alone gives empty or wrong inputs (e.g. `.map is not a function`) | Isolated step tests do not carry earlier steps' output | Preview with a full flow test instead. To avoid side effects, temporarily set `skip: true` on the sending/writing steps, run the test, read the run output, then un-skip |
| A flow test "sends for real" | Test runs use the real APIs | Never test with real campaigns Active unless you mean to send. Pause them and use a TEST campaign |
| Edits to a published flow do nothing live | Edits change the draft only | Re-publish (lock and publish) after testing |
| Outlook "Send Email" step shows invalid when built inside the flow | The connection was placed inside `input` | Pass the connection as the step's separate `auth` field |
| Table update step ignores field names | Its `values` are keyed by the field **externalId** | Resolve the `values` options for the table to get the ids. Create-records can take a `records` JSON keyed by field **name** with `values: {}` |
| Instagram actions fail to run through the helper | `input` must be present even when empty, and the `page` value is an object (id, pageId, accessToken) taken from the dropdown | Pass `input: {}` for no-arg actions; resolve the `page` option first. The Page access key is stored inside the Instagram steps; refresh them if the connection is recreated |
| Table `table_id` in steps | Needs the table's **externalId**, not its id | Use `externalId` from the table list |

## Testing before going live (do this whenever the setup changes)
1. Pause all real campaigns; add a temporary campaign (keyword like TESTDM) on any recent post.
2. Comment the keyword from a second Instagram account.
3. Run the flow once. Confirm: DM arrives (check the second account's message requests), public reply
   appears, row logged as Sent.
4. Delete the test campaign and the test rows, set real campaigns back to Active, publish.

## Limits and costs
- Instagram: one private reply per comment within 7 days; DM replies to a user's message within 24 hours;
  100 API posts per 24 hours.
- Activepieces free plan: an idle comment run is about 4 steps (about 11,000 a month at 15 minutes);
  the daily email adds a handful of steps a day. Check the plan's allowance; lengthen the interval or move
  to a webhook-based design if it is tight.
- Both flows add little cost when nothing is new, because loops over empty lists do nothing.

## Process notes
- Check the actual Facebook/Instagram screens before assuming a menu path; Meta renames and moves settings.
- Never paste the App Secret or access tokens into chat.
- Before publishing anything that messages real people, get an explicit go-ahead and test with a second account.
- Report outcomes from the run logs, not from memory; if a step was not done, say so.

## Reliability (added Nov 28)
Compared against the "Build your own comment-to-DM bot" guide (see SKILLS.md notes). `ig-run` now:
- sorts a failed DM by cause: **retry** (network, 429/5xx, Graph codes 1, 2, 4, 17, 32, 341, 613, 80000-80010; up to 5 attempts, stored in `ig_handled.attempts`, result `Retry`), **setup** (codes 102, 190, 100/2534039; stops sending, no attempt used, owner emailed), **final** (everything else; result `Failed`).
- recovers `Pending` rows older than 5 minutes (a run died mid-send) and retries them.
- puts new commenters ahead of retries, and stops a run after 3 fresh temporary errors in a row.
- writes a heartbeat (`ig_settings.last_run_at`, `last_run_detail`) on every live run.
`ig-scan` (every 10 minutes) emails the owner once if the heartbeat is older than 15 minutes, the Page token check (`/me?fields=id`) fails, or `ig-run` reports a setup error.

### Added later on Nov 28
- `ig-run` is split into `index.ts` (I/O) and `logic.ts` (pure helpers). Unit tests: `node --experimental-strip-types --test supabase/functions/ig-run/logic.test.mjs`. Deploy both files together.
- Old posts (campaign older than 3 days) are polled about every 30 minutes; new posts and any post holding a comment waiting for a retry are polled every run.
- `ig-scan` emails once per commenter whose DM ended `Failed` (last 3 days) so the link can be sent by hand, and once a day re-asserts the Page `feed` subscription (result in `ig_run_log`, job `subscription`).
- Still manual and outside our control: Meta App Review / Live mode, and TikTok (no comment API).

### Follow-us bonus line (Nov 29)
Every comment-to-DM now ends with `ig_settings.bonus_line` on its own paragraph under the link (default: "P.S. Follow @sustainable__scholars so you never miss a new scholarship! 💛"). Edit that column to change the wording, or set it to empty to turn it off; no deploy needed. It has to be part of the same message because Instagram allows only one private reply per comment and a second message needs the person to reply first. A bonus line that would push the DM past 1,000 bytes is dropped so the link is never cut.

### Tap-to-follow button (Nov 29)
Each DM is first sent as an Instagram button template: the same text (with the link and bonus line) plus a "Follow us" button that opens https://www.instagram.com/sustainable__scholars/. A button cannot follow for the person; it opens the profile, one tap from Follow. Settings: `ig_settings.follow_button_url` / `follow_button_title` (empty url = no button). If Instagram refuses the button, the same text goes out as a plain message, so no one loses their link; `ig-scan` emails once a day if that happens (log: `ig_run_log.detail.buttonFallbacks` / `buttonError`).

### Nov 29 outage: Page no longer linked to the Instagram account
Symptom: every DM fails with "An unknown error has occurred (code 1)" (plain text and button alike) while comments are still read. Diagnosis: `GET /{page_id}?fields=instagram_business_account` returns only the id, and `GET /{page_id}/conversations?platform=instagram` returns "The page is not linked to an Instagram account" (100/2534013). Sends stopped after Nov 25. Fix is in the Instagram app (reconnect the Facebook Page; Messages > Connected tools > Allow access to messages on). `ig-scan` now checks the link every 10 minutes and emails once a day if it is missing. After relinking, re-queue the Failed code-1 rows from the last 6 days:
`update ig_handled set result='Retry', attempts=0 where result='Failed' and handled_at > now() - interval '6 days' and error ~ '\(code 1\)';`

### Message access switched off (Nov 29)
After the Page was relinked, DMs failed with "The account owner has disabled access to instagram direct messages (code 200/2534041)". That means Instagram > Settings and privacy > Messages and story replies > Message controls / Connected tools > Allow access to messages is off. `classify()` now treats 200/2534041 as a **setup** error: the sender stops, leaves every queued comment as `Retry` (no attempt used) and `ig-scan` emails the owner. Once the switch is on, queued DMs go out on their own within about 5 minutes.

### Nov 30: scholarship button first, follow by keyword
- The DM's button now opens the **scholarship page** (`ig_settings.link_button_title`, default "View scholarship") when the campaign link is one URL (`singleUrl`). Campaigns that list several schools stay plain text. The old "Follow us" button is gone from the first DM.
- Follow is offered in the bonus line: "Reply FOLLOW and I'll send you our Instagram page". `handleFollowKeyword` (in `ig-run`, every 5 minutes) reads `GET /{page_id}/conversations?platform=instagram`, and when a person's latest message is exactly FOLLOW it sends the Instagram link (`follow_button_url`) once; the message id is kept in `ig_dm_replies` (message text is never stored). Replying opens Instagram's 24-hour window, so the reply is allowed. Any other reply is left for a person.
- `STAMPS` had been sent the directory link; its campaign and `ig_link_aliases` row now point at the Stamps Scholars Program page.

## Facebook Page comment bot (Nov 30)
`fb-run` (every 5 minutes, pg_cron job `fb-run`) is the Facebook twin of `ig-run`: it lists the Page's Reels (`/video_reels`) and posts, creates an `fb_campaigns` row for each "Comment KEYWORD" caption (link copied from the matching Instagram campaign: same keyword, created within 3 days; else `ig_link_aliases`; else the directory link plus an alert), reads comments, sends the private reply (`POST /{page_id}/messages` with `comment_id`) and a public reply (`POST /{comment_id}/comments`). State lives in `fb_handled`; retry/setup/final handling and one-link-per-person-per-post work as in `ig-run`. `logic.ts` is a copy of `ig-run/logic.ts`.
Token: it uses `ig_settings.fb_page_token`, falling back to `page_token`. Facebook shows **no comments** to a token without `pages_read_user_content`, and public replies need `pages_manage_engagement`. The original token had neither. `meta-auth` (open its URL while logged in to Facebook) reconnects with the full scope list and stores a never-expiring Page token in `fb_page_token`. It needs the Supabase secret `META_APP_SECRET` and the redirect URI `https://jbqzuzuloxxnzjrbehgr.supabase.co/functions/v1/meta-auth` added to the Meta app's Facebook Login settings. `fb-run` emails once a day while the scopes are missing.
`env-probe` is a temporary function that lists secret names (not values) behind the cron secret; it can be deleted from the dashboard.

## Real-time comment alerts: `ig-webhook` (added 2026-12-16)
Why: the ELITE reel (Dg66WtRxctu) showed 7 comments but `GET /{media}/comments` returned `[]` for it, so `ig-run` could never see them (likely ad-related; the token has no ads scope). Meta's webhook pushes each comment with its id and username instead.
- Function `ig-webhook` (verify_jwt off). GET answers Meta's check when `hub.verify_token` equals `ig_settings.webhook_verify_token`. POST handles field `comments`: checks `X-Hub-Signature-256` with `META_APP_SECRET` when that secret exists; otherwise it re-fetches the comment from Graph and ignores events it cannot confirm.
- Same rules as `ig-run`: Active `ig_campaigns` row (post_id match first, else keyword match, newest campaign), questions go to `ig_needs_reply`, one link per person per campaign, DM (button, then plain fallback) then public reply, logged in `ig_handled`. `comment_id` is the claim, so `ig-run` and the webhook never double send. Log: `ig_run_log` job `webhook`.
- Meta dashboard steps (owner): App 1750057199438380 > Instagram > API setup with Instagram login/webhooks: Callback URL `https://jbqzuzuloxxnzjrbehgr.supabase.co/functions/v1/ig-webhook`, Verify token = value of `ig_settings.webhook_verify_token`, subscribe field `comments`. Old comments are not redelivered.
