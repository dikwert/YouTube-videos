import React from 'react';
import {T, WORDS} from './timing.generated';
import {Alien, Astronaut, Box, Car, Cone, Crystal, Glorp, House, Person, Pic, Rock, RoundDoor, Satellite, Sphere, TexBox, UFO, Cyl, screenTex, brickTex, windowTex, planetTex, skyTex, SunDisc, Clouds} from './world';
import {StreetNight, CarInside, PizzaOnSeat, SpaceScene, PlanetScene, Museum, AlienHouse, DaySky} from './sets';
import {neonTex} from './world';

export type Vec3 = [number, number, number];
export type Cam = {p: Vec3; l: Vec3; f: number; r?: number};
export type Ctx = {g: number; t: number; dur: number; mouth: number; frame: number};
export type ShotDef = {id: string; a: number; b: number; cam0: Cam; cam1: Cam; creep?: number; fog?: string; view: (c: Ctx) => React.ReactNode};

/** Lip-sync: mouth opens while a word is spoken. */
export function mouthAt(g: number): number {
  for (const w of WORDS) {
    if (g >= w.s && g <= w.e) return 0.45 + 0.4 * Math.abs(Math.sin(g * 27));
  }
  return 0;
}

const mid = (a: number, b: number) => (a + b) / 2;
const ease = (x: number) => x * x * (3 - 2 * x);
const clamp = (x: number) => Math.max(0, Math.min(1, x));

