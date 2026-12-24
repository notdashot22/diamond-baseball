import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import {
  awayTeam,
  homeTeam,
  initialState,
  recordBall,
  recordFoul,
  recordHit,
  recordOut,
  recordStrike,
} from '../src/domain.ts';

beforeEach(() => {
  awayTeam.runs = 0;
  awayTeam.batterIndex = 0;
  homeTeam.runs = 0;
  homeTeam.batterIndex = 0;
  for (const team of [awayTeam, homeTeam]) {
    for (const player of team.roster) {
      player.batting = { hits: 0, atBats: 0, homeRuns: 0, rbi: 0 };
      player.pitching = { inningsOuts: 0, strikeouts: 0, pitches: 0 };
    }
  }
});

test('three strikes retire the batter and clear the count', () => {
  const game = initialState();
  assert.equal(recordStrike(game), 'STRIKE');
  assert.equal(recordStrike(game), 'STRIKE');
  assert.equal(recordStrike(game), 'STRIKEOUT');
  assert.equal(game.outs, 1);
  assert.equal(game.strikes, 0);
  assert.equal(awayTeam.batterIndex, 1);
  assert.equal(homeTeam.roster[9].pitching.strikeouts, 1);
});

test('foul balls add a strike only before two strikes', () => {
  const game = initialState();
  recordStrike(game);
  recordFoul(game);
  assert.equal(game.strikes, 2);
  recordFoul(game);
  assert.equal(game.strikes, 2);
});

test('four balls force a run home with the bases loaded', () => {
  const game = initialState();
  game.bases = [true, true, true];
  for (let pitch = 0; pitch < 4; pitch += 1) recordBall(game);
  assert.equal(awayTeam.runs, 1);
  assert.deepEqual(game.bases, [true, true, true]);
  assert.equal(awayTeam.roster[0].batting.rbi, 1);
  assert.equal(awayTeam.batterIndex, 1);
});

test('third out ends the half and clears runners', () => {
  const game = initialState();
  game.outs = 2;
  game.bases = [true, true, false];
  recordOut(game);
  assert.equal(game.half, 'bottom');
  assert.equal(game.outs, 0);
  assert.deepEqual(game.bases, [false, false, false]);
});

test('a home run in the bottom of the ninth ends the game', () => {
  const game = initialState();
  game.inning = 9;
  game.half = 'bottom';
  recordHit(game, homeTeam.batterIndex, 4);
  assert.equal(homeTeam.runs, 1);
  assert.equal(game.over, true);
});
