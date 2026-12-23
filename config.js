// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is Tea Valley a strategy game people play twice, that still teaches marginal product, the shutdown choice, entry and exit, and land rent through play?
// Date: 2026-12-18
// Every tuning value lives here, each with value, min, max and step. The game reads them live
// through tune.<name> (index.html); engine.js reads the same values, and evidence/sim.js plays
// the engine thousands of times to check the balance and the economics they make.
window.CONFIG = {
  seed: 1, // the valley when no code is given (?code= or ?seed= in the address overrides it)
  volume: { value: 0.5, min: 0, max: 1, step: 0.05 },
  ambience: { value: 0.35, min: 0, max: 1, step: 0.05 }, // the quiet bed under everything, share of volume

  // ---- Length --------------------------------------------------------------------------------
  seasons: { value: 20, min: 8, max: 30, step: 1 },          // seasons in a game (chosen from evidence/sim.js)
  quietStart: { value: 3, min: 0, max: 6, step: 1 },         // the first cards drawn are always fair weather
  bigGap: { value: 4, min: 1, max: 6, step: 1 },             // a craze and a slump are at least this many cards apart
  lateSlump: { value: 11, min: 0, max: 30, step: 1 },      // one slump always falls on this season or later, when the valley is crowded (0: anywhere)

  // ---- Pickers and land ----------------------------------------------------------------------
  wage: { value: 20, min: 5, max: 40, step: 1 },             // coins per picker per season
  wageRise: { value: 4, min: 0, max: 12, step: 1 },          // what the wage card adds, for the rest of the game
  maxPickers: { value: 5, min: 3, max: 5, step: 1 },         // picker slots on a terrace
  startPurse: { value: 80, min: 0, max: 300, step: 10 },     // your coins at the start
  leaseSeasons: { value: 4, min: 2, max: 8, step: 1 },       // a lease runs this many seasons
  leaseR: { value: 30, min: 0, max: 80, step: 2 },           // asking lease, riverside, coins a season
  leaseV: { value: 20, min: 0, max: 60, step: 2 },           // asking lease, valley floor
  leaseH: { value: 14, min: 0, max: 40, step: 2 },           // asking lease, hillside
  bidStep: { value: 2, min: 1, max: 10, step: 1 },           // leases and offers move in these steps
  leaseShare: { value: 0.5, min: 0, max: 1, step: 0.05 },   // landlords ask this share of what land earns before the lease, at this season's price
  leaseDrift: { value: 0.5, min: 0, max: 1, step: 0.05 },    // and move their asking lease this far toward it each season

  // ---- The market ----------------------------------------------------------------------------
  // Price this season = demand level - (baskets the valley brought last season) / basketsPerCoin,
  // rounded, kept between priceMin and priceMax. One grower's tea is a small share of the whole.
  demandBase: { value: 9, min: 4, max: 24, step: 0.5 },
  basketsPerCoin: { value: 250, min: 20, max: 600, step: 5 },
  supplyDrift: { value: 0.5, min: 0.1, max: 1, step: 0.05 },  // the market weighs last season's harvest this much against older ones
  openingBaskets: { value: 200, min: 0, max: 1500, step: 10 }, // what "last season" brought before season 1
  priceMin: { value: 2, min: 1, max: 3, step: 1 }, // 2: in the deepest slump riverside's first picker still pays
  priceMax: { value: 12, min: 8, max: 15, step: 1 },
  crazeShift: { value: 4, min: 1, max: 10, step: 0.5 },      // the tea craze raises demand this much
  crazeSeasons: { value: 3, min: 1, max: 6, step: 1 },
  slumpShift: { value: 3, min: 1, max: 10, step: 0.5 },      // the slump lowers demand at least this much
  slumpPrice: { value: 2, min: 2, max: 6, step: 1 },          // and deeper when needed, so its first season the price is at most this (0: no floor)
  slumpSeasons: { value: 3, min: 1, max: 6, step: 1 },

  // ---- Newcomers -----------------------------------------------------------------------------
  caravanPer: { value: 40, min: 10, max: 200, step: 5 },     // one more caravan for every this many coins the best free land would keep
  maxCaravans: { value: 3, min: 1, max: 5, step: 1 },        // caravans that set out in one season at most
  roadCaravans: { value: 3, min: 1, max: 5, step: 1 },       // caravans the new road brings at once
  roadSeasons: { value: 1, min: 1, max: 3, step: 1 },        // seasons a caravan is on the road before it settles
  avgWindow: { value: 6, min: 2, max: 12, step: 1 },         // seasons of prices a grower remembers
  returnSeasons: { value: 4, min: 1, max: 20, step: 1 },     // a grower who left may try again after this many seasons
  returnPurse: { value: 0.6, min: 0, max: 2, step: 0.05 },   // with this share of the coins it first came with

  // ---- Improvements: a fixed cost, paid once, that stays with the land. When the lease ends the
  // landlord asks leaseShare of what it adds, so it pays you only for the rest of the lease you build it in.
  irrCost: { value: 90, min: 0, max: 200, step: 5 },         // irrigation: every picker here brings one more basket
  shedCost: { value: 110, min: 0, max: 200, step: 5 },        // drying shed: every basket here fetches one coin more
  trackCost: { value: 70, min: 0, max: 200, step: 5 },       // mule track: every picker here costs less
  trackSave: { value: 5, min: 1, max: 15, step: 1 },

  // ---- Motion and feel (seconds) -------------------------------------------------------------
  pieceTravel: { value: 0.5, min: 0.15, max: 1.5, step: 0.05 }, // a picker's lift, travel and settle
  rivalBeat: { value: 1.15, min: 0.3, max: 3, step: 0.05 },     // each rival move gets this long on stage
  caravanRoll: { value: 1.4, min: 0.4, max: 4, step: 0.1 },
  cardFlip: { value: 0.6, min: 0.2, max: 2, step: 0.05 },
  ledgerSlide: { value: 0.4, min: 0.1, max: 1.5, step: 0.05 },
  holdToRun: { value: 0.55, min: 0.2, max: 2, step: 0.05 },     // hold the bell this long to run quiet seasons
  fastBeat: { value: 0.35, min: 0.1, max: 1, step: 0.05 },      // a season's beats while the bell is held
};

