import assert from 'node:assert/strict';
import {test} from 'node:test';
import {detectExecutionGaps, verifyUpdatedIssue, withRevisionHash, countWords} from '../lib/domain/engine.ts';
import {FIXTURE_DECISIONS, FIXTURE_ISSUES_RAW} from '../lib/domain/fixtures.ts';

const issues = FIXTURE_ISSUES_RAW.map(withRevisionHash);
const decision = FIXTURE_DECISIONS.find(d => d.code === 'ADR-042');
const issue = issues.find(i => i.key === 'ENG-214');
const { findings, proposals } = detectExecutionGaps(FIXTURE_DECISIONS, issues);
const proposal = proposals.find(p => p.decisionId === decision.id && p.targetIssueKey === issue.key);
function verify(description, key = issue.key) {
  return verifyUpdatedIssue({decision, proposal, executionId:'fixture',
    refetchedIssue:withRevisionHash({...issue, key, description})}).status;
}
test('ADR-042 links ENG-214 and preserves the sprint', () => {
  assert.ok(findings.some(f => f.id === proposal.findingId));
  assert.match(proposal.originalValue, /MongoDB/);
  assert.match(proposal.proposedValue, /PostgreSQL/);
  assert.match(proposal.proposedValue, /Sprint 14/);
});
test('unchanged issue fails verification', () => assert.equal(verify(issue.description), 'failed'));
test('approved description verifies', () => assert.equal(verify(proposal.proposedValue), 'verified'));
test('unrelated PostgreSQL text fails verification', () => assert.equal(verify('PostgreSQL'), 'failed'));
test('wrong issue fails verification', () => assert.equal(verify(proposal.proposedValue, 'OTHER-1'), 'failed'));
test('word count handles whitespace', () => assert.equal(countWords('  abc  \n def  '), 2));
