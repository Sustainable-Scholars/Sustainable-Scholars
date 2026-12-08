---
name: success-circle-nurture-sequence
description: The 5-email, 7-day nurture sequence sent after a student or parent completes the Sustainable Scholars Matchmaking Forum and gets their top-3 email (Vision, Mission, Values, Product and People, How It Works), with the council review that shaped it, the personalization fields, the entry and exit rules, the compliance checklist and the open items. Use when writing, editing, testing, building or measuring the post-matchmaking email sequence or the three-tier Success Circle offer emails.
---

# Success Circle nurture sequence (Matchmaking Forum to booked call)

Status 2026-12-08: **LIVE. `ns_settings.mode` = `live`, `enroll_after` = 2026-12-01 00:00 ET, max 10 sends per 10-minute run.** Owner said "go live" and to email everyone who submitted a matchmaking form since 12/1/26, except the owner test account elite.life.7777@gmail.com (held out via an `ns_enrollments` row with status `enrolled` and an EXCLUDED note). 66 people enrolled at go-live; first emails go out at 8 AM ET the next morning (send window is 8 AM to 8 PM ET). Later steps follow the normal Day 0 schedule with at least 20 hours between emails, so earlier submitters get their emails on consecutive days until caught up. All 12 variants approved; `ns-run` v13, `ns-unsub`. The top-3 matchmaking email (`matchmaking-pdf-template`) is Day 0.
Source brief: the Perplexity chat the owner uploaded on 2026-12-07 (5 emails over 7 days, "we" voice, student track about 90%, parent track about 10%, Markdown deliverable). This file keeps that brief and fixes what the council found.

## Council review

**Strategist (what is strong)**
- The arc is right: Vision, Mission, Values, Product and People, How It Works, ending in one booking action. Each email has one job.
- Putting the $1 million goal inside the first two or three sentences, and tying it to the student's own college choice, is the strongest idea in the brief.
- Separating the student track from the parent track matches how the money decision is really made.

**Skeptic (what is weak or risky)**
1. It repeats Day 0. The student has just received a top-3 PDF and a book-a-call button. "We received your form" and a cold Vision email would feel like a reset. The sequence has to build on the PDF.
2. It ignores data we already hold. Every student has a real top 3, a real home state, real deadlines and a track (Circle or general). The brief used none of it, so every email is generic.
3. It invents urgency risk. Real deadlines exist on every pick; fake ones would damage the brand in a market full of scholarship scams.
4. Proof is missing. "$1 million" is a goal, not a result. No tier prices, no winner stories, no named partnerships exist yet, so Emails 4 and 5 cannot go out as written.
5. Compliance gaps: no unsubscribe line, no postal address, and the audience is 16 to 24, so many recipients are minors. A debt-free outcome must always be framed as a goal.
6. Sender voice is split: "The Sustainable Scholars team" in the brief, "Cameron Cary" in the approved matchmaking emails.
7. The general track (below 3.3 GPA, college students, no GPA) would get a Success Circle pitch it may not qualify for.

**Student voice (what makes them open it)**
- Short, specific, about me. Subject lines that name my school or my scholarship beat brand lines.
- I will not read five long emails. Each one needs a payoff in the first two lines and a single thing to do.

**Parent voice**
- Tell me what I am paying for, what my student still owns, and what it costs, in plain words. Let me forward it.

**Optimist (what this can become)**
- With top-3 data in the email, replies become a free research source: the school a student names tells us which university partnerships to pursue.
- Winner stories placed in Emails 2 and 4 can be reused on the website, Instagram and the booking page.
- A booked-call rate per email tells us which of the five does the work, so the sequence can shrink or grow on evidence.

**Operator (what it takes to run)**
- Exit the moment someone books (Base44 `Booking`, already synced by `mr-sync`), unsubscribes, replies, or enrolls.
- Send from info@ through the same Graph sender as matchmaking. Cap volume per run. Log every send.

