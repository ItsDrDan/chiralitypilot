/* Chirality Pilot! chemistry check: node tools/check.js [index.html]
   Loads the CORE block (between CORE-START and CORE-END) and recomputes, from the SMILES of every molecule:
   1. the 3-D model: every @/@@ stereo atom keeps its handedness, the model is relaxed (no strained bonds)
   2. chiral carbons: the count matches the hand count n; hand-checked "not chiral" reasons for key carbons
   3. R/S of every chiral carbon from the 3-D model and the CIP ranks matches the label in the name (rs)
   4. hand-checked CIP priority orders (written as group text), and the first-difference detail
   5. D/L read from the model's Fischer view matches the name; every L amino acid is S except cysteine and penicillamine (R: sulfur on the side chain)
   6. meso compounds: symmetric, chiral carbons RS, identical to their mirror image
   7. every lesson and mission: molecules exist; docks have a D/L carbon; gate relations match the hand-written table;
      CHEM 3B levels never ask for R/S or meso (only the Beyond 3B levels do)
   8. the line-up fit turns a molecule back onto itself
   9. polarimeter questions: each answer kind matches the molecules (no chiral carbon, enantiomers, diastereomers, racemic pair)
   13. paper drawings: rebuilt as 3-D points, every chiral carbon keeps its R/S; mirrored or wedge-swapped drawings flip it
   21. chairs (v1.19, organic majors): the 3-D chair has 1.54 bonds, 109.5° axial/equatorial, axial bonds parallel; a ring flip swaps every axial and
       equatorial group and keeps its face; strain = the axial groups' 1,3-diaxial values; textbook cases (methyl 7.6 kJ/mol; tert-butyl equatorial;
       cis-1,3 diequatorial; trans-1,4 diequatorial; cis-1,2 equal chairs; menthol all equatorial); every chair level is for organic majors
   20. E/Z (v1.19): every C=C that can be E or Z has / or \ marks; E/Z from the 3-D model (the same CIP ranker as R/S) matches the name,
       at three model seeds and on the paper drawings; the textbook cases (tiglic E, angelic Z, cis-but-E 2-bromo-2-butene) hold
   14. build the isomer: each flip changes only its own carbon, the goal can be reached, and known results match by name
   Exit code 1 on any failure. */
const fs = require('fs'), path = require('path');
const file = process.argv[2] || path.join(__dirname, '..', 'index.html');
const src = fs.readFileSync(file, 'utf8');
const core = src.split('/*CORE-START*/')[1].split('/*CORE-END*/')[0];
const K = new Function(core + '\nreturn {chLock,chRS,flatRS,chRSWhy,chairMol,chairP,flatP,CH_SMI,WP_SLOT,wpRS,newmanStrainParts,plotChoices,paperLayout,fischerData,haworthData,fischerSVG,haworthSVG,paperDesc,flipPairCore:null,branchSet,ringOfEdge,epiInfo,sugarRing,FMOPS,fmApply,fmSame,fmCross,swapGroups,POLQ,polAnswer,MOL,LEARN,MISSIONS,RELS,parseSmiles,adj,chiralCenters,carbonCheck,embed,rsLabel,cipOrder,cipCompare,fischerDL,groupText,formula,constKey,mol,relation,parseCh,symmetric,fitRotation,matVec,V,triple,paperAs3D,fischerRowRS,rsLocs,rsName,newmanPick,newmanData,newmanAs3D,newmanSVG,rqLayout,paperRule,newmanVariant,cvViews,symmetric,zigLayout,poseOf,bestTurn,qTurn,newmanTurn,newmanDih,newmanStrain,ntPair,ntRefs,fis1RS,dih3,ntWant,ntDihNow,ntOkAt,ezDesc,ezBonds,ezLabel,ezTop,CHAIRS,CH_A,chair3D,chPos,chStrain,chRel,chIso,chairSVG,flatRingSVG,chPuck,chairBlend};')();
let fails = 0, checks = 0; const bad = m => { fails++; console.log('  ✗ ' + m); }, ok = c => { checks++; return c; };
const t0 = Date.now();

console.log('1–3, 5. Every molecule: 3-D model, chiral carbons, R/S, D/L');
for (const [id, m] of Object.entries(K.MOL)){
  let g; try { g = K.parseSmiles(m.smi); } catch (e){ bad(`${id}: SMILES ${e.message}`); continue; }
  const e = K.embed(g, 7), P = e.P, cc = K.chiralCenters(g);
  /* every stereo atom: neighbor order from the SMILES, signed volume must match @ (−) or @@ (+) */
  g.a.forEach((x, c) => { if (!x.chi) return; const o = g.nb[c], s = x.chi === '@' ? -1 : 1;
    const t = K.triple(K.V.sub(P[o[1]], P[c]), K.V.sub(P[o[2]], P[c]), K.V.sub(P[o[3]], P[c]));
    if (!ok(s * t > 0)) bad(`${id}: atom ${c} lost its ${x.chi} handedness in the 3-D model`);
    if (!ok(cc.includes(c))) bad(`${id}: atom ${c} has ${x.chi} but is not a chiral carbon`); });
  /* relaxed: bond lengths within 8% */
  g.b.forEach(b => { const l = K.V.len(K.V.sub(P[b.i], P[b.j])); if (!ok(l > .4 && l < 2.6)) bad(`${id}: bond ${b.i}-${b.j} is ${l.toFixed(2)} long`); });
  if (!ok(cc.length === m.n)) bad(`${id}: ${cc.length} chiral carbons, hand count says ${m.n}`);
  if (cc.some(c => !g.a[c].chi)) bad(`${id}: a chiral carbon has no @/@@ (its 3-D arrangement would be random)`);
  const rs = cc.map(c => K.rsLabel(g, P, c)).join('');
  if (m.rs != null && !ok(rs === m.rs)) bad(`${id}: R/S from the model ${rs}, name says ${m.rs}`);
  if (m.n && m.rs == null) bad(`${id}: no rs label to check`);
  const dl = m.ring ? K.sugarRing(g, P) : K.fischerDL(g, P);
  if (m.dl && !ok(dl && dl.dl === m.dl)) bad(`${id}: D/L from the Fischer view ${dl && dl.dl}, name says ${m.dl}`);
  if (dl && dl.aa && /^L-/.test(m.name)){ const want = /cysteine|penicillamine/.test(m.name) ? 'R' : 'S'; /* a sulfur on the side chain flips the CIP order */ if (!ok(K.rsLabel(g, P, dl.c) === want)) bad(`${id}: L amino acid should be ${want} at the α-carbon`); }
  if (/^(D|L)-/.test(m.name) && !ok(m.dl === m.name[0])) bad(`${id}: name starts ${m.name[0]}- but dl is ${m.dl}`);
  const strained = e.E > .2 * g.a.length; if (strained) bad(`${id}: 3-D model strained (E = ${e.E.toFixed(2)})`);
}

console.log('2. Hand-checked "not chiral" reasons');
/* [molecule, SMILES atom index, kind]: twin = two identical groups, hs = CH2/CH3, multiple = in a double bond */
const WHY = [['citric', 4, 'twin'], ['propanol2', 1, 'twin'], ['pentanol3', 2, 'twin'], ['methylbutane', 1, 'twin'], ['mecyhexol', 1, 'twin'], ['cyclohexanol', 1, 'twin'],
  ['ibuS', 1, 'twin'], ['ibuS', 3, 'hs'], ['ibuS', 4, 'multiple'], ['glyD', 1, 'multiple'], ['ethanol', 1, 'hs'], ['glycine', 0, 'hs'], ['valL', 1, 'twin'], ['tbutanol', 1, 'twin'], ['dopamine', 1, 'hs']];
for (const [id, i, kind] of WHY){ const g = K.parseSmiles(K.MOL[id].smi), r = K.carbonCheck(g, i); if (!ok(r.kind === kind)) bad(`${id} atom ${i}: ${r.kind}, expected ${kind}`); }

console.log('4. Hand-checked CIP priority orders (Beyond 3B)');
const PRIO = {bcf: 'Br > Cl > F > H', bce: 'Br > Cl > CH₃ > H', butanol2: 'OH > CH₂CH₃ > CH₃ > H', glyD: 'OH > CHO > CH₂OH > H', lactic: 'OH > COOH > CH₃ > H',
  alaL: 'NH₃⁺ > COO⁻ > CH₃ > H', cysL: 'NH₃⁺ > CH₂SH > COO⁻ > H', serL: 'NH₃⁺ > COO⁻ > CH₂OH > H', methylhexane3: 'CH₂CH₂CH₃ > CH₂CH₃ > CH₃ > H',
  epiR: 'OH > CH₂NHCH₃ > benzene ring > H', ibuS: 'COOH > benzene ring > CH₃ > H', amphS: 'NH₂ > CH₂C₆H₅ > CH₃ > H', bromobutane2: 'Br > CH₂CH₃ > CH₃ > H',
  mecyhexone: 'ring path > ring path > CH₃ > H'};
for (const [id, want] of Object.entries(PRIO)){ const M = K.mol(id), c = M.cc[0], o = K.cipOrder(M.g, c).map(k => K.groupText(M.g, c, k)).join(' > ');
  if (!ok(o === want)) bad(`${id}: CIP order ${o}, hand order ${want}`); }
/* the ring ranks: limonene's path toward C=C, carvone's toward C=O beat the other path */
{ const L = K.mol('limoneneR'), c = L.cc[0], o = K.cipOrder(L.g, c); if (!ok(K.groupText(L.g, c, o[0]) === 'C(CH₃)=CH₂')) bad('limonene: isopropenyl should rank 1');
  const r2 = o[1], near = K.adj(L.g)[r2].some(e => K.adj(L.g)[e.k].some(f => f.o === 2)); if (!ok(near)) bad('limonene: rank 2 should be the ring path next to the C=C');
  const C = K.mol('carvoneR'), cc = C.cc[0], oc = K.cipOrder(C.g, cc), nearO = K.adj(C.g)[oc[1]].some(e => K.adj(C.g)[e.k].some(f => f.o === 2 && C.g.a[f.k].el === 'O')); if (!ok(nearO)) bad('carvone: rank 2 should be the ring path next to the C=O'); }
{ const M = K.mol('glyD'), c = M.cc[0], [o1, o2, o3] = K.cipOrder(M.g, c), d = K.cipCompare(M.g, c, o2, o3);
  if (!ok(d.sphere === 2 && d.A.join() === '8,8,1' && d.B.join() === '8,1,1')) bad(`glyD: CHO vs CH₂OH detail ${JSON.stringify(d)}`); }

