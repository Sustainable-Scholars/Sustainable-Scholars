---
name: success-circle-nurture-sequence
description: The 5-email, 7-day nurture sequence sent after a student or parent completes the Sustainable Scholars Matchmaking Forum and gets their top-3 email (Vision, Mission, Values, Product and People, How It Works), with the council review that shaped it, the personalization fields, the entry and exit rules, the compliance checklist and the open items. Use when writing, editing, testing, building or measuring the post-matchmaking email sequence or the three-tier Success Circle offer emails.
---

# Success Circle nurture sequence (Matchmaking Forum to booked call)

Status 2026-12-07: **sender built (`ns-run`, `ns-unsub`), running in `dry` mode: nothing is sent to students until `ns_settings.mode` is set to `live`.** The top-3 matchmaking email (`matchmaking-pdf-template`) is Day 0 and is already live. This sequence starts the day after it.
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
4. **Tier emails carry "choose this if" and "you probably do not need this if" lines**, with prices left as `[ ]` until the offer sheet is confirmed.
5. **Proof slots are explicit** (`[WINNER STORY]`) and stay empty until a winner approves one. Nothing is claimed that is not shown.
6. **Compliance footer on every email:** unsubscribe link, postal address, "a debt-free degree is our goal, not a guarantee".
7. **Two tracks by who filled the form:** student (primary) and parent (separate payer path). The general-track student gets Emails 1 to 3 (value, no hard pitch) and a softer Email 4 until the tiers are confirmed for them.
8. **Measurement built in:** per email, opens, replies, booked calls and unsubscribes. A winner is judged on booked calls, not opens.

## Entry and exit rules
- **Enter:** the Day 0 matchmaking email shows status `sent` in `mm_matchmaking`, and the address is not in `mr_opt_outs` or an unsubscribe list.
- **Exit (stop all remaining emails):** a booking exists for the address (`Booking.status` confirmed or completed), the person replies, unsubscribes, or is marked enrolled. On booking, send appointment prep instead (the existing 24h, 1h and 5m reminders already cover this).
- **Duplicates:** one sequence per address. A student who submitted twice keeps the newest form.
- **Parent and student for the same student:** the student stays the primary advising contact; the parent gets the parent track at their own address.
- **Sending limits:** 5 emails maximum per person, never two in one day, nothing between 8 PM and 7 AM Eastern.

## Student track (primary)

### Email 1, Day 1: Vision
Subject: {{first_name}}, did you see your #1 pick?
Preview: Our $1 million goal starts with your school list.

Hi {{first_name}},

If the price tag vanished tomorrow, which college would you pick?

We started Sustainable Scholars to connect high-achieving students with the academic and leadership scholarships that make that school possible. Our goal is to help students avoid $1 million in student debt through the Sustainable System.

Your top 3 sheet is a first look. {{pick1_name}} at {{pick1_institution}} is worth up to {{pick1_amount}}, and its deadline is {{pick1_deadline}}.

Hit reply with the school you would choose if cost were not a factor. Not sure yet? Tell us what you want in a college.

Cameron Cary
Sustainable Scholars

Strategy: Open with a question the student can answer in ten seconds, then put the mission and the $1 million goal in the second paragraph. Tie both to the pick they already hold and its real deadline. Ask for one reply that gives us a practical starting point for the one-on-one.

### Email 2, Day 2: Mission
Subject: Why we only picked 3 for you
Preview: A short list beats 100 links.

Hi {{first_name}},

A list of 100 scholarships is not help. You cannot tell which five are worth your time.

We pick the few that fit your grades, your state, and what you have actually done. Say you spent two years tutoring younger students. A leadership scholarship that asks how you helped others gives you a real story to tell. An award with a residency rule you do not meet should not take another minute.

Try this on one scholarship you saved: do we know it fits my eligibility, my experience, and my timeline? If one answer is missing, that is your next thing to check.

[WINNER STORY: one approved student, the award, what the student did, what we did]

Cameron Cary

Strategy: Show how we think by explaining why a scholarship makes the list and why another does not. Give the student a filter they can use today without buying anything. Add one approved winner story as proof, framed as one student's result, not a promise.

### Email 3, Day 4: Values
Subject: What we will tell you if the numbers do not work
Preview: How we ACT when college gets expensive.

Hi {{first_name}},

Say you get into your first choice, and a gap is still there between your aid and what your family can pay. We will not tell you to count on a scholarship that has not come through.

That is what we mean when we say we ACT:
- Authenticity: we tell you when the numbers do not work yet.
- Communication: we separate what is confirmed from what is still uncertain.
- Technique: we turn the next decision into specific steps.

Try it now. Pick one school on your list and write down one cost you know and one you still need to confirm.

