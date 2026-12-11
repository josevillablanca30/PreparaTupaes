export function elective(weights,either){
 const history=weights[4]>0,science=weights[5]>0;
 if(either)return 'Puedes presentar Ciencias o Historia. Si rendiste ambas, se considera la de mayor puntaje.';
 if(history&&science)return 'La tabla pondera Historia y Ciencias.';
 if(science)return 'La electiva ponderada es Ciencias.';
 if(history)return 'La electiva ponderada es Historia y Ciencias Sociales.';
 return 'La tabla no indica una electiva ponderada. Revisa los requisitos generales y especiales antes de inscribirte.';
}

export function calculate(rule,scores){
 const [,weights,either,minimum,average]=rule;
 const valid=value=>Number.isFinite(value)&&value>=100&&value<=1000;
 const required=weights.flatMap((weight,i)=>weight>0&&(!either||i<4||i>5)?[i]:[]);
 if(average!==null)for(const i of [2,3])if(!required.includes(i))required.push(i);
 const missing=required.filter(i=>!valid(scores[i]));
 const bestElective=either?Math.max(...scores.slice(4,6).filter(valid)):-Infinity;
 if(either&&!valid(bestElective))missing.push('elective');
 if(missing.length)return {missing};
 const sum=required.reduce((total,i)=>total+weights[i]*scores[i],0)+(either?weights[4]*bestElective:0);
 const score=sum/100;
 return {missing,score,belowWeighted:minimum!==null&&score<minimum,belowAverage:average!==null&&(scores[2]+scores[3])/2<average};
}
