export type Hand = 'R' | 'L' | 'S';
export type Position = 'C' | '1B' | '2B' | '3B' | 'SS' | 'LF' | 'CF' | 'RF' | 'SP';
export type FaceShape = 'round' | 'oval' | 'square';
export type Half = 'top' | 'bottom';
export type PitchType = '4-seam' | 'changeup' | 'slider' | 'curveball';
export type SwingType = 'contact' | 'power' | 'bunt';

export interface Player {
  firstName: string;
  lastName: string;
  number: number;
  age: number;
  position: Position;
  positionRange: Position[];
  bats: Hand;
  throws: Hand;
  faceShape: FaceShape;
  skin: string;
  hair: string;
  hairColor: string;
  facialHair: string;
  height: string;
  weight: number;
  ratings: Record<string, number>;
  batting: { hits: number; atBats: number; homeRuns: number; rbi: number };
  pitching: { inningsOuts: number; strikeouts: number; pitches: number };
}

export interface Team {
  name: string;
  abbreviation: string;
  color: string;
  accent: string;
  roster: Player[];
  runs: number;
  batterIndex: number;
}

export interface GameState {
  inning: number;
  half: Half;
  outs: number;
  balls: number;
  strikes: number;
  bases: [boolean, boolean, boolean];
  over: boolean;
}

const hitterRatings = (contact: number, power: number, speed: number, fielding: number, throwing: number) => ({
  contact, power, speed, fielding, throwing,
});
const pitcherRatings = (velocity: number, breakRating: number, command: number, stamina: number, composure: number) => ({
  velocity, break: breakRating, command, stamina, composure,
});
const faceShapes: FaceShape[] = ['round', 'oval', 'square'];
const positionRanges: Record<Position, Position[]> = {
  C: ['C'], '1B': ['1B'], '2B': ['2B', 'SS'], '3B': ['3B', '1B'], SS: ['SS', '2B'],
  LF: ['LF', 'CF', 'RF'], CF: ['CF', 'LF', 'RF'], RF: ['RF', 'CF', 'LF'], SP: ['SP'],
};

function batter(
  firstName: string, lastName: string, number: number, age: number, position: Position,
  bats: Hand, skin: string, hair: string, hairColor: string, facialHair: string,
  height: string, weight: number, ratings: Record<string, number>,
): Player {
  return {
    firstName, lastName, number, age, position, positionRange: positionRanges[position], bats,
    throws: number % 3 === 0 ? 'L' : 'R', faceShape: faceShapes[number % faceShapes.length],
    skin, hair, hairColor, facialHair, height, weight, ratings,
    batting: { hits: 0, atBats: 0, homeRuns: 0, rbi: 0 },
    pitching: { inningsOuts: 0, strikeouts: 0, pitches: 0 },
  };
}

function pitcher(
  firstName: string, lastName: string, number: number, age: number, skin: string, hair: string,
  hairColor: string, facialHair: string, height: string, weight: number, ratings: Record<string, number>,
): Player {
  return {
    firstName, lastName, number, age, position: 'SP', positionRange: ['SP'], bats: 'R',
    throws: number % 2 === 0 ? 'L' : 'R', faceShape: faceShapes[number % faceShapes.length], skin, hair, hairColor,
    facialHair, height, weight, ratings,
    batting: { hits: 0, atBats: 0, homeRuns: 0, rbi: 0 },
    pitching: { inningsOuts: 0, strikeouts: 0, pitches: 0 },
  };
}