// Baskets each picker brings in, first picker first. Each one added brings fewer, and the last
// ones on any land bring little: a full terrace pays only at a high price.
window.YIELDS = {
  R: [14, 10, 7, 4, 1], // riverside
  V: [9, 7, 4, 2, 0],   // valley floor: at the floor price of 2 its first picker (18) no longer covers the wage of 20
  H: [7, 4, 2, 0, 0],   // hillside: a fourth picker only gets in the way
};
window.LAND_NAMES = { R: 'Riverside', V: 'Valley floor', H: 'Hillside' };
window.TILE_NAMES = {
  R: ['Heron Bend', 'Willow Ford', 'Otter Bank', 'Kingfisher Reach', 'Reed Cove', 'Lantern Pool', 'Stone Ford', 'Carp Shallows', 'Mossy Bank', 'Dragonfly Eddy', 'Frog Ford', 'Silver Run', 'Duck Reach', 'Mill Race'],
  V: ['Plum Flat', 'Swallow Field', 'Lower Meadow', 'Cedar Lawn', 'Mill Meadow', 'Bamboo Flat', 'Lark Meadow', 'Orchard Flat', 'Long Field', 'Quiet Field', 'Bell Field', 'Sunny Flat', 'Hare Field', 'Clover Flat', 'Wren Meadow', 'Stile Field', 'Poppy Flat', 'Barley Lawn', 'Sparrow Flat', 'Cricket Field', 'Moth Meadow', 'Kite Field', 'Oak Lawn', 'Daisy Flat', 'Wide Field', 'Pond Meadow', 'Ash Lawn', 'Fern Flat'],
  H: { first: ['Cloud', 'Pine', 'Goat', 'Wind', 'Crane', 'Fox', 'Mist', 'Bracken', 'Hawk', 'Thistle', 'Moon', 'Frost', 'Ember', 'Juniper', 'Owl', 'Larch', 'Raven', 'Snow'],
       second: ['Ledge', 'Step', 'Rise', 'Brow', 'Shelf', 'Slope', 'Crag', 'Terrace'] },
};
// Each grower's colour: light, base, dark.
window.COLOURS = {
  red: ['#f08a62', '#c4462b', '#7a2212'], blue: ['#7d9ee2', '#3d5fac', '#1f3670'],
  plum: ['#c07fb8', '#87437f', '#4c1d47'], ivory: ['#fffbef', '#e3d8bd', '#9d8e6e'],
  teal: ['#6fd0c6', '#2f8f8a', '#15504d'], gold: ['#f9d673', '#d9a12a', '#8f600c'],
  rust: ['#f5a865', '#d9772b', '#8a4310'], slate: ['#9fadba', '#5d6b78', '#2f3942'],
  sky: ['#b3e0f5', '#6fb3d9', '#2f6f94'], coral: ['#ffc2c9', '#e88c9a', '#a24a5a'],
  jade: ['#8fdcaa', '#3e9e62', '#1c5a33'], umber: ['#a98262', '#6b4a2f', '#3a2614'],
  lilac: ['#d2c9f5', '#9b8fd0', '#5a4f8f'], ash: ['#7d7d7d', '#3f3f42', '#1a1a1c'],
};

