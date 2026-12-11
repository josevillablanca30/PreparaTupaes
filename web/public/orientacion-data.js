export const axes = [
 {id:'ensenar',label:'Enseñar y acompañar',interest:['Preparar una actividad para que alguien aprenda algo nuevo.','Trabajar con niñas, niños o jóvenes en un contexto educativo.'],skill:['Explicar una misma idea de distintas maneras.','Detectar dónde se quedó pegada otra persona y ajustar mi explicación.']},
 {id:'tecnologia',label:'Resolver con tecnología',interest:['Construir una aplicación o automatizar una tarea repetitiva.','Investigar cómo funciona un sistema para poder mejorarlo.'],skill:['Dividir un problema complejo en pasos pequeños.','Probar una solución, detectar qué falló y corregirla.']},
 {id:'crear',label:'Diseñar y comunicar',interest:['Crear una pieza visual o imaginar cómo mejorar un objeto.','Probar varias ideas para una misma necesidad.'],skill:['Representar una idea con un boceto, maqueta o prototipo.','Usar comentarios de otras personas para mejorar lo que hice.']},
 {id:'salud',label:'Investigar y cuidar',interest:['Entender cómo funciona el cuerpo y cómo se recupera una capacidad.','Acompañar a personas en actividades de salud o rehabilitación.'],skill:['Observar cambios y registrar detalles para comparar resultados.','Seguir un procedimiento con cuidado y explicar sus pasos.']},
 {id:'personas',label:'Comprender a las personas',interest:['Entender por qué distintas personas reaccionan de formas diferentes.','Investigar cómo una escuela, familia u organización influye en el bienestar.'],skill:['Escuchar una experiencia y distinguir lo que escuché de lo que estoy suponiendo.','Adaptar mi forma de comunicarme a quien tengo enfrente.']},
 {id:'argumentar',label:'Argumentar y analizar normas',interest:['Analizar casos con versiones distintas antes de defender una postura.','Entender cómo las reglas y decisiones públicas afectan a las personas.'],skill:['Comparar fuentes y encontrar sus diferencias.','Defender una conclusión con razones y responder objeciones.']},
 {id:'gestionar',label:'Organizar y emprender',interest:['Planear un presupuesto o administrar recursos para un equipo.','Imaginar cómo llevar una idea de negocio a la práctica.'],skill:['Organizar tareas, responsables y plazos.','Comparar opciones considerando costos y beneficios.']},
 {id:'naturaleza',label:'Investigar el entorno natural',interest:['Investigar por qué cambia un ecosistema o cómo cuidar un recurso natural.','Trabajar con cultivos, animales o materiales en terreno o laboratorio.'],skill:['Registrar mediciones y explicar qué patrón encontré.','Cambiar una condición a la vez para poner una idea a prueba.']},
 {id:'tecnico',label:'Construir y operar en terreno',interest:['Montar, operar o mantener equipos y herramientas.','Participar en proyectos de construcción, producción o logística.'],skill:['Interpretar instrucciones, planos o diagramas para ejecutar una tarea.','Detectar una falla práctica y comprobar que la solución funcione.']}
];

export const careers = [
 {id:'basica',name:'Pedagogía en Educación Básica',skills:['ensenar','personas'],activity:'Planificar una clase, probar una forma de enseñar y observar qué aprendió el curso.'},
 {id:'ped-matematica',name:'Pedagogía en Matemática',skills:['ensenar','tecnologia'],activity:'Resolver problemas matemáticos, anticipar errores frecuentes y diseñar actividades para enseñar el razonamiento.'},
 {id:'informatica',name:'Ingeniería Civil Informática',skills:['tecnologia'],activity:'Diseñar y probar sistemas de software. La formación también incluye matemática y ciencias de la ingeniería.'},
 {id:'diseno',name:'Diseño',skills:['crear','tecnologia'],activity:'Investigar qué necesita un usuario, hacer prototipos y revisar el resultado con pruebas.'},
 {id:'fono',name:'Fonoaudiología',skills:['salud','personas'],activity:'Evaluar capacidades como la comunicación y trabajar con personas de distintas edades.'},
 {id:'psicologia',name:'Psicología',skills:['personas','salud'],activity:'Estudiar el comportamiento mediante métodos de investigación y aplicar ese conocimiento en distintos contextos.'},
 {id:'derecho',name:'Derecho',skills:['argumentar','personas'],activity:'Interpretar normas, analizar antecedentes y defender una posición con fundamentos.'}
];

