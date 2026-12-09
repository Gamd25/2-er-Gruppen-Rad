import {verifyGroups} from './shared-logic.js';
// Crypto-starke Ziehung mit Rejection Sampling gegen Modulo-Bias.
export function randomIndex(max) {
  if (!Number.isInteger(max) || max <= 0 || max > 0x100000000) throw new Error('Ungueltiger Zufallsbereich.');
  const bound = Math.floor(0x100000000 / max) * max;
  let n;
  do {
    const one = new Uint32Array(1);
    crypto.getRandomValues(one);
    n = one[0];
  } while (n >= bound);
  return n % max;
}
export function balancedDraw(people, groups) {
  if (!Array.isArray(people) || people.length < 1 || people.length > 160) {
    throw new Error('1 bis 160 eindeutige Check-ins erforderlich.');
  }
  verifyGroups(groups);
  const shuffled = people.slice();
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = randomIndex(i + 1);
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  // Bei ungerader Personenzahl zufaellig, welche der beiden Gruppen eine Person mehr erhaelt.
  const start = randomIndex(2);
  return shuffled.map((person, i) => ({...person, episode: groups[(i + start) % 2]}));
}
