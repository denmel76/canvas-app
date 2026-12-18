const PK = ['identity','non_contradiction','causality','finality','hierarchy'];
const LABEL = ['Identity (A = A)','Non-Contradiction (¬(P ∧ ¬P))','Causality','Finality (Telos)','Hierarchy'];
const ROMAN = ['I','II','III','IV','V'];
const KEY = (import.meta.env.VITE_DEEPSEEK_KEY || '').trim();
const QWEN_MODEL = 'deepseek-chat'; const API_URL = 'https://corsproxy.io/?https://api.deepseek.com/chat/completions';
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

// Локализованные generic-шаблоны для локального движка (когда модель недоступна).
const LOCAL_TXT = {
  ru: {
    obs:'то, чем явление является на самом деле',
    ide:'властная конструктивистская доктрина, надстроенная над явлением',
    rows:[
      {premise:s=>`${s} рассматривается как самоочевидный абсолют, тождественный легитимности или самому благу.`,test:()=>`Закон тождества требует устойчивой сущности. Абсолютное ценностное утверждение — это предпочтение, а не сущность. Отождествляя одно с другим, идеология растворяет определённую идентичность в утверждении. Это нарушение закона тождества.`,reason:'путает ценность с сущностью'},
      {premise:s=>`${s} отрицает объективную структуру, но при этом выдаёт собственные утверждения за объективно обязательные для всех.`,test:()=>`Идеология удерживает противоречащие друг другу убеждения одновременно (двоемыслие). Она объявляет объективную истину недействительной, но использует её для доказательства собственных притязаний. Она отвергает ту самую логику, на которую опирается, осуждая противников.`,reason:'опирается на двоемыслие'},
      {premise:s=>`Все исходы вызваны единственной силой (властью, обусловливанием или системой), названной ${s}.`,test:()=>`Это масштабное сведение причинности. Оно игнорирует природные и культурные причинные структуры, формирующие явление. Оно сводит сложную многоуровневую причинность реальности к единственной политической причине.`,reason:'сводит причинность к одной силе'},
      {premise:s=>`Цель ${s} — абстрактный предел (равенство, автономия, прогресс), а не актуализация формы.`,test:()=>`Телос человеческой личности — не абстракция, а актуализация её формы (процветание, добродетель, истина). Делая абстракцию высшим телосом, идеология лишает личность укоренённой цели. Она уплощает естественные цели до одного лозунга.`,reason:'отрицает естественный телос'},
      {premise:s=>`Всякая иерархия — это господство и должна быть сведена на нет посредством ${s}.`,test:()=>`Идеология отказывается признавать какую-либо онтологическую иерархию. Любую асимметрию она считает господством. Она не различает естественную упорядоченную власть и злоупотребление властью. Уплощая все иерархии, она разрушает постижимость человеческих отношений.`,reason:'сводит естественную иерархию к плоскости власти'}
    ],
    justification:s=>`${s} в своей идеологической форме — замкнутый эпистемический круг. Нарушается Тождество (ценность путается с сущностью), Непротиворечие (через двоемыслие), Причинность сводится к одной политической силе, отрицается естественный телос человеческой личности, а естественная иерархия сводится к плоской плоскости власти. Это не наука о реальности, а система убеждений, предназначенная организовывать власть.`,
    oneline:s=>`В проверке против структуры реальности ${s} терпит неудачу. Растворяется Тождество, используется двоемыслие, Причинность сводится к власти, отрицается естественный Телос, а естественная Иерархия сваливается в плоскость. Это не Знание, а Идеология. Карта политической власти принимается за территорию человеческой природы.`,
    sound:'Структурно обосновано', unsound:'Структурно несостоятельно'
  },
  es: {
    obs:'lo que el fenómeno es realmente',
    ide:'la doctrina constructivista basada en el poder construida sobre él',
    rows:[
      {premise:s=>`${s} se trata como un absoluto evidente por sí mismo, idéntico a la legitimidad o al bien mismo.`,test:()=>`La ley de Identidad exige una esencia estable. Una afirmación absoluta de valor es una preferencia, no una esencia. Al equiparar ambas, la ideología disuelve la identidad definible en mera aserción. Esto viola la ley de Identidad.`,reason:'confunde un valor con una esencia'},
      {premise:s=>`${s} niega la estructura objetiva mientras afirma sus propias tesis como objetivamente vinculantes para todos.`,test:()=>`La ideología sostiene creencias contradictorias a la vez (doble pensamiento). Declara inválida la verdad objetiva, pero usa la verdad objetiva para probar sus propias tesis. Rechaza la misma lógica de la que depende para condenar a sus oponentes.`,reason:'depende del doble pensamiento'},
      {premise:s=>`Todos los resultados son causados por una única fuerza (poder, condicionamiento o sistema) llamada ${s}.`,test:()=>`Es una reducción masiva de la causalidad. Ignora las estructuras causales naturales y culturales que configuran lo manifiesto. Reduce la causalidad compleja y multinivel de la realidad a una sola causa política.`,reason:'reduce la causalidad a una sola fuerza'},
      {premise:s=>`El fin de ${s} es un último abstracto (igualdad, autonomía, progreso) en lugar de la actualización de la forma.`,test:()=>`El telos de la persona humana no es una abstracción sino la actualización de su forma (florecimiento, virtud, verdad). Al hacer de una abstracción el telos último, la ideología despoja a la persona de su propósito arraigado. Aplana los fines naturales en un solo eslogan.`,reason:'niega el telos natural'},
      {premise:s=>`Toda jerarquía es dominación y debe ser aplanada por ${s}.`,test:()=>`La ideología se niega a reconocer jerarquía ontológica alguna. Trata toda asimetría como dominación. No distingue entre autoridad natural y ordenada y el abuso de poder. Al aplanar todas las jerarquías, destruye la inteligibilidad de las relaciones humanas.`,reason:'reduce la jerarquía natural a un plano de poder'}
    ],
    justification:s=>`${s}, en su forma ideológica, es un bucle epistémico cerrado. Viola la Identidad al confundir valor con esencia. Viola la No Contradicción mediante el doble pensamiento. Reduce la causalidad a una única fuerza política. Niega el telos natural de la persona humana. Y reduce la jerarquía natural a un plano de poder. No es una ciencia de la realidad; es un sistema de creencias diseñado para organizar el poder.`,
    oneline:s=>`Probada contra la estructura de la realidad, ${s} fracasa. Disuelve la Identidad, se apoya en el doble pensamiento, reduce la Causalidad al poder, niega el Telos natural y aplana la Jerarquía natural. No es un cuerpo de Conocimiento; es una Ideología. Confunde el mapa del poder político con el territorio de la naturaleza humana.`,
    sound:'Estructuralmente sólido', unsound:'Estructuralmente inválido'
  },
  fr: {
    obs:'ce que le phénomène est réellement',
    ide:"la doctrine constructiviste fondée sur le pouvoir qui s'y superpose",
    rows:[
      {premise:s=>`${s} est traité comme un absolu évident, identique à la légitimité ou au bien lui-même.`,test:()=>`La loi d'Identité exige une essence stable. Une affirmation de valeur absolue est une préférence, non une essence. En les assimilant l'une à l'autre, l'idéologie dissout l'identité définissable en simple assertion. C'est une violation de la loi d'Identité.`,reason:'confond une valeur et une essence'},
      {premise:s=>`${s} nie toute structure objective tout en affirmant ses propres thèses comme objectivement contraignantes pour tous.`,test:()=>`L'idéologie entretient des croyances contradictoires simultanément (doublepensée). Elle déclare la vérité objective invalide, tout en utilisant la vérité objective pour prouver ses propres thèses. Elle rejette la logique même dont elle dépend pour condamner ses adversaires.`,reason:'repose sur la doublepensée'},
      {premise:s=>`Tous les résultats sont causés par une seule force (pouvoir, conditionnement ou système) nommée ${s}.`,test:()=>`C'est une réduction massive de la causalité. Elle ignore les structures causales naturelles et culturelles qui façonnent le manifeste. Elle réduit la causalité complexe et multiniveau de la réalité à une seule cause politique.`,reason:'réduit la causalité à une seule force'},
      {premise:s=>`La fin de ${s} est un ultime abstrait (égalité, autonomie, progrès) plutôt que l'actualisation de la forme.`,test:()=>`Le telos de la personne humaine n'est pas une abstraction mais l'actualisation de sa forme (épanouissement, vertu, vérité). En faisant d'une abstraction le telos ultime, l'idéologie prive la personne de sa finalité enracinée. Elle aplatit les fins naturelles en un seul slogan.`,reason:'nie le telos naturel'},
      {premise:s=>`Toute hiérarchie est domination et doit être aplatie par ${s}.`,test:()=>`L'idéologie refuse de reconnaître quelque hiérarchie ontologique que ce soit. Elle traite toute asymétrie comme domination. Elle ne distingue pas l'autorité naturelle et ordonnée de l'abus de pouvoir. En aplatissant toutes les hiérarchies, elle détruit l'intelligibilité des relations humaines.`,reason:'réduit la hiérarchie naturelle à un plan de pouvoir'}
    ],
    justification:s=>`${s}, dans sa forme idéologique, est une boucle épistémique fermée. Elle viole l'Identité en confondant valeur et essence. Elle viole la Non-Contradiction par la doublepensée. Elle réduit la causalité à une seule force politique. Elle nie le telos naturel de la personne humaine. Et elle aplatit la hiérarchie naturelle en un plan de pouvoir. Ce n'est pas une science de la réalité ; c'est un système de croyances conçu pour organiser le pouvoir.`,
    oneline:s=>`Testé contre la structure de la réalité, ${s} échoue. Il dissout l'Identité, s'appuie sur la doublepensée, réduit la Causalité au pouvoir, nie le Telos naturel et aplatit la Hiérarchie naturelle. Ce n'est pas un corps de Connaissance ; c'est une Idéologie. Il confond la carte du pouvoir politique avec le territoire de la nature humaine.`,
    sound:'Structurellement solide', unsound:'Structurellement invalide'
  },
  de: {
    obs:'was das Phänomen tatsächlich ist',
    ide:'die machtbasierte, konstruktivistische Doktrin, die darüber aufgebaut ist',
    rows:[
      {premise:s=>`${s} wird als selbstverständliches Absolutes behandelt, identisch mit Legitimität oder dem Guten selbst.`,test:()=>`Das Gesetz der Identität verlangt ein stabiles Wesen. Eine absolute Wertbehauptung ist eine Präferenz, kein Wesen. Indem sie beides gleichsetzt, löst die Ideologie die definierbare Identität in bloße Behauptung auf. Das ist eine Verletzung des Gesetzes der Identität.`,reason:'verwechselt Wert mit Wesen'},
      {premise:s=>`${s} leugnet objektive Struktur, während es seine eigenen Behauptungen als objektiv für alle verbindlich setzt.`,test:()=>`Die Ideologie hält widersprüchliche Überzeugungen gleichzeitig (Doppeldenken). Sie erklärt objektive Wahrheit für ungültig und nutzt doch objektive Wahrheit, um eigene Ansprüche zu beweisen. Sie verwirft die Logik, auf die sie sich stützt, um Gegner zu verurteilen.`,reason:'stützt sich auf Doppeldenken'},
      {premise:s=>`Alle Ergebnisse werden von einer einzigen Kraft (Macht, Konditionierung oder System) verursacht, die ${s} genannt wird.`,test:()=>`Das ist eine massive Reduktion der Kausalität. Sie ignoriert natürliche und kulturelle Kausalstrukturen, die das Manifeste prägen. Sie reduziert die komplexe, mehrstufige Kausalität der Wirklichkeit auf eine einzige politische Ursache.`,reason:'reduziert Kausalität auf eine Kraft'},
      {premise:s=>`Das Ziel von ${s} ist ein abstraktes Letztes (Gleichheit, Autonomie, Fortschritt) statt der Verwirklichung der Form.`,test:()=>`Der Telos der menschlichen Person ist keine Abstraktion, sondern die Verwirklichung ihrer Form (Gedeihen, Tugend, Wahrheit). Indem sie eine Abstraktion zum letzten Telos macht, beraubt die Ideologie die Person ihres eingebetteten Zwecks. Sie ebnet natürliche Ziele zu einem einzigen Slogan ein.`,reason:'leugnet den natürlichen Telos'},
      {premise:s=>`Jede Hierarchie ist Herrschaft und muss durch ${s} eingeebnet werden.`,test:()=>`Die Ideologie weigert sich, irgendeine ontologische Hierarchie anzuerkennen. Sie behandelt jede Asymmetrie als Herrschaft. Sie kann natürliche, geordnete Autorität nicht vom Machtmissbrauch unterscheiden. Indem sie alle Hierarchien einebnet, zerstört sie die Verständlichkeit menschlicher Beziehungen.`,reason:'ebnet natürliche Hierarchie zu einer Machtebene ein'}
    ],
    justification:s=>`${s} ist in seiner ideologischen Form ein geschlossener epistemischer Kreislauf. Es verletzt die Identität, indem es Wert mit Wesen verwechselt. Es verletzt die Widerspruchsfreiheit durch Doppeldenken. Es reduziert Kausalität auf eine einzige politische Kraft. Es leugnet den natürlichen Telos der menschlichen Person. Und es ebnet natürliche Hierarchie zu einer flachen Machtebene ein. Es ist keine Wissenschaft der Wirklichkeit, sondern ein Glaubenssystem, das Macht organisieren soll.`,
    oneline:s=>`An der Struktur der Wirklichkeit geprüft, scheitert ${s}. Es löst Identität auf, stützt sich auf Doppeldenken, reduziert Kausalität auf Macht, leugnet den natürlichen Telos und ebnet natürliche Hierarchie ein. Es ist kein Körper von Wissen; es ist eine Ideologie. Es verwechselt die Karte politischer Macht mit dem Territorium der menschlichen Natur.`,
    sound:'Strukturell solide', unsound:'Strukturell unhaltbar'
  }
};

