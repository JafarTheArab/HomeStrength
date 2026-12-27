{
/* ============ helpers ============ */
const RAD=Math.PI/180;
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const iso=(d=new Date())=>{const z=new Date(d);return z.getFullYear()+'-'+String(z.getMonth()+1).padStart(2,'0')+'-'+String(z.getDate()).padStart(2,'0')};
const dayDiff=(a,b)=>Math.round((new Date(b+'T12:00')-new Date(a+'T12:00'))/864e5);
const addDays=(d,n)=>{const x=new Date(d+'T12:00');x.setDate(x.getDate()+n);return iso(x)};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const fmtW=w=>w==null||w===''?'':(+w%1?(+w).toFixed(1):String(+w));
const fmtDate=d=>new Date(d+'T12:00').toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'});
const clone=o=>JSON.parse(JSON.stringify(o));
const RANK={l:0,m:1,h:2};
const JOINTS={knee:'Knee',low_back:'Low back',wrist:'Wrist',shoulder:'Shoulder',ankle:'Ankle'};
const NICE=s=>String(s).replace(/_/g,' ');

/* ============ equipment types ============ */
const EQT={dumbbell:{n:'Dumbbells (pair)',load:1},kettlebell:{n:'Kettlebell',load:1},bench:{n:'Adjustable bench'},towel:{n:'Towel or strap'},mat:{n:'Mat'},band:{n:'Resistance band',bands:1},loop_band:{n:'Loop band',bands:1},pullup_bar:{n:'Pull-up bar'},suspension:{n:'Suspension trainer'},barbell:{n:'Barbell and plates',load:1},rack:{n:'Squat rack'},vest:{n:'Weight vest',load:1},foam_roller:{n:'Foam roller'},ball:{n:'Lacrosse or tennis ball'},ab_wheel:{n:'Ab wheel'},step:{n:'Step or box'},dip_station:{n:'Dip station'},cable:{n:'Cable machine',load:1}};
const FUTURE=['band','loop_band','pullup_bar','suspension','kettlebell','barbell','rack','vest','foam_roller','ball','ab_wheel','step','dip_station','cable'];

/* ============ exercise library ============ */
const EX={};
function X(id,name,pattern,prim,sec,eq,level,js,dose,pose,how,form,mist,mod){
  EX[id]={id,name,pattern,primary:prim.split(','),secondary:sec?sec.split(','):[],equipment:eq?eq.split(' '):[],level,
    joint_stress:{knee:js[0],low_back:js[1],wrist:js[2],shoulder:js[3],ankle:js[4]||'l'},dose_type:dose,pose,how,
    good_form:form?form.split('|'):[],mistakes:mist?mist.split('|'):[],mods:mod||'',ladder:null,ladder_step:null,ladders:[]};
}
// squat ladder
X("box_squat_high_seat_bw","Box Squat to High Seat","squat","quads,glutes","core","bench",1,"llll","reps","stand>boxsit:bench_seat","Stack a firm cushion on the bench or use a chair so the seat is above knee height. Sit back to touch it lightly, then stand up.","Knees track over toes|Push through the whole foot|Chest up","Plopping onto the seat|Knees caving in","Re-entry point for squats after knee pain. Lower the seat only while pain-free.");
X("box_squat_bench_bw","Box Squat to Bench","squat","quads,glutes","core","bench",1,"mlll","reps","stand>boxsit:bench_seat","Stand in front of the flat bench, feet shoulder-width. Sit back until you lightly touch the bench, then stand up.","Knees track over toes|Weight in mid-foot and heels|Control the way down","Dropping onto the bench|Rocking to stand up|Knees caving in","Raise the seat with a cushion if knees complain.");
X("goblet_box_squat","Goblet Box Squat","squat","quads,glutes","core,upper_back","dumbbell/kettlebell bench",2,"mlll","reps","stand2>boxsit2:bench_seat,kb","Hold the weight at your chest, sit back to the bench, touch lightly, stand.","Elbows under the weight|Chest tall|Knees over toes","Leaning forward to reach the bench|Bouncing off the seat","Go back to bodyweight if knees ache.");
X("goblet_squat","Goblet Squat","squat","quads,glutes","core,upper_back","dumbbell/kettlebell",3,"mmll","reps","stand2>squat:kb","Hold the weight at your chest and squat down between your knees as low as you can keep a flat back, then stand.","Heels down|Knees out over toes|Chest up","Heels lifting|Back rounding at the bottom|Knees caving","Squat to a box for a set depth.");
X("db_front_squat","Dumbbell Front Squat","squat","quads,glutes","core,upper_back","dumbbell",3,"mmml","reps","stand2>squat:db","Rest a dumbbell on each shoulder, elbows forward. Squat down, stand up.","Elbows high|Brace before each rep|Knees over toes","Elbows dropping|Torso folding forward","Goblet squat if wrists complain.");
X("bulgarian_split_squat_db","Bulgarian Split Squat (dumbbells)","squat","quads,glutes","adductors,core","dumbbell bench",4,"hmll","reps_per_side","bss0>bss1:bench_back,db","Back foot on the bench, front foot well forward, dumbbells at your sides. Lower straight down, drive up through the front foot.","Front shin roughly vertical|Torso slightly forward|Slow lowering","Front foot too close|Pushing off the back foot|Knee caving in","Do it without weights first.");
// hinge ladder
X("hip_hinge_dowel_drill","Hip Hinge Drill (broomstick)","hinge","hamstrings,glutes","low_back","",1,"llll","reps","stand>hinge:stick","Hold a broomstick along your back so it touches your head, upper back and tailbone. Push hips back until hamstrings stretch, then stand tall.","All three contact points stay on the stick|Soft knees|Hips go back, not down","Stick leaves the head or tailbone|Bending the knees into a squat","A rolled towel along the spine works too.");
X("kb_deadlift_elevated","Kettlebell Deadlift from a Raised Spot","hinge","glutes,hamstrings","back,grip","kettlebell/dumbbell",1,"lmll","reps","hinge>stand:kbblock","Set the kettlebell on a sturdy step or stack of books between your feet. Hinge, grip, stand tall, lower with control.","Flat back|Push the floor away|Finish tall with the glutes","Rounding to reach the bell|Leaning back at the top","Raise the bell higher if your back rounds.");
X("kb_deadlift_floor","Kettlebell Deadlift","hinge","glutes,hamstrings","back,grip","kettlebell/dumbbell",2,"lmll","reps","hinge>stand:kbfloor","Bell on the floor between your feet. Push hips back, grip, stand tall, lower with control.","Flat back|Bell close to you|Stand tall with glutes","Rounding the back|Squatting the bell up|Yanking the weight","Elevate the bell if you can't keep a flat back.");
X("db_romanian_deadlift","Dumbbell Romanian Deadlift","hinge","hamstrings,glutes","low_back,grip","dumbbell",3,"lmll","reps","stand>hinge:db","Hold dumbbells in front of thighs. Push hips back, slide the weights down your legs to about mid-shin, squeeze glutes to stand. Keep it light.","Soft knees|Flat back|Neck in line, eyes on the floor a few feet ahead|Weights close to legs|Feel the stretch in hamstrings","Rounding the back|Looking up or tucking the chin|Squatting down instead of pushing hips back|Weights drifting away from the body|Going lower than the back can stay flat","Stop just below the knee if your back starts to round. Teaches lifting with the hips, which protects the back when lifting things and kids.");
X("single_leg_rdl_supported","Single-Leg RDL (hand support)","hinge","hamstrings,glutes","core","",3,"llll","reps_per_side","stand>hingeleg:wall","Hold a wall or the bench lightly. Hinge on one leg while the other leg reaches back, then return.","Hips square to the floor|Standing knee soft|Back flat","Opening the hip toward the ceiling|Rounding the back","Kickstand stance: back toe stays down.");
X("single_leg_rdl_db","Single-Leg RDL (dumbbell)","hinge","hamstrings,glutes","core,grip","dumbbell/kettlebell",4,"lmll","reps_per_side","stand>hingeleg:kb","Weight in the hand opposite the standing leg. Hinge as the free leg reaches back, return tall.","Hips square|Weight close to the shin|Slow","Twisting open|Rushing|Rounding","Keep a fingertip on the wall.");
X("kb_swing","Kettlebell Swing","hinge","glutes,hamstrings","core,grip","kettlebell",5,"lhlm","reps","hinge>swing:kb","Hike the bell back between your legs, then snap the hips forward so it floats to chest height. Arms are just ropes.","Hinge, don't squat|Glutes snap to finish|Bell floats, arms relaxed","Lifting with the arms|Leaning back at the top|Rounding the back","Master deadlifts first. Skip on days the back is tight.");
// glute bridge ladder
X("glute_bridge","Glute Bridge","hinge","glutes","hamstrings,core","",1,"llll","reps","bridge0>bridge1","Lie on your back, knees bent, feet flat. Drive hips up, squeeze 1 sec, lower.","Push through heels|Squeeze glutes at the top|Ribs stay down","Arching the lower back|Pushing through toes|Rushing reps","Hold the top 3 seconds for more work.");
X("glute_bridge_db","Glute Bridge with Dumbbell","hinge","glutes","hamstrings,core","dumbbell/kettlebell",2,"llll","reps","bridge0>bridge1:hipdb","Lie on your back with a dumbbell across your hips on a folded towel. Drive hips up, squeeze, lower.","Hold the weight steady|Push through heels|Squeeze 1 sec","Arching the back|Weight rolling","Pad the hip bones with a towel.");
X("single_leg_glute_bridge","Single-Leg Glute Bridge","hinge","glutes","hamstrings,core","",2,"llll","reps_per_side","bridge0>bridge1L","Bridge position with one foot lifted. Drive up through the planted heel, hips level, lower.","Hips stay level|Push through the heel|Slow lowering","Hips tilting|Arching the back","Keep the free foot just off the floor.");
X("bench_hip_thrust","Bench Hip Thrust","hinge","glutes","hamstrings,core","bench",2,"llll","reps","thrust0>thrust1:bench_lo","Sit on the floor with your upper back against the side of the bench, knees bent and feet flat, arms resting on the bench behind you. Drive your hips up until your body is flat from shoulders to knees, squeeze 1 sec, lower.","Shins vertical at the top|Chin tucked, eyes forward|Push through heels|Squeeze glutes to finish","Arching the lower back to get higher|Feet too close or too far so shins aren't vertical|Pushing through toes","Bodyweight first, then a dumbbell across the hips with a towel as padding.");
X("bench_hip_thrust_db","Bench Hip Thrust with Dumbbell","hinge","glutes","hamstrings,core","bench dumbbell/kettlebell",3,"llll","reps","thrust0>thrust1:bench_lo,hipdb","Same as the hip thrust, holding a dumbbell across your hips on a folded towel.","Shins vertical at the top|Chin tucked|Squeeze 1 sec","Arching the back|Weight sliding","Towel padding over the hip bones.");
X("single_leg_hip_thrust","Single-Leg Hip Thrust","hinge","glutes","hamstrings,core","bench",4,"llll","reps_per_side","thrust0>thrust1L:bench_lo","Hip thrust setup with one foot lifted. Drive through the planted heel.","Hips level|Chin tucked|Full squeeze","Twisting|Arching the back","Tap the free foot down for balance.");
// lunge ladder
X("split_squat_supported","Split Squat (hand support)","lunge","quads,glutes","adductors","",1,"mlll","reps_per_side","split>splitlow:wall","Long stride stance holding a wall or the bench. Lower the back knee toward the floor, stand back up.","Straight up and down|Front heel stays down|Short range to start","Front knee shooting past toes|Leaning hard on the support","Only go as deep as is pain-free.");
X("split_squat_bw","Split Squat","lunge","quads,glutes","adductors","",2,"mlll","reps_per_side","split>splitlow","Long stride stance, hands on hips. Lower the back knee toward the floor, stand.","Torso tall|Front heel down|Control the bottom","Narrow tightrope stance|Bouncing the knee","Hold support if balance is shaky.");
X("reverse_lunge_bw","Reverse Lunge","lunge","quads,glutes","adductors","",2,"mlll","reps_per_side","stand>splitlow","Step one foot back, lower, push off to return to standing.","Step back far enough|Front knee over mid-foot|Stand all the way up","Short step|Falling forward","Hold a wall.");
X("reverse_lunge_db","Reverse Lunge with Dumbbells","lunge","quads,glutes","grip","dumbbell",3,"mlll","reps_per_side","stand>splitlow:db","Dumbbells at your sides, step back, lower, return.","Stay tall|Control each step","Rushing|Twisting","Hold one dumbbell at the chest instead.");
X("step_up_low","Low Step-Up","lunge","quads,glutes","core","step/bench",2,"mlll","reps_per_side","stepup0>stepup1:step","Foot on a low step or the bottom stair. Drive through that foot to stand on it, step down slowly.","Whole foot on the step|Push through the top leg|Slow way down","Pushing off the bottom foot|Knee caving","Use the bottom stair and the handrail.");
X("step_up_db","Step-Up with Dumbbells","lunge","quads,glutes","grip","step/bench dumbbell",3,"mlll","reps_per_side","stepup0>stepup1:step,db","Same as the step-up holding dumbbells. Use bench height only once the low step feels easy.","Tall torso|Control down","Jumping up|Knee caving","Lower step.");
X("bulgarian_split_squat_bw","Bulgarian Split Squat","lunge","quads,glutes","adductors","bench",3,"hmll","reps_per_side","bss0>bss1:bench_back","Back foot on the bench, front foot forward. Lower straight down, drive up.","Front shin near vertical|Control the bottom","Front foot too close|Pushing off the back foot","Hand on a wall for balance.");
// push horizontal
X("wall_push_up","Wall Push-Up","push_horizontal","chest,triceps","front_delts,core","",1,"llll","reps","wall0>wall1:wall","Hands on the wall at chest height, walk your feet back, body straight. Bend the elbows to bring your chest toward the wall, press back.","Body in one line|Elbows about 45 degrees|Squeeze glutes","Hips sagging|Head poking forward","Hold dumbbell handles against the wall if wrists bother you.");
X("incline_push_up_bench","Incline Push-Up (hands on bench)","push_horizontal","chest,triceps","front_delts,core","bench",2,"llml","reps","inc0>inc1:bench_hand","Hands on the bench edge, body straight from head to heels, lower your chest to the bench, press back up.","Body in one straight line|Elbows about 45 degrees from the body|Squeeze glutes","Hips sagging|Elbows flared wide|Head poking forward","Hold dumbbell handles on the bench for a neutral wrist.");
X("knee_push_up","Knee Push-Up","push_horizontal","chest,triceps","front_delts,core","",3,"mlhl","reps","kpush0>kpush1","Hands on the floor, knees down, body straight from head to knees. Lower chest to the floor, press up.","Straight line head to knees|Elbows 45 degrees","Hips piking up|Head dropping","Grip dumbbell handles or make fists to keep wrists straight.");
X("push_up_on_db_handles","Push-Up on Dumbbell Handles","push_horizontal","chest,triceps","front_delts,core","dumbbell",4,"lmlm","reps","push0>push1:dbfloor","Set the dumbbells shoulder-width so they can't roll, grip the handles, do a full push-up with straight wrists.","Body straight|Wrists stacked|Full range","Dumbbells rolling|Hips sagging","Knees-down version first.");
X("floor_db_press","Dumbbell Floor Press","push_horizontal","chest,triceps","front_delts","dumbbell",2,"llll","reps","fpress0>fpress1:db","Lie on the floor, knees bent. Lower the dumbbells until your upper arms touch the floor, pause, press up.","Wrists straight|Elbows about 45 degrees|Pause on the floor","Bouncing the elbows|Flaring the elbows","Shoulder-friendly alternative to the bench press.");
X("flat_db_bench_press","Flat Dumbbell Bench Press","push_horizontal","chest,triceps","front_delts","bench dumbbell",3,"llmm","reps","bpress0>bpress1:bench,db","Lie on the flat bench, palms facing each other. Press up, then lower to the sides of the chest.","Feet flat|Shoulder blades pinched back|Wrists stacked straight over elbows","Bent-back wrists|Elbows flared straight out|Bouncing the weights|Butt lifting off the bench","Neutral (palms in) grip is easiest on wrists and shoulders.");
X("decline_push_up","Decline Push-Up","push_horizontal","chest,triceps","front_delts,core","bench",5,"lmhh","reps","decl0>decl1:bench_feet","Feet on the bench, hands on the floor or dumbbell handles. Lower chest to the floor, press up.","Body straight|Elbows 45 degrees","Hips sagging|Head dropping","Hands on dumbbell handles for the wrists.");
// push incline
X("incline_db_press_light","Incline Dumbbell Press (light)","push_horizontal","upper_chest,triceps","front_delts","bench dumbbell",2,"llml","reps","ipress0>ipress1:bench_inc,db","Bench at its lowest incline. Light dumbbells above the chest, lower to the sides of the chest, press up.","Low incline|Wrists straight|Control the lowering","Bench too steep|Bent wrists","Learn the groove with light weights.");
X("incline_db_press","Incline Dumbbell Press","push_horizontal","upper_chest,triceps","front_delts","bench dumbbell",3,"llmm","reps","ipress0>ipress1:bench_inc,db","Bench at a low incline. Start with dumbbells above the chest, elbows below them, press straight up over the shoulders.","Wrists straight|Shoulder blades back|Lower with control","Incline too steep|Bent wrists|Weights drifting over the face","Palms facing in is kinder to shoulders.");
X("single_arm_incline_db_press","Single-Arm Incline Press","push_horizontal","upper_chest,triceps","core,front_delts","bench dumbbell",4,"lmmm","reps_per_side","ipress0>ipress1:bench_inc,db","Same setup with one dumbbell. Keep your hips and shoulders square while you press.","Brace the core|Don't twist","Rolling toward the weight","Free hand on your chest to feel for twisting.");
// push vertical
X("seated_db_shoulder_press_light","Seated Shoulder Press (light)","push_vertical","shoulders,triceps","upper_back","bench dumbbell",2,"llmm","reps","spress0>spress1:bench_seat,db","Bench upright. Start dumbbells at shoulder height, palms facing in, press overhead, lower to the shoulders.","Palms facing each other|Ribs down, back on the pad|Press slightly in front of the head","Arching the back|Elbows flared straight out|Shrugging","Neutral grip is easiest on the shoulders.");
X("seated_db_shoulder_press","Seated Dumbbell Shoulder Press","push_vertical","shoulders,triceps","upper_back","bench dumbbell",3,"llmm","reps","spress0>spress1:bench_seat,db","Bench upright, press dumbbells from shoulder height to overhead and back.","Ribs down|Full lockout|Control the lowering","Arching the back|Shrugging","Stop just short of lockout if shoulders pinch.");
X("standing_db_shoulder_press","Standing Dumbbell Shoulder Press","push_vertical","shoulders,triceps","core,glutes","dumbbell",4,"lmmm","reps","spress0s>pressup:db","Stand tall, squeeze glutes, press dumbbells overhead and lower to the shoulders.","Glutes and abs tight|Head through at the top","Leaning back|Bending the knees to cheat","Go back to seated if the low back feels it.");
X("half_kneeling_single_arm_press","Half-Kneeling Single-Arm Press","push_vertical","shoulders,triceps","core,glutes","dumbbell/kettlebell",3,"mllm","reps_per_side","kneelsh>kneelpress:kb","Kneel on one knee, the same-side hand holds the weight at the shoulder. Press up, lower slowly.","Squeeze the glute of the down leg|Ribs down|Press up and slightly in","Leaning away|Arching","Pad the knee with a folded towel.");
X("pike_push_up","Pike Push-Up","push_vertical","shoulders,triceps","core","",5,"lmhh","reps","pike0>pike1","Hips high, hands on the floor. Bend the elbows to lower the head toward the floor in front of the hands, press back.","Hips stay high|Elbows track back","Flaring elbows|Rushing","Hands on the bench to make it easier.");
// pull horizontal
X("chest_supported_db_row","Chest-Supported Dumbbell Row","pull_horizontal","upper_back,lats","biceps,rear_delts","bench dumbbell",1,"llll","reps","csrow0>csrow1:bench_incf,db","Lie face down on the incline bench, dumbbells hanging. Pull the elbows back and up.","Chest stays on the pad|Squeeze shoulder blades together at the top|Pause 1 sec","Lifting the chest off the pad|Shrugging|Swinging the weights","Zero load on the lower back.");
X("one_arm_db_row","One-Arm Dumbbell Row","pull_horizontal","lats,upper_back","biceps,core","bench dumbbell",2,"llll","reps_per_side","row0>row1:bench_row,db","One knee and one hand on the bench. Pull the dumbbell toward your hip, lower with control.","Flat back, roughly parallel to the floor|Pull the elbow toward your back pocket|Shoulders square","Twisting the torso to yank the weight|Shrugging toward the ear|Rounding the back","Make a fist on the bench if the support wrist complains.");
X("db_bent_over_row","Bent-Over Dumbbell Row","pull_horizontal","upper_back,lats","biceps,low_back,grip","dumbbell",3,"lhll","reps","hingerow0>hingerow1:db","Hinge to about 45 degrees with dumbbells hanging. Row both elbows back, lower with control.","Flat back held still|Elbows to hips","Standing up as you row|Rounding","Chest-supported row saves the low back.");
X("db_rear_delt_fly","Chest-Supported Rear Delt Fly","shoulders","rear_delts,upper_back","","bench dumbbell",2,"llll","reps","csrow0>csfly:bench_incf,db","Face down on the incline bench, light dumbbells hanging. Raise the arms out to the sides with a slight elbow bend.","Light weight|Pinkies lead|Pause at the top","Shrugging|Swinging","Thumbs up if shoulders pinch.");
// pull vertical
X("db_pullover","Dumbbell Pullover","pull_vertical","lats,chest","triceps,core","bench dumbbell",2,"lllm","reps","pull0>pull1:bench,db","Lie on the bench holding one dumbbell over your chest with both hands. Lower it back behind your head with soft elbows, pull it back over the chest.","Ribs down|Only as far back as is comfortable","Arching the back|Bending the elbows a lot","Shorter range if shoulders feel it.");
X("band_assisted_pull_up","Band-Assisted Pull-Up","pull_vertical","lats,upper_back","biceps,grip","pullup_bar band",3,"llmm","reps","hang>chin:bar","Loop a band over the bar and under one knee or foot. Pull your chin over the bar, lower slowly.","Shoulders down first|Full hang at the bottom","Kipping|Half reps","Thicker band = more help.");
X("negative_pull_up","Negative Pull-Up","pull_vertical","lats,upper_back","biceps,grip","pullup_bar",4,"llmm","reps","chin>hang:bar","Step up so your chin is over the bar, then lower yourself as slowly as you can.","3-5 second lowering|Control to full hang","Dropping fast","Use a chair to step up.");
X("pull_up","Pull-Up","pull_vertical","lats,upper_back","biceps,grip","pullup_bar",5,"llmm","reps","hang>chin:bar","From a full hang, pull your chin over the bar, lower with control.","Shoulders down and back|Full range","Kipping|Craning the neck","Neutral grip handles are easier on elbows.");
// core anti-extension
X("dead_bug_arms_only","Dead Bug (arms only)","core_anti_extension","abs","","",1,"llll","reps_per_side","dbug0>dbug1","On your back, arms straight up, knees bent over hips. Slowly lower one arm overhead, return, switch.","Lower back pressed into the floor|Move slowly|Exhale as you reach","Back arching|Holding your breath","Feet can rest on the floor.");
X("dead_bug","Dead Bug","core_anti_extension","abs","hip_flexors","",2,"llll","reps_per_side","dbug0>dbug2","On your back, arms straight up, knees bent over hips. Slowly lower the opposite arm and leg, switch sides.","Lower back pressed into the floor the whole time|Move slowly|Exhale as you extend","Lower back arching off the floor|Moving fast|Holding your breath","Tap the heel down instead of straightening the leg.");
X("incline_plank_bench","Incline Plank (hands on bench)","core_anti_extension","abs","shoulders,glutes","bench",2,"llml","time","inc0:bench_hand","Hands on the bench, body straight from head to heels. Hold.","Squeeze glutes|Ribs down|Breathe","Hips sagging|Holding your breath","Forearms on the bench for the wrists.");
X("forearm_plank_knees","Forearm Plank on Knees","core_anti_extension","abs","shoulders","",2,"mlll","time","kplank","Forearms and knees on the floor, body straight from head to knees. Hold.","Straight line|Elbows under shoulders","Hips piking|Head dropping","Pad the knees.");
X("forearm_plank","Forearm Plank","core_anti_extension","abs","shoulders,glutes","",3,"lmll","time","plank","Forearms and toes, body in a straight line. Hold.","Squeeze glutes|Ribs down|Breathe","Hips sagging|Hips piking up","Drop to the knees when form slips.");
X("plank_shoulder_tap","Plank Shoulder Tap","core_anti_extension","abs,obliques","shoulders","",4,"lmhm","reps_per_side","push0>ptap","High plank, feet wide. Tap one hand to the opposite shoulder without the hips rocking.","Hips still|Slow taps","Rocking side to side","Hands on the bench.");
// core anti-rotation
X("bird_dog","Bird Dog","core_anti_rotation","abs,glutes","low_back,shoulders","",1,"llml","reps_per_side","fours>birddog","Hands and knees. Reach the opposite arm and leg out long, hold 2 sec, switch.","Back flat like a tabletop|Hips level|Reach long, not high","Arching the back|Hips rotating open|Rushing","Make fists or hold dumbbell handles for the wrists.");
X("side_plank_knees","Side Plank on Knees","core_lateral","obliques","glutes,shoulders","",1,"llll","time_per_side","kside","Lie on your side on one forearm, knees bent. Lift the hips so you're straight from head to knees. Hold.","Elbow under shoulder|Hips forward","Hips sagging|Rolling back","Shorter holds.");
X("side_plank","Side Plank","core_lateral","obliques","glutes,shoulders","",3,"lllm","time_per_side","side","On one forearm with feet stacked, lift hips into a straight line. Hold.","Straight line|Top hip forward","Hips sagging","Stagger the feet.");
X("half_kneeling_db_chop","Half-Kneeling Dumbbell Chop","core_anti_rotation","obliques,abs","shoulders","dumbbell/kettlebell",3,"mlll","reps_per_side","kneelchop0>kneelchop1:kb","Kneel on one knee holding the weight with both hands by the opposite shoulder. Chop down across the body to the outside of the front hip, slowly.","Hips stay square|Move from the ribs, not the low back","Twisting the hips|Rushing","Lighter weight.");
X("renegade_row_knees","Renegade Row from Knees","core_anti_rotation","upper_back,abs","lats,obliques","dumbbell",4,"mmlm","reps_per_side","kpush0>krow:dbfloor","Knees down, hands on dumbbell handles. Row one dumbbell while the hips stay level.","Wide knees|Hips still","Twisting|Yanking","Do bird dogs instead.");
// carries
X("farmer_carry_light","Farmer Carry (light)","carry","grip,traps","core,glutes","dumbbell/kettlebell",1,"llll","time","carry0>carry1:db","A weight in each hand. Walk tall for the time, set down with a flat back.","Stand tall|Short steps|Shoulders down","Shrugging|Leaning","Lighter weights.");
X("suitcase_carry","Suitcase Carry","carry","obliques,grip","traps,glutes","dumbbell/kettlebell",2,"llll","time_per_side","carry0>carry1:kb","Kettlebell or dumbbell in one hand. Walk tall 30-40 sec, switch hands.","Stand straight|Brace your core|Shoulders level","Leaning toward or away from the weight|Shrugging the carrying shoulder","Walk a hallway and back.");
X("farmer_carry_heavy","Farmer Carry (heavy)","carry","grip,traps","core,glutes,legs","dumbbell/kettlebell",3,"lmll","time","carry0>carry1:db","Heavier weight in each hand. Walk tall, lift and set down with a hinge.","Pick up with a flat back|Stand tall","Rounding to pick up|Rushing","Go lighter and longer.");
X("kb_rack_carry","Rack Carry","carry","core,upper_back","shoulders","kettlebell/dumbbell",3,"llml","time_per_side","rack0>rack1:kb","Hold the bell at the shoulder, elbow tucked. Walk tall, switch sides.","Elbow tucked|Ribs down","Leaning back","Hold a dumbbell end-up at the shoulder.");
X("overhead_carry","Overhead Carry","carry","shoulders,core","upper_back","dumbbell/kettlebell",4,"lmmh","time_per_side","oh0>oh1:kb","Press a light weight overhead, lock the arm, walk.","Bicep by the ear|Ribs down","Arching the back|Bent elbow","Rack carry if shoulders aren't ready.");
// arms
X("db_biceps_curl","Dumbbell Biceps Curl","arms","biceps","forearms","dumbbell",1,"llml","reps","curl0>curl1:db","Stand tall, curl the dumbbells up, lower slowly.","Elbows by your sides|Slow lowering","Swinging|Leaning back","Hammer grip if wrists ache.");
X("db_hammer_curl","Hammer Curl","arms","biceps,forearms","","dumbbell",1,"llll","reps","curl0>curl1:db","Palms facing each other, curl up, lower slowly.","Elbows still|Wrists neutral","Swinging","Seated on the bench.");
X("incline_db_curl","Incline Dumbbell Curl","arms","biceps","","bench dumbbell",2,"llmm","reps","icurl0>icurl1:bench_inc,db","Lean back on the incline bench, arms hanging. Curl up without moving the elbows.","Arms hang straight down|Slow","Elbows drifting forward","Less incline.");
X("db_overhead_triceps_extension","Overhead Triceps Extension","arms","triceps","","dumbbell",2,"llmm","reps","ohext0>ohext1:db","Seated, hold one dumbbell overhead with both hands. Lower it behind your head, press back up.","Elbows point forward|Ribs down","Flaring elbows|Arching","Skull crushers if shoulders feel it.");
X("db_skull_crusher","Dumbbell Skull Crusher","arms","triceps","","bench dumbbell",3,"llmm","reps","skull0>skull1:bench,db","Lie on the bench, dumbbells up with palms facing in. Bend the elbows to lower beside your head, extend.","Upper arms still|Neutral grip","Elbows flaring|Going too heavy","Floor version limits range.");
X("bench_dip_bent_knee","Bench Dip (knees bent)","arms","triceps","chest,shoulders","bench",2,"llhh","reps","dip0>dip1:bench_dip","Hands on the bench edge behind you, feet on the floor with knees bent. Lower by bending the elbows, press up.","Shoulders down|Short range","Dropping too deep|Shoulders rolling forward","Skip if the front of the shoulder or wrists complain.");
X("bench_dip_straight_leg","Bench Dip (legs straight)","arms","triceps","chest,shoulders","bench",3,"llhh","reps","dip0s>dip1s:bench_dip","Same as the bench dip with legs straight out.","Shoulders down|Control","Going too deep","Bend the knees.");
// calves
X("calf_raise_bw","Calf Raise","calves","calves","","",1,"llll","reps","stand>tiptoe:wall","Stand tall, a hand on the wall. Rise onto the balls of your feet, lower slowly.","Full rise|2-second lowering","Bouncing","Off a step edge for more range.");
X("calf_raise_db","Calf Raise with Dumbbell","calves","calves","","dumbbell/kettlebell",2,"llll","reps","stand>tiptoe:kb","Hold a weight in one hand, the other on the wall. Rise up, lower slowly.","Full rise|Slow lowering","Bouncing","Bodyweight version.");
X("single_leg_calf_raise","Single-Leg Calf Raise","calves","calves","","",3,"llll","reps_per_side","stand>tiptoe1:wall","On one foot with a hand on the wall, rise up, lower slowly.","Full range|Slow","Bouncing","Two feet.");
// shoulders accessory
X("db_lateral_raise","Lateral Raise","shoulders","side_delts","traps","dumbbell",2,"lllm","reps","front0>front1:db","Light dumbbells at your sides. Raise the arms out to shoulder height, slight bend in the elbows, lower slowly.","Light weight|Lead with the elbows|Stop at shoulder height","Shrugging|Swinging","Thumbs slightly up.");
X("db_front_raise","Front Raise","shoulders","front_delts","","dumbbell",2,"lllm","reps","curl0>fraise:db","Raise light dumbbells in front to shoulder height, lower slowly.","Light|Ribs down","Leaning back","Neutral grip.");
X("prone_y_raise_incline","Incline Prone Y-Raise","shoulders","lower_traps,upper_back","rear_delts","bench dumbbell",2,"llll","reps","csrow0>yraise:bench_incf,db","Face down on the incline bench. Raise light dumbbells (or none) up and out in a Y, thumbs up.","Very light|Shoulder blades down and back","Shrugging|Using momentum","No weight at all to start.");
// extras that unlock with new gear
X("prone_ytw_floor","Floor Y-T-W Raises","shoulders","upper_back,rear_delts","lower_traps","",1,"llll","reps","prone0>prone1","Lie face down, forehead on a towel. Lift the arms into a Y, then a T, then a W. That's one rep.","Thumbs up|Squeeze shoulder blades down|Small lift","Lifting the head|Arching the low back","Do one letter at a time.");
X("band_pull_apart","Band Pull-Apart","shoulders","rear_delts,upper_back","","band",1,"llll","reps","front1b>front1:band","Hold a band at shoulder height with straight arms. Pull it apart to your chest, return slowly.","Shoulders down|Squeeze the blades","Shrugging|Arching","Lighter band.");
X("suspension_row","Suspension Trainer Row","pull_horizontal","upper_back,lats","biceps,core","suspension",2,"llll","reps","srow0>srow1:strap","Hold the handles, lean back with a straight body. Row your chest to your hands.","Body straight|Elbows to ribs","Hips sagging","Walk the feet back to make it easier.");
X("ab_wheel_rollout_knees","Ab Wheel Rollout (knees)","core_anti_extension","abs","lats,shoulders","ab_wheel",4,"mhml","reps","kroll0>kroll1","Kneel holding the wheel under your shoulders. Roll out only as far as your back stays flat, pull back.","Ribs down|Short range first","Low back sagging","Roll toward a wall to limit range.");
X("foam_roll_thoracic","Foam Roll Upper Back","mobility","upper_back","","foam_roller",1,"llll","time","roll0:roller","Roller under your upper back, hands behind your head. Roll slowly from mid-back to shoulder blades.","Stay on the upper back|Slow breathing","Rolling the low back|Neck cranking","Lacrosse ball on the wall instead.");
X("ball_upper_back_release","Ball Release for Shoulder-Blade Knots","mobility","upper_back,traps","","ball",1,"llll","time_per_side","wallball:wallball","Ball between the wall and the muscle beside your shoulder blade. Lean in, roll slowly in small circles, pause on tender spots.","Stay on muscle beside the blade|Slow breathing","Rolling on the spine|Pressing into sharp pain","Softer tennis ball first.");
X("banded_glute_bridge","Banded Glute Bridge","hinge","glutes","hamstrings","loop_band",2,"llll","reps","bridge0>bridge1","Loop band just above the knees. Bridge up while pressing the knees out against the band.","Knees press out|Squeeze 1 sec","Knees caving","No band.");
X("barbell_rdl","Barbell Romanian Deadlift","hinge","hamstrings,glutes","low_back,grip","barbell",4,"lmll","reps","stand>hinge:stick","Same as the dumbbell RDL with a barbell held at the thighs.","Bar close|Flat back","Rounding","Dumbbell version.");
X("cable_face_pull","Cable Face Pull","shoulders","rear_delts,upper_back","","cable",2,"llll","reps","front1b>front1:band","Rope at face height. Pull toward your eyes with elbows high, hands apart.","Elbows high|Pause","Leaning back","Band pull-apart.");
// mobility & stretch
X("butterfly_stretch","Butterfly Stretch","mobility","adductors,hips","","",1,"llll","time","butter","Sit with the soles of your feet together, knees out. Sit tall and let the knees sink. Lean forward a little for more.","Tall spine|Relax the knees down","Pushing knees with force|Rounding hard","Sit on a folded towel.");
X("figure_4_stretch","Figure-4 Stretch","mobility","glutes,hips","","",1,"llll","time_per_side","fig4","On your back, cross one ankle over the other knee. Pull the bottom thigh toward you.","Flex the top foot|Head stays down","Twisting the hips|Pulling the neck up","Keep the bottom foot on the floor.");
X("hip_90_90_switch","90/90 Hip Switch","mobility","hips","glutes","",2,"llll","reps","sit9090","Sit with both knees bent at 90 degrees, one leg in front and one to the side. Rotate the knees to the other side and back, slowly.","Hands behind for support|Sit tall","Forcing the range","Keep hands down and go slow.");
X("kneeling_hip_flexor_stretch","Kneeling Hip Flexor Stretch","mobility","hip_flexors","quads","",1,"mlll","time_per_side","kneel>kneellean","Kneel on one knee, the other foot in front. Tuck the tailbone, squeeze the back glute, shift forward a little.","Tuck tailbone|Squeeze the glute|Tall torso","Arching the low back|Lunging too far","Towel under the knee.");
X("lying_hamstring_stretch_towel","Lying Hamstring Stretch (towel)","mobility","hamstrings","calves","towel",1,"llll","time_per_side","hamtowel:towel","On your back, towel around one foot. Raise the straight leg until you feel a stretch, hold.","Knee mostly straight|Other leg relaxed|Breathe","Yanking the leg|Lifting the hips","Bend the other knee.");
X("seated_straddle_reach","Seated Straddle Reach","mobility","hamstrings,adductors","","",1,"llll","time","sitfloor>sitfold","Sit with the legs wide. Walk your hands forward with a long spine.","Lead with the chest|Knees point up","Rounding hard|Bouncing","Sit on a cushion.");
X("cat_cow","Cat-Cow","mobility","spine","","",1,"llml","reps","cat>cow","Hands and knees. Round the back up like a cat, then let the belly drop and lift the chest. Slow, with the breath.","Move segment by segment|Breathe","Rushing|Cranking the neck","Fists for the wrists.");
X("childs_pose","Child's Pose","mobility","low_back,lats","hips","",1,"llll","time","fours>child","Knees wide, sit back toward your heels, arms forward, forehead down. Breathe deep into the lower back.","Long exhales|Relax the shoulders","Forcing hips down","Pillow under the hips.");
X("supine_knees_to_side_twist","Lying Knees-to-Side Twist","mobility","low_back,obliques","","",1,"llll","time_per_side","bridge0>twist","On your back, knees bent, arms out. Let both knees fall to one side, shoulders stay down.","Shoulders on the floor|Breathe","Forcing the knees down","Pillow under the knees.");
X("thread_the_needle","Thread the Needle","mobility","upper_back,shoulders","","",1,"llml","time_per_side","fours>thread","Hands and knees. Slide one arm under your body along the floor, resting the shoulder and ear down.","Hips stay over knees|Breathe into the upper back","Rushing","From a seated twist instead.");
X("floor_angels","Floor Angels","mobility","upper_back,shoulders","","",1,"lllm","reps","bridge0>angel1","On your back, knees bent, arms in a goalpost. Slide the arms up and down along the floor like a snow angel.","Low back gently down|Slow","Arching to reach|Forcing range","Smaller range.");
X("shoulder_blade_squeeze","Shoulder Blade Squeeze","mobility","upper_back","","",1,"llll","reps","stand>squeeze","Sit or stand tall. Squeeze the shoulder blades back and down, hold 3 sec, relax.","Down and back|Chin tucked","Shrugging up","Seated.");
X("worlds_greatest_stretch","World's Greatest Stretch","mobility","hips,upper_back","hamstrings","",2,"mllm","reps_per_side","splitlow>wgs","Lunge forward, hand inside the front foot, rotate the other arm to the ceiling, return.","Back knee can rest down|Follow the hand with your eyes","Rushing","Back knee on the floor.");
X("couch_stretch","Couch Stretch","mobility","hip_flexors,quads","","",3,"hlll","time_per_side","couch:couch","Back knee on the floor against the couch, shin up the couch. Other foot in front. Tuck the tailbone, rise tall.","Tuck tailbone|Squeeze glute","Arching|Too much too soon","Kneeling hip flexor stretch instead.");
X("pigeon_stretch","Pigeon Stretch","mobility","glutes,hips","","",2,"mlll","time_per_side","pigeon","From hands and knees, bring one knee forward with the shin angled across, the other leg back. Sink the hips.","Hips level|Support with the hands","Rolling onto one hip|Knee pain","Figure-4 stretch instead.");
X("doorway_pec_stretch","Doorway Chest Stretch","mobility","chest,shoulders","","",1,"lllm","time_per_side","doorway:wall","Forearm on a door frame at shoulder height, step through gently.","Shoulder down|Gentle","Pushing into pain","Lower the arm.");
X("chin_tucks","Chin Tucks","mobility","neck","","",1,"llll","reps","stand>tuck","Glide your chin straight back, making a double chin. Hold 3 sec.","Eyes level|Gentle","Tilting the head down","Lying on your back.");
X("ankle_rocks","Ankle Rocks","mobility","ankles","calves","",1,"mlll","reps_per_side","kneel>kneelfwd","Half kneel. Rock the front knee forward over the toes with the heel down, back.","Heel stays down|Slow","Heel lifting","Standing against a wall.");

const LADDERS={
 squat:["box_squat_high_seat_bw","box_squat_bench_bw","goblet_box_squat","goblet_squat","db_front_squat","bulgarian_split_squat_db"],
 hinge:["hip_hinge_dowel_drill","kb_deadlift_elevated","kb_deadlift_floor","db_romanian_deadlift","single_leg_rdl_supported","single_leg_rdl_db","kb_swing"],
 glute_bridge:["glute_bridge","glute_bridge_db","single_leg_glute_bridge","bench_hip_thrust","bench_hip_thrust_db","single_leg_hip_thrust"],
 lunge:["split_squat_supported","split_squat_bw","reverse_lunge_bw","reverse_lunge_db","step_up_low","step_up_db","bulgarian_split_squat_bw"],
 push_horizontal:["wall_push_up","incline_push_up_bench","knee_push_up","push_up_on_db_handles","floor_db_press","flat_db_bench_press","decline_push_up"],
 push_incline:["incline_db_press_light","incline_db_press","single_arm_incline_db_press"],
 push_vertical:["seated_db_shoulder_press_light","seated_db_shoulder_press","standing_db_shoulder_press","half_kneeling_single_arm_press","pike_push_up"],
 pull_horizontal:["chest_supported_db_row","one_arm_db_row","db_bent_over_row","db_rear_delt_fly"],
 pull_vertical:["db_pullover","band_assisted_pull_up","negative_pull_up","pull_up"],
 core_anti_extension:["dead_bug_arms_only","dead_bug","incline_plank_bench","forearm_plank_knees","forearm_plank","plank_shoulder_tap"],
 core_anti_rotation:["bird_dog","side_plank_knees","side_plank","half_kneeling_db_chop","renegade_row_knees"],
 carry:["farmer_carry_light","suitcase_carry","farmer_carry_heavy","kb_rack_carry","overhead_carry"],
 arms:["db_biceps_curl","db_hammer_curl","incline_db_curl","db_overhead_triceps_extension","db_skull_crusher","bench_dip_bent_knee","bench_dip_straight_leg"],
 calves:["calf_raise_bw","calf_raise_db","single_leg_calf_raise"],
 shoulders_accessory:["db_lateral_raise","db_front_raise","db_rear_delt_fly","prone_y_raise_incline"]
};
const LADDER_NAMES={squat:'Squat',hinge:'Hinge',glute_bridge:'Glute bridge',lunge:'Lunge',push_horizontal:'Push',push_incline:'Incline push',push_vertical:'Overhead push',pull_horizontal:'Row',pull_vertical:'Vertical pull',core_anti_extension:'Core: anti-extension',core_anti_rotation:'Core: anti-rotation',carry:'Carry',arms:'Arms',calves:'Calves',shoulders_accessory:'Shoulders'};
for(const [lad,ids] of Object.entries(LADDERS)) ids.forEach((id,i)=>{const e=EX[id];if(!e)return;e.ladders.push(lad);if(!e.ladder){e.ladder=lad;e.ladder_step=i+1}});
X("single_leg_balance","Single-Leg Balance (hand near the wall)","balance","ankles,glutes","core","",1,"llll","time_per_side","stand>stand1:wall","Stand beside a wall on one foot, fingertips ready to touch it. Hold steady, switch feet. Builds the ankle control that old sprains often leave behind.","Soft standing knee|Toes spread, weight over the whole foot|Tall posture","Locking the knee|Gripping the wall the whole time","Hold the wall lightly. Harder: turn your head side to side.");
const ANKLE={split_squat_bw:'m',reverse_lunge_bw:'m',reverse_lunge_db:'m',step_up_low:'m',step_up_db:'m',bulgarian_split_squat_bw:'m',bulgarian_split_squat_db:'m',single_leg_rdl_supported:'m',single_leg_rdl_db:'m',goblet_squat:'m',db_front_squat:'m',single_leg_calf_raise:'m',ankle_rocks:'m',single_leg_balance:'m',split_squat_supported:'m'};
for(const [id,v] of Object.entries(ANKLE))EX[id].joint_stress.ankle=v;
const MOBILITY=Object.values(EX).filter(e=>e.pattern==='mobility').map(e=>e.id);
const PATTERNS={balance:'Balance',squat:'Squat',hinge:'Hinge / glutes',lunge:'Lunge',push_horizontal:'Push',push_vertical:'Overhead push',pull_horizontal:'Row',pull_vertical:'Vertical pull',carry:'Carry',core_anti_extension:'Core: anti-extension',core_anti_rotation:'Core: anti-rotation',core_lateral:'Core: side',arms:'Arms',shoulders:'Shoulders',calves:'Calves',mobility:'Mobility / stretch'};
const MUSCLES=[...new Set(Object.values(EX).flatMap(e=>e.primary))].sort();
const video=e=>'https://www.youtube.com/results?search_query='+encodeURIComponent(e.name+' exercise proper form');

/* ============ stick-figure illustrations (original, generated) ============ */
// spec: "t,th,sh,ua,fa|th2,sh2,ua2,fa2|opts" angles in degrees. t: torso from vertical (+ = leaning toward the right where the figure faces).
// limbs: from straight down (+ = rotating forward/right). opts: hd=head angle, lift=px off floor, c=spine curve, F=front view.
const POSES={
 stand:"0,2,0,4,6",stand1:"0,2,0,4,6|70,-80,4,6",stand2:"0,2,0,30,165",tiptoe:"0,2,0,4,6||lift=3",tiptoe1:"0,2,0,4,6|20,-60,4,6|lift=3",tuck:"0,2,0,4,6||hd=-8",squeeze:"0,2,0,-30,55",
 boxsit:"25,85,-8,70,95",boxsit2:"28,85,-8,25,165",squat:"35,100,-30,25,165",
 split:"0,22,-4,4,6|-24,-8,4,6",splitlow:"4,82,-4,4,6|-12,-82,4,6",bss0:"4,24,-4,4,6|-30,-100,4,6",bss1:"10,82,-6,4,6|-18,-110,4,6",
 hinge:"75,14,-4,2,2",hingeleg:"85,4,0,2,2|-95,-92,2,2",swing:"0,2,0,90,92",hingerow0:"65,14,-4,2,2",hingerow1:"65,14,-4,-60,30",
 bridge0:"-90,135,-20,90,92||hd=-90",bridge1:"-128,96,0,92,92||hd=-90",bridge1L:"-128,96,0,92,92|160,160,92,92|hd=-90",
 thrust0:"-58,118,-14,-92,-92||hd=-40",thrust1:"-96,92,0,-92,-92||hd=-70",thrust1L:"-96,92,0,-92,-92|150,150,-92,-92|hd=-70",
 stepup0:"6,72,-10,4,6|0,0,4,6",stepup1:"0,2,0,4,6|14,-50,4,6|lift=11",
 wall0:"24,-24,-24,100,95",wall1:"34,-34,-34,40,135",inc0:"52,-52,-52,-4,-4",inc1:"60,-60,-60,-45,30",
 kpush0:"56,-56,-98,0,0",kpush1:"75,-75,-100,-60,40",push0:"65,-65,-65,0,0",push1:"80,-80,-80,-70,60",ptap:"65,-65,-65,30,150|-65,-65,0,0",
 decl0:"95,-95,-95,-6,-6",decl1:"100,-100,-100,-70,60",
 fpress0:"-90,135,-20,180,180||hd=-90",fpress1:"-90,135,-20,92,178||hd=-90",
 bpress0:"-90,82,0,180,180||hd=-90",bpress1:"-90,82,0,62,176||hd=-90",
 ipress0:"-50,86,0,165,165||hd=-50",ipress1:"-50,86,0,75,170||hd=-50",icurl0:"-45,86,0,-10,-10||hd=-45",icurl1:"-45,86,0,-10,150||hd=-45",
 spress0:"0,90,0,25,172",spress0s:"0,2,0,25,172",spress1:"0,90,0,176,180",pressup:"0,2,0,176,180",
 kneel:"0,90,0,4,6|0,-90,4,6",kneelsh:"0,90,0,25,172|0,-90,4,6",kneelpress:"0,90,0,176,180|0,-90,4,6",
 kneelchop0:"0,90,0,150,165|0,-90,150,165",kneelchop1:"0,90,0,35,45|0,-90,35,45",kneellean:"-4,72,-12,4,6|-24,-96,4,6",kneelfwd:"4,74,25,60,80|0,-90,4,6",
 pike0:"125,-25,-25,55,55||hd=135",pike1:"135,-25,-25,-15,80||hd=150",
 csrow0:"50,-8,-14,0,0",csrow1:"50,-8,-14,-62,25",csfly:"50,-8,-14,-80,-82",yraise:"50,-8,-14,140,140",
 row0:"80,10,-4,0,0|0,-90,28,28|hd=85",row1:"80,10,-4,-75,30|0,-90,28,28|hd=85",
 pull0:"-90,82,0,-100,-100||hd=-90",pull1:"-90,82,0,175,175||hd=-90",
 hang:"0,10,40,180,180||lift=8",chin:"0,10,40,30,180||lift=26",
 dbug0:"-90,180,90,180,180||hd=-90",dbug1:"-90,180,90,-90,-92|180,90,180,180|hd=-90",dbug2:"-90,180,90,-90,-92|96,94,180,180|hd=-90",
 kplank:"72,-72,-100,0,90",plank:"77,-77,-77,0,90",kside:"62,-62,-100,0,90|-62,-100,180,180",side:"75,-75,-75,0,90|-75,-75,180,180",
 krow:"56,-56,-98,-60,25|-56,-98,0,0",
 fours:"75,0,-90,0,0||hd=80",birddog:"75,-90,-90,92,92|0,-90,0,0|hd=80",cat:"75,0,-90,0,0||hd=110,c=9",cow:"75,0,-90,0,0||hd=60,c=-6",
 child:"108,52,-92,96,92||hd=112",thread:"92,0,-90,-80,-86|0,-90,10,10|hd=110",
 carry0:"0,16,0,2,2|-16,-10,2,2",carry1:"0,-14,-8,2,2|16,0,2,2",rack0:"0,16,0,25,172|-16,-10,2,2",rack1:"0,-14,-8,25,172|16,0,2,2",oh0:"0,16,0,178,180|-16,-10,2,2",oh1:"0,-14,-8,178,180|16,0,2,2",
 curl0:"0,2,0,2,4",curl1:"0,2,0,4,150",fraise:"0,2,0,90,92",ohext0:"0,90,0,176,-10",ohext1:"0,90,0,176,178",
 skull0:"-90,82,0,170,176||hd=-90",skull1:"-90,82,0,170,-40||hd=-90",
 dip0:"0,90,0,-14,-14",dip1:"0,68,8,-80,10",dip0s:"0,92,92,-14,-14",dip1s:"0,70,72,-80,10",
 front0:"0,6,0,8,8||F",front1:"0,6,0,90,90||F",front1b:"0,6,0,30,30||F",
 prone0:"90,-90,-90,92,92||hd=90",prone1:"90,-90,-90,112,112||hd=80",
 srow0:"-28,28,28,120,120",srow1:"-22,22,22,-30,110",kroll0:"58,-58,-98,8,8",kroll1:"78,-78,-98,98,98",
 roll0:"-80,135,-20,190,200||hd=-70",wallball:"-8,8,0,4,6",
 butter:"6,96,-118,40,40",fig4:"-90,200,110,170,190|130,-20,170,190|hd=-90",sit9090:"0,90,0,-20,-20|-90,-180,-20,-20",
 hamtowel:"-90,176,176,160,165|90,90,160,165|hd=-90",sitfloor:"2,90,90,30,40",sitfold:"45,90,90,80,85||hd=55",
 twist:"-90,112,30,92,92||hd=-90",angel1:"-90,135,-20,-90,-92||hd=-90",
 wgs:"50,84,-6,0,0|-55,-85,160,165",couch:"0,90,0,4,6|-10,176,4,6",pigeon:"14,58,-82,20,28|-96,-90,20,28",doorway:"6,2,0,92,180"
};
const SEG={T:24,HD:9,TH:16,SH:15,UA:12,FA:11};
function posePts(name){
  const spec=POSES[name]||POSES.stand;
  const [a,b='',o='']=spec.split('|');
  const [t,th,sh,ua,fa]=a.split(',').map(Number);
  const opt={};o.split(',').forEach(kv=>{if(!kv)return;const [k,v]=kv.split('=');opt[k]=v===undefined?true:Number(v)});
  const F=!!opt.F;
  let s2=b?b.split(',').map(Number):[th,sh,ua,fa];
  if(F&&!b)s2=[-th,-sh,-ua,-fa];
  const dT=g=>[Math.sin(g*RAD),-Math.cos(g*RAD)],dL=g=>[Math.sin(g*RAD),Math.cos(g*RAD)];
  const add=(p,d,l)=>[p[0]+d[0]*l,p[1]+d[1]*l];
  const P=[0,0],S=add(P,dT(t),SEG.T),H=add(S,dT(opt.hd??t),SEG.HD);
  const S1=F?[S[0]+6,S[1]+2]:S,S2=F?[S[0]-6,S[1]+2]:S,P1=F?[3,0]:P,P2=F?[-3,0]:P;
  const K=add(P1,dL(th),SEG.TH),Ft=add(K,dL(sh),SEG.SH),E=add(S1,dL(ua),SEG.UA),W=add(E,dL(fa),SEG.FA);
  const K2=add(P2,dL(s2[0]),SEG.TH),F2=add(K2,dL(s2[1]),SEG.SH),E2=add(S2,dL(s2[2]),SEG.UA),W2=add(E2,dL(s2[3]),SEG.FA);
  const pts={P,S,H,K,F:Ft,E,W,K2,F2,E2,W2,S1,S2,P1,P2};
  const ys=[Ft,F2,K,K2,W,W2,E,E2].map(p=>p[1]).concat([P[1]+3,S[1]+3,H[1]+5]);
  const dy=72-(opt.lift||0)-Math.max(...ys);
  const xs=Object.values(pts).map(p=>p[0]);
  const dx=60-(Math.min(...xs,H[0]-5)+Math.max(...xs,H[0]+5))/2;
  for(const k in pts)pts[k]=[pts[k][0]+dx,pts[k][1]+dy];
  pts.t=t;pts.c=opt.c||0;pts.front=F;
  return pts;
}
const L=(a,b,cls='')=>`<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}"${cls}/>`;
function bellSvg(p,kind){const [x,y]=p;return kind==='kb'?`<g class="w"><circle cx="${x}" cy="${y+4}" r="4"/><path d="M${x-3} ${y+1}q3-5 6 0" fill="none" stroke-width="1.6"/></g>`:`<g class="w"><rect x="${x-5}" y="${y-1.3}" width="10" height="2.6" rx="1"/><rect x="${x-6.5}" y="${y-3.5}" width="3" height="7" rx="1"/><rect x="${x+3.5}" y="${y-3.5}" width="3" height="7" rx="1"/></g>`}
function figureSvg(poseName,props=[],cls=''){
  const p=posePts(poseName);const pr=new Set(props);
  let back='',front='';
  const rect=(x1,x2,top,h)=>`<rect x="${Math.min(x1,x2).toFixed(1)}" y="${top.toFixed(1)}" width="${Math.abs(x2-x1).toFixed(1)}" height="${(h??72-top).toFixed(1)}" rx="1.5" class="pb"/>`;
  const benchTop=(x1,x2,top)=>`<rect x="${Math.min(x1,x2).toFixed(1)}" y="${top.toFixed(1)}" width="${Math.abs(x2-x1).toFixed(1)}" height="4" rx="1.5" class="pb"/>`+`<line x1="${((x1+x2)/2).toFixed(1)}" y1="${top}" x2="${((x1+x2)/2).toFixed(1)}" y2="72" class="pl"/>`;
  if(pr.has('bench')){back+=benchTop(Math.min(p.S[0],p.P[0])-8,Math.max(p.S[0],p.P[0])+6,Math.max(p.S[1],p.P[1])+3)}
  if(pr.has('bench_seat')){back+=benchTop(p.P[0]-13,p.P[0]+7,p.P[1]+3)}
  if(pr.has('bench_lo')){back+=rect(p.S[0]-16,p.S[0]+1,p.S[1]+3)}
  if(pr.has('bench_back')){back+=benchTop(p.F2[0]-16,p.F2[0]+3,p.F2[1]+1.5)}
  if(pr.has('bench_feet')){back+=benchTop(p.F[0]-16,p.F[0]+4,p.F[1]+1.5)}
  if(pr.has('bench_hand')){back+=benchTop(p.W[0]-6,p.W[0]+14,p.W[1]+1.5)}
  if(pr.has('bench_row')){const x1=Math.min(p.K2[0],p.W2[0])-4,x2=Math.max(p.K2[0],p.W2[0])+4;back+=benchTop(x1,x2,Math.max(p.K2[1],p.W2[1])+2)}
  if(pr.has('bench_dip')){back+=benchTop(p.W[0]-14,p.W[0]+3,p.W[1]+1.5)}
  if(pr.has('step')){back+=rect(p.F[0]-8,p.F[0]+10,p.F[1]+1.5)}
  if(pr.has('bench_inc')||pr.has('bench_incf')){
    const d=[Math.sin(p.t*RAD),-Math.cos(p.t*RAD)],n=pr.has('bench_inc')?[-Math.cos(p.t*RAD),-Math.sin(p.t*RAD)]:[Math.cos(p.t*RAD),Math.sin(p.t*RAD)];
    const a=[p.P[0]+n[0]*4-d[0]*3,p.P[1]+n[1]*4-d[1]*3],b=[p.S[0]+n[0]*4,p.S[1]+n[1]*4];
    back+=`<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" class="pad"/>`;
    const m=[(a[0]+b[0])/2,(a[1]+b[1])/2];back+=`<line x1="${m[0].toFixed(1)}" y1="${m[1].toFixed(1)}" x2="${m[0].toFixed(1)}" y2="72" class="pl"/>`;
    if(pr.has('bench_inc'))back+=benchTop(p.P[0]-8,p.P[0]+8,p.P[1]+3);
  }
  if(pr.has('wall')||pr.has('wallball')){const x=Math.max(p.W[0],p.E[0],p.W2[0])+3;const xx=pr.has('wallball')?p.S[0]-7:x;back+=`<line x1="${xx.toFixed(1)}" y1="-12" x2="${xx.toFixed(1)}" y2="72" class="pl" stroke-width="3"/>`;if(pr.has('wallball'))front+=`<circle cx="${(p.S[0]-4).toFixed(1)}" cy="${(p.S[1]+4).toFixed(1)}" r="2.6" class="acc"/>`}
  if(pr.has('couch')){back+=rect(p.F2[0]-12,p.F2[0]-1,40)}
  if(pr.has('roller')){back+=`<circle cx="${(p.S[0]+3).toFixed(1)}" cy="67" r="5" class="pb"/>`}
  if(pr.has('bar')){front+=`<line x1="${(p.W[0]-22).toFixed(1)}" y1="${(p.W[1]-1).toFixed(1)}" x2="${(p.W[0]+22).toFixed(1)}" y2="${(p.W[1]-1).toFixed(1)}" class="pl" stroke-width="3"/>`}
  if(pr.has('strap')){front+=`<line x1="${p.W[0].toFixed(1)}" y1="${p.W[1].toFixed(1)}" x2="${(p.W[0]+10).toFixed(1)}" y2="-12" class="acc" stroke-width="1.5"/>`}
  if(pr.has('stick')){front+=`<line x1="${(p.H[0]-(p.S[0]-p.P[0])*.35).toFixed(1)}" y1="${(p.H[1]-(p.S[1]-p.P[1])*.35).toFixed(1)}" x2="${(p.P[0]-(p.S[0]-p.P[0])*.2).toFixed(1)}" y2="${(p.P[1]-(p.S[1]-p.P[1])*.2).toFixed(1)}" class="acc" stroke-width="2"/>`}
  if(pr.has('towel')){front+=`<line x1="${p.W[0].toFixed(1)}" y1="${p.W[1].toFixed(1)}" x2="${p.F[0].toFixed(1)}" y2="${p.F[1].toFixed(1)}" class="acc" stroke-width="1.6"/>`}
  if(pr.has('band')){front+=`<line x1="${p.W[0].toFixed(1)}" y1="${p.W[1].toFixed(1)}" x2="${p.W2[0].toFixed(1)}" y2="${p.W2[1].toFixed(1)}" class="acc" stroke-width="2"/>`}
  if(pr.has('kbfloor'))front+=bellSvg([p.W[0],66],'kb');
  if(pr.has('kbblock')){back+=rect(p.W[0]-6,p.W[0]+6,64);front+=bellSvg([p.W[0],57],'kb')}
  if(pr.has('db')){front+=bellSvg(p.W,'db');if(p.W2[0]!==p.W[0]||p.W2[1]!==p.W[1])front+=bellSvg(p.W2,'db')}
  if(pr.has('kb'))front+=bellSvg(p.W,'kb');
  if(pr.has('hipdb'))front+=bellSvg([p.P[0]+1,p.P[1]-4],'db');
  if(pr.has('dbfloor')){front+=bellSvg([p.W[0],70],'db')}
  const torso=p.c?`<path d="M${p.P[0].toFixed(1)} ${p.P[1].toFixed(1)}Q${((p.P[0]+p.S[0])/2).toFixed(1)} ${((p.P[1]+p.S[1])/2-p.c).toFixed(1)} ${p.S[0].toFixed(1)} ${p.S[1].toFixed(1)}" fill="none"/>`:L(p.P,p.S);
  const hips=p.front?L(p.P1,p.P2)+L(p.S1,p.S2):'';
  const sec=`<g class="s2">${L(p.P2,p.K2)}${L(p.K2,p.F2)}${L(p.S2,p.E2)}${L(p.E2,p.W2)}</g>`;
  const pri=`<g class="s1">${torso}${hips}${L(p.P1,p.K)}${L(p.K,p.F)}${L(p.S1,p.E)}${L(p.E,p.W)}</g>`;
  return `<svg viewBox="0 -12 120 90" class="${cls}" role="img" aria-label="${esc(poseName)} position"><line x1="2" y1="73.5" x2="118" y2="73.5" class="gr"/>${back}${sec}${pri}<circle cx="${p.H[0].toFixed(1)}" cy="${p.H[1].toFixed(1)}" r="5" class="hd"/>${front}</svg>`;
}
function exFigs(e,single){
  const [poses,propStr='']=e.pose.split(':');const props=propStr?propStr.split(','):[];
  const [a,b]=poses.split('>');
  if(single)return figureSvg(b||a,props);
  if(!b||a===b)return `<div class="figs one"><div class="fig">${figureSvg(a,props)}<span>Hold this position</span></div></div>`;
  return `<div class="figs"><div class="fig">${figureSvg(a,props)}<span>Start</span></div><div class="fig">${figureSvg(b,props)}<span>Finish</span></div></div>`;
}
document.head.insertAdjacentHTML('beforeend',`<style>svg .s1 line,svg .s1 path{stroke:var(--fig);stroke-width:4.2;stroke-linecap:round}svg .s2 line{stroke:var(--fig2);stroke-width:4.2;stroke-linecap:round}svg .hd{fill:var(--fig)}svg .gr{stroke:var(--line);stroke-width:1.5}svg .pb{fill:var(--prop)}svg .pl{stroke:var(--prop);stroke-width:2.5}svg .pad{stroke:var(--prop);stroke-width:6;stroke-linecap:round}svg .w{fill:var(--hot);stroke:var(--hot)}svg .acc{stroke:var(--hot);fill:var(--hot)}</style>`);

/* ============ state ============ */
const LS='homestrength_v1';
function it(ex,sets,min,max,o={}){const e=EX[ex];return{ex,sets,min,max,unit:o.unit||(/time/.test(e.dose_type)?'secs':'reps'),side:/per_side/.test(e.dose_type),w:o.w??null,rest:o.rest??60,group:o.group||'',note:o.note||''}}
function defaultRoutines(){return[
 {id:'stretch2',name:'Floor stretch for two',kind:'stretch',note:'Anytime on the floor, even with kids around. Hold 30-60 sec, breathe slow. Mild tension, never pain, no bouncing.',items:[
   ['butterfly_stretch','Hips'],['figure_4_stretch','Hips'],['hip_90_90_switch','Hips'],['kneeling_hip_flexor_stretch','Hips'],['lying_hamstring_stretch_towel','Hamstrings'],['seated_straddle_reach','Hamstrings'],['cat_cow','Lower back'],['childs_pose','Lower back'],['supine_knees_to_side_twist','Lower back'],['thread_the_needle','Shoulders and posture'],['floor_angels','Shoulders and posture'],['shoulder_blade_squeeze','Shoulders and posture']
  ].map(([id,sec])=>{const e=EX[id];const reps=e.dose_type==='reps'||e.dose_type==='reps_per_side';return it(id,1,reps?(id==='hip_90_90_switch'?6:10):40,reps?(id==='hip_90_90_switch'?6:10):40,{rest:0,note:sec})})},
 {id:'stretch5',name:'Quick stretch (5 min)',kind:'stretch',items:[it('figure_4_stretch',1,30,30,{rest:0}),it('lying_hamstring_stretch_towel',1,30,30,{rest:0}),it('childs_pose',1,45,45,{rest:0}),it('thread_the_needle',1,30,30,{rest:0})]}
]}
const J0=()=>({status:'ok',max:'h',lastSharp:null,note:''});
function defaultState(){return{v:1,updatedAt:0,disclaimerOk:false,
 profile:{name:'',goal:'recomp',days:3,minutes:20,exp:'beginner',onboarded:false},
 joints:{knee:J0(),low_back:J0(),wrist:J0(),shoulder:J0(),ankle:J0()},
 paused:[],reentry:[],
 equipment:[{id:'mat',type:'mat',name:'Mat',mode:'none'}],
 routines:defaultRoutines().filter(r=>r.id.startsWith('stretch')),plan:{rotation:[],cooldown:true},
 progress:{},pain:[],sessions:[],walks:[],deleted:[],deloadUntil:null,lastDeload:null,deloadSnooze:null}}
function migrate(x){
  x.profile=x.profile||{};
  if(!('onboarded' in x.profile)){x.profile.onboarded=true;x.showDocs=true}
  x.profile.name=x.profile.name||'';
  x.joints=x.joints||{};for(const j in JOINTS)if(!x.joints[j])x.joints[j]=J0();
  x.paused=x.paused||[];x.reentry=x.reentry||[];
  x.walks=x.walks||[];x.routines=x.routines||[];defaultRoutines().forEach(r=>{if(!x.routines.some(q=>q.id===r.id))x.routines.push(r)});
  return x;
}
let S;
try{S=JSON.parse(localStorage.getItem(LS)||'null')}catch(e){S=null}
if(!S||!S.v)S=defaultState();else migrate(S);
let DRAFT=null;try{DRAFT=JSON.parse(localStorage.getItem(LS+'_draft')||'null')}catch(e){}

/* ============ saving (this device only) ============ */
function syncText(){return 'Saved on this phone only. Export a backup now and then, and before switching phones.'}
function save(months){
  S.updatedAt=Date.now();
  try{localStorage.setItem(LS,JSON.stringify(S))}catch(e){}
}
function saveDraft(){try{DRAFT?localStorage.setItem(LS+'_draft',JSON.stringify(DRAFT)):localStorage.removeItem(LS+'_draft')}catch(e){}}

/* ============ equipment, availability, safety ============ */
function weightsOfItem(q){
  if(q.mode==='fixed')return(q.weights||[]).map(Number).filter(x=>x>0);
  if(q.mode==='range'){const out=[];const inc=+q.inc||2.5;for(let w=+q.min;w<=+q.max+1e-6;w+=inc)out.push(Math.round(w*100)/100);return out}
  return[];
}
const ownedTypes=()=>new Set(S.equipment.map(q=>q.type));
function hasEquip(e,types=ownedTypes()){return e.equipment.every(g=>g.split('/').some(t=>types.has(t)))}
function missingEquip(e,types=ownedTypes()){return e.equipment.filter(g=>!g.split('/').some(t=>types.has(t))).map(g=>g.split('/').map(t=>EQT[t]?.n||t).join(' or '))}
function loadGroup(e){return e.equipment.find(g=>g.split('/').some(t=>EQT[t]?.load))}
const isLoaded=e=>!!loadGroup(e);
function weightsFor(e){const g=loadGroup(e);if(!g)return[];const types=g.split('/');return[...new Set(S.equipment.filter(q=>types.includes(q.type)).flatMap(weightsOfItem))].sort((a,b)=>a-b)}
const nextW=(e,w)=>weightsFor(e).find(x=>x>w+1e-6);
const prevW=(e,w)=>[...weightsFor(e)].reverse().find(x=>x<w-1e-6);
const roundDownW=(e,w)=>{const l=weightsFor(e);if(!l.length)return w;return[...l].reverse().find(x=>x<=w+1e-6)??l[0]};
function unsafeWhy(e){
  const why=[];
  for(const j in JOINTS){const lim=S.joints[j]?.max||'h';if(RANK[e.joint_stress[j]]>RANK[lim])why.push(JOINTS[j])}
  if(e.ladders.some(l=>(S.paused||[]).includes(l)))why.push('paused');
  return why;
}
const isSafe=e=>unsafeWhy(e).length===0;
const usable=e=>hasEquip(e)&&isSafe(e);
const SWAPTO={squat:['glute_bridge','hinge'],lunge:['glute_bridge','hinge'],push_vertical:['push_incline','push_horizontal'],push_incline:['push_horizontal'],pull_vertical:['pull_horizontal'],hinge:['glute_bridge']};
function swapFor(id){
  const e=EX[id];if(usable(e))return id;
  const lad=e.ladder&&LADDERS[e.ladder];
  if(lad){for(let i=lad.indexOf(id)-1;i>=0;i--)if(usable(EX[lad[i]]))return lad[i]}
  for(const l of [...(SWAPTO[e.ladder]||[])]){const c=[...LADDERS[l]].reverse().find(x=>usable(EX[x])&&EX[x].level<=Math.max(2,e.level));if(c)return c}
  const same=Object.values(EX).filter(x=>x.pattern===e.pattern&&usable(x)).sort((a,b)=>a.level-b.level)[0];
  return same?same.id:null;
}

/* ============ history & progression engine ============ */
function histFor(ex){return S.sessions.filter(s=>!s.deload).map(s=>({date:s.date,it:s.items.find(i=>i.ex===ex&&i.sets.length)})).filter(x=>x.it).sort((a,b)=>a.date<b.date?1:-1)}
const lastSessionDate=()=>S.sessions.length?S.sessions.map(s=>s.date).sort().pop():null;
function inDeload(){return S.deloadUntil&&iso()<=S.deloadUntil}
function nextLadder(ex){
  const e=EX[ex];if(!e.ladder)return null;const lad=LADDERS[e.ladder];const i=lad.indexOf(ex);
  const n=lad[i+1];if(!n)return null;
  return{id:n,ok:usable(EX[n]),why:[...missingEquip(EX[n]).map(m=>'needs '+m),...unsafeWhy(EX[n]).map(w=>w==='paused'?'squats paused':w+' limit')]};
}
function target(item){
  const e=EX[item.ex];const h=histFor(item.ex);const unit=item.unit==='secs'?'secs':'reps';
  const out={w:item.w,reps:item.min,kind:'start',msg:'',next:null};
  const loaded=isLoaded(e);
  if(!h.length){out.msg=loaded?(item.w?'Starting guess. Adjust so you finish each set with about 2 reps left.':'First time: pick a weight you could lift 3-4 more times. Start light.'):'First time: smooth, controlled reps. Stop with about 2 left in the tank.';return fin(out)}
  const last=h[0].it,sets=last.sets;
  const lastW=Math.max(0,...sets.map(s=>+s.w||0))||item.w;
  out.w=lastW||item.w;
  const gap=dayDiff(h[0].date,iso());
  if(gap>=14&&loaded&&lastW){out.w=roundDownW(e,lastW*.75);out.kind='return';out.msg=`${gap} days since you last did this. Restart at about 75%: ${fmtW(out.w)} lb.`;return fin(out)}
  const val=s=>unit==='secs'?+s.secs||0:+s.reps||0;
  const hitTop=sets.length>=item.sets&&sets.every(s=>val(s)>=item.max&&(s.rir==null||s.rir>=2)&&!(s.pain&&s.pain.kind==='sharp'));
  const below=x=>x.it.sets.some(s=>val(s)<item.min);
  if(h.length>=2&&below(h[0])&&below(h[1])&&loaded&&lastW){const p=prevW(e,lastW);if(p!=null){out.w=p;out.kind='reduce';out.msg=`Below ${item.min} ${unit} two sessions in a row. Drop one step to ${fmtW(p)} lb and build back up.`;return fin(out)}}
  const lastStr=sets.map(s=>val(s)).join(', ');
  if(hitTop){
    if(loaded&&lastW){const n=nextW(e,lastW);if(n!=null){out.w=n;out.kind='weight';out.reps=item.min;out.msg=`Top of the range last time (${lastStr}). Add the smallest step: ${fmtW(lastW)} → ${fmtW(n)} lb, aim for ${item.min} ${unit}.`;return fin(out)}}
    if(!loaded&&unit==='reps'&&!(S.progress[item.ex]||{}).tempo){out.kind='tempo';out.msg=`Hit ${item.max} on every set. Now slow it down: 3-second lowering on every rep.`;return fin(out)}
    const nl=nextLadder(item.ex);
    if(nl&&nl.ok){out.kind='ladder';out.next=nl.id;out.msg=`Ready to move up one step: ${EX[nl.id].name}. Start it at ${item.min} ${unit}.`;return fin(out)}
    out.kind='hold';out.msg=nl?`Top of the range. Next step (${EX[nl.id].name}) is locked: ${nl.why.join(', ')}. Keep owning this one or add a third set.`:`Top of this ladder. Keep it smooth, or add a third set.`;return fin(out);
  }
  out.kind='reps';out.msg=`Same ${loaded&&out.w?'weight':'move'}. Last time: ${lastStr}. Beat it by one ${unit==='secs'?'5 seconds':'rep'} on any set.`;
  return fin(out);
  function fin(o){if(inDeload()){o.deload=true;if(loaded&&o.w)o.w=roundDownW(e,o.w*.9);o.msg='Easy week: 1 set, about 10% lighter. '+o.msg}return o}
}

/* ============ pain & warnings ============ */
function warnings(){
  const out=[];const t=iso();
  for(const j in JOINTS){
    const sharp=S.pain.filter(p=>p.joint===j&&p.kind==='sharp'&&dayDiff(p.date,t)<=14);
    if(sharp.length>=2)out.push({lvl:'bad',t:`Two sharp-pain flags on your ${JOINTS[j].toLowerCase()} in 2 weeks`,b:'Please get it checked by a doctor or physical therapist before pushing on. Exercises that load it are hidden for now.'});
  }
  const red=S.pain.filter(p=>p.red&&p.red.length&&dayDiff(p.date,t)<=21);
  if(red.length)out.push({lvl:'bad',t:'See a professional before continuing',b:`You reported ${[...new Set(red.flatMap(p=>p.red))].join(', ').toLowerCase()} (${JOINTS[red[0].joint]||red[0].joint}). Swelling, locking, catching, giving way or pain at rest need a doctor or physical therapist.`});
  return out;
}
function logPain(p){
  p.date=iso();p.id=uid();S.pain.push(p);
  const j=S.joints[p.joint];
  if(p.kind==='sharp'&&j){
    const e=p.ex&&EX[p.ex];const st=e?e.joint_stress[p.joint]:'m';
    j.status='flagged';j.lastSharp=p.date;
    const lowered=st==='h'?'m':'l';if(RANK[lowered]<RANK[j.max])j.max=lowered;
    if(p.joint==='knee'&&e&&['squat','lunge'].includes(e.ladder)&&!S.paused.includes(e.ladder))S.paused.push(e.ladder);
  }
  save();
}
function clearJoint(j){
  const J=S.joints[j];J.status='caution';J.max=J.max==='l'?'m':'h';
  if(j==='knee'&&S.paused.includes('squat')){S.paused=S.paused.filter(x=>x!=='squat');if(!S.reentry.includes('squat'))S.reentry.push('squat')}
  if(j==='knee')S.paused=S.paused.filter(x=>x!=='lunge');
  save();
}

/* ============ routines, presets, plan generator ============ */
const routine=id=>S.routines.find(r=>r.id===id)||FOCUS_ROUTINES().find(r=>r.id===id);
function nextRoutineId(){
  const rot=S.plan.rotation.filter(id=>routine(id));if(!rot.length)return null;
  const last=[...S.sessions].reverse().find(s=>rot.includes(s.routineId));
  if(!last)return rot[0];return rot[(rot.indexOf(last.routineId)+1)%rot.length];
}
const FOCUS={
 full:{n:'Full body',slots:[['bench_hip_thrust','glute_bridge'],['flat_db_bench_press','incline_push_up_bench','wall_push_up'],['chest_supported_db_row','one_arm_db_row','suspension_row','prone_ytw_floor'],['suitcase_carry','side_plank_knees'],['dead_bug','dead_bug_arms_only']]},
 arms:{n:'Arms',slots:[['db_hammer_curl'],['db_overhead_triceps_extension','incline_push_up_bench'],['db_biceps_curl'],['db_skull_crusher','wall_push_up'],['farmer_carry_light','plank_shoulder_tap']]},
 shoulders:{n:'Shoulders',slots:[['seated_db_shoulder_press_light','wall_push_up'],['db_lateral_raise','prone_ytw_floor'],['db_rear_delt_fly','band_pull_apart'],['prone_y_raise_incline','floor_angels'],['shoulder_blade_squeeze']]},
 chest:{n:'Chest',slots:[['flat_db_bench_press','incline_push_up_bench'],['incline_db_press','wall_push_up'],['db_pullover'],['floor_db_press','knee_push_up'],['doorway_pec_stretch']]},
 back:{n:'Back',slots:[['chest_supported_db_row','prone_ytw_floor'],['one_arm_db_row','suspension_row'],['db_pullover','band_assisted_pull_up'],['db_rear_delt_fly','floor_angels'],['bird_dog']]},
 legs:{n:'Legs',slots:[['goblet_box_squat','box_squat_high_seat_bw','glute_bridge'],['db_romanian_deadlift','single_leg_rdl_supported','hip_hinge_dowel_drill'],['step_up_low','split_squat_supported','single_leg_glute_bridge'],['calf_raise_db','calf_raise_bw'],['bench_hip_thrust','glute_bridge']]},
 glutes:{n:'Glutes',slots:[['bench_hip_thrust_db','bench_hip_thrust','glute_bridge'],['db_romanian_deadlift','single_leg_rdl_supported','hip_hinge_dowel_drill'],['single_leg_glute_bridge'],['glute_bridge_db','banded_glute_bridge','glute_bridge'],['side_plank_knees']]},
 core:{n:'Core',slots:[['dead_bug','dead_bug_arms_only'],['bird_dog'],['side_plank_knees','side_plank'],['forearm_plank_knees','incline_plank_bench'],['suitcase_carry','half_kneeling_db_chop']]},
 mobility:{n:'Mobility',stretch:true,slots:[['cat_cow'],['worlds_greatest_stretch','kneeling_hip_flexor_stretch'],['figure_4_stretch'],['lying_hamstring_stretch_towel'],['thread_the_needle'],['doorway_pec_stretch'],['childs_pose']]}
};
const bwOK=e=>!isLoaded(e);
function defItem(id,stretch){const e=EX[id];const time=/time/.test(e.dose_type);if(stretch)return it(id,1,time?40:10,time?40:10,{rest:0});if(time)return it(id,2,e.pattern==='carry'?30:20,e.pattern==='carry'?40:40,{rest:45});return it(id,2,8,12,{rest:/core/.test(e.pattern)?45:60})}
let _fr=null,_frKey='';
function FOCUS_ROUTINES(){
  const key=JSON.stringify([S.equipment.map(q=>q.type),S.joints,S.paused]);if(_fr&&_frKey===key)return _fr;
  const out=[];
  for(const [k,f] of Object.entries(FOCUS))for(const mode of f.stretch?['bw']:['w','bw']){
    const used=new Set();const items=[];
    for(const slot of f.slots){const id=slot.find(x=>EX[x]&&usable(EX[x])&&!used.has(x)&&(mode==='w'||bwOK(EX[x])));if(id){used.add(id);items.push(defItem(id,f.stretch))}}
    out.push({id:`f_${k}_${mode}`,name:`${f.n}${f.stretch?'':mode==='w'?' (weights)':' (bodyweight)'}`,kind:f.stretch?'stretch':'workout',preset:true,items});
  }
  out.push(travelRoutine());
  _fr=out;_frKey=key;return out;
}
function travelRoutine(){
  // no equipment at all (hotel room), built from this person's joint limits
  const slots=[['glute_bridge','single_leg_glute_bridge'],['knee_push_up','wall_push_up'],['split_squat_bw','reverse_lunge_bw','single_leg_rdl_supported','calf_raise_bw'],['prone_ytw_floor','shoulder_blade_squeeze'],['dead_bug','bird_dog','dead_bug_arms_only']];
  const items=[];
  for(const sl of slots){const id=sl.find(x=>EX[x]&&!EX[x].equipment.length&&isSafe(EX[x])&&!items.some(i=>i.ex===x));if(!id)continue;const d=defItem(id);
    if(id==='wall_push_up'){d.min=10;d.max=15}if(EX[id].dose_type==='reps_per_side'&&EX[id].pattern!=='core_anti_extension'){d.min=6;d.max=10}items.push(d)}
  return{id:'travel',name:'Travel workout',kind:'workout',preset:true,note:'No equipment at all: just floor space and a wall. Good for hotel rooms.',items};
}
const GOALS={recomp:{n:'Lose fat, build muscle',sets:2,min:8,max:12},strength:{n:'Get stronger',sets:3,min:6,max:10},muscle:{n:'Build muscle',sets:3,min:8,max:12},health:{n:'General health',sets:2,min:10,max:15}};
const EXP_CAP={beginner:2,intermediate:3,advanced:5};
function generatePlan(p,seed){
  const nR=4;const cap=EXP_CAP[p.exp]||2;const g=GOALS[p.goal]||GOALS.recomp;
  const sets=p.exp==='beginner'?Math.min(2,g.sets):g.sets;
  const perEx=sets*(40+60)/60+0.6;const n=Math.max(3,Math.min(8,Math.floor((p.minutes-3)/perEx)));
  const kneeOut=S.paused.includes('squat');
  const T=[[kneeOut?'glute_bridge':'squat|glute_bridge','push_horizontal','pull_horizontal','core_anti_extension','carry','arms','calves','shoulders_accessory'],
           ['hinge','push_incline|push_vertical','pull_horizontal','carry','core_anti_rotation','push_vertical','glute_bridge','arms'],
           [kneeOut?'glute_bridge':'lunge|glute_bridge','push_vertical|push_incline','pull_vertical|pull_horizontal','core_anti_extension','carry','shoulders_accessory','arms','calves'],
           ['glute_bridge|hinge','push_horizontal|push_incline','pull_horizontal|pull_vertical','core_anti_rotation','carry','arms','shoulders_accessory','calves']];
  // count how often each move is already used, so the four workouts get different moves where the person's equipment and joints allow
  const cnt={};(seed||[]).forEach(id=>cnt[id]=(cnt[id]||0)+1);const used={add:id=>cnt[id]=(cnt[id]||0)+1};const routines=[];
  for(let r=0;r<nR;r++){
    const items=[];
    for(const slot of T[r]){if(items.length>=n)break;
      let pick=null;
      for(const lad of slot.split('|')){
        const ok=LADDERS[lad].filter(id=>usable(EX[id])&&!(lad==='pull_horizontal'&&id==='db_rear_delt_fly'));if(!ok.length)continue;
        let c;if(S.reentry.includes(lad))c=ok[0];else{const fit=ok.filter(id=>EX[id].level<=cap&&!items.some(i=>i.ex===id));c=fit.filter(id=>!cnt[id]).pop()||[...fit].sort((a,b)=>(cnt[a]||0)-(cnt[b]||0)||EX[b].level-EX[a].level)[0]||ok[0]}
        if(items.some(i=>i.ex===c))continue;pick=c;break;
      }
      if(pick){used.add(pick);const d=defItem(pick);if(d.unit==='reps'){d.sets=sets;d.min=g.min;d.max=g.max}else d.sets=sets;items.push(d)}
    }
    routines.push({id:'P'+'ABCD'[r]+'_'+uid(),name:'Plan '+'ABCD'[r],kind:'workout',items});
  }
  const est=r=>Math.round(r.items.reduce((s,i)=>s+i.sets*((i.unit==='secs'?i.max*(i.side?2:1):40*(i.side?2:1))+i.rest)/60+0.6,0)+(S.plan.cooldown?3:0));
  return{routines,est:routines.map(est),sets,g,n};
}


/* ============ today: lift every 2-3 days, walks on rest days, small challenge, occasional swap ============ */
let ANYWAY='';
const gapDays=()=>S.plan.gap||(S.profile.days>=5?1:S.profile.days<=2?3:2);
function lastLift(){const w=S.sessions.filter(s=>s.kind!=='stretch');return w.length?w.map(s=>s.date).sort().pop():null}
function dueDate(){const l=lastLift();return l?addDays(l,gapDays()):iso()}
const isRestDay=()=>iso()<dueDate()&&ANYWAY!==iso();
const walkedToday=()=>(S.walks||[]).includes(iso());
const monthOf=(d=iso())=>d.slice(0,7);
const liftsThisMonth=()=>S.sessions.filter(s=>s.kind!=='stretch'&&monthOf(s.date)===monthOf()).length;
const walksThisMonth=()=>(S.walks||[]).filter(d=>monthOf(d)===monthOf()).length;
function whenText(d){const n=dayDiff(iso(),d);return n<=0?'today':n===1?'tomorrow':new Date(d+'T12:00').toLocaleDateString(undefined,{weekday:'long'})}
function challenge(r){
  // one "beat last time" goal from this workout's history, changing each workout; only where the plan is to add reps (not weight, tempo or a lighter restart)
  const c=[];for(const i of r.items){const id=swapFor(i.ex)||i.ex;const e=EX[id];if(!e)continue;const t=target({...i,ex:id});if(t.kind&&t.kind!=='reps')continue;
    const h=histFor(id)[0];if(!h)continue;const ss=h.it.sets;if(!ss.length)continue;
    const secs=h.it.unit==='secs';const top=Math.max(...ss.map(x=>x.w||0));const best=Math.max(...ss.filter(x=>(x.w||0)===top).map(x=>secs?x.secs||0:x.reps||0));if(!best)continue;
    const goal=best+(secs?5:1);if(goal>(secs?i.max+10:i.max))continue;
    c.push(`Beat last time: ${goal}${secs?' seconds':' reps'}${i.side?' per side':''} on the ${e.name}${top?` at ${fmtW(top)} lb`:''} (last time ${best}).`)}
  return c.length?c[S.sessions.length%c.length]:null;
}
const SWAP_EVERY=21;
function swapOffer(r){
  if(!r||r.preset)return null;const work=S.sessions.filter(s=>s.kind!=='stretch');if(work.length<6)return null;
  const since=S.plan.swapAsked||work[0].date;if(dayDiff(since,iso())<SWAP_EVERY)return null;
  const inPlan=new Set(S.plan.rotation.flatMap(id=>(routine(id)||{items:[]}).items.map(i=>i.ex)));
  const its=r.items.map((i,k)=>({i,k}));const off=work.length%Math.max(1,its.length);
  for(const {i,k} of [...its.slice(off),...its.slice(0,off)]){const e=EX[i.ex];if(!e||swapFor(i.ex)!==i.ex)continue;const time=/time/.test(e.dose_type);
    const alt=Object.values(EX).filter(x=>x.id!==e.id&&x.pattern===e.pattern&&usable(x)&&!inPlan.has(x.id)&&/time/.test(x.dose_type)===time&&/side/.test(x.dose_type)===/side/.test(e.dose_type)&&x.level>=e.level&&x.level<=e.level+1&&!/drill/.test(x.id)&&x.primary.some(m=>e.primary.includes(m))&&isLoaded(x)===isLoaded(e)).sort((a,b)=>(a.level-e.level)-(b.level-e.level))[0];
    if(alt)return{rid:r.id,k,from:e.id,to:alt.id}}
  return null;
}
function upgradeRotation(){
  // plans made before four workouts existed get C and D added once, built the same way, without touching A and B
  if(!S.profile.onboarded||S.plan.abcd)return;S.plan.abcd=true;
  const rot=S.plan.rotation;const L='ABCD';
  if(rot.length>=2&&rot.length<4&&rot.every((id,k)=>id===L[k]&&routine(id))){
    const seed=rot.flatMap(id=>routine(id).items.map(i=>i.ex));
    const out=generatePlan({goal:S.profile.goal,days:S.profile.days,minutes:S.profile.minutes,exp:S.profile.exp},seed);
    for(let k=rot.length;k<4;k++){if(S.routines.some(x=>x.id===L[k]))continue;const r=out.routines[k];r.id=L[k];r.name='Workout '+L[k];S.routines.push(r);rot.push(L[k])}
  }
  _fr=null;save();
}

/* ============ consistency & deload ============ */
function weekStart(d){const x=new Date(d+'T12:00');const wd=(x.getDay()+6)%7;x.setDate(x.getDate()-wd);return iso(x)}
function weeks(n=8){const t=weekStart(iso());const out=[];for(let i=n-1;i>=0;i--){const ws=addDays(t,-7*i);const ss=S.sessions.filter(s=>weekStart(s.date)===ws);out.push({ws,w:ss.filter(s=>s.kind!=='stretch').length,st:ss.filter(s=>s.kind==='stretch').length})}return out}
function streak(){const goal=Math.max(1,Math.min(S.profile.days,3));const ws=weeks(52);let n=0;for(let i=ws.length-1;i>=0;i--){if(ws[i].w>=goal)n++;else if(i===ws.length-1)continue;else break}return n}
function deloadAdvice(){
  if(inDeload())return null;if(S.deloadSnooze&&iso()<S.deloadSnooze)return null;
  const work=S.sessions.filter(s=>s.kind!=='stretch'&&!s.deload);if(work.length<6)return null;
  const since=S.lastDeload||work[0].date;const wks=dayDiff(since,iso())/7;
  const hard=work.slice(-4).filter(s=>{const r=s.items.flatMap(i=>i.sets).filter(x=>x.rir!=null);return r.length&&r.filter(x=>x.rir<=1).length/r.length>=.5}).length;
  if(hard>=3)return 'Three of your last four workouts felt hard.';
  if(wks>=6&&work.length>=10)return `It's been about ${Math.floor(wks)} weeks of steady training.`;
  return null;
}

/* ============ rendering ============ */
let VIEW='today';let LIBF={q:'',pattern:'',muscle:'',own:true,bw:false,level:'',safe:true};let PROGEX='';
const ICONS={today:'<path d="M4 12h3l2-6 4 12 2-6h5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',workouts:'<path d="M3 10v4M6 7v10M18 7v10M21 10v4M6 12h12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',library:'<path d="M5 4h4v16H5zM10 4h4v16h-4zM15 5l3.6-1 3 15-3.6 1z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',progress:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',gear:'<circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'};
const TABS=[['today','Today'],['workouts','Workouts'],['library','Exercises'],['progress','Progress'],['gear','Setup']];
function renderTabs(){$('#tabs').innerHTML=TABS.map(([k,n])=>`<button class="tab${VIEW===k?' on':''}" data-act="tab" data-arg="${k}" aria-current="${VIEW===k}"><svg viewBox="0 0 24 24">${ICONS[k]}</svg>${n}</button>`).join('')}
function header(title,sub,extra=''){return `<header class="top gut"><div class="wrap"><h1>${title}</h1>${sub?`<p>${sub}</p>`:''}${extra}</div></header>`}
function render(){
  if(!S.profile.onboarded||(OB&&OB.redo)){$('#tabs').hidden=true;$('#app').innerHTML=vSetup();return}
  $('#tabs').hidden=false;
  renderTabs();
  const v={today:vToday,workouts:vWorkouts,library:vLibrary,progress:vProgress,gear:vGear}[VIEW]||vToday;
  $('#app').innerHTML=v();
  afterRender();
  if(!S.disclaimerOk)sheetDisclaimer();
}
function afterRender(){const c=$('#chart');if(c)drawChart()}
function weekRibbon(){
  const ws=weeks(8);const goal=S.profile.days;
  return `<div class="wk" aria-label="Workouts per week, last 8 weeks">${ws.map((w,i)=>`<div title="Week of ${w.ws}: ${w.w} workouts, ${w.st} stretch sessions">${Array.from({length:Math.max(goal,w.w)},(_,k)=>`<i class="${k<w.w?'on':''}"></i>`).join('')}${w.st?'<i class="st"></i>':''}<span>${i===7?'Now':new Date(w.ws+'T12:00').getDate()}</span></div>`).join('')}</div>`;
}
function itemTargetText(item,t){
  const e=EX[item.ex];const unit=item.unit==='secs'?'s':'';const side=item.side?' each side':'';
  const range=item.min===item.max?`${item.min}${unit}`:`${item.min}-${item.max}${unit}`;
  const sets=t&&t.deload?1:item.sets;
  const w=t&&t.w&&isLoaded(e)?` @ ${fmtW(t.w)} lb`:'';
  return `${sets} × ${range}${side}${w}`;
}
function vToday(){
  const rid=nextRoutineId();const r=rid&&routine(rid);
  const ws=weeks(8);const thisW=ws[7].w;const st=streak();
  const rest=r&&isRestDay();const mo=new Date().toLocaleDateString(undefined,{month:'long'});const lm=liftsThisMonth(),wm=walksThisMonth();
  let h=header(rest?'Rest day':r?esc(r.name):'Today',`${S.profile.name?'Hi '+esc(S.profile.name)+' · ':''}${new Date().toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'})} · ${lm} workout${lm===1?'':'s'}${wm?` and ${wm} walk${wm===1?'':'s'}`:''} in ${mo}`,weekRibbon());
  h+=`<main class="gut"><div class="wrap">`;
  warnings().forEach(w=>h+=`<div class="note ${w.lvl}"><b>${esc(w.t)}</b>${esc(w.b)}</div>`);
  if(DRAFT)h+=`<div class="note hot"><b>Workout in progress</b>${esc(DRAFT.name)}, started ${new Date(DRAFT.started).toLocaleTimeString([], {hour:'numeric',minute:'2-digit'})}.<div class="row" style="margin-top:8px"><button class="btn hot sm" data-act="resume">Resume</button><button class="btn sm" data-act="discardDraft">Discard</button></div></div>`;
  if(inDeload())h+=`<div class="note go"><b>Easy week until ${fmtDate(S.deloadUntil)}</b>One set per exercise, about 10% lighter. Let your joints and muscles catch up.</div>`;
  const dl=deloadAdvice();if(dl)h+=`<div class="note warn"><b>Time for an easy week?</b>${esc(dl)} A week of 1 lighter set per move lets you come back stronger.<div class="row" style="margin-top:8px"><button class="btn sm" data-act="deload">Start easy week</button><button class="btn sm ghost" data-act="snooze">Not now</button></div></div>`;
  if(rest){
    const done=lastLift()===iso();const w=walkedToday();
    h+=`<section class="today"><div class="hd"><div><div class="mute small">${done?'Workout done today. Nice work.':'Lifting every '+gapDays()+' days'}</div><div class="num">Rest day</div></div></div><div style="padding:14px">`;
    h+=`<p style="margin-top:0">An easy 10 minute walk is today's plan. After dinner works well.</p>`;
    h+=w?`<button class="btn big" data-act="walk">✓ Walked today</button><p class="small mute" style="text-align:center;margin:6px 0 0">Logged. Tap again if that was a mistake.</p>`:`<button class="btn hot big" data-act="walk">Walked today</button>`;
    h+=`<p class="small mute" style="margin-bottom:0">Next up: <b>${esc(r.name)}</b>, ${whenText(dueDate())}. <button class="linkbtn" data-act="anyway">Do it anyway</button></p></div></section>`;
  }else if(r){
    const items=r.items.map(i=>{const sw=swapFor(i.ex);return{i,sw}});
    const swaps=items.filter(x=>x.sw!==x.i.ex);
    h+=`<section class="today"><div class="hd"><div><div class="mute small">Next up${S.plan.cooldown&&r.kind==='workout'?' · cooldown included':''}</div><div class="num">${esc(r.name)}</div></div><div class="mute small">About ${estMinutes(r)} min</div></div>`;
    items.forEach(({i,sw})=>{
      const e=EX[sw||i.ex];if(!e)return;const ii={...i,ex:e.id};const t=target(ii);
      const badge={weight:['up','Add weight'],tempo:['up','Slow tempo'],ladder:['lad','Ready to move up'],reduce:['dn','Drop one step'],return:['dn','Welcome back: lighter'],reps:['','Beat last time']}[t.kind];
      h+=`<div class="exrow" data-act="exinfo" data-arg="${e.id}" role="button" tabindex="0">${exFigs(e,true)}<div><div class="nm">${esc(e.name)}</div><div class="tg">${esc(itemTargetText(ii,t))}</div>${badge?`<div class="badge ${badge[0]}">${badge[1]}</div>`:''}${sw!==i.ex?`<div class="badge dn">Swapped in for ${esc(EX[i.ex].name)}</div>`:''}</div></div>`;
    });
    const ch=challenge(r);
    h+=`<div style="padding:14px">${ch?`<p class="small" style="margin:0 0 10px"><b>Today's challenge:</b> ${esc(ch)}</p>`:''}<button class="btn hot big" data-act="start" data-arg="${r.id}">Start ${esc(r.name)}</button></div></section>`;
    const so=swapOffer(r);if(so)h+=`<div class="note go"><b>Fancy something new?</b>Swap the ${esc(EX[so.from].name)} for the ${esc(EX[so.to].name)} in ${esc(r.name)}. Same kind of move, fits your equipment and joints. Your history stays.<div class="row" style="margin-top:8px"><button class="btn sm" data-act="swapYes" data-arg="${so.rid}|${so.k}|${so.to}">Swap it</button><button class="btn sm ghost" data-act="swapNo">Keep mine</button></div></div>`;
    if(swaps.length)h+=`<p class="small mute">Swaps happen automatically while a joint is flagged. Your routine itself is unchanged.</p>`;
    const ups=r.items.map(i=>({i,t:target(i)})).filter(x=>x.t.kind==='ladder');
    ups.forEach(({i,t})=>h+=`<div class="note go"><b>${esc(EX[i.ex].name)}: ready for the next step</b>${esc(t.msg)}<div class="row" style="margin-top:8px"><button class="btn sm" data-act="advance" data-arg="${r.id}|${i.ex}">Move up to ${esc(EX[t.next].name)}</button></div></div>`);
  }else h+=`<div class="card">No workout in your plan yet. <button class="btn sm" data-act="tab" data-arg="workouts">Pick one</button></div>`;
  if(S.reentry.includes('squat')&&!S.routines.some(r=>r.items.some(i=>EX[i.ex].ladder==='squat')))h+=`<div class="note go"><b>Ready to try squats again?</b>Start with bodyweight box squats to a high seat, only in the pain-free range. Lower the seat gradually, and add weight last.<div class="row" style="margin-top:8px"><button class="btn sm" data-act="addSquat">Add to Workout A</button></div></div>`;
  h+=`<h2 style="margin-top:28px">Other options</h2>`;
  {const tr=routine('travel');if(tr&&tr.items.length)h+=`<h3>Away from home</h3><button class="btn" style="width:100%;justify-content:space-between;text-align:left" data-act="start" data-arg="travel"><span>Travel workout · no equipment<br><span class="small mute" style="font-weight:500">${tr.items.map(i=>esc(EX[i.ex].name)).join(' · ')}</span></span><span class="small mute">${estMinutes(tr)} min</span></button>`;}
  h+=`<button class="btn" style="width:100%;margin-top:10px" data-act="build">Something different today? Build a workout</button>`;
  h+=`<h3 style="margin-top:16px">Stretch</h3><div class="grid2"><button class="btn" data-act="start" data-arg="stretch5">Quick stretch · 5 min</button><button class="btn" data-act="start" data-arg="stretch2">Floor stretch for two · 10 min</button></div>`;
  h+=jointCards(true);
  h+=`</div></main>`;return h;
}
function estMinutes(r){return Math.max(3,Math.round(r.items.reduce((s,i)=>s+(inDeload()&&r.kind==='workout'?1:i.sets)*((i.unit==='secs'?i.max:i.max*3.5)*(i.side?2:1)+i.rest)/60+.4,0)+(S.plan.cooldown&&r.kind==='workout'?3:0)))}
function jointCards(compact){
  let h=`<h2>Joints</h2>`;
  for(const j in JOINTS){const J=S.joints[j];if(compact&&J.status==='ok')continue;
    const days=J.lastSharp?dayDiff(J.lastSharp,iso()):null;
    const cls=J.status==='flagged'?'bad':J.status==='caution'?'warn':'go';
    h+=`<div class="note ${cls}"><b>${JOINTS[j]}: ${J.status==='flagged'?'flagged, taking it easy':J.status==='caution'?'caution':'all clear'}</b>${esc(J.note||'')}${J.status!=='ok'?` Showing moves up to <i>${{l:'low',m:'medium',h:'high'}[J.max]}</i> ${JOINTS[j].toLowerCase()} stress.`:''}${days!=null?` Last sharp pain ${days} day${days===1?'':'s'} ago.`:''}`;
    if(J.status==='flagged'){const ok=days==null||days>=7;h+=`<div class="row" style="margin-top:8px"><button class="btn sm" data-act="clearJoint" data-arg="${j}" ${ok?'':'disabled'}>No sharp pain for 1-2 weeks</button></div>${ok?'':`<div class="small">Available after 7 pain-free days.</div>`}${j==='knee'?'<div class="small" style="margin-top:6px">See a doctor or PT if sharp pain doesn\'t settle in a couple of weeks, or sooner with swelling, locking, catching, giving way, or pain at rest.</div>':''}`}
    else if(J.status==='caution'&&!compact)h+=`<div class="row" style="margin-top:8px"><button class="btn sm" data-act="okJoint" data-arg="${j}">Mark all clear</button><button class="btn sm" data-act="flagJoint" data-arg="${j}">Flag it</button></div>`;
    else if(!compact)h+=`<div class="row" style="margin-top:8px"><button class="btn sm" data-act="flagJoint" data-arg="${j}">Flag it</button></div>`;
    h+=`</div>`;
  }
  return h;
}
function routineCard(r,user){
  return `<div class="card"><div class="spread"><div><h3>${esc(r.name)}</h3><div class="small mute">${r.items.length} moves · about ${estMinutes(r)} min${S.plan.rotation.includes(r.id)?' · in your plan':''}</div></div><button class="btn hot sm" data-act="start" data-arg="${r.id}">Start</button></div>
  <div class="small" style="margin:8px 0">${r.items.map(i=>esc(EX[i.ex].name)).join(' · ')}</div>
  <div class="row">${user?`<button class="btn sm" data-act="edit" data-arg="${r.id}">Edit</button>`:''}<button class="btn sm" data-act="dup" data-arg="${r.id}">${user?'Duplicate':'Save a copy to edit'}</button><button class="btn sm" data-act="print" data-arg="${r.id}">Big print view</button>${user&&r.kind==='workout'?`<button class="btn sm" data-act="togglePlan" data-arg="${r.id}">${S.plan.rotation.includes(r.id)?'Remove from plan':'Add to plan'}</button>`:''}${user?`<button class="btn sm ghost bad" data-act="del" data-arg="${r.id}">Delete</button>`:''}</div></div>`;
}
let FOCUSMODE='w';
function vWorkouts(){
  let h=header('Workouts','Your plan rotates through these in order. Open the app and it picks the next one.');
  h+=`<main class="gut"><div class="wrap">`;
  h+=`<button class="btn hot big" style="margin-top:16px" data-act="build">Build a workout</button><p class="small mute">Pick a focus, the equipment you want to use and how long you have. It suggests the moves, you adjust them, and it's saved to your routines.</p>`;
  h+=`<h2>Your plan</h2><div class="card"><div class="row">${S.plan.rotation.map((id,i)=>{const r=routine(id);return r?`<span class="tag" style="font-size:16px">${i+1}. ${esc(r.name)}</span>`:''}).join('')}</div><label class="row small" style="margin-top:10px"><input type="checkbox" data-bind="cooldown" ${S.plan.cooldown?'checked':''}> Add the 3-minute cooldown after every workout</label></div>`;
  {const tr=routine('travel');if(tr)h+=`<h2>Away from home</h2>`+routineCard(tr,false);}
  h+=`<h2>Your routines</h2>`+S.routines.map(r=>routineCard(r,true)).join('')+`<button class="btn" data-act="newRoutine">+ New routine</button>`;
  h+=`<h2>Ready-made by focus</h2><div class="row" style="margin-bottom:8px"><button class="chip${FOCUSMODE==='w'?' on':''}" data-act="focusmode" data-arg="w">With weights</button><button class="chip${FOCUSMODE==='bw'?' on':''}" data-act="focusmode" data-arg="bw">Bodyweight only</button></div><p class="small mute">Built from your equipment, skipping anything your flagged joints shouldn't do.</p>`;
  h+=FOCUS_ROUTINES().filter(r=>r.id.endsWith('_'+FOCUSMODE)||r.kind==='stretch').map(r=>routineCard(r,false)).join('');
  h+=`<h2>Plan generator</h2><div class="card"><div class="grid2"><div><label class="f" for="g_goal">Goal</label><select id="g_goal">${Object.entries(GOALS).map(([k,g])=>`<option value="${k}"${S.profile.goal===k?' selected':''}>${g.n}</option>`).join('')}</select></div><div><label class="f" for="g_exp">Experience</label><select id="g_exp">${['beginner','intermediate','advanced'].map(k=>`<option${S.profile.exp===k?' selected':''}>${k}</option>`).join('')}</select></div><div><label class="f" for="g_days">Days per week</label><select id="g_days">${[2,3,4,5].map(d=>`<option${S.profile.days==d?' selected':''}>${d}</option>`).join('')}</select></div><div><label class="f" for="g_min">Minutes per session</label><select id="g_min">${[15,20,25,30,40,45].map(d=>`<option${S.profile.minutes==d?' selected':''}>${d}</option>`).join('')}</select></div></div><p class="small mute">Uses your equipment and joint limits. Covers knee or hip work, hinge, push, pull, carry and core, plus the cooldown.</p><button class="btn hot" data-act="gen">Build a plan</button><div id="genout"></div></div>`;
  h+=`</div></main>`;return h;
}
function libList(){
  const types=ownedTypes();const f=LIBF;const q=f.q.trim().toLowerCase();
  return Object.values(EX).filter(e=>(!q||e.name.toLowerCase().includes(q)||e.primary.join(' ').includes(q))&&(!f.pattern||e.pattern===f.pattern)&&(!f.muscle||e.primary.includes(f.muscle)||e.secondary.includes(f.muscle))&&(!f.own||hasEquip(e,types))&&(!f.bw||!isLoaded(e)&&e.equipment.every(g=>/bench|towel|mat|step/.test(g)))&&(!f.level||e.level==f.level)&&(!f.safe||isSafe(e)))
    .sort((a,b)=>{const o=Object.keys(PATTERNS);return (o.indexOf(a.pattern)-o.indexOf(b.pattern))||((a.ladder_step||9)-(b.ladder_step||9))||a.level-b.level});
}
function vLibrary(){
  const f=LIBF;const list=libList();
  let h=header('Exercises',`${Object.keys(EX).length} moves with original position sketches. Tap one for how-to, cues and its progression ladder.`);
  h+=`<main class="gut"><div class="wrap"><input type="search" id="libq" placeholder="Search by name or muscle" value="${esc(f.q)}" aria-label="Search exercises">
  <div class="grid3" style="margin-top:10px"><select id="libpattern" aria-label="Movement"><option value="">All movements</option>${Object.entries(PATTERNS).map(([k,n])=>`<option value="${k}"${f.pattern===k?' selected':''}>${n}</option>`).join('')}</select><select id="libmuscle" aria-label="Muscle"><option value="">All muscles</option>${MUSCLES.map(m=>`<option value="${m}"${f.muscle===m?' selected':''}>${NICE(m)}</option>`).join('')}</select><select id="liblevel" aria-label="Level"><option value="">Any level</option>${[1,2,3,4,5].map(l=>`<option${f.level==l?' selected':''}>${l}</option>`).join('')}</select></div>
  <div class="row" style="margin:10px 0"><button class="chip${f.own?' on':''}" data-act="libt" data-arg="own">Equipment I own</button><button class="chip${f.bw?' on':''}" data-act="libt" data-arg="bw">Bodyweight only</button><button class="chip${f.safe?' on':''}" data-act="libt" data-arg="safe">Joint-friendly for me</button></div>
  <p class="small mute">${list.length} shown.${f.safe?' Hiding moves above your current knee, back, wrist or shoulder limits.':''}</p><div class="lib">`;
  h+=list.map(e=>`<button class="lc${usable(e)?'':' locked'}" data-act="exinfo" data-arg="${e.id}">${exFigs(e,true)}<div class="nm">${esc(e.name)}</div><div class="spread"><span class="small mute">${esc(PATTERNS[e.pattern]||e.pattern)}</span><span class="dots" aria-label="Level ${e.level}">${'●'.repeat(e.level)}${'○'.repeat(5-e.level)}</span></div><div class="row" style="gap:4px;margin-top:4px">${Object.entries(e.joint_stress).filter(([,v])=>v!=='l').map(([j,v])=>`<span class="tag ${v}">${JOINTS[j]} ${v==='h'?'high':'med'}</span>`).join('')}${e.equipment.length?'':'<span class="tag go">No equipment</span>'}</div></button>`).join('');
  h+=`</div></div></main>`;return h;
}
function vProgress(){
  const ws=weeks(8);const st=streak();const work=S.sessions.filter(s=>s.kind!=='stretch');
  const exIds=[...new Set(S.sessions.flatMap(s=>s.items.filter(i=>i.sets.length).map(i=>i.ex)))].filter(id=>EX[id]&&EX[id].pattern!=='mobility');
  if(!PROGEX||!exIds.includes(PROGEX))PROGEX=exIds[0]||'';
  let h=header('Progress',`${work.length} workouts logged · ${st>1?st+'-week streak':'build your streak: '+Math.min(S.profile.days,3)+' workouts a week'}`,weekRibbon());
  h+=`<main class="gut"><div class="wrap">`;
  const dl=deloadAdvice();if(dl)h+=`<div class="note warn"><b>Easy week suggested</b>${esc(dl)}<div class="row" style="margin-top:8px"><button class="btn sm" data-act="deload">Start easy week</button></div></div>`;
  h+=`<h2>By exercise</h2>`;
  if(PROGEX){
    h+=`<select id="progex" aria-label="Exercise">${exIds.map(id=>`<option value="${id}"${id===PROGEX?' selected':''}>${esc(EX[id].name)}</option>`).join('')}</select><div class="card"><div class="chart" id="chart"></div></div>`;
    const hs=histFor(PROGEX).slice(0,12);
    h+=`<div class="tbl"><table><thead><tr><th>Date</th><th>Sets</th><th>Feel</th></tr></thead><tbody>${hs.map(x=>`<tr><td>${fmtDate(x.date)}</td><td>${x.it.sets.map(s=>esc(setStr(s,x.it))).join(' · ')}</td><td>${x.it.sets.map(s=>s.rir==null?'':s.rir>=3?'easy':s.rir>=2?'good':'hard').join(', ')}${x.it.sets.some(s=>s.pain)?' · pain':''}</td></tr>`).join('')}</tbody></table></div>`;
  }else h+=`<div class="card mute">Charts appear after your first logged workout.</div>`;
  {const wk=S.walks||[];h+=`<h2>Walks</h2><div class="card small">${walksThisMonth()} this month · ${wk.length} in total${wk.length?` · last one ${fmtDate([...wk].sort().pop())}`:''}</div>`}
  h+=`<h2>History</h2>`;
  const recent=[...S.sessions].reverse().slice(0,30);
  h+=recent.length?recent.map(s=>`<details class="card"><summary class="spread" style="cursor:pointer"><span><b>${esc(s.name)}</b> · ${fmtDate(s.date)}</span><span class="small mute">${s.minutes||'?'} min${s.deload?' · easy week':''}</span></summary><ul class="cl small">${s.items.map(i=>`<li>${esc(EX[i.ex]?.name||i.ex)}: ${i.sets.length?i.sets.map(x=>esc(setStr(x,i))).join(' · '):'skipped'}${i.stopped?' (stopped: pain)':''}</li>`).join('')}</ul><button class="btn sm ghost bad" data-act="delSession" data-arg="${s.id}">Delete this session</button></details>`).join(''):`<div class="card mute">Nothing logged yet. Your first workout will show up here.</div>`;
  if(S.pain.length)h+=`<h2>Pain log</h2><div class="tbl"><table><thead><tr><th>Date</th><th>Where</th><th>Kind</th><th>During</th></tr></thead><tbody>${[...S.pain].reverse().map(p=>`<tr><td>${fmtDate(p.date)}</td><td>${esc(JOINTS[p.joint]||p.joint)}</td><td>${p.kind}${p.red&&p.red.length?' + '+esc(p.red.join(', ')):''}</td><td>${esc(EX[p.ex]?.name||'')}</td></tr>`).join('')}</tbody></table></div>`;
  h+=jointCards(false);
  h+=`</div></main>`;return h;
}
function setStr(s,item){const u=item.unit==='secs'?`${s.secs||0}s`:`${s.reps||0}`;return (s.w?fmtW(s.w)+'×':'')+u}
function drawChart(){
  const box=$('#chart');if(!box)return;
  const hs=histFor(PROGEX).reverse().slice(-16);const e=EX[PROGEX];if(!hs.length){box.innerHTML='';return}
  const loaded=isLoaded(e)&&hs.some(x=>x.it.sets.some(s=>s.w));const secs=hs[0].it.unit==='secs';
  const pts=hs.map(x=>({d:x.date,v:loaded?Math.max(...x.it.sets.map(s=>+s.w||0)):Math.max(...x.it.sets.map(s=>secs?+s.secs||0:+s.reps||0)),r:x.it.sets.reduce((a,s)=>a+(+s.reps||0),0)}));
  const draw=()=>{
    const W=box.clientWidth,H=box.clientHeight;const m={l:40,r:16,t:22,b:28};
    const vs=pts.map(p=>p.v);let lo=Math.min(...vs),hi=Math.max(...vs);if(hi===lo){hi+=loaded?5:2;lo=Math.max(0,lo-(loaded?5:2))}
    const x=i=>m.l+(pts.length===1?(W-m.l-m.r)/2:i*(W-m.l-m.r)/(pts.length-1));const y=v=>m.t+(1-(v-lo)/(hi-lo))*(H-m.t-m.b);
    const ticks=[lo,(lo+hi)/2,hi];
    let s=ticks.map(t=>`<line x1="${m.l}" x2="${W-m.r}" y1="${y(t)}" y2="${y(t)}" stroke="var(--line)"/><text x="${m.l-6}" y="${y(t)+4}" text-anchor="end" font-size="13" fill="var(--mute)">${fmtW(Math.round(t*10)/10)}</text>`).join('');
    s+=`<polyline points="${pts.map((p,i)=>x(i)+','+y(p.v)).join(' ')}" fill="none" stroke="var(--hot)" stroke-width="3" stroke-linejoin="round"/>`;
    s+=pts.map((p,i)=>`<circle cx="${x(i)}" cy="${y(p.v)}" r="4.5" fill="var(--hot)"/>`).join('');
    const step=W<520?Math.ceil(pts.length/4):Math.ceil(pts.length/8);
    s+=pts.map((p,i)=>i%step===0||i===pts.length-1?`<text x="${x(i)}" y="${H-8}" text-anchor="middle" font-size="13" fill="var(--mute)">${new Date(p.d+'T12:00').toLocaleDateString(undefined,{month:'short',day:'numeric'})}</text>`:'').join('');
    s+=`<text x="${m.l}" y="14" font-size="13" fill="var(--mute)">${loaded?'Heaviest set (lb)':secs?'Longest set (sec)':'Best set (reps)'}</text>`;
    box.innerHTML=`<svg viewBox="0 0 ${W} ${H}">${s}</svg>`;
  };
  draw();if(!box._ro){box._ro=new ResizeObserver(draw);box._ro.observe(box)}
}
function vGear(){
  let h=header('Setup','Your equipment decides which exercises show up. Add gear and new moves unlock automatically.');
  h+=`<main class="gut"><div class="wrap"><h2>Equipment</h2>`;
  h+=S.equipment.map(q=>{const ws=weightsOfItem(q);return `<div class="card"><div class="spread"><div><h3>${esc(q.name||EQT[q.type]?.n)}</h3><div class="small mute">${esc(EQT[q.type]?.n||q.type)}${ws.length?` · ${ws.length>8?fmtW(ws[0])+' to '+fmtW(ws[ws.length-1])+' lb in '+ws.length+' steps':ws.map(fmtW).join(', ')+' lb'}`:''}${q.mode==='bands'&&q.bands?' · '+esc(q.bands.join(', ')):''}</div>${q.note?`<div class="small" style="margin-top:4px">${esc(q.note)}</div>`:''}</div><div class="row"><button class="btn sm" data-act="editEq" data-arg="${q.id}">Edit</button><button class="btn sm ghost bad" data-act="delEq" data-arg="${q.id}">Remove</button></div></div></div>`}).join('');
  h+=`<button class="btn" data-act="editEq" data-arg="">+ Add equipment</button>`;
  const types=ownedTypes();
  h+=`<h2>What new gear would unlock</h2><div class="tbl"><table><thead><tr><th>If you add</th><th>New moves</th></tr></thead><tbody>${FUTURE.filter(t=>!types.has(t)).map(t=>{const nt=new Set([...types,t]);const n=Object.values(EX).filter(e=>!hasEquip(e,types)&&hasEquip(e,nt));return `<tr><td>${EQT[t].n}</td><td style="white-space:normal">${n.length?n.map(e=>esc(e.name)).join(', '):'<span class="mute">nothing new yet</span>'}</td></tr>`}).join('')}</tbody></table></div>`;
  h+=`<h2>Profile</h2><div class="card"><label class="f" for="pf_name" style="margin-top:0">Your name</label><input type="text" id="pf_name" value="${esc(S.profile.name)}" autocomplete="given-name"><p class="small mute">${esc((GOALS[S.profile.goal]||GOALS.recomp).n)} · ${S.profile.days} days a week · ${S.profile.minutes} min</p><button class="btn sm" data-act="redo">Change my answers and rebuild my plan</button></div>`;
  h+=`<h2>Data</h2><div class="card"><p id="syncst" style="margin-top:0">${syncText()}</p><div class="row"><button class="btn sm" data-act="export">Export JSON</button><label class="btn sm" for="importf">Import JSON</label><input type="file" id="importf" accept=".json,application/json" hidden></div><div id="exportout"></div></div>`;
  if(S.showDocs)h+=`<h2>Your plan docs</h2><div class="card small"><a href="https://claude.ai/artifact/Vbdi6jyD5G59W3HaJSBjUP">Home workout plan</a><br><a href="https://claude.ai/artifact/BkQUTZnhTd65y4jNh6z8nF">Floor stretch routine for two</a></div>`;
  h+=`<h2>About</h2><div class="card small"><p style="margin-top:0">General fitness guidance, not medical advice. Position sketches are simple original drawings; each exercise links to demo videos on YouTube.</p><div class="row"><button class="btn sm" data-act="showDisc">Read the safety note</button><button class="btn sm ghost bad" data-act="reset">Reset all data</button></div></div>`;
  h+=`</div></main>`;return h;
}

/* ============ sheets ============ */
let SHEETFN=null;
function openSheet(fn){SHEETFN=fn;const sh=$('#sheet');sh.hidden=false;sh.innerHTML=`<div class="pane" role="dialog" aria-modal="true">${fn()}</div>`;const f=sh.querySelector('input,select,button');}
function refreshSheet(){if(SHEETFN&&!$('#sheet').hidden)$('#sheet').innerHTML=`<div class="pane" role="dialog" aria-modal="true">${SHEETFN()}</div>`}
function closeSheet(){SHEETFN=null;$('#sheet').hidden=true;$('#sheet').innerHTML=''}
const sheetHd=(t,sub='')=>`<div class="sheethd"><div><h2 style="margin:0">${t}</h2>${sub?`<div class="small mute">${sub}</div>`:''}</div><button class="btn sm" data-act="closeSheet" aria-label="Close">Close</button></div>`;
function sheetDisclaimer(){openSheet(()=>`<h2 style="margin-top:0">Before you start</h2><p>Home Strength gives general fitness guidance, not medical advice. It follows simple rules: mild achiness or muscle burn is fine; <b>sharp pain means stop that exercise</b> and log it.</p><p>See a doctor or physical therapist if sharp pain doesn't settle in a couple of weeks, or sooner with swelling, locking, catching, giving way, or pain at rest.</p><p class="small mute">Joint limits come from your setup answers. Change them any time under Progress → Joints.</p><button class="btn hot big" data-act="discOk">Got it</button>`)}
function exInfoHtml(id){
  const e=EX[id];const miss=missingEquip(e);const uw=unsafeWhy(e);
  let h=sheetHd(esc(e.name),`${esc(PATTERNS[e.pattern]||e.pattern)} · level ${e.level} · ${esc(e.primary.map(NICE).join(', '))}${e.secondary.length?' (also '+esc(e.secondary.map(NICE).join(', '))+')':''}`);
  if(miss.length)h+=`<div class="note warn">Needs ${esc(miss.join(', '))}.</div>`;
  if(uw.length)h+=`<div class="note bad">Hidden from your workouts right now: ${esc(uw.map(w=>w==='paused'?'squats are paused for your knee':w+' limit').join('; '))}.</div>`;
  h+=exFigs(e)+`<p>${esc(e.how)}</p><h3>Good form</h3><ul class="cl">${e.good_form.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><h3>Common mistakes</h3><ul class="cl">${e.mistakes.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>${e.mods?`<h3>Make it easier or kinder</h3><p>${esc(e.mods)}</p>`:''}`;
  h+=`<h3>Joint stress</h3><div class="row">${Object.entries(e.joint_stress).map(([j,v])=>`<span class="tag ${v==='l'?'go':v}">${JOINTS[j]}: ${{l:'low',m:'medium',h:'high'}[v]}</span>`).join('')}</div>`;
  e.ladders.forEach(l=>{h+=`<h3 style="margin-top:14px">${esc(LADDER_NAMES[l]||l)} ladder</h3><div class="ladder">${LADDERS[l].map((x,i)=>`<button class="tag${x===id?' cur':''}" style="border:0;cursor:pointer" data-act="exinfo" data-arg="${x}">${i+1}. ${esc(EX[x].name)}${usable(EX[x])?'':' (locked)'}</button>`).join('')}</div>`});
  h+=`<p><a href="${video(e)}" target="_blank" rel="noopener">Watch demo videos ↗</a></p>`;
  const rs=S.routines;h+=`<div class="row"><select id="addto" aria-label="Routine" style="width:auto;flex:1">${rs.map(r=>`<option value="${r.id}">${esc(r.name)}</option>`).join('')}</select><button class="btn" data-act="addTo" data-arg="${id}">Add to routine</button></div><div id="addmsg" class="small"></div>`;
  return h;
}
let EDIT=null;
function editorHtml(){
  const r=EDIT;let h=sheetHd(r.fromBuilder?'Your new workout':r.isNew?'New routine':'Edit routine',r.fromBuilder?'Swap, remove, add or reorder anything. Then save it.':'');
  h+=`<label class="f" for="ed_name">Name</label><input type="text" id="ed_name" value="${esc(r.name)}">`;
  if(r.fromBuilder){h+=`<label class="row small" style="margin-top:8px"><input type="checkbox" id="ed_plan" ${r.addPlan?'checked':''}> Add to my weekly rotation (otherwise it waits in Workouts until you pick it)</label>`;
    if(!r.items.length)h+=`<div class="note warn">${r.own?'Tap "+ Add exercise" to pick your moves.':'No moves fit that focus with the equipment you picked and your joint limits. Add equipment in the builder, or pick moves yourself below.'}</div>`}
  h+=`<label class="row small" style="margin-top:8px"><input type="checkbox" id="ed_stretch" ${r.kind==='stretch'?'checked':''}> Stretch routine (no cooldown added)</label>`;
  r.items.forEach((i,k)=>{const e=EX[i.ex];const ws=weightsFor(e);const ss=i.group&&r.items[k+1]&&r.items[k+1].group===i.group;
    h+=`<div class="item${i.group?' ss':''}"><div class="spread"><b>${k+1}. ${esc(e.name)}</b><div class="row" style="gap:4px"><button class="btn sm" data-act="edUp" data-arg="${k}" aria-label="Move up">↑</button><button class="btn sm" data-act="edDown" data-arg="${k}" aria-label="Move down">↓</button><button class="btn sm" data-act="edSwap" data-arg="${k}">Change</button><button class="btn sm ghost bad" data-act="edDel" data-arg="${k}">Remove</button></div></div>
    <div class="mini" style="margin-top:6px"><div><label for="e${k}s">Sets</label><input type="number" min="1" max="6" id="e${k}s" data-ed="${k}|sets" value="${i.sets}"></div><div><label for="e${k}mn">Min ${i.unit==='secs'?'sec':'reps'}</label><input type="number" min="1" id="e${k}mn" data-ed="${k}|min" value="${i.min}"></div><div><label for="e${k}mx">Max ${i.unit==='secs'?'sec':'reps'}</label><input type="number" min="1" id="e${k}mx" data-ed="${k}|max" value="${i.max}"></div><div><label for="e${k}r">Rest</label><select id="e${k}r" data-ed="${k}|rest">${[0,15,30,45,60,90,120].map(v=>`<option value="${v}"${i.rest==v?' selected':''}>${v}s</option>`).join('')}</select></div>
    ${ws.length?`<div><label for="e${k}w">Weight (lb)</label><select id="e${k}w" data-ed="${k}|w"><option value="">Pick later</option>${ws.map(v=>`<option value="${v}"${i.w==v?' selected':''}>${fmtW(v)}</option>`).join('')}</select></div>`:''}<div><label for="e${k}u">Count by</label><select id="e${k}u" data-ed="${k}|unit"><option value="reps"${i.unit==='reps'?' selected':''}>reps</option><option value="secs"${i.unit==='secs'?' selected':''}>seconds</option></select></div><div><label for="e${k}sd">Sides</label><select id="e${k}sd" data-ed="${k}|side"><option value="0">both together</option><option value="1"${i.side?' selected':''}>each side</option></select></div></div>
    ${k<r.items.length-1?`<label class="row small" style="margin-top:6px"><input type="checkbox" data-act="edSS" data-arg="${k}" ${ss?'checked':''}> Superset with the next move (no rest between)</label>`:''}</div>`});
  h+=`<div class="row" style="margin:12px 0"><button class="btn" data-act="edAdd">+ Add exercise</button></div>${r.fromBuilder?`<div class="grid3"><button class="btn" data-act="closeSheet">Cancel</button><button class="btn" data-act="edSave">Save</button><button class="btn hot" data-act="edSaveStart">Save and start</button></div>`:`<div class="grid2"><button class="btn" data-act="closeSheet">Cancel</button><button class="btn hot" data-act="edSave">Save routine</button></div>`}`;
  return h;
}
let PICK={q:'',for:null};
function pickerHtml(){
  const T=PICK.types?new Set(PICK.types):null;
  let h=sheetHd('Pick an exercise',T?`Showing moves for ${T.size?[...T].map(t=>EQT[t]?.n||t).join(', '):'no equipment'} that suit your joints.`:'Showing moves you have equipment for and that suit your joints.');
  if(T)h+=`<div class="row" style="margin-bottom:8px"><button class="chip" data-act="pickAll">Show moves for all my equipment</button></div>`;
  h+=`<input type="search" id="pickq" placeholder="Search" value="${esc(PICK.q)}" aria-label="Search">`;
  const q=PICK.q.toLowerCase();
  const list=Object.values(EX).filter(e=>(T?hasEquip(e,T)&&isSafe(e):usable(e))&&(!q||e.name.toLowerCase().includes(q)||e.pattern.includes(q)||e.primary.join(' ').includes(q)));
  const groups={};list.forEach(e=>(groups[e.pattern]=groups[e.pattern]||[]).push(e));
  h+=Object.entries(groups).map(([p,es])=>`<h3 style="margin-top:14px">${esc(PATTERNS[p]||p)}</h3><div class="row">${es.map(e=>`<button class="chip" data-act="pick" data-arg="${e.id}">${esc(e.name)}</button>`).join('')}</div>`).join('');
  return h;
}
function eqHtml(q){
  const t=q.type;let h=sheetHd(q._new?'Add equipment':'Edit equipment');
  h+=`<label class="f" for="eq_type">Type</label><select id="eq_type">${Object.entries(EQT).map(([k,v])=>`<option value="${k}"${t===k?' selected':''}>${v.n}</option>`).join('')}</select><label class="f" for="eq_name">Name</label><input type="text" id="eq_name" value="${esc(q.name||'')}" placeholder="${esc(EQT[t]?.n)}">`;
  if(EQT[t]?.load){h+=`<label class="f" for="eq_mode">Weights</label><select id="eq_mode"><option value="fixed"${q.mode==='fixed'?' selected':''}>A list of weights</option><option value="range"${q.mode==='range'?' selected':''}>A range with even steps</option></select>`;
    h+=q.mode==='range'?`<div class="grid3"><div><label class="f" for="eq_min">From (lb)</label><input type="number" step="0.5" id="eq_min" value="${q.min??5}"></div><div><label class="f" for="eq_max">To (lb)</label><input type="number" step="0.5" id="eq_max" value="${q.max??50}"></div><div><label class="f" for="eq_inc">Step (lb)</label><input type="number" step="0.5" id="eq_inc" value="${q.inc??2.5}"></div></div>`:`<label class="f" for="eq_ws">Weights in lb, comma separated</label><input type="text" id="eq_ws" value="${esc((q.weights||[]).join(', '))}" placeholder="5, 7.5, 10, 12.5, 15, 17.5, 20, 22.5, 25, 30, 35"><p class="small mute">Adjustable dumbbells often jump unevenly. List the real settings so weight increases use your true smallest step.</p>`}
  if(EQT[t]?.bands)h+=`<label class="f" for="eq_bands">Band resistances, lightest first</label><input type="text" id="eq_bands" value="${esc((q.bands||[]).join(', '))}" placeholder="light, medium, heavy">`;
  h+=`<label class="f" for="eq_note">Note</label><input type="text" id="eq_note" value="${esc(q.note||'')}"><div class="grid2" style="margin-top:14px"><button class="btn" data-act="closeSheet">Cancel</button><button class="btn hot" data-act="eqSave">Save</button></div>`;
  return h;
}
let EQEDIT=null;
function readEqForm(){const q=EQEDIT;const g=id=>$('#'+id);q.type=g('eq_type').value;q.name=g('eq_name').value.trim();q.note=g('eq_note').value.trim();
  if(EQT[q.type]?.load){q.mode=g('eq_mode')?g('eq_mode').value:'fixed';if(q.mode==='range'&&g('eq_min')){q.min=+g('eq_min').value;q.max=+g('eq_max').value;q.inc=+g('eq_inc').value||2.5}else if(g('eq_ws')){q.weights=g('eq_ws').value.split(/[,\s]+/).map(Number).filter(x=>x>0).sort((a,b)=>a-b)}}else q.mode=EQT[q.type]?.bands?'bands':'none';
  if(g('eq_bands'))q.bands=g('eq_bands').value.split(',').map(s=>s.trim()).filter(Boolean)}

/* ============ session player ============ */
let RESTT=0,TIMER=0;
function buildSteps(items){
  const steps=[];let i=0;
  while(i<items.length){let j=i;if(items[i].group)while(j+1<items.length&&items[j+1].group===items[i].group)j++;
    const grp=items.slice(i,j+1);const maxS=Math.max(...grp.map(x=>x.sets));
    for(let s=0;s<maxS;s++)grp.forEach((x,k)=>{if(s<x.sets)steps.push({it:i+k,set:s,rest:k===grp.length-1?x.rest:0})});
    i=j+1}
  return steps;
}
function startSession(rid){
  const r=routine(rid);if(!r)return;
  if(DRAFT&&!confirmInline())return;
  const dl=inDeload()&&r.kind==='workout';
  const items=r.items.map(i=>{const sw=swapFor(i.ex);const ii={...clone(i),ex:sw||i.ex,orig:i.ex};const t=target(ii);if(dl)ii.sets=1;return{...ii,t,sets_log:[],stopped:false,skipped:!sw}});
  if(r.kind==='workout'&&S.plan.cooldown){const cd=routine('cooldown');if(cd)cd.items.forEach(i=>items.push({...clone(i),cool:true,t:{w:null},sets_log:[],stopped:false,skipped:false}))}
  DRAFT={id:uid(),routineId:r.id,name:r.name,kind:r.kind,started:Date.now(),deload:dl,items,steps:buildSteps(items),pos:0,phase:'set',cur:null};
  while(DRAFT.steps[DRAFT.pos]&&DRAFT.items[DRAFT.steps[DRAFT.pos].it].skipped)DRAFT.pos++;
  initCur();saveDraft();openPlayer();
}
function confirmInline(){return true}
function initCur(){
  const st=DRAFT.steps[DRAFT.pos];if(!st){DRAFT.cur=null;return}
  const item=DRAFT.items[st.it];const prev=item.sets_log[item.sets_log.length-1];
  DRAFT.cur={w:prev?prev.w:item.t.w??item.w??null,reps:prev?prev.reps:(item.t.reps||item.min),secs:item.max,rir:2,pain:null};
}
function openPlayer(){$('#player').hidden=false;document.body.style.overflow='hidden';unlockAudio();keepAwake();renderPlayer();if(DRAFT&&DRAFT.phase==='rest')runRest();if(DRAFT&&DRAFT.timerStart)tickTimer()}
function closePlayer(){$('#player').hidden=true;document.body.style.overflow='';clearInterval(RESTT);clearInterval(TIMER);letSleep();render()}
const soundBtn=()=>`<p class="small" style="text-align:center;margin:10px 0 0"><button class="btn sm ghost" data-act="sound">${soundOn()?'🔔 Beeps on':'🔕 Beeps off'}</button></p>`;
function renderPlayer(){
  const d=DRAFT;if(!d){closePlayer();return}
  const P=$('#player');
  if(d.phase==='done'){P.innerHTML=finishHtml();return}
  const st=d.steps[d.pos];if(!st){d.phase='done';saveDraft();renderPlayer();return}
  const item=d.items[st.it];const e=EX[item.ex];const c=d.cur;
  const pct=Math.round(d.pos/d.steps.length*100);
  const exN=new Set(d.steps.slice(0,d.pos+1).map(s=>s.it)).size;
  let h=`<div class="pl"><div class="plbar"><button class="btn sm" data-act="plExit">Close</button><span class="small mute">${exN} of ${d.items.length} · ${esc(d.name)}</span><button class="btn sm" data-act="plSkip">Skip move</button></div><div class="prog"><i style="width:${pct}%"></i></div>`;
  if(d.phase==='rest'){
    const left=Math.max(0,Math.ceil((d.restEnd-Date.now())/1000));
    let k=d.pos+1;while(d.steps[k]&&(d.items[d.steps[k].it].stopped||d.items[d.steps[k].it].skipped))k++;const ns=d.steps[k];const nx=ns&&d.items[ns.it];
    h=h.replace('<button class="btn sm" data-act="plSkip">Skip move</button>','<span></span>');
    h+=`<div class="rest"><div class="small mute">Rest</div><div class="num" id="restn">${left}</div><div class="row" style="justify-content:center"><button class="btn" data-act="rest15">+15 s</button><button class="btn hot" data-act="restSkip">I'm ready</button></div>${soundBtn()}${nx?`<p class="mute" style="margin-top:22px">Next: <b>${esc(EX[nx.ex].name)}</b>, set ${ns.set+1} of ${nx.sets}</p>`:''}</div></div>`;
    P.innerHTML=h;return;
  }
  const unit=item.unit==='secs';
  h+=`${item.cool?'<div class="tag go">Cooldown</div>':''}${item.orig&&item.orig!==item.ex?`<div class="tag m">Swapped in for ${esc(EX[item.orig].name)}</div>`:''}<h1 style="margin-top:6px">${esc(e.name)}</h1><div class="target">${esc(itemTargetText(item,item.t))}</div>`;
  if(item.t.msg&&!item.cool&&d.kind!=='stretch')h+=`<div class="note ${item.t.kind==='reduce'||item.t.kind==='return'?'warn':item.t.kind==='weight'||item.t.kind==='tempo'||item.t.kind==='ladder'?'go':''}">${esc(item.t.msg)}</div>`;
  if(item.note)h+=`<p class="mute" style="margin:4px 0">${esc(item.note)}</p>`;
  h+=exFigs(e);
  h+=`<ul class="cl">${e.good_form.slice(0,3).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`;
  h+=`<details><summary class="small" style="cursor:pointer">How to, mistakes and demo video</summary><p>${esc(e.how)}</p><ul class="cl small">${e.mistakes.map(x=>`<li>Avoid: ${esc(x)}</li>`).join('')}</ul>${e.mods?`<p class="small">${esc(e.mods)}</p>`:''}<a href="${video(e)}" target="_blank" rel="noopener">Watch demo videos ↗</a></details>`;
  if(item.sets_log.length)h+=`<div class="logs">${item.sets_log.map((s,k)=>`<span class="tag go">Set ${k+1}: ${esc(setStr(s,item))}</span>`).join('')}</div>`;
  h+=`<div class="setno" style="margin-top:10px">Set ${st.set+1} of ${item.sets}${item.side?' · each side':''}</div>`;
  const ws=weightsFor(e);
  if(ws.length&&!item.cool)h+=`<div class="stepper" style="margin:8px 0"><button data-act="wDn" aria-label="Lighter">−</button><div class="v">${c.w?fmtW(c.w):'—'}<small>lb</small></div><button data-act="wUp" aria-label="Heavier">+</button></div>`;
  if(unit){
    const run=d.timerStart?Math.floor((Date.now()-d.timerStart)/1000):d.timerDone||0;
    const per=item.side?item.max:item.max;
    h+=`<div class="clock" id="clock">${run}<span style="font-size:36px">s</span></div><p class="center small mute" style="text-align:center" id="clocknote">${d.timerStart?(item.side&&run>=per?'Switch sides':'Target '+item.min+'-'+item.max+' s'+(item.side?' per side':'')):'Target '+item.min+'-'+item.max+' s'+(item.side?' per side':'')}</p>`;
    h+=d.timerStart?`<button class="btn big" data-act="timerStop">Stop</button>`:`<button class="btn big" data-act="timerGo">${d.timerDone?'Restart timer':'Start timer'}</button>`;h+=soundBtn();
  }else{
    h+=`<div class="stepper" style="margin:8px 0"><button data-act="rDn" aria-label="Fewer reps">−</button><div class="v">${c.reps}<small>reps${item.side?' per side':''}</small></div><button data-act="rUp" aria-label="More reps">+</button></div>`;
  }
  if(!item.cool&&d.kind!=='stretch')h+=`<div class="feel" style="margin:10px 0">${[[3,'Easy','3+ left'],[2,'Good','about 2 left'],[0,'Hard','0-1 left']].map(([v,n,s])=>`<button class="${c.rir===v?'on':''}" data-act="rir" data-arg="${v}">${n}<small>${s}</small></button>`).join('')}</div>`;
  if(c.pain)h+=`<div class="note ${c.pain.kind==='sharp'?'bad':'warn'}">Pain noted: ${esc(JOINTS[c.pain.joint]||c.pain.joint)}, ${c.pain.kind}.</div>`;
  h+=`<button class="btn hot big" data-act="setDone" style="margin-top:8px">${unit?'Log':'Done'} set ${st.set+1}</button><div class="row" style="margin-top:10px;justify-content:space-between"><button class="btn sm" data-act="painOpen">Something hurts</button><button class="btn sm" data-act="plSwap">Swap move</button></div></div>`;
  P.innerHTML=h;
}
function tickTimer(){clearInterval(TIMER);let last=-1;TIMER=setInterval(()=>{const d=DRAFT;if(!d||!d.timerStart){clearInterval(TIMER);return}const run=Math.floor((Date.now()-d.timerStart)/1000);const item=d.items[d.steps[d.pos].it];
  if(run!==last){last=run;const goal=item.max*(item.side?2:1);
    if(item.side&&run===item.max){cue('switch');const n=$('#clocknote');if(n)n.textContent='Switch sides'}
    else if(run===goal){cue('done');const n=$('#clocknote');if(n)n.textContent='Time! Tap Stop, then log it'}
    else if((item.side&&run<item.max&&item.max-run<=3)||(run<goal&&goal-run<=3&&!(item.side&&run<item.max)))cue('tick')}
  const el=$('#clock');if(el)el.innerHTML=run+'<span style="font-size:36px">s</span>'},200)}
/* sound, buzz and screen-on. Phones only allow sound after a tap, so every tap in the player wakes the audio up. */
let AC=null,WAKE=null;
const soundOn=()=>S.profile.sound!==false;
function unlockAudio(){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state!=='running')AC.resume();const o=AC.createOscillator(),g=AC.createGain();g.gain.value=0;o.connect(g);g.connect(AC.destination);o.start();o.stop(AC.currentTime+.01)}catch(e){}}
function tone(f,at,len,vol){const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime+at;o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.setValueAtTime(vol,t+len-.03);g.gain.linearRampToValueAtTime(0,t+len);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+len+.02)}
function cue(kind){if(!soundOn())return;
  try{if(navigator.vibrate)navigator.vibrate(kind==='tick'?60:kind==='switch'?[200,100,200]:[400,150,400,150,400])}catch(e){}
  try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state!=='running')AC.resume();
    if(kind==='tick')tone(660,0,.12,.35);
    else if(kind==='start')tone(880,0,.15,.4);
    else if(kind==='switch'){tone(880,0,.18,.6);tone(880,.28,.18,.6)}
    else{tone(988,0,.25,.7);tone(988,.35,.25,.7);tone(1319,.7,.5,.7)}}catch(e){}}
