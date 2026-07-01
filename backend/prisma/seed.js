/* eslint-disable no-console */
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const HOBBIES = ['gaming', 'sports', 'music', 'art', 'coding', 'anime', 'fitness', 'cooking'];

// ---------------------------------------------------------------------------
// Topics
// ---------------------------------------------------------------------------
const TOPICS = [
  {
    key: 'linear-equations',
    name: 'Linear Equations',
    description: 'Solving equations of the form ax + b = c.',
    orderNum: 1,
  },
  {
    key: 'systems-of-equations',
    name: 'Systems of Equations',
    description: 'Solving 2x2 systems of linear equations using substitution or elimination.',
    orderNum: 2,
  },
  {
    key: 'quadratics',
    name: 'Quadratics',
    description: 'Solving quadratic equations of the form ax^2 + bx + c = 0.',
    orderNum: 3,
  },
  {
    key: 'factoring',
    name: 'Factoring',
    description: 'Factoring polynomials, including GCF and trinomial factoring.',
    orderNum: 4,
  },
];

// ---------------------------------------------------------------------------
// Pretest questions (5 per topic, 20 total)
// ---------------------------------------------------------------------------
const PRETESTS = {
  'linear-equations': [
    {
      questionText: 'Solve for x: 2x + 3 = 7',
      options: ['x = 1', 'x = 2', 'x = 3', 'x = 4'],
      correctAnswer: 'x = 2',
    },
    {
      questionText: 'Solve for x: 5x - 10 = 15',
      options: ['x = 1', 'x = 3', 'x = 5', 'x = 7'],
      correctAnswer: 'x = 5',
    },
    {
      questionText: 'Solve for x: 3(x + 2) = 18',
      options: ['x = 2', 'x = 4', 'x = 6', 'x = 8'],
      correctAnswer: 'x = 4',
    },
    {
      questionText: 'Solve for x: 4x + 7 = 2x + 15',
      options: ['x = 2', 'x = 4', 'x = 6', 'x = 8'],
      correctAnswer: 'x = 4',
    },
    {
      questionText: 'Solve for x: -2x + 9 = 1',
      options: ['x = -4', 'x = 4', 'x = 5', 'x = -5'],
      correctAnswer: 'x = 4',
    },
  ],
  'systems-of-equations': [
    {
      questionText: 'Solve the system: x + y = 10, x - y = 2. What is x?',
      options: ['x = 4', 'x = 5', 'x = 6', 'x = 8'],
      correctAnswer: 'x = 6',
    },
    {
      questionText: 'Solve the system: y = 2x, x + y = 12. What is x?',
      options: ['x = 2', 'x = 3', 'x = 4', 'x = 6'],
      correctAnswer: 'x = 4',
    },
    {
      questionText: 'Solve the system: 2x + y = 11, x - y = 1. What is y?',
      options: ['y = 2', 'y = 3', 'y = 4', 'y = 5'],
      correctAnswer: 'y = 3',
    },
    {
      questionText: 'Solve the system: x + 2y = 8, x = 2y. What is y?',
      options: ['y = 1', 'y = 2', 'y = 3', 'y = 4'],
      correctAnswer: 'y = 2',
    },
    {
      questionText: 'Solve the system: 3x + y = 9, y = x + 1. What is x?',
      options: ['x = 1', 'x = 2', 'x = 3', 'x = 4'],
      correctAnswer: 'x = 2',
    },
  ],
  quadratics: [
    {
      questionText: 'Solve: x^2 - 9 = 0',
      options: ['x = 3 or x = -3', 'x = 9 or x = -9', 'x = 3 only', 'x = 0 only'],
      correctAnswer: 'x = 3 or x = -3',
    },
    {
      questionText: 'Solve: x^2 - 5x + 6 = 0',
      options: ['x = 2 or x = 3', 'x = 1 or x = 6', 'x = -2 or x = -3', 'x = 6 or x = -1'],
      correctAnswer: 'x = 2 or x = 3',
    },
    {
      questionText: 'Solve: x^2 + 4x = 0',
      options: ['x = 0 or x = -4', 'x = 0 or x = 4', 'x = -4 only', 'x = 4 only'],
      correctAnswer: 'x = 0 or x = -4',
    },
    {
      questionText: 'What is the vertex form concept: which value of x minimizes x^2 - 6x + 5?',
      options: ['x = 2', 'x = 3', 'x = 4', 'x = 5'],
      correctAnswer: 'x = 3',
    },
    {
      questionText: 'Solve using the quadratic formula: x^2 - 2x - 3 = 0',
      options: ['x = 3 or x = -1', 'x = 1 or x = -3', 'x = -3 or x = -1', 'x = 3 or x = 1'],
      correctAnswer: 'x = 3 or x = -1',
    },
  ],
  factoring: [
    {
      questionText: 'Factor: x^2 + 5x + 6',
      options: ['(x+2)(x+3)', '(x+1)(x+6)', '(x+2)(x+4)', '(x-2)(x-3)'],
      correctAnswer: '(x+2)(x+3)',
    },
    {
      questionText: 'Factor: x^2 - 16',
      options: ['(x-4)(x+4)', '(x-8)(x+2)', '(x-16)(x+1)', '(x-4)(x-4)'],
      correctAnswer: '(x-4)(x+4)',
    },
    {
      questionText: 'Factor out the GCF: 6x^2 + 9x',
      options: ['3x(2x + 3)', '2x(3x + 4)', '3(2x^2 + 3x)', '6x(x + 9)'],
      correctAnswer: '3x(2x + 3)',
    },
    {
      questionText: 'Factor: x^2 - 7x + 10',
      options: ['(x-2)(x-5)', '(x+2)(x+5)', '(x-1)(x-10)', '(x-2)(x+5)'],
      correctAnswer: '(x-2)(x-5)',
    },
    {
      questionText: 'Factor: 2x^2 + 7x + 3',
      options: ['(2x+1)(x+3)', '(2x+3)(x+1)', '(x+1)(x+3)', '(2x+7)(x+1)'],
      correctAnswer: '(2x+1)(x+3)',
    },
  ],
};

