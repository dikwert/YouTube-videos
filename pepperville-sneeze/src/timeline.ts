// Shot plan. All times are in seconds and come from audio/timing.json, so the
// picture stays locked to the voiceover. Line numbers refer to script/lines.txt.
import timing from '../audio/timing.json';

export const TIMING = timing as {
  duration: number;
  lines: {i: number; text: string; s: number; e: number; words: {w: string; s: number; e: number}[]}[];
};
export const FPS = 30;
export const DURATION = TIMING.duration;

export type Vec3 = [number, number, number];
export type CamKey = {p: Vec3; l: Vec3; f: number};
export type Face = {
  eyes: 'open' | 'wide' | 'squint' | 'spiral' | 'water' | 'happy' | 'sad' | 'shut';
  mouth: 'flat' | 'o' | 'grin' | 'frown' | 'sneeze' | 'smirk' | 'wobbly' | 'ah' | 'sigh';
  brow?: 'normal' | 'worried' | 'angry' | 'raised' | 'sad';
};
export type Pose = {
  x: number;
  z: number;
  a: [number, number, number, number]; // lShoulder, lElbow, rShoulder, rElbow (deg)
  face: Face;
  prop?: 'none' | 'jar' | 'feather' | 'bell' | 'dough' | 'duster' | 'mailbag' | 'bag';
  sneezeAt?: number; // absolute seconds
  tilt?: number;
  sign?: boolean;
};

export type Shot = {
  id: string;
  a: number;
  b: number;
  era: 'new' | 'old';
  cam: [CamKey, CamKey];
  gary?: Pose;
  mayor?: Pose;
  granny?: Pose;
  baker?: Pose;
  mailman?: Pose;
  founder?: Pose;
  crowd?: 'normal' | 'frozen' | 'hidden';
  crowdSneezes?: number[];
  kicks?: number[];
  tornado?: boolean;
  cat?: boolean;
  dogs?: boolean;
  cow?: boolean;
  hats?: boolean;
  sign?: 'newcitizen' | 'pepperville';
  sun?: boolean;
  spots?: boolean;
  cover?: boolean;
  tower?: boolean; // show the clock tower backdrop (needed for the clock story beats)
};

const F = (eyes: Face['eyes'], mouth: Face['mouth'], brow: Face['brow'] = 'normal'): Face => ({eyes, mouth, brow});
const cam = (p: Vec3, l: Vec3, f: number): CamKey => ({p, l, f});
const ARMS_DOWN: [number, number, number, number] = [8, 6, -8, -6];