// How each temperament bets on the future. Every rival shares a competent core: it sends a picker
// only while her baskets beat her wage, and it values land by what it would earn there.
//   forecast: careful = the lower of this price and the remembered average; bold = this price plus
//             its last rise; river and steady = halfway between; patient = the remembered average.
//   margin:   what a season on new land must keep, at the forecast, before it claims.
//   bid:      the share of a season's takings-less-wages it will offer as lease for contested land.
//   lands:    the land it will lease.  maxTiles: most terraces held.  buffer: coins kept back.
//   enter:    what free land must keep, at the forecast, before its caravan sets out.
//   slumpOnly: comes, and claims, only when the price is at or below the remembered average.
window.TEMPERS = {
  careful: { word: 'careful', forecast: 'low', margin: 20, bid: 0.7, lands: 'RV', maxTiles: 5, buffer: 40, enter: 25, claims: 1, renew: 0, build: 1.5 },
  bold:    { word: 'bold', forecast: 'trend', margin: 0, bid: 0.95, lands: 'RVH', maxTiles: 7, buffer: 0, enter: 45, claims: 2, renew: -10, build: 1.0 },
  river:   { word: 'river-loving', forecast: 'mid', margin: 5, bid: 1.0, lands: 'RV', maxTiles: 5, buffer: 30, enter: 10, claims: 1, renew: 0, build: 1.1, love: 'R' },
  patient: { word: 'patient', forecast: 'avg', margin: 5, bid: 0.85, lands: 'RVH', maxTiles: 5, buffer: 30, enter: 5, claims: 1, renew: 0, build: 1.3, slumpOnly: true },
  // margins raised in iteration 8, careful 10 to 20 and steady 5 to 15: Indigo and Teal, settled on riverside from season 1,
  // finished first in 44% and 45% of valleys and a skilled player in about a quarter; now a reader of the valley wins about half (evidence/sim-balance.txt)
  steady:  { word: 'steady', forecast: 'mid', margin: 15, bid: 0.8, lands: 'RVH', maxTiles: 4, buffer: 30, enter: 5, claims: 1, renew: 0, build: 1.3 },
};