## Changes made to the original plan
1. **Starts after Day 0.** Day 1 refers to the top-3 PDF the student already holds. Days: 1, 2, 4, 6, 7 after the matchmaking email.
2. **Personalization fields** from `mm_matchmaking` and the intake: `{{first_name}}`, `{{pick1_name}}`, `{{pick1_institution}}`, `{{pick1_amount}}`, `{{pick1_deadline}}`, `{{home_state}}`, `{{grade}}`. Urgency uses the real deadline of the student's own pick, never an invented one.
3. **One voice:** every email is signed Cameron Cary, written in "we" for the brand, with no em dashes.
4. **Tier emails carry "choose this if" and "you probably do not need this if" lines** and the prices: Funded Scholar $297, Accepted Scholar $897, Career-Ready Scholar $1,497, plus the 10x guarantee line.
5. **Proof is real:** Trinity’s testimony (Emails 2 and 4 parent) is the approved winner story. Nothing is claimed that is not shown.
6. **Compliance footer on every email:** unsubscribe link, postal address, "a debt-free degree is our goal, not a guarantee".
7. **Two tracks by who filled the form:** student (primary) and parent (separate payer path). The general-track student gets Emails 1 to 3 (value, no hard pitch) and a softer Email 4 until the tiers are confirmed for them.
8. **Measurement built in:** per email, opens, replies, booked calls and unsubscribes. A winner is judged on booked calls, not opens.

## Entry and exit rules
- **Enter:** the Day 0 matchmaking email shows status `sent` in `mm_matchmaking`, and the address is not in `mr_opt_outs` or an unsubscribe list.
- **Exit (stop all remaining emails):** any non-cancelled booking for the address or for the same intake form, an unsubscribe, an opt-out, or a Base44 Contact marked Do Not Email. Replies and enrollment are not detected automatically (set `ns_enrollments.status` by hand). On booking, the existing 24h, 1h and 5m reminders take over.
- **Duplicates:** one sequence per address. A student who submitted twice keeps the newest form.
- **Parent and student for the same student:** the student stays the primary advising contact; the parent gets the parent track at their own address.
- **Sending limits:** 5 emails maximum per person, at least 20 hours apart, only between 8 AM and 8 PM Eastern. Email 1 is due 24 hours after the Day 0 top-3 email.

## Approved email copy (live in `ns-run` v13)
The owner replied "Good" to every variant below on 2026-12-07. This is the exact wording in the code; if you change it, the approval gate holds that email until it is re-approved. Every email ends with the green **BOOK CALL** button (sustainable-scholars.org/book-call), then "Best regards," the Cameron Cary signature block with the logo, and the footer. Placeholders: `{{first_name}}` and, in Email 1, the recipient's own #1 pick from their top 3 (`pick1`). If no pick exists, it falls back to "your #1 pick"; if the deadline has passed, it says "Check its page for the current deadline."

Shared blocks used below:
- **STORY (Trinity):** "**Trinity’s Testimony:** As a first-generation high school student from Washington, D.C., she always dreamed of making it out of the city to pursue her dream of becoming a Veterinary Specialist. She reached out to Sustainable Scholars and got connected with our team to walk her through the process of landing her first college offer." / "After 8 weeks of our one-on-one coaching and training sessions, she’s secured **2 full ride offers** (red, bold) to pre-vet programs that aligned with her goals of graduating debt free! Here is how she describes the program:" / quote box (gold left border, space above and below): "“My favorite memory would be receiving my own tracker and college plan because for me I was losing track of everything and didn’t really have the time to research colleges/universities.”" Student close: "The best part is this success story could be **YOU**! If you are ready to filter through the clutter of scholarships to find the path to securing your debt free degree, click the link below to book your call with our team:" Parent close: "The best part is this success story could be **your student’s**! If you are ready to find the path to securing your family’s debt free degree, click the link below to book a call with our team:"
- **TIERS table** (headers wide enough for two lines max; "Choose this if" on one line; last column wider): columns *Option | What you get | Choose this if | You probably don’t need this if*.
  - The Funded Scholar: a list of merit scholarships you can already win, a deadline tracker set up for you, and a monthly planning meeting. / You can do the applying yourself and want a clear list and plan. / You still need help choosing colleges or writing essays.
  - The Accepted Scholar: everything in the Funded Scholar, plus a merit-based college list, essay coaching, scholarship stacking sessions and bi-weekly coaching. / You want the college choice and the money handled together. / Your college list and essays are already finished.
  - The Career-Ready Scholar: everything in the Funded Scholar and Accepted Scholar, plus outreach to university admissions offices, network-building sessions, a 4-year plan with internship roadmaps. / You see college as a launch into a career, not only a way in. / You mainly need help paying for the first year.
