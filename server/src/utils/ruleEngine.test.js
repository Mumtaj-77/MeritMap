const test = require('node:test');
const assert = require('node:assert/strict');
const evaluateScholarship = require('./ruleEngine');

function evaluateSingleRule(actual, operator, value) {
  return evaluateScholarship(
    { field: actual },
    { rules: [{ field: 'field', operator, value, label: 'test rule' }] },
  );
}

test('supports passing and failing cases for every operator', async (t) => {
  const cases = [
    { operator: 'lte', actual: 4, expected: 5, passes: true },
    { operator: 'lte', actual: 6, expected: 5, passes: false },
    { operator: 'gte', actual: 6, expected: 5, passes: true },
    { operator: 'gte', actual: 4, expected: 5, passes: false },
    { operator: 'eq', actual: 'same', expected: 'same', passes: true },
    { operator: 'eq', actual: 'same', expected: 'different', passes: false },
    { operator: 'in', actual: 'CA', expected: ['US', 'CA'], passes: true },
    { operator: 'in', actual: 'IN', expected: ['US', 'CA'], passes: false },
    { operator: 'notIn', actual: 'CA', expected: ['US', 'IN'], passes: true },
    { operator: 'notIn', actual: 'CA', expected: ['US', 'CA'], passes: false },
  ];

  for (const { operator, actual, expected, passes } of cases) {
    await t.test(`${operator} ${passes ? 'passes' : 'fails'}`, () => {
      const result = evaluateSingleRule(actual, operator, expected);
      assert.equal(result.eligible, passes);
      assert.equal(result.passedRules.length, passes ? 1 : 0);
      assert.equal(result.failedRules.length, passes ? 0 : 1);
    });
  }
});

test('treats zero as a valid number and includes exact comparison boundaries', () => {
  const result = evaluateScholarship(
    { minimum: 0, maximum: 0 },
    {
      rules: [
        { field: 'minimum', operator: 'gte', value: 0, label: 'minimum' },
        { field: 'maximum', operator: 'lte', value: 0, label: 'maximum' },
      ],
    },
  );

  assert.equal(result.eligible, true);
  assert.equal(result.score, 2);
  assert.equal(result.passedRules.length, 2);
  assert.deepEqual(result.failedRules, []);
});

test('compares finite numeric strings numerically', () => {
  const result = evaluateScholarship(
    { low: '12.5', high: 12.5 },
    {
      rules: [
        { field: 'low', operator: 'lte', value: 12.5, label: 'low' },
        { field: 'high', operator: 'gte', value: '12.5', label: 'high' },
      ],
    },
  );

  assert.equal(result.eligible, true);
  assert.equal(result.score, 2);
});

test('fails missing, null, and undefined profile fields without throwing', () => {
  const profiles = [{}, { income: null }, { income: undefined }];

  for (const profile of profiles) {
    assert.doesNotThrow(() => {
      const result = evaluateScholarship(profile, {
        rules: [{ field: 'income', operator: 'lte', value: 10, label: 'income limit' }],
      });

      assert.equal(result.eligible, false);
      assert.equal(result.score, 0);
      assert.deepEqual(result.passedRules, []);
      assert.equal(result.failedRules.length, 1);
      assert.equal(result.failedRules[0].field, 'income');
    });
  }
});

test('fails unsupported operators and returns the exact result structure', () => {
  const result = evaluateScholarship(
    { age: 0, country: 'CA', degree: 'high school' },
    {
      rules: [
        { field: 'age', operator: 'gte', value: 0, label: 'age' },
        { field: 'country', operator: 'in', value: ['CA', 'US'], label: 'country' },
        { field: 'degree', operator: 'matches', value: 'college', label: 'degree' },
      ],
    },
  );

  assert.deepEqual(result, {
    eligible: false,
    score: 2,
    passedRules: [
      { label: 'age', field: 'age', expected: 0, actual: 0 },
      { label: 'country', field: 'country', expected: ['CA', 'US'], actual: 'CA' },
    ],
    failedRules: [
      { label: 'degree', field: 'degree', expected: 'college', actual: 'high school' },
    ],
  });
});

test('returns an eligible zero-score result for empty rules', () => {
  assert.deepEqual(evaluateScholarship({}, { rules: [] }), {
    eligible: true,
    score: 0,
    passedRules: [],
    failedRules: [],
  });
});
