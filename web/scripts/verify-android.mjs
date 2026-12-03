import {execFileSync} from 'node:child_process';
import {ANDROID_BASE,CONTENT_BASE} from '../shared/config.mjs';
// Explicit scope authorized for the Basic/Premium consumption-only Android integration.
const accessIntegration=new Set(['android/app/src/main/AndroidManifest.xml','android/app/build.gradle','android/app/src/commercialAccessQa/java/cl/preparatupaes/app/CommercialAccessTest.java','android/app/src/main/java/cl/preparatupaes/app/MainActivity.java','android/app/src/main/java/cl/preparatupaes/app/SubscriptionAccessController.java']);
accessIntegration.add('android/app/src/commercialAccessQa/java/cl/preparatupaes/app/UpgradePersistenceTest.java');
const reviewedPaes=new Map([
 ['daily-core.js','c1d177313733a033c41f46f486b37071a20f2d89'],
 ['daily-visuals.js','d2413ab8069b09fae0821737fe7f66fc4ccdab84'],
 ['learning-core.js','07786e2d67a62130853e88404928972e0cf59224'],
 ['reading-app.js','634145c0854136e41bc149ea1cb8605a1b060e39'],
 ['science-app.js','411b3cd7957244f833651ace4aee9526f8b2fe32'],
 ['study-app.js','7c0110d071a7e029036e0a8c3a660eb18609a086'],
 ['scripts/build.mjs','2eeb4f14d016696c4c53f42a271c21b5b4f36b02'],
]);
const matchesReviewedPaes=name=>reviewedPaes.has(name)&&execFileSync('git',['hash-object',name],{encoding:'utf8'}).trim()===reviewedPaes.get(name);
const approvedStyles=['daily-ui.css','study-ui.css'],styleRevision='13ad032704290e34ded824dc8deb82756f83e102';
const changed=execFileSync('git',['diff','--name-only',ANDROID_BASE,'--','android/','daily-*.js',':(exclude)daily-visuals.js','daily-*.css','learning-core.js','editorial-revisions.js','m1-teaching.js','study-app.js','study-ui.css','index.html','inicio.html','science*','reading*','m2*','history*','competition-*','competencia.html','suscripcion.html','scripts/build.mjs','package.json','package-lock.json','.github/workflows/android-apk.yml','.github/workflows/pages.yml'],{encoding:'utf8'}).trim().split('\n').filter(name=>name&&!approvedStyles.includes(name)&&!accessIntegration.has(name)&&!matchesReviewedPaes(name)).join('\n');
if(changed)throw Error('Android baseline changed:\n'+changed);
const styleChanges=execFileSync('git',['diff','--name-only',styleRevision,'--',...approvedStyles],{encoding:'utf8'}).trim();
if(styleChanges)throw Error('Approved legibility styles changed:\n'+styleChanges);
console.log('Educational sources protected; authorized Android access integration at '+ANDROID_BASE+'; approved legibility styles match '+styleRevision);

const reviewed=['daily-visuals.js','scripts/paes-transfer-2027.mjs','scripts/transfer-context-review-20261104.mjs','pedagogy/content-before-20261104.json'];
const changedContent=execFileSync('git',['diff','--name-only',CONTENT_BASE,'--',...reviewed],{encoding:'utf8'}).trim().split('\n').filter(name=>name&&!matchesReviewedPaes(name)).join('\n');
if(changedContent)throw Error('Reviewed Android content changed:\n'+changedContent);
console.log('Question-context correction matches Android '+CONTENT_BASE);
