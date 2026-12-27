// Phone-sized Chromium checks. Serve the repo root first:
//   python3 -m http.server 8767   then   node tests/e2e.cjs
// 1) a new person sets the app up, does Workout A (with a sharp-pain flag), visits every screen, edits a routine
// 2) an existing user's saved data (fixture from before first-time setup existed) loads untouched,
//    and their travel workout respects their knee and wrist limits.
const { chromium } = require('playwright');
const fs = require('fs');
const URL = process.env.URL || 'http://localhost:8767/';
const OUT = __dirname + '/out';
fs.mkdirSync(OUT, { recursive: true });
const errs = [];
const check = (ok, msg) => { if (!ok) errs.push(msg); };
async function newPage(b) {
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
  p.on('pageerror', (e) => errs.push(e.message));
  p.on('console', (m) => m.type() === 'error' && !/fonts\.g/.test(m.text()) && errs.push(m.text()));
  return p;
}
const state = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('homestrength_v1')));
(async () => {
  const b = await chromium.launch();
  // ---------- 1. new person ----------
  let p = await newPage(b);
  const shot = (n, full = true) => p.screenshot({ path: `${OUT}/${n}.png`, fullPage: full });
  await p.goto(URL);
  await shot('0-setup-welcome');
  await p.click('[data-act=obNext]'); // no name yet: should stay put
  check(await p.$('#ob_name'), 'setup moved on without a name');
  await p.fill('#ob_name', 'Sam');
  await p.click('[data-act=obNext]');
  await p.click('[data-act=obSet][data-arg="goal|health"]');
  await shot('1-setup-goal');
  await p.click('[data-act=obNext]');
  await p.click('[data-act=obSet][data-arg="body.ankle|sore"]');
  await p.click('[data-act=obTog][data-arg=upperback]');
  await shot('2-setup-body');
  await p.click('[data-act=obNext]');
  await p.click('[data-act=obEq][data-arg=dumbbell]');
  await p.click('[data-act=obEq][data-arg=bench]');
  await shot('3-setup-gear');
  await p.click('[data-act=obNext]');
  await shot('4-setup-plan');
  await p.click('[data-act=obFinishBuild]'); // finish setup and go straight to the workout builder
  check(await p.$('[data-act=bBuild]'), 'builder did not open after setup');
  await p.click('[data-act=closeSheet]');
  let s = await state(p);
  check(s.profile.name === 'Sam' && s.profile.onboarded, 'profile not saved');
  check(s.joints.ankle.status === 'caution' && s.joints.knee.status === 'ok', 'joint answers not applied');
  const all = s.routines.filter((r) => ['A', 'B', 'C', 'D', 'cooldown'].includes(r.id)).flatMap((r) => r.items.map((i) => i.ex));
  check(all.includes('single_leg_balance') || all.includes('calf_raise_bw'), 'no ankle work for sore ankles');
  check(all.includes('prone_y_raise_incline') || all.includes('prone_ytw_floor'), 'no upper-back work for knots');
  check(s.routines.find((r) => r.id === 'cooldown').items.some((i) => i.ex === 'thread_the_needle'), 'cooldown ignores knots');
  check((await p.textContent('header')).includes('Hi Sam'), 'no greeting');
  check(s.plan.rotation.join() === 'A,B,C,D', 'setup did not build four workouts: ' + s.plan.rotation);
  { const sets = ['A', 'B', 'C', 'D'].map((id) => s.routines.find((r) => r.id === id).items.map((i) => i.ex).sort().join());
    check(new Set(sets).size === 4, 'the four workouts are not all different'); }
  await shot('5-today');
  await p.click('[data-act=start][data-arg=A]');
  await shot('6-player', false);
  for (let i = 0; i < 3; i++) { await p.click('[data-act=setDone]'); const r = await p.$('[data-act=restSkip]'); if (r) await r.click(); }
  await p.click('[data-act=painOpen]'); await p.click('[data-act=pk][data-arg=sharp]'); await p.click('[data-act=painSave]');
  for (let i = 0; i < 80; i++) {
    const f = await p.$('[data-act=finish]'); if (f) { await f.click(); break; }
    const go = await p.$('[data-act=timerGo]'); if (go) await go.click();
    const d = await p.$('[data-act=setDone]'); if (d) await d.click();
    const r = await p.$('[data-act=restSkip]'); if (r) await r.click();
  }
  check((await state(p)).sessions.length === 1, 'workout not saved');
  // ---- lift every 2-3 days: rest day after a workout, walk log, "do it anyway" ----
  await p.click('[data-act=tab][data-arg=today]');
  check((await p.textContent('header')).includes('Rest day'), 'no rest day after a workout');
  await p.click('[data-act=walk]');
  check((await state(p)).walks.length === 1, 'walk not logged');
  await shot('5b-rest-day');
  await p.click('[data-act=walk]');
  check((await state(p)).walks.length === 0, 'walk not undone');
  await p.click('[data-act=walk]');
  await p.click('[data-act=anyway]');
  check((await p.textContent('header')).includes('Workout B') && (await p.$('[data-act=start][data-arg=B]')), 'do it anyway did not show Workout B');
  for (const t of ['workouts', 'library', 'progress', 'gear']) { await p.click(`[data-act=tab][data-arg=${t}]`); await shot('7-' + t, t !== 'library'); }
  await p.click('[data-act=tab][data-arg=library]'); await p.click('.lc >> nth=3'); await p.click('[data-act=closeSheet]');
  await p.click('[data-act=tab][data-arg=workouts]');
  const nB = (await state(p)).routines.find((r) => r.id === 'B').items.length;
  await p.click('[data-act=edit][data-arg=B]'); await p.click('[data-act=edAdd]'); await p.click('[data-act=pick] >> nth=2'); await p.click('[data-act=edSave]');
  check((await state(p)).routines.find((r) => r.id === 'B').items.length === nB + 1, 'routine editor did not add an exercise');
  // ---- workout builder: upper body, dumbbells only, save to rotation and start ----
  const onlyUses = (ids, allowed) => p.evaluate(([ids, allowed]) => ids.every((id) => window.HS_TEST.EX[id].equipment.every((g) => g.split('/').some((t) => allowed.includes(t)))), [ids, allowed]);
  await p.click('[data-act=build]');
  await p.click('[data-act=bSet][data-arg="focus|upper"]');
  await p.click('[data-act=bNone]'); await p.click('[data-act=bEq][data-arg=dumbbell]');
  await p.screenshot({ path: `${OUT}/7b-builder.png`, fullPage: false });
  await p.click('[data-act=bBuild]');
  await p.screenshot({ path: `${OUT}/7c-builder-result.png`, fullPage: false });
  await p.click('[data-act=edAdd]');
  const pickerOk = await p.evaluate(() => [...document.querySelectorAll('[data-act=pick]')].map((b) => b.dataset.arg));
  check(pickerOk.length && await onlyUses(pickerOk, ['dumbbell']), 'picker ignores builder equipment');
  await p.click('[data-act=pick] >> nth=0');
  await p.check('#ed_plan');
  await p.click('[data-act=edSaveStart]');
  check(await p.$('#player:not([hidden])'), 'save and start did not start the workout');
  await p.click('[data-act=plExit]');
  s = await state(p);
  const built = s.routines[s.routines.length - 1];
  check(built.items.length >= 4 && s.plan.rotation.includes(built.id), 'built workout not saved to routines and rotation');
  check(await onlyUses(built.items.map((i) => i.ex), ['dumbbell']), 'built workout uses equipment that was not picked: ' + built.items.map((i) => i.ex));
  check(!built.fromBuilder && !built.types, 'builder scratch fields saved');
  // circuit, and pick-your-own
  await p.click('[data-act=tab][data-arg=workouts]');
  await p.click('[data-act=build]'); await p.click('[data-act=bSet][data-arg="focus|core"]'); await p.click('[data-act=bSet][data-arg="style|circuit"]'); await p.click('[data-act=bBuild]');
  await p.click('[data-act=edSave]');
  s = await state(p);
  check(s.routines[s.routines.length - 1].items.every((i) => i.group === 'C'), 'circuit not grouped');
  await p.click('[data-act=build]'); await p.click('[data-act=bSet][data-arg="focus|own"]'); await p.click('[data-act=bBuild]');
  check((await p.$$('.item')).length === 0, 'pick-your-own should start empty');
  await p.click('[data-act=edAdd]'); await p.click('[data-act=pick] >> nth=1'); await p.click('[data-act=edSave]');
  s = await state(p);
  check(s.routines[s.routines.length - 1].items.length === 1, 'pick-your-own not saved');
  // change answers: history must survive
  await p.click('[data-act=tab][data-arg=gear]'); await p.click('[data-act=redo]');
  await p.click('[data-act=obNext]'); await p.click('[data-act=obNext]'); await p.click('[data-act=obNext]'); await p.click('[data-act=obFinish]');
  check((await state(p)).sessions.length === 1, 'rebuilding the plan lost history');
  await p.close();

  // ---------- 2. existing user (data saved before first-time setup existed) ----------
  const legacy = fs.readFileSync(__dirname + '/fixtures/legacy-state.json', 'utf8');
  p = await newPage(b);
  await p.goto(URL);
  await p.evaluate((d) => localStorage.setItem('homestrength_v1', d), legacy);
  await p.reload();
  check(!(await p.$('#ob_name')), 'existing user was sent to first-time setup');
  s = await state(p);
  check(s.plan.rotation.join() === 'A,B,C,D' && s.plan.abcd, 'existing plan did not get Workouts C and D: ' + s.plan.rotation);
  { const legA = s.routines.find((r) => r.id === 'A'); check(legA.items.map((i) => i.ex).join() === JSON.parse(legacy).routines.find((r) => r.id === 'A').items.map((i) => i.ex).join(), 'Workout A was changed');
    const cd = s.routines.filter((r) => r.id === 'C' || r.id === 'D').flatMap((r) => r.items.map((i) => i.ex));
    const bad = await p.evaluate((ids) => ids.filter((id) => ['squat', 'lunge'].includes(window.HS_TEST.EX[id].ladder) || window.HS_TEST.EX[id].joint_stress.knee !== 'l'), cd);
    check(cd.length >= 6 && !bad.length, 'Workouts C and D ignore knee limits: ' + cd); }
  // challenge from history and the every-few-weeks swap offer
  await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('homestrength_v1')); const s0 = s.sessions[0];
    for (let k = 0; k < 6; k++) s.sessions.push({ ...s0, id: 'h' + k, date: '2026-12-0' + (k + 1), routineId: 'D', name: 'Workout D', items: [{ ex: 'dead_bug', unit: 'reps', side: true, min: 8, max: 12, sets: [{ w: null, reps: 9, rir: 2 }] }] });
    s.sessions.sort((a, b) => (a.date < b.date ? -1 : 1)); localStorage.setItem('homestrength_v1', JSON.stringify(s)); });
  await p.reload();
  check(/Today's challenge: Beat last time: 10 reps per side on the Dead Bug/.test(await p.textContent('main')), 'no challenge from history');
  check(await p.$('[data-act=swapYes]'), 'no swap offer after weeks of training');
  await p.screenshot({ path: `${OUT}/8b-challenge-swap.png`, fullPage: true });
  await p.click('[data-act=swapYes]');
  s = await state(p);
  check(s.plan.swapAsked && !(await p.$('[data-act=swapYes]')), 'swap offer not cleared');
  await p.evaluate((d) => localStorage.setItem('homestrength_v1', d), legacy);
  await p.reload();
  check((await p.textContent('header')).includes('Workout B'), 'existing rotation lost');
  await p.screenshot({ path: `${OUT}/8-existing-today.png`, fullPage: true });
  s = await state(p);
  check(s.sessions.length === 1 && s.joints.knee.status === 'flagged', 'existing data changed');
  const travel = await p.evaluate(() => [...document.querySelectorAll('[data-act=start][data-arg=travel]')].length);
  check(travel === 1, 'no travel workout button');
  await p.click('[data-act=tab][data-arg=workouts]');
  const moves = await p.evaluate(() => document.querySelector('[data-act=start][data-arg=travel]').closest('.card').textContent);
  check(/Glute Bridge/.test(moves) && /Wall Push-Up/.test(moves), 'travel workout picks: ' + moves);
  check(!/Split Squat|Lunge|Knee Push-Up/.test(moves), 'travel workout ignores knee/wrist limits: ' + moves);
  // builder for an existing user with a flagged knee: lower body, no equipment -> no squats or lunges
  await p.click('[data-act=build]'); await p.click('[data-act=bSet][data-arg="focus|lower"]'); await p.click('[data-act=bNone]'); await p.click('[data-act=bBuild]');
  await p.click('[data-act=edSave]');
  s = await state(p);
  const low = s.routines[s.routines.length - 1].items.map((i) => i.ex);
  const badLow = await p.evaluate((ids) => ids.filter((id) => ['squat', 'lunge'].includes(window.HS_TEST.EX[id].ladder) || window.HS_TEST.EX[id].equipment.length), low);
  check(low.length >= 3 && !badLow.length, 'no-equipment lower body ignores knee or equipment: ' + low);
  check(!s.plan.rotation.includes(s.routines[s.routines.length - 1].id), 'built workout joined rotation without being asked');
  await p.click('[data-act=start][data-arg=travel]');
  await p.screenshot({ path: `${OUT}/9-travel-player.png` });

  // ---------- 3. beeps when timers finish ----------
  p = await newPage(b);
  await p.clock.install();
  await p.addInitScript(() => {
    window.TONES = [];
    const C = window.AudioContext; const o = C.prototype.createOscillator;
    C.prototype.createOscillator = function () { const x = o.call(this); const st = x.start.bind(x); x.start = (t) => { window.TONES.push(Math.round(x.frequency.value)); st(t); }; return x; };
  });
  await p.goto(URL);
  await p.evaluate((d) => localStorage.setItem('homestrength_v1', d), legacy);
  await p.reload();
  await p.click('[data-act=start][data-arg=stretch5]');
  await p.click('[data-act=timerGo]');
  await p.clock.runFor(61000);
  let tones = await p.evaluate(() => window.TONES);
  check(tones.filter((f) => f === 660).length === 6 && tones.filter((f) => f === 880).length >= 3 && tones.includes(1319), 'hold timer did not count down and beep: ' + tones);
  check(/Time!/.test(await p.textContent('#clocknote')), 'hold timer did not say time is up');
  await p.screenshot({ path: `${OUT}/10-timer-done.png` });
  await p.click('[data-act=sound]');
  check((await state(p)).profile.sound === false, 'beeps off not saved');
  await p.click('[data-act=sound]');
  await p.click('[data-act=plExit]');
  await p.click('.btn.hot.big[data-act=start]');
  await p.evaluate(() => { window.TONES = []; });
  await p.click('[data-act=setDone]');
  check(!!(await p.$('#restn')), 'no rest timer after a set');
  await p.clock.runFor(200000);
  tones = await p.evaluate(() => window.TONES);
  check(tones.filter((f) => f === 660).length >= 3 && tones.includes(1319), 'rest timer did not beep: ' + tones);
  check(!(await p.$('#restn')), 'rest did not end');
  await b.close();
  if (errs.length) { console.log('FAIL\n' + errs.join('\n')); process.exit(1); }
  console.log('PASS: setup, workout, screens, editor, builder, rebuild, existing data, travel workout and timer beeps all OK');
})();