console.log('6. Meso compounds');
for (const [id, m] of Object.entries(K.MOL)){ if (!m.meso) continue; const M = K.mol(id);
  if (!ok(K.symmetric(M))) bad(`${id}: not symmetric`); if (!ok(M.rs === 'RS' || M.rs === 'SR')) bad(`${id}: meso should be RS, is ${M.rs}`);
  if (!ok(K.relation(id, id).meso === 1)) bad(`${id}: relation does not see meso`); }

console.log('7. Lessons and missions');
const REL = {'butanol2/butanol2s': 'Enantiomers', 'lactic/lactic': 'Identical', 'alaL/alaD': 'Enantiomers', 'alaD/alaL': 'Enantiomers', 'eryD/thrD_ose': 'Diastereomers', 'thrL/thrD': 'Enantiomers', 'thrD/thrL': 'Enantiomers',
  'glcD/galD': 'Diastereomers', 'galD/glcD': 'Diastereomers', 'propanol1/propanol2': 'Constitutional isomers', 'bromobutane1/bromobutane2': 'Constitutional isomers', 'ephedrine/pseudoephedrine': 'Diastereomers',
  'chlorobutane2/chlorobutane2': 'Identical', 'lactic/lacticD': 'Enantiomers', 'thrL/athrL': 'Diastereomers', 'eryD/eryL': 'Enantiomers', 'eryL/thrD_ose': 'Diastereomers', 'ileL/aileL': 'Diastereomers',
  'ibuS/ibuR': 'Enantiomers', 'glcD/manD': 'Diastereomers', 'tbutanol/butanol2': 'Constitutional isomers', 'limoneneR/limoneneS': 'Enantiomers', 'carvoneR/carvoneS': 'Enantiomers',
  'thalR/thalS': 'Enantiomers', 'ibuS/ibuS': 'Identical', 'glcD/glcL': 'Enantiomers', 'dbbMeso/dbbMeso': 'Identical', 'dbbMeso/dbbRR': 'Diastereomers', 'tartMeso/tartRR': 'Diastereomers',
  'tartRR/tartMeso': 'Diastereomers', 'butanediolMeso/butanediolMeso': 'Identical',
  'aglc/bglc': 'Diastereomers', 'bglc/bgal': 'Diastereomers', 'aglc/aglcL': 'Enantiomers',
  'galD/manD': 'Diastereomers', 'glcD/fruD': 'Constitutional isomers', 'glcD/alloD': 'Diastereomers',
  'propS/propR': 'Enantiomers', 'ldopa/ddopa': 'Enantiomers', 'naproxen/naproxenR': 'Enantiomers', 'albR/albR': 'Identical', 'penD/penL': 'Enantiomers', 'ethSS/ethRR': 'Enantiomers', 'ketS/ketR': 'Enantiomers'};
/* epimers: hand table of the one carbon that differs (textbook 8.2: glucose/galactose C4, glucose/mannose C2; allose = C3 epimer; erythrose/threose C2) */
const EPI = {'glcD/galD': 4, 'glcD/manD': 2, 'glcD/alloD': 3, 'eryD/thrD_ose': 2};
const chChecks = [], used = new Set(), flipChecks = [], rqChecks = [], rdcvChecks = [], ntChecks = [];
for (const L of [...K.LEARN.map(l => ['Lesson ' + l.t, l]), ...K.MISSIONS.map(l => ['Mission ' + l.t, l])]){ const [t, l] = L;
  if (!l.ch.length) bad(`${t}: empty`);
  for (const s of l.ch){ let c; try { c = K.parseCh(s); } catch (e){ bad(`${t}: ${s} ${e.message}`); continue; }
    if (!['tag', 'gate', 'dock', 'rs', 'pol', 'swap', 'fm', 'ano', 'epi', 'pm', 'pt', 'pg', 'flip', 'fx', 'xf', 'hw', 'rp', 'rf', 'rn', 'rd', 'cv', 'nt', 'ez', 'ch'].includes(c.k)) { bad(`${t}: ${s} unknown kind`); continue; }
    if (c.k === 'ch'){ chChecks.push([t, s, c, l]); continue; }
    if (c.k === 'epi'){ const e = K.epiInfo(c.a, c.b), key = c.a + '/' + c.b; if (!ok(!!e)) { bad(`${t}: ${s} is not an epimer pair`); continue; }
      if (EPI[key] == null) bad(`${t}: ${s} missing from the epimer table (computed C${e.num})`); else if (!ok(EPI[key] === e.num)) bad(`${t}: ${s} computed C${e.num}, hand table C${EPI[key]}`);
      if (!ok(K.relation(c.a, c.b).rel === 'Diastereomers')) bad(`${t}: ${s} epimers must be diastereomers`); }
    if (!K.MOL[c.a] || (c.b && !K.MOL[c.b])){ bad(`${t}: ${s} unknown molecule`); continue; }
    used.add(c.a); if (c.b) used.add(c.b);
    if (['rp', 'rf', 'rn'].includes(c.k)) rqChecks.push([t, s, c]);
    if (['rd', 'cv'].includes(c.k)) rdcvChecks.push([t, s, c]);
    if (c.k === 'nt'){ ntChecks.push([t, s, c]); if (!['anti', 'gauche', 'ecl', 'low', 'high', 'match', 'plot'].includes(c.v)) bad(`${t}: ${s} unknown goal`); }
    if (['rs', 'rp', 'rf', 'rn', 'rd', 'cv', 'nt'].includes(c.k) && !l.beyond) bad(`${t}: ${s} asks for R/S in a CHEM 3B level`);
    if ((K.MOL[c.a].meso || (c.b && K.MOL[c.b].meso)) && !l.beyond) bad(`${t}: ${s} uses a meso compound in a CHEM 3B level`);
    if (c.k === 'dock' && !ok(!!K.mol(c.a).dl)) bad(`${t}: ${s} has no carbon that sets D/L`);
    if (c.k === 'ano' && !ok(!!K.MOL[c.a].ring && !!K.mol(c.a).ring)) bad(`${t}: ${s} is not a ring sugar`);
    if (c.k === 'fm'){ const M = K.mol(c.a); if (!ok(M.cc.length === 1 && !!M.dl)) bad(`${t}: ${s} needs one chiral carbon with a Fischer view`); }
    if (c.k === 'swap'){ const A = K.mol(c.a); if (!ok(A.cc.length === 1)) bad(`${t}: ${s} needs exactly one chiral carbon`);
      else { const ns = K.adj(A.g)[A.cc[0]].map(e => e.k); for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) if (!ok(!!K.swapGroups(A.g, A.P, A.cc[0], ns[i], ns[j]))) bad(`${t}: ${s} groups ${i}/${j} can't be swapped (ring)`); }
      if (c.b){ const r = K.relation(c.a, c.b).rel; if (!ok(['Identical', 'Enantiomers'].includes(r) && K.MOL[c.a].smi.replace(/@/g, '') === K.MOL[c.b].smi.replace(/@/g, ''))) bad(`${t}: ${s} start must be the same molecule or its mirror image, same skeleton (${r})`); } }
    if (c.k === 'rs' && !ok(K.mol(c.a).cc.length >= 1)) bad(`${t}: ${s} has no chiral carbon`);
    if (c.k === 'pm'){ const M = K.mol(c.a); if (!ok(M.cc.length >= 1 && !M.m.ring)) bad(`${t}: ${s} needs a chiral carbon and an open chain (ring sugars belong in Haworth views)`); }
    if (c.k === 'pg' && !ok(!K.MOL[c.a].ring && !K.MOL[c.b].ring)) bad(`${t}: ${s} paper pairs use open-chain molecules`);
    if (c.k === 'flip') flipChecks.push([t, s, c]);
    if (c.k === 'fx' || c.k === 'xf'){ const M = K.mol(c.a), fd = K.fischerData(M); if (!ok(!M.m.ring && M.cc.length >= 1 && !!fd && fd.rows.filter(r => !r.flat).length === M.cc.length)) bad(`${t}: ${s} needs an open chain whose Fischer projection shows every chiral carbon`); }
    if (c.k === 'hw' && !ok(!!K.MOL[c.a].ring && !!K.haworthData(K.mol(c.a)))) bad(`${t}: ${s} needs a ring sugar with a Haworth view`);
    if (c.k === 'gate' || c.k === 'pg'){ const r = K.relation(c.a, c.b), key = c.a + '/' + c.b;
      if (!ok(K.RELS.includes(r.rel))) bad(`${t}: ${s} relation ${r.rel}`);
      if (REL[key] == null) bad(`${t}: ${s} missing from the hand table (computed ${r.rel})`); else if (!ok(REL[key] === r.rel)) bad(`${t}: ${s} computed ${r.rel}, hand table ${REL[key]}`);
      if (r.rel !== 'Constitutional isomers'){ const strip = x => K.MOL[x].smi.replace(/@/g, ''); if (!ok(strip(c.a) === strip(c.b))) bad(`${t}: ${s} stereoisomers must share one skeleton string (atom order)`); } } } }
const unused = Object.keys(K.MOL).filter(id => !used.has(id)); console.log('  molecules kept for later or for links only: ' + (unused.join(', ') || 'none'));

console.log('8. Line-up fit');
{ const M = K.mol('glcD'), a = .7, R = [[Math.cos(a), 0, Math.sin(a)], [0, 1, 0], [-Math.sin(a), 0, Math.cos(a)]], PB = M.P.map(p => K.matVec(R, p)), idx = M.P.map((p, i) => i);
  const F = K.fitRotation(M.P, PB, idx), err = Math.max(...idx.map(i => K.V.len(K.V.sub(K.matVec(F, PB[i]), M.P[i]))));
  if (!ok(err < .01)) bad(`fit leaves ${err.toFixed(3)} error`); }

