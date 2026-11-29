import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INITIAL_COURT_ROTATION,
  rotateCourtPositions,
  getAnimationPoseAtTime,
  getTrajectorySamples,
  calculateQuizResult,
  calculateLearningProgress,
} from './volleyballLogic';
import { QUIZ_QUESTIONS, type TechniqueId } from '../data/volleyballData';

test('clockwise volleyball court rotation moves every player one step and returns after 6 rotations', () => {
  let state = INITIAL_COURT_ROTATION;
  // First clockwise rotation:
  // P5 -> P4, P4 -> P3, P3 -> P2, P2 -> P1, P1 -> P6, P6 -> P5
  state = rotateCourtPositions(state);
  assert.equal(state.rotationCount, 1);
  assert.deepEqual(state.zones, {
    '4': 5,
    '3': 4,
    '2': 3,
    '1': 2,
    '6': 1,
    '5': 6,
  });

  // 5 more rotations return players to initial positions
  for (let i = 0; i < 5; i++) {
    state = rotateCourtPositions(state);
  }
  assert.equal(state.rotationCount, 6);
  assert.deepEqual(state.zones, INITIAL_COURT_ROTATION.zones);
});

test('getAnimationPoseAtTime produces finite poses across all 6 techniques and phases', () => {
  const techniques: TechniqueId[] = [
    'passing-bawah',
    'passing-atas',
    'servis-bawah',
    'servis-atas',
    'smash',
    'block',
  ];

  for (const tech of techniques) {
    const start = getAnimationPoseAtTime(tech, 0);
    const contact = getAnimationPoseAtTime(tech, 0.52);
    const end = getAnimationPoseAtTime(tech, 1);

    assert.equal(start.phaseIndex, 0);
    assert.equal(contact.phaseIndex, 1);
    assert.equal(end.phaseIndex, 2);

    assert.ok(contact.contactIntensity > 0.7, `${tech} should peak contact intensity near mid-clip`);
    assert.ok(Number.isFinite(contact.ball.y) && contact.ball.y > 0);
    assert.ok(Number.isFinite(contact.joints.rightShoulderX));

    // Clamping outside [0, 1]
    const clampedLow = getAnimationPoseAtTime(tech, -0.5);
    const clampedHigh = getAnimationPoseAtTime(tech, 1.8);
    assert.deepEqual(clampedLow, start);
    assert.deepEqual(clampedHigh, end);

    const samples = getTrajectorySamples(tech, 16);
    assert.equal(samples.length, 17);
  }
});

test('calculateQuizResult computes exact score, predicate, and pass threshold', () => {
  const allCorrect: Record<number, number> = {};
  for (const q of QUIZ_QUESTIONS) {
    allCorrect[q.id] = q.correctIndex;
  }
  const perfect = calculateQuizResult(allCorrect, QUIZ_QUESTIONS);
  assert.equal(perfect.scorePercent, 100);
  assert.equal(perfect.correctCount, QUIZ_QUESTIONS.length);
  assert.equal(perfect.predicate, 'Sangat Baik');
  assert.equal(perfect.passed, true);

  // 8 of 10 correct => 80% Baik
  const eightCorrect = { ...allCorrect, [QUIZ_QUESTIONS[0].id]: 99, [QUIZ_QUESTIONS[1].id]: 99 };
  const good = calculateQuizResult(eightCorrect, QUIZ_QUESTIONS);
  assert.equal(good.scorePercent, 80);
  assert.equal(good.predicate, 'Baik');
  assert.equal(good.passed, true);

  // Empty answers => 0% Perlu Latihan
  const empty = calculateQuizResult({}, QUIZ_QUESTIONS);
  assert.equal(empty.scorePercent, 0);
  assert.equal(empty.answeredCount, 0);
  assert.equal(empty.predicate, 'Perlu Latihan');
  assert.equal(empty.passed, false);
});

test('calculateLearningProgress aggregates milestones accurately', () => {
  const initial = calculateLearningProgress({
    inspectedZones: [],
    viewedTechniques3D: [],
    bestQuizScore: null,
  });
  assert.equal(initial.percent, 0);

  const complete = calculateLearningProgress({
    inspectedZones: ['pos1', 'pos3', 'netAntena', 'garisSerang'],
    viewedTechniques3D: ['passing-bawah', 'passing-atas', 'servis-atas', 'smash', 'block'],
    bestQuizScore: 90,
  });
  assert.equal(complete.percent, 100);
  assert.equal(complete.completedSteps, 8);
});