export const SHOTS: Shot[] = [
  // 1. HOOK: clock tower close-up at 11:59
  {id: 'hook-clock', a: 0, b: 2.1, era: 'new',
    tower: true, cam: [cam([0.6, 28.8, -40], [0, 28.8, -56], 34), cam([0, 28.5, -43], [0, 28.8, -56], 32)]},
  // 2. The whole town frozen, staring at Gary
  {id: 'square-frozen', a: 2.1, b: 4.45, tower: true, era: 'new', crowd: 'frozen',
    cam: [cam([0, 3.2, 17], [0, 2.7, 0], 46), cam([0.6, 3.0, 14], [0, 2.4, 0], 44)],
    gary: {x: 0, z: 0, a: ARMS_DOWN, face: F('wide', 'flat', 'worried')},
    mayor: {x: 3.4, z: 1.6, a: [12, 8, -12, -8], face: F('open', 'flat'), prop: 'bell'}},
  // 3. The mayor: "Miss it... and you're BANISHED."
  {id: 'mayor-banished', a: 4.45, b: 6.7, era: 'new', crowd: 'frozen',
    cam: [cam([2.2, 2.6, 8], [3.2, 2.2, 1.5], 34), cam([2.6, 2.5, 6.5], [3.2, 2.1, 1.5], 32)],
    mayor: {x: 3.2, z: 1.5, a: [150, -10, -10, -8], face: F('wide', 'frown', 'angry'), prop: 'bell'},
    gary: {x: 0, z: 0, a: ARMS_DOWN, face: F('wide', 'wobbly', 'worried')}},
  // 4. History, sepia: the founder sneezes
  {id: 'founder-sneezes', a: 6.7, b: 9.0, era: 'old',
    cam: [cam([-2, 1.8, 8], [-3.5, 1.6, 2], 32), cam([-2.3, 1.8, 7.4], [-3.5, 1.6, 2], 32)],
    founder: {x: -3.5, z: 2, a: [30, 10, -30, -10], face: F('wide', 'flat'), sneezeAt: 7.0}},
  // 5. The tornado runs away
  {id: 'tornado-runs', a: 9.0, b: 11.6, era: 'old', tornado: true,
    cam: [cam([-1, 2.2, 14], [-4, 3, -8], 40), cam([4, 3, 12], [-8, 4, -14], 40)],
    founder: {x: -3.5, z: 2, a: [160, 10, 30, 12], face: F('wide', 'o', 'raised')}},
  // 6. Since then, the whole town sneezes together
  {id: 'town-sneezes', a: 11.6, b: 14.45, era: 'new', crowd: 'normal', crowdSneezes: [12.3, 12.9, 13.4],
    cam: [cam([0, 6, 22], [0, 4, 0], 50), cam([1, 5.2, 20], [0, 3.8, 0], 48)],
    mayor: {x: 3.2, z: 1.5, a: ARMS_DOWN, face: F('shut', 'sneeze'), sneezeAt: 12.4},
    gary: {x: 0, z: 0, a: ARMS_DOWN, face: F('open', 'flat', 'normal')},
    kicks: [12.4, 13.4]},
  // 7. Bakers: sneezes into the dough
  {id: 'baker', a: 14.45, b: 16.2, era: 'new',
    cam: [cam([-7, 1.9, 8], [-11, 1.8, -3], 34), cam([-6.5, 1.9, 7.5], [-11, 1.8, -3], 34)],
    baker: {x: -10.5, z: -1, a: [60, -40, -40, 30], face: F('shut', 'sneeze', 'normal'), prop: 'dough', sneezeAt: 14.9},
    kicks: [14.9]},
  // 8. Mailmen, grannies, dogs, cow
  {id: 'montage', a: 16.2, b: 17.85, era: 'new', dogs: true, cow: true,
    cam: [cam([4, 2, 13], [-3, 1.5, -1], 44), cam([2, 2.2, 12], [-5, 1.6, -2], 44)],
    mailman: {x: 4.5, z: 1, a: [160, 10, -10, -20], face: F('shut', 'sneeze'), prop: 'mailbag', sneezeAt: 16.6},
    granny: {x: -3, z: -1, a: [25, 40, -20, -30], face: F('shut', 'sneeze'), prop: 'duster', sneezeAt: 16.25},
    kicks: [16.6]},
  // 9. Gary on the bench, everyone sneezing around him
  {id: 'gary-bench', a: 17.85, b: 20.4, era: 'new', crowd: 'normal', crowdSneezes: [18.4, 19.1],
    cam: [cam([-1.5, 1.6, 6.5], [-4.5, 1.1, 3.5], 38), cam([-1.8, 1.6, 6.2], [-4.5, 1.1, 3.5], 38)],
    gary: {x: -4.5, z: 3.2, a: [10, -10, -10, 10], face: F('sad', 'frown', 'sad')}},
  // 10. Gary close-up, sad
  {id: 'gary-sad-cu', a: 20.4, b: 22.1, era: 'new',
    cam: [cam([-4.5, 1.4, 5.2], [-4.5, 1.4, 3.2], 30), cam([-4.5, 1.4, 4.9], [-4.5, 1.4, 3.2], 30)],
    gary: {x: -4.5, z: 3.2, a: [10, -10, -10, 10], face: F('sad', 'frown', 'sad')}},
  // 11. The NEW CITIZEN sign
  {id: 'new-citizen-sign', a: 22.1, b: 25.15, era: 'new', sign: 'newcitizen',
    cam: [cam([0, 1.5, 6], [0, 1.3, 0], 34), cam([0.3, 1.5, 5.4], [0, 1.3, 0], 34)],
    gary: {x: 0, z: 0, a: [75, -8, -75, 8], face: F('wide', 'wobbly', 'worried')}},
  // 12. 11:55 - Gary sniffs a whole jar of pepper
  {id: 'pepper-jar', a: 25.15, b: 27.6, tower: true, era: 'new',
    cam: [cam([0, 2.4, 7], [0, 1.6, 0], 40), cam([0, 1.9, 6], [0, 1.5, 0], 40)],
    gary: {x: 0, z: 0, a: [8, 10, 130, -150], face: F('water', 'wobbly', 'worried'), prop: 'jar'}},
  // 13. Nothing. Eyes watering
  {id: 'nothing', a: 27.6, b: 30.0, tower: true, era: 'new',
    cam: [cam([0, 1.6, 2.6], [0, 1.55, 0], 30), cam([0, 1.6, 2.2], [0, 1.55, 0], 30)],
    gary: {x: 0, z: 0, a: ARMS_DOWN, face: F('water', 'wobbly', 'sad')}},
  // 14. 11:57 - Grandma's feather arrives
  {id: 'feather-arrives', a: 30.0, b: 32.2, tower: true, era: 'new',
    cam: [cam([2.2, 1.6, 9], [0.6, 1.4, 0], 40), cam([2.0, 1.6, 8.5], [0.6, 1.4, 0], 40)],
    granny: {x: 1.6, z: 3.4, a: [110, -60, 20, -40], face: F('open', 'smirk'), prop: 'feather'},
    gary: {x: 0, z: 0, a: ARMS_DOWN, face: F('squint', 'flat', 'worried')}},
  // 15. The tickle, close-up
  {id: 'feather-tickle', a: 32.2, b: 34.3, tower: true, era: 'new',
    cam: [cam([0, 1.7, 2.4], [0, 1.6, 0], 28), cam([0, 1.7, 2.0], [0, 1.6, 0], 28)],
    granny: {x: 0.9, z: 1.0, a: [105, -40, 20, -30], face: F('open', 'smirk'), prop: 'feather'},
    gary: {x: 0, z: 0, a: ARMS_DOWN, face: F('squint', 'o', 'worried'), tilt: -6}},
  // 16. 11:58 - Gary stares at the sun, eyes become spirals
  {id: 'sun-stare', a: 34.3, b: 37.0, tower: true, era: 'new', sun: true,
    cam: [cam([0, 0.9, 6], [0, 2.8, 0], 42), cam([0, 0.9, 5.6], [0, 3.0, 0], 42)],
    gary: {x: 0, z: 0, a: [160, 20, -160, -20], face: F('spiral', 'o', 'raised')}},
  // 17. He just sees spots
  {id: 'spots', a: 37.0, b: 39.25, tower: true, era: 'new', spots: true,
    cam: [cam([0, 1.6, 3], [0, 1.5, 0], 36), cam([0, 1.6, 2.7], [0, 1.5, 0], 36)],
    gary: {x: 0, z: 0, a: [150, 20, -150, -20], face: F('spiral', 'o', 'raised')}},
  // 18. 11:59 - the whole town watches Gary, the mayor raises the bell
  {id: 'watching', a: 39.25, b: 43.3, tower: true, era: 'new', crowd: 'frozen',
    cam: [cam([-10, 4, 16], [0, 2.2, 0], 44), cam([10, 4, 16], [0, 2.2, 0], 44)],
    mayor: {x: 3.2, z: 1.5, a: [165, -10, -20, -6], face: F('wide', 'o', 'raised'), prop: 'bell'},
    gary: {x: 0, z: 0, a: ARMS_DOWN, face: F('water', 'wobbly', 'worried')}},
  // 19. A cat walks by
  {id: 'cat-walks', a: 43.3, b: 46.9, era: 'new', cat: true,
    cam: [cam([0, 1.6, 12], [0, 1.2, 1], 44), cam([0, 1.6, 11], [0, 1.2, 1], 44)],
    gary: {x: 0, z: 0, a: ARMS_DOWN, face: F('squint', 'flat', 'worried')}},
  // 20. AH... AH...
  {id: 'ah-ah', a: 46.9, b: 47.9, era: 'new',
    cam: [cam([0, 1.7, 2.3], [0, 1.6, 0], 28), cam([0, 1.7, 2.1], [0, 1.6, 0], 28)],
    gary: {x: 0, z: 0, a: [40, 30, -40, -30], face: F('squint', 'ah', 'worried'), tilt: -8}},
  // 21. Noon: the whole town sneezes
  {id: 'noon-chorus', a: 47.9, b: 49.9, era: 'new', crowd: 'normal', crowdSneezes: [48.1, 48.3, 48.5, 48.8, 49.0],
    cam: [cam([0, 6, 22], [0, 4, 0], 50), cam([0, 5.5, 20], [0, 3.8, 0], 50)],
    mayor: {x: 3.2, z: 1.5, a: ARMS_DOWN, face: F('shut', 'sneeze'), sneezeAt: 48.2},
    gary: {x: 0, z: 0, a: ARMS_DOWN, face: F('wide', 'flat', 'worried')},
    kicks: [48.3, 48.9]},
  // 22. Except Gary
  {id: 'except-gary', a: 49.9, b: 51.9, era: 'new',
    cam: [cam([0, 1.5, 5], [0, 1.4, 0], 36), cam([0, 1.5, 4.6], [0, 1.4, 0], 36)],
    gary: {x: 0, z: 0, a: ARMS_DOWN, face: F('open', 'flat', 'worried')}},
  // 23. ACHOOOOO! The hats fly, the clock spins backwards
  {id: 'achoo', a: 51.9, b: 54.2, era: 'new', hats: true, crowd: 'normal', crowdSneezes: [52.3, 52.45, 52.7],
    cam: [cam([0, 1.5, 6], [0, 1.4, 0], 40), cam([0, 1.5, 3.5], [0, 1.4, 0], 34)],
    gary: {x: 0, z: 0, a: [150, -60, -150, 60], face: F('shut', 'sneeze', 'normal'), sneezeAt: 52.6, tilt: -10},
    kicks: [52.6, 52.8, 53.2]},
  // 24. The clock tower, the hands settle on 11:59
  {id: 'clock-spins-back', a: 54.2, b: 56.7, tower: true, era: 'new', hats: true,
    cam: [cam([0, 24, -36], [0, 28.8, -62], 40), cam([0, 25, -33], [0, 28.8, -62], 38)],
    mayor: {x: 3.2, z: 1.5, a: [40, -10, -20, -6], face: F('shut', 'sigh', 'sad'), prop: 'bell'}},
  // 25. Mayor, bell raised again
  {id: 'mayor-again', a: 56.7, b: 59.5, tower: true, era: 'new',
    cam: [cam([3, 2.4, 8], [3, 2, 1.5], 36), cam([3, 2.4, 7.6], [3, 2, 1.5], 36)],
    mayor: {x: 3.2, z: 1.5, a: [150, -10, -20, -6], face: F('wide', 'frown', 'angry'), prop: 'bell'}},
  // 26. Final sign, Gary smiling guiltily
  {id: 'final-sign', a: 59.5, b: 64.5, era: 'new', sign: 'pepperville',
    cam: [cam([0, 1.6, 6.5], [0, 1.6, 0], 36), cam([0, 1.6, 6.2], [0, 1.6, 0], 36)],
    gary: {x: 0, z: 0, a: [35, 10, -35, -10], face: F('squint', 'smirk', 'raised'), tilt: 6}},
];

export function shotAt(t: number): Shot {
  for (const s of SHOTS) if (t >= s.a && t < s.b) return s;
  return t < SHOTS[0].a ? SHOTS[0] : SHOTS[SHOTS.length - 1];
}