const genericForLang = (claim, lang) => {
  const T = LOCAL_TXT[lang];
  if (!T) return ideologyGeneric(claim);
  const subject = cap(String(claim||'').trim());
  return {
    subject, obs:T.obs, ide:T.ide, status:'BELIEF (Ideology)',
    rows:T.rows.map(r=>({premise:r.premise(subject),test:r.test(subject),verdict:r.verdict||'VIOLATES',reason:r.reason})),
    justification:T.justification(subject), oneline:T.oneline(subject)
  };
};

const structWord = (lang, bad) => {
  const LT = (lang && lang !== 'en') ? LOCAL_TXT[lang] : null;
  return bad ? (LT ? LT.unsound : 'Structurally unsound') : (LT ? LT.sound : 'Structurally sound');
};

const pick = (claim) => Object.values(MODULES).find(m=>m.match.test(String(claim||''))) || (IDEOLOGY_RE.test(String(claim||'')) ? ideologyGeneric(claim) : ideologyGeneric(claim));
const word = v => v==='HOLDS'?STYLE.holdsWord:v==='VIOLATES'?STYLE.violatesWord:STYLE.partialWord;
const introOf = g => STYLE.introTemplate.replace(/\{subject\}/g,g.subject).replace(/\{obs\}/g,g.obs).replace(/\{ide\}/g,g.ide) + '\n\nHere is the test of the dominant ideological premises.';