console.log('9. Polarimeter questions');
const usedPol = new Set([...K.LEARN, ...K.MISSIONS].flatMap(l => l.ch).filter(x => x.startsWith('pol:')).map(x => x.slice(4)));
for (const [id, q] of Object.entries(K.POLQ)){ const M = K.mol(q.a), ans = K.polAnswer(q), sign = x => x && (x[0] === '+' || x[0] === '−') ? x[0] : null;
  if (!ok(usedPol.has(id))) bad(`pol ${id}: not used in any lesson or mission`);
  if (q.kind === 'achiral'){ if (!ok(M.cc.length === 0 || (K.MOL[q.a].meso && q.meso))) bad(`pol ${id}: says achiral but ${q.a} has ${M.cc.length} chiral carbons`); }
  else if (q.kind === 'racemic'){ if (!ok(q.b && K.relation(q.a, q.b).rel === 'Enantiomers')) bad(`pol ${id}: racemic pair ${q.a}/${q.b} are not enantiomers`); }
  else { if (!ok(M.cc.length > 0 && !K.MOL[q.a].meso)) bad(`pol ${id}: ${q.a} should be chiral`);
    const rel = q.ref && K.relation(q.ref, q.a).rel;
    if (q.kind === 'mirror' && !ok(rel === 'Enantiomers' && sign(q.rot) && sign(q.val) === ans && sign(q.rot) !== ans)) bad(`pol ${id}: mirror of ${q.ref} (${rel}), rot ${q.rot}, val ${q.val}, answer ${ans}`);
    if (q.kind === 'dia' && !ok(rel === 'Diastereomers')) bad(`pol ${id}: ${q.ref}/${q.a} are ${rel}, not diastereomers`);
    if (q.kind === 'other' && !ok(rel === 'Constitutional isomers')) bad(`pol ${id}: ${q.ref}/${q.a} are ${rel}`);
    if (['pure', 'dia', 'other'].includes(q.kind) && !ok(ans === '?' && !!q.val)) bad(`pol ${id}: answer ${ans} or no measured value`); }
  if (q.kind !== 'mirror' && q.kind !== 'pure' && q.kind !== 'dia' && q.kind !== 'other' && !ok(ans === '0')) bad(`pol ${id}: answer should be 0`); }

console.log('10. Sugar rings: the 3-D model against the Haworth view');
for (const [id, m] of Object.entries(K.MOL)){ if (!m.ring) continue; const M = K.mol(id), r = M.ring;
  if (!ok(!!r)) { bad(`${id}: no sugar ring found`); continue; }
  if (!ok(r.ab === m.ab)) bad(`${id}: model says ${r.ab}, name says ${m.ab}`);
  if (!ok(r.dl === m.dl)) bad(`${id}: model says ${r.dl}, name says ${m.dl}`);
  if (!ok(r.up.join(' ') === m.hw)) bad(`${id}: Haworth OH pattern ${r.up.join(' ')}, expected ${m.hw}`);
  if (!ok(M.cc.includes(r.ano))) bad(`${id}: the anomeric carbon is not chiral`);
  if (!ok(M.cc.length === r.ring.length - 1 && M.cc.every(i => r.ring.includes(i)))) bad(`${id}: the Show-answer text says every ring carbon is chiral and nothing else`);
  const g = M.g, nO = K.adj(g)[r.ano].filter(e => g.a[e.k].el === 'O').length; if (!ok(nO === 2)) bad(`${id}: anomeric carbon has ${nO} O neighbors`); }
/* the α/β rule agrees with the anomeric carbon's R/S for D-glucose (PubChem: α-D-glucopyranose 1S, β 1R) */
for (const [id, want] of [['aglc', 'S'], ['bglc', 'R']]){ const M = K.mol(id); if (!ok(K.rsLabel(M.g, M.P, M.ring.ano) === want)) bad(`${id}: anomeric carbon should be ${want}`); }

console.log('11. Fischer moves: the rule table, for every one-carbon Fischer view');
const FMRULE = {r180: true, r90: false, r270: false, swLR: false, swTB: false, sw2: true, cyc3: true};
for (const id of Object.keys(K.MOL)){ const M = K.mol(id); if (M.cc.length !== 1 || !M.dl || M.m.ring) continue; const x = K.fmCross(M);
  for (const op of Object.keys(K.FMOPS)){ if (!ok(K.fmSame(x, K.fmApply(x, op)) === FMRULE[op])) bad(`${id} ${op}: ${K.fmSame(x, K.fmApply(x, op))}`); } }
/* the cross is read from the 3-D model: a molecule and its mirror image give opposite crosses */
for (const [a, b] of [['glyD', 'glyL'], ['lactic', 'lacticD'], ['alaL', 'alaD']]){ if (!ok(!K.fmSame(K.fmCross(K.mol(a)), K.fmCross(K.mol(b))))) bad(`${a}/${b}: Fischer crosses should be mirror images`); }

console.log('12. Swaps: one swap flips the ★ carbon, two swaps put it back');
for (const id of Object.keys(K.MOL)){ const M = K.mol(id); if (M.cc.length !== 1) continue; const c = M.cc[0], ns = K.adj(M.g)[c].map(e => e.k), rs0 = K.rsLabel(M.g, M.P, c);
  for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++){ const P1 = K.swapGroups(M.g, M.P, c, ns[i], ns[j]); if (!P1) continue;
    if (!ok(K.rsLabel(M.g, P1, c) !== rs0)) bad(`${id}: swapping ${i}/${j} did not flip the carbon`);
    const k = [0, 1, 2, 3].filter(x => x !== i && x !== j), P2 = K.swapGroups(M.g, P1, c, ns[k[0]], ns[k[1]]);
    if (P2 && !ok(K.rsLabel(M.g, P2, c) === rs0)) bad(`${id}: two swaps did not give the same carbon back`); } }

console.log('13. Paper drawings: rebuilt as 3-D points (wedge toward you, dash away), every chiral carbon keeps its R/S; a mirrored picture or a swapped wedge/dash flips it');
const fromPaper = (M, lay, c, o = {}) => { const g = M.g, ci = lay.idx.get(c), x = lay.wd[c], P = M.P.map(p => p.slice()), f = o.flip && o.flip[c] ? -1 : 1, mx = o.mirror ? -1 : 1; P[c] = [0, 0, 0];
  K.adj(g)[c].forEach(e => { const n = lay.idx.get(e.k); P[e.k] = [mx * (lay.xy[n][0] - lay.xy[ci][0]), lay.xy[n][1] - lay.xy[ci][1], e.k === x.w ? .8 * f : e.k === x.d ? -.8 * f : 0]; }); return K.rsLabel(g, P, c); };
for (const id of Object.keys(K.MOL)){ const M = K.mol(id), lay = K.paperLayout(M, M.P);
  for (const c of M.cc){ if (!ok(!!lay.wd[c])) { bad(`${id}: no wedge/dash at chiral carbon ${c}`); continue; } const rs = K.rsLabel(M.g, M.P, c), flip = x => x === 'R' ? 'S' : 'R';
    if (!ok(fromPaper(M, lay, c) === rs)) bad(`${id}: the drawing has carbon ${c} as ${fromPaper(M, lay, c)}, the model ${rs}`);
    if (!ok(fromPaper(M, lay, c, {mirror: 1}) === flip(rs))) bad(`${id}: the mirrored drawing does not flip carbon ${c}`);
    if (!ok(fromPaper(M, lay, c, {flip: {[c]: 1}}) === flip(rs))) bad(`${id}: swapping the wedge and dash does not flip carbon ${c}`);
    if (!ok(fromPaper(M, lay, c, {mirror: 1, flip: {[c]: 1}}) === rs)) bad(`${id}: mirrored + swapped should be the same carbon (${c})`); }
  /* the wedge is only ever drawn from its own chiral carbon */
  const ends = new Set(); Object.entries(lay.wd).forEach(([c, x]) => [x.w, x.d].forEach(k => { const key = Math.min(+c, k) + ',' + Math.max(+c, k); if (!ok(!ends.has(key))) bad(`${id}: one bond is a wedge for two carbons`); ends.add(key); })); }

console.log('14. Build the isomer: every flip changes only its carbon; the goal can be reached; known results by name');
/* the same choice of groups as the game (flipPair): H first, then the smallest groups, never a ring bond */
const flipPair = (M, c) => { const g = M.g, ns = K.adj(g)[c].map(e => e.k).filter(k => !K.ringOfEdge(g, c, k)), sz = k => K.branchSet(g, c, k).length;
  const h = ns.filter(k => g.a[k].el === 'H'), rest = ns.filter(k => g.a[k].el !== 'H').sort((a, b) => sz(a) - sz(b)), two = h.concat(rest).slice(0, 2); return two.length === 2 ? two : null; };
/* hand table: what the flips build (the game names it when the result is a molecule it knows) */
const BUILT = {'ribD/epi2': 'araD', 'glcD/epi4': 'galD', 'glcD/epi2': 'manD', 'glcD/ena': 'glcL', 'thrL/ena': 'thrD', 'alaL/ena': 'alaD', 'ibuS/ena': 'ibuR', 'tartRR/meso': 'tartMeso', 'dbbRR/meso': 'dbbMeso'};
for (const [t, s, c] of flipChecks){ const M = K.mol(c.a), n = M.cc.length, m = /^epi(\d)$/.exec(c.goal);
  if (!ok(['ena', 'dia', 'meso'].includes(c.goal) || !!m)) { bad(`${t}: ${s} unknown goal`); continue; }
  for (const ci of M.cc){ const pr = flipPair(M, ci); if (!ok(!!pr)) { bad(`${t}: ${s} carbon ${ci} cannot be flipped`); continue; }
    const P1 = K.swapGroups(M.g, M.P, ci, pr[0], pr[1]); if (!ok(!!P1)) { bad(`${t}: ${s} carbon ${ci} flip blocked by a ring`); continue; }
    M.cc.forEach(cj => { const was = K.rsLabel(M.g, M.P, cj), now = K.rsLabel(M.g, P1, cj); if (!ok((cj === ci) === (was !== now))) bad(`${t}: ${s} flipping ${ci} changed carbon ${cj} wrongly`); }); }
  if (c.goal === 'ena' && !ok(!(K.symmetric(M) && M.rs === [...M.rs].reverse().map(x => x === 'R' ? 'S' : 'R').join('')))) bad(`${t}: ${s} a meso start has no enantiomer`);
  if (c.goal === 'dia' && !ok(n >= 2)) bad(`${t}: ${s} needs 2+ chiral carbons for a diastereomer`);
  if (c.goal === 'meso' && !ok(K.symmetric(M) && M.rs[0] === M.rs[1])) bad(`${t}: ${s} meso goal needs a symmetric RR or SS start`);
  if (m){ const ch = M.dl && M.dl.chain; if (!ok(!!ch && M.cc.includes(ch[+m[1] - 1]))) bad(`${t}: ${s} C${m[1]} is not a chiral carbon on the chain`); }
  const want = BUILT[c.a + '/' + c.goal]; if (want){ let P = M.P; const list = c.goal === 'ena' ? M.cc : m ? [M.dl.chain[+m[1] - 1]] : [M.cc[0]];
    list.forEach(ci => { const pr = flipPair(M, ci); P = K.swapGroups(M.g, P, ci, pr[0], pr[1]); });
    const rs = M.cc.map(ci => K.rsLabel(M.g, P, ci)).join(''), W = K.mol(want), sym = K.symmetric(M);
    if (!ok(K.constKey(W.g) === K.constKey(M.g) && (W.rs === rs || (sym && [...W.rs].reverse().join('') === rs)))) bad(`${t}: ${s} should build ${want} (${W.rs}), got ${rs}`); } }