// The growers. You are red. Rivals arrive in this order when the land pays them to.
// line: what each says when things go well, badly, or when they leave or go bust.
window.GROWERS = [
  { id: 'you', name: 'You', colour: 'red', you: true, face: 0 },
  { id: 'indigo', name: 'Indigo', colour: 'blue', temper: 'careful', purse: 160, start: 2, face: 1,
    up: 'Slow and dry. As planned.', down: 'I did say the price would fall.', out: 'The numbers stopped adding up.' },
  { id: 'teal', name: 'Teal', colour: 'teal', temper: 'steady', purse: 90, start: 1, face: 6,
    up: 'Not bad at all.', down: 'Could be worse.', out: 'Teal is moving on.' },
  { id: 'jade', name: 'Jade', colour: 'jade', temper: 'river', purse: 140, face: 2,
    up: 'The river provides.', down: 'Even the river has bad years.', out: 'I will miss the water.' },
  { id: 'saffron', name: 'Saffron', colour: 'gold', temper: 'bold', purse: 70, face: 3,
    up: 'Up is the only direction.', down: 'A small setback before the big one.', out: 'Bust. The hills looked so golden.' },
  { id: 'plum', name: 'Plum', colour: 'plum', temper: 'steady', purse: 80, face: 4,
    up: 'Good tea, fair price.', down: 'Tighten the belt.', out: 'Back to the city, then.' },
  { id: 'umber', name: 'Umber', colour: 'umber', temper: 'patient', purse: 160, face: 5,
    up: 'Bought low. Waiting paid.', down: 'Patience costs a little.', out: 'Even patience runs out.' },
  { id: 'rust', name: 'Rust', colour: 'rust', temper: 'bold', purse: 60, face: 7,
    up: 'More hills! More pickers!', down: 'Next season, surely.', out: 'Bust. Who knew hills were steep?' },
  { id: 'lilac', name: 'Lilac', colour: 'lilac', temper: 'river', purse: 110, face: 8,
    up: 'Riverside never disappoints.', down: 'The river is sulking.', out: 'Off to a wetter valley.' },
  { id: 'ivory', name: 'Ivory', colour: 'ivory', temper: 'careful', purse: 120, face: 9,
    up: 'Modest, sensible, profitable.', down: 'This is why I keep savings.', out: 'Prudence says leave.' },
  { id: 'sky', name: 'Sky', colour: 'sky', temper: 'steady', purse: 70, face: 10,
    up: 'Clear skies.', down: 'A cloudy season.', out: 'Sky drifts away.' },
  { id: 'slate', name: 'Slate', colour: 'slate', temper: 'patient', purse: 150, face: 11,
    up: 'Cheap land, dear tea. Lovely.', down: 'I can wait.', out: 'Slate has waited long enough.' },
  { id: 'coral', name: 'Coral', colour: 'coral', temper: 'bold', purse: 60, face: 12,
    up: 'Told you the boom was real.', down: 'Booms have dips.', out: 'Bust! Every slope, every lease.' },
  { id: 'ash', name: 'Ash', colour: 'ash', temper: 'steady', purse: 70, face: 13,
    up: 'Steady does it.', down: 'Hm.', out: 'Ash packs the cart.' },
];

// The season deck: one card a season, the drawn ones kept face up so you can count what is left.
window.DECK = [
  { kind: 'fair', title: 'Fair weather', line: 'Nothing new.', n: 12 },
  { kind: 'craze', title: 'Tea craze', line: 'The city wants tea.', n: 2 },
  { kind: 'slump', title: 'Slump', line: 'Tea houses go quiet.', n: 2 },
  { kind: 'blight', title: 'Hill blight', line: 'Hillside tea picks half.', n: 1 },
  { kind: 'wage', title: 'Wages rise', line: 'Every picker costs more.', n: 1 },
  { kind: 'road', title: 'New road', line: 'Caravans pour in.', n: 1 },
  { kind: 'rains', title: 'Good rains', line: 'Every picker brings one more.', n: 1 },
];

// Named valleys on the title: each code is a valley anyone can type in to play the same one.
// Shape comes from the code: gorge, plain or two rivers. Each named valley is one a reader of the valley
// can win and a careless grower cannot (node evidence/sim.js --pick, --valley CODE). Heron Gorge was
// BABADA and Two Rivers BIBADA until iteration 8: there the starting rivals won against every strategy.
window.VALLEYS = [
  { name: 'Heron Gorge', code: 'RABABA' },
  { name: 'Wide Plain', code: 'BEBADA' },
  { name: 'Two Rivers', code: 'GEBABA' },
];