export const programs = [
 {id:'upla-basica',career:'basica',university:'Universidad de Playa Ancha',short:'UPLA',campus:'Valparaíso',length:'9 semestres',code:'26005',focus:'Formación generalista en las disciplinas de educación básica. Su perfil vincula la investigación pedagógica con los contextos socioculturales de la comunidad escolar.',examples:'Intervención pedagógica e investigación situada en comunidades educativas.',preferences:['generalista','comunidad'],source:'https://www.upla.cl/admision/carreras-profesionales/facultad-de-ciencias-de-laeducacion/pedagogia-en-educacion-basica/'},
 {id:'pucv-basica',career:'basica',university:'Pontificia Universidad Católica de Valparaíso',short:'PUCV',campus:'Región de Valparaíso',length:'10 semestres',focus:'Formación docente con especialización disciplinar y un perfil que incluye investigación de la propia práctica.',examples:'Menciones en Lenguaje, Matemáticas, Ciencias Naturales o Historia y Ciencias Sociales.',preferences:['menciones'],source:'https://pedagogia.pucv.cl/pedagogia-en-educacion-basica/'},
 {id:'upla-ped-matematica',career:'ped-matematica',university:'Universidad de Playa Ancha',short:'UPLA',campus:'Valparaíso',length:'10 semestres según Admisión',code:'26073',focus:'El perfil destaca investigar la práctica docente y desarrollar el pensamiento matemático en contextos educativos diversos. La ficha de Facultad indica 9 semestres y la de Admisión 10. Confirma la malla de ingreso con la UPLA.',examples:'Integración de tecnología en la enseñanza y trabajo colaborativo en el currículum.',preferences:['comunidad'],source:'https://www.upla.cl/admision/carreras-profesionales/facultad-de-ciencias-naturales-y-exactas/pedagogia-en-matematica-valparaiso/'},
 {id:'uv-ped-matematica',career:'ped-matematica',university:'Universidad de Valparaíso',short:'UV',campus:'Valparaíso',length:'10 semestres en la malla de Pedagogía',code:'19079',focus:'La ficha de ingreso incluye Pedagogía y Licenciatura en Matemáticas. El trayecto de Pedagogía detalla la didáctica de distintas áreas matemáticas y una práctica inicial en el cuarto semestre.',examples:'Didáctica de la Geometría, profundización en Matemática Educativa y práctica profesional. M2 pondera 5 % en Admisión 2027.',preferences:['menciones'],source:'https://admision.uv.cl/carreras/pedagogia-en-matematicas-o-licenciatura-en-matematicas'},
 {id:'uv-informatica',career:'informatica',university:'Universidad de Valparaíso',short:'UV',campus:'Valparaíso',length:'11 semestres',code:'19085',focus:'La malla pone en el mismo tramo gestión de proyectos, inteligencia artificial, simulación y ciberseguridad. Incluye proyecto y seminario de título.',examples:'Inteligencia de Negocios y Fundamentos de Inteligencia Artificial. La ficha asigna ponderación a M2.',preferences:['proyectos','datos'],source:'https://admision.uv.cl/carreras/ingenieria-civil-informatica'},
 {id:'usm-informatica',career:'informatica',university:'Universidad Técnica Federico Santa María',short:'USM',campus:'Casa Central Valparaíso',length:'5 años según la ficha institucional',code:'15160',focus:'La malla publicada incluye computación científica, sistemas distribuidos y un taller de desarrollo de proyecto. La misma página muestra trabajo de título en un semestre 11. Confirma la duración con admisión.',examples:'Diseño de Interfaces Usuarias, Computación Científica y taller de proyecto. La ficha exige M2.',preferences:['proyectos','sistemas'],source:'https://usm.cl/admision/carreras/ingenieria-civil-informatica/'},
 {id:'uv-diseno',career:'diseno',university:'Universidad de Valparaíso',short:'UV',campus:'Playa Ancha, Valparaíso',length:'10 semestres',code:'19022',focus:'Desde primer semestre combina taller con teoría, composición y técnicas de representación.',examples:'Taller de Diseño I, Composición y Color y Representación Bidimensional.',preferences:['taller'],source:'https://admision.uv.cl/carreras/diseno'},
 {id:'pucv-diseno',career:'diseno',university:'Pontificia Universidad Católica de Valparaíso',short:'PUCV',campus:'Región de Valparaíso',length:'10 semestres al título',code:'14003',focus:'La ficha distingue el bachillerato, el grado de licenciado y la titulación. El título considera una mención.',examples:'Diseño Gráfico, Diseño de Objetos o Diseño de Interacción.',preferences:['menciones'],source:'https://www.pucv.cl/pucv/pregrado/diseno'},
 {id:'uv-fono-vina',career:'fono',university:'Universidad de Valparaíso',short:'UV',campus:'Viña del Mar',length:'10 semestres',code:'19046',focus:'La malla relaciona salud y comunidad desde el primer semestre, junto con bases biológicas y del lenguaje.',examples:'Entornos comunitarios y de salud, lingüística y psicolingüística.',preferences:['comunidad'],source:'https://admision.uv.cl/carreras/fonoaudiologia'},
 {id:'uv-fono-felipe',career:'fono',university:'Universidad de Valparaíso',short:'UV',campus:'San Felipe',length:'10 semestres',code:'19044',focus:'La universidad publica el mismo plan de estudios para la carrera y un código de postulación distinto para esta sede.',examples:'Entornos comunitarios y de salud, lingüística y psicolingüística.',preferences:['comunidad'],source:'https://admision.uv.cl/carreras/fonoaudiologia'},
 {id:'uv-psicologia',career:'psicologia',university:'Universidad de Valparaíso',short:'UV',campus:'Valparaíso',length:'10 semestres',code:'19045',focus:'Tres años de formación básica y dos de formación profesional. El ciclo final permite elegir ámbitos de profundización.',examples:'Ámbitos clínico, educacional y socio-organizacional.',preferences:['menciones'],source:'https://admision.uv.cl/carreras/psicologia?view=article'},
 {id:'uv-derecho',career:'derecho',university:'Universidad de Valparaíso',short:'UV',campus:'Valparaíso',length:'10 semestres',code:'19030',focus:'La escuela declara foco en el criterio jurídico y en la actualización de la enseñanza frente a nuevos desafíos profesionales.',examples:'Licenciatura en Ciencias Jurídicas. El título de abogado lo otorga la Corte Suprema.',preferences:[],source:'https://admision.uv.cl/carreras/derecho'}
];

