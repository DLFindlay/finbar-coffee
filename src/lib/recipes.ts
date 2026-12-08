/**
 * Named brew recipes. Each one is the creator's own published method, with every number taken from
 * their own page, video description or video transcript (checked 2026-12-07; see `original` and
 * `sources`). We don't change their recipes or fill gaps: anything the creator didn't state is
 * "not stated". Finbar Coffee isn't affiliated with any of these people or brands.
 */
export interface RecipeStep {
  /** Clock time as the creator gives it, e.g. "0:45", or a phase label. */
  at?: string;
  text: string;
}

export interface Recipe {
  path: string;
  /** Short name for cards and breadcrumbs. */
  name: string;
  creator: string;
  /** One line on who the creator is, factual and sourced. */
  creatorNote: string;
  brewer: string;
  original: { title: string; url: string; date: string; kind: 'Article' | 'Video' };
  /** Other primary sources used on the page (e.g. a later version of the method). */
  sources?: { title: string; url: string; date: string; note: string }[];
  doseG: number;
  waterG: number;
  /** Temperature exactly as the creator describes it. */
  temp: string;
  grind: string;
  /** Total time as stated by the creator, or "not stated". */
  time: string;
  /** ISO 8601 duration for HowTo schema, only when the creator states a time. */
  isoTime?: string;
  steps: RecipeStep[];
  /** Set when no stock photo matches the brewer (the template would otherwise use the method's photo). */
  noHero?: boolean;
  /** Date every number was checked against the original, when not 2026-12-07. */
  checked?: string;
  /** Pre-filled ratio calculator link: method id from brew-methods.ts. */
  calcMethod: 'pour-over' | 'aeropress' | 'french-press' | 'moka-pot';
}

