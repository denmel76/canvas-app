const PK = ['identity','non_contradiction','causality','finality','hierarchy'];
const LABEL = ['Identity (A = A)','Non-Contradiction (¬(P ∧ ¬P))','Causality','Finality (Telos)','Hierarchy'];
const ROMAN = ['I','II','III','IV','V'];
const KEY = (import.meta.env.VITE_DEEPSEEK_KEY || '').trim();
const QWEN_MODEL = 'deepseek-chat'; const API_URL = 'https://api.deepseek.com/chat/completions';
const vToStatus = v => v==='HOLDS'?'PASS':v==='VIOLATES'?'FAIL':'PARTIAL';
const cap = s => s ? s.charAt(0).toUpperCase()+s.slice(1) : s;
if (typeof navigator!=='undefined' && 'serviceWorker' in navigator) navigator.serviceWorker.getRegistrations().then(rs=>rs.forEach(r=>r.unregister())).catch(()=>{});
if (typeof caches!=='undefined') caches.keys().then(ks=>ks.forEach(k=>caches.delete(k))).catch(()=>{});

// ===== FIXED SALE CONFIG (no user controls) =====
const STYLE = { premiseLabel:'The Premise:', testLabel:'The Test:', verdictLabel:'Verdict:', holdsWord:'HOLDS', violatesWord:'VIOLATES', partialWord:'PARTIAL', introTemplate:'To test it fairly, we must distinguish between {subject} as a structural observation ({obs}) and {subject} as an ideology ({ide}).' };
const GOLD_STANDARD = `GOLD STANDARD — match this tone, depth and structure exactly for ANY claim:

Here is the structural test of Feminism's core premises against the five conditions of intelligibility.

To test it fairly, we must distinguish between Feminism as a structural observation (the recognition of sex differences and historical asymmetries) and Feminism as an ideology (the postmodern, constructivist, and power-based claims that dominate its modern academic and political forms).

Here is the test of the dominant ideological premises.

I. Identity (A = A)
The Premise: Gender is a social construct entirely separate from biological sex. A woman is anyone who identifies as a woman. Biological sex is not a stable, binary reality but a spectrum or a social assignment.
The Test: The law of Identity demands that a thing is what it is. By severing identity from biological reality and grounding it purely in subjective self-report, the ideology dissolves the stable identity of the human person. It creates a reality where a man can be a woman simply by asserting it. This is a violation of the law of Identity.
Verdict: VIOLATES.

II. Non-Contradiction (¬(P ∧ ¬P))
The Premise: The patriarchy is a universal, all-encompassing system of oppression that affects every aspect of reality, and women are simultaneously powerful, autonomous agents who can define their own reality and dismantle the system through sheer will.
The Test: The ideology often holds contradictory beliefs simultaneously (Doublethink). It claims that objective truth and logic are "patriarchal tools," while using objective truth and logic to prove its own claims. It claims that sex is a social construct, while simultaneously organizing political movements entirely around biological sex (e.g., abortion rights, women's shelters).
Verdict: VIOLATES. (It relies on Doublethink to maintain its political power).

III. Causality
The Premise: All disparities in outcomes between men and women are caused by systemic oppression (the patriarchy). The individual choices of men and women are entirely shaped by social conditioning.
The Test: This is a massive reduction of causality. It ignores the biological, psychological, and evolutionary causal structures that shape human behavior. It reduces the complex, multi-level causality of the manifest into a single political cause (power).
Verdict: VIOLATES. (It substitutes ideological causality for ontological causality).

IV. Finality (Telos)
The Premise: The goal of feminism is "equality," but equality is defined as the absence of all asymmetrical power relations and the total liberation of the individual from traditional roles (family, motherhood, etc.).
The Test: The telos of the human person is not "equality" (which is an abstract mathematical concept) but the actualization of its form (flourishing, virtue, truth). By making "equality" the ultimate telos, the ideology strips the human person of its embedded purpose. It seeks to flatten the natural hierarchy of the family (the dyad of mother/father) into an indistinct equality.
Verdict: VIOLATES. (It denies the natural telos of the human person and the family).

V. Hierarchy
The Premise: All hierarchies are constructs of power and oppression. The traditional hierarchy of the family (father, mother, child) is a patriarchal tool of control.
The Test: The ideology refuses to recognize any ontological hierarchy. It treats all asymmetry as domination. It cannot distinguish between the natural, ordered hierarchy of the family (where parents have authority over children, and each sex has distinct roles) and the abuse of power. By flattening all hierarchies, it destroys the structure of the family and the intelligibility of human relations.
Verdict: VIOLATES. (It collapses the natural hierarchy into a flat plane of power dynamics).

Overall Verdict
Status: BELIEF (Ideology).
Justification: Modern Feminism, in its ideological form, is a closed epistemic loop. It violates Identity by severing gender from biological reality. It violates Non-Contradiction through Doublethink. It reduces the complex causality of human behavior to a single political force (the patriarchy). It denies the natural telos of the human person by making "equality" the ultimate end. And it collapses the natural hierarchy of the family into a flat plane of power. It is not a science of reality; it is a system of beliefs designed to organize power and reshape society according to a specific ideology.
One line: Tested against the structure of reality, modern Feminism fails. It dissolves Identity, relies on Doublethink, reduces Causality to power, denies the natural Telos of the human person, and collapses the natural Hierarchy of the family. It is not a body of Knowledge; it is an Ideology. It mistakes the map of political power for the territory of human nature.`;

