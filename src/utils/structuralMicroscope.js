const PK = ['identity','non_contradiction','causality','finality','hierarchy'];
const LABEL = ['Identity','Non-Contradiction','Causality','Finality','Hierarchy'];
const KEY = (import.meta.env.VITE_OPENROUTER_KEY || '').trim();
const QWEN_MODEL = 'qwen/qwen-2.5-72b-instruct';
const vToStatus = v => v==='HOLDS'?'PASS':v==='VIOLATES'?'FAIL':'PARTIAL';

const local = (claim) => {
  const s = String(claim||'').toLowerCase();
  const has = re => re.test(s);
  const contra = has(/(both|and not|but not|yet not|одновременно|и не|ни то ни)/);
  const causal = has(/(because|cause|therefore|leads to|поэтому|потому|следовательно|приводит)/);
  const final = has(/(purpose|goal|for the sake|in order to|цель|ради|чтобы|для того)/);
  const hier = has(/(part|whole|order|subordinate|часть|целое|порядок|иерарх|подчин)/);
  const ident = String(claim).trim().length > 8;
  const report = [
    {key:'identity',label:'Identity (A = A)',premise:'The claim must keep a stable, definable subject.',test: ident?'The referent holds a consistent identity across the statement.':'The referent shifts; identity is severed from what the thing is.',verdict: ident?'HOLDS':'VIOLATES'},
    {key:'non_contradiction',label:'Non-Contradiction (¬(P ∧ ¬P))',premise:'The claim must not affirm and deny the same predicate at once.',test: contra?'It affirms mutually exclusive predicates simultaneously (doublethink).':'No internal contradiction detected.',verdict: contra?'VIOLATES':'HOLDS'},
    {key:'causality',label:'Causality',premise:'Effects must trace to real, ordered causes.',test: causal?'A causal chain is named and respects ontological order.':'Causality is asserted without a real cause; a single force substitutes for ordered causality.',verdict: causal?'HOLDS':'PARTIAL'},
    {key:'finality',label:'Finality (Telos)',premise:'Action must point to a coherent natural end.',test: final?'A coherent telos is named for the action.':'No natural end is specified; the telos is left abstract.',verdict: final?'HOLDS':'PARTIAL'},
    {key:'hierarchy',label:'Hierarchy',premise:'Parts must be subordinate to a coherent whole.',test: hier?'The order of parts and whole is respected.':'All asymmetry is flattened; the natural order of parts is denied.',verdict: hier?'HOLDS':'PARTIAL'}
  ];
  const fails = report.filter(r=>r.verdict==='VIOLATES').length;
  const status = fails>0 ? 'BELIEF' : 'KNOWLEDGE';
  const rows = {}; report.forEach(r=>{const st=vToStatus(r.verdict);rows[r.key]={status:st,status_label:st,justification:r.test};});
  return {
    ...rows, report,
    overall:{ status, justification: fails>0?'The claim violates one or more conditions of intelligibility; it is a closed loop of belief rather than a science of reality.':'The claim satisfies the five conditions of intelligibility.', oneline: fails>0?'Tested against the structure of reality, the claim fails one or more conditions; it mistakes the map for the territory.':'Tested against the structure of reality, the claim holds.' },
    overall_verdict: fails>0?'Structurally unsound':'Structurally sound',
    verdict_color: fails>0?'red':'green',
    conclusion: fails>0?'The claim violates one or more principles.':'The claim withstands the five-principle test.',
    context:'The claim is treated as structure, not rhetoric.',
    hypotheses:'Stable referent, non-contradiction, causality, finality, hierarchy.',
    analysis: report.map(r=>`${r.label.split(' ')[0]}: ${r.verdict}`).join(' · '),
    confidence: Math.max(40, Math.min(97, 90 - fails*18)),
    engine:'local'
  };
};

