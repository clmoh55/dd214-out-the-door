# DD-214 Out the Door

**Name:** Christian Mohlenhoff · BMIS 235 Final Project · Gonzaga University

**Live site:** _(add the .pages.dev link here once Cloudflare is connected)_

## What it is
A getting-out-of-the-military checklist for veterans of every age. You answer 5 quick questions (still in or already out, retiring or separating, your last day in uniform, your state, and a few things that fit you) and get one checklist with every agency's steps in order: what to do, the deadline, the official link and the phone number.

The problem statement (in my own words) is at the top of the home page.

## How it covers automation, analytics and AI
- **Automation:** the checklist builds itself from your answers and puts the steps in order. One button makes a calendar file with every deadline and appointment, with reminders.
- **Analytics:** "Your deadlines on one line" draws every agency's window (TRICARE, VGLI, VA claim, VA dental, FEDVIP, career counseling) on one timeline with today marked.
- **AI:** the plain-English step text and the "words to know" were written with AI (Claude) from the official pages, and every step links to its source.

## Built for every age
Big type with A / A+ / A++ buttons, one question per screen, a "Next up" box, a print view, works on phones, no sign-up, and it never asks for an SSN, benefits number, claim number or medical details.

## Files
- `index.html` — project home: the problem, the solution with a live example, did it work, my name
- `checklist.html` — the tool (setup questions, your plan, appointments, help numbers, words to know)
- `presentation.html` — the two-slide presentation: landing slide (name, problem, solution and takeaways cards) and the takeaways slide
- `styles.css` — one stylesheet for both pages
- `data.js` — **every step, deadline, phone number and definition in one place**, with the official link for each
- `app.js` — builds the checklist, the deadline line, appointments, calendar files and the print view
- `favicon.svg` — the dog-tag icon

## Keeping it accurate
All facts were checked against the official sites on **December 8, 2026** (VA.gov, TRICARE.mil, DFAS, DMDC milConnect and ID Card Office Online, BENEFEDS, DoD TAP, Military OneSource, the Labor Department's CareerOneStop, Washington WDVA and ESD). To change a deadline, a link or a phone number, edit the step in `data.js`. Dates are counted from the last day in uniform, which is the safe (earlier) way to count.

## Privacy
Answers, done marks and appointments are saved only in the browser on that device (`localStorage`). Nothing is sent anywhere.

## By hand vs by AI
- **I decided:** _(my words)_
- **AI made (Claude):** the code for both pages, the plain-English wording and definitions from the official pages, and the checks of every link and number
- **I checked it by:** _(my words: who tested it and what happened)_

## Did it work? / What I changed after testing
_(my words, after testing with another vet who is getting out)_
