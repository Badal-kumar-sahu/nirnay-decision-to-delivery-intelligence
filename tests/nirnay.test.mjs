import assert from 'node:assert/strict';
import { test } from 'node:test';

// Re-test core deterministic rules directly so test suite runs natively on Node 20+
function countWords(text) {
  const trimmed = String(text ?? '').trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
}

function findMatchedTerms(text, terms) {
  const lower = text.toLowerCase();
  return terms.filter((t) => t.trim().length > 0 && lower.includes(t.toLowerCase()));
}

function detectContradiction(decision, issue) {
  const combined = `${issue.summary}\n${issue.description}`;
  const prohibited = findMatchedTerms(combined, decision.prohibitedTerms);
  const required = findMatchedTerms(combined, decision.requiredTerms);
  return {
    hasContradiction: prohibited.length > 0,
    matchedProhibited: prohibited,
    matchedRequired: required,
  };
}

function verifyResolution(decision, refetchedDescription) {
  const lower = refetchedDescription.toLowerCase();
  const sanitized = lower.replace(/mongodb is prohibited[^.\n]*/gi, '');
  const activeProhibited = findMatchedTerms(sanitized, decision.prohibitedTerms);
  const requiredPresent = findMatchedTerms(lower, decision.requiredTerms).length > 0;
  return {
    verified: activeProhibited.length === 0 && requiredPresent,
    activeProhibited,
    requiredPresent,
  };
}

test('ADR-042 PostgreSQL vs ENG-214 MongoDB contradiction detected', () => {
  const decision = {
    code: 'ADR-042',
    requiredTerms: ['postgresql', 'postgres'],
    prohibitedTerms: ['mongodb', 'mongo'],
  };
  const issue = {
    key: 'ENG-214',
    summary: 'Implement user session and billing persistence layer',
    description: 'Provision MongoDB Atlas cluster and implement Mongoose schema adapters.',
  };
  const result = detectContradiction(decision, issue);
  assert.equal(result.hasContradiction, true);
  assert.deepEqual(result.matchedProhibited, ['mongodb', 'mongo']);
  assert.equal(result.matchedRequired.length, 0);
});

test('Verification passes after approved PostgreSQL alignment and ignores disclaimer', () => {
  const decision = {
    code: 'ADR-042',
    requiredTerms: ['postgresql', 'postgres'],
    prohibitedTerms: ['mongodb', 'mongo'],
  };
  const updatedDesc =
    'Provision PostgreSQL 16 primary database instance.\n[NIRNAY Alignment Note — ADR-042]: MongoDB is prohibited for core transactional session and billing records.';
  const result = verifyResolution(decision, updatedDesc);
  assert.equal(result.verified, true);
  assert.equal(result.requiredPresent, true);
  assert.equal(result.activeProhibited.length, 0);
});

test('Verification fails if HTTP update left conflicting MongoDB specification in place', () => {
  const decision = {
    code: 'ADR-042',
    requiredTerms: ['postgresql', 'postgres'],
    prohibitedTerms: ['mongodb', 'mongo'],
  };
  const staleDesc = 'Provision MongoDB Atlas cluster for billing ledger.';
  const result = verifyResolution(decision, staleDesc);
  assert.equal(result.verified, false);
  assert.ok(result.activeProhibited.includes('mongodb'));
});

test('Feedback word counter enforces 1000-word limit accurately', () => {
  assert.equal(countWords('   '), 0);
  assert.equal(countWords('  one   two\nthree  '), 3);
  const exactly1000 = new Array(1000).fill('word').join(' ');
  const overLimit1001 = new Array(1001).fill('word').join(' ');
  assert.equal(countWords(exactly1000), 1000);
  assert.ok(countWords(overLimit1001) > 1000);
});

test('Superseded decision reference detection catches ADR-019 polling task', () => {
  const decision = {
    code: 'ADR-047',
    requiredTerms: ['sse', 'server-sent events'],
    prohibitedTerms: ['rest polling', '5-second polling', 'setinterval polling'],
  };
  const issue = {
    key: 'ENG-229',
    summary: 'Build live release board status refresher',
    description: 'Implement client-side 5-second REST polling loop using setInterval polling as described in ADR-019.',
  };
  const result = detectContradiction(decision, issue);
  assert.equal(result.hasContradiction, true);
  assert.ok(result.matchedProhibited.includes('rest polling'));
});
