import {writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {contextualRevisions} from '../content/paes-contexto-2.mjs';
import {formatItems as first} from '../content/paes-formato-2027.mjs';
import {formatItems2 as second} from '../content/paes-formato-ampliacion-2027.mjs';
import {formatItems3,formatPassage3} from '../content/paes-formato-tercera-2027.mjs';

const selection = [
 ['ciencias','Ciencias','PF-SCI-31'],
 ['m2','Matemática M2','PF-M2-18'],
 ['m1','Matemática M1','PF-M1-18'],
 ['historia','Historia y Ciencias Sociales','PF-HIS-17'],
 ['lectora','Competencia Lectora','PF-LEC-28']
];

export async function writeRadarData(out) {
 const revisions=contextualRevisions([...first,...second,...formatItems3]);
 const cards = selection.map(([key,subject,id]) => {
  const item = revisions.find(candidate => candidate.id === id);
  if(!item||(key!=='lectora'&&!item.visual))throw Error('Estímulo no disponible para Radar PAES: '+id);
  const {context,prompt,visual}=item;
  const stimulus=key==='m2'
   ?{...visual,caption:'Altura del flotador',xTitle:'Tiempo (s)',yTitle:'Altura (cm)'}
   :key==='lectora'?{type:'text',caption:formatPassage3.title,paragraphs:formatPassage3.paragraphs.slice(0,2)}
   :key==='historia'?{...visual,type:'table',headers:['Fuente','Fragmento']}
   :visual;
  return {key,subject,context,visual:stimulus,question:prompt};
 });
 // Publish only the situation, stimulus and stem.
 await writeFile(join(out,'radar-paes-data.js'),'export default '+JSON.stringify(cards)+';\n');
}
