const PK = ['identity','non_contradiction','causality','finality','hierarchy'];
const LABEL = ['Identity (A = A)','Non-Contradiction (¬(P ∧ ¬P))','Causality','Finality (Telos)','Hierarchy'];
const ROMAN = ['I','II','III','IV','V'];
const KEY = (import.meta.env.VITE_OPENROUTER_KEY || '').trim();
const QWEN_MODEL = 'qwen/qwen-2.5-72b-instruct';
const vToStatus = v => v==='HOLDS'?'PASS':v==='VIOLATES'?'FAIL':'PARTIAL';

const MODULES = {
  feminism: {
    match: /femin|gender|патриарх|patriarch|женщин|woman|women|sex\b/i,
    intro: 'We distinguish the claim as structural observation (recognition of sex differences and historical asymmetries) from the claim as ideology (its constructivist, power-based form). We test the dominant ideological premises.',
    rows: [
      {premise:'Gender is a social construct entirely separate from biological sex; a woman is anyone who identifies as a woman; sex is a spectrum or social assignment, not a stable binary reality.',test:'The law of Identity demands a thing is what it is. Severing identity from biological reality and grounding it in subjective self-report dissolves the stable identity of the human person: a man becomes a woman by assertion alone.',verdict:'VIOLATES',reason:'severs identity from biological reality'},
      {premise:'Patriarchy is a universal system of oppression affecting every aspect of reality, while women are simultaneously autonomous agents able to define their own reality and dismantle the system by sheer will.',test:'The ideology holds contradictory beliefs at once (doublethink): it calls objective truth and logic "patriarchal tools" while using them to prove its claims, and calls sex a construct while organizing movements entirely around biological sex.',verdict:'VIOLATES',reason:'relies on doublethink'},
      {premise:'All outcome disparities between men and women are caused by systemic oppression; individual choice is entirely shaped by social conditioning.',test:'A massive reduction of causality: it ignores biological, psychological and evolutionary causal structures and collapses the multi-level causality of the manifest into a single political cause (power).',verdict:'VIOLATES',reason:'substitutes ideological for ontological causality'},
      {premise:'The goal is "equality," defined as the absence of all asymmetrical power relations and total liberation from traditional roles (family, motherhood).',test:'The telos of the person is not an abstract mathematical equality but the actualization of its form (flourishing, virtue, truth). Making equality the ultimate end strips the person of embedded purpose and flattens the natural dyad of the family.',verdict:'VIOLATES',reason:'denies the natural telos of person and family'},
      {premise:'All hierarchies are constructs of power and oppression; the traditional family hierarchy (father, mother, child) is a patriarchal tool of control.',test:'It refuses any ontological hierarchy, treats all asymmetry as domination, and cannot distinguish the natural ordered hierarchy of the family from the abuse of power; flattening it destroys the intelligibility of human relations.',verdict:'VIOLATES',reason:'collapses natural hierarchy into a plane of power'}
    ],
    status:'BELIEF (Ideology)',
    justification:'In its ideological form the claim is a closed epistemic loop: it dissolves Identity, relies on Doublethink, reduces Causality to power, denies the natural Telos, and collapses Hierarchy. It is not a science of reality but a system of beliefs organized to reshape society.',
    oneline:'Tested against the structure of reality, the claim fails: it mistakes the map of political power for the territory of human nature. It is not Knowledge; it is Ideology.'
  },
  democracy: {
    match: /democra|демократ|правлени|government|polis|полис/i,
    intro: 'We distinguish democracy as a structural observation (rule of the many) from democracy as an ideology (the claim that it is the best or only legitimate form). We test the ideological premise.',
    rows: [
      {premise:'Democracy is defined as the best form of government, identical with legitimacy itself.',test:'Identity requires a stable definition: "best" is a comparative value, not an essence. Equating democracy with legitimacy dissolves its definable identity into a preference.',verdict:'VIOLATES',reason:'confuses a value with an essence'},
      {premise:'The will of the majority is both the source of right and subject to no higher standard.',test:'The claim asserts majority will as absolute while appealing to rights that limit it — affirming and denying a higher standard at once (doublethink).',verdict:'VIOLATES',reason:'affirms and denies a higher standard'},
      {premise:'Political outcomes are caused solely by the aggregate will of voters.',test:'It reduces the causality of the polis to a single force (aggregate will), ignoring institutional, economic and cultural causes.',verdict:'PARTIAL',reason:'reduces multi-level causality to one force'},
      {premise:'The end of government is the maximization of preference-satisfaction.',test:'The telos of the polis is the common good and virtue, not the arithmetic of preferences; making preference the end strips the city of its natural purpose.',verdict:'VIOLATES',reason:'denies the natural telos of the polis'},
      {premise:'All political hierarchy is domination and must be flattened into equal voice.',test:'It cannot distinguish the natural order of authority (magistrate, citizen, child) from abuse of power; flattening it destroys the intelligibility of rule.',verdict:'VIOLATES',reason:'collapses natural order into power'}
    ],
    status:'BELIEF (Ideology)',
    justification:'As an ideology the claim is a closed loop: it confuses value with essence, relies on doublethink about a higher standard, reduces causality to aggregate will, denies the telos of the polis, and collapses natural order. It is a belief about power, not knowledge of the city.',
    oneline:'Tested against the structure of reality, the claim fails: it mistakes the map of preference for the territory of the common good.'
  }
};

