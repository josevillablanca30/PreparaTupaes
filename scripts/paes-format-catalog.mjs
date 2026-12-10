import {formatItems,formatPassage} from '../content/paes-formato-2027.mjs';
import {formatItems2,formatPassage2} from '../content/paes-formato-ampliacion-2027.mjs';
import {formatItems3,formatPassage3} from '../content/paes-formato-tercera-2027.mjs';
import {contextualRevisions} from '../content/paes-contexto-2.mjs';
import {auditRetirements} from '../content/paes-auditoria-2027.mjs';

export const formatOrigin='original-formato-paes-2027';

export function addPaesFormat(items,texts,learning,mode){
 if(mode==='off')return;
 if(!['active','archive','review'].includes(mode))throw Error('Modo del lote PAES desconocido: '+mode);

 const byKey=new Map(items.map(q=>[q.key,q]));
 const keys=new Set(byKey.keys());
 const passages=new Map([formatPassage,formatPassage2,formatPassage3].map(p=>[p.id,p]));
 const original=[...formatItems,...formatItems2,...formatItems3];
 const revised=mode==='review'?contextualRevisions(original):[];
 const replaced=new Set(revised.map(row=>row.previous));
 const added=[...original,...revised].map(row=>{
  const base=byKey.get(row.base);
  if(!base)throw Error('Falta el ítem de referencia '+row.base);
  const subject=base.subjectKey;
  const key=subject+':'+row.id;
  if(keys.has(key))throw Error('ID de lote repetido: '+key);
  keys.add(key);
  const {options,answer,question,visual,steps}=row;
  const sourceId=subject==='M1'?300+Number(row.id.slice(-2)):row.id;
  const optionCounts=base.area==='Suficiencia de datos'?[5]:subject==='Ciencias'?[4,5]:[4];
  const count=options.length;
  if(!optionCounts.includes(count)||new Set(options).size!==count||row.errors.length!==count||
     !Number.isInteger(answer)||!options[answer]||row.errors.some((e,i)=>i!==answer&&!e)||
     steps.length!==3||steps.some(s=>!s))throw Error('Ítem incompleto: '+key);
  const passageId=row.passageId||null;
  if(passageId&&!passages.get(passageId)?.paragraphs[row.paragraph]?.includes(row.quote))
   throw Error('Evidencia lectora fuera del pasaje: '+key);

  const explanations=row.errors.map((error,i)=>i===answer?'¡Cachaste! '+steps.at(-1):error);
  const teaching={
   ...base.teaching,aim:question,application:steps,check:steps.at(-1),
   evidence:passageId?[{passageId,paragraph:row.paragraph,quote:row.quote}]:[],
   selectedFeedback:explanations.map((text,i)=>i===answer?null:{diagnosis:text,repair:steps})
  };
  const easy=steps.join('\n\n'), example=base.example||base.editorial?.example;
  return {
   id:String(sourceId),sourceId,key,
   subjectKey:subject,subject:base.subject,module:base.module,area:base.area,axis:base.axis,unit:base.unit,
   skill:subject==='M1'?base.skill:row.skill,habilidadPAES:row.skill,concept:base.concept,levelId:base.levelId,
   family:passageId?subject+':'+passageId+':'+row.skill:key,
   transferGroup:passageId?passageId+':'+row.skill:row.id,origin:formatOrigin,sourceKey:row.base,
   formatSkill:row.skill,formatStimulus:passageId?'pasaje':visual?.type||'condiciones',
   formatArchived:mode==='archive'||replaced.has(row.id),
   ...(row.previous?{replacesKey:subject+':'+row.previous,context:row.context,prompt:row.prompt}:{}),
   supplementary:false,examEligible:true,difficulty:'PAES-intermedia',
   question,q:subject==='M1'?question:undefined,visual,passageId,options,answer,explanations,steps,easy,example,
   why:easy,hint:visual||passageId?'Identifica qué dato del estímulo necesitas para distinguir las alternativas.':'Revisa qué puedes determinar con cada condición por separado.',
   editorial:{steps,easy,example},teaching
  };
 });
 if(mode==='active'||mode==='review'){
  for(const q of items){
   const reason=auditRetirements[q.subjectKey]?.[q.id];
   if(reason){
    q.formatArchived=true;
    q.paesRetirementReason=reason;
   }
  }
 }
 texts.push(...[...passages.values()].map(p=>({...p,formatBlock:true,formatArchived:mode==='archive'})));
 learning.bindPassages(added,texts);
 items.push(...added);
}

// El catálogo tradicional usa el ID numérico de M1 y los IDs de texto de las demás pruebas.
export function classicPaesFormat({items,texts},subject){
 const shelf=items.filter(q=>q.subjectKey===subject);
 const questions=shelf.filter(q=>q.origin===formatOrigin||
  (subject==='Historia'&&q.id.startsWith('TR-HIS-')&&!q.supplementary&&q.examEligible!==false))
  .map(q=>({...q,id:q.sourceId}));
 const retired=shelf.filter(q=>q.paesRetirementReason).map(q=>q.sourceId);
 return {questions,retired,texts:subject==='Lectura'?texts.filter(t=>t.formatBlock):[]};
}

export function addClassicFormatToPage(html,name,catalogue){
 if(!['index.html','m2.html','history.html','science.html'].includes(name))return html;
 if(!html.includes('src="daily-visuals.js"'))
  html=html.replace('</head>','<script src="daily-visuals.js"></script></head>');
 if(name!=='index.html')return html;

 const {questions,retired}=classicPaesFormat(catalogue,'M1');
 const afterTeaching='if(window.CachasteM1Teach)window.CachasteM1Teach(catalog);';
 if(!html.includes(afterTeaching)||!html.includes('function renderVisual(q){')||
    !html.includes('const pool=catalog.filter(q=>axisOf(q)===axis)'))
  throw Error('Revisar la integración del lote PAES con la página de M1');
 return html
  .replace(afterTeaching,()=>afterTeaching+'\n{const retired=new Set('+JSON.stringify(retired)+');for(const q of catalog)if(retired.has(q.id))q.formatArchived=true;}\ncatalog.push(...'+JSON.stringify(questions)+');')
  .replace('function renderVisual(q){','function renderVisual(q){if(q.formatStimulus)return window.CachasteDailyVisual(q);')
  .replaceAll('const pool=catalog.filter(q=>axisOf(q)===axis)','const pool=catalog.filter(q=>!q.formatArchived&&axisOf(q)===axis)')
  .replaceAll('const group=catalog.filter(q=>axisOf(q)===axis)','const group=catalog.filter(q=>!q.formatArchived&&axisOf(q)===axis)')
  .replaceAll('catalog.filter(q=>axisOf(q)===axes[type])','catalog.filter(q=>!q.formatArchived&&axisOf(q)===axes[type])')
  .replaceAll('catalog.filter(q=>!seen.has(q.id))','catalog.filter(q=>!q.formatArchived&&!seen.has(q.id))')
  .replaceAll('[...catalog].sort','catalog.filter(q=>!q.formatArchived).sort')
  .replaceAll('a.seen*4+(used[a.q.skill]||0)','a.seen*4+(used[a.q.skill]||0)-(a.q.formatStimulus?8:0)')
  .replaceAll('b.seen*4+(used[b.q.skill]||0)','b.seen*4+(used[b.q.skill]||0)-(b.q.formatStimulus?8:0)');
}