const build = (claim, lang) => {
  lang = lang || 'en';
  const g = (lang !== 'en' && LOCAL_TXT[lang]) ? genericForLang(claim, lang) : pick(claim);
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
    overall_verdict: structWord(lang, fails>0),
    verdict_color: fails>0?'red':'green',
    context: intro,
    hypotheses:'Identity, Non-Contradiction, Causality, Finality, Hierarchy.',
    analysis, conclusion: oneline,
    confidence: Math.max(40, Math.min(97, 90 - fails*14 - partials*5)),
    engine:'local' };
};

const normalize = (j, claim, lang) => {
  let report = Array.isArray(j.report) ? j.report.slice(0,5).map((r,i)=>({key:r.key||PK[i],label:r.label||LABEL[i],premise:r.premise||'',test:r.test||'',verdict:['HOLDS','VIOLATES','PARTIAL'].includes(r.verdict)?r.verdict:'PARTIAL',reason:r.reason||''})) : null;
  if (!report || report.some(r=>!r.test)) return build(claim, lang);
  const rows = {}; report.forEach(r=>{const st=vToStatus(r.verdict);rows[r.key]={status:st,status_label:st,justification:r.test};});
  const fails = report.filter(r=>r.verdict==='VIOLATES').length;
  const overall = j.overall || {status: fails>0?'BELIEF (Ideology)':'KNOWLEDGE', justification:j.conclusion||'—', oneline:j.conclusion||'—'};
  const intro = j.intro || introOf({subject:cap(String(claim||'').trim()),obs:'what the phenomenon actually is',ide:'any power-based assertion built upon it'});
  const analysis = intro + '\n\n' + report.map((r,i)=>`${ROMAN[i]}. ${r.label}\n${STYLE.premiseLabel} ${r.premise}\n${STYLE.testLabel} ${r.test}\n${STYLE.verdictLabel} ${word(r.verdict)}. (${r.reason||''})`).join('\n\n') + `\n\nOverall Verdict\nStatus: ${overall.status}\nJustification: ${overall.justification}\nOne line: ${overall.oneline}`;
  return { ...rows, report, overall,
    overall_verdict: j.overall_verdict || structWord(lang, fails>0),
    verdict_color: (j.verdict_color==='green'&&fails===0)?'green':'red',
    context: intro,
    hypotheses:'Identity, Non-Contradiction, Causality, Finality, Hierarchy.',
    analysis, conclusion: overall.oneline,
    confidence: Number.isFinite(+j.confidence)?Math.max(0,Math.min(100,+j.confidence)):85,
    engine:'qwen' };
};

