import {writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {formatItems3} from '../content/paes-formato-tercera-2027.mjs';

const selection = [
 ['ciencias','Ciencias','PF-SCI-19'],
 ['m2','Matemática M2','PF-M2-14'],
 ['m1','Matemática M1','PF-M1-11']
];

export async function writeRadarData(out) {
 const cards = selection.map(([key,subject,id]) => {
  const item = formatItems3.find(question => question.id === id);
  if (!item?.visual || !['line','table'].includes(item.visual.type)) throw Error('Estímulo no disponible para Radar PAES: '+id);
  const {visual,question} = item;
  if (key === 'm2') return {key,subject,
   visual:{...visual,caption:'Altura del flotador',xTitle:'Tiempo (s)',yTitle:'Altura (cm)'},
   question:'El movimiento se repite cada 12 segundos. Después del segundo 12, ¿cuándo vuelve el flotador a su punto más bajo?'};
  return {key,subject,visual,question};
 });
 // Only the public stimulus and stem travel to this preview.
 await writeFile(join(out,'radar-paes-data.js'),'export default '+JSON.stringify(cards)+';\n');
}