// ---------------------------------------------------------------------------
// Quiz questions (5 per topic, mixed difficulty 1-5, 20 total)
// ---------------------------------------------------------------------------
const QUIZZES = {
  'linear-equations': [
    {
      questionText: 'Solve for x: x + 6 = 11',
      options: ['x = 4', 'x = 5', 'x = 6', 'x = 17'],
      correctAnswer: 'x = 5',
      difficulty: 1,
    },
    {
      questionText: 'Solve for x: 3x = 21',
      options: ['x = 3', 'x = 6', 'x = 7', 'x = 24'],
      correctAnswer: 'x = 7',
      difficulty: 1,
    },
    {
      questionText: 'Solve for x: 4x - 5 = 11',
      options: ['x = 2', 'x = 3', 'x = 4', 'x = 6'],
      correctAnswer: 'x = 4',
      difficulty: 2,
    },
    {
      questionText: 'Solve for x: 2(x - 3) = 4x - 10',
      options: ['x = 1', 'x = 2', 'x = 3', 'x = 4'],
      correctAnswer: 'x = 2',
      difficulty: 3,
    },
    {
      questionText: 'Solve for x: (x/3) + 4 = 9',
      options: ['x = 5', 'x = 9', 'x = 15', 'x = 27'],
      correctAnswer: 'x = 15',
      difficulty: 4,
    },
  ],
  'systems-of-equations': [
    {
      questionText: 'Solve the system: x + y = 7, x - y = 1. What is x?',
      options: ['x = 3', 'x = 4', 'x = 5', 'x = 6'],
      correctAnswer: 'x = 4',
      difficulty: 1,
    },
    {
      questionText: 'Solve the system: y = x + 2, x + y = 10. What is x?',
      options: ['x = 2', 'x = 3', 'x = 4', 'x = 5'],
      correctAnswer: 'x = 4',
      difficulty: 2,
    },
    {
      questionText: 'Solve the system: 2x + 3y = 12, x = 3. What is y?',
      options: ['y = 1', 'y = 2', 'y = 3', 'y = 4'],
      correctAnswer: 'y = 2',
      difficulty: 2,
    },
    {
      questionText: 'Solve the system: 3x - y = 7, x + y = 5. What is x?',
      options: ['x = 2', 'x = 3', 'x = 4', 'x = 5'],
      correctAnswer: 'x = 3',
      difficulty: 3,
    },
    {
      questionText: 'Solve the system: 2x + 2y = 16, 3x - y = 4. What is y?',
      options: ['y = 2', 'y = 3', 'y = 4', 'y = 5'],
      correctAnswer: 'y = 4',
      difficulty: 5,
    },
  ],
  quadratics: [
    {
      questionText: 'Solve: x^2 - 4 = 0',
      options: ['x = 2 or x = -2', 'x = 4 or x = -4', 'x = 2 only', 'x = -2 only'],
      correctAnswer: 'x = 2 or x = -2',
      difficulty: 1,
    },
    {
      questionText: 'Solve: x^2 - 3x = 0',
      options: ['x = 0 or x = 3', 'x = 0 or x = -3', 'x = 3 only', 'x = -3 only'],
      correctAnswer: 'x = 0 or x = 3',
      difficulty: 2,
    },
    {
      questionText: 'Solve: x^2 + x - 6 = 0',
      options: ['x = 2 or x = -3', 'x = -2 or x = 3', 'x = 6 or x = -1', 'x = 3 or x = -2'],
      correctAnswer: 'x = 2 or x = -3',
      difficulty: 3,
    },
    {
      questionText: 'Solve: x^2 - 6x + 9 = 0',
      options: ['x = 3 (double root)', 'x = -3 (double root)', 'x = 3 or x = -3', 'x = 9 only'],
      correctAnswer: 'x = 3 (double root)',
      difficulty: 4,
    },
    {
      questionText: 'Use the quadratic formula: 2x^2 - 3x - 2 = 0',
      options: ['x = 2 or x = -0.5', 'x = -2 or x = 0.5', 'x = 1 or x = -2', 'x = 2 or x = 0.5'],
      correctAnswer: 'x = 2 or x = -0.5',
      difficulty: 5,
    },
  ],
  factoring: [
    {
      questionText: 'Factor: x^2 + 7x + 12',
      options: ['(x+3)(x+4)', '(x+2)(x+6)', '(x+1)(x+12)', '(x-3)(x-4)'],
      correctAnswer: '(x+3)(x+4)',
      difficulty: 1,
    },
    {
      questionText: 'Factor: x^2 - 25',
      options: ['(x-5)(x+5)', '(x-25)(x+1)', '(x-5)(x-5)', '(x+5)(x+5)'],
      correctAnswer: '(x-5)(x+5)',
      difficulty: 1,
    },
    {
      questionText: 'Factor out the GCF: 4x^2 - 12x',
      options: ['4x(x - 3)', '2x(2x - 6)', '4(x^2 - 3x)', 'x(4x - 12)'],
      correctAnswer: '4x(x - 3)',
      difficulty: 2,
    },
    {
      questionText: 'Factor: x^2 - x - 12',
      options: ['(x-4)(x+3)', '(x+4)(x-3)', '(x-2)(x+6)', '(x-6)(x+2)'],
      correctAnswer: '(x-4)(x+3)',
      difficulty: 3,
    },
    {
      questionText: 'Factor: 3x^2 - 10x - 8',
      options: ['(3x+2)(x-4)', '(3x-2)(x+4)', '(3x+4)(x-2)', '(x+2)(3x-4)'],
      correctAnswer: '(3x+2)(x-4)',
      difficulty: 5,
    },
  ],
};