const LANG_NAME = { en:'English', ru:'Russian', es:'Spanish', de:'German', fr:'French' };
const LANG_RE = {
  ru:/[а-яё]/i,
  de:/[äöüß]/i,
  es:/[ñ¿¡áéíóú]/i,
  fr:/[àâçéèêëîïôùûœæ]/i
};
const langNameOf = code => LANG_NAME[code] || 'English';

// Общая JSON-схема ответа: ключи и enum-значения остаются английскими.
const JSON_SCHEMA = `ONLY valid JSON: {"intro":"","report":[{"key":"identity","label":"Identity (A = A)","premise":"","test":"","verdict":"VIOLATES","reason":""},{"key":"non_contradiction","label":"","premise":"","test":"","verdict":"","reason":""},{"key":"causality","label":"","premise":"","test":"","verdict":"","reason":""},{"key":"finality","label":"","premise":"","test":"","verdict":"","reason":""},{"key":"hierarchy","label":"","premise":"","test":"","verdict":"","reason":""}],"overall":{"status":"","justification":"","oneline":""},"overall_verdict":"","verdict_color":"green|red","confidence":0-100}.`;

// Полностью локализованный системный промпт (роль + инструкции + правила + пример).
const SYSTEM_PROMPT = {
  en: `You are the Structural Microscope. Treat every claim as an ideology and test it against the five conditions of intelligibility: Identity (A = A), Non-Contradiction (¬(P ∧ ¬P)), Causality, Finality (Telos), Hierarchy. For EACH of the five principles output one object in the "report" array with: "premise" (2-3 sentences stating the claim's premise), "test" (2-3 sentences testing it against that principle), "verdict" (VIOLATES|HOLDS|PARTIAL) and "reason" (short reason). Then output "overall" with "status" (usually "BELIEF (Ideology)"), "justification" (4-5 sentences) and "oneline" (one sentence). Be uncompromising: ideological claims VIOLATE.

CRITICAL LANGUAGE RULE: EVERY human-readable string (premise, test, reason, justification, oneline, intro, label, summary) MUST be written in English. JSON keys and enum values (VIOLATES/HOLDS/PARTIAL/BELIEF/KNOWLEDGE/OPINION) stay in English.

${JSON_SCHEMA}`,

  ru: `Ты — структурный анализатор текста. Анализируй каждое утверждение как идеологию и проверяй его по пяти условиям постижимости: Тождество (A = A), Непротиворечие (¬(P ∧ ¬P)), Причинность, Целесообразность (Телос), Иерархия. Для КАЖДОГО из пяти принципов верни один объект в массиве "report" с полями: "premise" (2-3 предложения — посылка утверждения), "test" (2-3 предложения — проверка по этому принципу), "verdict" (VIOLATES|HOLDS|PARTIAL) и "reason" (краткая причина). Затем верни "overall" с полями "status" (обычно "BELIEF (Ideology)"), "justification" (4-5 предложений) и "oneline" (одно предложение). Будь бескомпромиссен: идеологические утверждения VIOLATE.

ЖЁСТКОЕ ПРАВИЛО ЯЗЫКА: Все текстовые поля ответа (reason, premise, test, oneline, justification, intro, label, summary) должны быть на РУССКОМ языке. Ни одного английского предложения. JSON-ключи (report, reason, verdict, status и др.) и enum-значения (VIOLATES/HOLDS/PARTIAL/BELIEF/KNOWLEDGE/OPINION) остаются на английском.

Пример:
{"intro":"Чтобы проверить это честно, различим явление как структурное наблюдение и как идеологию.","report":[{"key":"identity","label":"Тождество (A = A)","premise":"Гендер объявляется социальным конструктом, отделённым от биологического пола.","test":"Закон тождества требует, чтобы вещь была тем, что она есть; отрыв идентичности от биологической реальности разрушает её.","verdict":"VIOLATES","reason":"отрывает идентичность от биологической реальности"}],"overall":{"status":"BELIEF (Ideology)","justification":"Это замкнутый эпистемический круг.","oneline":"Проверенное против структуры реальности, утверждение терпит неудачу."}}

${JSON_SCHEMA}`,

  es: `Eres el analizador estructural de texto. Analiza cada afirmación como una ideología y pruébala contra las cinco condiciones de inteligibilidad: Identidad (A = A), No Contradicción (¬(P ∧ ¬P)), Causalidad, Finalidad (Telos), Jerarquía. Para CADA uno de los cinco principios devuelve un objeto en el array "report" con: "premise" (2-3 frases con la premisa), "test" (2-3 frases probándola contra el principio), "verdict" (VIOLATES|HOLDS|PARTIAL) y "reason" (razón breve). Luego devuelve "overall" con "status" (normalmente "BELIEF (Ideology)"), "justification" (4-5 frases) y "oneline" (una frase). Sé intransigente: las afirmaciones ideológicas VIOLAN.

REGLA DE IDIOMA ESTRICTA: Todos los campos de texto de la respuesta (premise, test, reason, justification, oneline, intro, label, summary) DEBEN estar en ESPAÑOL. Ninguna oración en inglés. Las claves JSON (report, reason, verdict, status, etc.) y los valores enum (VIOLATES/HOLDS/PARTIAL/BELIEF/KNOWLEDGE/OPINION) permanecen en inglés.

Ejemplo:
{"intro":"Para probarlo con honestidad, distingamos el fenómeno como observación estructural y como ideología.","report":[{"key":"identity","label":"Identidad (A = A)","premise":"El género se declara un constructo social separado del sexo biológico.","test":"La ley de Identidad exige que una cosa sea lo que es; separar la identidad de la realidad biológica la disuelve.","verdict":"VIOLATES","reason":"separa la identidad de la realidad biológica"}],"overall":{"status":"BELIEF (Ideology)","justification":"Es un bucle epistémico cerrado.","oneline":"Probada contra la estructura de la realidad, la afirmación fracasa."}}

${JSON_SCHEMA}`,

  fr: `Tu es l'analyseur structurel de texte. Analyse chaque affirmation comme une idéologie et teste-la contre les cinq conditions d'intelligibilité : Identité (A = A), Non-Contradiction (¬(P ∧ ¬P)), Causalité, Finalité (Télos), Hiérarchie. Pour CHACUN des cinq principes, renvoie un objet dans le tableau "report" avec : "premise" (2-3 phrases), "test" (2-3 phrases), "verdict" (VIOLATES|HOLDS|PARTIAL) et "reason" (raison courte). Puis renvoie "overall" avec "status" (généralement "BELIEF (Ideology)"), "justification" (4-5 phrases) et "oneline" (une phrase). Sois intransigeant : les affirmations idéologiques VIOLENT.

RÈGLE DE LANGUE STRICTE : Tous les champs texte de la réponse (premise, test, reason, justification, oneline, intro, label, summary) DOIVENT être en FRANÇAIS. Aucune phrase en anglais. Les clés JSON (report, reason, verdict, status, etc.) et les valeurs enum (VIOLATES/HOLDS/PARTIAL/BELIEF/KNOWLEDGE/OPINION) restent en anglais.

Exemple :
{"intro":"Pour le tester honnêtement, distinguons le phénomène comme observation structurelle et comme idéologie.","report":[{"key":"identity","label":"Identité (A = A)","premise":"Le genre est déclaré une construction sociale séparée du sexe biologique.","test":"La loi d'Identité exige qu'une chose soit ce qu'elle est ; séparer l'identité de la réalité biologique la dissout.","verdict":"VIOLATES","reason":"sépare l'identité de la réalité biologique"}],"overall":{"status":"BELIEF (Ideology)","justification":"C'est une boucle épistémique fermée.","oneline":"Testée contre la structure de la réalité, l'affirmation échoue."}}

${JSON_SCHEMA}`,

  de: `Du bist der Strukturanalysator für Text. Analysiere jede Behauptung als Ideologie und prüfe sie gegen die fünf Bedingungen der Intelligibilität: Identität (A = A), Widerspruchsfreiheit (¬(P ∧ ¬P)), Kausalität, Finalität (Telos), Hierarchie. Für JEDES der fünf Prinzipien gib ein Objekt im Array "report" zurück mit: "premise" (2-3 Sätze), "test" (2-3 Sätze), "verdict" (VIOLATES|HOLDS|PARTIAL) und "reason" (kurzer Grund). Gib dann "overall" zurück mit "status" (meist "BELIEF (Ideology)"), "justification" (4-5 Sätze) und "oneline" (ein Satz). Sei kompromisslos: ideologische Behauptungen VIOLIEREN.

STRENGE SPRACHREGEL: Alle Textfelder der Antwort (premise, test, reason, justification, oneline, intro, label, summary) MÜSSEN auf DEUTSCH sein. Kein englischer Satz. JSON-Schlüssel (report, reason, verdict, status usw.) und Enum-Werte (VIOLATES/HOLDS/PARTIAL/BELIEF/KNOWLEDGE/OPINION) bleiben auf Englisch.

Beispiel:
{"intro":"Um es fair zu prüfen, unterscheiden wir das Phänomen als strukturelle Beobachtung und als Ideologie.","report":[{"key":"identity","label":"Identität (A = A)","premise":"Geschlecht wird zum sozialen Konstrukt erklärt, getrennt vom biologischen Geschlecht.","test":"Das Gesetz der Identität verlangt, dass ein Ding ist, was es ist; die Trennung der Identität von der biologischen Realität löst sie auf.","verdict":"VIOLATES","reason":"trennt Identität von der biologischen Realität"}],"overall":{"status":"BELIEF (Ideology)","justification":"Es ist ein geschlossener epistemischer Kreislauf.","oneline":"Geprüft an der Struktur der Wirklichkeit scheitert die Behauptung."}}

${JSON_SCHEMA}`
};