console.log('15. Fischer projections: rebuilt as 3-D points (vertical back, horizontal toward you), every row keeps its R/S; a flipped row or the ends turned around flips it');
const flipL = x => x === 'R' ? 'S' : 'R';
const fromFischer = (M, row) => { const P = M.P.map(p => p.slice()); P[row.c] = [0, 0, 0]; P[row.up] = [0, 1, -1]; P[row.down] = [0, -1, -1];
  P[row.het] = row.side === 'right' ? [1, 0, 1] : [-1, 0, 1]; P[row.h] = row.side === 'right' ? [-1, 0, 1] : [1, 0, 1]; return K.rsLabel(M.g, P, row.c); };
for (const id of Object.keys(K.MOL)){ const M = K.mol(id); if (M.m.ring || !M.dl) continue; const fd = K.fischerData(M), rows = fd.rows.filter(r => !r.flat);
  for (const r of rows){ if (!ok(r.h != null && r.het != null)) { bad(`${id}: Fischer row at ${r.c} has no H or side group`); continue; }
    const rs = K.rsLabel(M.g, M.P, r.c); if (!ok(fromFischer(M, r) === rs)) bad(`${id}: Fischer row ${r.c} reads ${fromFischer(M, r)}, the model ${rs}`);
    const fl = K.fischerData(M, {flip: {[r.c]: 1}}).rows.find(x => x.c === r.c); if (!ok(fromFischer(M, fl) === flipL(rs))) bad(`${id}: flipping Fischer row ${r.c} does not flip it`);
    if (rows.length === 1){ const tb = K.fischerData(M, {tb: 1}).rows.find(x => x.c === r.c); if (!ok(fromFischer(M, tb) === flipL(rs))) bad(`${id}: turning the ends around does not flip row ${r.c}`); }
    if (!ok((r.side === 'right' ? r.r : r.l) !== 'H')) bad(`${id}: Fischer row ${r.c} shows H on the side of its group`); }
  if (M.dl.dl){ const low = rows.find(r => r.c === M.dl.c); if (low && !ok(low.side === M.dl.side)) bad(`${id}: Fischer D/L row disagrees with the dock answer`); }
  if (!ok(K.fischerSVG(fd).includes(fd.top) && K.fischerSVG(fd).includes('role="img"'))) bad(`${id}: Fischer picture missing its top group or label`); }

console.log('16. Haworth drawings: rebuilt as 3-D points (ring flat, up = +z), every ring carbon keeps its R/S; D sugars have the CH₂OH up; the OH pattern matches the hand-written one');
for (const id of Object.keys(K.MOL)){ const m = K.MOL[id]; if (!m.ring) continue; const M = K.mol(id), hd = K.haworthData(M); if (!ok(!!hd)) { bad(`${id}: no Haworth view`); continue; }
  const P3 = o => { const d = K.haworthData(M, o), P = M.P.map(p => p.slice()); d.pts.forEach(p => { P[p.a] = [p.x, -p.y, 0]; }); d.subs.forEach(s => { P[s.up] = [s.x, -s.y, 1]; P[s.down] = [s.x, -s.y, -1]; }); return {P, d}; };
  const base = P3({}), R = M.ring;
  M.cc.forEach(c => { if (!ok(K.rsLabel(M.g, base.P, c) === K.rsLabel(M.g, M.P, c))) bad(`${id}: Haworth carbon ${c} reads ${K.rsLabel(M.g, base.P, c)}, the model ${K.rsLabel(M.g, M.P, c)}`);
    const one = P3({flip: {[c]: 1}}); M.cc.forEach(x => { if (!ok((K.rsLabel(M.g, one.P, x) !== K.rsLabel(M.g, M.P, x)) === (x === c))) bad(`${id}: flipping ${c} in the Haworth changed ${x} wrongly`); });
    if (!ok(K.rsLabel(M.g, P3({mirror: 1}).P, c) === flipL(K.rsLabel(M.g, M.P, c)))) bad(`${id}: the mirrored Haworth does not flip ${c}`); });
  const ref = hd.subs.find(s => s.c === R.ref), refUp = ref && (ref.up === R.refC);
  if (!ok(refUp === (R.dl === 'D'))) bad(`${id}: CH₂OH on the reference carbon should be ${R.dl === 'D' ? 'up' : 'down'} (${R.dl})`);
  const drawn = R.ring.slice(1).map(c => { const s = hd.subs.find(x => x.c === c), o = s && [s.up, s.down].find(k => M.g.a[k].el === 'O' && !R.ring.includes(k)); return !o ? '-' : ((s.up === o) === (R.dl === 'D') ? 'up' : 'down'); }).join(' ');
  if (!ok(drawn === m.hw)) bad(`${id}: Haworth OH pattern ${drawn} (relative to the CH₂OH), expected ${m.hw}`);
  const ano = hd.subs.find(s => s.c === R.ano), anoUp = ano.up === R.anoO; if (!ok((anoUp === refUp) === (m.ab === 'β'))) bad(`${id}: anomeric OH ${anoUp ? 'up' : 'down'}, CH₂OH ${refUp ? 'up' : 'down'}, but it is ${m.ab}`);
  if (!ok(K.haworthSVG(M, hd).includes('role="img"'))) bad(`${id}: Haworth picture has no label`); }
/* the textbook picture of β-D-glucose: every OH alternates, starting up at C1 */
{ const M = K.mol('bglc'), hd = K.haworthData(M), R = M.ring, ups = R.ring.slice(1, 5).map(c => { const s = hd.subs.find(x => x.c === c); return s.tu === 'OH' ? 'up' : 'down'; }).join(' ');
  if (!ok(ups === 'up down up down')) bad(`β-D-glucose Haworth C1–C4 OH ${ups}, textbook up down up down`); }

console.log('17. R/S on drawings (organic majors): each wedge-and-dash, Fischer and Newman question keeps every asked center\'s R/S (every page turn and back-carbon turn); the rule the game states gives the right letter; locants match the names');
const turnRS = (p1, p2, p3) => ((p2[0] - p1[0]) * (p3[1] - p1[1]) - (p2[1] - p1[1]) * (p3[0] - p1[0])) < 0 ? 'R' : 'S';   /* clockwise (y up) = R */
const flipL2 = l => l === 'R' ? 'S' : 'R';
/* the rule as the game words it (rqWhere): positions of groups 1–3 as drawn, after the swap it asks for, then the flips */
function ruleRead(view, M, x, d){ const o = K.cipOrder(M.g, x), k4 = o[3]; let pos = {}, flip = 0;
  if (view === 'p'){ const lay = d, c0 = lay.xy[lay.idx.get(x)]; K.adj(M.g)[x].forEach(e => { const p = lay.xy[lay.idx.get(e.k)]; pos[e.k] = [p[0] - c0[0], p[1] - c0[1]]; });
    const w = lay.wd[x]; if (w.w === k4) flip = 1; else if (w.d !== k4){ pos[w.d] = pos[k4]; flip = 1; } }
  else if (view === 'f'){ const r = d.rows.find(q => q.c === x), lf = r.side === 'left'; pos[r.up] = [0, 1]; pos[r.down] = [0, -1]; pos[r.het] = [lf ? -1 : 1, 0]; pos[r.h] = [lf ? 1 : -1, 0]; flip = (k4 === r.up || k4 === r.down) ? 0 : 1; }
  else { const nd = d, front = x === nd.a, own = front ? nd.front : nd.back, other = front ? nd.b : nd.a; own.forEach(g => { pos[g.k] = [Math.cos(g.ang), Math.sin(g.ang)]; });
    if (k4 === other) flip = front ? 0 : 1; else { pos[other] = pos[k4]; flip = front ? 1 : 0; } }
  const r = turnRS(pos[o[0]], pos[o[1]], pos[o[2]]); return flip ? flipL2(r) : r; }
for (const [t, s, c] of rqChecks){ const M = K.mol(c.a), v = {rp: 'p', rf: 'f', rn: 'n'}[c.k]; let cs, views = [];
  if (v === 'p'){ const lay = K.paperLayout(M, M.P); cs = M.cc.filter(x => lay.wd[x]); for (const hAt of [null, 'wedge', 'dash', 'page']){ const ly = K.rqLayout(M, hAt); views.push([ly, K.paperAs3D(M, ly)]); if (!ok(M.cc.every(x => ly.wd[x]))) bad(`${t}: ${s} drawing (${hAt}) lost a wedge/dash`); }
    if (!ok(cs.length === M.cc.length)) bad(`${t}: ${s} drawing has no wedge/dash at every chiral carbon`); }
  else if (v === 'f'){ const fd = K.fischerData(M); if (!ok(!!fd && !M.m.ring)) { bad(`${t}: ${s} has no Fischer projection`); continue; } cs = fd.rows.filter(r => !r.flat).map(r => r.c); views.push([fd, null]); }
  else { const nd0 = K.newmanData(M); if (!ok(!!nd0)) { bad(`${t}: ${s} has no bond to look down`); continue; } cs = [nd0.a, nd0.b].filter(x => M.cc.includes(x));
    for (let sp = 0; sp < 3; sp++) for (const rot of [0, Math.PI / 3, -Math.PI / 3, Math.PI]){ const nd = K.newmanData(M, {spin: sp, rot}); views.push([nd, K.newmanAs3D(M, nd)]); }
    if (!ok(K.newmanSVG(M, nd0).includes('role="img"'))) bad(`${t}: ${s} Newman picture has no label`); }
  if (!ok(cs.length >= 1)) { bad(`${t}: ${s} asks about no chiral carbon`); continue; }
  for (const [d, P] of views) for (const x of cs){ const want = M.rs[M.cc.indexOf(x)];
    if (v === 'f'){ const r = d.rows.find(q => q.c === x); if (!ok(K.fischerRowRS(M, r) === want)) bad(`${t}: ${s} Fischer row ${x} reads ${K.fischerRowRS(M, r)}, the model ${want}`); }
    else if (!ok(K.rsLabel(M.g, P, x) === want)) bad(`${t}: ${s} drawing reads ${K.rsLabel(M.g, P, x)} at ${x}, the model ${want}`);
    const rr = ruleRead(v, M, x, d); if (!ok(rr === want)) bad(`${t}: ${s} the stated rule gives ${rr} at ${x}, the model ${want}`); }
  if (cs.length > 1){ const locs = K.rsLocs(M, v); if (!ok(cs.every(x => locs[x] > 0) && new Set(cs.map(x => locs[x])).size === cs.length)) bad(`${t}: ${s} needs a carbon number (loc) for every asked center`); } }