const beep=()=>cue('done');
async function keepAwake(){try{if(navigator.wakeLock&&!$('#player').hidden&&!WAKE){WAKE=await navigator.wakeLock.request('screen');WAKE.addEventListener('release',()=>{WAKE=null})}}catch(e){WAKE=null}}
function letSleep(){try{if(WAKE)WAKE.release()}catch(e){}WAKE=null}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&!$('#player').hidden)keepAwake()});
function startRest(sec){const d=DRAFT;if(!sec){advance();return}d.phase='rest';d.restEnd=Date.now()+sec*1000;saveDraft();renderPlayer();runRest()}
function runRest(){const d=DRAFT;clearInterval(RESTT);let last=null;RESTT=setInterval(()=>{const left=Math.ceil((d.restEnd-Date.now())/1000);const el=$('#restn');if(el)el.textContent=Math.max(0,left);
  if(left!==last){last=left;if(left>0&&left<=3)cue('tick')}
  if(left<=0){clearInterval(RESTT);cue('done');advance()}},200)}
function advance(){const d=DRAFT;d.phase='set';d.pos++;d.timerStart=null;d.timerDone=0;
  while(d.steps[d.pos]&&(d.items[d.steps[d.pos].it].stopped||d.items[d.steps[d.pos].it].skipped))d.pos++;
  initCur();saveDraft();renderPlayer();}
