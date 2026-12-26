// Drill library. Each drill belongs to one area and can be done at one or more venues.
// score: how the drill is scored (null = reps only). lowerBetter flips the trend direction.
// retired: kept so old logs still display, but never scheduled again.
// Drills marked TPI are adapted from the Titleist Performance Institute library (mytpi.com/exercises).

const AREAS = {
  tee:      { name: 'Off the tee',        short: 'Tee',      color: 'var(--c-tee)' },
  approach: { name: 'Approach & contact', short: 'Approach', color: 'var(--c-approach)' },
  short:    { name: 'Short game',         short: 'Short',    color: 'var(--c-short)' },
  putt:     { name: 'Putting',            short: 'Putting',  color: 'var(--c-putt)' },
};

const VENUES = {
  home:      { name: 'Home',            areas: ['putt', 'short', 'approach', 'tee'], fullSwing: false },
  shortgame: { name: 'Short-game area', areas: ['putt', 'short'],                    fullSwing: false },
  range:     { name: 'Range',           areas: ['tee', 'approach', 'short'],         fullSwing: true },
  sim:       { name: 'Simulator',       areas: ['tee', 'approach', 'short'],         fullSwing: true },
  course:    { name: 'Round (course or sim)', areas: [],                             fullSwing: true },
  rest:      { name: 'Rest',            areas: [],                                   fullSwing: false },
};

// Mirrors the Fitbod plan: lifts A-D, walk + mobility, mobility only, rest.
const BODY = {
  liftA:    { name: 'Lift A: heavy lower + core',     short: 'Lift A', lift: true },
  liftB:    { name: 'Lift B: upper + rotational',     short: 'Lift B', lift: true },
  liftC:    { name: 'Lift C: power + single-leg',     short: 'Lift C', lift: true },
  liftD:    { name: 'Lift D (optional, from Mar 2027)', short: 'Lift D', lift: true },
  walkmob:  { name: 'Walk + 25 min mobility',         short: 'Walk + mob', lift: false },
  mobility: { name: '25 min mobility, no lift',       short: 'Mobility', lift: false },
  rest:     { name: 'Rest (12 min daily mobility)',   short: 'Rest', lift: false },
};

// Fitbod plan phases, re-dated for a Dec 27, 2026 start. Weeks run Monday to Sunday.
// deloadEvery: which week number is a deload (default every 4th).
const PHASES = [
  { name: 'Foundation',          start: '2026-12-28', end: '2027-02-21' },
  { name: 'Strength',            start: '2027-03-01', end: '2027-04-25' },
  { name: 'Power',               start: '2027-05-03', end: '2027-06-13' },
  { name: 'In-season',           start: '2027-06-21', end: '2027-10-10', note: '2-3 lifts a week', deloadEvery: 6 },
  { name: 'Review',              start: '2027-10-11', end: '2027-10-24', note: 'retest, easy lifting' },
  { name: 'Off-season strength', start: '2027-10-25', end: '2027-12-26' },
];

// Lift D (optional Friday accessories) starts with Phase 2.
const LIFT_D_START = '2027-03-01';

