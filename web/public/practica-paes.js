export const practiceSkills={
 proporcionalidad:{label:'proporcionalidad',subject:'M1',pattern:'proporci|raz[oó]n|tasa unitaria',destination:'radar-paes.html?materia=m1'},
 grafico:{label:'ciclos y períodos',subject:'M2',pattern:'peri[oó]d|ciclo|funciones? trigonom[eé]tr',destination:'tutor-interactivo.html?materia=m2#lab-main'},
 inferencia:{label:'inferencias',subject:'Lectura',pattern:'infer|impl[ií]cit',destination:'tutor-interactivo.html?materia=lectora#lab-main'},
 variables:{label:'variables experimentales',subject:'Ciencias',pattern:'variabl|control de|dise(?:ñ|n)o experimental',destination:'tutor-interactivo.html?materia=ciencias#lab-main'},
 fuentes:{label:'fuentes históricas',subject:'Historia',pattern:'fuente|perspectiva',destination:'radar-paes.html?materia=historia'}
};

const storageKey='cachaste-practica-reciente-v1';
const subjects={M1:'m1',M2:'m2',Lectura:'lectora',Ciencias:'ciencias',Historia:'historia'};

function read(){
 const raw=JSON.parse(localStorage.getItem(storageKey)||'[]');
 return Array.isArray(raw)?raw:[];
}

export function recordPractice(kind,key,needsReview){
 if(!Object.hasOwn(kind==='skill'?practiceSkills:subjects,key))return;
 try{
  const recent=read().filter(item=>item?.kind!==kind||item.key!==key);
  localStorage.setItem(storageKey,JSON.stringify([{kind,key,needsReview},...recent].slice(0,12)));
 }catch{}
}

export function recentPractice(){
 try{
  for(const item of read()){
   if(item?.needsReview!==true)continue;
   if(item.kind==='skill'&&Object.hasOwn(practiceSkills,item.key)){
    return [`/misiones.html?reto=${item.key}`,`Repasar ${practiceSkills[item.key].label}`];
   }
   if(item.kind==='subject'&&Object.hasOwn(subjects,item.key)){
    return [`/radar-paes.html?materia=${subjects[item.key]}`,`Repasar ${item.key}`];
   }
  }
 }catch{}
 return null;
}