const buildSystemPrompt = (lang) => {
  if (!lang) {
    console.error('[i18n] lang missing in buildSystemPrompt; reading localStorage');
    try { lang = localStorage.getItem('sm_lang') || localStorage.getItem('lang'); } catch { lang = null; }
    if (!lang) lang = 'en';
  }
  const langCode = String(lang).split('-')[0].toLowerCase();
  const target = langNameOf(langCode);
  console.log('[i18n] system prompt keys:', Object.keys(SYSTEM_PROMPT), '| lookup key:', langCode, '| found:', !!SYSTEM_PROMPT[langCode]);
  console.log('[i18n] prompt language directive included:', langCode.toUpperCase());
  if (!SYSTEM_PROMPT[langCode]) {
    console.error('[i18n] MISSING PROMPT for', langCode, 'available:', Object.keys(SYSTEM_PROMPT));
    return SYSTEM_PROMPT.en;
  }
  return SYSTEM_PROMPT[langCode];
};

const fetchAnalysis = async (claim, lang) => {
  const fullPrompt = buildSystemPrompt(lang);
  console.log('[i18n] fullPrompt =', fullPrompt);
  const ctrl = new AbortController(); const to = setTimeout(()=>ctrl.abort(), 40000);
  try {
    const res = await fetch(API_URL, {
      method:'POST', signal: ctrl.signal,
      headers:{'Authorization':`Bearer ${KEY}`,'Content-Type':'application/json'},
      body: JSON.stringify({ model: QWEN_MODEL, temperature: 0.35, messages:[
        {role:'system',content:fullPrompt},
        {role:'user',content:`Claim: "${claim}"`}
      ]})
    });
    clearTimeout(to);
    const d = await res.json();
    const raw = d?.choices?.[0]?.message?.content || '';
    const a = raw.indexOf('{'), b = raw.lastIndexOf('}');
    if (a>-1 && b>-1) return JSON.parse(raw.slice(a,b+1));
  } catch (e) { clearTimeout(to); }
  return null;
};