const DRILLS = [
  // Putting
  { id: 'p-gate', area: 'putt', venues: ['home', 'shortgame'], name: 'Gate drill (start line)',
    how: 'Two tees just wider than the ball, 12 in in front of it, on a straight 4 ft putt. Hit 10. Count putts that pass through the gate and go in.',
    score: { label: 'makes', max: 10 } },
  { id: 'p-circle', area: 'putt', venues: ['home', 'shortgame'], name: 'Circle drill 3-4-5 ft',
    how: '6 balls around the hole at 3 ft, then 4 ft, then 5 ft. A miss sends you back to the start of that ring. Count total makes before time runs out.',
    score: { label: 'makes', max: 18 } },
  { id: 'p-streak', area: 'putt', venues: ['home', 'shortgame'], name: 'Pressure 3-footers', retired: true,
    how: 'Full routine on every putt. Goal is 25 in a row from 3 ft. Restart on a miss. Record your longest streak.',
    score: { label: 'longest streak', max: 25 } },
  { id: 'p-matspeed', area: 'putt', venues: ['home'], name: 'Mat speed control',
    how: 'From the far end of the mat, putt 10 balls that would finish no more than 17 in past the cup (use a coin as a marker). Count balls that hold the zone.',
    score: { label: 'in zone', max: 10 } },
  { id: 'p-lag', area: 'putt', venues: ['shortgame'], name: 'Lag ladder 20-30-40 ft', retired: true,
    how: '3 balls each from 20, 30 and 40 ft. Count balls that finish inside a putter length. Two-putt any that miss.',
    score: { label: 'inside 3 ft', max: 9 } },
  { id: 'p-par18', area: 'putt', venues: ['shortgame'], name: 'Par 18',
    how: '9 holes on the practice green, random lengths 5 to 40 ft, hole everything out. Par is 2 per hole. Record total putts.',
    score: { label: 'putts', max: 27, lowerBetter: true } },
  { id: 'p-king', area: 'putt', venues: ['home', 'shortgame'], name: '5-foot King (TPI)',
    how: 'Four tees around the hole at 5 ft. Full routine on every putt, rotating tees, until you miss. Putts 1-5 score 1 point each, 6-10 two, 11-15 three, 16-20 four, 21 on five. Record points. Replaces pressure 3-footers: 5 ft is where an 11 loses the most strokes to a 1 or 2.',
    score: { label: 'points', max: 99 } },
  { id: 'p-ladder6', area: 'putt', venues: ['shortgame'], name: '6-foot speed ladder (TPI)',
    how: 'One ball each at 6, 12, 18, 24, 30, 36 and 42 ft, club laid 3 ft past the hole. A putt counts if it holes or finishes past the hole but short of the club. Count good putts. Trains the die-it-past speed that makes 3-putts rare.',
    score: { label: 'in zone', max: 7 } },
  { id: 'p-facegate', area: 'putt', venues: ['home', 'shortgame'], name: 'Putter gates, centre strike (TPI)',
    how: 'Two tees just wider than your putter head, ball centred between them. 10 putts of 10 ft without touching either tee. Centred strikes make speed predictable. Count clean strokes.',
    score: { label: 'clean', max: 10 } },
  { id: 'p-read', area: 'putt', venues: ['shortgame'], name: 'Read and gate the apex (TPI)',
    how: 'Pick a breaking 10 to 15 ft putt. Read it TPI style: two coins 3 ft either side of the hole to see which is higher, a look from halfway for slope, then from behind the ball. Put a two-tee gate where you think the break peaks and putt. 10 putts from different spots. Count balls through the gate.',
    score: { label: 'through gate', max: 10 } },

  // Short game
  { id: 's-towel', area: 'short', venues: ['home', 'shortgame'], name: 'Landing-spot towel',
    how: 'Put a hand towel 3 paces onto the green (or in the yard). Chip 10 balls with one club and count those that land on the towel.',
    score: { label: 'on towel', max: 10 } },
  { id: 's-basket', area: 'short', venues: ['home'], name: 'Chip to basket',
    how: 'Foam or real balls into a laundry basket 5 to 10 yd away, changing distance every 5 balls. Feet narrow, weight left, quiet hands. 20 balls.',
    score: { label: 'in basket', max: 20 } },
  { id: 's-updown', area: 'short', venues: ['shortgame'], name: 'Up-and-down 9',
    how: '9 balls from different lies: fringe, light rough, thick rough, uphill, downhill, bunker. Play each and hole out. Count saves.',
    score: { label: 'saves', max: 9 } },
  { id: 's-traj', area: 'short', venues: ['shortgame'], name: 'One club, three flights',
    how: 'With your 56, hit 5 low, 5 stock and 5 high pitches to the same flag 20 yd away. Count balls finishing inside 6 ft.',
    score: { label: 'inside 6 ft', max: 15 } },
  { id: 's-bunker', area: 'short', venues: ['shortgame'], name: 'Bunker line drill',
    how: 'Draw a line in the sand. 10 swings without a ball, then 10 with a ball just ahead of the line. Count shots where the club enters at or just behind the line and the ball gets out.',
    score: { label: 'clean', max: 10 } },
  { id: 's-ladder', area: 'short', venues: ['range', 'sim'], name: 'Wedge ladder 30-45-60-75',
    how: '3 balls each at 30, 45, 60 and 75 yd carry. Count shots within 5 yd of the number (use the sim readout or a range flag).',
    score: { label: 'within 5 yd', max: 12 } },
  { id: 's-ladderchip', area: 'short', venues: ['shortgame'], name: 'Chipping ladder 4-14 yd (TPI)',
    how: 'From about 20 yd out, set markers at 4, 6, 8, 10, 12 and 14 yd. Land the first chip short of 4 yd, the next in the 4-6 zone, and so on out past 12. Move up only when the ball lands in the zone. Count zones cleared in 15 balls.',
    score: { label: 'zones', max: 6 } },
  { id: 's-pitchbank', area: 'short', venues: ['shortgame'], name: 'Pitch Bank (TPI)',
    how: 'Start with $100. Hit 10 different shots around the green (chips, pitches, a bunker shot, a tough lie). Each ball costs a dollar per foot it finishes from the hole. Record what is left in the bank.',
    score: { label: 'dollars left', max: 100 } },
  { id: 's-hydro', area: 'short', venues: ['home'], name: 'Hydroplane channel chips (TPI)',
    how: 'Four water bottles make a channel about 18 in long and 6 in wide with the ball in the middle. 15 chips off the mat or grass without touching a bottle. Keeps the chipping stroke on plane and the low point steady. Count clean chips.',
    score: { label: 'clean', max: 15 } },

  // Off the tee
  { id: 't-corridor', area: 'tee', venues: ['range', 'sim'], name: 'Fairway corridor',
    how: 'Pick two targets 30 yd apart as the fairway edges. 14 drivers, full pre-shot routine, new target each ball. Count fairways and note how many miss right.',
    score: { label: 'fairways', max: 14 } },
  { id: 't-path', area: 'tee', venues: ['sim', 'range'], name: 'Fix the right miss',
    how: 'On the sim, hit 5 drivers and read club path and face-to-path. Open face to an out-to-in path means a slice: set a headcover just outside the ball. Face open to an in-to-out path means a push: move it inside. Hit 10 more and count shots that start on line without touching the headcover.',
    score: { label: 'on line', max: 10 } },
  { id: 't-gate', area: 'tee', venues: ['range', 'sim'], name: 'Start-line gate',
    how: 'Two alignment sticks 1 yd apart, 5 yd in front of the ball on your target line. 10 drivers. Count balls that start through the gate.',
    score: { label: 'through gate', max: 10 } },
  { id: 't-mirror', area: 'tee', venues: ['home'], name: 'Slow-motion driver reps',
    how: 'No ball. 20 reps at half speed in front of a mirror or phone camera. Set up with about 60 percent of your pressure on the trail foot and keep it there at the top (TPI: Finish Where You Started with Driver), so you turn instead of sway. Stop at hip height on the way down and check the clubface matches your spine angle. Film reps 1 and 20.',
    score: null },
  { id: 't-speed', area: 'tee', venues: ['sim'], name: '3-strike speed drill (TPI)',
    how: 'After the warm-up only. Hit 3 easy drivers and note cruising clubhead speed. Then swing hard, and keep trying to beat your last number; three swings that fail to beat it ends the drill. Cap it at 15 hard swings and skip it if your back is sore or Lift A was yesterday. Record your best clubhead speed.',
    score: { label: 'best mph', max: 140 } },

  // Approach and contact
  { id: 'a-line', area: 'approach', venues: ['range', 'sim'], name: 'Towel strike drill',
    how: 'Lay a towel 4 in behind the ball. Hit 10 seven-irons without touching the towel. Count clean strikes. This is the main fix for fat shots.',
    score: { label: 'clean', max: 10 } },
  { id: 'a-disp', area: 'approach', venues: ['sim', 'range'], name: '7-iron dispersion',
    how: '10 seven-irons at a 170 yd target. Count shots within 7 yd of target carry and 10 yd of the line. Write how many missed left.',
    score: { label: 'on target', max: 10 } },
  { id: 'a-feet', area: 'approach', venues: ['range', 'sim'], name: 'Feet-together irons',
    how: 'Feet touching, three-quarter swings with an 8-iron. 10 balls. Balance and centered contact matter, distance does not. Count solid strikes.',
    score: { label: 'solid', max: 10 } },
  { id: 'a-combine', area: 'approach', venues: ['sim'], name: 'Random approach combine',
    how: 'Sim practice mode: 9 shots at random targets from 80 to 180 yd, new club every ball, full routine. Count shots finishing within 10 percent of the distance.',
    score: { label: 'within 10%', max: 9 } },
  { id: 'a-lowpoint', area: 'approach', venues: ['home'], name: 'Low-point line (no ball)',
    how: 'Put a strip of tape on your mat or a line on a towel. 20 swings with a 7-iron; the brush mark must start on or ahead of the line. Count good reps.',
    score: { label: 'ahead of line', max: 20 } },
  { id: 'a-pump', area: 'approach', venues: ['home'], name: 'Pump and hold impact',
    how: 'No ball. 20 reps: swing to the top, pump down to impact and hold 3 seconds with hands ahead of the clubhead and about 70 percent of your weight on the lead foot.',
    score: null },
  { id: 'a-hithold', area: 'approach', venues: ['range', 'sim'], name: 'Hit and hold (TPI)',
    how: '8-iron, short backswing, full wrist hinge. Keep the hands ahead of the clubhead through impact to a short, held finish. 10 balls. Count ball-first strikes (on the sim, shots that read as solid with no heavy contact). Fixes fat shots caused by an early release.',
    score: { label: 'ball first', max: 10 } },
  { id: 'a-wall', area: 'approach', venues: ['home'], name: 'Butt-to-wall posture reps (TPI)',
    how: 'No ball. Set up with your backside just touching a wall. 15 slow swings to waist high each way, keeping contact through the downswing so you do not stand up into the ball (early extension, a common cause of fat and left-missed irons). Film one from the side.',
    score: null },
];

const BLOCK_EXTRAS = {
  warmup: { name: 'Warm-up', how: 'Your 12-min daily mobility routine from the Fitbod plan, then 5 pelvic tilts each way in golf posture and 8 Hip Twisters each way (TPI), then 10 easy wedges building up to 7-iron. Protects your back on full-swing days.' },
  course: { name: 'Play and log the round', how: 'Course or sim, 9 or 18. Track per hole on the card: fairway (hit, left, right), green in regulation, putts, penalty strokes, up-and-down tries and saves. Enter it in the Log tab afterwards and pick Course or Simulator.' },
  rest:   { name: 'No golf today', how: 'Day off. The 12-min daily mobility from the Fitbod plan is optional. Rest is part of the plan, especially if your back is sore.' },
};