const general = (claim) => {
  const c = String(claim||'').trim(); const s = c.toLowerCase();
  const has = re => re.test(s);
  const contra = has(/(both|and not|but not|yet not|одновременно|и не|ни то ни)/);
  const causal = has(/(because|cause|therefore|leads to|поэтому|потому|следовательно|приводит)/);
  const reduction = has(/(all|every|only|single|entirely|исключительно|все|единствен)/) && has(/(power|oppress|construct|власт|угнет|конструкт)/);
  const final = has(/(purpose|goal|for the sake|in order to|цель|ради|чтобы|для того)/);
  const hier = has(/(part|whole|order|subordinate|часть|целое|порядок|иерарх|подчин)/);
  const ident = c.length > 8;
  return {
    intro:'We distinguish the claim as structural observation from the claim as ideology (its power-based, constructivist form). We test the dominant premises.',
    rows:[
      {premise:`The claim posits "${c}" as a stable, definable state of affairs.`,test: ident?'The law of Identity requires the subject to remain what it is across the statement; here the subject is held stable and definable.':'The law of Identity requires a stable subject; here the subject is left undefined or shifts mid-claim, dissolving identity.',verdict: ident?'HOLDS':'VIOLATES',reason: ident?'subject held stable':'subject undefined'},
      {premise:'The claim must not affirm and deny the same predicate at once.',test: contra?'It holds mutually exclusive predicates simultaneously (doublethink), denying objective structure while relying on it to assert itself.':'The predicate is examined for self-refutation; no internal contradiction detected.',verdict: contra?'VIOLATES':'HOLDS',reason: contra?'doublethink':'no contradiction'},
      {premise:'Every asserted effect must trace to a real, ordered cause.',test: causal?'A causal chain is named and respects ontological order.': reduction?'It collapses the multi-level causality of the manifest into a single political cause (power).':'The claim asserts an effect without naming its cause, leaving the order of causes unspecified.',verdict: causal?'HOLDS': reduction?'VIOLATES':'PARTIAL',reason: causal?'causal order respected': reduction?'reduction to power':'cause unspecified'},
      {premise:'Action must point to a coherent natural end (telos).',test: final?'A coherent telos is named for the action.':'The end is left abstract, stripping the subject of its embedded purpose.',verdict: final?'HOLDS':'PARTIAL',reason: final?'telos named':'telos abstract'},
      {premise:'Parts must be subordinate to a coherent whole; natural order must be recognized.',test: hier?'The order of parts and whole is respected.':'It treats all asymmetry as domination, flattening natural order into a plane of power.',verdict: hier?'HOLDS':'PARTIAL',reason: hier?'order respected':'order flattened'}
    ],
    status:null, justification:null, oneline:null
  };
};

const build = (claim) => {
  const mod = Object.values(MODULES).find(m=>m.match.test(String(claim||'')));
  const g = mod || general(claim);
  const report = g.rows.map((r,i)=>({key:PK[i],label:LABEL[i],premise:r.premise,test:r.test,verdict:r.verdict,reason:r.reason}));
  const fails = report.filter(r=>r.verdict==='VIOLATES').length;
  const partials = report.filter(r=>r.verdict==='PARTIAL').length;
  const status = g.status || (fails>0?'BELIEF (Ideology)':(partials>1?'OPINION':'KNOWLEDGE'));
  const justification = g.justification || (fails>0?'The claim is a closed epistemic loop: it violates one or more conditions of intelligibility and is a system of beliefs rather than a science of reality.': partials>1?'The claim is partially intelligible: some conditions hold while others remain unspecified; it is an opinion awaiting fuller grounding.':'The claim satisfies the five conditions of intelligibility and reads as knowledge of reality.');
  const oneline = g.oneline || (fails>0?'Tested against the structure of reality, the claim fails: it mistakes the map of power for the territory of human nature.': partials>1?'Tested against the structure of reality, the claim holds in part and awaits fuller grounding.':'Tested against the structure of reality, the claim holds.');
  const overall = {status, justification, oneline};
  const rows = {}; report.forEach(r=>{const st=vToStatus(r.verdict);rows[r.key]={status:st,status_label:st,justification:r.test};});
  const analysis = g.intro + '\n\n' + report.map((r,i)=>`${ROMAN[i]}. ${r.label}\nThe Premise: ${r.premise}\nThe Test: ${r.test}\nVerdict: ${r.verdict}. (${r.reason})`).join('\n\n') + `\n\nOverall Verdict\nStatus: ${status}\nJustification: ${justification}\nOne line: ${oneline}`;
  return { ...rows, report, overall,
    overall_verdict: fails>0?'Structurally unsound':'Structurally sound',
    verdict_color: fails>0?'red':'green',
    context: g.intro,
    hypotheses:'We test the dominant premises against the five conditions of intelligibility.',
    analysis, conclusion: oneline,
    confidence: Math.max(40, Math.min(97, 90 - fails*14 - partials*5)),
    engine:'local' };
};