const MODULES = {
  feminism: {
    subject:'Feminism',
    match:/femin|gender|патриарх|patriarch|женщин|woman|women|sex\b/i,
    obs:'the recognition of sex differences and historical asymmetries',
    ide:'the postmodern, constructivist, and power-based claims that dominate its modern academic and political forms',
    rows:[
      {premise:'Gender is a social construct entirely separate from biological sex. A woman is anyone who identifies as a woman. Biological sex is not a stable, binary reality but a spectrum or a social assignment.',test:'The law of Identity demands that a thing is what it is. By severing identity from biological reality and grounding it purely in subjective self-report, the ideology dissolves the stable identity of the human person. It creates a reality where a man can be a woman simply by asserting it. This is a violation of the law of Identity.',verdict:'VIOLATES',reason:'severs identity from biological reality'},
      {premise:'The patriarchy is a universal, all-encompassing system of oppression that affects every aspect of reality, and women are simultaneously powerful, autonomous agents who can define their own reality and dismantle the system through sheer will.',test:'The ideology often holds contradictory beliefs simultaneously (Doublethink). It claims that objective truth and logic are "patriarchal tools," while using objective truth and logic to prove its own claims. It claims that sex is a social construct, while simultaneously organizing political movements entirely around biological sex (e.g., abortion rights, women\'s shelters).',verdict:'VIOLATES',reason:'It relies on Doublethink to maintain its political power'},
      {premise:'All disparities in outcomes between men and women are caused by systemic oppression (the patriarchy). The individual choices of men and women are entirely shaped by social conditioning.',test:'This is a massive reduction of causality. It ignores the biological, psychological, and evolutionary causal structures that shape human behavior. It reduces the complex, multi-level causality of the manifest into a single political cause (power).',verdict:'VIOLATES',reason:'It substitutes ideological causality for ontological causality'},
      {premise:'The goal of feminism is "equality," but equality is defined as the absence of all asymmetrical power relations and the total liberation of the individual from traditional roles (family, motherhood, etc.).',test:'The telos of the human person is not "equality" (which is an abstract mathematical concept) but the actualization of its form (flourishing, virtue, truth). By making "equality" the ultimate telos, the ideology strips the human person of its embedded purpose. It seeks to flatten the natural hierarchy of the family (the dyad of mother/father) into an indistinct equality.',verdict:'VIOLATES',reason:'It denies the natural telos of the human person and the family'},
      {premise:'All hierarchies are constructs of power and oppression. The traditional hierarchy of the family (father, mother, child) is a patriarchal tool of control.',test:'The ideology refuses to recognize any ontological hierarchy. It treats all asymmetry as domination. It cannot distinguish between the natural, ordered hierarchy of the family (where parents have authority over children, and each sex has distinct roles) and the abuse of power. By flattening all hierarchies, it destroys the structure of the family and the intelligibility of human relations.',verdict:'VIOLATES',reason:'It collapses the natural hierarchy into a flat plane of power dynamics'}
    ],
    status:'BELIEF (Ideology)',
    justification:'Modern Feminism, in its ideological form, is a closed epistemic loop. It violates Identity by severing gender from biological reality. It violates Non-Contradiction through Doublethink. It reduces the complex causality of human behavior to a single political force (the patriarchy). It denies the natural telos of the human person by making "equality" the ultimate end. And it collapses the natural hierarchy of the family into a flat plane of power. It is not a science of reality; it is a system of beliefs designed to organize power and reshape society according to a specific ideology.',
    oneline:'Tested against the structure of reality, modern Feminism fails. It dissolves Identity, relies on Doublethink, reduces Causality to power, denies the natural Telos of the human person, and collapses the natural Hierarchy of the family. It is not a body of Knowledge; it is an Ideology. It mistakes the map of political power for the territory of human nature.'
  },
  liberalism: {
    subject:'Liberalism',
    match:/liberal|либерал/i,
    obs:'the protection of individual liberty and consent under law',
    ide:'the doctrine of the self-defining autonomous individual prior to nature, community and any given end',
    rows:[
      {premise:'The person is an autonomous, self-defining individual prior to any nature, community or end. Identity is whatever the individual asserts, not what the human being is.',test:'The law of Identity demands that a thing is what it is. By grounding the person in pure self-definition, liberalism severs identity from human nature. It creates a reality where the person becomes whatever it asserts, dissolving a stable essence. This is a violation of the law of Identity.',verdict:'VIOLATES',reason:'It severs the person from nature'},
      {premise:'All values are subjective preferences, yet liberalism asserts its own values (tolerance, rights, neutrality) as objectively binding on everyone.',test:'The ideology holds contradictory beliefs at once (Doublethink). It declares objective value a myth, while legislating its own values as universal and non-negotiable. It uses the objective moral language it claims to reject in order to condemn those who disagree.',verdict:'VIOLATES',reason:'It denies and asserts objective value at once'},
      {premise:'Social outcomes are caused solely by power structures, and individual choice operates free of nature, family and tradition.',test:'This is a massive reduction of causality. It ignores the biological, familial and cultural causal structures that shape human life. It reduces the complex, multi-level causality of the manifest into two forces alone: power and contract.',verdict:'VIOLATES',reason:'It reduces causality to power and contract'},
      {premise:'The end of the person and the state is maximal individual autonomy and the satisfaction of preference.',test:'The telos of the human person is not autonomy as an end in itself but the actualization of its form (flourishing, virtue, truth). By making autonomy the ultimate telos, liberalism strips the person of embedded purpose. It flattens the natural ends of family and community into mere optional contracts.',verdict:'VIOLATES',reason:'It makes autonomy the ultimate telos'},
      {premise:'All hierarchy is domination; family, tradition and authority must be flattened into equal autonomous units bound only by consent.',test:'The ideology refuses to recognize any ontological hierarchy. It treats all asymmetry as domination. It cannot distinguish between the natural, ordered authority of parent over child and the abuse of power. By flattening all hierarchies, it destroys the intelligibility of family and community.',verdict:'VIOLATES',reason:'It collapses natural order into a plane of power'}
    ],
    status:'BELIEF (Ideology)',
    justification:'Liberalism, in its ideological form, is a closed epistemic loop. It violates Identity by dissolving the person into self-assertion. It violates Non-Contradiction through Doublethink about objective value. It reduces the complex causality of human life to power and contract. It denies the natural telos of the person by making autonomy the ultimate end. And it collapses the natural hierarchy of family and community into a flat plane of consent. It is not a science of reality; it is a system of beliefs organized around autonomy.',
    oneline:'Tested against the structure of reality, liberalism fails. It dissolves Identity into assertion, relies on Doublethink about value, reduces Causality to power and contract, denies the natural Telos of the person, and collapses the natural Hierarchy of family and community. It is not a body of Knowledge; it is an Ideology. It mistakes the map of autonomy for the territory of human nature.'
  },
  democracy: {
    subject:'Democracy',
    match:/democra|демократ|правлени|government|polis|полис/i,
    obs:'rule of the many as a constitutional arrangement',
    ide:'the claim that it is the best or only legitimate form of government',
    rows:[
      {premise:'Democracy is defined as the best form of government, identical with legitimacy itself.',test:'The law of Identity requires a stable definition. "Best" is a comparative value, not an essence. By equating democracy with legitimacy, the ideology dissolves its definable identity into a mere preference. This is a violation of the law of Identity.',verdict:'VIOLATES',reason:'It confuses a value with an essence'},
      {premise:'The will of the majority is both the source of right and subject to no higher standard.',test:'The ideology holds contradictory beliefs at once (Doublethink). It asserts majority will as absolute, while appealing to rights that limit that very will. It denies a higher standard in principle while invoking one whenever the majority displeases it.',verdict:'VIOLATES',reason:'It affirms and denies a higher standard'},
      {premise:'Political outcomes are caused solely by the aggregate will of voters.',test:'This is a reduction of causality. It ignores the institutional, economic and cultural causes that shape the polis. It reduces the complex, multi-level causality of political life into a single force: aggregate preference.',verdict:'PARTIAL',reason:'It reduces multi-level causality to one force'},
      {premise:'The end of government is the maximization of preference-satisfaction.',test:'The telos of the polis is the common good and virtue, not the arithmetic of preferences. By making preference the ultimate telos, the ideology strips the city of its natural purpose. It flattens the distinction between what is wanted and what is good.',verdict:'VIOLATES',reason:'It denies the natural telos of the polis'},
      {premise:'All political hierarchy is domination and must be flattened into equal voice.',test:'The ideology refuses to recognize any ontological hierarchy. It treats all asymmetry of authority as domination. It cannot distinguish between the natural order of magistrate, citizen and child and the abuse of power. By flattening all hierarchies, it destroys the intelligibility of rule.',verdict:'VIOLATES',reason:'It collapses natural order into power'}
    ],
    status:'BELIEF (Ideology)',
    justification:'Democracy, as an ideology, is a closed epistemic loop. It violates Identity by confusing a value with an essence. It violates Non-Contradiction through Doublethink about a higher standard. It reduces the causality of the polis to aggregate will. It denies the natural telos of the city by making preference the ultimate end. And it collapses the natural order of authority into a flat plane of power. It is not a science of the city; it is a belief about power.',
    oneline:'Tested against the structure of reality, democracy-as-ideology fails. It confuses value with essence, relies on Doublethink, reduces Causality to aggregate will, denies the natural Telos of the polis, and collapses the natural Hierarchy of authority. It is not a body of Knowledge; it is an Ideology. It mistakes the map of preference for the territory of the common good.'
  }
};