export const priorities = {
 '':'Explorar todos los enfoques',generalista:'Formación generalista',menciones:'Especializarme o profundizar',
 comunidad:'Trabajo con comunidades',proyectos:'Desarrollo de proyectos',datos:'Datos e inteligencia artificial',
 sistemas:'Sistemas y computación científica',taller:'Aprender en taller'
};

export const officialOffer='https://acceso.mineduc.cl/wp-content/uploads/2026/10/oferta-202730-10-26_compressed-1.pdf';

export function profileFrom(answers) {
 return axes.map(axis=>{
  const mean=type=>axis[type].reduce((sum,_,i)=>sum+answers[axis.id+'-'+type+'-'+i],0)/axis[type].length;
  const interest=mean('interest'),skill=mean('skill');
  return {id:axis.id,label:axis.label,interest,skill,score:.6*interest+.4*skill};
 }).sort((a,b)=>b.score-a.score);
}

export function careerMatches(profile) {
 const byId=new Map(profile.map(axis=>[axis.id,axis]));
 return careers.map(career=>{
  const main=byId.get(career.skills[0]);
  const supporting=career.skills.length>1?byId.get(career.skills[1]):main;
  return {...career,main,score:.8*main.score+.2*supporting.score};
 }).sort((a,b)=>b.score-a.score||a.name.localeCompare(b.name,'es-CL'));
}
