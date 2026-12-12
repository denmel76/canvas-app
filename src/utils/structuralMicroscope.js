const PK = ['identity','non_contradiction','causality','finality','hierarchy'];
const LABEL = ['Identity','Non-Contradiction','Causality','Finality','Hierarchy'];
const KEY = (import.meta.env.VITE_OPENROUTER_KEY || '').trim();
const QWEN_MODEL = 'qwen/qwen-2.5-72b-instruct';

const local = (claim) => {
  const s = String(claim || '').toLowerCase();
  const has = re => re.test(s);
  const contra = has(/(both|and not|but not|yet not|одновременно|и не|ни то ни)/);
  const causal = has(/(because|cause|therefore|leads to|поэтому|потому|следовательно|приводит)/);
  const final = has(/(purpose|goal|for the sake|in order to|цель|ради|чтобы|для того)/);
  const hier = has(/(part|whole|order|subordinate|часть|целое|порядок|иерарх|подчин)/);
  const ident = String(claim).trim().length > 8;
  const st = ok => ok ? 'PASS' : 'PARTIAL';
  const rows = {
    identity:{status:ident?'PASS':'FAIL',status_label:ident?'PASS':'FAIL',justification:ident?'The referent is stable and defined.':'Referent is vague; needs definition.'},
    non_contradiction:{status:contra?'FAIL':'PASS',status_label:contra?'FAIL':'PASS',justification:contra?'Internal contradiction detected.':'No contradiction found.'},
    causality:{status:st(causal),status_label:st(causal),justification:causal?'Causal order respected.':'No causal link stated.'},
    finality:{status:st(final),status_label:st(final),justification:final?'A coherent end is named.':'No end specified.'},
    hierarchy:{status:st(hier),status_label:st(hier),justification:hier?'Order of parts and whole respected.':'Hierarchy not stated.'}
  };
  const fails = PK.filter(k=>rows[k].status==='FAIL').length;
  const partials = PK.filter(k=>rows[k].status==='PARTIAL').length;
  const green = fails===0 && partials<=1;
  return {
    ...rows,
    overall_verdict: green?'Structurally sound':'Structurally unsound',
    verdict_color: green?'green':'red',
    conclusion: green?'The claim withstands the five-principle test.':'The claim violates one or more principles.',
    context:'The claim is treated as structure, not rhetoric.',
    hypotheses:'Stable referent, non-contradiction, causality, finality, hierarchy.',
    analysis: PK.map((k,i)=>`${LABEL[i]}: ${rows[k].status}`).join(' · '),
    confidence: Math.max(40, Math.min(97, 90 - fails*18 - partials*7)),
    engine:'local'
  };
};

const normalize = (j, claim) => {
  const rows = {};
  for (const k of PK) {
    const r = j[k] || {};
    const status = ['PASS','FAIL','PARTIAL'].includes(r.status) ? r.status : 'PARTIAL';
    rows[k] = { status, status_label: r.status_label || status, justification: r.justification || '—' };
  }
  const green = (j.verdict_color === 'green') || (j.verdict_color !== 'red' && PK.every(k=>rows[k].status!=='FAIL'));
  return {
    ...rows,
    overall_verdict: j.overall_verdict || (green?'Structurally sound':'Structurally unsound'),
    verdict_color: green?'green':'red',
    conclusion: j.conclusion || '—',
    context: j.context || 'The claim is treated as structure, not rhetoric.',
    hypotheses: j.hypotheses || 'Stable referent, non-contradiction, causality, finality, hierarchy.',
    analysis: j.analysis || PK.map((k,i)=>`${LABEL[i]}: ${rows[k].status}`).join(' · '),
    confidence: Number.isFinite(+j.confidence) ? Math.max(0,Math.min(100,+j.confidence)) : 80,
    engine:'qwen'
  };
};

export const analyzeClaim = async (claim) => {
  if (KEY && KEY.startsWith('sk-or-')) {
    try {
      const ctrl = new AbortController();
      const to = setTimeout(()=>ctrl.abort(), 25000);
      const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method:'POST', signal: ctrl.signal,
        headers:{ 'Authorization':`Bearer ${KEY}`, 'Content-Type':'application/json' },
        body: JSON.stringify({
          model: QWEN_MODEL, temperature: 0.3,
          messages:[
            { role:'system', content:'You are the Structural Microscope (Qwen). Evaluate the claim against 5 principles: identity, non_contradiction, causality, finality, hierarchy. Respond with ONLY valid JSON: {"identity":{"status":"PASS|FAIL|PARTIAL","status_label":"","justification":""},"non_contradiction":{...},"causality":{...},"finality":{...},"hierarchy":{...},"overall_verdict":"","verdict_color":"green|red","conclusion":"","context":"","hypotheses":"","analysis":"","confidence":0-100}. Match the language of the claim.' },
            { role:'user', content:`Claim: "${claim}"` }
          ]
        })
      });
      clearTimeout(to);
      const d = await res.json();
      const raw = d?.choices?.[0]?.message?.content || '';
      const a = raw.indexOf('{'), b = raw.lastIndexOf('}');
      if (a>-1 && b>-1) return normalize(JSON.parse(raw.slice(a,b+1)), claim);
    } catch (e) { /* fall through to local */ }
  }
  return local(claim);
};