Cameron Cary

Strategy: Put the three values inside a decision where they cost us something, so honesty is shown rather than claimed. Let the student practice the method in a two-minute task. Keep the pitch out until trust is built.

### Email 4, Day 6: Product and people
Subject: How much help do you actually want?
Preview: Three options, what each includes, what you still own.

Hi {{first_name}},

Some students only need a clear list and a plan, and can do the work themselves. Others want someone beside them for every school, scholarship and deadline. Those are different needs and should not cost the same.

The Success Circle has three paid advisory options and access to the Sustainable Scholars platform:

| Option | Fee | Choose this if | You probably do not need this if |
| :-- | --: | :-- | :-- |
| [Tier 1] | [price, terms] | [need] | [not a fit] |
| [Tier 2] | [price, terms] | [need] | [not a fit] |
| [Tier 3] | [price, terms] | [need] | [not a fit] |

You do not have to pick one before we talk. If someone else is helping pay, forward them this email.

[Compare options and read a student story]

Cameron Cary

Strategy: Start with how much help the student wants, not which tier we want to sell. Make it easy to forward to whoever pays and to rule options out. Place one approved story next to the options without implying every student gets the same result.

### Email 5, Day 7: How it works
Subject: Your next step, {{first_name}}
Preview: Bring one question to a one-on-one.

Hi {{first_name}},

You have already done step one: you told us where you are starting. Here is how we use it.

1. We talk with you. In a one-on-one we cover your goals, your timeline and your biggest college funding question. A parent or guardian is welcome.
2. We research what fits. If we work together, we look at university scholarship programs, eligibility and deadlines, within the package you choose.
3. We plan past the acceptance letter. The Sustainable System connects your funding decisions to a four-year roadmap: staying on track academically, building your network, working through setbacks, and preparing for what comes after graduation.

[BOOK YOUR ONE-ON-ONE]

Bring the one question you most want answered. You do not need to have the rest figured out.

Cameron Cary

Strategy: Make the call the next step in a process the student already started, not a surprise pitch. Separate what happens in the conversation from what comes after enrollment. End on one action and one thing to bring.

## Parent track (separate payer path)

### Email 1, Day 1: Vision
Subject: What would make your student's first choice affordable?
Preview: Getting in is half the decision.

Hi {{first_name}},

Your student is working to get into college. You are working out how to pay for it.

Our mission is to connect high-achieving students with academic and leadership scholarships, and our goal is to help students avoid $1 million in student debt through the Sustainable System. For your family, that starts with which colleges are within reach, which scholarships are worth pursuing, and what costs would still be yours.

Reply with the one college cost question your family most wants answered.

Cameron Cary

Strategy: Name the family's decision before the brand. Connect the $1 million goal to what the family may still owe. Ask for one question, not a purchase.

### Email 2, Day 2: Mission
Subject: What makes a scholarship worth your student's time?
Preview: Start with fit, not the size of the list.

A scholarship can sound perfect and still be a poor use of time. For example, your student may meet an award's academic rules while the award needs a separate application. Pick one college on your student's list together and check whether its merit scholarships have a separate application or deadline.

[WINNER STORY, parent view]

Cameron Cary

Strategy: Explain that our work is about fit, not more links. Give the parent a task to do with the student, so the search does not become the parent's burden. Show proof with one approved story.

### Email 3, Day 4: Values
Subject: What we tell you when the funding is not there yet
Preview: We will not build your plan on money you have not been offered.

If your student's favorite college still leaves a gap after confirmed aid, we will say so. That is how we ACT: Authenticity (we do not treat a possible award as money you can count on), Communication (what is confirmed, what is pending, who does what), Technique (we help your student compare options and take the next step).

Try this question together: which costs and awards are confirmed, and which are we still waiting on?

Cameron Cary

Strategy: Show candor in the moment a family would most want a different answer. Define good communication as what is known, what is uncertain and who owns the next step. Give them one question to use at home.

### Email 4, Day 6: Product and people
Subject: What are families paying for in the Success Circle?
Preview: Fees, scope, and what your student still owns.

Before paying for scholarship advising, you should be able to answer three questions: what will the team handle, what will our student handle, and what does it cost? Our comparison shows the fee, the advisory support, the terms of platform access, and where each option stops.

[Compare options and read a student story]

You do not need to choose before we talk.

Cameron Cary

Strategy: Answer the payer's questions on cost, scope and responsibility directly. Show what each option does not include so families can rule out extras. Use one verified story to show the service without promising an award.

### Email 5, Day 7: How it works
Subject: Bring your student and one funding question
Preview: What to expect from the one-on-one.

The Matchmaking Forum gives us a starting point. The one-on-one tells us what your student wants and what your family needs to know before deciding how much support makes sense. We would like your student on the call so we hear their priorities directly.