export const RECIPES: Recipe[] = [
  {
    path: '/recipes/tetsu-kasuya-4-6-method/',
    name: 'Tetsu Kasuya’s 4:6 method',
    creator: 'Tetsu Kasuya',
    creatorNote: 'Winner of the 2016 World Brewers Cup, where he introduced the 4:6 method; founder of Philocoffea.',
    brewer: 'Hario V60',
    original: {
      title: 'How to Make Coffee Using the 4:6 Brewing Method',
      url: 'https://en.philocoffea.com/blogs/blog/coffee-brewing-method',
      date: '2022-03-07',
      kind: 'Article',
    },
    sources: [
      {
        title: 'Tetsu Kasuya’s Hario V60 Coffee Dripper: Beginner’s Guide',
        url: 'https://en.philocoffea.com/blogs/blog/hario-v60-beginner-brewing-guide',
        date: '2021-09-27',
        note: 'Philocoffea’s beginner guide, same pour timings',
      },
    ],
    doseG: 20,
    waterG: 300,
    temp: 'About 93°C (199°F) for light roasts, 88°C (190°F) for medium, 83°C (181°F) for dark',
    grind: 'Medium-coarse to coarse',
    time: '3:30',
    isoTime: 'PT3M30S',
    steps: [
      { at: '0:00', text: 'Pour 60 g. This is the first of the two pours that make up the first 40% of the water.' },
      { at: '0:45', text: 'Pour 60 g, once the water from the first pour has almost all drained through.' },
      { at: '1:30', text: 'Pour 60 g. This starts the last 60%, split into three equal pours by default.' },
      { at: '2:15', text: 'Pour 60 g.' },
      { at: '2:45', text: 'Pour the last 60 g.' },
      { at: '3:30', text: 'Remove the dripper, whether or not every drop has drained.' },
    ],
    calcMethod: 'pour-over',
  },
  {
    path: '/recipes/james-hoffmann-v60/',
    name: 'James Hoffmann’s V60 technique',
    creator: 'James Hoffmann',
    creatorNote: 'Winner of the 2007 World Barista Championship and author of The World Atlas of Coffee; his YouTube videos are among the most-followed brewing guides.',
    brewer: 'Hario V60',
    original: {
      title: 'The Ultimate V60 Technique',
      url: 'https://www.youtube.com/watch?v=AI4ynXzkSQo',
      date: '2019-08-05',
      kind: 'Video',
    },
    sources: [
      {
        title: 'A Better 1 Cup V60 Technique',
        url: 'https://www.youtube.com/watch?v=1oB1oDrDkHM',
        date: '2022-11-22',
        note: 'his later 15 g single-cup version, with the full schedule in the video description',
      },
    ],
    doseG: 30,
    waterG: 500,
    temp: 'As hot as possible for light roasts, straight off the boil; for dark roasts it’s fine to wait 15 to 25 seconds after boiling',
    grind: 'On the slightly finer end of medium',
    time: 'not stated',
    steps: [
      { at: 'Before', text: 'Rinse the paper filter, add the coffee and make a small well in the middle of the bed.' },
      { at: '0:00', text: 'Bloom with about 60 g of water (two grams of water per gram of coffee, no more than three), then swirl so all the coffee is wet.' },
      { at: '0:00–0:45', text: 'Let it bloom for up to 45 seconds.' },
      { at: '0:45–1:15', text: 'Pour to 300 g, 60% of the total water, in about 30 seconds.' },
      { at: '1:15–1:45', text: 'Pour more slowly to 500 g, the full brew weight, over the next 30 seconds or so.' },
      { at: 'Then', text: 'Give it a small stir one way and then the other with a spoon, let it drain a little, and finish with one gentle swirl so the bed drains flat.' },
    ],
    calcMethod: 'pour-over',
  },
  {
    path: '/recipes/james-hoffmann-aeropress/',
    name: 'James Hoffmann’s AeroPress technique',
    creator: 'James Hoffmann',
    creatorNote: 'Winner of the 2007 World Barista Championship and author of The World Atlas of Coffee.',
    brewer: 'AeroPress (standard, not inverted)',
    original: {
      title: 'The Ultimate AeroPress Technique (Episode #3)',
      url: 'https://www.youtube.com/watch?v=j6VlT_jUVPc',
      date: '2021-04-21',
      kind: 'Video',
    },
    doseG: 11,
    waterG: 200,
    temp: 'Brought to a boil and used immediately (for light roasts); 90–95°C for medium, around 85°C for dark',
    grind: 'The finer end of medium, for light roasts (in the video he describes it as finer than he’d use for pour-over)',
    time: 'not stated (about 3 minutes from the steps)',
    steps: [
      { at: 'Before', text: 'Put the paper filter in the cap. Don’t rinse it or preheat the brewer.' },
      { at: '0:00', text: 'Add the coffee, then pour in all 200 g of water, aiming to wet all the coffee.' },
      { at: '0:00', text: 'Start a timer and immediately put the plunger in, about 1 cm, to stop the coffee dripping through.' },
      { at: '2:00', text: 'Pick up the whole brewer and gently swirl it.' },
      { at: '2:30', text: 'Press gently all the way down, taking about 30 seconds.' },
    ],
    calcMethod: 'aeropress',
  },
  {
    path: '/recipes/james-hoffmann-french-press/',
    name: 'James Hoffmann’s French press technique',
    creator: 'James Hoffmann',
    creatorNote: 'Winner of the 2007 World Barista Championship and author of The World Atlas of Coffee.',
    brewer: 'French press (cafetière)',
    original: {
      title: 'The Ultimate French Press Technique',
      url: 'https://www.youtube.com/watch?v=st571DYYTR8',
      date: '2016-10-02',
      kind: 'Video',
    },
    doseG: 30,
    waterG: 500,
    temp: 'Freshly boiled; he says not to worry about it beyond that',
    grind: 'Medium, not super coarse',
    time: 'not stated (about 9 to 12 minutes from the steps)',
    steps: [
      { at: '0:00', text: 'Add the coffee and pour in the water, then leave it alone.' },
      { at: '4:00', text: 'Stir the crust that has formed on top, then scoop off the foam and the bits still floating.' },
      { at: '4:00–9:00', text: 'Put the lid on and wait at least 5 more minutes, and up to 7 or 8, while the grounds sink.' },
      { at: 'Then', text: 'Push the plunger down only until it sits on the surface of the coffee, not to the bottom, and pour slowly.' },
    ],
    calcMethod: 'french-press',
  },
  {
    path: '/recipes/scott-rao-pour-over/',
    name: 'Scott Rao’s pour-over technique',
    creator: 'Scott Rao',
    creatorNote: 'Coffee consultant and author of The Coffee Roaster’s Companion and Everything But Espresso.',
    brewer: 'Kalita Wave or V60 (he says the method works with any pour-over brewer)',
    original: {
      title: 'Updated manual pourover technique!',
      url: 'https://www.youtube.com/watch?v=BjsGf3R9mc0',
      date: '2020-09-13',
      kind: 'Video',
    },
    sources: [
      {
        title: 'V60 Video (blog post)',
        url: 'https://www.scottrao.com/blog/2017/9/14/v60-video',
        date: '2017-09-15',
        note: 'his earlier V60 method, which he now labels as superseded by the video above',
      },
    ],
    doseG: 20,
    waterG: 340,
    temp: 'not stated in the updated video (his earlier V60 video starts from boiling water)',
    grind: 'not given as a description; he uses setting 40 on a Niche Zero and tunes from there',
    time: 'not stated; he notes finer grinds and longer brews, up to 5:00, can help',
    steps: [
      { at: '0:00', text: 'Pre-wet with 60 g of water, give the brewer a spin, and dig through the bed with a spoon if any grounds stay dry. The pre-wet lasts 45 seconds.' },
      { at: '0:45', text: 'Pour steadily up to 210 g in total, from a constant height just below where the water starts to splash.' },
      { at: 'Next', text: 'When the slurry has drained about halfway, pour up to 340 g, a 17:1 ratio.' },
      { at: 'Then', text: 'Give the brewer a gentle spin so the bed settles flat, and let it drain.' },
    ],
    calcMethod: 'pour-over',
  },
  {
    path: '/recipes/james-hoffmann-moka-pot/',
    name: 'James Hoffmann’s moka pot technique',
    creator: 'James Hoffmann',
    creatorNote: 'Winner of the 2007 World Barista Championship and author of The World Atlas of Coffee.',
    brewer: 'Moka pot (he demonstrates a 6-cup aluminium Bialetti; he says the technique is for any size)',
    original: {
      title: 'The Ultimate Moka Pot Technique (Episode #3)',
      url: 'https://www.youtube.com/watch?v=BfDLoIvb0w4',
      date: '2022-01-28',
      kind: 'Video',
    },
    doseG: 30,
    waterG: 280,
    temp: 'Freshly boiled water poured into the base, which he says brings it down to the low 90s °C. If you boil it in the base, let it cool a little first',
    grind: 'Finer than filter but a good bit coarser than espresso (for his lighter roast he compares it to a fine AeroPress grind)',
    time: 'not stated; you stop when it starts to sputter',
    steps: [
      { at: 'Before', text: 'Grind the coffee fresh and fill the basket. A full basket is one of his constants; it holds roughly a tenth of the water’s weight.' },
      { at: 'Before', text: 'Pour freshly boiled water into the base, up to just below the safety valve for a lighter roast. For a darker roast he fills it only two-thirds to three-quarters full.' },
      { at: 'Optional', text: 'Tap the basket to settle the coffee, or break up clumps with a needle tool. In a 3-cup pot or bigger, you can fit an AeroPress paper filter under the top section, wetted so it stays in place.' },
      { at: 'Then', text: 'Screw the pot together, holding the hot base with a towel.' },
      { at: 'Heat', text: 'Put it on a low heat, below half power, with the lid open so you can watch. On an electric hob, preheat the hob first.' },
      { at: 'Flow', text: 'As soon as coffee starts to come through, cut the heat as far as you can without the flow stopping. If it speeds up, take the pot off the heat for a moment; if it stalls, add a little heat back.' },
      { at: 'Finish', text: 'At the first sputtering, stop: rinse the base under the cold tap to end the brew, and pour the coffee out of the pot straight away.' },
      { at: 'Check', text: 'Weigh what you got. He says about two-thirds of the water you put in is the most you’ll realistically get; his 6-cup brew gave about 200 g from about 280 g.' },
    ],
    checked: '2026-12-08',
    calcMethod: 'moka-pot',
  },
  {
    path: '/recipes/matt-winton-five-pour-v60/',
    name: 'Matt Winton’s five-pour V60',
    creator: 'Matt Winton',
    creatorNote: 'Winner of the 2021 World Brewers Cup. He demonstrates this, the recipe he says won him the title, on Hario’s official channel.',
    brewer: 'Hario V60 (he uses the metal 01 dripper; he says the 02 size works too)',
    original: {
      title: '[HARIO] V60 Five-Pour Recipe - Matt Winton (World Brewers Cup Champion)',
      url: 'https://www.youtube.com/watch?v=YIC-2nFQ7vM',
      date: '2022-09-23',
      kind: 'Video',
    },
    doseG: 20,
    waterG: 300,
    temp: '93°C (199°F). At home, bring the kettle to the boil and wait 30 seconds to a minute. He leaves the kettle off its base so the later pours are a little cooler',
    grind: 'About 12 clicks on a Hario hand grinder; much coarser than espresso so each pour drains through quickly',
    time: 'about 3:30 (he says a light washed Ethiopian can take a little longer)',
    isoTime: 'PT3M30S',
    steps: [
      { at: 'Before', text: 'Fold the paper filter along its seam, open it into a cone, put it in the V60 and rinse it. With a metal or plastic dripper the rinse water can be hot or cold; preheat a porcelain one with hot water. Discard the rinse water.' },
      { at: 'Before', text: 'Add 20 g of coffee and make sure the bed is flat.' },
      { at: '0:00', text: 'Start the timer and pour 60 g, starting in the middle and then circling out so all the coffee is wet.' },
      { at: '0:30', text: 'After about 30 seconds, pour up to 120 g, in the centre first and then around the sides.' },
      { at: 'Then', text: 'Each time the water has drained down to a drip, pour the next 60 g: to 180 g, then to 240 g.' },
      { at: 'Then', text: 'When it has drained again, make the last pour, up to 300 g.' },
      { at: '3:30', text: 'Around here the brew should be nearly done. Take the dripper off once it’s mostly finished; he says the last drips taste a little bitter anyway.' },
    ],
    checked: '2026-12-08',
    calcMethod: 'pour-over',
  },
  {
    path: '/recipes/james-hoffmann-clever-dripper/',
    name: 'James Hoffmann’s Clever Dripper technique',
    creator: 'James Hoffmann',
    creatorNote: 'Winner of the 2007 World Barista Championship and author of The World Atlas of Coffee.',
    brewer: 'Clever Coffee Dripper (large size, with size 4 Melitta-style paper filters)',
    original: {
      title: 'The Ultimate Clever Dripper Technique',
      url: 'https://www.youtube.com/watch?v=RpOdennxP24',
      date: '2020-12-03',
      kind: 'Video',
    },
    doseG: 15,
    waterG: 250,
    temp: 'Straight off the boil',
    grind: 'Medium-fine; finer than most people use for immersion, close to what he uses for a 2-cup V60',
    time: 'not stated as a total; 2 minutes steeping, about 30 seconds settling, then a drawdown of roughly 45 seconds to 1:15',
    steps: [
      { at: 'Before', text: 'Fold the paper along its seams, put it in the brewer and rinse it with hot water (hot tap water is fine). Grind the coffee but don’t add it yet.' },
      { at: '0:00', text: 'Pour in all 250 g of water straight off the boil, then add the coffee as quickly as you can and stir just enough that no dry pockets are left. He doesn’t use the lid.' },
      { at: '2:00', text: 'Break the crust: give the brewer a little shake, or a gentle stir, so the coffee falls to the bottom.' },
      { at: '2:30', text: 'After about 30 seconds of settling, put the Clever on your mug or carafe to start the drawdown.' },
      { at: 'Then', text: 'Let it drain to a flat bed. With a good grinder it takes him about 45 seconds; with a Wilfa Uniform, about a minute to 1:15. Don’t push the paper down into the bottom of the brewer.' },
    ],
    noHero: true,
    checked: '2026-12-08',
    calcMethod: 'pour-over',
  },
];

export const RECIPE_BY_PATH = Object.fromEntries(RECIPES.map((r) => [r.path, r])) as Record<string, Recipe>;

export const ratioOf = (r: Recipe) => Math.round((r.waterG / r.doseG) * 10) / 10;
export const calcLink = (r: Recipe) =>
  `/coffee-ratio-calculator/?method=${r.calcMethod}&dose=${r.doseG}&ratio=${ratioOf(r)}`;