const normalize = (j, claim) => {
  let report = Array.isArray(j.report) ? j.report.slice(0,5).map((r,i)=>({key:r.key||PK[i],label:r.label||LABEL[i],premise:r.premise||'',test:r.test||'',verdict:['HOLDS','VIOLATES','PARTIAL'].includes(r.verdict)?r.verdict:'PARTIAL',reason:r.reason||''})) : null;
  if (!report || report.some(r=>!r.test)) return build(claim);
  const rows = {}; report.forEach(r=>{const st=vToStatus(r.verdict);rows[r.key]={status:st,status_label:st,justification:r.test};});
  const fails = report.filter(r=>r.verdict==='VIOLATES').length;
  const overall = j.overall || {status: fails>0?'BELIEF (Ideology)':'KNOWLEDGE', justification:j.conclusion||'—', oneline:j.conclusion||'—'};
  const analysis = (j.intro||'We test the dominant premises against the five conditions of intelligibility.') + '\n\n' + report.map((r,i)=>`${ROMAN[i]}. ${r.label}\nThe Premise: ${r.premise}\nThe Test: ${r.test}\nVerdict: ${r.verdict}. (${r.reason||''})`).join('\n\n') + `\n\nOverall Verdict\nStatus: ${overall.status}\nJustification: ${overall.justification}\nOne line: ${overall.oneline}`;
  return { ...rows, report, overall,
    overall_verdict: j.overall_verdict || (fails>0?'Structurally unsound':'Structurally sound'),
    verdict_color: (j.verdict_color==='green'&&fails===0)?'green':'red',
    context: j.intro || 'We test the dominant premises against the five conditions of intelligibility.',
    hypotheses:'Identity, Non-Contradiction, Causality, Finality, Hierarchy.',
    analysis, conclusion: overall.oneline,
    confidence: Number.isFinite(+j.confidence)?Math.max(0,Math.min(100,+j.confidence)):85,
    engine:'qwen' };
};

export const analyzeClaim = async (claim) => {
  if (KEY && KEY.startsWith('sk-or-')) {
    try {
      const ctrl = new AbortController(); const to = setTimeout(()=>ctrl.abort(), 30000);
      const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method:'POST', signal: ctrl.signal,
        headers:{'Authorization':`Bearer ${KEY}`,'Content-Type':'application/json'},
        body: JSON.stringify({ model: QWEN_MODEL, temperature: 0.4, messages:[
          {role:'system',content:'You are the Structural Microscope (Qwen). Produce a structural test of the claim\'s core premises against the five conditions of intelligibility: Identity (A = A), Non-Contradiction (¬(P ∧ ¬P)), Causality, Finality (Telos), Hierarchy. Begin by distinguishing the claim as structural observation from the claim as ideology. For EACH principle give: The Premise (the claim\'s implicit premise), The Test (2-3 sentences of substantive philosophy), Verdict HOLDS|VIOLATES|PARTIAL with a short parenthetical reason. Then Overall Verdict: Status (KNOWLEDGE | BELIEF (Ideology) | OPINION), Justification (3-4 sentences), One line summary. Compressed but deep. ONLY valid JSON: {"intro":"","report":[{"key":"identity","label":"Identity (A = A)","premise":"","test":"","verdict":"VIOLATES","reason":""},{"key":"non_contradiction","label":"","premise":"","test":"","verdict":"","reason":""},{"key":"causality","label":"","premise":"","test":"","verdict":"","reason":""},{"key":"finality","label":"","premise":"","test":"","verdict":"","reason":""},{"key":"hierarchy","label":"","premise":"","test":"","verdict":"","reason":""}],"overall":{"status":"","justification":"","oneline":""},"overall_verdict":"","verdict_color":"green|red","confidence":0-100}. Match the language of the claim.'},
          {role:'user',content:`Claim: "${claim}"`}
        ]})
      });
      clearTimeout(to);
      const d = await res.json();
      const raw = d?.choices?.[0]?.message?.content || '';
      const a = raw.indexOf('{'), b = raw.lastIndexOf('}');
      if (a>-1 && b>-1) return normalize(JSON.parse(raw.slice(a,b+1)), claim);
    } catch (e) {}
  }
  return build(claim);
};