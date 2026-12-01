/** Sets: each one is real 3D geometry dressed with the painted textures from world.tsx. */
import React from 'react';
import * as THREE from 'three';
import {
  Alien, Astronaut, Box, Car, Cone, Cyl, Glorp, GlassCase, House, Lamp, Person, Pic, PlanetGround, Rock,
  RoundDoor, Satellite, SkyDome, SunDisc, Sphere, TexBox, UFO, Clouds, Crystal, asphaltTex, pavementTex,
  grassTex, neonTex, screenTex, starTex, skyTex, moonTex, earthTex, plankTex, brickTex, windowTex, Clouds as _C,
} from './world';

/** Night town street: wet road, pavement, row of brick houses with lit windows, pizza shop with neon, lamps. */
export const StreetNight: React.FC<{shopNeon?: boolean}> = () => (
  <>
    <SkyDome tex={starTex()} />
    {/* road and pavements */}
    <mesh position={[0, 0, -20]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[18, 120]} />
      <meshLambertMaterial map={asphaltTex()} />
    </mesh>
    <mesh position={[-9.6, 0.04, -20]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[4, 120]} />
      <meshLambertMaterial map={pavementTex()} />
    </mesh>
    <mesh position={[9.6, 0.04, -20]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[4, 120]} />
      <meshLambertMaterial map={pavementTex()} />
    </mesh>
    {/* houses on the right */}
    <House p={[13, 0, -6]} s={[6, 8, 6]} colour="#a8553e" seed={3} r={0} />
    <House p={[13, 0, -16]} s={[6, 10, 6]} colour="#c48a52" seed={8} />
    <House p={[13, 0, -26]} s={[6, 7, 6]} colour="#8c6b8a" seed={14} />
    {/* pizza shop on the left with neon */}
    <TexBox p={[-13, 3.5, -12]} s={[8, 7, 7]} side={brickTex('#8c3b3b', 5)} front={windowTex('#8c3b3b', 5)} />
    <Box p={[-13, 0.3, -8.4]} s={[8.2, 0.6, 0.6]} c="#d7282f" />
    <Pic p={[-13, 6.4, -8.4]} s={[6.2, 1.9]} tex={neonTex('PIZZA', '#ff2e63')} />
    <Pic p={[-13, 3.0, -8.4]} s={[4.5, 2.6]} tex={windowTex('#ffd27a', 2)} />
    {/* more houses on the left */}
    <House p={[-14, 0, -24]} s={[6, 9, 6]} colour="#5a7aa6" seed={21} />
    <House p={[-14, 0, -34]} s={[6, 7, 6]} colour="#a8553e" seed={22} />
    {/* lamp posts and cars */}
    <Lamp p={[-8.2, 0, -4]} />
    <Lamp p={[8.2, 0, -10]} />
    <Lamp p={[-8.2, 0, -22]} />
    <Car p={[6.2, 0, -2]} ry={Math.PI} sign={false} />
    <Box p={[-6.3, 0.5, -3]} s={[0.9, 1.0, 0.9]} c="#3f5b4a" />
    <Cyl p={[-6.7, 0.5, -3.5]} r={0.35} h={0.9} c="#4a4a52" />
  </>
);

/** Interior of the yellow hatchback at night: dashboard, windscreen with night sky, GPS screen, steering wheel. */
export const CarInside: React.FC<{gps?: boolean}> = ({gps = true}) => (
  <>
    <SkyDome tex={starTex()} />
    {/* dashboard and pillars */}
    <Box p={[0, 0.95, -1.6]} s={[2.4, 0.5, 0.9]} c="#2a2a33" />
    <Box p={[-1.25, 1.4, -1.4]} s={[0.25, 1.6, 2.4]} c="#3a3a44" />
    <Box p={[1.25, 1.4, -1.4]} s={[0.25, 1.6, 2.4]} c="#3a3a44" />
    <Box p={[0, 2.2, -1.4]} s={[2.5, 0.2, 2.4]} c="#3a3a44" />
    {/* windscreen showing the sky */}
    <Pic p={[0, 1.6, -3.4]} s={[4.8, 2.8]} tex={starTex()} />
    {/* GPS */}
    {gps && <Pic p={[0.05, 1.15, -1.1]} s={[0.9, 0.9]} tex={screenTex('GPS', ['Continue straight', '400,000,000 mi'], '#2aa6d6', '#0f2f3f')} rx={-0.5} />}
    {/* steering wheel */}
    <mesh position={[-0.55, 1.2, -0.7]} rotation={[0.5, 0, 0]}>
      <torusGeometry args={[0.32, 0.05, 10, 28]} />
      <meshLambertMaterial color="#1d1d22" />
    </mesh>
    {/* fuzzy dice */}
    <Sphere p={[-0.35, 1.9, -2.3]} r={0.12} c="#d7282f" />
    <Sphere p={[0.1, 1.85, -2.3]} r={0.12} c="#d7282f" />
    <Cyl p={[-0.2, 2.02, -2.3]} r={0.01} h={0.4} c="#222" />
    {/* seats */}
    <Box p={[-0.6, 0.6, 0.1]} s={[0.8, 0.8, 0.8]} c="#4c5a72" />
    <Box p={[0.9, 0.6, 0.1]} s={[0.8, 0.8, 0.8]} c="#4c5a72" />
  </>
);