function logSet(){
  const d=DRAFT;const st=d.steps[d.pos];const item=d.items[st.it];const c=d.cur;
  const unit=item.unit==='secs';
  const ran=d.timerStart?Math.floor((Date.now()-d.timerStart)/1000):d.timerDone;
  const secs=unit?(ran?Math.round(ran/(item.side?2:1)):item.max):null;
  const rec={w:c.w||null,reps:unit?null:c.reps,secs,rir:item.cool||d.kind==='stretch'?null:c.rir,pain:c.pain};
  item.sets_log.push(rec);clearInterval(TIMER);d.timerStart=null;
  if(c.pain&&c.pain.kind==='sharp'){item.stopped=true}
  saveDraft();
  if(item.stopped){advance();return}
  startRest(st.rest);
}
function finishHtml(){
  const d=DRAFT;const mins=Math.max(1,Math.round((Date.now()-d.started)/60000));
  const done=d.items.filter(i=>i.sets_log.length).length;
  const ups=d.items.filter(i=>!i.cool&&i.sets_log.length&&i.sets_log.length>=i.sets&&i.sets_log.every(s=>(i.unit==='secs'?s.secs:s.reps)>=i.max&&(s.rir==null||s.rir>=2)));
  return `<div class="pl"><div class="rest"><div class="num" style="font-size:96px">Done</div><h2 style="margin-top:4px">${esc(d.name)} · ${mins} min</h2><p>${done} of ${d.items.length} moves logged.${d.items.some(i=>i.stopped)?' One move was stopped for pain and has been logged.':''}</p>${ups.length?`<div class="note go" style="text-align:left"><b>Next time</b>${ups.map(i=>esc(EX[i.ex].name)).join(', ')}: top of the range. The app will suggest the next small step.</div>`:''}<button class="btn hot big" data-act="finish">Save workout</button><button class="btn ghost" style="margin-top:10px" data-act="plBack">Back to the last move</button></div></div>`;
}
function finishSession(){
  const d=DRAFT;const date=iso(d.started);
  const s={id:d.id,date,started:d.started,minutes:Math.max(1,Math.round((Date.now()-d.started)/60000)),routineId:d.routineId,name:d.name,kind:d.kind,deload:d.deload||undefined,
    items:d.items.map(i=>({ex:i.ex,unit:i.unit,side:i.side,min:i.min,max:i.max,sets:i.sets_log,stopped:i.stopped||undefined,cool:i.cool||undefined,tk:i.t&&i.t.kind}))};
  S.sessions.push(s);
  d.items.forEach(i=>{if(i.t&&i.t.kind==='tempo'&&i.sets_log.length)S.progress[i.ex]={...(S.progress[i.ex]||{}),tempo:date}});
  DRAFT=null;saveDraft();save([date.slice(0,7)]);closePlayer();
}
function painHtml(){
  const c=DRAFT.cur;const p=c._p||(c._p={joint:'knee',kind:'mild',red:[]});
  return sheetHd('Something hurts','Mild achiness or muscle burn is normal. Sharp pain means stop this move.')+
  `<label class="f">Where?</label><div class="row">${Object.entries({...JOINTS,hip:'Hip',elbow:'Elbow',other:'Other'}).map(([k,n])=>`<button class="chip${p.joint===k?' on':''}" data-act="pj" data-arg="${k}">${n}</button>`).join('')}</div>
  <label class="f">What kind?</label><div class="grid2"><button class="btn${p.kind==='mild'?' hot':''}" data-act="pk" data-arg="mild">Achy or mild</button><button class="btn${p.kind==='sharp'?' hot':''}" data-act="pk" data-arg="sharp">Sharp</button></div>
  <label class="f">Any of these?</label>${['Swelling','Locking or catching','Giving way','Pain at rest'].map(r=>`<label class="row" style="margin:4px 0"><input type="checkbox" data-act="pr" data-arg="${r}" ${p.red.includes(r)?'checked':''}> ${r}</label>`).join('')}
  <p class="small mute">${p.kind==='sharp'?'This move stops for today. Moves that load this joint hard are hidden until you report 1-2 pain-free weeks.':'Logged with this set. Reduce the range of motion if it builds.'}</p><button class="btn hot big" data-act="painSave">Log it</button>`;
}

