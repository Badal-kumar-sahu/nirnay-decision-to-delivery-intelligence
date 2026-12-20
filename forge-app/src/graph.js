import api from '@forge/api';
import {ReviewError} from './workflow.mjs';

const operation=`query NirnayCreated($queryKey: String!, $queryParams: CypherRequestParams) {
 customQuery(queryKey:$queryKey,queryParams:$queryParams,first:25){
  edges { node { columns { key value { ... on CypherQueryResultNode {
   id data { ... on ConfluencePage {title} ... on JiraWorkItem {summary} }
  } } } } }
 }
}`;
export async function graph(actor){
 const queryKey=process.env.TEAMWORK_GRAPH_QUERY_KEY;
 if(!queryKey)throw new ReviewError('Teamwork Graph needs a registered query.');
 const response=await api.asUser().requestTeamworkGraph(operation,{queryKey,queryParams:{userId:'ari:cloud:identity::user/'+actor}});
 if(!response.ok)throw new ReviewError('Teamwork Graph access unavailable.');
 const {data,errors}=await response.json();
 if(errors?.length||!data?.customQuery)throw new ReviewError('Graph query unavailable. Check preview access and permissions.');
 const targets=data.customQuery.edges.map(e=>e.node.columns.find(c=>c.key==='target')?.value?.data).filter(Boolean);
 return {targets};
}
