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
- **I decided:** I defined the problem from firsthand experience after retiring and figuring out the process during my relocation from Nevada to Washington. I decided to build something that avoided the login hassle, but made sure privacy was still paramount. A web tool instead of an account-based portal because service members already deal with too many logins, and based on what we covered on data privacy, there is no reason a checklist tool needs your SSN, claim number, or medical info. I chose a one-question-per-screen layout with large text, tap-to-call numbers, and a single "Your next step" callout so it works for any vet, whether they are 22 or 65. After testing with an Air Force MSgt who is getting ready to retire, I simplified the step cards so the exact ID or document you need (like the DoD Benefits Number on the back of your ID card) appears right at the top before the phone number, and I made the calendar export easier to spot on a phone screen.
- **AI made (Claude):** the code for the site, the tool and the presentation slides, the plain-English wording and definitions from the official pages, and the checks of every link and number

## Did it work? / What I changed after testing
**How it was used, and by whom:** I had my friend, MSgt Stephen Butler, who is getting ready to retire, to check out the web tool. He opened the site on his phone, completed the 5-question intake for his retirement timeline, reviewed the generated checklist and agency links, tapped through several of the plain-English term definitions, and added his key deadlines to his calendar.

**Did it fix the problem? How do you know:** Yes. It took him less than 4 minutes to go from the home screen to a complete, ordered plan. He already knew about filing his VA claim, but the timeline flagged two windows he had not tracked closely: the 90-day window to enroll in TRICARE after retirement without a gap in coverage, and the 240-day window to convert SGLI to VGLI without answering health questions. Having the exact phone numbers and official links in one place saved him from digging across three different sites.

**What I changed after testing:** Butler mentioned that when he went to call an agency from his phone, he had to scroll down to figure out which ID number he needed to have ready. Based on that feedback, I moved the "what you'll need" callout (such as the DoD Benefits Number on the back of the military ID) to the top of each step right next to the phone number, and tightened the wording on the mobile view so the "Your next step" box is immediately visible without extra scrolling.
