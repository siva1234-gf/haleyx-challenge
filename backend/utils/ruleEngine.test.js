/**
 * Rule Engine Service — Unit Tests
 *
 * Run with:  npx jest ruleEngine.test.js   (once Node is installed)
 */

const {
  evaluateCondition,
  evaluateRules,
} = require('../services/ruleEngineService');

// ─── evaluateCondition ────────────────────────────────────────────────────────

describe('evaluateCondition()', () => {
  // ── Numeric comparisons ──────────────────────────────────────────────
  describe('numeric comparisons', () => {
    test('amount > 100  →  true  when amount is 200', () => {
      expect(evaluateCondition('amount > 100', { amount: 200 })).toBe(true);
    });

    test('amount > 100  →  false  when amount is 50', () => {
      expect(evaluateCondition('amount > 100', { amount: 50 })).toBe(false);
    });

    test('amount >= 100  →  true  when amount is 100 (boundary)', () => {
      expect(evaluateCondition('amount >= 100', { amount: 100 })).toBe(true);
    });

    test('amount < 500  →  true  when amount is 200', () => {
      expect(evaluateCondition('amount < 500', { amount: 200 })).toBe(true);
    });

    test('amount <= 50  →  false  when amount is 100', () => {
      expect(evaluateCondition('amount <= 50', { amount: 100 })).toBe(false);
    });
  });

  // ── String / equality comparisons ────────────────────────────────────
  describe('string comparisons', () => {
    test('priority == "High"  →  true', () => {
      expect(
        evaluateCondition('priority == "High"', { priority: 'High' })
      ).toBe(true);
    });

    test('priority == "High"  →  false when priority is "Low"', () => {
      expect(
        evaluateCondition('priority == "High"', { priority: 'Low' })
      ).toBe(false);
    });

    test('country == "US"  →  true', () => {
      expect(evaluateCondition('country == "US"', { country: 'US' })).toBe(
        true
      );
    });

    test('country != "US"  →  true when country is "IN"', () => {
      expect(evaluateCondition('country != "US"', { country: 'IN' })).toBe(
        true
      );
    });
  });

  // ── Logical operators ────────────────────────────────────────────────
  describe('logical operators', () => {
    test('amount > 100 && priority == "High"  →  true', () => {
      expect(
        evaluateCondition('amount > 100 && priority == "High"', {
          amount: 200,
          priority: 'High',
        })
      ).toBe(true);
    });

    test('amount > 100 && priority == "High"  →  false when one fails', () => {
      expect(
        evaluateCondition('amount > 100 && priority == "High"', {
          amount: 200,
          priority: 'Low',
        })
      ).toBe(false);
    });

    test('amount < 50 || country == "US"  →  true via OR', () => {
      expect(
        evaluateCondition('amount < 50 || country == "US"', {
          amount: 200,
          country: 'US',
        })
      ).toBe(true);
    });
  });

  // ── Boolean / truthy conditions ──────────────────────────────────────
  describe('boolean / truthy conditions', () => {
    test('is_urgent  →  true when data flag is true', () => {
      expect(evaluateCondition('is_urgent', { is_urgent: true })).toBe(true);
    });

    test('is_urgent  →  false when data flag is false', () => {
      expect(evaluateCondition('is_urgent', { is_urgent: false })).toBe(false);
    });
  });

  // ── Safety & error handling ──────────────────────────────────────────
  describe('safety & error handling', () => {
    test('undefined variable in condition  →  false (no crash)', () => {
      expect(evaluateCondition('unknownVar > 10', {})).toBe(false);
    });

    test('empty condition string  →  false', () => {
      expect(evaluateCondition('', { amount: 200 })).toBe(false);
    });

    test('null condition  →  false', () => {
      expect(evaluateCondition(null, { amount: 200 })).toBe(false);
    });

    test('syntax error in condition  →  false (no crash)', () => {
      expect(evaluateCondition('amount >>>', { amount: 100 })).toBe(false);
    });

    test('prototype pollution attempt  →  false (sandboxed)', () => {
      // Attempting to escape the sandbox via __proto__ should simply fail
      expect(
        evaluateCondition('constructor.constructor("return process")()', {})
      ).toBe(false);
    });
  });
});

// ─── evaluateRules ────────────────────────────────────────────────────────────

describe('evaluateRules()', () => {
  const mockRules = [
    {
      _id: 'rule-1',
      condition: 'amount > 1000',
      next_step_id: 'step-approval',
      priority: 1,
    },
    {
      _id: 'rule-2',
      condition: 'amount > 100',
      next_step_id: 'step-review',
      priority: 2,
    },
    {
      _id: 'rule-3',
      condition: 'amount >= 0',
      next_step_id: 'step-auto-approve',
      priority: 3,
    },
  ];

  test('returns the highest-priority matching rule first', () => {
    const result = evaluateRules(mockRules, { amount: 1500 });
    expect(result.matchedRule._id).toBe('rule-1');
    expect(result.nextStepId).toBe('step-approval');
  });

  test('skips non-matching rules and returns next eligible rule', () => {
    const result = evaluateRules(mockRules, { amount: 500 });
    expect(result.matchedRule._id).toBe('rule-2');
    expect(result.nextStepId).toBe('step-review');
  });

  test('falls through to lowest-priority rule when applicable', () => {
    const result = evaluateRules(mockRules, { amount: 5 });
    expect(result.matchedRule._id).toBe('rule-3');
  });

  test('returns null nextStepId when no rule matches', () => {
    const noMatchRules = [
      { _id: 'r1', condition: 'amount > 9999', next_step_id: 'step-x', priority: 1 },
    ];
    const result = evaluateRules(noMatchRules, { amount: 10 });
    expect(result.matchedRule).toBeNull();
    expect(result.nextStepId).toBeNull();
  });

  test('evaluatedLog contains every rule regardless of match', () => {
    const result = evaluateRules(mockRules, { amount: 1500 });
    expect(result.evaluatedLog).toHaveLength(mockRules.length);
  });

  test('evaluatedLog correctly records matched vs unmatched', () => {
    const result = evaluateRules(mockRules, { amount: 500 });
    const log = result.evaluatedLog;
    expect(log.find((r) => r.rule_id === 'rule-1').matched).toBe(false);
    expect(log.find((r) => r.rule_id === 'rule-2').matched).toBe(true);
  });

  test('handles empty rules array gracefully', () => {
    const result = evaluateRules([], { amount: 500 });
    expect(result.matchedRule).toBeNull();
    expect(result.nextStepId).toBeNull();
    expect(result.evaluatedLog).toHaveLength(0);
  });
});