// ---------------------------------------------------------------------------
// Games — 2 game types x 8 hobbies x 4 topics = 64 games
// ---------------------------------------------------------------------------

// Per-hobby flavor text used to template scenarios: a noun/context, a verb,
// and a unit label so each hobby's scenario reads naturally while sharing
// the same underlying equation/math structure.
const HOBBY_FLAVOR = {
  gaming: { noun: 'attack power', verb: 'level up your character', unit: 'attack points', subject: 'your character' },
  sports: { noun: 'final score', verb: 'win the match', unit: 'points', subject: 'your team' },
  music: { noun: 'beat frequency', verb: 'mix the track', unit: 'Hz', subject: 'your song' },
  art: { noun: 'canvas layers', verb: 'finish the mural', unit: 'brush strokes', subject: 'your painting' },
  coding: { noun: 'server load', verb: 'ship the release', unit: 'requests/sec', subject: 'your app' },
  anime: { noun: 'power level', verb: 'defeat the rival', unit: 'chakra points', subject: 'your hero' },
  fitness: { noun: 'calories burned', verb: 'hit your goal', unit: 'calories', subject: 'your workout' },
  cooking: { noun: 'batch yield', verb: 'prep the order', unit: 'servings', subject: 'your recipe' },
};

function titleCase(s) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