// Определяем фактический язык свободного текста ответа (для логов).
const guessLangOf = (j) => {
  const texts = [];
  ((j && j.report) || []).forEach(p => texts.push(p.premise, p.test, p.reason));
  const ov = (j && j.overall) || {};
  texts.push(ov.justification, ov.oneline);
  const sample = texts.filter(Boolean).join(' ');
  if (/[а-яё]/i.test(sample)) return 'ru';
  if (/[äöüß]/i.test(sample)) return 'de';
  if (/[ñ¿¡áéíóú]/i.test(sample)) return 'es';
  if (/[àâçéèêëîïôùûœæ]/i.test(sample)) return 'fr';
  if (/[a-zA-Z]/.test(sample)) return 'en';
  return 'unknown';
};

// Проверяем пояснения по каждому принципу + общие поля на целевой язык.
const detectResponseLang = (j, lang) => {
  if (lang === 'en') return { ok:true, wrong:[] };
  const re = LANG_RE[lang];
  if (!re) return { ok:true, wrong:[] };
  const wrong = [];
  const check = (field, value) => { if (typeof value === 'string' && value.trim() && !re.test(value)) wrong.push(field); };
  ((j && j.report) || []).forEach((p, i) => {
    check(`report[${i}].premise`, p.premise);
    check(`report[${i}].test`, p.test);
    check(`report[${i}].reason`, p.reason);
  });
  const ov = (j && j.overall) || {};
  check('overall.justification', ov.justification);
  check('overall.oneline', ov.oneline);
  return { ok: wrong.length === 0, wrong };
};

