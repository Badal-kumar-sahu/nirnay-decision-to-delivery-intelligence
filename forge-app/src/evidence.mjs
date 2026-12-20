export function adfText(node) {
  if (!node || typeof node !== 'object') return '';
  if (typeof node.text === 'string') return node.text;
  return Array.isArray(node.content) ? node.content.map(adfText).join(' ') : '';
}

export function candidates(pages, issues) {
  const rows = [];
  for (const page of pages) {
    const text = (page.body?.storage?.value || '').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
    if (!/\b(ADR|decision|RFC)\b/i.test(page.title+' '+text)) continue;
    const keys = new Set(text.match(/\b[A-Z][A-Z0-9_]*-\d+\b/g) || []);
    const mentions = issues.filter(issue=>keys.has(issue.key)).map(issue=>{
      const description = adfText(issue.fields.description);
      const summary = issue.fields.summary;
      return {key:issue.key, summary, text:description.slice(0,600),
        review:/\bPostgreSQL\b/i.test(text) && /\bMongoDB\b/i.test(summary+' '+description)};
    });
    rows.push({id:page.id,title:page.title,version:page.version?.number ?? null,text:text.slice(0,900),mentions});
  }
  return rows;
}