/* locants: names that carry descriptors agree with loc; Fischer chain numbers agree with loc */
for (const id of Object.keys(K.MOL)){ const m = K.MOL[id]; if (!m.loc) continue; const M = K.mol(id);
  if (!ok(m.loc.length === M.cc.length)) { bad(`${id}: loc has ${m.loc.length} numbers for ${M.cc.length} chiral carbons`); continue; }
  const nm = /^\((\d[RS](?:,\d[RS])+)\)-/.exec(m.name); if (nm && !ok(K.rsName(M, M.rs, K.rsLocs(M, 'p')) === '(' + nm[1] + ')')) bad(`${id}: loc gives ${K.rsName(M, M.rs, K.rsLocs(M, 'p'))}, the name says (${nm[1]})`);
  if (M.dl && M.dl.chain){ const fl = K.rsLocs(M, 'f'), pl = K.rsLocs(M, 'p'); if (!ok(M.cc.every(x => fl[x] === pl[x]))) bad(`${id}: loc disagrees with the Fischer chain numbers`); } }

console.log('18. Build from the name and drawing conversions (organic majors): every flip the player can make turns exactly that carbon (rebuilt in 3-D); every conversion choice is the molecule it claims (right = the model, mirror = every carbon flipped, one = only that carbon), at every page turn and back-carbon turn, with no two choices the same molecule');
const canonOf = (M, l) => M.cc.length === 2 && K.symmetric(M) ? [l, [...l].reverse().join('')].sort()[0] : l;
const lettersP = (M, lay, P) => M.cc.map(x => K.rsLabel(M.g, P, x)).join('');
const mirrorLay = lay => Object.assign({}, lay, {xy: lay.xy.map(p => [-p[0], p[1]])});
for (const [t, s, c] of rdcvChecks){ const M = K.mol(c.a), vs = K.cvViews(M), want = M.rs.join ? M.rs.join('') : M.rs;
  if (c.k === 'rd' && c.v === 'w'){ /* place the groups: one stereocenter; every one of the 24 placements read by the 3-D model agrees with the textbook rule (group 4 on the dash: read 1→2→3; on the wedge: reverse; in the page: swap with the dash group, read, reverse) */
    if (!ok(M.cc.length === 1)) { bad(`${t}: ${s} needs exactly one chiral carbon`); continue; }
    const c0 = M.cc[0], o = K.cipOrder(M.g, c0), nb = K.adj(M.g)[c0].map(e => e.k), rank = k => o.indexOf(k) + 1, S2 = K.WP_SLOT;
    if (!ok(o.length === 4 && nb.every(k => o.includes(k)))) { bad(`${t}: ${s} cannot rank all four groups`); continue; }
    const cw = (a, b, d) => { const [x1, y1] = S2[a], [x2, y2] = S2[b], [x3, y3] = S2[d]; return (x2 - x1) * (y3 - y1) - (y2 - y1) * (x3 - x1) < 0; };
    const textbook = pos => { const at = {}; Object.entries(pos).forEach(([sl, k]) => { at[rank(k)] = sl; }); let p = Object.assign({}, at), flip = false;
      if (p[4] === 'w') flip = true; else if (p[4] !== 'd'){ const other = Object.keys(p).find(r => p[r] === 'd'); p[other] = p[4]; p[4] = 'd'; flip = true; }
      const L = cw(p[1], p[2], p[3]) ? 'R' : 'S'; return flip ? (L === 'R' ? 'S' : 'R') : L; };
    const perms = a => a.length < 2 ? [a] : a.flatMap((x, i) => perms(a.slice(0, i).concat(a.slice(i + 1))).map(r => [x].concat(r)));
    let nR = 0; perms(nb).forEach(pm => { const pos = {u: pm[0], l: pm[1], w: pm[2], d: pm[3]}, a = K.wpRS(M, c0, pos), b = textbook(pos); if (a === 'R') nR++; if (!ok(a === b)) bad(`${t}: ${s} placement ${pm.map(k => K.groupText(M.g, c0, k)).join('/')} model ${a}, textbook ${b}`); });
    if (!ok(nR === 12)) bad(`${t}: ${s} ${nR} of 24 placements read R`);
    if (!ok(K.wpRS(M, c0, {u: o[0], w: o[1], l: o[2], d: o[3]}) === 'R')) bad(`${t}: ${s} 1 top, 2 wedge, 3 lower left, 4 dash should be clockwise R`);
    continue; }
  if (c.k === 'rd'){ if (!ok(['p', 'f'].includes(c.v) && vs.includes(c.v))) { bad(`${t}: ${s} cannot be drawn as ${c.v} with every chiral carbon showing`); continue; }
    if (M.cc.length > 1){ const locs = K.rsLocs(M, c.v); if (!ok(M.cc.every(x => locs[x] > 0) && new Set(M.cc.map(x => locs[x])).size === M.cc.length)) bad(`${t}: ${s} needs a carbon number for every center`); }
    for (const x of M.cc){ const i = M.cc.indexOf(x), fl = {[x]: 1};
      if (c.v === 'p') for (const hAt of [null, 'wedge', 'dash', 'page']){ const lay = K.rqLayout(M, hAt), a = lettersP(M, lay, K.paperAs3D(M, lay)), b = lettersP(M, lay, K.paperAs3D(M, lay, fl));
        if (!ok(a === want)) bad(`${t}: ${s} unflipped drawing reads ${a}, the model ${want}`);
        if (!ok([...b].every((l, j) => j === i ? l !== want[j] : l === want[j]))) bad(`${t}: ${s} flipping ${x} gives ${b} (from ${want})`); }
      else { const rows = K.fischerData(M, {flip: fl}).rows; M.cc.forEach((y, j) => { const r = rows.find(q => q.c === y), l = K.fischerRowRS(M, r); if (!ok(j === i ? l !== want[j] : l === want[j])) bad(`${t}: ${s} Fischer flip of ${x} gives ${l} at ${y}`); }); } } continue; }
  /* cv */
  const dirs = c.v ? [c.v] : ['np', 'nf', 'pn', 'fn', 'fp', 'pf'].filter(d => vs.includes(d[0]) && vs.includes(d[1]));
  if (!ok(dirs.length && dirs.every(d => vs.includes(d[0]) && vs.includes(d[1])))) { bad(`${t}: ${s} cannot be drawn both ways (${vs.join('')})`); continue; }
  if (M.cc.length > 1){ const locs = K.rsLocs(M, vs.includes('f') && !M.m.loc ? 'f' : 'p'); if (!ok(M.cc.every(x => locs[x] > 0))) bad(`${t}: ${s} needs carbon numbers`); }
  for (const d of dirs){ const to = d[1], all = {}; M.cc.forEach(x => all[x] = 1);
    const opts = [{ok: 1, flip: {}}, {why: 'mirror', mirror: 1, flip: {}}]; if (M.cc.length === 1) opts.push(to === 'f' ? {why: 'tb', tb: 1, flip: {}} : {why: 'swap', flip: all}); else M.cc.forEach(x => opts.push({why: 'one', flip: {[x]: 1}}));
    const claim = x => M.cc.map((k, j) => ((!!x.flip[k]) !== !!x.mirror) !== !!x.tb ? flipL2(want[j]) : want[j]).join('');
    const kept = [], seen = new Set(); for (const x of opts){ if (M.cc.length === 1){ kept.push(x); continue; } const cs = canonOf(M, claim(x)); if (seen.has(cs)) continue; seen.add(cs); kept.push(x); }
    if (!ok(kept.length >= 3)) bad(`${t}: ${s} ${d} has only ${kept.length} different choices`);
    for (const x of kept){ const cl = claim(x), reads = [];
      if (x.ok ? cl !== want : canonOf(M, cl) === canonOf(M, want)) { ok(false); bad(`${t}: ${s} ${d} choice ${x.why || 'right'} claims ${cl}`); }
      if (to === 'n') for (let sp = 0; sp < 3; sp++) for (const rot of [0, Math.PI / 3, -Math.PI / 3, Math.PI]){ const nd = K.newmanVariant(K.newmanData(M, {spin: sp, rot}), {mirror: x.mirror, flip: x.flip}); reads.push(M.cc.map(k => K.rsLabel(M.g, K.newmanAs3D(M, nd), k)).join('')); }
      else if (to === 'p') for (const hAt of [null, 'wedge', 'dash', 'page']){ const lay = d === 'fp' ? K.zigLayout(M) : K.rqLayout(M, hAt), ly = x.mirror ? mirrorLay(lay) : lay; reads.push(lettersP(M, ly, K.paperAs3D(M, ly, x.flip))); }
      else { const fl = Object.assign({}, x.flip); if (x.mirror) M.cc.forEach(k => { if (fl[k]) delete fl[k]; else fl[k] = 1; }); const rows = K.fischerData(M, {flip: fl, tb: x.tb}).rows; reads.push(M.cc.map(k => K.fischerRowRS(M, rows.find(q => q.c === k))).join('')); }
      reads.forEach(r => { if (!ok(r === cl)) bad(`${t}: ${s} ${d} choice ${x.why || 'right'} is drawn as ${r}, it claims ${cl}`); }); }
    if (to === 'n' || d[0] === 'n'){ const svg = K.newmanSVG(M, K.newmanData(M), {locs: M.cc.length > 1 ? Object.fromEntries(M.cc.map(k => [k, 'C' + K.rsLocs(M, 'p')[k]])) : null}); if (M.cc.length > 1 && !ok((svg.match(/class="ploc"/g) || []).length === 2)) bad(`${t}: ${s} Newman carbon numbers missing`); } } }

