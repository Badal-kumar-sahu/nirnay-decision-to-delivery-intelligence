import {evidence} from './sources.js';
export async function investigateDecisionGap(payload){
 try {
   const result=await evidence(payload?.confluencePageId,payload?.jiraIssueKey);
   return {page:result.page,version:result.version,issue:result.key,explicitMention:result.linked,
     approvedStatusDetected:result.approved,possibleConflict:result.conflict,explanation:result.reason,
     untrustedEvidence:{page:result.evidence,description:result.before.slice(0,1500)},requiresHumanDecision:true};
 } catch {return {status:'source_unavailable',requiresHumanDecision:true}}
}