- **PRICES:** "**Pricing:**" then The Funded Scholar: $297; The Accepted Scholar: $897; The Career-Ready Scholar: $1,497.
- **GUARANTEE:** "**Our guarantee:** a 10x return in scholarships secured for you [parent: your student], or we will refund you all of your money." **Owner definition of "10x" (2026-12-08):** we find a school or nonprofit willing to fund 10 times the amount the family paid, as total value over the college years. Minimums: Funded Scholar $297 -> $2,970; Accepted Scholar $897 -> $8,970; Career-Ready Scholar $1,497 -> $14,970 (about $3,750 a year over 4 years). Still to write into the contract: whether the minimum counts offers made or offers accepted, whether a multi-year award counts at full four-year value, how long we have to deliver, what the student must do to stay eligible for the refund (apply, respond, accept), what happens if the family declines a qualifying offer, and how and when the refund is paid. **Owner answers 2026-12-08:** offers made count (acceptance not required); multi-year awards count at full value; deadline is before the first day of college; refund requires 80% session attendance (miss at most 2 of 10), applications to at least 5 schools with the steps documented in writing; full amount refunded promptly, no longer holding than necessary; a declined offer does not void the guarantee. Full summary and open questions: `guarantee-terms-draft.md` in this folder. Have an attorney review the contract wording before live sends.
- **Under-18 line (italic):** "Students under 18 need a parent or guardian’s approval before signing any agreement with us."
- **Terms line (v13, 2026-12-08, owner confirmed, no test resend):** directly under the guarantee, italic: "Terms apply, including session attendance and school application requirements. They are put in writing before you sign anything." Added to student circle 4 and parent circle 4. There is no link yet; add one once the terms page exists (that will need re-approval).
- **Free first call:** "Your first one-on-one with us is free."

## Student track (primary)

### Email 1, Day 1: Vision
Subject: {{first_name}}, did you see your #1 pick?

Hi {{first_name}},

If the price tag vanished tomorrow, which college would you pick?

We started Sustainable Scholars to connect high-achieving students with academic and leadership scholarships that make college graduation possible!

Our goal this year is to **eliminate $1 million** in student debt with the Sustainable System.

Reviewing your top 3 sheet is the first step. {{pick1_name}} at {{pick1_institution}} is worth up to {{pick1_amount}}. The deadline is {{pick1_deadline}}.

If you would like to be a part of this $1 million journey to lock in your debt free degree, click the link below to book your first call with our team!

[BOOK CALL]

Strategy: Open with a question the student can answer in ten seconds, then the mission and the $1 million goal. Tie it to the pick they already hold and its real deadline. One action: book.

### Email 2, Day 2: Mission (testimony)
Subject: Meet Trinity: 2 full ride offers after 8 weeks

Hi {{first_name}},

We know landing a scholarship for college may seem overwhelming, so we thought it would be best to share a testimony from one of our current participants.

[STORY, student version]

[BOOK CALL]

Strategy: Proof first. One real participant, one result, in her own words, then a direct invitation.

### Email 3, Day 4: Values (A.C.T.)
Subject: What we will tell you if the numbers do not work

Hi {{first_name}},

Here at Sustainable Scholars, at our core we value how we A.C.T. as we guide you through your scholarship journey.

But we aren’t talking about Hollywood acting, we are talking about:
- **Authenticity:** we work with you directly to highlight the best parts of your unique identity
- **Communication:** we empower you to clearly communicate your dreams and aspirations
- **Technique:** we share the tools and winning strategies that unlock new ways of thinking

Now it’s your turn! If you are ready to A.C.T. with intentionality and take the next step to securing your debt-free degree, then click the link below to schedule your first meeting!

[BOOK CALL]

### Email 4, Day 6: Product and people
**Circle track.** Subject: How much help do you actually want?

Hi {{first_name}},

Some students only need a clear list and a plan, and can do the work themselves. Others want someone beside them for every school, scholarship and deadline. Those are different needs and should not cost the same.

The Success Circle has three paid advisory options, plus access to the Sustainable Scholars platform:

[TIERS] [PRICES] [GUARANTEE, student]

Terms are covered on your call and put in writing before you sign anything. Your first one-on-one with us is free. If someone else is helping pay, forward them this email.

[Under-18 line] [BOOK CALL]

**General track.** Subject: What we can do for you, and what we cannot

Hi {{first_name}},

We want to be straight with you.

Our paid advising options are built for students with a certain profile, and based on what you told us, they are probably not the right fit for you right now. We would rather say that than sell you something that will not move the needle.

Here is what we can do for free:
- You already have your top 3. Open each one and check the requirements and deadlines.
- Search our database of more than 10,000 scholarships at sustainable-scholars.org and save the ones that fit.
- Book a free one-on-one. We will tell you honestly what to focus on next, even if that doesn’t require payment.

