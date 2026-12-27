# Home Strength: notes for Claude

A home-workout web app for iPhone (portrait, Home Screen app). Short sessions (15-20 min by default), four
workouts A-D done in order, minimal decisions: the Today screen shows one thing, today's workout or a rest day. Anyone who opens the link on their own phone gets a first-time setup (name, goal,
days, minutes, experience, knees/low back/wrists/shoulders/ankles, shoulder-blade knots, tight hips, equipment) that
builds their own plan. Each phone keeps its own data; nothing is sent anywhere.

**Privacy: this repo is public.** Never put the owner's or anyone's personal or health details (body stats, injuries,
family, names, contact details) in code, notes, tests or commit messages. Personal limits live only in each phone's
saved data. Test data must be generic.

Static site, no build step, no server, no dependencies. Hosted on GitHub Pages from `main`:
https://jafarthearab.github.io/HomeStrength/ (pushing to `main` publishes in about a minute; the service worker
serves the saved copy first and picks up the new one in the background, so a change shows on the second open).
The user's other projects, Sharpen and OnKey, are separate and not linked.

The user is not a developer: use plain language and give exact taps, no jargon. Ask before adding any library.
Exercise sketches are original generated stick figures; never copy third-party exercise images. Demo videos are
YouTube search links.

## Safety and personalisation
- Each person's joint limits come from setup answers (or their saved data) and drive which moves are shown
  (`usable`, `unsafeWhy`, `swapFor`). Knees with sharp pain pause the squat and lunge ladders; re-entry after 1-2
  pain-free weeks at bodyweight box squat to a high seat.
- The Travel workout (`travelRoutine`, id `travel`) uses only no-equipment moves that pass the person's joint limits.
  Shown on Today ("Away from home") and Workouts.
- Floor stretch for two and the 5-minute quick stretch are presets on every phone.
- Today (`vToday`): next workout = the one after the last completed rotation workout (`nextRoutineId`), never by
  calendar. Lift every `gapDays()` days (2 by default, 1 at 5+ days a week, 3 at 2) after the last non-stretch session;
  before that it's a rest day card with a 10 minute walk and a one-tap "Walked today" (`S.walks`, dates) plus a small
  "Do it anyway". Auto-picked "beat last time" challenge (`challenge`), a swap offer for one move every 21 days
  (`swapOffer`, `S.plan.swapAsked`), workouts and walks this month in the header. No food or calorie tracking.
- `upgradeRotation()` (once, `S.plan.abcd`) adds C and D to plans saved as A/B or A/B/C, seeded so they differ from
  the existing ones; A and B are left as they are.

## Code map
- `index.html` shell, `css/app.css`, `js/app.js` (one classic script, wrapped in a block).
- `js/app.js` sections: exercise library (`X(...)` rows, `LADDERS`), stick-figure poses (`POSES`, angle specs
  "torso,thigh,shin,upperarm,forearm|second limbs|opts"; `posePts`, `figureSvg`, `exFigs`), state (localStorage key
  `homestrength_v1`, in-progress workout in `homestrength_v1_draft`), equipment/availability/safety (`usable`,
  `unsafeWhy`, `swapFor`), progression engine (`target`), pain (`logPain`, `warnings`, `clearJoint`), presets and
  plan generator (`defaultRoutines`, `FOCUS`, `generatePlan`), views (`vToday`, `vWorkouts`, `vLibrary`,
  `vProgress`, `vGear`), sheets, session player (`startSession`, `renderPlayer`, `logSet`, `finishSession`),
  sound/buzz/screen-on (`cue`, `unlockAudio` on every player tap since phones only allow sound after a tap, `keepAwake` wake lock; `S.profile.sound` toggle), click actions in `ACTS` (elements use `data-act`/`data-arg`).
- Joint stress per exercise: `kbws` string (knee, low back, wrist, shoulder) of l/m/h; ankle stress comes from the
  `ANKLE` map (default low). Tag honestly.
- First-time setup: `vSetup` (steps 0-4, state in `OB`), `obApply` writes answers into the state, `obPlan` builds
  Workouts A-D with `generatePlan` (four templates; a use count keeps the four different) plus a cooldown from the answers. "Change my answers" (Setup tab) reruns it and
  keeps history and custom routines. `migrate()` marks data saved before setup existed as already set up.
- Workout builder (`BFOCUS`, `bldNew`, `bldItems`, `builderHtml`, actions `build`/`bSet`/`bEq`/`bBuild`): pick focus,
  equipment for this workout (owned or not), time and style (sets or circuit = one superset group 'C'); suggestions
  respect joint limits; result opens in the routine editor (`EDIT.fromBuilder`, picker limited to `EDIT.types`), saved
  to routines, optionally added to the rotation. Opened from Workouts, Today and the end of first-time setup.
- `window.HS_TEST` exposes the exercise data for the tests only.
- `sw.js`: offline cache. Bump `VERSION` when adding or renaming files.

## Tests (run from the repo root)
- `python3 -m http.server 8767` then `node tests/e2e.cjs`: phone-sized browser runs first-time setup as a new person
  (sore ankles, knots), plays Workout A (with a sharp-pain flag), visits every tab, edits a routine, uses the workout builder (dumbbells-only upper body, circuit, pick-your-own), reruns setup
  (history must survive); then loads generic saved data from before setup existed (`tests/fixtures/legacy-state.json`) (no setup shown, data untouched,
  travel workout and a no-equipment lower-body build respect knee and wrist limits); then, on a fake clock, checks the hold timer and rest timer beep (3-2-1 ticks, switch sides, done) and the beeps on/off toggle. Fails on any page error. Screenshots in `tests/out/` (gitignored). Look at them before reporting.

## Conventions
- Commit as the repo owner (same author name and email as the existing commits), committer Claude
  <noreply@anthropic.com> (`GIT_COMMITTER_NAME=Claude GIT_COMMITTER_EMAIL=noreply@anthropic.com git commit ...`), with
  the Co-Authored-By/Claude-Session trailers.
- Keep `[hidden]{display:none!important}`. Light and dark mode both supported via CSS variables.