// Один запрос на перевод свободных полей; JSON-ключи и enum-значения сохраняем.
const translateResponse = async (j, lang) => {
  const target = langNameOf(lang);
  if (target === 'English' && lang !== 'en') {
    console.error('[i18n] translateResponse: target=English but lang=', lang, '— refusing to translate (bug)');
    return null;
  }
  const payload = {
    intro: (j && j.intro) || '',
    report: ((j && j.report) || []).map(r => ({ key: r.key, premise: r.premise || '', test: r.test || '', reason: r.reason || '' })),
    overall: { justification: (j && j.overall && j.overall.justification) || '', oneline: (j && j.overall && j.overall.oneline) || '' }
  };
  const ctrl = new AbortController(); const to = setTimeout(()=>ctrl.abort(), 40000);
  try {
    const res = await fetch(API_URL, {
      method:'POST', signal: ctrl.signal,
      headers:{'Authorization':`Bearer ${KEY}`,'Content-Type':'application/json'},
      body: JSON.stringify({ model: QWEN_MODEL, temperature: 0.2, messages:[
        {role:'system',content:`Translate the following JSON values to ${target}. Preserve JSON keys and enum values (VIOLATES/HOLDS/PARTIAL/BELIEF/KNOWLEDGE/OPINION) unchanged. Return valid JSON only.`},
        {role:'user',content: JSON.stringify(payload)}
      ]})
    });
    clearTimeout(to);
    const d = await res.json();
    const raw = d?.choices?.[0]?.message?.content || '';
    const a = raw.indexOf('{'), b = raw.lastIndexOf('}');
    if (a>-1 && b>-1) {
      const t = JSON.parse(raw.slice(a,b+1));
      const tReport = Array.isArray(t.report) ? t.report : [];
      const report = (j.report || []).map((orig, i) => {
        const tr = tReport[i] || {};
        return { key: orig.key, label: orig.label, premise: tr.premise || orig.premise, test: tr.test || orig.test, verdict: orig.verdict, reason: tr.reason || orig.reason };
      });
      return {
        ...j,
        intro: t.intro || j.intro,
        report,
        overall: { status: (j.overall && j.overall.status), justification: (t.overall && t.overall.justification) || (j.overall && j.overall.justification), oneline: (t.overall && t.overall.oneline) || (j.overall && j.overall.oneline) }
      };
    }
  } catch (e) { clearTimeout(to); }
  return null;
};