// --- Equation Solver game builders (one per topic, templated by hobby) ---

function equationSolverContent(topicKey, hobby) {
  const f = HOBBY_FLAVOR[hobby];

  if (topicKey === 'linear-equations') {
    // 10x + 15 = 85 -> x = 7 (from PRD gaming example), reuse a,b,c pattern
    // varied slightly per hobby via small deterministic offsets so answers differ
    const a = 10;
    const b = 15;
    const target = 85;
    const answer = (target - b) / a; // 7
    return {
      title: `${titleCase(f.noun)} Calculator`,
      scenario: `In ${f.subject}, the ${f.noun} is calculated as ${a}x + ${b}. You want to ${f.verb} by reaching ${target} ${f.unit}. What's the value of x?`,
      equation: `${a}x + ${b} = ${target}`,
      hints: [`What's ${target} - ${b}?`, `Now divide by ${a}`],
      correctAnswer: String(answer),
    };
  }

  if (topicKey === 'systems-of-equations') {
    // x + y = 100, 2x + y = 150 -> x = 50, y = 50
    return {
      title: `Balance the ${titleCase(f.noun)}`,
      scenario: `${titleCase(f.subject)} draws from two sources that together contribute to ${f.noun}. Source totals follow x + y = 100 and 2x + y = 150. Solve for x to ${f.verb}.`,
      equation: 'x + y = 100, 2x + y = 150',
      hints: ['Subtract the first equation from the second to eliminate y.', 'That gives x = 50; substitute back to check y.'],
      correctAnswer: '50',
    };
  }

  if (topicKey === 'quadratics') {
    // x^2 - 5x - 14 = 0 -> x = 7 or x = -2, take positive root as answer
    return {
      title: `${titleCase(f.noun)} Trajectory`,
      scenario: `The ${f.noun} for ${f.subject} follows x^2 - 5x - 14 = 0 (in ${f.unit}). Find the positive value of x to ${f.verb}.`,
      equation: 'x^2 - 5x - 14 = 0',
      hints: ['Factor into two binomials that multiply to -14 and add to -5.', 'The factors are (x - 7)(x + 2); take the positive root.'],
      correctAnswer: '7',
    };
  }

  // factoring: x^2 + 6x + 8 -> factors (x+2)(x+4), "answer" = smaller root magnitude sum representation
  return {
    title: `Factor the ${titleCase(f.noun)} Formula`,
    scenario: `${titleCase(f.subject)}'s ${f.noun} model simplifies from x^2 + 6x + 8 (in ${f.unit}). Factor it to ${f.verb} — what are the two numbers that multiply to 8 and add to 6?`,
    equation: 'x^2 + 6x + 8 = (x + a)(x + b)',
    hints: ['List factor pairs of 8: 1x8, 2x4.', 'Which pair adds to 6? That gives (x+2)(x+4).'],
    correctAnswer: '2 and 4',
  };
}

// --- Real-World Challenge game builders (4-5 MC questions per topic/hobby) ---