/* ============ first-time setup (each person, own phone) ============ */
const BODY=[['knee','Knees'],['low_back','Low back'],['wrist','Wrists'],['shoulder','Shoulders'],['ankle','Ankles']];
const LOADEQ={dumbbell:{mode:'range',min:5,max:50,inc:5,list:'5, 10, 15, 20, 25'},kettlebell:{list:'15, 25'},barbell:{list:'45, 55, 65, 75, 95'},vest:{list:'20'},cable:{list:'10, 20, 30, 40, 50'}};
function newOB(redo){
  const eq={};for(const k in EQT)eq[k]={on:false,...(LOADEQ[k]||{})};
  const o={step:redo?1:0,redo:!!redo,name:S.profile.name||'',goal:S.profile.goal||'recomp',days:S.profile.days||3,minutes:S.profile.minutes||20,exp:S.profile.exp||'beginner',body:{},upperback:!!S.profile.upperback,hips:!!S.profile.hips,red:false,eq};
  BODY.forEach(([j])=>{const J=S.joints[j];o.body[j]=!redo||!J||J.status==='ok'?'fine':J.max==='l'?'sharp':'sore'});
  if(redo)S.equipment.forEach(q=>{const e=eq[q.type];if(!e)return;e.on=true;if(q.mode==='range'){e.mode='range';e.min=q.min;e.max=q.max;e.inc=q.inc}else if(q.weights){e.mode='list';e.list=q.weights.join(', ')}});
  else{eq.mat.on=true}
  return o;
}
let OB=null;
function readOB(){
  if(!OB)return;const g=id=>document.getElementById(id);
  if(g('ob_name'))OB.name=g('ob_name').value.trim();
  for(const k in LOADEQ){const e=OB.eq[k];if(g('ob_'+k+'_list'))e.list=g('ob_'+k+'_list').value;if(g('ob_'+k+'_min')){e.min=+g('ob_'+k+'_min').value;e.max=+g('ob_'+k+'_max').value;e.inc=+g('ob_'+k+'_inc').value}}
}
const chips=(field,opts,cur)=>`<div class="row">${opts.map(([v,n])=>`<button class="chip${String(cur)===String(v)?' on':''}" data-act="obSet" data-arg="${field}|${v}">${n}</button>`).join('')}</div>`;
function vSetup(){
  if(!OB)OB=newOB(false);const o=OB;const steps=5;
  let h=header(o.step===0?'Home Strength':['','Your goal','How your body feels','Your equipment','Your plan'][o.step],o.step===0?'Short home workouts that fit you. A few questions and it builds your plan.':`Step ${o.step} of ${steps-1}`);
  h+=`<main class="gut" style="padding-bottom:40px"><div class="wrap">`;
  if(o.step===0){
    h+=`<label class="f" for="ob_name">What's your name?</label><input type="text" id="ob_name" data-ob="1" value="${esc(o.name)}" autocomplete="given-name" placeholder="First name">
    <div class="note warn" style="margin-top:16px"><b>Before you start</b>General fitness guidance, not medical advice. Mild achiness or muscle burn is fine. Sharp pain means stop that exercise and log it in the app. See a doctor or physical therapist for pain that doesn't settle, or for swelling, locking, giving way or pain at rest.</div>
    <p class="small mute">Everything stays on this phone. Nothing is sent anywhere.</p>
    <button class="btn hot big" data-act="obNext">I understand, let's go</button>
    <p class="small" style="margin-top:18px">Moving from another phone? <label for="importf" style="color:var(--hot);text-decoration:underline;cursor:pointer">Restore a backup</label><input type="file" id="importf" accept=".json,application/json" hidden></p><div id="exportout"></div>`;
  }
  if(o.step===1){
    h+=`<h2 style="margin-top:6px">Main goal</h2>${chips('goal',[['recomp','Lose fat, build muscle'],['health','Feel better, move better'],['strength','Get stronger'],['muscle','Build muscle']],o.goal)}
    <h2>Days per week</h2>${chips('days',[[2,'2'],[3,'3'],[4,'4'],[5,'5']],o.days)}
    <h2>Minutes per workout</h2>${chips('minutes',[[15,'15'],[20,'20'],[30,'30'],[45,'45']],o.minutes)}<p class="small mute">Short is fine. A 15-minute workout you do beats a long one you skip.</p>
    <h2>Lifting experience</h2>${chips('exp',[['beginner','New to it'],['intermediate','Some'],['advanced','Lift regularly']],o.exp)}`;
  }
  if(o.step===2){
    h+=`<p>For each area, pick what's true lately. This decides which moves the app holds back.</p>`;
    BODY.forEach(([j,n])=>{h+=`<h3 style="margin-top:16px">${n}${j==='ankle'?' <span class="small mute" style="font-family:Barlow;font-weight:500">(including old sprains)</span>':''}</h3>${chips('body.'+j,[['fine','Fine'],['sore','Stiff, sore or weak sometimes'],['sharp','Sharp pain with some moves']],o.body[j])}`});
    h+=`<h3 style="margin-top:16px">Also</h3><label class="row" style="margin:6px 0"><input type="checkbox" data-act="obTog" data-arg="upperback" ${o.upperback?'checked':''}> Knots or tightness between the shoulder blades</label><label class="row" style="margin:6px 0"><input type="checkbox" data-act="obTog" data-arg="hips" ${o.hips?'checked':''}> Tight hips or hamstrings</label><label class="row" style="margin:6px 0"><input type="checkbox" data-act="obTog" data-arg="red" ${o.red?'checked':''}> Right now: swelling, a joint that locks or gives way, or pain at rest</label>
    ${o.red?'<div class="note bad"><b>Please get that checked first</b>Those signs need a doctor or physical therapist before starting a new program. You can still set up the app and start with the gentle stretches.</div>':''}`;
  }
  if(o.step===3){
    h+=`<p>Tick what you have at home. No equipment is fine: there are plenty of bodyweight moves. You can change this any time under Setup.</p>`;
    for(const [k,v] of Object.entries(EQT)){const e=o.eq[k];
      h+=`<div class="item"><label class="row"><input type="checkbox" data-act="obEq" data-arg="${k}" ${e.on?'checked':''}> <b>${v.n}</b></label>`;
      if(e.on&&k==='dumbbell'){h+=`<div class="row" style="margin-top:8px"><button class="chip${e.mode!=='list'?' on':''}" data-act="obDbMode" data-arg="range">Adjustable pair</button><button class="chip${e.mode==='list'?' on':''}" data-act="obDbMode" data-arg="list">Set of fixed pairs</button></div>`;
        h+=e.mode==='list'?`<label class="f" for="ob_dumbbell_list">Weights in lb, comma separated</label><input type="text" id="ob_dumbbell_list" data-ob="1" value="${esc(e.list)}">`:`<div class="grid3"><div><label class="f" for="ob_dumbbell_min">From (lb)</label><input type="number" step="0.5" id="ob_dumbbell_min" data-ob="1" value="${e.min}"></div><div><label class="f" for="ob_dumbbell_max">To (lb)</label><input type="number" step="0.5" id="ob_dumbbell_max" data-ob="1" value="${e.max}"></div><div><label class="f" for="ob_dumbbell_inc">Step (lb)</label><input type="number" step="0.5" id="ob_dumbbell_inc" data-ob="1" value="${e.inc}"></div></div><p class="small mute">If the dial jumps unevenly, choose "Set of fixed pairs" and list the real weights.</p>`}
      else if(e.on&&LOADEQ[k])h+=`<label class="f" for="ob_${k}_list">Weights in lb, comma separated</label><input type="text" id="ob_${k}_list" data-ob="1" value="${esc(e.list)}">`;
      h+=`</div>`}
  }
  if(o.step===4){
    const prev=window._obPlan;
    h+=`<p>Here's your starting plan: four workouts, done in order, A, B, C, D, then back to A. Lift every 2 to 3 days. The Today screen always shows which one is next, and a missed day never skips one. Each ends with a short cooldown picked for you.</p>`;
    prev.routines.forEach((r,k)=>{h+=`<div class="item"><b>${esc(r.name)}</b> <span class="small mute">· about ${prev.est[k]} min</span><ol class="small" style="margin:6px 0;padding-left:20px">${r.items.map(i=>`<li>${esc(EX[i.ex].name)}: ${esc(itemTargetText(i))}</li>`).join('')}</ol></div>`});
    h+=`<div class="item"><b>Cooldown</b><ol class="small" style="margin:6px 0;padding-left:20px">${prev.cool.items.map(i=>`<li>${esc(EX[i.ex].name)}</li>`).join('')}</ol></div>`;
    if(prev.notes.length)h+=prev.notes.map(n=>`<div class="note go">${esc(n)}</div>`).join('');
    h+=`<p class="small mute">Every move can be swapped or edited later under Workouts. The app suggests small steps up as you get stronger.</p>`;
  }
  if(o.step===4&&!o.redo)h+=`<button class="btn" style="width:100%;margin-top:14px" data-act="obFinishBuild">Finish, then build a specific workout too</button>`;
  if(o.step>0)h+=`<div class="grid2" style="margin-top:18px"><button class="btn" data-act="obBack">${o.step===1&&o.redo?'Cancel':'Back'}</button><button class="btn hot" data-act="${o.step===4?'obFinish':'obNext'}">${o.step===4?(o.redo?'Use this plan':'Start using Home Strength'):'Next'}</button></div>`;
  h+=`</div></main>`;return h;
}
function obApply(target){
  // write answers into target state (joints, equipment, profile); does not touch history
  const o=OB;const T=target;
  T.profile={...T.profile,name:o.name,goal:o.goal,days:+o.days,minutes:+o.minutes,exp:o.exp,upperback:o.upperback,hips:o.hips,onboarded:T.profile.onboarded};
  BODY.forEach(([j,n])=>{const a=o.body[j];const prev=T.joints[j]||J0();
    T.joints[j]={...prev,status:a==='fine'?'ok':a==='sore'?'caution':'flagged',max:a==='fine'?'h':a==='sore'?'m':'l',note:a==='fine'?'':a==='sore'?'You said: stiff, sore or weak sometimes. Harder moves for this joint are held back.':'You said: sharp pain with some moves. Only gentle moves for this joint until it settles.'}});
  T.paused=o.body.knee==='sharp'?['squat','lunge']:[];
  const eq=[];let n=0;
  for(const [k,e] of Object.entries(o.eq)){if(!e.on)continue;const q={id:'q'+(n++)+uid(),type:k,name:EQT[k].n,mode:'none'};
    if(LOADEQ[k]){if(k==='dumbbell'&&e.mode!=='list'){q.mode='range';q.min=+e.min||5;q.max=+e.max||50;q.inc=+e.inc||5}else{q.mode='fixed';q.weights=String(e.list).split(/[,\s]+/).map(Number).filter(x=>x>0).sort((a,b)=>a-b)}}
    if(EQT[k].bands)q.mode='bands';eq.push(q)}
  if(!eq.length)eq.push({id:'mat',type:'mat',name:'Mat',mode:'none'});
  T.equipment=eq;
}
function obPlan(){
  const o=OB;const g=GOALS[o.goal]||GOALS.recomp;const notes=[];
  const out=generatePlan({goal:o.goal,days:+o.days,minutes:+o.minutes,exp:o.exp});
  out.routines.forEach((r,k)=>{r.id='ABCD'[k];r.name='Workout '+'ABCD'[k]});
  const sets=out.sets;
  const ACC=['calves','arms','shoulders','balance','carry'];
  // fit a must-have move without making the workout longer: free slot first, then replace an accessory move
  const forced=new Set();const fit=(id,prefer)=>{if(!EX[id]||!usable(EX[id])||out.routines.some(x=>x.items.some(i=>i.ex===id)))return false;const d=defItem(id);d.sets=sets;forced.add(id);
    const rs=[out.routines[prefer]||out.routines[0],...out.routines];
    const room=rs.find(r=>r.items.length<out.n);if(room){room.items.push(d);return true}
    for(const r of rs){for(let k=r.items.length-1;k>=0;k--){if(!forced.has(r.items[k].ex)&&ACC.includes(EX[r.items[k].ex].pattern)&&EX[r.items[k].ex].pattern!==EX[id].pattern){r.items[k]=d;return true}}}
    // next: a move that also appears in another workout, then just add it to the shortest workout
    for(const r of rs){for(let k=r.items.length-1;k>=0;k--){const x=r.items[k].ex;if(!forced.has(x)&&k>0&&out.routines.some(o=>o!==r&&o.items.some(i=>i.ex===x))){r.items[k]=d;return true}}}
    [...out.routines].sort((a,b)=>a.items.length-b.items.length)[0].items.push(d);return true};
  if(o.body.ankle!=='fine'){const cr=fit('calf_raise_bw',0);notes.push((cr?'Ankles: calf raises in your workouts, plus':'Ankles: your cooldown has')+' a supported balance drill and ankle rocks to rebuild strength and steadiness after old sprains. If an ankle still hurts or gives way, a physical therapist can check it.')}
  if(o.upperback){if(fit('prone_y_raise_incline',1)||fit('prone_ytw_floor',1))notes.push('Shoulder-blade knots: upper-back raises and rows strengthen the muscles that hold your posture. A tennis or lacrosse ball against the wall loosens knots between workouts: add "Lacrosse or tennis ball" under Setup to unlock that move.')}
  // cooldown picked from answers, about 3-4 minutes
  const cool=['cat_cow'];
  if(o.hips||o.body.low_back!=='fine')cool.push('kneeling_hip_flexor_stretch');
  if(o.hips)cool.push('figure_4_stretch');
  if(o.upperback)cool.push('thread_the_needle');
  if(o.body.ankle!=='fine')cool.push('single_leg_balance','ankle_rocks');
  cool.push('childs_pose');
  const cd={id:'cooldown',name:'Cooldown',kind:'stretch',items:cool.filter(id=>usable(EX[id])).slice(0,6).map(id=>defItem(id,true))};
  cd.items.forEach(i=>{if(i.unit==='secs'){i.min=i.max=i.side?30:40}else{i.min=i.max=i.side?6:10}});
  if(o.body.knee==='sharp')notes.push('Knees: squats and lunges are paused. Your legs get hip-focused work instead. After 1-2 weeks with no sharp pain, the app brings squats back gently.');
  const est=out.routines.map(r=>estMinutes(r));
  return{routines:out.routines,cool:cd,est,notes};
}
/* ============ workout builder (targeted workout, saved to routines) ============ */
const BFOCUS={
 full:['Full body',['squat|glute_bridge','push_horizontal','pull_horizontal','hinge','core_anti_extension','carry','push_vertical','core_anti_rotation','lunge','pull_vertical']],
 upper:['Upper body',['push_horizontal','pull_horizontal','push_vertical|push_incline','pull_vertical','shoulders_accessory','m:biceps','m:triceps','core_anti_extension']],
 lower:['Lower body',['squat|glute_bridge','hinge','lunge|glute_bridge','glute_bridge','calves','m:hamstrings','core_anti_rotation']],
 push:['Push',['push_horizontal','push_vertical','push_incline','m:triceps','m:side_delts','core_anti_extension']],
 pull:['Pull',['pull_horizontal','pull_vertical','m:biceps','m:rear_delts','carry','m:upper_back']],
 arms:['Arms',['m:biceps','m:triceps','m:biceps','m:triceps','m:forearms','carry']],
 shoulders:['Shoulders',['push_vertical','m:side_delts','m:rear_delts','m:front_delts','m:lower_traps','pull_horizontal']],
 chest:['Chest',['push_horizontal','push_incline','m:chest','push_horizontal','m:triceps']],
 back:['Back',['pull_horizontal','pull_vertical','m:rear_delts','m:upper_back','hinge','core_anti_rotation']],
 legs:['Legs',['squat|glute_bridge','lunge|glute_bridge','hinge','m:hamstrings','calves','glute_bridge']],
 glutes:['Glutes',['glute_bridge','hinge','glute_bridge','lunge','m:glutes','p:core_lateral']],
 core:['Core',['core_anti_extension','core_anti_rotation','p:core_lateral','carry','core_anti_extension','m:abs']],
 mobility:['Mobility',[]],
 own:["I'll pick my own moves",[]]
};
const MOB_ORDER=['cat_cow','worlds_greatest_stretch','kneeling_hip_flexor_stretch','figure_4_stretch','lying_hamstring_stretch_towel','thread_the_needle','doorway_pec_stretch','supine_knees_to_side_twist','butterfly_stretch','floor_angels','ankle_rocks','pigeon_stretch','seated_straddle_reach','couch_stretch','chin_tucks','childs_pose'];
let BLD=null;
function bldNew(){return{focus:'full',types:[...ownedTypes()].filter(t=>t!=='mat'),minutes:Math.min(S.profile.minutes||20,30),style:'straight'}}
function bldItems(b){
  const T=new Set(b.types);const ok=e=>e&&hasEquip(e,T)&&isSafe(e);
  const g=GOALS[S.profile.goal]||GOALS.recomp;const sets=S.profile.exp==='beginner'?2:g.sets;const cap=EXP_CAP[S.profile.exp]||2;
  const gear=b.types.filter(t=>EQT[t]&&t!=='towel').map(t=>EQT[t].n.replace(/ \(pair\)| and plates/,''));
  const name=`${BFOCUS[b.focus][0].replace("I'll pick my own moves",'My workout')} · ${gear.length?gear.slice(0,2).join(' + ')+(gear.length>2?' +':''):'no equipment'}`;
  if(b.focus==='own')return{name,items:[]};
  if(b.focus==='mobility'){const k=Math.max(4,Math.round(b.minutes*60/75));return{name,items:MOB_ORDER.filter(id=>ok(EX[id])).slice(0,k).map(id=>defItem(id,true))}}
  const circuit=b.style==='circuit';
  const n=Math.max(2,Math.min(8,circuit?Math.floor((b.minutes*60/sets-60)/50):Math.floor(b.minutes/(sets*(45+60)/60+.5))));
  const used=new Set();
  const cands=tok=>{if(LADDERS[tok])return LADDERS[tok].filter(id=>!(tok==='pull_horizontal'&&id==='db_rear_delt_fly'));
    const all=Object.values(EX).filter(e=>e.pattern!=='mobility').sort((x,y)=>x.level-y.level);
    if(tok.startsWith('m:'))return all.filter(e=>e.primary.includes(tok.slice(2))).map(e=>e.id);
    if(tok.startsWith('p:'))return all.filter(e=>e.pattern===tok.slice(2)).map(e=>e.id);return[]};
  const items=[];const slots=BFOCUS[b.focus][1];
  for(let pass=0;pass<2&&items.length<n;pass++)for(const slot of slots){if(items.length>=n)break;
    for(const tok of slot.split('|')){const c=cands(tok).filter(id=>ok(EX[id])&&!used.has(id));if(!c.length)continue;
      const fit=c.filter(id=>EX[id].level<=cap);const id=fit.length?fit[fit.length-1]:c[0];used.add(id);
      const d=defItem(id);d.sets=sets;if(d.unit==='reps'){d.min=g.min;d.max=g.max}if(circuit){d.group='C';d.rest=60}items.push(d);break}}
  return{name,items};
}
function builderHtml(){
  const b=BLD;const own=ownedTypes();
  let h=sheetHd('Build a workout','Pick what you want. It suggests moves that fit your joints, and you can change any of them.');
  h+=`<h3 style="margin-top:8px">Focus</h3><div class="row">${Object.entries(BFOCUS).map(([k,[n]])=>`<button class="chip${b.focus===k?' on':''}" data-act="bSet" data-arg="focus|${k}">${esc(n)}</button>`).join('')}</div>`;
  h+=`<h3 style="margin-top:16px">Equipment for this workout</h3><div class="row" style="margin-bottom:6px"><button class="chip${b.types.length?'':' on'}" data-act="bNone">No equipment</button><button class="chip" data-act="bMine">Everything I own</button></div>`;
  const chip=t=>`<button class="chip${b.types.includes(t)?' on':''}" data-act="bEq" data-arg="${t}">${esc(EQT[t].n)}</button>`;
  const mine=Object.keys(EQT).filter(t=>own.has(t)&&t!=='mat'),other=Object.keys(EQT).filter(t=>!own.has(t)&&t!=='mat');
  h+=`<div class="row">${mine.map(chip).join('')}</div>`;
  if(other.length)h+=`<details style="margin-top:8px"${b.types.some(t=>!own.has(t))?' open':''}><summary class="small" style="cursor:pointer">Using gear you don't own? (gym, hotel, a friend's place)</summary><div class="row" style="margin-top:8px">${other.map(chip).join('')}</div></details>`;
  if(b.types.some(t=>!own.has(t)&&EQT[t].load))h+=`<p class="small mute">Weights for gear you don't own aren't tracked: log the reps and note the weight yourself.</p>`;
  if(b.focus!=='own'){
    h+=`<h3 style="margin-top:16px">Time</h3>${`<div class="row">${[10,15,20,30,45].map(m=>`<button class="chip${b.minutes===m?' on':''}" data-act="bSet" data-arg="minutes|${m}">${m} min</button>`).join('')}</div>`}`;
    if(b.focus!=='mobility')h+=`<h3 style="margin-top:16px">Style</h3><div class="row"><button class="chip${b.style==='straight'?' on':''}" data-act="bSet" data-arg="style|straight">Sets with rest</button><button class="chip${b.style==='circuit'?' on':''}" data-act="bSet" data-arg="style|circuit">Circuit: move to move, rest after each round</button></div>`;
  }
  h+=`<button class="btn hot big" style="margin-top:18px" data-act="bBuild">${b.focus==='own'?'Start picking moves':'Suggest moves'}</button>`;
  return h;
}
/* ============ events ============ */
document.addEventListener('click',ev=>{
  const b=ev.target.closest('[data-act]');if(!b)return;
  if(b.id==='sheet')return;
  const a=b.dataset.act,arg=b.dataset.arg;
  if(b.tagName==='INPUT'&&b.type==='checkbox'&&!['edSS','pr','obTog','obEq'].includes(a))return;
  const A=ACTS[a];if(A){A(arg,b,ev)}
});
$('#sheet').addEventListener('click',ev=>{if(ev.target.id==='sheet')closeSheet()});
$('#player').addEventListener('pointerdown',unlockAudio);
document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&!$('#sheet').hidden)closeSheet();if((ev.key==='Enter'||ev.key===' ')&&ev.target.matches('.exrow')){ev.preventDefault();ev.target.click()}});
const ACTS={
 obSet:a=>{readOB();const [f,v]=a.split('|');if(f.startsWith('body.'))OB.body[f.slice(5)]=v;else OB[f]=v;render()},
 obTog:(k,b)=>{OB[k]=b.checked;if(k==='red')render()},
 obEq:(k,b)=>{readOB();OB.eq[k].on=b.checked;render()},
 obDbMode:m=>{readOB();OB.eq.dumbbell.mode=m;render()},
 obBack:()=>{readOB();if(OB.step===1&&OB.redo){OB=null;VIEW='gear';render();return}OB.step=Math.max(0,OB.step-1);render();window.scrollTo(0,0)},
 obNext:()=>{readOB();if(OB.step===0&&!OB.name){const n=$('#ob_name');n.focus();n.placeholder='Please add your name';return}
   if(OB.step===3){const keep=clone(S);obApply(S);window._obPlan=obPlan();const saved=S;S=keep;window._obState=saved}
   OB.step++;render();window.scrollTo(0,0)},
 obFinish:()=>{const T=window._obState;const plan=window._obPlan;if(!T||!plan)return;S=T;
   S.routines=S.routines.filter(r=>!['A','B','C','D','cooldown'].includes(r.id)).concat(plan.routines,[plan.cool]);
   if(!S.routines.some(r=>r.id==='stretch2'))S.routines.push(...defaultRoutines().filter(r=>r.id.startsWith('stretch')));
   S.plan.rotation=plan.routines.map(r=>r.id);S.profile.onboarded=true;S.disclaimerOk=true;_fr=null;OB=null;save();VIEW='today';render();window.scrollTo(0,0)},
 redo:()=>{OB=newOB(true);render();window.scrollTo(0,0)},
 walk:()=>{S.walks=S.walks||[];const t=iso();S.walks=S.walks.includes(t)?S.walks.filter(d=>d!==t):[...S.walks,t];save();render()},
 anyway:()=>{ANYWAY=iso();render();window.scrollTo(0,0)},
 swapYes:a=>{const [rid,k,to]=a.split('|');const r=S.routines.find(x=>x.id===rid);S.plan.swapAsked=iso();if(r&&r.items[+k]){const old=r.items[+k];r.items[+k]={...old,ex:to,w:null}}_fr=null;save();render()},
 swapNo:()=>{S.plan.swapAsked=iso();save();render()},
 tab:k=>{VIEW=k;closeSheet();render();window.scrollTo(0,0)},
 discOk:()=>{S.disclaimerOk=true;save();closeSheet()},
 showDisc:()=>sheetDisclaimer(),
 closeSheet:()=>closeSheet(),
 exinfo:id=>openSheet(()=>exInfoHtml(id)),
 addTo:id=>{const rid=$('#addto').value;const r=S.routines.find(x=>x.id===rid);if(!r)return;r.items.push(defItem(id,r.kind==='stretch'));save();$('#addmsg').textContent=`Added to ${r.name}.`;_fr=null},
 start:rid=>{closeSheet();startSession(rid)},
 resume:()=>openPlayer(),
 discardDraft:(a,b)=>{if(b.dataset.sure){DRAFT=null;saveDraft();render()}else{b.dataset.sure=1;b.textContent='Tap again to discard'}},
 advance:arg=>{const [rid,ex]=arg.split('|');const r=S.routines.find(x=>x.id===rid);const t=r&&r.items.find(i=>i.ex===ex);if(!t)return;const n=target(t).next;if(!n)return;t.ex=n;t.unit=/time/.test(EX[n].dose_type)?'secs':t.unit;t.side=/per_side/.test(EX[n].dose_type);const ws=weightsFor(EX[n]);t.w=ws.length?(isLoaded(EX[ex])&&t.w?roundDownW(EX[n],t.w*.8):ws[0]):null;save();render()},
 addSquat:()=>{const r=S.routines.find(x=>x.id==='A')||S.routines[0];r.items.unshift(it('box_squat_high_seat_bw',2,8,12));S.reentry=S.reentry.filter(x=>x!=='squat');save();render()},
 deload:()=>{S.deloadUntil=addDays(iso(),6);S.lastDeload=iso();save();render()},
 snooze:()=>{S.deloadSnooze=addDays(iso(),7);save();render()},
 clearJoint:j=>{clearJoint(j);render()},
 okJoint:j=>{const J=S.joints[j];J.status='ok';J.max='h';save();render()},
 flagJoint:j=>{const J=S.joints[j];J.status='flagged';J.lastSharp=iso();J.max=J.max==='h'?'m':'l';save();render()},
 focusmode:m=>{FOCUSMODE=m;render()},
 dup:id=>{const r=clone(routine(id));r.id='R'+uid();r.name=r.name+' (copy)';delete r.preset;S.routines.push(r);save();EDIT={...clone(r)};openSheet(editorHtml)},
 edit:id=>{EDIT=clone(S.routines.find(r=>r.id===id));openSheet(editorHtml)},
 newRoutine:()=>{EDIT={id:'R'+uid(),name:'My routine',kind:'workout',items:[],isNew:true};openSheet(editorHtml)},
 del:(id,b)=>{if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Tap again to delete';return}S.routines=S.routines.filter(r=>r.id!==id);S.plan.rotation=S.plan.rotation.filter(x=>x!==id);save();render()},
 togglePlan:id=>{const rot=S.plan.rotation;S.plan.rotation=rot.includes(id)?rot.filter(x=>x!==id):[...rot,id];save();render()},
 print:id=>{const r=routine(id);openSheet(()=>sheetHd('')+`<div class="print"><h1>${esc(r.name)}</h1>${r.note?`<p>${esc(r.note)}</p>`:''}<ol>${r.items.map(i=>{const t=target(i);return `<li><b>${esc(EX[i.ex].name)}</b><br><span class="tg">${esc(itemTargetText(i,t))}</span> · rest ${i.rest}s${i.note?'<br><span class="small">'+esc(i.note)+'</span>':''}<br><span class="small mute">${esc(EX[i.ex].good_form.slice(0,2).join('. '))}</span></li>`}).join('')}</ol><p class="small">Stop each set with about 2 reps left. Sharp pain: stop the move. Screenshot or print this page.</p></div>`)},
 edUp:k=>{edRead();k=+k;if(k>0){const a=EDIT.items;[a[k-1],a[k]]=[a[k],a[k-1]]}refreshSheet()},
 edDown:k=>{edRead();k=+k;const a=EDIT.items;if(k<a.length-1){[a[k+1],a[k]]=[a[k],a[k+1]]}refreshSheet()},
 edDel:k=>{edRead();EDIT.items.splice(+k,1);refreshSheet()},
 edSS:(k,b)=>{edRead();k=+k;const a=EDIT.items;if(b.checked){const g=a[k].group||String.fromCharCode(65+k);a[k].group=g;a[k+1].group=g}else{a[k+1].group=''; if(!(k>0&&a[k-1].group===a[k].group))a[k].group=''}refreshSheet()},
 edAdd:()=>{edRead();PICK={q:'',for:null,types:EDIT.types||null};const ed=EDIT;openSheet(pickerHtml);EDIT=ed},
 edSwap:k=>{edRead();PICK={q:'',for:+k,types:EDIT.types||null};const ed=EDIT;openSheet(pickerHtml);EDIT=ed},
 pick:id=>{if(PICK.swapPlayer){PICK.swapPlayer=false;const d=DRAFT;const item=d.items[d.steps[d.pos].it];item.orig=item.orig||item.ex;item.ex=id;item.unit=/time/.test(EX[id].dose_type)?'secs':'reps';item.side=/per_side/.test(EX[id].dose_type);if(item.unit==='secs'&&item.max<15){item.min=20;item.max=40}if(item.unit==='reps'&&item.max>20){item.min=8;item.max=12}item.t=target(item);initCur();saveDraft();closeSheet();renderPlayer();return}
   const d=defItem(id,EDIT.kind==='stretch');if(PICK.for!=null){const old=EDIT.items[PICK.for];EDIT.items[PICK.for]={...d,sets:old.sets,rest:old.rest,group:old.group}}else EDIT.items.push(d);openSheet(editorHtml)},
 edSave:(a,b,ev,start)=>{edRead();const r=EDIT;if(r.addPlan&&!S.plan.rotation.includes(r.id))S.plan.rotation.push(r.id);['isNew','fromBuilder','types','addPlan','own'].forEach(k=>delete r[k]);const i=S.routines.findIndex(x=>x.id===r.id);if(i>=0)S.routines[i]=r;else S.routines.push(r);save();closeSheet();render();if(start&&r.items.length)startSession(r.id)},
 edSaveStart:()=>ACTS.edSave(null,null,null,true),
 pickAll:()=>{PICK.types=null;const ed=EDIT;refreshSheet();EDIT=ed},
 build:()=>{BLD=bldNew();openSheet(builderHtml)},
 bSet:a=>{const [f,v]=a.split('|');BLD[f]=f==='minutes'?+v:v;refreshSheet()},
 bEq:t=>{const T=new Set(BLD.types);T.has(t)?T.delete(t):T.add(t);BLD.types=[...T];refreshSheet()},
 bNone:()=>{BLD.types=[];refreshSheet()},
 bMine:()=>{BLD.types=[...ownedTypes()].filter(t=>t!=='mat');refreshSheet()},
 bBuild:()=>{const b=BLD;const out=bldItems(b);EDIT={id:'R'+uid(),name:out.name,kind:b.focus==='mobility'?'stretch':'workout',items:out.items,isNew:true,fromBuilder:true,own:b.focus==='own',types:b.types,addPlan:false};openSheet(editorHtml)},
 obFinishBuild:()=>{ACTS.obFinish();BLD=bldNew();openSheet(builderHtml)},
 gen:()=>{const p={goal:$('#g_goal').value,exp:$('#g_exp').value,days:+$('#g_days').value,minutes:+$('#g_min').value};S.profile={...S.profile,...p};save();const out=generatePlan(p);window._gen=out;
   $('#genout').innerHTML=`<div style="margin-top:14px">${out.routines.map((r,k)=>`<div class="item"><b>${esc(r.name)}</b> <span class="small mute">· about ${out.est[k]} min with cooldown</span><ol class="small" style="margin:6px 0;padding-left:20px">${r.items.map(i=>`<li>${esc(EX[i.ex].name)}: ${esc(itemTargetText(i))}</li>`).join('')}</ol></div>`).join('')}<p class="small mute">Rotate ${out.routines.map(r=>r.name.slice(-1)).join(', ')} through the week, ${p.days} days a week, a day or two apart.${S.paused.includes('squat')?' Squat ladder is paused for your knee, so knee work uses glute bridge variations.':''}</p><button class="btn hot" data-act="usePlan">Use this plan</button></div>`},
 usePlan:()=>{const out=window._gen;if(!out)return;S.routines.push(...out.routines);S.plan.rotation=out.routines.map(r=>r.id);save();VIEW='today';render();window.scrollTo(0,0)},
 libt:k=>{LIBF[k]=!LIBF[k];render()},
 editEq:id=>{EQEDIT=id?clone(S.equipment.find(q=>q.id===id)):{id:'q'+uid(),type:'band',name:'',mode:'bands',bands:[],_new:true};openSheet(()=>eqHtml(EQEDIT))},
 delEq:(id,b)=>{if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Tap again to remove';return}S.equipment=S.equipment.filter(q=>q.id!==id);_fr=null;save();render()},
 eqSave:()=>{readEqForm();const q=EQEDIT;delete q._new;const i=S.equipment.findIndex(x=>x.id===q.id);if(i>=0)S.equipment[i]=q;else S.equipment.push(q);_fr=null;save();closeSheet();render()},
 export:async()=>{const data=JSON.stringify(S,null,1);const name=`home-strength-${iso()}.json`;{try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'application/json'}));a.download=name;document.body.appendChild(a);a.click();a.remove()}catch(e){}}
   $('#exportout').innerHTML=`<p class="small">If no file appeared, copy this text and save it as a .json file.</p><textarea readonly aria-label="Exported data">${esc(data)}</textarea>`},
 reset:(a,b)=>{if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Tap again: erase everything';return}const del=[...(S.deleted||[]),...S.sessions.map(s=>s.id)];const months=[...new Set(S.sessions.map(s=>s.date.slice(0,7)))];S=defaultState();S.deleted=del;S.disclaimerOk=true;DRAFT=null;saveDraft();save(months);render()},
 delSession:(id,b)=>{if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Tap again to delete';return}const s=S.sessions.find(x=>x.id===id);S.sessions=S.sessions.filter(x=>x.id!==id);S.deleted=[...(S.deleted||[]),id];save(s?[s.date.slice(0,7)]:[]);render()},
 // player
 plExit:()=>{saveDraft();closePlayer()},
 plSkip:()=>{const d=DRAFT;const st=d.steps[d.pos];d.items[st.it].skipped=true;clearInterval(RESTT);advance()},
 plSwap:()=>{PICK={q:'',for:null,swapPlayer:true};openSheet(pickerHtml)},
 plBack:()=>{DRAFT.phase='set';DRAFT.pos=Math.max(0,DRAFT.steps.length-1);initCur();renderPlayer()},
 wUp:()=>{const d=DRAFT;const e=EX[d.items[d.steps[d.pos].it].ex];const ws=weightsFor(e);d.cur.w=d.cur.w?(nextW(e,d.cur.w)??d.cur.w):ws[0];saveDraft();renderPlayer()},
 wDn:()=>{const d=DRAFT;const e=EX[d.items[d.steps[d.pos].it].ex];d.cur.w=d.cur.w?(prevW(e,d.cur.w)??d.cur.w):weightsFor(e)[0];saveDraft();renderPlayer()},
 rUp:()=>{DRAFT.cur.reps++;renderPlayer()},
 rDn:()=>{DRAFT.cur.reps=Math.max(0,DRAFT.cur.reps-1);renderPlayer()},
 rir:v=>{DRAFT.cur.rir=+v;renderPlayer()},
 timerGo:()=>{DRAFT.timerStart=Date.now();cue('start');renderPlayer();tickTimer()},
 sound:()=>{S.profile.sound=!soundOn();save();if(soundOn())cue('switch');if(!$('#player').hidden)renderPlayer();else render()},
 timerStop:()=>{const d=DRAFT;d.timerDone=Math.floor((Date.now()-d.timerStart)/1000);d.timerStart=null;clearInterval(TIMER);renderPlayer()},
 setDone:()=>logSet(),
 rest15:()=>{DRAFT.restEnd+=15000;saveDraft()},
 restSkip:()=>{clearInterval(RESTT);advance()},
 finish:()=>finishSession(),
 painOpen:()=>openSheet(painHtml),
 pj:k=>{DRAFT.cur._p.joint=k;refreshSheet()},
 pk:k=>{DRAFT.cur._p.kind=k;refreshSheet()},
 pr:(r,b)=>{const p=DRAFT.cur._p;p.red=b.checked?[...p.red,r]:p.red.filter(x=>x!==r)},
 painSave:()=>{const d=DRAFT;const item=d.items[d.steps[d.pos].it];const p=d.cur._p;d.cur.pain={joint:p.joint,kind:p.kind};logPain({joint:p.joint,kind:p.kind,red:p.red,ex:item.ex});delete d.cur._p;closeSheet();
   if(p.kind==='sharp'){item.stopped=true;item.sets_log.push({w:d.cur.w,reps:item.unit==='secs'?null:0,secs:item.unit==='secs'?0:null,rir:null,pain:{joint:p.joint,kind:'sharp'}});d.items.forEach(x=>{if(x!==item&&!x.sets_log.length&&!isSafe(EX[x.ex])){const sw=swapFor(x.ex);if(sw&&sw!==x.ex){x.orig=x.ex;x.ex=sw;x.t=target(x)}else x.skipped=true}});saveDraft();advance()}else{saveDraft();renderPlayer()}}
};
function edRead(){
  if(!EDIT)return;const n=$('#ed_name');if(n)EDIT.name=n.value.trim()||'My routine';const pl=$('#ed_plan');if(pl)EDIT.addPlan=pl.checked;const s=$('#ed_stretch');if(s)EDIT.kind=s.checked?'stretch':'workout';
  document.querySelectorAll('[data-ed]').forEach(el=>{const [k,f]=el.dataset.ed.split('|');const it=EDIT.items[+k];if(!it)return;let v=el.value;
    if(f==='w')it.w=v===''?null:+v;else if(f==='unit')it.unit=v;else if(f==='side')it.side=v==='1';else it[f]=Math.max(f==='rest'?0:1,+v||0)});
  EDIT.items.forEach(i=>{if(i.max<i.min)i.max=i.min});
}
document.addEventListener('input',ev=>{
  const t=ev.target;
  if(t.id==='libq'){LIBF.q=t.value;const pos=t.selectionStart;render();const n=$('#libq');n.focus();try{n.setSelectionRange(pos,pos)}catch(e){}}
  if(t.id==='pickq'){PICK.q=t.value;const ed=EDIT;refreshSheet();EDIT=ed;const n=$('#pickq');n.focus();try{n.setSelectionRange(t.value.length,t.value.length)}catch(e){}}
});
document.addEventListener('change',ev=>{
  const t=ev.target;
  if(t.id==='libpattern'){LIBF.pattern=t.value;render()}
  if(t.id==='libmuscle'){LIBF.muscle=t.value;render()}
  if(t.id==='liblevel'){LIBF.level=t.value;render()}
  if(t.id==='progex'){PROGEX=t.value;render()}
  if(t.id==='pf_name'){S.profile.name=t.value.trim();save()}
  if(t.dataset.bind==='cooldown'){S.plan.cooldown=t.checked;save()}
  if(t.id==='eq_type'||t.id==='eq_mode'){readEqForm();if(t.id==='eq_type'){const q=EQEDIT;q.mode=EQT[q.type]?.load?'fixed':EQT[q.type]?.bands?'bands':'none'}refreshSheet()}
  if(t.dataset.ob){readOB()}
  if(t.id==='importf'&&t.files[0]){const r=new FileReader();r.onload=()=>{try{const d=JSON.parse(r.result);if(!d||!Array.isArray(d.sessions)||!Array.isArray(d.equipment))throw 0;const months=new Set([...S.sessions,...d.sessions].map(s=>s.date.slice(0,7)));S=migrate({...defaultState(),...d});S.profile.onboarded=true;S.disclaimerOk=true;save([...months]);render();$('#exportout').innerHTML='<p class="note go">Imported.</p>'}catch(e){$('#exportout').innerHTML='<p class="note bad">That file is not a Home Strength export.</p>'}};r.readAsText(t.files[0])}
});

window.HS_TEST={EX,LADDERS};
upgradeRotation();
render();
if(DRAFT&&DRAFT.phase==='rest'){DRAFT.phase='set';DRAFT.pos++;initCur()}
if('serviceWorker' in navigator&&location.protocol==='https:'){navigator.serviceWorker.register('sw.js').catch(()=>{})}
}