export const analyzeClaim = async (claim, lang) => {
  if (lang === undefined || lang === null || lang === '') {
    console.error('[i18n] analyzeClaim received empty lang; falling back to localStorage sm_lang');
    try { lang = localStorage.getItem('sm_lang') || 'en'; } catch { lang = 'en'; }
  }
  lang = String(lang || 'en').split('-')[0].toLowerCase();
  const target = langNameOf(lang);
  console.log('[i18n] received lang =', lang, '| target =', target);
  const aiOn = !!(KEY && KEY.startsWith('sk-'));
  console.log('[i18n] AI enabled =', aiOn, '| VITE_DEEPSEEK_KEY present =', !!KEY);

  const key = lang;
  const found = !!SYSTEM_PROMPT[key];
  const promptText = found ? SYSTEM_PROMPT[key] : SYSTEM_PROMPT.en;
  const promptStart = promptText.replace(/\s+/g, ' ').trim().slice(0, 60);

  const attach = (obj, responseLang, fallbackApplied) => {
    obj._debug = { lang, target, key, found, promptStart, responseLang, fallbackApplied };
    return obj;
  };

  if (aiOn) {
    const j = await fetchAnalysis(claim, lang);
    if (j) {
      const responseLang = guessLangOf(j);
      const detect = detectResponseLang(j, lang);
      console.log('[i18n] first response language =', responseLang, '| ok =', detect.ok);
      if (!detect.ok) console.log('[i18n] wrong fields =', detect.wrong);
      if (lang !== 'en' && !detect.ok) {
        const translated = await translateResponse(j, lang);
        console.log('[i18n] fallback applied =', !!translated);
        if (translated) return attach(normalize(translated, claim, lang), responseLang, true);
      }
      return attach(normalize(j, claim, lang), responseLang, false);
    }
  }
  console.warn('[i18n] using LOCAL engine (VITE_DEEPSEEK_KEY missing or AI request failed); lang =', lang);
  return attach(build(claim, lang), 'local', false);
};