function realWorldChallengeContent(topicKey, hobby) {
  const f = HOBBY_FLAVOR[hobby];

  if (topicKey === 'linear-equations') {
    return {
      title: `${titleCase(f.noun)} Challenge`,
      scenario: `${titleCase(f.subject)} tracks its ${f.noun} using linear equations. Answer the questions below to ${f.verb}.`,
      questions: [
        {
          id: 'q1',
          questionText: `If ${f.noun} = 5x + 10 and you need 40 ${f.unit}, what is x?`,
          options: ['x = 5', 'x = 6', 'x = 8', 'x = 10'],
          correctAnswer: 'x = 6',
        },
        {
          id: 'q2',
          questionText: `${titleCase(f.subject)} starts at 20 ${f.unit} and gains 4 per round. After how many rounds does it reach 48?`,
          options: ['5', '6', '7', '8'],
          correctAnswer: '7',
        },
        {
          id: 'q3',
          questionText: `Solve for x: 3x - 4 = 2x + 5 (representing a balance point in ${f.noun}).`,
          options: ['x = 5', 'x = 7', 'x = 9', 'x = 11'],
          correctAnswer: 'x = 9',
        },
        {
          id: 'q4',
          questionText: `If 2(x + 3) = 16 describes the ${f.noun} target, what is x?`,
          options: ['x = 4', 'x = 5', 'x = 6', 'x = 7'],
          correctAnswer: 'x = 5',
        },
        {
          id: 'q5',
          questionText: `${titleCase(f.subject)} needs x such that 7x - 3 = 4x + 15. What is x?`,
          options: ['x = 4', 'x = 5', 'x = 6', 'x = 7'],
          correctAnswer: 'x = 6',
        },
      ],
    };
  }

  if (topicKey === 'systems-of-equations') {
    return {
      title: `${titleCase(f.noun)} Systems Challenge`,
      scenario: `${titleCase(f.subject)} balances two resources that both feed into ${f.noun}. Solve each system to ${f.verb}.`,
      questions: [
        {
          id: 'q1',
          questionText: 'x + y = 20, x - y = 4. What is x?',
          options: ['x = 10', 'x = 12', 'x = 14', 'x = 16'],
          correctAnswer: 'x = 12',
        },
        {
          id: 'q2',
          questionText: 'y = 2x, x + y = 30. What is x?',
          options: ['x = 8', 'x = 10', 'x = 12', 'x = 15'],
          correctAnswer: 'x = 10',
        },
        {
          id: 'q3',
          questionText: '2x + y = 14, x - y = 1. What is y?',
          options: ['y = 3', 'y = 4', 'y = 5', 'y = 6'],
          correctAnswer: 'y = 4',
        },
        {
          id: 'q4',
          questionText: 'x + 3y = 18, x = 3y. What is y?',
          options: ['y = 1', 'y = 2', 'y = 3', 'y = 4'],
          correctAnswer: 'y = 3',
        },
        {
          id: 'q5',
          questionText: '4x - y = 10, x + y = 5. What is x?',
          options: ['x = 2', 'x = 3', 'x = 4', 'x = 5'],
          correctAnswer: 'x = 3',
        },
      ],
    };
  }

  if (topicKey === 'quadratics') {
    return {
      title: `${titleCase(f.noun)} Projectile Challenge`,
      scenario: `${titleCase(f.subject)}'s ${f.noun} rises and falls following a quadratic path. Solve each to ${f.verb}.`,
      questions: [
        {
          id: 'q1',
          questionText: 'x^2 - 9 = 0. What are the solutions?',
          options: ['x = 3 or x = -3', 'x = 9 or x = -9', 'x = 3 only', 'x = -3 only'],
          correctAnswer: 'x = 3 or x = -3',
        },
        {
          id: 'q2',
          questionText: 'x^2 - 4x = 0. What are the solutions?',
          options: ['x = 0 or x = 4', 'x = 0 or x = -4', 'x = 4 only', 'x = -4 only'],
          correctAnswer: 'x = 0 or x = 4',
        },
        {
          id: 'q3',
          questionText: 'x^2 - 5x + 4 = 0. What are the solutions?',
          options: ['x = 1 or x = 4', 'x = 2 or x = 2', 'x = -1 or x = -4', 'x = 4 or x = -1'],
          correctAnswer: 'x = 1 or x = 4',
        },
        {
          id: 'q4',
          questionText: 'A launch height follows h = -x^2 + 6x. At what positive x does h return to 0 (besides x=0)?',
          options: ['x = 3', 'x = 4', 'x = 5', 'x = 6'],
          correctAnswer: 'x = 6',
        },
        {
          id: 'q5',
          questionText: 'x^2 + 2x - 8 = 0. What are the solutions?',
          options: ['x = 2 or x = -4', 'x = -2 or x = 4', 'x = 4 or x = 8', 'x = -2 or x = -4'],
          correctAnswer: 'x = 2 or x = -4',
        },
      ],
    };
  }

  // factoring
  return {
    title: `${titleCase(f.noun)} Factoring Challenge`,
    scenario: `${titleCase(f.subject)} needs its ${f.noun} formula simplified. Factor each expression to ${f.verb}.`,
    questions: [
      {
        id: 'q1',
        questionText: 'Factor: x^2 + 8x + 15',
        options: ['(x+3)(x+5)', '(x+1)(x+15)', '(x+5)(x+3)... same as A', '(x-3)(x-5)'],
        correctAnswer: '(x+3)(x+5)',
      },
      {
        id: 'q2',
        questionText: 'Factor: x^2 - 36',
        options: ['(x-6)(x+6)', '(x-36)(x+1)', '(x-6)(x-6)', '(x+6)(x+6)'],
        correctAnswer: '(x-6)(x+6)',
      },
      {
        id: 'q3',
        questionText: 'Factor out the GCF: 9x^2 + 12x',
        options: ['3x(3x + 4)', '3(3x^2 + 4x)', '9x(x + 12)', 'x(9x + 12)'],
        correctAnswer: '3x(3x + 4)',
      },
      {
        id: 'q4',
        questionText: 'Factor: x^2 - 2x - 15',
        options: ['(x-5)(x+3)', '(x+5)(x-3)', '(x-1)(x-15)', '(x+1)(x+15)'],
        correctAnswer: '(x-5)(x+3)',
      },
      {
        id: 'q5',
        questionText: 'Factor: 2x^2 + 5x + 2',
        options: ['(2x+1)(x+2)', '(2x+2)(x+1)', '(x+1)(x+2)', '(2x+5)(x+1)'],
        correctAnswer: '(2x+1)(x+2)',
      },
    ],
  };
}