/** Every shot: its own camera move, set and cast. Times are word anchors from timing.generated.ts. */
export const SHOTS: ShotDef[] = [
  // 1 HOOK: Kevin on the alien doorstep with the box; camera orbits to reveal the 400 aliens behind him.
  {
    id: 'hook', a: T.hook, b: T.nodrop,
    cam0: {p: [-3.2, 1.8, 1.0], l: [0, 0.9, -3.0], f: 36}, cam1: {p: [2.4, 1.5, -0.4], l: [0, 0.9, -3.0], f: 30}, creep: 0.05,
    view: ({mouth, t}) => (
      <>
        <AlienHouse open={0} />
        {Array.from({length: 14}).map((_, i) => (
          <Alien key={i} seed={i + 1} feet={[-6 + i * 0.95, 0, -6.5 - (i % 2) * 0.6]} height={2.3 + (i % 3) * 0.2} ry={0.25} />
        ))}
        <Person st={{kind: 'kevin', pose: 'raise', expr: 'bored', mouth, variant: 0}} feet={[0, 0, -2.8]} height={1.8} />
        <TexBox p={[0, 0.85, -2.5]} s={[0.9, 0.22, 0.9]} side={brickTex('#e8b36a', 2)} front={brickTex('#e8b36a', 2)} top="#e8b36a" />
      </>
    ),
  },
  // 2 NIGHT STREET: crane down onto the pizza shop; Kevin grabs the order
  {
    id: 'night', a: T.night, b: T.order,
    cam0: {p: [0, 14, 12], l: [-8, 6, -14], f: 48}, cam1: {p: [0, 2.2, 5], l: [-6, 1.8, -12], f: 50}, creep: 0.06,
    view: ({mouth}) => (
      <>
        <StreetNight />
        <Person st={{kind: 'kevin', pose: 'raise', expr: 'proud', mouth, variant: 0}} feet={[-3.2, 0, -7.5]} height={1.8} ry={0.3} />
      </>
    ),
  },
  // 3 PHONE: "1 Large Pepperoni - Address: ZORB-7" over the shoulder
  {
    id: 'phone', a: T.order, b: T.address,
    cam0: {p: [0.4, 1.55, 0.1], l: [0, 1.5, -2.2], f: 38}, cam1: {p: [0.2, 1.55, -0.1], l: [0, 1.5, -2.2], f: 34}, creep: 0.04,
    view: () => (
      <>
        <StreetNight />
        <Pic p={[0, 1.5, -2.2]} s={[0.9, 1.56]} tex={screenTex('New Order', ['1 Large Pepperoni', 'Address: ZORB-7'], '#d7282f', '#f7f4ec')} />
      </>
    ),
  },
  // 4 CAR PULLS OUT: low camera at the wheel, glides alongside
  {
    id: 'drive', a: T.address, b: T.gps,
    cam0: {p: [-3.0, 0.6, -1.5], l: [0, 0.9, -6], f: 44}, cam1: {p: [-3.0, 0.6, -9.0], l: [0, 0.9, -15], f: 44}, creep: 0.04,
    view: ({t, dur}) => (
      <>
        <StreetNight />
        <group position={[0, 0, -6 - ease(clamp(t / dur)) * 8]}>
          <Car p={[0, 0, 0]} spin={t * 12} />
          <Person st={{kind: 'kevin', pose: 'seated_hand', expr: 'bored', variant: 0}} feet={[0.5, 0.9, 0.9]} height={1.1} />
        </group>
      </>
    ),
  },
  // 5 GPS: push-in on the dashboard GPS ("Continue straight 400,000,000 mi"), Kevin laughs
  {
    id: 'gps', a: T.gps, b: T.laughed,
    cam0: {p: [0, 1.25, 0.3], l: [0, 1.15, -2.0], f: 44}, cam1: {p: [0, 1.2, 0.0], l: [0, 1.15, -2.0], f: 36}, creep: 0.05,
    view: ({mouth}) => (
      <>
        <CarInside gps />
        <Person st={{kind: 'kevin', pose: 'seated_hand', expr: 'grin', mouth, variant: 0}} feet={[-0.6, 0.55, -0.9]} height={0.85} />
      </>
    ),
  },
  // 6 LAUGH: wide, Kevin in the car laughs
  {
    id: 'laugh', a: T.laughed, b: T.floating,
    cam0: {p: [2.5, 1.8, 2.6], l: [0, 1.2, -2.0], f: 46}, cam1: {p: [2.5, 1.8, 2.8], l: [0, 1.2, -2.0], f: 42}, creep: 0.05,
    view: ({mouth, t}) => (
      <>
        <StreetNight />
        <Car p={[0, 0, -2.2]} />
        <Person st={{kind: 'kevin', pose: 'shrug', expr: 'grin', mouth: 0.8 + 0.2 * Math.sin(t * 24), variant: 0}} feet={[0, 0, -3.6]} height={1.8} ry={0.2} />
      </>
    ),
  },
  // 7 FLOATING: the car wobbles, lifts, wheels spin in the air, camera tilts up with it
  {
    id: 'floating', a: T.floating, b: T.beam,
    cam0: {p: [-3.4, 1.2, -1.2], l: [0, 1.0, -6], f: 44}, cam1: {p: [-3.6, 4.2, -1.2], l: [0, 4.6, -6], f: 46, r: 0.07}, creep: 0.04,
    view: ({t, dur}) => {
      const k = ease(clamp(t / dur));
      const lift = k * 4.2;
      const wob = Math.sin(t * 11) * 0.06;
      return (
        <>
          <StreetNight />
          <group position={[0, lift, -6]} rotation={[0, 0, wob]}>
            <Car p={[0, 0, 0]} spin={t * 20} />
          </group>
        </>
      );
    },
  },
  // 8 BEAM: wide crane, green tractor beam from the UFO pulls the car up; townspeople look up
  {
    id: 'beam', a: T.beam, b: T.buckle,
    cam0: {p: [0, 2.0, 2.0], l: [0, 6, -6], f: 50}, cam1: {p: [0, 14, 4], l: [0, 17, -12], f: 50, r: 0.05}, creep: 0.06,
    view: ({t, dur}) => {
      const k = ease(clamp(t / dur));
      return (
        <>
          <DaySky />
          <UFO p={[0, 28, -22]} beamLen={22} beamOpacity={0.35 + 0.1 * Math.sin(t * 9)} />
          <group position={[0, 6 + k * 8, -22]}>
            <Car p={[0, 0, 0]} spin={t * 30} />
          </group>
          <House p={[-8, 0, -4]} s={[6, 8, 6]} colour="#a8553e" seed={3} />
          <House p={[9, 0, -6]} s={[6, 9, 6]} colour="#c48a52" seed={8} />
          <Person st={{kind: 'edna', pose: 'raise', expr: 'shock', variant: 0}} feet={[-2.5, 0, 0.6]} height={1.7} />
          <Person st={{kind: 'tommy', pose: 'raise', expr: 'panic', variant: 0}} feet={[0.5, 0, 0.9]} height={1.4} />
          <Person st={{kind: 'pax', pose: 'raise', expr: 'shock', variant: 1}} feet={[2.6, 0, 0.5]} height={1.8} />
        </>
      );
    },
  },
  // 9 BUCKLE: interior, Kevin clicks the seatbelt on the pizza box, deadpan "Priorities."
  {
    id: 'buckle', a: T.buckle, b: T.priorities,
    cam0: {p: [0, 1.12, 0.3], l: [0.9, 1.0, -1.2], f: 42}, cam1: {p: [0, 1.12, 0.05], l: [0.9, 1.0, -1.2], f: 38}, creep: 0.05,
    view: ({t, dur}) => (
      <>
        <CarInside gps={false} />
        <PizzaOnSeat belt={clamp(t / dur)} />
        <Person st={{kind: 'kevin', pose: 'seated_hand', expr: 'bored', variant: 0}} feet={[-0.6, 0.55, -0.9]} height={0.85} />
      </>
    ),
  },
  // 10 PRIORITIES: deadpan hold, slow push
  {
    id: 'priorities', a: T.priorities, b: T.moon,
    cam0: {p: [0.2, 1.2, 0.4], l: [0.9, 1.1, -1.2], f: 40}, cam1: {p: [0.2, 1.2, 0.2], l: [0.9, 1.1, -1.2], f: 36}, creep: 0.05,
    view: ({mouth}) => (
      <>
        <CarInside gps={false} />
        <PizzaOnSeat belt={1} />
        <Person st={{kind: 'kevin', pose: 'seated_hand', expr: 'bored', mouth, variant: 0}} feet={[-0.6, 0.55, -0.9]} height={0.85} />
      </>
    ),
  },
  // 11 MOON: the car flies past the Moon; camera flies alongside, craters slide by
  {
    id: 'moon', a: T.moon, b: T.astronaut,
    cam0: {p: [-7, 3.5, -1.5], l: [-2, 3, -14], f: 50}, cam1: {p: [6, 3.5, -1.5], l: [2, 3, -14], f: 46}, creep: 0.04,
    view: ({t, dur}) => {
      const x = -14 + 28 * ease(clamp(t / dur));
      return (
        <>
          <SpaceScene />
          <group position={[x, 3, -14]} rotation={[0, 0, 0.05]}>
            <Car p={[0, 0, 0]} spin={t * 40} sign={false} />
          </group>
        </>
      );
    },
  },
  // 12 ASTRONAUT: satellite whooshes past the lens, astronaut waves
  {
    id: 'astronaut', a: T.astronaut, b: T.honk,
    cam0: {p: [0, 2.0, 1.5], l: [0, 2.5, -14], f: 50}, cam1: {p: [0, 2.0, -2.5], l: [0, 2.5, -14], f: 52}, creep: 0.05,
    view: ({t, dur, mouth}) => {
      const x = 22 - 40 * ease(clamp(t / dur));
      return (
        <>
          <SpaceScene />
          <Satellite p={[x, 4, -8]} ry={0.4} />
          <Astronaut feet={[-6, 4, -20]} height={3.5} wave={t * 6} />
          <group position={[0, 2.6, -14]}>
            <Car p={[0, 0, 0]} spin={t * 40} sign={false} />
          </group>
        </>
      );
    },
  },
  // 13 HONK: car and the honk puffs from its front
  {
    id: 'honk', a: T.honk, b: T.landed,
    cam0: {p: [0, 1.5, -2], l: [0, 1.6, -10], f: 40}, cam1: {p: [0, 1.4, -4.5], l: [0, 1.6, -10], f: 40}, creep: 0.05,
    view: ({t, dur}) => {
      const pulse = clamp((t - 0.2) / 1.0);
      return (
        <>
          <SpaceScene />
          <group position={[0, 1.8, -10]}>
            <Car p={[0, 0, 0]} spin={0} sign={false} />
          </group>
          {[0, 1, 2].map((i) => (
            <Sphere key={i} p={[0.9 + i * 0.5, 2.2 + i * 0.2, -7.8 + i * 0.8]} r={0.35 + pulse * (0.6 + i * 0.4)} c="#ffffff" emissive="#dfe6f0" opacity={clamp(1 - pulse) * 0.85} />
          ))}
        </>
      );
    },
  },
  // 14 LANDED: the car lands on the purple planet; dust burst and impact shake
  {
    id: 'landed', a: T.landed, b: T.bell,
    cam0: {p: [-4, 9, 4], l: [0, 1, -8], f: 52, r: 0.05}, cam1: {p: [-1.2, 1.6, 2.2], l: [0, 1.2, -8], f: 44, r: 0}, creep: 0.04,
    view: ({t, dur}) => {
      const fall = clamp(t / 0.9);
      const y = 6 * (1 - ease(fall));
      const dust = clamp((t - 0.9) / 1.2);
      return (
        <>
          <PlanetScene />
          <group position={[0, y, -8]}>
            <Car p={[0, 0, 0]} spin={0} />
          </group>
          {[-1, 1].map((s, i) => (
            <Sphere key={i} p={[s * (1 + dust * 2.2), 0.6, -8]} r={0.6 + dust * 1.5} c="#d7b8ff" opacity={clamp(1 - dust) * 0.7} />
          ))}
        </>
      );
    },
  },
  // 15 BELL: Kevin walks to the giant door; camera tracks behind him, he presses the bell
  {
    id: 'bell', a: T.bell, b: T.aliens,
    cam0: {p: [0.2, 1.5, 1.2], l: [0, 1.5, -5], f: 44}, cam1: {p: [0.1, 1.6, -0.4], l: [0, 1.6, -6], f: 42}, creep: 0.04,
    view: ({t, dur, mouth}) => {
      const x = 0;
      const z = -2.2 - ease(clamp(t / dur)) * 2.0;
      return (
        <>
          <AlienHouse open={0} />
          <Person st={{kind: 'kevin', pose: 'point', expr: 'bored', mouth, variant: 0}} feet={[x, 0, z]} height={1.8} />
        </>
      );
    },
  },
  // 16 ALIENS: the door slides open; slow dolly back and a pan across the crowd and Glorp
  {
    id: 'aliens', a: T.aliens, b: T.ordered,
    cam0: {p: [0, 1.6, -2.2], l: [0, 1.7, -9], f: 42}, cam1: {p: [-3, 1.8, 0.6], l: [-2, 1.7, -9], f: 46}, creep: 0.02,
    view: ({t, dur, mouth}) => {
      const open = ease(clamp(t / 1.6));
      return (
        <>
          <AlienHouse open={open} />
          {Array.from({length: 22}).map((_, i) => (
            <Alien key={i} seed={100 + i} feet={[-10 + i * 0.95, 0, -6.6 - (i % 3) * 0.7]} height={2.4 + (i % 4) * 0.15} ry={0.1} />
          ))}
          <Glorp feet={[0, 0, -7.2]} height={2.6} mouth={mouth} />
        </>
      );
    },
  },
  // 17 OPEN BOX: close-up on the box with eight slices
  {
    id: 'box', a: T.ordered, b: mid(T.ordered, T.luckily),
    cam0: {p: [0, 3.2, 0.8], l: [0, 0.2, -1.4], f: 38}, cam1: {p: [0, 2.6, 1.2], l: [0, 0.2, -1.4], f: 34}, creep: 0.06,
    view: () => (
      <>
        <PlanetScene />
        <TexBox p={[0, 0.25, -1.5]} s={[1.8, 0.3, 1.8]} side={brickTex('#e8b36a', 2)} front={brickTex('#e8b36a', 2)} top="#e8b36a" />
        {Array.from({length: 8}).map((_, i) => {
          const x = -0.55 + (i % 4) * 0.37;
          const z = -1.85 + Math.floor(i / 4) * 0.7;
          return <Cone key={i} p={[x, 0.55, z]} r={0.3} h={0.1} c="#ffd060" rot={[Math.PI / 2, 0, 0]} seg={3} />;
        })}
      </>
    ),
  },
  // 18 HUNGRY FACES: whip to 400 hungry faces
  {
    id: 'hungry', a: mid(T.ordered, T.luckily), b: T.luckily,
    cam0: {p: [0, 1.4, 0.2], l: [0, 1.5, -6], f: 44}, cam1: {p: [0, 1.5, 0.4], l: [0, 1.5, -6], f: 44}, creep: 0.05,
    view: ({t, mouth}) => (
      <>
        <PlanetScene />
        {Array.from({length: 18}).map((_, i) => (
          <Alien key={i} seed={200 + i} feet={[-7 + (i % 6) * 2.6, 0, -4.4 - Math.floor(i / 6) * 1.6]} height={2.2} mouth={i % 3 === 0 ? 0.6 + 0.3 * Math.sin(t * 9 + i) : 0} />
        ))}
      </>
    ),
  },
  // 19 LUCKILY: steam rising off the hot pizza, macro shot
  {
    id: 'luckily', a: T.luckily, b: T.unluckily,
    cam0: {p: [0, 2.3, 0.6], l: [0, 0.4, -1.6], f: 34}, cam1: {p: [0, 2.0, 0.9], l: [0, 0.5, -1.6], f: 32}, creep: 0.07,
    view: ({t}) => (
      <>
        <PlanetScene />
        <TexBox p={[0, 0.25, -1.5]} s={[1.8, 0.3, 1.8]} side={brickTex('#e8b36a', 2)} front={brickTex('#e8b36a', 2)} top="#e8b36a" />
        {Array.from({length: 14}).map((_, i) => (
          <Sphere key={i} p={[-0.6 + (i % 4) * 0.4, 0.7 + ((t * 0.8 + i * 0.13) % 1.4), -1.6 + Math.sin(i) * 0.3]} r={0.12 + (i % 3) * 0.05} c="#ffffff" emissive="#ffffff" opacity={0.4} />
        ))}
      </>
    ),
  },
  // 20 UNLUCKILY: aliens gasp, some faint, one cries happy tears
  {
    id: 'unluckily', a: T.unluckily, b: T.museum,
    cam0: {p: [0, 1.6, 1.2], l: [0, 1.6, -6], f: 46}, cam1: {p: [0, 1.7, 0.6], l: [0, 1.6, -6], f: 44}, creep: 0.04,
    view: ({t}) => (
      <>
        <PlanetScene />
        {Array.from({length: 12}).map((_, i) => {
          const faint = i === 4 || i === 9;
          const tilt = faint ? clamp((t - 0.6) / 0.8) * (Math.PI / 2) : 0;
          return (
            <group key={i} position={[-5 + i * 0.9, 0, -4.8 - (i % 2) * 0.8]} rotation={[0, 0, tilt]}>
              <Alien seed={300 + i} feet={[0, 0, 0]} height={2.2} mouth={i % 2 === 0 ? 0.9 : 0} />
            </group>
          );
        })}
        <Sphere p={[-1.2, 2.1, -4.8]} r={0.07} c="#7ff3ff" basic />
      </>
    ),
  },
  // 21 MUSEUM: orbit around the glass case with the pizza; aliens take photos
  {
    id: 'museum', a: T.museum, b: T.rock,
    cam0: {p: [-4.2, 2.4, 1.6], l: [0, 1.2, -6], f: 42}, cam1: {p: [4.2, 2.4, 1.6], l: [0, 1.2, -6], f: 42}, creep: 0.03,
    view: ({t, dur}) => (
      <>
        <Museum />
        {[[-3.8, -4.0], [3.6, -4.2], [-2.6, -2.0], [2.8, -2.2]].map(([x, z], i) => (
          <Alien key={i} seed={400 + i} feet={[x, 0, z]} height={2.0} mouth={0} ry={-0.4} />
        ))}
        {[0, 1, 2, 3].map((i) => (
          <Sphere key={i} p={[-3.8 + i * 2.4, 2.8, -3.8 + (i % 2) * 0.4]} r={0.12} c="#ffffff" emissive="#ffffff" opacity={Math.sin(t * 8 + i) > 0.8 ? 1 : 0} basic />
        ))}
      </>
    ),
  },
  // 22 ROCK: Glorp hands Kevin a glowing cyan rock; Kevin's confused face
  {
    id: 'rock', a: T.rock, b: T.app,
    cam0: {p: [0, 1.5, 1.8], l: [0, 1.4, -2], f: 44}, cam1: {p: [0, 1.5, 1.5], l: [0, 1.4, -2], f: 40}, creep: 0.05,
    view: ({mouth, t}) => (
      <>
        <PlanetScene />
        <Glorp feet={[-1.2, 0, -3.4]} height={2.2} mouth={mouth} ry={0.2} />
        <Person st={{kind: 'kevin', pose: 'raise', expr: 'panic', mouth: 0, variant: 0}} feet={[1.2, 0, -2.6]} height={1.8} ry={-0.2} />
        <Rock p={[0, 1.0 + Math.sin(t * 3) * 0.05, -2.8]} r={0.22} c="#7ff3ff" seed={5} />
        <pointLight position={[0, 1.0, -2.6]} intensity={5} distance={5} color="#7ff3ff" />
      </>
    ),
  },
  // 23 APP: the phone buzzes in his hand
  {
    id: 'app', a: T.app, b: T.star,
    cam0: {p: [0, 1.5, 0.2], l: [0, 1.5, -2.2], f: 38}, cam1: {p: [0, 1.5, 0.0], l: [0, 1.5, -2.2], f: 34}, creep: 0.05,
    view: ({t}) => (
      <>
        <PlanetScene />
        <Pic p={[0, 1.5, -2.2]} s={[0.9, 1.56]} tex={screenTex('Delivery', ['Rate your order', 'Tap a star'], '#2aa6d6', '#0f2f3f')} />
      </>
    ),
  },
  // 24 STAR: "1 star. Delivery took 29 minutes." Kevin's eye twitches
  {
    id: 'star', a: T.star, b: T.earth,
    cam0: {p: [0, 1.5, 0.3], l: [0, 1.5, -2.2], f: 40}, cam1: {p: [0, 1.5, 0.1], l: [0, 1.5, -2.2], f: 34}, creep: 0.05,
    view: () => (
      <>
        <PlanetScene />
        <Pic p={[0, 1.5, -2.2]} s={[0.9, 1.56]} tex={screenTex('1 star', ['Delivery took 29 minutes'], '#ffd60a', '#f7f4ec')} />
      </>
    ),
  },
  // 25 EARTH: crane down to the car in front of the pizza shop, Kevin exhausted
  {
    id: 'earth', a: T.earth, b: T.ding,
    cam0: {p: [0, 12, 14], l: [-6, 4, -10], f: 48}, cam1: {p: [0, 2.4, 6], l: [-6, 1.8, -10], f: 50}, creep: 0.05,
    view: ({mouth}) => (
      <>
        <StreetNight />
        <Car p={[0, 0, -3]} ry={0.25} sign />
        <Person st={{kind: 'kevin', pose: 'slump', expr: 'pain', mouth: 0, variant: 0}} feet={[-0.6, 0.55, -3.6]} height={1.2} />
      </>
    ),
  },
  // 26 DING: phone dings, "New order: ZORB-7 - 4,000 pizzas - Tip: $0"
  {
    id: 'ding', a: T.ding, b: T.pizzas,
    cam0: {p: [0.2, 1.5, 0.1], l: [0, 1.5, -2.2], f: 38}, cam1: {p: [0.2, 1.5, 0.0], l: [0, 1.5, -2.2], f: 34}, creep: 0.05,
    view: () => (
      <>
        <StreetNight />
        <Pic p={[0, 1.5, -2.2]} s={[0.9, 1.56]} tex={screenTex('New order', ['ZORB-7', '4,000 pizzas', 'Tip: $0'], '#d7282f', '#f7f4ec')} />
      </>
    ),
  },
  // 27 FINAL: Kevin slowly turns to camera, deadpan; slow push-in; hard end
  {
    id: 'final', a: T.pizzas, b: T.end,
    cam0: {p: [0, 1.5, 4.2], l: [0, 1.5, -1.5], f: 42}, cam1: {p: [0, 1.5, 2.6], l: [0, 1.5, -1.5], f: 38}, creep: 0.04,
    view: ({mouth}) => (
      <>
        <StreetNight />
        <Person st={{kind: 'kevin', pose: 'stand', expr: 'bored', mouth, variant: 0}} feet={[0, 0, -2]} height={1.8} />
      </>
    ),
  },
];