console.log('19. v1.17 (organic majors): sugar zigzags keep every R/S; ▶ See why poses keep R/S and the best turn brings the question pose closer to the answer; the swap rule (odd swaps = the other letter) holds for every arrangement of a one-row Fischer projection; Newman turns keep R/S, every goal has 1 to 3 answers, the 2-D angle matches the 3-D one, butane strain is 0, 3.8, 3.8, 16, 16, 19 kJ/mol, and each drawing to match is staggered');
const fullP = (M, o) => { const P = M.P.map(p => p.slice()); Object.entries(o).forEach(([k, p]) => { P[+k] = p; }); return P; }, wantOf = M => M.cc.map(x => K.rsLabel(M.g, M.P, x)).join('');
{ const pts = [[1, 0, 0], [0, 2, 0], [0, 0, 3], [-1, -1, 1]], q0 = [Math.cos(.6), Math.sin(.6) * .6, Math.sin(.6) * .8, 0], B = pts.map(p => K.qTurn(q0, p)), q = K.bestTurn(pts, B);
  if (!ok(pts.every((p, n) => Math.hypot(...K.V.sub(K.qTurn(q, p), B[n])) < 1e-6))) bad('bestTurn does not recover a known turn'); }
let nz = 0; for (const id in K.MOL){ let M; try { M = K.mol(id); } catch (e){ continue; } if (!M.dl || !M.dl.chain || M.cc.length < 2) continue; const z = K.zigLayout(M); if (!z) continue; nz++;
  const got = M.cc.map(c => K.rsLabel(M.g, K.paperAs3D(M, z), c)).join(''); if (!ok(got === wantOf(M))) bad(`zigzag ${id}: reads ${got}, the model ${wantOf(M)}`); }
if (!ok(nz >= 8)) bad(`only ${nz} zigzags`);
let maxRes = 0;
for (const [t, s, c] of rdcvChecks){ const M = K.mol(c.a), want = wantOf(M);
  if (c.k === 'cv'){ if ((c.v === 'fp' || c.v === 'pf') && !ok(!!K.zigLayout(M))) bad(`${t}: ${s} has no zigzag`);
    const lay = (c.v.includes('f') && c.v.includes('p') && K.zigLayout(M)) || K.rqLayout(M), spec = v => v === 'n' ? {nd: K.newmanData(M, {spin: 1, rot: Math.PI / 3})} : v === 'p' ? {lay, rot: Math.PI, flip: {}} : {fd: K.fischerData(M, {})};
    for (const v of [c.v[0], c.v[1]]){ const got = M.cc.map(x => K.rsLabel(M.g, fullP(M, K.poseOf(M, v, spec(v))), x)).join(''); if (!ok(got === want)) bad(`${t}: ${s} See-why pose ${v} reads ${got}, the model ${want}`); }
    const A = K.poseOf(M, c.v[0], spec(c.v[0])), B = K.poseOf(M, c.v[1], spec(c.v[1])), ks = Object.keys(A), cen = o => { const m = [0, 1, 2].map(d => M.cc.reduce((a, k) => a + o[k][d], 0) / M.cc.length); return ks.map(k => K.V.sub(o[k], m)); };
    const a = cen(A), b = cen(B), q = K.bestTurn(a, b), rms = P => Math.sqrt(P.reduce((x, p, n) => x + K.V.dot(K.V.sub(p, b[n]), K.V.sub(p, b[n])), 0) / ks.length), res = rms(a.map(p => K.qTurn(q, p)));
    if (!ok(Math.abs(Math.hypot(...q) - 1) < 1e-6 && res <= rms(a) + 1e-9 && res < 2)) bad(`${t}: ${s} best turn leaves ${res.toFixed(2)} (unturned ${rms(a).toFixed(2)})`); maxRes = Math.max(maxRes, res); }
  if (c.k === 'rd' && c.v === 'f' && M.cc.length === 1){ const c0 = M.cc[0], r = K.fischerData(M).rows.find(q => !q.flat), p0 = {t: r.up, b: r.down, l: r.side === 'left' ? r.het : r.h, r: r.side === 'left' ? r.h : r.het}, at = [p0.t, p0.b, p0.l, p0.r];
    if (!ok(K.fis1RS(M, c0, p0) === want)) bad(`${t}: ${s} swap start reads ${K.fis1RS(M, c0, p0)}`);
    const perms = a => a.length < 2 ? [a] : a.flatMap((x, i) => perms(a.slice(0, i).concat(a.slice(i + 1))).map(p => [x].concat(p))), par = p => { let n = 0; for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) if (p[i] > p[j]) n++; return n % 2; };
    perms([0, 1, 2, 3]).forEach(p => { const pos = {t: at[p[0]], b: at[p[1]], l: at[p[2]], r: at[p[3]]}, L = K.fis1RS(M, c0, pos), e = par(p) ? flipL2(want) : want; if (!ok(L === e)) bad(`${t}: ${s} arrangement ${p.join('')} reads ${L}, the swap rule says ${e}`); }); } }
console.log(`   (See-why: the largest leftover after the turn is ${maxRes.toFixed(2)} bond lengths: the back-carbon turn the animation shows)`);
for (const [t, s, c] of ntChecks){ const M = K.mol(c.a), pr = K.ntPair(M); if (!ok(!!pr)) { bad(`${t}: ${s} has no bond to look down`); continue; } const w0 = wantOf(M);
  for (const rot of [0, Math.PI / 3, -Math.PI / 3]){ const nd0 = K.newmanData(M, {pair: pr, rot}), refs = K.ntRefs(M, nd0); let want = null;
    if (!ok(refs.every(k => M.g.a[k].el !== 'H'))) bad(`${t}: ${s} follows an H`);
    if (c.v === 'match'){ want = K.ntWant(M, K.zigLayout(M) || K.rqLayout(M), refs, pr); const r6 = Math.round(want / 60) * 60; if (!ok(Math.abs(want - r6) < 20 && [60, -60, 180, -180].includes(r6))) bad(`${t}: ${s} the drawing's angle is ${want.toFixed(0)}°, not staggered`); }
    if (c.v === 'plot'){ const E = [0, 1, 2, 3, 4, 5].map(u => K.newmanStrain(M, K.newmanTurn(nd0, u)));
      /* plot: each turn's pieces add up to its strain, the choices hold the right value and at least 3 values, and the chart has a real peak and valley */
      E.forEach((e, u) => { const P = K.newmanStrainParts(M, K.newmanTurn(nd0, u)), sum = Math.round(P.reduce((a, p) => a + p.e, 0) * 10) / 10, ch = K.plotChoices(E, u);
        if (!ok(sum === e)) bad(`${t}: ${s} turn ${u} pieces add to ${sum}, strain ${e}`);
        if (!ok(ch.includes(Math.round(e * 10) / 10) && ch.length >= 3 && new Set(ch).size === ch.length)) bad(`${t}: ${s} turn ${u} choices ${ch}`);
        if (!ok((u % 2 === 1) === P.some(p => p.kind === 'ecl'))) bad(`${t}: ${s} turn ${u} eclipsed/staggered mix-up`); });
      if (!ok(Math.max(...E) > Math.min(...E))) bad(`${t}: ${s} flat chart`); continue; }
    const sol = [0, 1, 2, 3, 4, 5].filter(u => K.ntOkAt(M, nd0, refs, c.v, want, u)); if (!ok(sol.length >= 1 && sol.length <= 3)) bad(`${t}: ${s} has ${sol.length} answers`);
    if (['anti', 'gauche', 'low', 'match'].includes(c.v) && !ok(sol.every(u => u % 2 === 0))) bad(`${t}: ${s} answer is eclipsed`);
    for (let u = 0; u < 6; u++){ const nd = K.newmanTurn(nd0, u), P = K.newmanAs3D(M, nd); if (!ok(M.cc.map(x => K.rsLabel(M.g, P, x)).join('') === w0)) bad(`${t}: ${s} turn ${u} changes R/S`);
      if (!ok(Math.abs(Math.abs(K.ntDihNow(M, nd, refs)) - K.newmanDih(nd, refs[0], refs[1])) < 1)) bad(`${t}: ${s} the drawn angle and the 3-D angle disagree at turn ${u}`); } } }
{ const Mb = K.mol('butane'), nb = K.newmanData(Mb, {pair: K.ntPair(Mb)}), Eb = [0, 1, 2, 3, 4, 5].map(u => K.newmanStrain(Mb, K.newmanTurn(nb, u))).sort((x, y) => x - y).join(', ');
  if (!ok(Eb === '0, 3.8, 3.8, 16, 16, 19')) bad(`butane strain ${Eb}, the textbook 0, 3.8, 3.8, 16, 16, 19`); }