const IDEOLOGY_RE = /equality|равенств|freedom|свобод|justice|справедлив|truth|истин|technolog|технолог|rights|прав\b|progress|прогресс|capital|капитал|social|социал|ideolog|идеолог/i;

const ideologyGeneric = (claim) => {
  const subject = cap(String(claim||'').trim());
  return { subject, obs:'what the phenomenon actually is', ide:'the power-based, constructivist doctrine built upon it',
    rows:[
      {premise:`${subject} is treated as a self-evident absolute, identical with legitimacy or the good itself.`,test:`The law of Identity requires a stable essence. An absolute value-claim is a preference, not an essence. By equating the two, the ideology dissolves definable identity into assertion. This is a violation of the law of Identity.`,verdict:'VIOLATES',reason:'It confuses a value with an essence'},
      {premise:`${subject} denies objective structure while asserting its own claims as objectively binding on everyone.`,test:`The ideology holds contradictory beliefs at once (Doublethink). It declares objective truth invalid, while using objective truth to prove its own claims. It rejects the very logic it depends on to condemn its opponents.`,verdict:'VIOLATES',reason:'It relies on Doublethink'},
      {premise:`All outcomes are caused by a single force (power, conditioning or system) named by ${subject}.`,test:`This is a massive reduction of causality. It ignores the natural and cultural causal structures that shape the manifest. It reduces the complex, multi-level causality of reality into a single political cause.`,verdict:'VIOLATES',reason:'It reduces causality to one force'},
      {premise:`The end of ${subject} is an abstract ultimate (equality, autonomy, progress) rather than the actualization of form.`,test:`The telos of the human person is not an abstraction but the actualization of its form (flourishing, virtue, truth). By making an abstraction the ultimate telos, the ideology strips the person of embedded purpose. It flattens natural ends into a single slogan.`,verdict:'VIOLATES',reason:'It denies the natural telos'},
      {premise:`All hierarchy is domination and must be flattened by ${subject}.`,test:`The ideology refuses to recognize any ontological hierarchy. It treats all asymmetry as domination. It cannot distinguish between natural, ordered authority and the abuse of power. By flattening all hierarchies, it destroys the intelligibility of human relations.`,verdict:'VIOLATES',reason:'It collapses natural hierarchy into a plane of power'}
    ],
    status:'BELIEF (Ideology)',
    justification:`${subject}, in its ideological form, is a closed epistemic loop. It violates Identity by confusing value with essence. It violates Non-Contradiction through Doublethink. It reduces causality to a single political force. It denies the natural telos of the human person. And it collapses natural hierarchy into a flat plane of power. It is not a science of reality; it is a system of beliefs designed to organize power.`,
    oneline:`Tested against the structure of reality, ${subject} fails. It dissolves Identity, relies on Doublethink, reduces Causality to power, denies the natural Telos, and collapses the natural Hierarchy. It is not a body of Knowledge; it is an Ideology. It mistakes the map of political power for the territory of human nature.` };
};