[BOOK CALL]

### Email 5, Day 7: How it works
Subject: Your next step, {{first_name}}

Hi {{first_name}},

You have already done step one: you told us where you are starting. Here is how we use it.

1. **We talk with you.** In our first one-on-one we cover your goals, your timeline, and your biggest college funding question. Your first one-on-one with us is free. A parent or guardian is welcome.
2. **We research what fits.** If we work together, we look at university scholarship programs, eligibility, and deadlines, within the package you choose.
3. **We plan past the acceptance letter.** The Sustainable System connects your funding decisions to a four-year roadmap: staying on track academically, building your network, working through setbacks, and preparing for what comes after graduation.

Bring the one question you most want answered. You do not need to have the rest figured out.

[Under-18 line] [BOOK CALL]

## Parent track (separate payer path)

### Email 1, Day 1: Vision
Subject: What would make your student's first choice affordable?

Hello {{first_name}},

Your student is working to get into college, and you are working out ***how to pay for it***.

Figuring out how to pay for college shouldn’t be another full-time job!

With Sustainable Scholars on your side we will connect your high-achieving students with academic and leadership scholarships that align with your mission of sending them to college without student debt!

Our goal is to eliminate $1 million in student debt one student at a time.

So now it’s your turn, are you ready to secure your debt-free degree?

[BOOK CALL]

### Email 2, Day 2: Mission (testimony)
Subject: How one student landed 2 full ride offers

Hello {{first_name}},

We know landing a scholarship for your child may seem overwhelming, so we thought it would be best to share a testimony from one of our current participants.

[STORY, parent version]

[BOOK CALL]

### Email 3, Day 4: Values (A.C.T.)
Subject: What we tell you when the funding is not there yet

Hello {{first_name}},

Here at Sustainable Scholars, at our core we value how we A.C.T. as we guide your student through their scholarship journey.

But we aren’t talking about Hollywood acting, we are talking about:
- **Authenticity:** we work with your student to highlight the best parts of their unique identity
- **Communication:** we empower your student to clearly communicate their dreams and aspirations
- **Technique:** we share the tools and winning strategies that unlock new ways of thinking

Now it’s your turn! If you are ready to A.C.T. with intentionality and take the next step to securing your family’s debt-free degree, then click the link below to schedule your first meeting!

[BOOK CALL]

### Email 4, Day 6: Product and people
**Circle track.** Subject: What are families paying for in the Success Circle?

Hello {{first_name}},

Before paying for scholarship advising, you should be able to answer three questions:
1. What will the team handle?
2. What will your student handle?
3. What is the value that we get from this decision?

Here’s the Breakdown:

[TIERS] [PRICES] [GUARANTEE, parent]

Exact terms, including how long platform access lasts, are covered on a call and put in writing before anything is signed. Your first one-on-one with us is free.

[STORY, parent version] [Under-18 line] [BOOK CALL]

**General track.** Subject: What we can do for your family, and what we cannot

Hello {{first_name}},

We want to be transparent.

Our paid advising options are built for students with a certain profile, and based on your student’s answers they are probably not the right fit right now.

We would rather tell you that than take your money.

What we can do for free:
- Your student already has a top 3 list with requirements and deadlines.
- Our database of more than 10,000 scholarships is searchable at sustainable-scholars.org.
- A free one-on-one where we tell you honestly what to focus on next.

[BOOK CALL]

### Email 5, Day 7: How it works
Subject: Bring your student and one funding question

Hello {{first_name}},

The Matchmaking Forum gives us a starting point.

The one-on-one tells us what your student wants and what your family needs to know before deciding how much support makes sense.

We would like your student on the call, so we hear their priorities directly.

Your first one-on-one with us is free, so what’s holding you back from securing your debt free degree?

[BOOK CALL]

P.S. Bring the question that would make your next college decision easier!

[Under-18 line]

## Footer for every email (required)
Signature: "Best regards," Cameron Cary, Sustainable Scholars Founder, with the logo and sustainable-scholars.org. Then a rule and: `Sustainable Scholars LLC, 2807 N Parham Rd, Ste 320 #7106, Henrico, VA 23294. You are receiving this because you completed our Matchmaking Form. A debt-free degree is our goal, not a guarantee.` and a grey **Unsubscribe** button (one click, `ns-unsub`).