{ /* 🧭 the CHEM 28/29 starting check: each question parses, is an R/S kind, and points at a CHEM 28/29 lesson that teaches that kind, in lesson order */
  const m = src.match(/const PLACE=(\[\[.*?\]\]);/); if (!ok(!!m)) bad('starting check PLACE list not found'); else { const PL = JSON.parse(m[1].replace(/'/g, '"')), Bl = K.LEARN.filter(l => l.beyond); let last = -1;
    PL.forEach(([src, id]) => { const c = K.parseCh(src), i = Bl.findIndex(l => l.id === id); if (!ok(i >= 0)) { bad(`starting check ${src}: no CHEM 28/29 lesson ${id}`); return; }
      if (!ok(Bl[i].ch.some(x => K.parseCh(x).k === c.k))) bad(`starting check ${src}: lesson ${id} has no ${c.k} questions`);
      if (!ok(i > last)) bad(`starting check ${src}: out of lesson order`); last = i; if (!ok(K.mol(c.a).cc.length >= 1)) bad(`starting check ${src}: no chiral carbon`); }); } }
console.log('20. E/Z (alkenes): marks, model, name, paper drawings, textbook cases');
for (const [id, m] of Object.entries(K.MOL)){ const g = K.parseSmiles(m.smi), zb = K.ezBonds(g);
  zb.forEach(z => { if (!ok(g.ez.some(e => (e.a === z.a && e.b === z.b) || (e.a === z.b && e.b === z.a)))) bad(`${id}: C=C ${z.a}-${z.b} can be E or Z but has no / or \\ marks`); });
  if (!m.ez){ if (zb.length && !ok(false)) bad(`${id}: has an E/Z double bond but no ez label`); continue; }
  const M = K.mol(id), d = K.ezDesc(M);
  if (!ok(d === m.ez)) bad(`${id}: E/Z from the model ${d}, label says ${m.ez}`);
  const toks = m.ez.split(','), pre = toks.length > 1 ? '(' + m.ez + ')-' : '(' + toks[0].replace(/^\d+/, '') + ')-';
  if (!ok(m.name.startsWith(pre))) bad(`${id}: name ${m.name} does not start with ${pre}`);
  [3, 11, 23].forEach(sd => { const P = K.embed(g, sd).P; const d2 = K.ezBonds(g).map(z => K.ezLabel(g, P, z.a, z.b)).join(''); if (!ok(d2 === M.ez.map(z => z.lab).join(''))) bad(`${id}: seed ${sd} gives ${d2}`); });
  const lays = M.cc.length ? ['wedge', 'dash'].map(w => K.rqLayout(M, w)) : [K.paperLayout(M, M.P)];
  lays.forEach((lay, i) => { const d3 = K.ezDesc(M, K.paperAs3D(M, lay)); if (!ok(d3 === m.ez)) bad(`${id}: paper drawing ${i} reads ${d3}`); });
  M.ez.forEach(z => { if (!ok(m.ezloc && m.ezloc[z.a] && m.ezloc[z.b] && Math.abs(m.ezloc[z.a] - m.ezloc[z.b]) === 1)) bad(`${id}: ezloc needs both C=C carbons, numbered in a row`); }); }
[['tiglic', '2E'], ['angelic', '2Z'], ['brmepE', '2E'], ['brmepZ', '2Z'], ['brclfE', '1E'], ['brclfZ', '1Z'], ['brbutE', '2E'], ['but2Z', '2Z'], ['fumaric', '2E'], ['maleic', '2Z']].forEach(([id, w]) => { if (!ok(K.ezDesc(K.mol(id)) === w)) bad(`${id}: textbook says ${w}`); });
{ const M = K.mol('brbutE'), z = M.ez[0], ch = [z.a, z.b].map(c => K.adj(M.g)[c].map(e => e.k).find(k => M.g.a[k].el === 'C' && k !== z.a && k !== z.b && K.adj(M.g)[k].length === 4));
  const ax = K.V.norm(K.V.sub(M.P[z.b], M.P[z.a])), pp = (k, c) => { const v = K.V.sub(M.P[k], M.P[c]); return K.V.sub(v, K.V.mul(ax, K.V.dot(v, ax))); };
  if (!ok(K.V.dot(pp(ch[0], z.a), pp(ch[1], z.b)) > 0)) bad('brbutE: the two CH₃ groups should be cis (the E/Z ≠ cis/trans example)'); }
for (const l of [...K.LEARN, ...K.MISSIONS]) l.ch.forEach(s => { const c = K.parseCh(s); if (c.k !== 'ez') return; const m = K.MOL[c.a];
  if (!ok(m && m.ez)) bad(`${l.t}: ${s} has no E/Z label`); else if (m.n && !l.beyond && !ok(false)) bad(`${l.t}: ${s} asks for R/S in a CHEM 3B level`); });

{ /* ⚖️ E/Z team battle: the trap lesson gives at least 4 projector-ready alkenes (one C=C, a drawing, no chiral carbon) */
  const tr = K.LEARN.find(l => l.id === 'ezTrap').ch.map(x => K.parseCh(x).a).filter(id => { const m = K.MOL[id]; return m.ez && !/,/.test(m.ez) && m.ezloc && !K.mol(id).cc.length; });
  if (!ok(tr.length >= 4)) bad(`E/Z team battle: only ${tr.length} trap alkenes`); }
console.log('21. Chairs (organic majors): 3-D chair, ring flip, strain, cis/trans, textbook cases, levels');
{ const D = (a, b) => K.V.len(K.V.sub(a, b)), ang = (u, v) => Math.acos(K.V.dot(K.V.norm(u), K.V.norm(v))) * 180 / Math.PI;
  [false, true].forEach(f => { const g = K.chair3D(f);
    for (let k = 0; k < 6; k++){ const p = g.ring[k], q = g.ring[(k + 1) % 6], o = g.ring[(k + 5) % 6];
      if (!ok(Math.abs(D(p, q) - 1.54) < .01)) bad(`chair: ring bond ${k} is ${D(p, q).toFixed(3)}`);
      const ra = ang(K.V.sub(q, p), K.V.sub(o, p)); if (!ok(ra > 108 && ra < 113)) bad(`chair: ring angle ${ra.toFixed(1)}`);
      const ae = ang(K.V.sub(g.ax[k], p), K.V.sub(g.eq[k], p)); if (!ok(Math.abs(ae - 109.5) < .2)) bad(`chair: axial/equatorial angle ${ae.toFixed(1)}`);
      if (!ok(Math.abs(ang(K.V.sub(g.ax[k], p), [0, 0, 1]) - (K.chPuck(k, f) > 0 ? 0 : 180)) < .01)) bad('chair: axial bonds must be parallel to the ring axis');
      [g.ax[k], g.eq[k]].forEach(e => [q, o].forEach(n => { const a2 = ang(K.V.sub(e, p), K.V.sub(n, p)); if (!ok(a2 > 104 && a2 < 114)) bad(`chair: substituent angle ${a2.toFixed(1)} at C${k + 1}`); })); } });
  for (const [id, C] of Object.entries(K.CHAIRS)){ const a = K.chPos(id, false), b = K.chPos(id, true);
    Object.keys(C.sub).forEach(n => { if (!ok(a[n] !== b[n])) bad(`${id}: C${n} must swap axial/equatorial in a ring flip`); if (!ok(K.CH_A[C.sub[n][0]] > 0)) bad(`${id}: no strain value for ${C.sub[n][0]}`); });
    const sum = f => { const p = K.chPos(id, f); return Math.round(Object.keys(C.sub).reduce((s, n) => s + (p[n] === 'ax' ? K.CH_A[C.sub[n][0]] : 0), 0) * 10) / 10; };
    [false, true].forEach(f => { if (!ok(K.chStrain(id, f) === sum(f))) bad(`${id}: strain ${K.chStrain(id, f)} vs ${sum(f)}`); });
    /* faces from the 3-D drawing: the group's bond end lies on its face (+z up) relative to its carbon */
    [false, true].forEach(f => { const g = K.chair3D(f), p = K.chPos(id, f); Object.entries(C.sub).forEach(([n, [t, fc]]) => { const k = n - 1, e = p[n] === 'ax' ? g.ax[k] : g.eq[k];
      if (!ok((e[2] - g.ring[k][2]) * (fc === 'u' ? 1 : -1) > 0)) bad(`${id}: C${n} ${t} is drawn on the wrong face`); }); });
    const ns = Object.keys(C.sub); if (ns.length === 2){ const rel = K.chRel(id), want = /^cis-/.test(C.name) ? 'cis' : /^trans-/.test(C.name) ? 'trans' : null;
      if (!ok(rel === want)) bad(`${id}: faces say ${rel}, name says ${want}`);
      const iso = K.chIso(id), r2 = iso[ns[0]][1] === iso[ns[1]][1] ? 'cis' : 'trans'; if (!ok(r2 !== rel)) bad(`${id}: the isomer must switch cis/trans`); }
    const svg = K.chairSVG(id, false, {locs: 1}); if (!ok(/^<svg[^>]*viewBox/.test(svg) && !/NaN/.test(svg))) bad(`${id}: chair drawing`); }
  /* build the chair: the answer spot for each group must put its bond on the group's face (3-D z of the bond end), the other spot on the other face; drawings valid */
  Object.entries(K.CHAIRS).forEach(([id, C]) => { [false, true].forEach(f => { const g = K.chair3D(f), pos = K.chPos(id, f);
      Object.entries(C.sub).forEach(([n, [tx, face]]) => { const k = n - 1, z = q => (q === 'ax' ? g.ax[k] : g.eq[k])[2] - g.ring[k][2], want = face === 'u' ? 1 : -1, other = pos[n] === 'ax' ? 'eq' : 'ax';
        if (!ok(z(pos[n]) * want > .1)) bad(`${id}${f ? ' flipped' : ''}: C${n} answer spot is not on the ${face === 'u' ? 'top' : 'bottom'} face`);
        if (!ok(z(other) * want < -.1)) bad(`${id}${f ? ' flipped' : ''}: C${n} wrong spot must be on the other face`); });
      const ns = Object.keys(C.sub), empty = {}; ns.forEach(n => empty[n] = null);
      const sv = K.chairSVG(id, f, {place: empty, taps: 1, locs: 1}); if (!ok(!/NaN/.test(sv) && (sv.match(/class="ptap/g) || []).length === 2 * ns.length)) bad(`${id}: build drawing needs two tap spots per group`);
      const sv2 = K.chairSVG(id, f, {place: pos, locs: 1}), sv3 = K.chairSVG(id, f, {locs: 1}); if (!ok(sv2.replace(/aria-label="[^"]*"/, '') === sv3.replace(/aria-label="[^"]*"/, ''))) bad(`${id}: the right placement must draw the same chair`); });
    const fr = K.flatRingSVG(id), up = Object.values(C.sub).filter(x => x[1] === 'u').length; if (!ok(!/NaN/.test(fr) && (fr.match(/class="pw"/g) || []).length === up && (fr.match(/class="pd"/g) || []).length === Object.keys(C.sub).length - up)) bad(`${id}: flat ring wedges/dashes`); });
  /* read the chair (v1.22): the answer = each group's face; the bond the chair draws for it points to that face; the flat ring drawn from the answer = the textbook flat ring; blanks draw dotted stubs */
  Object.entries(K.CHAIRS).forEach(([id, C]) => { const ns = Object.keys(C.sub), ans = {}, empty = {}; ns.forEach(n => { ans[n] = C.sub[n][1]; empty[n] = null; });
    [false, true].forEach(f => { const g = K.chair3D(f), pos = K.chPos(id, f); ns.forEach(n => { const k = n - 1, e = pos[n] === 'ax' ? g.ax[k] : g.eq[k], z = e[2] - g.ring[k][2];
      if (!ok((z > 0 ? 'u' : 'd') === ans[n])) bad(`${id}${f ? ' flipped' : ''}: read C${n}: the drawn bond points ${z > 0 ? 'up' : 'down'}, answer ${ans[n]}`); }); });
    const a = K.flatRingSVG(id, {face: ans}).replace(/aria-label="[^"]*"/, ''), b = K.flatRingSVG(id).replace(/aria-label="[^"]*"/, ''); if (!ok(a === b)) bad(`${id}: flat ring from the read answer must match the textbook flat ring`);
    const bl = K.flatRingSVG(id, {face: empty}); if (!ok(!/NaN/.test(bl) && (bl.match(/class="pblank"/g) || []).length === ns.length && !/class="p[wd]"/.test(bl))) bad(`${id}: blank flat ring`); });
  /* the ring flip, played (v1.22): along the way every group's bond stays on its face; the start is this chair, the end the flipped chair */
  Object.entries(K.CHAIRS).forEach(([id, C]) => [false, true].forEach(f => { const A = K.chair3D(f), B = K.chair3D(!f), p0 = K.chPos(id, f), p1 = K.chPos(id, !f);
    for (let i = 0; i <= 10; i++){ const t = i / 10, g = K.chairBlend(f, t);
      Object.entries(C.sub).forEach(([n, [tx, face]]) => { const k = n - 1, e = p0[n] === 'ax' ? g.ax[k] : g.eq[k], z = e[2] - g.ring[k][2], L = Math.hypot(...[0, 1, 2].map(j => e[j] - g.ring[k][j]));
        if (!ok(z * (face === 'u' ? 1 : -1) > 0)) bad(`${id}: flip t=${t} C${n} left its face`); if (!ok(Math.abs(L - 1.1) < 1e-6)) bad(`${id}: flip t=${t} C${n} bond length ${L}`);
        if (t === 0 && !ok(Math.hypot(...[0, 1, 2].map(j => e[j] - (p0[n] === 'ax' ? A.ax[k] : A.eq[k])[j])) < 1e-9)) bad(`${id}: flip start C${n}`);
        if (t === 1 && !ok(Math.hypot(...[0, 1, 2].map(j => e[j] - (p1[n] === 'ax' ? B.ax[k] : B.eq[k])[j])) < 1e-9)) bad(`${id}: flip end C${n} is not the flipped chair's ${p1[n]}`); });
      const sv = K.chairSVG(id, f, {t, locs: 1}); if (!ok(!/NaN/.test(sv))) bad(`${id}: flip drawing t=${t}`); }
    if (!ok(Math.hypot(...[0, 1, 2].map(j => K.chairBlend(f, 1).ring[3][j] - B.ring[3][j])) < 1e-9)) bad(`${id}: flip end ring`); }));
  const T = [['mecy', 7.6, 0], ['tbu', 22.8, 0], ['cis13', 15.2, 0], ['trans13', 7.6, 7.6], ['cis12', 7.6, 7.6], ['trans12', 0, 15.2], ['cis14', 7.6, 7.6], ['trans14', 0, 15.2], ['tbuMe', 7.6, 22.8]];
  T.forEach(([id, x, y]) => { const e = [K.chStrain(id, false), K.chStrain(id, true)].sort((p, q) => p - q), w = [x, y].sort((p, q) => p - q); if (!ok(e[0] === w[0] && e[1] === w[1])) bad(`${id}: chair strains ${e}, textbook ${w}`); });
  if (!ok([false, true].some(f => Object.values(K.chPos('mentholCh', f)).every(p => p === 'eq')))) bad('menthol: one chair must have all three groups equatorial');
  if (!ok([false, true].some(f => K.chPos('tbuMe', f)[1] === 'eq' && K.chStrain('tbuMe', f) === 7.6))) bad('tbuMe: best chair = tert-butyl equatorial, methyl axial');
  chChecks.forEach(([t, s, c, l]) => { if (!ok(!!K.CHAIRS[c.a])) bad(`${t}: ${s} unknown chair`); if (!ok(['ax', 'flip', 'cis', 'stab', 'same', 'build', 'read', 'lock', 'rs', 'rsflip'].includes(c.v))) bad(`${t}: ${s} unknown question`);
    if (!ok(!!l.beyond)) bad(`${t}: ${s} chairs are for organic majors only`); if (c.v === 'lock') { const C = K.CHAIRS[c.a], ns = Object.keys(C.sub), L = K.chLock(c.a);
      /* independent: in each chair exactly one group is axial; the decider has the larger textbook strain; the chair with it equatorial is lower in energy */
      if (!ok(ns.length === 2 && [false, true].every(f => ns.filter(n => K.chPos(c.a, f)[n] === 'ax').length === 1))) bad(`${t}: ${s} lock needs one axial group in each chair`);
      else { const big = K.CH_A[C.sub[ns[0]][0]] > K.CH_A[C.sub[ns[1]][0]] ? ns[0] : ns[1], fb = [false, true].find(f => K.chPos(c.a, f)[big] === 'eq'), fo = !fb;
        if (!ok(!!L && L.dec === big && L.flip === fb)) bad(`${t}: ${s} decider ${L && L.dec} vs ${big}`);
        if (!ok(K.chStrain(c.a, fb) < K.chStrain(c.a, fo))) bad(`${t}: ${s} locked chair is not the lower one`);
        if (!ok(K.chPos(c.a, fb)[ns.find(n => n !== big)] === 'ax')) bad(`${t}: ${s} other group not axial in the best chair`);
        if (!ok(C.sub[ns[0]][0] !== C.sub[ns[1]][0])) bad(`${t}: ${s} lock needs two different groups`); } }
    if ((c.v === 'cis' || c.v === 'same') && !ok(Object.keys((K.CHAIRS[c.a] || {sub: {}}).sub).length === 2)) bad(`${t}: ${s} needs two groups`); }); }

console.log('22. R/S at ring carbons of chairs: 3-D chair = flipped chair = flat drawing = the student method');
{ const mir = sub => Object.fromEntries(Object.entries(sub).map(([n, [t, f]]) => [n, [t, f === 'u' ? 'd' : 'u']])), J = o => JSON.stringify(o);
  for (const [id, C] of Object.entries(K.CHAIRS)){
    for (const sub of [C.sub, mir(C.sub)]){ const a = K.chRS(id, false, sub), b = K.chRS(id, true, sub), f = K.flatRS(id, sub);
      if (!ok(J(a) === J(b))) bad(`${id}: a ring flip changed R/S (${J(a)} → ${J(b)})`);
      if (!ok(J(a) === J(f))) bad(`${id}: the flat drawing is not the same molecule as the chair (${J(a)} vs ${J(f)})`);
      /* student method, done independently: on the flat ring seen from above, the turn 1 → 2 → 3 in the page (2-D), flipped when H points up */
      const m = K.chairMol(id, sub), P = K.flatP(m);
      Object.keys(a).forEach(n => { const r = m.ring[n - 1], o = K.cipOrder(m.g, r), v = i => [P[o[i]][0] - P[r][0], P[o[i]][1] - P[r][1]];
        const ang = i => Math.atan2(v(i)[1], v(i)[0]), d = (x, y) => { let t = ang(y) - ang(x); while (t <= -Math.PI) t += 2 * Math.PI; while (t > Math.PI) t -= 2 * Math.PI; return t; };
        const turn = d(0, 1) + d(1, 2) + d(2, 0), cw = turn < 0, Hup = P[o[3]][2] > 0, lab = (cw !== Hup) ? 'R' : 'S';
        if (!ok(lab === a[n])) bad(`${id} C${n}: the flat-drawing method gives ${lab}, the chair ${a[n]}`);
        if (!ok(m.g.a[o[3]].el === 'H')) bad(`${id} C${n}: priority 4 should be H`);
        const w = K.chRSWhy(id, +n, sub); if (!ok(w.lab === a[n] && w.Hback === !Hup && w.above === (cw ? 'clockwise' : 'counterclockwise'))) bad(`${id} C${n}: the worked answer disagrees (${J(w)})`);
        /* the tie sentence names the ring carbon the ranking puts first */
        { const rw = w.order.find(x => /^C\d$/.test(x)); if (!ok(w.sphere >= 2 && new RegExp('\\b' + rw + '\\b').test(w.tie) && (w.sphere === 2 ? new RegExp(rw + ' beats').test(w.tie) : new RegExp('So ' + rw + ' wins|\\(' + rw + '\\)').test(w.tie)))) bad(`${id} C${n}: the tie sentence does not match the ranking (${w.tie})`);
          if (process.env.SHOWTIE) console.log(`${id} C${n} [sphere ${w.sphere}] ${w.order.join(' > ')} :: ${w.tie}`); } }); }
    const a = K.chRS(id, false), b = K.chRS(id, false, mir(C.sub));
    Object.keys(a).forEach(n => { if (!ok(a[n] !== b[n])) bad(`${id} C${n}: the mirror image kept ${a[n]}`); });
    if (C.rs){ const want = C.rs.split(',').map(x => [x.slice(0, -1), x.slice(-1)]); if (!ok(J(Object.fromEntries(want)) === J(a))) bad(`${id}: should be (${C.rs}), the chair gives ${J(a)}`); } }
  /* textbook facts: identical groups, 1,2 and 1,3: cis = (R,S) meso, trans = (R,R) or (S,S); 1,4 has no chiral carbon */
  [['cis12', 1], ['cis13', 1], ['trans12', 0], ['trans13', 0]].forEach(([id, diff]) => { const v = Object.values(K.chRS(id, false)); if (!ok(v.length === 2 && (v[0] !== v[1]) === !!diff)) bad(`${id}: labels ${J(v)}`); });
  ['cis14', 'trans14', 'mecy', 'tbuMe', 'phCl'].forEach(id => { if (!ok(!Object.keys(K.chRS(id, false)).length)) bad(`${id}: should have no chiral ring carbon`); });
  /* every R/S chair question has a chiral ring carbon to star */
  [...K.LEARN, ...K.MISSIONS].forEach(l => (l.ch || []).filter(x => /^ch:.*\/(rs|rsflip)$/.test(x)).forEach(x => { const id = x.split(':')[1].split('/')[0]; if (!ok(Object.keys(K.chRS(id, false)).length > 0)) bad(`${l.id}: ${x} has no chiral ring carbon`); if (!ok(!!l.beyond)) bad(`${l.id}: ${x} is for organic majors only`); }));
}

console.log(`\n${checks} checks, ${fails} failed · ${Object.keys(K.MOL).length} molecules · ${Date.now() - t0} ms`);
process.exit(fails ? 1 : 0);