[BOOK A FAMILY ONE-ON-ONE]

Bring the question that would make your next college decision easier.

Cameron Cary

Strategy: Explain what the form started and what the call adds. Invite the student so the advice reflects both their goals and the family's budget. Make booking the only action.

## Footer for every email (required)
`Sustainable Scholars, [postal address]. You are receiving this because you completed our Matchmaking Forum. [Unsubscribe]. A debt-free degree is our goal, not a guarantee.`

## Before this can send
| Item | Who | Notes |
|---|---|---|
| Three tiers: names, fees, terms, deliverables, platform access period | Owner | Emails 4 cannot send with `[ ]` placeholders. |
| One approved winner story (award, what the student did, what we did) | Owner | Emails 2 and 4. |
| Does the Matchmaking Forum record student vs parent? | Owner / Base44 | Without it the parent track cannot route. |
| Is the one-on-one free, how long, bookable from the confirmation page? | Owner | Email 5 and Day 0 page. |
| Postal address and unsubscribe link/list | Owner | CAN-SPAM. |
| Minors: how to treat students under 18 (parent copy, consent wording) | Owner, advisor | Flag for review before sending to under-18 addresses. |
| University partnerships safe to name | Owner | None are named in the drafts. |
| Who gets the sequence: Circle track only, or general track too | Owner | Draft assumes full sequence for Circle, Emails 1 to 3 plus a soft Email 4 for general. |

## Owner answers (2026-12-07)
- Tier names: The Funded Scholar, The Accepted Scholar, The Career-Ready Scholar (offer pitch file). Prices are not set, so Email 4 says fees and terms are covered on the call and put in writing before signing.
- Winner story: Trinity H., Washington, D.C., full ride offers from two HBCUs, still waiting on other schools; quote from the Success Circle feedback survey.
- Intake form records student vs parent (`IntakeForm.completed_by`).
- First one-on-one is free, never more than 3 free sessions going forward, bookable at sustainable-scholars.org/book-call.
- General-track students get the same 5-email sequence, but Email 4 is the transparent "what we can and cannot do" version with no paid tiers.
- Address: Sustainable Scholars LLC, 2807 N Parham Rd, Ste 320 #7106, Henrico, VA 23294. Unsubscribe is one click.
- Students under 18 need parent approval before signing any contract (stated in Emails 4 and 5).

## Built system
- Tables: `ns_settings` (mode dry|live, enroll_after, max_per_run), `ns_enrollments`, `ns_sends`, `ns_unsubs`.
- `ns-run` (pg_cron `ns-run`, every 10 min): enrolls people whose Day 0 email has status `sent` after `enroll_after`, sends due emails (days 1,2,4,6,7; 8 AM to 8 PM ET; 20+ hours apart; max 10 per run), stops a person for good on unsubscribe, `mr_opt_outs`, a Base44 Contact marked Do Not Email, or any non-cancelled booking.
  - **Approval gate (v12, 2026-12-08):** an email variant is sent only if `ns_approvals` holds a row for it whose `copy_hash` matches a SHA-256 of the current subject+body. Any wording change breaks the match and holds that variant (counted as `blocked_unapproved`, nobody is skipped past it) until re-approved. Variant keys: `role/track/step` (track only matters at step 4), 12 in all. Admin calls (POST ns-run with x-cron-secret): `{"approvals":true}` lists status; `{"approve_all_current":true}` or `{"approve":["student/circle/4"]}` approves the wording as deployed; `{"revoke":[...]}` withdraws. All 12 approved 2026-12-07/08 after the owner replied "Good" to each test email. Workflow for a copy change: edit, deploy, send `test_all`, owner replies Good, then approve those variants.
  - **Stop rules (v11, 2026-12-08):** every run re-reads live Base44 `Booking` (not only the `mr_meetings` copy, which lags up to 5 min) and `Contact.email_opt_out`. A booking counts if its email matches the enrollment OR its `intake_form_id` matches the enrollment's `intake_id` (so a parent booking under a different email still stops the student's emails, and the reverse). Unsubscribes are re-checked again immediately before each send. If the live check cannot be read, nothing is sent that run (fails closed). Tested in dry mode 2026-12-08: unsubscribed and booked enrollments both exited.
- `ns-unsub`: one-click unsubscribe link in every footer.
- Owner preview: POST `{"test_all": true}` to `ns-run` sends all 12 variants to the owner only.
- Not detected automatically: replies and enrollment. Set `ns_enrollments.status` to `replied` or `enrolled` by hand.
- To go live: `update ns_settings set mode='live'`. The 98 students already emailed are NOT enrolled (enroll_after = build time); change `enroll_after` to backfill.