export const awayTeam: Team = {
  name: 'Comets', abbreviation: 'COM', color: '#e87539', accent: '#ffe2b8', runs: 0, batterIndex: 0,
  roster: [
    batter('Jules', 'Lane', 12, 24, 'CF', 'S', '#b9744d', 'short', '#171b22', 'none', '6\'0"', 185, hitterRatings(81, 74, 88, 78, 70)),
    batter('Milo', 'Reed', 4, 27, 'SS', 'R', '#e3b58f', 'curly', '#4b3023', 'stubble', '5\'11"', 178, hitterRatings(77, 68, 84, 86, 82)),
    batter('Tess', 'Morgan', 21, 25, 'RF', 'L', '#79513b', 'long', '#19151b', 'none', '5\'9"', 165, hitterRatings(74, 87, 72, 76, 80)),
    batter('Owen', 'Price', 8, 29, '1B', 'R', '#d2a27d', 'shag', '#9d6034', 'beard', '6\'3"', 218, hitterRatings(72, 91, 56, 70, 72)),
    batter('Nia', 'Brooks', 16, 23, 'LF', 'L', '#9c6248', 'braids', '#141b25', 'none', '5\'8"', 158, hitterRatings(83, 72, 82, 80, 74)),
    batter('Eli', 'Santos', 2, 26, '3B', 'R', '#e7bf9c', 'short', '#503a2a', 'mustache', '6\'1"', 196, hitterRatings(76, 80, 68, 75, 86)),
    batter('Remy', 'Cole', 33, 22, '2B', 'S', '#c98762', 'curly', '#24202a', 'none', '5\'10"', 172, hitterRatings(79, 63, 90, 83, 74)),
    batter('Ari', 'Bennett', 19, 28, 'C', 'R', '#d9a780', 'buzz', '#392b25', 'stubble', '6\'0"', 205, hitterRatings(68, 76, 48, 88, 89)),
    batter('Kai', 'Foster', 7, 24, 'LF', 'L', '#744a38', 'long', '#141414', 'none', '6\'2"', 190, hitterRatings(71, 82, 77, 72, 78)),
    pitcher('Micah', 'Stone', 31, 27, '#e3b58f', 'short', '#4b3023', 'stubble', '6\'2"', 205, pitcherRatings(94, 78, 77, 81, 80)),
  ],
};

export const homeTeam: Team = {
  name: 'Harbor', abbreviation: 'HBR', color: '#398d9b', accent: '#d8f0ed', runs: 0, batterIndex: 0,
  roster: [
    batter('Sage', 'Rivera', 5, 25, 'CF', 'L', '#9c6248', 'braids', '#1b161e', 'none', '5\'10"', 170, hitterRatings(80, 72, 88, 81, 78)),
    batter('Noah', 'Cruz', 11, 28, 'SS', 'R', '#c98762', 'short', '#211b1b', 'beard', '6\'1"', 190, hitterRatings(78, 78, 79, 84, 85)),
    batter('Ivy', 'Chen', 24, 24, 'RF', 'S', '#ecc8a8', 'long', '#30241d', 'none', '5\'8"', 160, hitterRatings(84, 80, 81, 78, 79)),
    batter('Leo', 'Grant', 44, 30, '1B', 'R', '#e0b48d', 'shag', '#815131', 'mustache', '6\'4"', 225, hitterRatings(73, 93, 52, 72, 74)),
    batter('Mara', 'King', 3, 26, 'LF', 'L', '#80523c', 'curly', '#15151b', 'none', '5\'9"', 168, hitterRatings(82, 70, 85, 82, 73)),
    batter('Ezra', 'Wells', 17, 23, '3B', 'R', '#bc7957', 'buzz', '#291e19', 'stubble', '6\'0"', 188, hitterRatings(76, 84, 73, 77, 82)),
    batter('June', 'Park', 9, 27, '2B', 'L', '#f0d1b3', 'short', '#33251d', 'none', '5\'7"', 154, hitterRatings(79, 67, 87, 85, 71)),
    batter('Cal', 'Dawson', 28, 29, 'C', 'R', '#d29b77', 'shag', '#6c4935', 'beard', '6\'1"', 210, hitterRatings(70, 77, 54, 86, 90)),
    batter('Luca', 'Mills', 6, 22, 'RF', 'S', '#9a6249', 'curly', '#19151a', 'none', '5\'11"', 176, hitterRatings(74, 79, 83, 76, 78)),
    pitcher('Drew', 'Finch', 47, 26, '#84533d', 'curly', '#241919', 'none', '6\'0"', 190, pitcherRatings(91, 83, 84, 86, 88)),
  ],
};

export const initialState = (): GameState => ({
  inning: 1, half: 'top', outs: 0, balls: 0, strikes: 0, bases: [false, false, false], over: false,
});

export function getSides(half: Half) {
  return half === 'top'
    ? { offense: awayTeam, defense: homeTeam, userBats: true }
    : { offense: homeTeam, defense: awayTeam, userBats: false };
}

export function getCurrentBatter(team: Team) {
  return team.roster[team.batterIndex % 9];
}