const normalize = (j) => {
  let report = Array.isArray(j.report) ? j.report.slice(0,5).map((r,i)=>({key:r.key||PK[i],label:r.label||LABEL[i],premise:r.premise||'',test:r.test||'',verdict:['HOLDS','VIOLATES','PARTIAL'].includes(r.verdict)?r.verdict:'PARTIAL'})) : null;
  const rows = {};
  if (report) report.forEach(r=>{const st=vToStatus(r.verdict);rows[r.key]={status:st,status_label:st,justification:r.test};});
  else { report = []; for (const k of PK){ const r=j[k]||{}; const st=['PASS','FAIL','PARTIAL'].includes(r.status)?r.status:'PARTIAL'; rows[k]={status:st,status_label:st,justification:r.justification||'—'}; report.push({key:k,label:LABEL[PK.indexOf(k)],premise:'',test:r.justification||'—',verdict: st==='PASS'?'HOLDS':st==='FAIL'?'VIOLATES':'PARTIAL'}); } }
  const fails = report.filter(r=>r.verdict==='VIOLATES').length;
  const overall = j.overall || { status: fails>0?'BELIEF':'KNOWLEDGE', justification: j.conclusion||'—', oneline: j.conclusion||'—' };
  return {
    ...rows, report, overall,
    overall_verdict: j.overall_verdict || (fails>0?'Structurally unsound':'Structurally sound'),
    verdict_color: (j.verdict_color==='green' && fails===0)?'green':'red',
    conclusion: j.conclusion || overall.justification,
    context: j.context || 'The claim is treated as structure, not rhetoric.',
    hypotheses: j.hypotheses || 'Stable referent, non-contradiction, causality, finality, hierarchy.',
    analysis: j.analysis || report.map(r=>`${r.label.split(' ')[0]}: ${r.verdict}`).join(' · '),
    confidence: Number.isFinite(+j.confidence)?Math.max(0,Math.min(100,+j.confidence)):80,
    engine:'qwen'
  };
};

export const analyzeClaim = async (claim) => {
  if (KEY && KEY.startsWith('sk-or-')) {
    try {
      const ctrl = new AbortController(); const to = setTimeout(()=>ctrl.abort(), 30000);
      const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method:'POST', signal: ctrl.signal,
        headers:{'Authorization':`Bearer ${KEY}`,'Content-Type':'application/json'},
        body: JSON.stringify({ model: QWEN_MODEL, temperature: 0.3, messages:[
          {role:'system',content:'You are the Structural Microscope (Qwen). Test the claim against the five conditions of intelligibility: Identity (A = A), Non-Contradiction (¬(P ∧ ¬P)), Causality, Finality (Telos), Hierarchy. For EACH give: the Premise of the claim, the Test against the principle, and a Verdict of HOLDS | VIOLATES | PARTIAL. Then an Overall Verdict with Status (KNOWLEDGE | BELIEF | OPINION), a Justification, and a one-line summary. Respond with ONLY valid JSON: {"report":[{"key":"identity","label":"Identity (A = A)","premise":"","test":"","verdict":"HOLDS"},{"key":"non_contradiction","label":"","premise":"","test":"","verdict":""},{"key":"causality","label":"","premise":"","test":"","verdict":""},{"key":"finality","label":"","premise":"","test":"","verdict":""},{"key":"hierarchy","label":"","premise":"","test":"","verdict":""}],"overall":{"status":"","justification":"","oneline":""},"identity":{"status":"PASS|FAIL|PARTIAL","justification":""},"non_contradiction":{"status":"","justification":""},"causality":{"status":"","justification":""},"finality":{"status":"","justification":""},"hierarchy":{"status":"","justification":""},"overall_verdict":"","verdict_color":"green|red","conclusion":"","context":"","hypotheses":"","confidence":0-100}. Match the language of the claim.'},
          {role:'user',content:`Claim: "${claim}"`}
        ]})
      });
      clearTimeout(to);
      const d = await res.json();
      const raw = d?.choices?.[0]?.message?.content || '';
      const a = raw.indexOf('{'), b = raw.lastIndexOf('}');
      if (a>-1 && b>-1) return normalize(JSON.parse(raw.slice(a,b+1)));
    } catch (e) {}
  }
  return local(claim);
};