/** Pizza box on the passenger seat, with the seatbelt across it. */
export const PizzaOnSeat: React.FC<{belt?: number}> = ({belt = 1}) => (
  <group position={[0.9, 1.05, -0.02]}>
    <TexBox p={[0, 0, 0]} s={[0.7, 0.14, 0.7]} side={plankTex()} front={plankTex()} top="#e8b36a" />
    <Box p={[0, 0.08, 0]} s={[0.72, 0.05, 0.72]} c="#d7282f" />
    {/* seatbelt drawn across the box, pulled to the buckle as belt goes 0->1 */}
    <Box p={[-0.1 + 0.1 * belt, 0.2, 0.1]} s={[0.07, 0.08, 0.9]} c="#222" r={0.15} />
  </group>
);

/** Daytime sky with painted clouds (the beam scene). */
export const DaySky: React.FC = () => (
  <>
    <SkyDome tex={skyTex('day', [[0, '#3e7fd2'], [0.55, '#8fb9e6'], [1, '#f1e4c6']])} />
    <Clouds seed={7} n={12} span={70} y={[22, 46]} z={-70} />
  </>
);

/** Open space: stars, the Moon with craters, Earth, a satellite, clouds. */
export const SpaceScene: React.FC = () => (
  <>
    <SkyDome tex={skyTex('space', [[0, '#04050f'], [0.5, '#15103a'], [1, '#2a1a4a']])} />
    <Sphere p={[-40, 26, -150]} r={26} c="#ffffff" basic />
    <mesh position={[-40, 26, -149]}>
      <sphereGeometry args={[26, 32, 20]} />
      <meshLambertMaterial map={moonTex()} />
    </mesh>
    <mesh position={[120, -50, -320]}>
      <sphereGeometry args={[46, 32, 20]} />
      <meshLambertMaterial map={earthTex()} />
    </mesh>
  </>
);

/** Purple planet: pink sky, two suns, crystal trees, floating rocks, painted ground. */
export const PlanetScene: React.FC = () => (
  <>
    <SkyDome tex={skyTex('planet', [[0, '#ff7ab6'], [0.5, '#c46bd6'], [1, '#6a2fb0']])} />
    <SunDisc p={[-38, 40, -150]} r={14} c="#ffd27a" />
    <SunDisc p={[46, 32, -170]} r={9} c="#ffb347" />
    <PlanetGround y={0} />
    {[[-9, -8], [-4, -18], [7, -12], [11, -22], [-13, -30]].map(([x, z], i) => (
      <Crystal key={i} p={[x, 0, z]} h={3 + (i % 3)} c={['#7ff3ff', '#b58bff', '#ff9ad5', '#9bffd4', '#ffd27a'][i]} ry={i} />
    ))}
    <Rock p={[-6, 6, -14]} r={0.9} c="#8e7aa8" seed={1} />
    <Rock p={[4, 9, -20]} r={1.3} c="#8e7aa8" seed={2} />
    <Rock p={[-12, 4, -18]} r={0.7} c="#9a88b8" seed={3} />
  </>
);

/** Giant round alien door and aliens peeking, for the doorstep and the reveal. */
export const AlienHouse: React.FC<{open?: number; doorZ?: number}> = ({open = 0, doorZ = -9}) => (
  <>
    <PlanetScene />
    <RoundDoor p={[0, 2.8, doorZ]} r={4} open={open} />
  </>
);

/** Alien museum: dark gallery, glass case with spotlights, aliens taking photos. */
export const Museum: React.FC = () => (
  <>
    <SkyDome tex={skyTex('gallery', [[0, '#1a1433'], [1, '#0b0820']])} />
    <mesh position={[0, 0, -10]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[40, 40]} />
      <meshLambertMaterial map={plankTex()} />
    </mesh>
    <GlassCase p={[0, 0, -6]} />
    <Box p={[-4, 1.2, -8]} s={[0.4, 2.4, 0.4]} c="#5a4a7a" />
    <Box p={[4, 1.2, -8]} s={[0.4, 2.4, 0.4]} c="#5a4a7a" />
    <pointLight position={[-4, 3, -4]} intensity={8} distance={12} color="#ffe9a0" />
    <pointLight position={[4, 3, -4]} intensity={8} distance={12} color="#ffe9a0" />
  </>
);

/** Night shop front with the car parked beside it (the closing shot). */
export const ShopFront: React.FC = () => (
  <>
    <StreetNight />
  </>
);

export {Person, Alien, Astronaut, Glorp, Car, UFO, Satellite, Cone, Rock, Crystal, GlassCase, Sphere, Box, Pic, TexBox, Lamp, House, SkyDome, SunDisc, Clouds, Cyl, neonTex, screenTex, _C};