export function getCurrentPitcher(team: Team) {
  return team.roster[9];
}

export function battingAverage(player: Player) {
  return player.batting.atBats === 0 ? '.000' : (player.batting.hits / player.batting.atBats).toFixed(3).replace(/^0/, '');
}

export function recordBall(state: GameState) {
  state.balls += 1;
  if (state.balls === 4) {
    const { offense } = getSides(state.half);
    const runsBefore = offense.runs;
    advanceWalk(state);
    getCurrentBatter(offense).batting.rbi += offense.runs - runsBefore;
    finishPlateAppearance(state);
    if (state.half === 'bottom' && state.inning >= 9 && homeTeam.runs > awayTeam.runs) {
      state.over = true;
    }
    return 'WALK';
  }
  return 'BALL';
}

export function recordStrike(state: GameState) {
  state.strikes += 1;
  if (state.strikes === 3) {
    const { offense, defense } = getSides(state.half);
    getCurrentBatter(offense).batting.atBats += 1;
    defense.roster[9].pitching.strikeouts += 1;
    defense.roster[9].pitching.inningsOuts += 1;
    state.outs += 1;
    offense.batterIndex = (offense.batterIndex + 1) % 9;
    resetCount(state);
    finishHalfIfNeeded(state);
    return 'STRIKEOUT';
  }
  return 'STRIKE';
}

export function recordFoul(state: GameState) {
  if (state.strikes < 2) state.strikes += 1;
}

export function recordOut(state: GameState) {
  const { offense, defense } = getSides(state.half);
  getCurrentBatter(offense).batting.atBats += 1;
  offense.batterIndex = (offense.batterIndex + 1) % 9;
  defense.roster[9].pitching.inningsOuts += 1;
  state.outs += 1;
  finishPlateAppearance(state);
  finishHalfIfNeeded(state);
}

export function recordHit(state: GameState, batterIndex: number, basesEarned: number) {
  const { offense } = getSides(state.half);
  const hitter = offense.roster[batterIndex];
  hitter.batting.hits += 1;
  hitter.batting.atBats += 1;
  if (basesEarned === 4) hitter.batting.homeRuns += 1;

  const moved: [boolean, boolean, boolean] = [false, false, false];
  let runs = 0;
  for (let base = 2; base >= 0; base -= 1) {
    if (!state.bases[base]) continue;
    const destination = base + basesEarned;
    if (destination >= 3) runs += 1;
    else moved[destination] = true;
  }
  if (basesEarned === 4) runs += 1;
  else moved[basesEarned - 1] = true;
  state.bases = moved;
  offense.runs += runs;
  hitter.batting.rbi += runs;
  finishPlateAppearance(state);
  if (state.half === 'bottom' && state.inning >= 9 && homeTeam.runs > awayTeam.runs) {
    state.over = true;
  }
}

export function finishPlateAppearance(state: GameState) {
  const { offense } = getSides(state.half);
  offense.batterIndex = (offense.batterIndex + 1) % 9;
  resetCount(state);
}

export function advanceWalk(state: GameState) {
  const { offense } = getSides(state.half);
  if (!state.bases[0]) {
    state.bases[0] = true;
    return;
  }
  if (state.bases[1]) {
    if (state.bases[2]) offense.runs += 1;
    state.bases[2] = true;
  } else {
    state.bases[1] = true;
  }
  state.bases[0] = true;
}

export function resetCount(state: GameState) {
  state.balls = 0;
  state.strikes = 0;
}

export function finishHalfIfNeeded(state: GameState) {
  if (state.outs < 3) return;
  state.outs = 0;
  state.balls = 0;
  state.strikes = 0;
  state.bases = [false, false, false];
  if (state.half === 'top') {
    if (state.inning >= 9 && homeTeam.runs > awayTeam.runs) {
      state.over = true;
      return;
    }
    state.half = 'bottom';
    return;
  }
  if (state.inning >= 9 && awayTeam.runs !== homeTeam.runs) {
    state.over = true;
    return;
  }
  state.inning += 1;
  state.half = 'top';
}

export const pitchSpeeds: Record<PitchType, number> = {
  '4-seam': 94,
  changeup: 82,
  slider: 86,
  curveball: 78,
};