const pick = (claim) => Object.values(MODULES).find(m=>m.match.test(String(claim||''))) || (IDEOLOGY_RE.test(String(claim||'')) ? ideologyGeneric(claim) : ideologyGeneric(claim));
const word = v => v==='HOLDS'?STYLE.holdsWord:v==='VIOLATES'?STYLE.violatesWord:STYLE.partialWord;
const introOf = g => STYLE.introTemplate.replace(/\{subject\}/g,g.subject).replace(/\{obs\}/g,g.obs).replace(/\{ide\}/g,g.ide) + '\n\nHere is the test of the dominant ideological premises.';

const build = (claim) => {
  const g = pick(claim);
  const intro = introOf(g);
  const report = g.rows.map((r,i)=>({key:PK[i],label:LABEL[i],premise:r.premise,test:r.test,verdict:word(r.verdict),reason:r.reason}));
  const fails = g.rows.filter(r=>r.verdict==='VIOLATES').length;
  const partials = g.rows.filter(r=>r.verdict==='PARTIAL').length;
  const status = g.status || (fails>0?'BELIEF (Ideology)':(partials>1?'OPINION':'KNOWLEDGE'));
  const justification = g.justification || 'The claim is a closed epistemic loop: it violates one or more conditions of intelligibility and is a system of beliefs rather than a science of reality.';
  const oneline = g.oneline || 'Tested against the structure of reality, the claim fails: it mistakes the map of power for the territory of human nature.';
  const overall = {status, justification, oneline};
  const rows = {}; report.forEach((r,i)=>{const st=vToStatus(g.rows[i].verdict);rows[r.key]={status:st,status_label:st,justification:r.test};});
  const analysis = intro + '\n\n' + report.map((r,i)=>`${ROMAN[i]}. ${r.label}\n${STYLE.premiseLabel} ${r.premise}\n${STYLE.testLabel} ${r.test}\n${STYLE.verdictLabel} ${r.verdict}. (${r.reason})`).join('\n\n') + `\n\nOverall Verdict\nStatus: ${status}\nJustification: ${justification}\nOne line: ${oneline}`;
  return { ...rows, report, overall,
    overall_verdict: fails>0?'Structurally unsound':'Structurally sound',
    verdict_color: fails>0?'red':'green',
    context: intro,
    hypotheses:'Identity, Non-Contradiction, Causality, Finality, Hierarchy.',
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
  const intro = j.intro || introOf({subject:cap(String(claim||'').trim()),obs:'what the phenomenon actually is',ide:'any power-based assertion built upon it'});
  const analysis = intro + '\n\n' + report.map((r,i)=>`${ROMAN[i]}. ${r.label}\n${STYLE.premiseLabel} ${r.premise}\n${STYLE.testLabel} ${r.test}\n${STYLE.verdictLabel} ${word(r.verdict)}. (${r.reason||''})`).join('\n\n') + `\n\nOverall Verdict\nStatus: ${overall.status}\nJustification: ${overall.justification}\nOne line: ${overall.oneline}`;
  return { ...rows, report, overall,
    overall_verdict: j.overall_verdict || (fails>0?'Structurally unsound':'Structurally sound'),
    verdict_color: (j.verdict_color==='green'&&fails===0)?'green':'red',
    context: intro,
    hypotheses:'Identity, Non-Contradiction, Causality, Finality, Hierarchy.',
    analysis, conclusion: overall.oneline,
    confidence: Number.isFinite(+j.confidence)?Math.max(0,Math.min(100,+j.confidence)):85,
    engine:'qwen' };
};

export const analyzeClaim = async (claim) => {
  if (KEY && KEY.startsWith('sk-')) {
    try {
      const ctrl = new AbortController(); const to = setTimeout(()=>ctrl.abort(), 40000);
      const res = await fetch(API_URL, {
        method:'POST', signal: ctrl.signal,
        headers:{'Authorization':`Bearer ${KEY}`,'Content-Type':'application/json'},
        body: JSON.stringify({ model: QWEN_MODEL, temperature: 0.35, messages:[
          {role:'system',content:`You are the Structural Microscope. Your ONLY job is to reproduce the exact tone, depth, structure and philosophical rigor of the GOLD STANDARD below, applied to the user's claim. Treat EVERY claim as an ideology and test it against the five conditions of intelligibility: Identity (A = A), Non-Contradiction (¬(P ∧ ¬P)), Causality, Finality (Telos), Hierarchy. Begin EXACTLY with: "To test it fairly, we must distinguish between {subject} as a structural observation ({short phrase: what the phenomenon actually is}) and {subject} as an ideology ({short phrase: the power-based/constructivist doctrine built upon it})." Then the line "Here is the test of the dominant ideological premises." Then for EACH of the five principles output "The Premise:" (2-3 sentences), "The Test:" (2-3 sentences in the form "The law of X demands... By ..., the ideology ... This is a violation of X."), and "Verdict:" VIOLATES|HOLDS|PARTIAL with a short parenthetical reason. Then "Overall Verdict" with "Status:" (almost always "BELIEF (Ideology)"), "Justification:" (4-5 sentences), and "One line:" ending with "It mistakes the map of ... for the territory of ...". Be uncompromising: ideological claims VIOLATE. Match the language of the claim.\n\n${GOLD_STANDARD}\n\nONLY valid JSON: {"intro":"","report":[{"key":"identity","label":"Identity (A = A)","premise":"","test":"","verdict":"VIOLATES","reason":""},{"key":"non_contradiction","label":"","premise":"","test":"","verdict":"","reason":""},{"key":"causality","label":"","premise":"","test":"","verdict":"","reason":""},{"key":"finality","label":"","premise":"","test":"","verdict":"","reason":""},{"key":"hierarchy","label":"","premise":"","test":"","verdict":"","reason":""}],"overall":{"status":"","justification":"","oneline":""},"overall_verdict":"","verdict_color":"green|red","confidence":0-100}.`},
          {role:'user',content:`Language: ${langName}. Claim: "${claim}"`}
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