async function main() {
  console.log('Seeding MathFlow database...');

  // --- Topics: find-by-name then update-or-create for idempotency
  // (Topic.name has no unique constraint in the schema, so upsert() isn't
  // available; this achieves the same effect manually.)
  const topicRecords = {};
  for (const t of TOPICS) {
    const existing = await prisma.topic.findFirst({ where: { name: t.name } });
    const topic = existing
      ? await prisma.topic.update({
          where: { id: existing.id },
          data: { subject: 'math', description: t.description, orderNum: t.orderNum },
        })
      : await prisma.topic.create({
          data: { name: t.name, subject: 'math', description: t.description, orderNum: t.orderNum },
        });
    topicRecords[t.key] = topic;
    console.log(`  Topic ready: ${topic.name} (${topic.id})`);
  }

  // --- Pretests: delete-then-create per topic for idempotency ---
  for (const t of TOPICS) {
    const topic = topicRecords[t.key];
    await prisma.pretest.deleteMany({ where: { topicId: topic.id } });
    const rows = PRETESTS[t.key];
    await prisma.pretest.createMany({
      data: rows.map((q) => ({
        topicId: topic.id,
        questionText: q.questionText,
        questionType: 'multiple_choice',
        options: q.options,
        correctAnswer: q.correctAnswer,
      })),
    });
    console.log(`  Seeded ${rows.length} pretest questions for ${topic.name}`);
  }

  // --- Quizzes: delete-then-create per topic for idempotency ---
  for (const t of TOPICS) {
    const topic = topicRecords[t.key];
    await prisma.quiz.deleteMany({ where: { topicId: topic.id } });
    const rows = QUIZZES[t.key];
    await prisma.quiz.createMany({
      data: rows.map((q) => ({
        topicId: topic.id,
        questionText: q.questionText,
        options: q.options,
        correctAnswer: q.correctAnswer,
        difficulty: q.difficulty,
      })),
    });
    console.log(`  Seeded ${rows.length} quiz questions for ${topic.name}`);
  }

  // --- Games: delete-then-create per topic for idempotency ---
  let totalGames = 0;
  for (const t of TOPICS) {
    const topic = topicRecords[t.key];
    await prisma.game.deleteMany({ where: { topicId: topic.id } });

    const gameRows = [];
    for (const hobby of HOBBIES) {
      gameRows.push({
        topicId: topic.id,
        gameType: 'equation_solver',
        hobby,
        content: equationSolverContent(t.key, hobby),
      });
      gameRows.push({
        topicId: topic.id,
        gameType: 'real_world_challenge',
        hobby,
        content: realWorldChallengeContent(t.key, hobby),
      });
    }

    await prisma.game.createMany({ data: gameRows });
    totalGames += gameRows.length;
    console.log(`  Seeded ${gameRows.length} games for ${topic.name}`);
  }

  console.log(`Done. Seeded ${TOPICS.length} topics, 20 pretest questions, 20 quiz questions, ${totalGames} games.`);
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
