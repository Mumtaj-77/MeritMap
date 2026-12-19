function toFiniteNumber(value) {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : null;
  }

  if (typeof value === 'string' && value.trim() !== '') {
    const number = Number(value);
    return Number.isFinite(number) ? number : null;
  }

  return null;
}

function evaluateRule(actual, rule) {
  switch (rule.operator) {
    case 'lte': {
      const actualNumber = toFiniteNumber(actual);
      const expectedNumber = toFiniteNumber(rule.value);
      return actualNumber !== null && expectedNumber !== null && actualNumber <= expectedNumber;
    }
    case 'gte': {
      const actualNumber = toFiniteNumber(actual);
      const expectedNumber = toFiniteNumber(rule.value);
      return actualNumber !== null && expectedNumber !== null && actualNumber >= expectedNumber;
    }
    case 'eq':
      return actual === rule.value;
    case 'in':
      return Array.isArray(rule.value) && rule.value.includes(actual);
    case 'notIn':
      return Array.isArray(rule.value) && !rule.value.includes(actual);
    default:
      return false;
  }
}

function evaluateScholarship(studentProfile, scholarship) {
  const rules = Array.isArray(scholarship?.rules) ? scholarship.rules : [];
  const passedRules = [];
  const failedRules = [];

  for (const candidate of rules) {
    const rule = candidate ?? {};
    const hasField = studentProfile != null
      && Object.prototype.hasOwnProperty.call(studentProfile, rule.field);
    const actual = hasField ? studentProfile[rule.field] : undefined;
    const result = {
      label: rule.label,
      field: rule.field,
      expected: rule.value,
      actual,
    };

    if (hasField && evaluateRule(actual, rule)) {
      passedRules.push(result);
    } else {
      failedRules.push(result);
    }
  }

  return {
    eligible: failedRules.length === 0,
    score: passedRules.length,
    passedRules,
    failedRules,
  };
}

module.exports = evaluateScholarship;