## Before this can send
| Item | Who | Notes |
|---|---|---|
| Written contract terms for the 10x guarantee (definition now set, see GUARANTEE block; timeframe, offer-vs-accepted and refund conditions still open) and billing terms | Owner, attorney | Prices are in Email 4; the guarantee promise needs contract language before sending. |
| Winner story | Done | Trinity, approved wording in Emails 2 and 4 (parent). |
| Does the Matchmaking Forum record student vs parent? | Owner / Base44 | Without it the parent track cannot route. |
| Is the one-on-one free, how long, bookable from the confirmation page? | Owner | Email 5 and Day 0 page. |
| Postal address and unsubscribe link/list | Owner | CAN-SPAM. |
| Minors: how to treat students under 18 (parent copy, consent wording) | Owner, advisor | Flag for review before sending to under-18 addresses. |
| University partnerships safe to name | Owner | None are named in the drafts. |
| Who gets the sequence: Circle track only, or general track too | Owner | Decided: general track gets the same 5 emails with the soft Email 4. |

## Owner answers (2026-12-07)
- Tier names and prices: The Funded Scholar $297, The Accepted Scholar $897, The Career-Ready Scholar $1,497. Guarantee: a 10x return in scholarships secured, or a full refund. Billing terms (one-time or monthly) and the written definition of 10x are still open.
- Winner story: Trinity, first-generation student from Washington, D.C., 2 full ride offers to pre-vet programs after 8 weeks; quote from the Success Circle feedback survey (see the STORY block).
- Intake form records student vs parent (`IntakeForm.completed_by`).
- First one-on-one is free, never more than 3 free sessions going forward, bookable at sustainable-scholars.org/book-call.
- General-track students get the same 5-email sequence, but Email 4 is the transparent "what we can and cannot do" version with no paid tiers.
- Address: Sustainable Scholars LLC, 2807 N Parham Rd, Ste 320 #7106, Henrico, VA 23294. Unsubscribe is one click.
- Students under 18 need parent approval before signing any contract (stated in Emails 4 and 5).

## Built system
- Tables: `ns_settings` (mode dry|live, enroll_after, max_per_run), `ns_enrollments`, `ns_sends`, `ns_unsubs`, `ns_approvals`.
- `ns-run` (pg_cron `ns-run`, every 10 min): enrolls people whose Day 0 email has status `sent` after `enroll_after`, sends due emails (days 1,2,4,6,7; 8 AM to 8 PM ET; 20+ hours apart; max 10 per run), stops a person for good on unsubscribe, `mr_opt_outs`, a Base44 Contact marked Do Not Email, or any non-cancelled booking.
  - **Approval gate (v12, 2026-12-08):** an email variant is sent only if `ns_approvals` holds a row for it whose `copy_hash` matches a SHA-256 of the current subject+body. Any wording change breaks the match and holds that variant (counted as `blocked_unapproved`, nobody is skipped past it) until re-approved. Variant keys: `role/track/step` (track only matters at step 4), 12 in all. Admin calls (POST ns-run with x-cron-secret): `{"approvals":true}` lists status; `{"approve_all_current":true}` or `{"approve":["student/circle/4"]}` approves the wording as deployed; `{"revoke":[...]}` withdraws. All 12 approved 2026-12-07/08 after the owner replied "Good" to each test email. Workflow for a copy change: edit, deploy, send `test_all`, owner replies Good, then approve those variants.
  - **Stop rules (v11, 2026-12-08):** every run re-reads live Base44 `Booking` (not only the `mr_meetings` copy, which lags up to 5 min) and `Contact.email_opt_out`. A booking counts if its email matches the enrollment OR its `intake_form_id` matches the enrollment's `intake_id` (so a parent booking under a different email still stops the student's emails, and the reverse). Unsubscribes are re-checked again immediately before each send. If the live check cannot be read, nothing is sent that run (fails closed). Tested in dry mode 2026-12-08: unsubscribed and booked enrollments both exited.
- `ns-unsub`: one-click unsubscribe link in every footer.
- Owner preview: POST `{"test_all": true}` to `ns-run` sends all 12 variants to the owner only.
- Not detected automatically: replies and enrollment. Set `ns_enrollments.status` to `replied` or `enrolled` by hand.
- Test sends use a sample pick ("Sample Merit Scholarship"); real sends use the recipient’s own #1 pick from `top3`.
- To go live: `update ns_settings set mode='live'`. The 98 students already emailed are NOT enrolled (enroll_after = build time); change `enroll_after` to backfill.
