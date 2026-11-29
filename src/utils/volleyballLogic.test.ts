import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INITIAL_COURT_ROTATION,
  QUESTION_TIME_LIMIT_SECONDS,
  rotateCourtPositions,
  getAnimationPoseAtTime,
  getTrajectorySamples,
  isQuestionTimedOut,
  calculateQuizResult,
  calculateLearningProgress,
} from './volleyballLogic';
import {
  buildQuizVoiceScript,
  QUIZ_QUESTIONS,
  VOICE_SCRIPTS,
  type TechniqueId,
} from '../data/volleyballData';
import {
  calculateLandingImpact,
  calculateVolleyballMath,
  simulateBallTrajectory,
} from './stemPhysics';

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
    assert.ok(contact.ball.squash > 0.45, `${tech} should compress ball squash at contact`);
    assert.ok(
      Number.isFinite(contact.joints.fingerCurl) &&
        contact.joints.fingerCurl >= 0 &&
        contact.joints.fingerCurl <= 1,
      `${tech} fingerCurl must stay within [0, 1]`
    );
    assert.ok(Number.isFinite(contact.ball.y) && contact.ball.y > 0);
    assert.ok(Number.isFinite(contact.joints.rightShoulderX));
    assert.ok(Number.isFinite(contact.mainX));
    assert.ok(Number.isFinite(contact.partner.x));
    assert.ok(Number.isFinite(contact.partner.z));
    assert.ok(Number.isFinite(contact.partner.facingYaw));
    assert.ok(Number.isFinite(contact.partner.joints.rightShoulderX));

    const expectsTwoPlayers =
      tech === 'passing-bawah' ||
      tech === 'passing-atas' ||
      tech === 'smash' ||
      tech === 'block';
    assert.equal(
      contact.partner.visible,
      expectsTwoPlayers,
      `${tech} partner visibility should be ${expectsTwoPlayers}`
    );

    // Clamping outside [0, 1]
    const clampedLow = getAnimationPoseAtTime(tech, -0.5);
    const clampedHigh = getAnimationPoseAtTime(tech, 1.8);
    assert.deepEqual(clampedLow, start);
    assert.deepEqual(clampedHigh, end);

    const samples = getTrajectorySamples(tech, 16);
    assert.equal(samples.length, 17);
  }
});

test('calculateQuizResult computes exact score, predicate, pass threshold, and 10-second timeout handling', () => {
  assert.equal(QUIZ_QUESTIONS.length, 5);
  assert.equal(QUESTION_TIME_LIMIT_SECONDS, 10);
  assert.equal(isQuestionTimedOut(-1), true);
  assert.equal(isQuestionTimedOut(0), false);

  const allCorrect: Record<number, number> = {};
  for (const q of QUIZ_QUESTIONS) {
    allCorrect[q.id] = q.correctIndex;
  }
  const perfect = calculateQuizResult(allCorrect, QUIZ_QUESTIONS);
  assert.equal(perfect.scorePercent, 100);
  assert.equal(perfect.correctCount, 5);
  assert.equal(perfect.predicate, 'Sangat Baik');
  assert.equal(perfect.passed, true);

  // 4 of 5 correct => 80% Baik
  const fourCorrect = { ...allCorrect, [QUIZ_QUESTIONS[0].id]: 99 };
  const good = calculateQuizResult(fourCorrect, QUIZ_QUESTIONS);
  assert.equal(good.scorePercent, 80);
  assert.equal(good.predicate, 'Baik');
  assert.equal(good.passed, true);

  // Timed-out sentinel (-1) is not counted in answeredCount and scores 0
  const oneTimedOut = calculateQuizResult(
    {
      [QUIZ_QUESTIONS[0].id]: -1,
      [QUIZ_QUESTIONS[1].id]: QUIZ_QUESTIONS[1].correctIndex,
    },
    QUIZ_QUESTIONS
  );
  assert.equal(oneTimedOut.answeredCount, 1);
  assert.equal(oneTimedOut.correctCount, 1);
  assert.equal(oneTimedOut.scorePercent, 20);
  assert.equal(oneTimedOut.passed, false);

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

test('all narrator voice scripts greet Sobat MPI di manapun Anda berada without SMPN 3 Balung', () => {
  const allScripts = [
    VOICE_SCRIPTS.tujuan,
    VOICE_SCRIPTS.materi,
    VOICE_SCRIPTS.stem,
    ...Object.values(VOICE_SCRIPTS.techniques),
    buildQuizVoiceScript(1, QUIZ_QUESTIONS.length, QUIZ_QUESTIONS[0], false),
    buildQuizVoiceScript(1, QUIZ_QUESTIONS.length, QUIZ_QUESTIONS[0], true),
  ];

  for (const script of allScripts) {
    assert.ok(
      script.includes('Sobat MPI di manapun Anda berada'),
      `Script must greet Sobat MPI di manapun Anda berada: ${script.slice(0, 80)}`
    );
    assert.equal(
      /SMP\s*(?:Negeri\s*)?3\s*Balung/i.test(script),
      false,
      `Script should not mention SMPN 3 Balung: ${script.slice(0, 80)}`
    );
  }
});

test('STEM volleyball physics, engineering landing impact, and court math are accurate', () => {
  const serve = simulateBallTrajectory({
    angleDeg: 14,
    speedMs: 15,
    releaseHeightM: 2.25,
    launchDistFromNetM: 9.0,
    netCategory: 'putra',
  });
  assert.equal(serve.netHeightM, 2.43);
  assert.equal(serve.status, 'MASUK');
  assert.ok(serve.landingX > 9 && serve.landingX <= 18);
  assert.ok(serve.kineticEnergyJ > 30);

  const outServe = simulateBallTrajectory({
    angleDeg: 35,
    speedMs: 22,
    releaseHeightM: 2.2,
    launchDistFromNetM: 9.0,
    netCategory: 'putra',
  });
  assert.equal(outServe.status, 'KELUAR_GARIS');

  const netHit = simulateBallTrajectory({
    angleDeg: -5,
    speedMs: 10,
    releaseHeightM: 1.0,
    launchDistFromNetM: 8.5,
    netCategory: 'putra',
  });
  assert.equal(netHit.status, 'SANGKUT_NET');

  const stiff = calculateLandingImpact({
    playerMassKg: 50,
    jumpHeightM: 0.6,
    kneeFlexStopM: 0.06,
  });
  const cushioned = calculateLandingImpact({
    playerMassKg: 50,
    jumpHeightM: 0.6,
    kneeFlexStopM: 0.3,
  });
  assert.equal(stiff.safetyStatus, 'RISIKO_TINGGI');
  assert.equal(cushioned.safetyStatus, 'AMAN');
  assert.ok(stiff.impactForceN > cushioned.impactForceN * 3);

  const math = calculateVolleyballMath(45);
  assert.equal(math.courtAreaM2, 162);
  assert.equal(math.halfCourtAreaM2, 81);
  assert.equal(math.attackZoneAreaM2, 27);
  assert.equal(math.perimeterM, 54);
  assert.equal(math.reflectionAngleDeg, 70);
});
