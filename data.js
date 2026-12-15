/* =========================================================================
   data.js — every step, deadline, phone number and plain-English definition
   on the site lives in this one file, so it's easy to check and update.

   Where it comes from: each step links to the official page it was taken
   from (VA.gov, TRICARE.mil, DFAS, DMDC, BENEFEDS, DoD TAP, Military
   OneSource, Dept. of Labor's CareerOneStop, Washington WDVA and ESD).
   Plain-English wording was written with AI (Claude) from those pages.
   Last checked against the official sites: December 8, 2026.

   Words in [[double brackets]] become tap-to-explain words (see `words`).
   ========================================================================= */
(function () {
  'use strict';

  /* ---------- small date helpers the rules below use ---------- */
  const addYears = (d, n) => new Date(d.getFullYear() + n, d.getMonth(), d.getDate());
  const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const vgliLast = c => addDays(addYears(c.sep, 1), 120);       // 1 year and 120 days after
  const yearAfter = c => addYears(c.sep, 1);                     // 1 year after
  const ifUnsure = (c, s) => (c.unsure ? s : '');

  /* ---------- agencies: who you deal with ---------- */
  const agencies = {
    va:       { name: 'VA', long: 'VA (Veterans Affairs)', does: 'Disability pay, health care, GI Bill, home loans and life insurance.', c: '#2b5fc4', phones: ['myva411'] },
    tricare:  { name: 'TRICARE', long: 'TRICARE (military health plan)', does: 'Health coverage for retirees and their families, and short-term coverage when you separate.', c: '#0f7a70', phones: ['trieast', 'triwest'] },
    dod:      { name: 'DoD', long: 'DoD: ID cards, DEERS, TAP and records', does: 'ID cards, DEERS, transition classes and your DD-214.', c: '#5a7240', phones: ['deers'] },
    dfas:     { name: 'DFAS', long: 'DFAS (military pay)', does: 'Retired pay, the Survivor Benefit Plan, CRDP and CRSC.', c: '#94602d', phones: ['dfas'] },
    life:     { name: 'VGLI', long: 'Life insurance (OSGLI, for VA)', does: 'Keeping your SGLI life insurance after you get out.', c: '#7e4592', phones: ['osgli'] },
    benefeds: { name: 'BENEFEDS', long: 'BENEFEDS (FEDVIP dental and vision)', does: 'Dental and vision plans for military retirees.', c: '#b4560f', phones: ['benefeds'] },
    state:    { name: 'State', long: 'Your state', does: 'State veteran benefits and unemployment.', c: '#56657a', phones: [] },
    help:     { name: 'Free help', long: 'Free help (VSOs)', does: 'Accredited reps who help with VA claims for free.', c: '#b0244a', phones: ['myva411'] }
  };

  /* ---------- phone numbers (checked Dec 8, 2026) ---------- */
  const phones = {
    myva411:  { t: 'MyVA411, VA main line (24/7)', s: 'MyVA411', n: '800-698-2411' },
    vaben:    { t: 'VA benefits and claims', s: 'VA benefits', n: '800-827-1000' },
    vahealth: { t: 'VA health care', s: 'VA health care', n: '877-222-8387' },
    vatech:   { t: 'VA.gov sign-in and tech help', s: 'VA.gov help', n: '866-279-3677' },
    gibill:   { t: 'GI Bill', s: 'GI Bill', n: '888-442-4551' },
    solid:    { t: 'VA Solid Start', s: 'Solid Start', n: '800-827-0611' },
    vetcenter:{ t: 'Vet Center Call Center (counseling)', s: 'Vet Centers', n: '877-927-8387' },
    trieast:  { t: 'TRICARE East (Humana Military)', s: 'TRICARE East', n: '800-444-5445' },
    triwest:  { t: 'TRICARE West (TriWest)', s: 'TRICARE West', n: '888-874-9378' },
    tfl:      { t: 'TRICARE For Life (WPS)', s: 'TRICARE For Life', n: '866-773-0404' },
    deers:    { t: 'DEERS Support Office', s: 'DEERS', n: '800-538-9552' },
    dfas:     { t: 'DFAS Retired Pay', s: 'DFAS', n: '800-321-1080' },
    osgli:    { t: 'OSGLI, for VGLI life insurance', s: 'OSGLI', n: '800-419-1473' },
    benefeds: { t: 'BENEFEDS, for FEDVIP dental and vision', s: 'BENEFEDS', n: '877-888-3337' },
    mos:      { t: 'Military OneSource (24/7)', s: 'Military OneSource', n: '800-342-9647' },
    wdva:     { t: 'Washington Dept. of Veterans Affairs (WDVA)', s: 'WDVA', n: '800-562-2308' },
    waesd:    { t: 'Washington unemployment (ESD)', s: 'WA unemployment', n: '800-318-6022' }
  };

  /* ---------- the steps ----------
     show(c)  : does this step apply to this person?
     when(c)  : { type: 'now' | 'any' | 'from' | 'due', open, due, label, late, note, also }
     tl(c)    : bar on the deadline line { s: start, e: end, x: lighter extension, dots: [] }
     after(c) : what you can still do once the window has closed
     c = answers + dates. c.d(n) = n days after your last day in uniform.          */
  const items = [
    {
      id: 'unsure', agency: 'dod', short: 'How you are leaving',
      show: c => c.unsure,
      title: 'Find out for sure how you are leaving',
      why: 'Retiring and separating change your health coverage, ID card and pay. Your orders say which one applies. Until you know, this list shows both.',
      steps: ['Look at your separation or retirement orders.', 'Still not sure? Ask your base separations or personnel office.', 'Then tap \u201cChange my answers\u201d at the top.'],
      when: () => ({ type: 'now' })
    },
    {
      id: 'login', agency: 'va', short: 'VA.gov sign-in',
      show: () => true,
      title: 'Set up one sign-in for VA.gov',
      why: 'You will use it to file claims, check payments and manage VA appointments. VA.gov takes a [[Login.gov]] or [[ID.me]] account. DS Logon no longer works there.',
      steps: ['Open VA’s page on creating an account and pick Login.gov or ID.me.', 'Make the account and verify who you are. Have a photo ID handy.', 'Sign in to VA.gov once to make sure it works.'],
      ready: ['A driver’s license or other photo ID', 'Your phone, for sign-in codes'],
      links: [{ t: 'VA: create your sign-in account', u: 'https://www.va.gov/resources/creating-an-account-for-vagov/' }],
      phones: ['vatech'],
      when: () => ({ type: 'now' })
    },
    {
      id: 'dd214', agency: 'dod', short: 'DD-214',
      show: () => true,
      title: c => c.in ? 'Check your DD-214 before you sign, then keep copies' : 'Keep copies of your DD-214',
      why: 'You will need it almost everywhere. Most offices ask for your [[DD-214]], and most want the [[Member 4 copy]].',
      steps: c => [].concat(
        c.in ? ['Read your DD-214 worksheet carefully before you sign. Fixing a mistake later takes much longer.'] : [],
        ['Make a few paper copies and keep the original somewhere safe.', 'Save a scan or a clear phone photo of it.', 'Lost it? Request a free copy through VA.gov or the National Archives.']),
      ready: c => c.in ? ['Your DD-214 worksheet from your out-processing office'] : ['Your DD-214, or a clear scan of it'],
      links: [{ t: 'VA: get your military records', u: 'https://www.va.gov/records/get-military-service-records/' },
              { t: 'National Archives: military service records', u: 'https://www.archives.gov/veterans/military-service-records' }],
      when: () => ({ type: 'now' })
    },
    {
      id: 'tap', agency: 'dod', short: 'Start TAP',
      show: c => c.in,
      title: 'Start your Transition Assistance Program (TAP)',
      why: '[[TAP]] is required. Your initial counseling and pre-separation counseling must be done no later than 365 days before your last day. Retirees can start up to 2 years out.',
      steps: ['Call your base transition (TAP) office and book initial counseling.', 'Finish pre-separation counseling.', 'Sign up for the TAP classes that fit your plans: a job, school, a trade or your own business.'],
      ready: ['Your planned last day in uniform'],
      links: [{ t: 'DoD Transition Assistance Program', u: 'https://www.dodtap.mil/' },
              { t: 'Military OneSource: separation checklist', u: 'https://www.militaryonesource.mil/transition-retirement/separation/military-separation-checklist/' }],
      phones: ['mos'], appt: 'tap',
      when: c => ({ type: 'due', due: c.d(-365), late: true, label: 'Start by', cal: 'start TAP by today' })
    },
    {
      id: 'sha', agency: 'dod', short: 'Separation exam',
      show: c => c.in,
      title: 'Book your Separation Health Assessment and copy your medical records',
      why: 'This exam records your health as you leave, and VA uses it for disability claims. Get a copy of your service treatment records while they are easy to reach.',
      steps: ['Call your military clinic and book the Separation Health Assessment.', 'Ask for a copy of your service treatment records.', 'Add the exam to My appointments so you don’t miss it.'],
      ready: ['Your planned last day in uniform', 'A list of any health problems from service'],
      links: [{ t: 'TRICARE: separating from active duty', u: 'https://tricare.mil/LifeEvents/Separating' }],
      appt: 'tricare',
      when: c => ({ type: 'due', due: c.d(0), late: true, label: 'Before your last day,', cal: 'before your last day in uniform' })
    },
    {
      id: 'bdd', agency: 'va', short: 'VA claim before you leave (BDD)',
      show: c => c.in && !c.has('rated') && !c.medical,
      title: 'File your VA disability claim before you get out (BDD)',
      why: 'Have injuries or health problems from service? Filing 180 to 90 days before your last day ([[BDD]]) lets VA do your exams while you are still in, so you get a decision sooner.',
      steps: ['Sign in to VA.gov and start your disability claim. Starting it online saves your start date ([[Intent to File]]).', 'Upload your service treatment records and the Separation Health Assessment Part A.', 'Go to every exam VA schedules, and add each one to My appointments.'],
      ready: ['Your planned last day', 'Your service treatment records', 'Separation Health Assessment, Part A (your self-assessment)'],
      watch: 'Free help is available from a [[VSO]]. Never pay anyone to file your first claim.',
      links: [{ t: 'VA: pre-discharge claim (BDD)', u: 'https://www.va.gov/disability/how-to-file-claim/when-to-file/pre-discharge-claim/' }],
      phones: ['vaben'], appt: 'cp',
      when: c => ({ type: 'due', open: c.d(-180), due: c.d(-90), label: 'File by', cal: 'last day to file through BDD' }),
      tl: c => ({ s: c.d(-180), e: c.d(-90) }),
      after: () => 'Fewer than 90 days left? You can’t use BDD now, but you can still file before you get out, or within 1 year after so your VA pay can start the day after your last day.'
    },
    {
      id: 'ides', agency: 'va', short: 'IDES',
      show: c => c.in && c.medical,
      title: 'Stay on top of your IDES case',
      why: 'If you are being medically retired through [[IDES]], VA gives you a proposed disability rating before you leave. Keep every IDES appointment, and ask your [[PEBLO]] when something isn’t clear.',
      steps: ['Add every IDES exam and meeting to My appointments.', 'Read each letter and decision as soon as it comes.', 'Want someone in your corner? A [[VSO]] can help for free.'],
      ready: ['Your IDES letters and decisions', 'Your [[PEBLO]]’s phone number'],
      links: [{ t: 'VA: IDES and claims before discharge', u: 'https://www.va.gov/disability/how-to-file-claim/when-to-file/pre-discharge-claim/' }],
      appt: 'cp',
      when: () => ({ type: 'now' })
    },
    {
      id: 'gitransfer', agency: 'dod', short: 'GI Bill transfer',
      show: c => c.in && c.has('family'),
      title: 'Transfer your GI Bill to family before you get out',
      why: 'If you want your spouse or kids to use your Post-9/11 GI Bill, the transfer has to be approved while you are still serving, and it comes with extra service time. Once you are out, it is too late.',
      steps: ['Talk to your base education or career counselor this week.', 'If you qualify, request the transfer in milConnect.', 'Make sure your family members are listed in [[DEERS]].'],
      ready: ['Your family members’ names, already listed in [[DEERS]]'],
      links: [{ t: 'VA: transfer your Post-9/11 GI Bill', u: 'https://www.va.gov/education/transfer-post-9-11-gi-bill-benefits/' },
              { t: 'milConnect', u: 'https://milconnect.dmdc.osd.mil/milconnect/' }],
      when: c => ({ type: 'due', due: c.d(0), label: 'Before your last day,', cal: 'before your last day in uniform' })
    },
    {
      id: 'sbp', agency: 'dfas', short: 'Survivor Benefit Plan',
      show: c => c.in && c.retireeish,
      title: c => ifUnsure(c, 'If you are retiring: ') + 'Decide on the Survivor Benefit Plan (SBP) before you retire',
      why: '[[SBP]] keeps part of your retired pay going to your spouse or kids after you die, for a monthly cost. You choose on your retirement paperwork (DD Form 2656), and it is hard to change later.',
      steps: ['Meet with an SBP counselor before you sign. Your base retirement office can set it up.', 'Married and choosing less than full spouse coverage? Your spouse has to agree in writing.', 'Keep a copy of your signed DD Form 2656.'],
      ready: ['Your spouse, if you choose less than full spouse coverage (they must agree in writing)', 'Your retirement paperwork (DD Form 2656)'],
      links: [{ t: 'DFAS: Survivor Benefit Plan', u: 'https://www.dfas.mil/RetiredMilitary/provide/sbp/' }],
      when: c => ({ type: 'due', due: c.d(0), label: 'Before your last day,', cal: 'before your last day in uniform' })
    },
    {
      id: 'fedvip', agency: 'benefeds', short: 'Retiree dental (FEDVIP)',
      show: c => c.retireeish && (c.in || c.daysOut <= 425),
      title: c => ifUnsure(c, 'If you are retiring: ') + 'Sign up for retiree dental (and vision) through FEDVIP',
      why: 'Your active-duty dental coverage ends when you retire. You can enroll in [[FEDVIP]] from 31 days before to 60 days after your retirement date. Enroll before the date to avoid a gap. Vision plans are open to you if you are in a TRICARE health plan.',
      steps: ['Compare the dental and vision plans on BENEFEDS.gov.', 'Enroll online or by phone.'],
      ready: ['Your retirement date', 'Names and birth dates of family members you want covered'],
      links: [{ t: 'BENEFEDS: FEDVIP dental and vision', u: 'https://www.benefeds.gov/' }],
      phones: ['benefeds'],
      when: c => ({ type: 'due', open: c.d(-31), due: c.d(60), label: 'Enroll by', cal: 'last day to enroll' }),
      tl: c => ({ s: c.d(-31), e: c.d(60) }),
      after: () => 'Missed it? You can still enroll during the yearly Federal Benefits Open Season (mid-November to mid-December), or after a life event like marriage.'
    },
    {
      id: 'tricareret', agency: 'tricare', short: 'TRICARE retiree sign-up',
      show: c => c.retireeish && (c.in || c.daysOut <= 730),
      title: c => ifUnsure(c, 'If you are retiring: ') + 'Enroll in TRICARE as a retiree',
      why: c => (c.daysOut > 90 && c.daysOut <= 365)
        ? 'Your 90-day window has passed, but you can still ask for retroactive enrollment up to 12 months after you retired. You will pay back any enrollment fees. Call your region now.'
        : 'Retiree coverage doesn’t start on its own. Enroll yourself and your family within 90 days after your retirement date so there is no gap.',
      steps: ['Find your TRICARE region (East or West) with your ZIP code.', 'Enroll online in milConnect, or call your region.', 'Choose [[TRICARE Prime]] (where it is offered) or [[TRICARE Select]].', 'Get new retiree ID cards for you and your family. See the ID card step.'],
      ready: ['Your [[DoD Benefits Number]] (on the back of your ID card)', 'Your new address', 'A way to pay enrollment fees'],
      links: [{ t: 'TRICARE: retiring from active duty', u: 'https://tricare.mil/LifeEvents/Retiring' },
              { t: 'TRICARE: which region am I in?', u: 'https://tricare.mil/regions' }],
      phones: ['trieast', 'triwest'],
      when: c => c.daysOut <= 90
        ? { type: 'due', open: c.in ? c.d(0) : null, due: c.d(90), label: 'Enroll by', cal: 'last day to enroll with no gap' }
        : { type: 'due', due: yearAfter(c), label: 'Late sign-up until', cal: 'last day for late enrollment' },
      tl: c => ({ s: c.d(0), e: c.d(90), x: yearAfter(c) }),
      after: () => 'Your next chance is TRICARE Open Season each fall, or within 90 days of a life event like a move or marriage.'
    },
    {
      id: 'tricaresep', agency: 'tricare', short: c => c.daysOut > 60 ? 'CHCBP, only with TAMP' : 'Health coverage (CHCBP)',
      show: c => c.separatingish && (c.in || c.daysOut <= 300),
      title: c => ifUnsure(c, 'If you are separating: ') + 'Line up health coverage for after your last day',
      why: 'When you separate, TRICARE ends on your last day, unless you qualify for [[TAMP]] (180 days of free coverage, for example after an involuntary separation). No other coverage? You can buy [[CHCBP]], but only within 60 days after your TRICARE or TAMP ends.',
      steps: ['Ask your separation office whether you qualify for TAMP.', 'Line up other coverage: a new job’s plan, VA health care, or a spouse’s plan.', 'Need CHCBP? Apply within 60 days after your coverage ends.'],
      ready: ['Your DD-214 (your proof you qualify)', 'The first 3 months of premium, if you buy CHCBP'],
      links: [{ t: 'TRICARE: separating from active duty', u: 'https://tricare.mil/LifeEvents/Separating' },
              { t: 'TRICARE: TAMP', u: 'https://www.tricare.mil/TAMP' },
              { t: 'TRICARE: CHCBP', u: 'https://tricare.mil/chcbp' }],
      when: c => c.daysOut <= 60
        ? { type: 'due', due: c.d(60), label: 'CHCBP sign-up by', note: 'or by ' + DD.fmt(c.d(240)) + ' if you have TAMP', cal: 'last day to buy CHCBP' }
        : { type: 'due', due: c.d(240), label: 'With TAMP, CHCBP sign-up by', note: 'without TAMP, it closed ' + DD.fmt(c.d(60)), cal: 'last day to buy CHCBP if you have TAMP' },
      tl: c => ({ s: c.d(0), e: c.d(60), x: c.d(240) })
    },
    {
      id: 'idcard', agency: 'dod', short: 'Retiree ID card',
      show: c => c.retireeish && (c.in || c.daysOut <= 365),
      title: c => ifUnsure(c, 'If you are retiring: ') + 'Get your retiree ID card, and new cards for your family',
      why: 'Your status changes when you retire, so you and your family need new ID cards. You will use them for TRICARE and getting on base.',
      steps: ['Book a time at a [[RAPIDS]] ID card office. No login needed.', 'Bring 2 IDs (one with a photo), your DD-214 (Member 4 copy) and your retirement orders.', 'Each office posts its own rules, so check yours before you go.'],
      ready: ['2 IDs (one with a photo)', 'Your DD-214 (Member 4 copy) and your retirement orders'],
      links: [{ t: 'ID Card Office Online: find an office and book', u: 'https://idco.dmdc.osd.mil/idco/' }],
      phones: ['deers'], appt: 'id',
      when: c => c.in ? { type: 'from', open: c.d(1) } : { type: 'now' }
    },
    {
      id: 'deers', agency: 'dod', short: 'DEERS address',
      show: c => c.retireeish || (c.in && c.has('family')),
      title: 'Keep your address and family current in DEERS',
      why: 'TRICARE and other benefits use the address and family information in [[DEERS]]. Update it whenever you move or your family changes.',
      steps: ['Go to ID Card Office Online and choose \u201cMy Profile.\u201d', 'Or call the DEERS office.'],
      ready: ['Your military ID card', 'Your new address, or the marriage or birth papers for a family change'],
      links: [{ t: 'ID Card Office Online', u: 'https://idco.dmdc.osd.mil/idco/' }],
      phones: ['deers'],
      when: c => c.daysOut > 365 ? { type: 'any' } : { type: 'now' }
    },
    {
      id: 'mypay', agency: 'dfas', short: 'Retired pay',
      show: c => c.retireeish && (c.in || c.daysOut <= 365),
      title: c => ifUnsure(c, 'If you are retiring: ') + 'Make sure your retired pay starts (myPay)',
      why: 'DFAS aims to pay your first retired pay on the first business day of the month after you retire, if your paperwork is complete. myPay shows your statement, address and direct deposit.',
      steps: ['Log in to myPay.', 'Check your Retiree Account Statement, mailing address and direct deposit.', 'Something wrong or missing? Call DFAS Retired Pay.'],
      ready: ['Your retirement orders', 'Your bank’s routing and account numbers, to check direct deposit'],
      links: [{ t: 'myPay', u: 'https://mypay.dfas.mil/' }],
      phones: ['dfas'],
      when: c => c.in ? { type: 'from', open: c.d(1) } : { type: 'now' }
    },
    {
      id: 'crdp', agency: 'dfas', short: 'CRDP and CRSC',
      show: c => c.retireeish && c.has('rated'),
      title: 'Check Concurrent Receipt and CRSC',
      why: 'If you get both retired pay and VA disability pay, the law takes the VA amount out of your retired pay. That is the [[VA waiver]]. [[Concurrent Receipt]] (formerly CRDP) gives some or all of it back if you qualify, and DFAS applies it on its own. [[CRSC]] covers combat-related disabilities, and you apply for it through your branch.',
      steps: ['Look for the VA waiver on your Retiree Account Statement in myPay.', 'Think you qualify for CRSC? Apply through your branch of service.', 'Questions? Call DFAS Retired Pay.'],
      ready: ['Your VA rating decision letter', 'Your Retiree Account Statement from myPay'],
      links: [{ t: 'DFAS: CRSC and CRDP payments', u: 'https://www.dfas.mil/retiredmilitary/disability/payment/' }],
      phones: ['dfas'],
      when: () => ({ type: 'any' })
    },
    {
      id: 'claim', agency: 'va', short: 'VA claim, full back pay',
      show: c => !c.has('rated') && !(c.in && (c.daysToSep > 90 || c.medical)),
      title: c => c.daysOut > 365 ? 'File a VA disability claim' : 'File your VA disability claim',
      why: c => c.daysOut > 365
        ? 'If you have injuries or health problems from service, you can file anytime. Your pay would start from the date VA gets your claim (or your [[Intent to File]]), so don’t wait.'
        : 'If you have injuries or health problems from service, file within 1 year of getting out and your VA pay can start the day after your last day. After 1 year, pay starts from the date you file.',
      steps: ['Sign in to VA.gov and start your disability claim. Starting it online saves your start date ([[Intent to File]]), and then you have 1 year to finish.', 'Gather your DD-214 and your military and civilian medical records.', 'Want free help? A [[VSO]] can file it with you.', 'Go to every [[C&P exam]] VA schedules. Missing one delays your claim.'],
      ready: ['Your DD-214', 'Medical records, military and civilian', 'A list of your conditions and when they started'],
      watch: 'Never pay anyone to file your first VA claim. Accredited VSOs do it for free. Be wary of anyone who promises a rating.',
      links: [{ t: 'VA: how to file a disability claim', u: 'https://www.va.gov/disability/how-to-file-claim/' },
              { t: 'VA: your intent to file', u: 'https://www.va.gov/resources/your-intent-to-file-a-va-claim/' },
              { t: 'VA: how start dates (effective dates) work', u: 'https://www.va.gov/disability/effective-date/' }],
      phones: ['vaben'], appt: 'cp',
      when: c => c.daysOut > 365 ? { type: 'any' } : { type: 'due', due: yearAfter(c), label: 'File by', cal: 'last day to file for full back pay' },
      tl: c => c.daysOut > 365 ? null : { s: c.d(0), e: yearAfter(c) }
    },
    {
      id: 'health', agency: 'va', short: 'VA health care',
      show: () => true,
      title: 'Apply for VA health care',
      why: c => 'Many veterans qualify. Under the [[PACT Act]], every vet who served in Vietnam, the Gulf War, Iraq, Afghanistan or any combat zone after 9/11, or who was exposed to toxins, is eligible.'
        + (c.daysOut < 3650 ? ' Combat veterans get extra eligibility for 10 years after getting out, so apply right away.' : '')
        + (c.in ? ' You can apply once you have your separation or retirement orders.' : ''),
      steps: ['Apply online at VA.gov, by phone, or at a VA medical center.', 'After your welcome call, request your [[VHIC]] (VA health ID card).', 'Book your first appointment and add it to My appointments.'],
      ready: ['Your DD-214', 'Your other health insurance cards (like TRICARE)'],
      links: [{ t: 'VA: how to apply for health care', u: 'https://www.va.gov/health-care/how-to-apply/' },
              { t: 'VA: health care eligibility', u: 'https://www.va.gov/health-care/eligibility/' }],
      phones: ['vahealth'], appt: 'vamed',
      when: c => c.in ? { type: 'any' } : { type: 'now' }
    },
    {
      id: 'dental', agency: 'va', short: 'One-time VA dental',
      show: c => c.in || c.daysOut <= 300,
      title: 'Apply for one-time free VA dental care',
      why: 'If you served 90 or more days on active duty and your DD-214 doesn’t show a complete dental exam and all needed treatment before you left, VA may cover a one-time round of dental care. You must apply within 180 days after discharge.',
      steps: ['Check your DD-214 for a note about a completed dental exam and treatment.', 'Apply for VA health care and ask about one-time (Class II) dental care.', 'Don’t wait for the last week.'],
      ready: ['Your DD-214 (look for the note about a dental exam)'],
      links: [{ t: 'VA: dental care', u: 'https://www.va.gov/health-care/about-va-health-benefits/dental-care/' }],
      phones: ['vahealth'],
      when: c => ({ type: 'due', open: c.in ? c.d(0) : null, due: c.d(180), label: 'Apply by', cal: 'last day to apply' }),
      tl: c => ({ s: c.d(0), e: c.d(180) }),
      after: () => 'This one-time window has closed. You may still qualify for VA dental care in other ways. Ask when you enroll in VA health care.'
    },
    {
      id: 'vgli', agency: 'life', short: 'VGLI life insurance',
      show: c => c.in || c.daysOut <= 665,
      title: 'Keep your life insurance: switch SGLI to VGLI',
      why: c => 'Your [[SGLI]] coverage continues for 120 days after you get out. To keep coverage after that, apply for [[VGLI]]. Apply within 240 days and there are no health questions. The last day to apply is 1 year and 120 days after you get out.'
        + (c.has('rated') ? ' With a VA rating, you can also look at [[VALife]]: up to $40,000, no health questions.' : ''),
      steps: ['Apply through OSGLI (Prudential): online from VA’s VGLI page, or by phone.', 'Have your DD-214 handy.', 'Apply a few weeks early. Don’t count on the last day.'],
      ready: ['Your DD-214 (for your separation date)', 'How much SGLI coverage you had when you got out'],
      links: [{ t: 'VA: Veterans’ Group Life Insurance (VGLI)', u: 'https://www.va.gov/life-insurance/options-eligibility/vgli/' },
              { t: 'VA: VALife', u: 'https://www.benefits.va.gov/insurance/valife.asp' }],
      phones: ['osgli'],
      when: c => c.today <= c.d(240)
        ? { type: 'due', open: c.in ? c.d(0) : null, due: c.d(240), label: 'No health questions until', cal: 'last day with no health questions', also: { date: vgliLast(c), label: 'Last day to apply', cal: 'last day to apply' } }
        : { type: 'due', due: vgliLast(c), label: 'Last day to apply', note: 'health questions now required', cal: 'last day to apply' },
      tl: c => ({ s: c.d(0), e: c.d(240), x: vgliLast(c) }),
      after: c => 'Your VGLI window has closed.' + (c.has('rated')
        ? ' With a VA rating, [[VALife]] has no health questions and no deadline if you are 80 or under.'
        : ' If you ever get a VA rating, look at [[VALife]].')
    },
    {
      id: 'solid', agency: 'va', short: 'VA Solid Start calls',
      show: c => c.in || c.daysOut <= 400,
      title: 'Expect three calls from VA Solid Start',
      why: 'VA calls every newly separated vet around 90, 180 and 365 days after they get out, to help with benefits. The calls are real. They come from 800-827-0611, and they won’t ask for financial information.',
      steps: ['Save 800-827-0611 in your phone as \u201cVA Solid Start.\u201d', 'Keep your phone number and address current on VA.gov.', 'Missed a call? Call them back.'],
      ready: ['Nothing to fill out. Save 800-827-0611 in your phone so you pick up.'],
      links: [{ t: 'VA Solid Start', u: 'https://benefits.va.gov/transition/solid-start.asp' }],
      phones: ['solid'],
      when: () => ({ type: 'any' }),
      tl: c => ({ dots: [c.d(90), c.d(180), c.d(365)] })
    },
    {
      id: 'vic', agency: 'va', short: 'Veteran ID Card',
      show: c => !c.retiree,
      title: 'Get a Veteran ID Card for discounts and proof of service',
      why: 'A [[VIC]] is a free digital photo ID from VA that shows you are a veteran. It is handy for discounts, so you don’t have to carry your DD-214.',
      steps: ['Apply online at VA.gov.', 'Upload a scan of your DD-214 and a government photo ID.', 'Add a color photo of yourself from the shoulders up.'],
      watch: 'VA’s own form asks for your Social Security number. That is normal on VA.gov. This checklist never asks for it.',
      ready: ['A scan of your DD-214', 'A government photo ID', 'A color photo of you from the shoulders up'],
      links: [{ t: 'VA: Veteran ID Card', u: 'https://www.va.gov/records/get-veteran-id-cards/vic/' }],
      when: c => c.in ? { type: 'from', open: c.d(1) } : { type: 'any' }
    },
    {
      id: 'state', agency: 'state', short: 'State benefits',
      show: () => true,
      title: c => c.wa ? 'Check Washington’s veteran benefits (WDVA)' : 'Check your state’s veteran benefits',
      why: c => c.wa
        ? 'Washington’s Department of Veterans Affairs gives free help with VA claims, in person or online. Your VA rating can unlock more, for example a State Parks lifetime pass at 30% or higher, and income-based property tax relief for vets rated 80% or higher.'
        : 'Every state has its own veteran benefits, like free claim help, tax breaks, licenses, park passes and school help. The rules are different in each state.',
      steps: c => c.wa
        ? ['Call WDVA or book a claims appointment online.', 'Ask what your VA rating qualifies you for in Washington.']
        : ['Find your state’s veterans office on VA’s list.', 'Ask if they offer free help with VA claims.', 'Ask what your VA rating, if you have one, qualifies you for.'],
      ready: c => ['Your DD-214 (Member 4 copy)'].concat(c.has('rated') ? ['Your VA rating letter'] : []),
      links: c => c.wa
        ? [{ t: 'WDVA: claims help and appointments', u: 'https://dva.wa.gov/veterans-service-members-and-their-families/veterans-benefits/claims-assistance' },
           { t: 'WDVA: benefits by VA rating', u: 'https://dva.wa.gov/veterans-service-members-and-their-families/veterans-benefits/claims-assistance/benefits-available-service-connected-disabled-veterans-0-100' }]
        : [{ t: 'VA: list of state veterans offices', u: 'https://discover.va.gov/external-resources/?_resource_type=state-veterans-affairs-office' }],
      phones: c => c.wa ? ['wdva'] : [], appt: 'vso',
      when: () => ({ type: 'any' })
    },
    {
      id: 'ucx', agency: 'state', short: 'Unemployment (UCX)',
      show: c => c.has('jobs') && (c.in || c.daysOut <= 548),
      title: 'Apply for unemployment (UCX)',
      why: c => 'No job lined up yet? [[UCX]] can pay unemployment based on your military service. Apply in the state where you live now, ideally the week you get out.'
        + (c.wa ? ' In Washington you can apply if you were discharged within the last 18 months and you are in the state when you apply.' : ''),
      steps: ['Apply with your state’s unemployment office. Online is fastest.', 'Have your DD-214 (Member 4 copy) ready. They will ask for it.', 'Keep up with your weekly job-search requirements.'],
      ready: ['Your DD-214 (Member 4 copy)'],
      links: c => c.wa
        ? [{ t: 'Washington ESD: unemployment for military members', u: 'https://esd.wa.gov/get-financial-help/unemployment-benefits/basic-eligibility-requirements/military-members' }]
        : [{ t: 'CareerOneStop (Dept. of Labor): find your state’s unemployment office', u: 'https://www.careeronestop.org/Veterans/Toolkit/find-unemployment-benefits.aspx' }],
      phones: c => c.wa ? ['waesd'] : [],
      when: c => c.in ? { type: 'from', open: c.d(1) } : (c.daysOut <= 14 ? { type: 'now' } : { type: 'any' })
    },
    {
      id: 'pcpg', agency: 'va', short: 'Career counseling',
      show: c => (c.has('jobs') || c.has('school')) && (c.in ? c.daysToSep <= 365 : c.daysOut <= 365),
      title: 'Get free career and school counseling from VA',
      why: 'VA’s Personalized Career Planning and Guidance ([[Chapter 36]]) helps you choose a career or school, make a plan and build a resume. Apply from 6 months before you get out until 1 year after, or anytime you have GI Bill benefits.',
      steps: ['Read the eligibility on VA.gov and apply online.', 'Meet your counselor, and add the meeting to My appointments.'],
      ready: c => c.in ? ['Your planned last day in uniform'] : ['Your DD-214'],
      links: [{ t: 'VA: educational and career counseling (Chapter 36)', u: 'https://www.va.gov/careers-employment/education-and-career-counseling/' }],
      appt: 'other',
      when: c => ({ type: 'due', open: c.d(-182), due: yearAfter(c), label: 'Apply by', cal: 'last day to apply' }),
      tl: c => ({ s: c.d(-182), e: yearAfter(c) })
    },
    {
      id: 'gibill', agency: 'va', short: 'GI Bill',
      show: c => c.has('school'),
      title: 'Apply for your GI Bill and get your Certificate of Eligibility',
      why: c => 'Apply on VA.gov. VA sends a [[COE]] (Certificate of Eligibility), and your school needs it to certify your classes.'
        + (c.sep >= new Date(2013, 0, 1)
          ? ' Post-9/11 GI Bill benefits don’t expire when your last day is on or after January 1, 2013.'
          : ' If you left active duty before 2013, Post-9/11 GI Bill benefits have a 15-year limit. Check your dates.'),
      steps: ['Apply online at VA.gov. Your school’s VA office can help.', 'Watch for your Certificate of Eligibility by mail or online.', 'Give the COE to your school’s VA certifying official, and add that meeting to My appointments.'],
      ready: ['Your DD-214', 'Your school’s name and the program you plan to start'],
      links: [{ t: 'VA: apply for education benefits', u: 'https://www.va.gov/education/how-to-apply/' }],
      phones: ['gibill'], appt: 'school',
      when: () => ({ type: 'any' })
    },
    {
      id: 'vre', agency: 'va', short: 'VR&E',
      show: c => c.has('rated'),
      title: 'Look into Veteran Readiness and Employment (VR&E)',
      why: c => 'If you are rated 10% or more, [[VR&E]] (Chapter 31) can help with job training, school and finding work.'
        + (c.sep >= new Date(2013, 0, 1)
          ? ' When your last day is on or after January 1, 2013, there is no time limit to use it.'
          : ' If you got out before 2013, a 12-year limit may apply. Ask VA.'),
      steps: ['Check the eligibility on VA.gov.', 'Apply online.', 'Meet your counselor, and add the meeting to My appointments.'],
      ready: ['Your VA rating letter', 'Your DD-214'],
      links: [{ t: 'VA: Veteran Readiness and Employment', u: 'https://www.va.gov/careers-employment/vre/' }],
      phones: ['vaben'], appt: 'other',
      when: () => ({ type: 'any' })
    },
    {
      id: 'home', agency: 'va', short: 'Home loan COE',
      show: c => c.has('home'),
      title: 'Get your VA home loan Certificate of Eligibility',
      why: 'This is the first step toward a VA-backed home loan. It tells your lender you qualify. (Yes, \u201cCOE\u201d also means your GI Bill letter. Different paper.)',
      steps: c => ['Request it online at VA.gov.', c.in ? 'Still serving? Get a signed statement of service from your command.' : 'Have your DD-214 ready.'],
      ready: c => c.in ? ['A signed statement of service from your command'] : ['Your DD-214'],
      links: [{ t: 'VA: request a home loan COE', u: 'https://www.va.gov/housing-assistance/home-loans/how-to-request-coe/' }],
      when: () => ({ type: 'any' })
    },
    {
      id: 'pact', agency: 'va', short: 'PACT Act',
      show: c => c.has('exposure'),
      title: 'Use the PACT Act for toxic exposure',
      why: 'Exposed to burn pits, Agent Orange or other toxins? The [[PACT Act]] added more than 20 conditions that VA presumes were caused by toxic exposure. Every vet enrolled in VA health care gets a toxic exposure screening, with a follow-up at least every 5 years.',
      steps: ['Enroll in VA health care if you haven’t yet.', 'Ask for your toxic exposure screening.', 'File a claim for any condition linked to exposure. A [[VSO]] can help for free.'],
      ready: ['Your DD-214 (it shows when and where you served)', 'A list of your symptoms or conditions'],
      links: [{ t: 'VA: the PACT Act and your benefits', u: 'https://www.va.gov/resources/the-pact-act-and-your-va-benefits/' }],
      phones: ['myva411'],
      when: () => ({ type: 'any' })
    },
    {
      id: 'tfl', agency: 'tricare', short: 'TRICARE For Life',
      show: c => c.retiree && c.out,
      title: 'Get Medicare Part B at 65 to keep TRICARE',
      why: 'At 65, your TRICARE becomes [[TRICARE For Life]]. It works with Medicare and only covers you if you have Medicare Part A and Part B. If you have Part A and don’t sign up for Part B, you lose TRICARE.',
      steps: ['About 3 months before you turn 65, sign up for Medicare Part A and Part B with Social Security.', 'Once you have both, TRICARE For Life starts on its own.', 'Questions? Call the TRICARE For Life line.'],
      ready: ['Your Medicare card showing Part A and Part B'],
      links: [{ t: 'TRICARE For Life', u: 'https://tricare.mil/tfl' }],
      phones: ['tfl'],
      when: () => ({ type: 'any' })
    },
    {
      id: 'pension', agency: 'va', short: 'VA Pension',
      show: c => c.out && c.daysOut > 3650,
      title: 'Ask about VA Pension',
      why: 'For wartime vets with limited income: [[VA Pension]] pays monthly to those who meet certain age or disability rules, and whose income and net worth are under set limits.',
      steps: ['Read the eligibility on VA.gov.', 'Ask a [[VSO]] or your state veterans office to help you apply, for free.'],
      ready: ['Your DD-214', 'Your yearly income and what you own'],
      links: [{ t: 'VA: Veterans Pension', u: 'https://www.va.gov/pension/' }],
      phones: ['vaben'],
      when: () => ({ type: 'any' })
    },
    {
      id: 'vso', agency: 'help', short: 'Free claim help',
      show: () => true,
      title: 'Line up free help with your VA claims',
      why: 'Accredited [[VSO]] reps, from groups like DAV, VFW, the American Legion, or your county or state veterans office, help with VA claims for free.',
      steps: ['Use VA’s search tool to find an accredited rep near you.', 'Call and book a time, and add it to My appointments.', 'Bring your DD-214, medical records and a list of your conditions.'],
      watch: 'VA warns about people who charge thousands of dollars and promise a high rating. Accredited VSO help is always free.',
      ready: ['Your DD-214', 'Your medical records', 'A list of your conditions'],
      links: [{ t: 'VA: find an accredited representative', u: 'https://www.va.gov/get-help-from-accredited-representative/find-rep/' }],
      phones: ['myva411'], appt: 'vso',
      when: () => ({ type: 'any' })
    }
  ];

  /* ---------- appointment types and what to bring ---------- */
  const appts = {
    cp:      { t: 'VA claim exam (C&P)', agency: 'va', tips: ['VA says you don’t need to bring anything. Send any new non-VA medical records before the exam.', 'Missing it delays your claim. Need to reschedule? Call the number on your appointment letter right away.', 'VA may pay you back for travel to the exam.'] },
    vamed:   { t: 'VA doctor or clinic', agency: 'va', tips: ['You can schedule, cancel and manage some VA health appointments on VA.gov.', 'Good to bring: your VHIC or a photo ID, a list of your medicines, and your other insurance cards.'] },
    tricare: { t: 'Military clinic or TRICARE doctor', agency: 'tricare', tips: ['Good to bring: your military ID card and a list of your medicines.'] },
    id:      { t: 'ID card office (RAPIDS)', agency: 'dod', tips: ['Bring 2 IDs, one with a photo.', 'New retirees: bring your DD-214 (Member 4 copy) and your retirement orders.', 'Each office posts its own rules. Check yours before you go.'] },
    vso:     { t: 'Claims help (VSO, county or state office)', agency: 'help', tips: ['Bring your DD-214, medical records, and a list of your conditions and when they started.'] },
    school:  { t: 'School or GI Bill office', agency: 'va', tips: ['Bring your GI Bill Certificate of Eligibility (COE) and your DD-214.'] },
    tap:     { t: 'TAP class or transition office', agency: 'dod', tips: ['Bring your planned last day and your questions.'] },
    dmv:     { t: 'DMV or other state office', agency: 'state', tips: ['Bring your DD-214 and your current ID.'] },
    other:   { t: 'Something else', agency: null, tips: [] }
  };

  /* ---------- words to know, in plain English ---------- */
  const words = {
    'BDD': 'Benefits Delivery at Discharge. Filing your VA disability claim 180 to 90 days before you get out, so VA can do your exams while you are still in.',
    'BENEFEDS': 'The government website and phone line where military retirees sign up for FEDVIP dental and vision plans.',
    'C&P exam': 'A VA claim exam (compensation and pension). A doctor checks the conditions in your claim. Missing it delays your claim.',
    'CHCBP': 'Continued Health Care Benefit Program. Health coverage you can buy for 18 to 36 months after TRICARE ends. You must sign up within 60 days.',
    'Chapter 36': 'VA’s free career and school counseling, also called Personalized Career Planning and Guidance (PCPG).',
    'COE': 'Certificate of Eligibility. Two different papers share this name: the GI Bill COE shows your school benefits, and the home loan COE shows a lender you qualify for a VA-backed loan.',
    'Concurrent Receipt': 'Formerly called CRDP. It gives back some or all of the retired pay that is cut when you also get VA disability pay, if you qualify. DFAS applies it on its own.',
    'CRSC': 'Combat-Related Special Compensation. Tax-free pay for combat-related disabilities that makes up for the retired pay cut. You apply through your branch.',
    'DD-214': 'Your discharge paper. It proves your service and how you left. Keep copies safe.',
    'DEERS': 'The Defense Department’s list of people who get military benefits. TRICARE checks it, so keep your address current.',
    'DFAS': 'Defense Finance and Accounting Service. The office that pays military retired pay.',
    'DoD Benefits Number': 'An 11-digit number on the back of your military ID card. TRICARE can use it instead of your Social Security number.',
    'FEDVIP': 'The federal dental and vision insurance program. Military retirees can join it through BENEFEDS.',
    'ID.me': 'One of the two sign-in accounts VA.gov accepts. The other is Login.gov.',
    'IDES': 'Integrated Disability Evaluation System. The joint DoD and VA process for medical retirement. It gives you a proposed VA rating before you leave.',
    'Intent to File': 'A placeholder that saves your start date for VA pay while you finish your claim. You then have 1 year to finish. Starting a claim online sets it for you.',
    'Login.gov': 'One of the two sign-in accounts VA.gov accepts. The other is ID.me.',
    'Member 4 copy': 'The copy of your DD-214 that most offices ask for.',
    'OSGLI': 'Office of Servicemembers’ Group Life Insurance, run by Prudential for VA. It handles VGLI.',
    'PACT Act': 'A 2022 law that expanded VA health care and benefits for veterans exposed to burn pits, Agent Orange and other toxins.',
    'PEBLO': 'Physical Evaluation Board Liaison Officer. Your point of contact while you go through IDES.',
    'QLE': 'Qualifying Life Event. A change like retiring, moving or marriage that opens a 90-day window to change your TRICARE plan.',
    'RAPIDS': 'The ID card offices (on bases and some Guard and Reserve sites) where you get military ID cards.',
    'SBP': 'Survivor Benefit Plan. For a monthly cost, part of your retired pay keeps going to your spouse or children after you die.',
    'SGLI': 'Servicemembers’ Group Life Insurance. Your life insurance while you serve.',
    'Solid Start': 'A VA program that calls new veterans 3 times in their first year to help with benefits. Calls come from 800-827-0611.',
    'TAMP': 'Transitional Assistance Management Program. 180 days of free TRICARE after you leave, for those who qualify, like an involuntary separation.',
    'TAP': 'Transition Assistance Program. The required counseling and classes before you get out.',
    'TRICARE For Life': 'TRICARE coverage that works with Medicare, usually starting at 65. You need Medicare Part A and Part B to have it.',
    'TRICARE Prime': 'The TRICARE plan with a primary care manager who sends you to specialists. Only offered in some areas.',
    'TRICARE Select': 'The TRICARE plan that lets you see any TRICARE-authorized provider, with more cost-sharing than Prime.',
    'UCX': 'Unemployment Compensation for Ex-Servicemembers. Unemployment pay based on your military service, through your state.',
    'VA Pension': 'Monthly pay for wartime veterans with limited income and net worth who meet certain age or disability rules.',
    'VA waiver': 'The rule that takes VA disability pay out of military retired pay, dollar for dollar.',
    'VALife': 'VA life insurance for veterans with any service-connected rating. Up to $40,000, no health questions. Full coverage starts 2 years after you enroll.',
    'VGLI': 'Veterans’ Group Life Insurance. How you keep your SGLI coverage after you get out.',
    'VHIC': 'Veteran Health Identification Card. The card you use to check in at VA health care.',
    'VIC': 'Veteran ID Card. A free digital ID from VA that shows you are a veteran, for discounts.',
    'VR&E': 'Veteran Readiness and Employment (Chapter 31). Job and training help for veterans with a service-connected disability rating.',
    'VSO': 'Veterans Service Organization, like DAV, VFW or the American Legion. Their accredited reps help with VA claims for free.'
  };

  /* ---------- states and territories ---------- */
  const states = [
    ['AL','Alabama'],['AK','Alaska'],['AZ','Arizona'],['AR','Arkansas'],['CA','California'],['CO','Colorado'],['CT','Connecticut'],['DE','Delaware'],['DC','District of Columbia'],['FL','Florida'],['GA','Georgia'],['HI','Hawaii'],['ID','Idaho'],['IL','Illinois'],['IN','Indiana'],['IA','Iowa'],['KS','Kansas'],['KY','Kentucky'],['LA','Louisiana'],['ME','Maine'],['MD','Maryland'],['MA','Massachusetts'],['MI','Michigan'],['MN','Minnesota'],['MS','Mississippi'],['MO','Missouri'],['MT','Montana'],['NE','Nebraska'],['NV','Nevada'],['NH','New Hampshire'],['NJ','New Jersey'],['NM','New Mexico'],['NY','New York'],['NC','North Carolina'],['ND','North Dakota'],['OH','Ohio'],['OK','Oklahoma'],['OR','Oregon'],['PA','Pennsylvania'],['RI','Rhode Island'],['SC','South Carolina'],['SD','South Dakota'],['TN','Tennessee'],['TX','Texas'],['UT','Utah'],['VT','Vermont'],['VA','Virginia'],['WA','Washington'],['WV','West Virginia'],['WI','Wisconsin'],['WY','Wyoming'],
    ['AS','American Samoa'],['GU','Guam'],['MP','Northern Mariana Islands'],['PR','Puerto Rico'],['VI','U.S. Virgin Islands'],['XX','Outside the U.S.']
  ];

  window.DD = {
    checked: 'December 8, 2026',
    agencies, phones, items, appts, words, states,
    addDays, addYears,
    fmt: d => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  };
})();
