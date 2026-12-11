import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
import {calculate} from '../public/ruta-paes-logic.js';

const {programs}=JSON.parse(readFileSync(new URL('../public/orientacion-admision-2027.json',import.meta.url)));
test('Calcula la mejor electiva válida y aplica solo los umbrales publicados',()=>{
 assert.deepEqual(calculate(programs[15160],[700,750,650,800,600,700,650]),{missing:[],score:735,belowWeighted:false,belowAverage:false});
 assert.deepEqual(calculate(programs[15160],[700,750,650,800,600,null,null]),{missing:[6]});
 assert.deepEqual(calculate(programs[11083],[800,800,800,800,800,null,null]),{missing:[5]});
 assert.equal(calculate(programs[15160],[500,500,400,500,null,550,650]).belowAverage,true);
 assert.equal(calculate(programs[15160],[500,500,400,500,null,550,650]).belowWeighted,true);
 assert.equal(Object.keys(programs).length,2153);
});
