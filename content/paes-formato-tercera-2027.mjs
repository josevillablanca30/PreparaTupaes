// Ítems y estímulos originales de la tercera tanda para Admisión 2027.
const table=(caption,headers,rows)=>({type:'table',caption,headers,rows});
const sources=(caption,rows)=>({type:'sources',caption,rows});
function item(base,id,skill,visual,question,answer,choices,steps,evidence={}){
 return {base,id,skill,visual,question,answer,options:choices.map(choice=>choice[0]),
  errors:choices.map(choice=>choice[1]||''),steps,...evidence};
}

export const formatItems3=[
 item('M1:207','PF-M1-10','Representar',table('Asistencia a talleres',['Taller','Inscritos','Asistieron'],[['Grabado',32,24],['Cerámica',20,16],['Serigrafía',16,12]]),
  '¿En qué taller asistió la mayor proporción de sus inscritos?',1,[
   ['Grabado.','Tiene más asistentes en cantidad, pero también más inscritos.'],['Cerámica.'],
   ['Serigrafía.','Doce de dieciséis son tres cuartos, igual que en Grabado.'],
   ['En los tres talleres fue igual.','Cerámica supera el porcentaje de los otros dos.']
  ],['Divide la asistencia por la inscripción de cada taller.','Grabado y Serigrafía registran un 75 %.','En Cerámica, 16 de 20 equivalen a 80 %, la mayor proporción.']),
 item('M1:275','PF-M1-11','Modelar',table('Arriendo de bicicletas',['Plan','Inscripción','Cada hora'],[['A','$3.600','$700'],['B','$1.200','$1.300']]),
  '¿Cuál es la cantidad mínima de horas completas para que el plan A cueste menos que el plan B?',2,[
   ['3','Aún quedan $600 de diferencia a favor de B.'],['4','A las cuatro horas ambos planes cuestan lo mismo.'],['5'],['6','A ya cuesta menos a las cinco horas.']
  ],['El costo inicial de A es $2.400 mayor.','Cada hora reduce la diferencia en $600. Después de cuatro horas hay un empate.','La primera cantidad entera posterior al empate es 5.']),
 item('M1:276','PF-M1-12','Resolver problemas',table('Paneles para una pared de 3 m por 2 m',['Formato','Medidas','Precio unitario'],[['P','50 cm × 50 cm','$2.400'],['Q','100 cm × 50 cm','$4.500']]),
  'La pared se cubre con un solo formato, sin cortar paneles. ¿Cuánto se ahorra al elegir la opción de menor costo?',0,[
   ['$3.600'],['$2.100','Es la diferencia de precios unitarios. Cada formato cubre áreas distintas.'],
   ['$7.200','Un Q sustituye a dos P. Se ahorran $300 por cada Q.'],['$54.000','Es el costo de la opción Q, no el ahorro.']
  ],['Caben 6 × 4 paneles P o 3 × 4 paneles Q.','El costo es $57.600 en P y $54.000 en Q.','La diferencia total equivale a $3.600.']),
 item('M1:253','PF-M1-13','Argumentar',table('Preferencia por un horario',['Curso','Prefieren la mañana','Encuestados'],[['A',12,15],['B',12,30]]),
  'Un estudiante promedia los porcentajes de ambos cursos y dice que el 60 % del total prefiere la mañana. ¿Qué objeción corresponde a su procedimiento?',3,[
   ['Debió sumar los dos porcentajes.','Sumar porcentajes con bases distintas no entrega la proporción conjunta.'],
   ['Debió dividir por dos la cantidad de votos favorables.','Para el total se cuentan los 24 votos favorables.'],
   ['Debió considerar solo el porcentaje del curso más grande.','El curso más pequeño también aportó respuestas.'],
   ['Debió ponderar según la cantidad de encuestados de cada curso.']
  ],['Los porcentajes de A y B son 80 % y 40 %.','B tiene el doble de encuestados, por lo que su porcentaje pesa el doble en el total.','Hay 24 votos favorables de 45, aproximadamente el 53 %.']),
 item('M1:231','PF-M1-14','Modelar',table('Ancho de un chorro en función de la altura',['Altura (m)','Ancho (cm)'],[[0,9],[1,12],[2,13],[3,12],[4,9]]),
  'El ancho se representa por una función cuadrática. Según el modelo, ¿a qué altura, por encima de la altura del ancho máximo, el ancho es de 4 cm?',2,[
   ['3 m','En la tabla, a tres metros el ancho es 12 cm.'],['4 m','A cuatro metros el ancho es 9 cm.'],['5 m'],['11 m','Los 9 cm de diferencia entre anchos no representan una distancia vertical lineal.']
  ],['El vértice está en (2, 13). A un metro de esa altura el ancho baja 1 cm.','El modelo 13 − (h − 2)² exige que (h − 2)² sea 9 para que el ancho mida 4.','La solución por sobre el vértice es h = 2 + 3 = 5 m.']),

 item('M2:M2-076','PF-M2-10','Modelar',table('Valor de una máquina',['Años desde la compra','Valor (miles de pesos)'],[[0,'1.250'],[1,'1.000'],[2,800]]),
  'Si la máquina pierde el mismo porcentaje cada año, ¿cuántos años deben transcurrir para que su valor sea por primera vez inferior al 45 % del inicial?',2,[
   ['2','Al segundo año mantiene el 64 % del valor inicial.'],['3','El 51,2 % del tercer año todavía supera el límite.'],['4'],['5','La condición ya se cumple después de cuatro años.']
  ],['Cada año conserva el 80 % del valor del año anterior.','0,8³ es 0,512 y todavía supera 0,45.','0,8⁴ es 0,4096, así que la primera vez ocurre al cuarto año.']),
 item('M2:M2-065','PF-M2-11','Resolver problemas',table('Desnivel y avance horizontal de dos tramos',['Tramo','Desnivel','Avance horizontal'],[['P','3 m','4 m'],['Q','3 m','12 m']]),
  'Un indicador de inclinación corresponde al seno del ángulo que forma el tramo con la horizontal. ¿Cuál es el indicador de P?',0,[
   ['3/5'],['3/4','Es el cociente entre los catetos, la tangente.'],['4/5','Divide el cateto adyacente por la hipotenusa, el coseno.'],['3/12','Usa el avance horizontal de Q y no obtiene la hipotenusa de P.']
  ],['En P, el cateto opuesto mide 3 m y el adyacente 4 m.','La longitud del tramo es √(3² + 4²) = 5 m.','El seno divide el cateto opuesto por esa longitud, lo que da 3/5.']),
 item('M2:M2-074','PF-M2-12','Argumentar',table('Registros de temperatura',['Serie','Lecturas (°C)'],[['Original','168, 170, 172, 174'],['Corregida','171, 173, 175, 177']]),
  'Un técnico afirma que la desviación estándar aumentó por la calibración. ¿Qué argumento permite evaluar la afirmación?',1,[
   ['Es correcta, porque la media aumenta en 3 °C.','El aumento de la media no determina la dispersión.'],
   ['Es incorrecta, porque cada lectura queda a la misma distancia de la nueva media.'],
   ['Es correcta, porque aumenta la lectura máxima.','También aumenta la mínima. El máximo por sí solo no determina la dispersión.'],
   ['Es incorrecta, porque con cuatro datos la desviación siempre es igual.','Cuatro valores pueden estar muy juntos o separados.']
  ],['Todas las lecturas aumentan 3 °C.','La media aumenta 3 °C, por lo que ninguna distancia a la media cambia.','La desviación estándar depende de esas distancias y se mantiene.']),
 item('M2:M2-050','PF-M2-13','Argumentar',null,
  'El área de un rectángulo es 48 cm². Se puede determinar su perímetro si se sabe que:\n\n(1) Uno de sus lados mide 6 cm.\n(2) Su lado mayor mide 2 cm más que el menor.',3,[
   ['(1) por sí sola','También basta usar (2) junto con el área.'],['(2) por sí sola','Con el área y un lado también se obtiene el otro.'],
   ['Ambas juntas, (1) y (2)','Cada condición permite fijar los lados sin usar la otra.'],['Cada una por sí sola, (1) o (2)'],
   ['Se requiere información adicional','En cada caso se obtienen las dos dimensiones.']
  ],['Con (1), el otro lado mide 48/6 = 8 cm.','Con (2), la ecuación x(x + 2) = 48 tiene una única solución positiva, x = 6.','Cada condición determina lados de 6 y 8 cm, así que el perímetro es 28 cm en ambos casos.']),
 item('M2:M2-061','PF-M2-14','Representar',{type:'line',caption:'Altura del flotador (cm) según el tiempo (s)',labels:['0','3','6','9','12'],values:[40,55,40,25,40]},
  'Si el gráfico muestra un ciclo completo de un movimiento periódico, ¿en qué instante ocurre el primer mínimo después de t = 12 s?',3,[
   ['15 s','A los tres segundos de cada ciclo ocurre el máximo.'],['18 s','Seis segundos después de reiniciar, la altura vuelve al valor central.'],
   ['24 s','Al terminar el segundo ciclo la altura corresponde a la inicial.'],['21 s']
  ],['El período es de 12 segundos.','El gráfico muestra el primer mínimo a los 9 segundos.','El mínimo siguiente se obtiene sumando un período, en t = 21 s.'])
];

formatItems3.push(
 item('Ciencias:SCI-012','PF-SCI-19','Planificar y conducir una investigación',
  table('Semillas del mismo lote',['Montaje','Luz diaria','Agua diaria','Semillas'],[['A','4 h','10 mL',25],['B','8 h','10 mL',25],['C','8 h','20 mL',25],['D','4 h','20 mL',50]]),
  'Con las demás condiciones iguales, ¿qué par permite aislar el efecto del agua sobre la proporción de semillas germinadas?',2,[
   ['A y B','El agua se mantiene igual. Solo cambia la luz.'],['A y D','Cambian el agua y el número de semillas.'],['B y C'],['C y D','No cambia el agua. Cambian la luz y el número de semillas.']
  ],['El volumen de agua tiene que ser distinto.','La duración de la luz y el número de semillas deben mantenerse iguales.','En B y C solo cambia el volumen diario de agua, de 10 a 20 mL.']),
 item('Ciencias:SCI-017','PF-SCI-20','Procesar y analizar evidencia',
  table('Caída de dos esferas de igual masa',['Tiempo (s)','Velocidad de P (m/s)','Velocidad de Q (m/s)'],[[0,0,4],[1,10,14],[2,20,24]]),
  '¿Qué comparación de las magnitudes de las fuerzas netas se sustenta en las mediciones?',0,[
   ['Son iguales porque las masas coinciden y las velocidades aumentan lo mismo en cada segundo.'],
   ['La de Q es mayor porque tiene mayor velocidad en cada instante.','La fuerza neta depende de la aceleración. La velocidad inicial de Q ya era mayor.'],
   ['La de P es mayor porque su velocidad se duplica entre los segundos 1 y 2.','La aceleración usa la diferencia de velocidades, no su cociente.'],
   ['Son distintas porque las velocidades difieren siempre en 4 m/s.','Que la diferencia sea constante indica que las velocidades cambian a la misma tasa.']
  ],['Compara los cambios de velocidad en un mismo intervalo.','Ambas velocidades aumentan 10 m/s cada segundo, así que las aceleraciones tienen igual magnitud.','Por la segunda ley de Newton, masas y aceleraciones iguales implican fuerzas netas de igual magnitud.']),
 item('Ciencias:SCI-035','PF-SCI-21','Procesar y analizar evidencia',
  table('Disoluciones de sal',['Vaso','Volumen (mL)','Masa de sal disuelta (g)'],[['P',100,4],['Q',200,7],['R',500,15]]),
  '¿Qué orden presenta las disoluciones de mayor a menor concentración en masa por volumen?',1,[
   ['R, Q, P.','Ordena por masa total, sin considerar los distintos volúmenes.'],['P, Q, R.'],
   ['Q, P, R.','Q tiene más masa, pero contiene el doble de volumen que P.'],['R, P, Q.','Una vez igualado el volumen de comparación, R queda al final.']
  ],['Expresa la masa de sal en un volumen común de 100 mL.','P equivale a 4 g, Q a 3,5 g y R a 3 g por cada 100 mL.','El orden descendente es P, Q, R.']),
 item('Ciencias:SCI-122','PF-SCI-22','Evaluar',
  sources('Ensayo con esquejes y dos colores de luz (datos simulados)',[['Diseño','Se asignaron al azar 15 esquejes a luz roja y 15 a luz azul. Ambos grupos recibieron la misma cantidad diaria de luz y agua.'],['Registro','La masa seca se midió una sola vez, al día 21. Los promedios fueron 2,8 g con luz roja y 2,1 g con luz azul.']]),
  'Se afirma que el grupo con luz roja creció más rápido en cada una de las tres semanas. ¿Cuál es la principal limitación de esa conclusión?',3,[
   ['La masa seca solo puede medirse si los grupos reciben distinta cantidad de agua.','Igualar el agua facilita la comparación. La masa seca se mide después de retirar el agua del tejido.'],
   ['Los promedios requieren distinta cantidad de esquejes en cada grupo.','Los promedios se pueden calcular para grupos del mismo tamaño.'],
   ['Cada color debía entregar una cantidad diaria distinta de luz.','Eso introduciría otro factor junto con el color.'],
   ['Se desconoce cuánto cambió la masa seca en cada semana.']
  ],['La afirmación se refiere a cambios semanales.','El diseño registra únicamente el resultado final.','Distintos ritmos semanales pueden terminar con la misma diferencia final. Para distinguirlos hacen falta mediciones intermedias.']),
 item('Ciencias:SCI-097','PF-SCI-23','Evaluar',
  table('Intensidad luminosa medida en tres filtros',['Filtro','Antes (unidades)','Después (unidades)'],[['P',80,40],['Q',120,60],['R',100,40]]),
  'Una estudiante sostiene que P y R transmiten la misma proporción de luz porque ambos dejan pasar 40 unidades. ¿Cuál es una evaluación correcta?',1,[
   ['Es correcta, porque las intensidades transmitidas son iguales.','La cantidad final coincide, pero las intensidades incidentes son distintas.'],
   ['Es incorrecta, porque P transmite el 50 % y R el 40 %.'],
   ['Es incorrecta, porque P transmite un 40 % y R un 60 %.','Hay que dividir cada intensidad final por su propia intensidad inicial.'],
   ['Es correcta, porque ninguno transmite más de la mitad.','Estar bajo un mismo límite no significa tener el mismo porcentaje.']
  ],['La fracción transmitida se obtiene dividiendo la intensidad final por la inicial.','Para P resulta 40/80 y para R 40/100.','P transmite 50 % y R 40 %, aunque la intensidad final coincida.']),
 item('Ciencias:SCI-114','PF-SCI-24','Planificar y conducir una investigación',
  table('Ensayos de disolución de un sólido',['Ensayo','Temperatura','Agitación','Trozos'],[['A','20 °C','No','Grandes'],['B','40 °C','No','Grandes'],['C','40 °C','Sí','Pequeños'],['D','20 °C','Sí','Pequeños']]),
  'Solo se dispone de trozos grandes. ¿Qué par permite estudiar el efecto de la temperatura sobre el tiempo de disolución?',0,[
   ['A y B'],['A y D','Tienen igual temperatura y cambian dos factores.'],['B y C','Tienen igual temperatura y cambian agitación y tamaño.'],['C y D','Aíslan la temperatura, pero requieren los trozos pequeños.']
  ],['Usa solo montajes con trozos grandes.','A y B mantienen constante el tamaño y la ausencia de agitación.','La temperatura es la única diferencia entre los montajes A y B.']),
 item('Ciencias:SCI-145','PF-SCI-25','Observar y plantear preguntas',
  table('Cuadrantes costeros (datos simulados)',['Cuadrante','Horas de sol al día','Cobertura vegetal'],[[1,3,'65 %'],[2,3,'61 %'],[3,7,'35 %'],[4,7,'33 %']]),
  '¿Cuál de las siguientes preguntas surge de la relación registrada y se puede investigar con nuevos cuadrantes?',3,[
   ['¿Qué planta produce más semillas al año?','El registro compara cobertura y no distingue semillas ni especies.'],
   ['¿A qué hora comenzó a iluminarse cada cuadrante?','Se registró la duración total, que es la variable comparada.'],
   ['¿Cómo influye la profundidad del mar en la luz de cada cuadrante?','El registro no relaciona profundidad marina con exposición.'],
   ['¿Se mantiene la diferencia de cobertura entre lugares con tres y siete horas de sol si tienen el mismo tipo de suelo?']
  ],['Los cuadrantes con menos horas de sol registran mayor cobertura en la muestra.','El suelo puede variar entre cuadrantes y no aparece en los datos.','Es posible comprobar si el patrón se repite con nuevos cuadrantes de suelo equivalente.']),
 item('Ciencias:SCI-148','PF-SCI-26','Procesar y analizar evidencia',
  table('Nivel sonoro medido a igual distancia',['Parlante','Frecuencia','Sin barrera','Con barrera'],[['A','250 Hz','72 dB','60 dB'],['B','500 Hz','70 dB','55 dB'],['C','750 Hz','75 dB','62 dB']]),
  '¿En cuál ensayo se registró la mayor reducción del nivel sonoro al instalar la barrera?',2,[
   ['En A.','El nivel bajó 12 dB.'],['En C.','C partió con el mayor nivel, pero solo disminuyó 13 dB.'],['En B.'],['Fue igual en A y C.','Las reducciones difieren en 1 dB.']
  ],['Resta para cada parlante el nivel con barrera al nivel sin barrera.','Para A, B y C se obtienen 12, 15 y 13 dB.','La mayor reducción se registró en B, con 15 dB.']),
 item('Ciencias:SCI-155','PF-SCI-27','Evaluar',
  table('Masas de dos montajes con un sólido y una disolución',['Recipiente','Masa inicial','Masa final'],[['Abierto','152,0 g','149,4 g'],['Cerrado','151,8 g','151,8 g']]),
  'En ambos recipientes aparecieron burbujas durante la reacción. ¿Qué explicación es compatible con los registros?',1,[
   ['Se formó gas solo en el recipiente abierto.','El burbujeo se observó en los dos montajes.'],['Parte del gas pudo salir del recipiente abierto y dejar de contarse en la medición.'],
   ['Parte de la materia se destruyó en el recipiente abierto.','Una pérdida de masa medida es compatible con salida de materia del sistema.'],
   ['En el recipiente cerrado la reacción se detuvo antes de generar gas.','La masa constante es compatible con la formación de gas que queda en el recipiente.']
  ],['El burbujeo indica presencia de gas en ambos casos.','En el sistema cerrado el material que se transforma permanece dentro.','En el abierto, parte del gas puede escapar y su masa queda fuera de la medición final.']),

 item('Historia:HIS-012','PF-HIS-10','Análisis de fuentes de información',
  sources('Registros de una comuna chilena de fines del siglo XIX (recreaciones didácticas)',[['Informe municipal','Se abrieron calles junto al mercado. Las últimas cuadras todavía solicitan cañerías.'],['Carta de residentes','Las nuevas calles acortan la ida al mercado. Nuestro sector todavía compra agua a repartidores.']]),
  '¿Qué interpretación se apoya en ambos documentos?',2,[
   ['Las nuevas calles llevaron agua a todo el sector.','El acceso al agua sigue pendiente en ambas fuentes.'],['Los vecinos se oponían a que se abrieran calles.','La carta reconoce un trayecto más corto al mercado.'],
   ['La conexión vial mejoró antes de completarse el acceso al agua.'],['El mercado se construyó tras instalar agua en todas las cuadras.','Los documentos no indican cuándo se construyó el mercado ni cobertura completa.']
  ],['El informe menciona nuevas calles y cañerías pendientes.','La carta confirma que el trayecto mejoró y que aún se compra agua.','La expansión vial y la del servicio de agua avanzaron a ritmos distintos.']),
 item('Historia:HIS-049','PF-HIS-11','Pensamiento temporal y espacial',
  table('Usos de dos sectores urbanos chilenos (reconstrucción didáctica)',['Año','Sector de la estación','Sector del río'],[[1890,'Bodegas y carga','Huertos'],[1920,'Bodegas, comercio y viviendas','Talleres y viviendas'],[1950,'Terminal y comercio','Barrios residenciales y talleres']]),
  '¿Qué transformación queda documentada al comparar los registros?',0,[
   ['Entre 1890 y 1920 se incorporaron viviendas en ambos sectores.'],['El sector del río fue residencial desde 1890.','En 1890 se registran huertos, sin viviendas.'],
   ['El comercio apareció primero junto al río.','Se documenta comercio en la estación, no junto al río.'],['Los talleres del sector del río desaparecieron antes de 1950.','El registro de 1950 todavía menciona talleres.']
  ],['En el primer registro no aparecen viviendas en ninguno de los sectores.','En 1920 se registran viviendas tanto en la estación como en el río.','La incorporación de viviendas en ambos sectores se establece al comparar 1890 con 1920.']),
 item('Historia:HIS-036','PF-HIS-12','Pensamiento crítico',
  sources('Debate en un concejo municipal (situación simulada)',[['Propuesta','Se usará un terreno municipal para una feria. Los planos de acceso serán públicos una vez firmado el contrato.'],['Observación vecinal','Queremos revisar los planos y aportar antecedentes de tránsito antes de que el concejo vote.']]),
  '¿Qué medida responde directamente a la observación y mantiene la decisión en manos del concejo?',1,[
   ['Abrir un registro de reclamos después de la votación.','Los antecedentes llegarían cuando la decisión ya estuviera tomada.'],
   ['Publicar los planos y abrir un plazo de observaciones antes de votar.'],
   ['Delegar la votación en representantes de los barrios.','Eso cambia quién decide, aunque podría ampliar la participación.'],
   ['Dar a conocer el monto del contrato antes de votar.','El monto no permite revisar accesos ni evaluar el tránsito.']
  ],['La propuesta deja la publicación para después de firmar.','Los vecinos quieren revisar accesos y participar antes de la votación.','Con planos y observaciones previas, el concejo conserva la decisión y cuenta con los antecedentes solicitados.']),
 item('Historia:HIS-022','PF-HIS-13','Análisis de fuentes de información',
  sources('Debate sobre horarios de una fábrica chilena a comienzos del siglo XX (recreaciones didácticas)',[['Aviso de administración','Un horario común para los turnos evitaría pausas al recibir y despachar pedidos.'],['Petitorio de trabajadoras','El último carro a nuestras poblaciones sale antes del cierre previsto en el nuevo horario.']]),
  '¿En qué se distinguen los criterios de ambas fuentes?',3,[
   ['La administración prioriza el transporte y las trabajadoras los despachos.','Los criterios aparecen al revés en los documentos.'],
   ['La administración busca cerrar la fábrica y las trabajadoras alargar los turnos.','Ambas discuten cómo organizar el horario. Ninguna pide cerrar la fábrica.'],
   ['Ambas justifican el horario por el costo de los pedidos.','En el petitorio el criterio es el transporte. No se entregan costos.'],
   ['La administración prioriza la continuidad de las operaciones y las trabajadoras consideran el regreso a sus hogares.']
  ],['El aviso alude a la recepción y el despacho de pedidos.','El petitorio describe el horario del transporte disponible.','Las fuentes aluden a la misma decisión desde dos necesidades distintas.']),
 item('Historia:HIS-051','PF-HIS-14','Pensamiento crítico',
  sources('Proyecto de un camino chileno en el siglo XIX (recreaciones didácticas)',[['Acta de autoridades','Se aprobó financiar el camino para aumentar el tráfico comercial y reducir el tiempo de viaje.'],['Correspondencia local','Tres peticiones solicitan que el trazado permita mantener el acceso al agua de los predios que cruza.']]),
  '¿Cuál pregunta histórica requiere considerar ambas fuentes en conjunto?',2,[
   ['¿Cuántos años tardó la obra?','Ningún fragmento da una fecha de término.'],['¿Cuántas autoridades votaron a favor?','La pregunta se dirige al acta y el fragmento no da esa cantidad.'],
   ['¿Cómo se relacionaron los objetivos económicos de la obra con las preocupaciones de los habitantes por el trazado?'],
   ['¿Desde qué localidades se enviaron las peticiones?','La correspondencia no identifica las localidades y el acta tampoco.']
  ],['El acta identifica las razones económicas para construir el camino.','La correspondencia muestra una preocupación de los habitantes afectados por el trazado.','El cruce de ambas fuentes vincula los objetivos de la obra con sus implicancias en el territorio.'])
);

export const formatPassage3={
 id:'PF-T03',type:'No literario',title:'Cuando un dato cambia de escala',
 paragraphs:[
  'En una biblioteca de barrio, el informe mensual indicaba que las visitas de los sábados habían aumentado. La noticia parecía fácil de celebrar, hasta que una encargada preguntó qué se estaba contando. El sensor de la entrada registraba cada paso hacia el interior. Quien salía a contestar el teléfono y volvía a entrar sumaba dos veces. Una niña que se quedaba toda una tarde leyendo y un repartidor que dejaba una caja contaban una vez cada uno.',
  'La encargada no propuso retirar el sensor. Sus registros eran útiles para decidir cuándo convenía tener a más personas en el mesón. Para preguntarse si la biblioteca estaba llegando a lectores nuevos, en cambio, sugirió comparar las primeras inscripciones de cada mes. Incluso ese segundo registro tenía un límite: dejaba fuera a quienes llegaban por primera vez y leían ahí sin sacar un libro.',
  'Un voluntario quiso resumir ambos conjuntos en una cifra. La propuesta era atractiva porque simplificaba el informe, pero la encargada pidió probarla con dos sábados imaginarios. En uno entraban muchas veces las mismas personas durante una feria del libro. En el otro llegaban pocas personas, casi todas nuevas en el barrio. Si ambos sábados obtenían un valor parecido, ¿qué decisión se podía tomar a partir de ese total?',
  'El equipo terminó mostrando las entradas y las primeras inscripciones en líneas separadas. Junto a cada una anotó la pregunta que podía ayudar a responder. En un tercer recuadro dejó constancia de quienes podían faltar en los registros y acordó observar algunas jornadas sin contar dos veces las reentradas. La idea era revisar qué tan grande era ese desfase antes de cambiar el horario de atención.',
  'A veces se exige que cada indicador entregue una respuesta definitiva. Lo que hizo la biblioteca fue más modesto. Antes de discutir si una cifra era alta o baja, aclaró qué decisiones podían apoyarse en ella. Así evitó exigirle a un dato sobre el paso por una puerta que describiera toda la relación de un barrio con sus libros.'
 ]
};

function reading(base,id,skill,question,answer,choices,steps,paragraph,quote){
 return item('Lectura:'+base,id,skill,null,question,answer,choices,steps,{passageId:formatPassage3.id,paragraph,quote});
}

formatItems3.push(
 reading('LEC-001','PF-LEC-19','Localizar','Según el primer párrafo, ¿qué registraba el sensor?',1,[
  ['El número de personas diferentes que visitaban la biblioteca.','Una persona podía aparecer más de una vez.'],
  ['Cada cruce de la puerta hacia el interior.'],['El tiempo que las personas permanecían en la biblioteca.','Las entradas breves y largas reciben el mismo registro.'],
  ['El número de primeras inscripciones.','Para las inscripciones se usaba otro registro.']
 ],['Busca cómo se describe el sensor al principio.','Registra los pasos hacia el interior.','La segunda entrada de la misma persona también suma un registro.'],0,'cada paso hacia el interior'),
 reading('LEC-029','PF-LEC-20','Interpretar','¿Para qué se menciona a la niña y al repartidor en el primer párrafo?',3,[
  ['Para identificar los grupos que más visitaban la biblioteca.','Los personajes ejemplifican dos visitas. No indican cuál grupo era más numeroso.'],
  ['Para identificar a dos visitantes que se inscribieron.','El texto no registra una inscripción de los personajes.'],
  ['Para recomendar un registro más frecuente de las visitas largas.','El ejemplo muestra un límite. No propone registrar varias veces las visitas largas.'],
  ['Para mostrar que actividades distintas pueden producir el mismo registro.']
 ],['Compara las actividades de ambas personas.','Una se quedó leyendo y la otra fue a entregar una caja.','Las dos suman exactamente una entrada y el sensor no distingue la actividad realizada.'],0,'contaban una vez cada uno'),
 reading('LEC-009','PF-LEC-21','Interpretar','¿Qué función cumple el segundo párrafo en el desarrollo de la explicación?',2,[
  ['Identifica la causa de que aumentaran las visitas de los sábados.','Explica usos de los registros sin determinar causas del aumento.'],
  ['Presenta un registro que identifica a todos los lectores nuevos.','Algunos lectores nuevos quedan fuera si leen sin inscribirse.'],
  ['Distingue los usos de dos registros y reconoce un límite del segundo.'],
  ['Anticipa que el sensor dejará de usarse.','La encargada sigue considerando sus datos para organizar la atención.']
 ],['El sensor sirve para organizar personal de atención.','Las primeras inscripciones ayudan a acercarse al número de lectores nuevos.','El párrafo distingue ambas funciones y reconoce que un lector nuevo puede quedar sin inscripción.'],1,'Incluso ese segundo registro tenía un límite'),
 reading('LEC-085','PF-LEC-22','Evaluar','¿Qué afirmación podría comprobar el equipo directamente con el sensor descrito?',0,[
  ['El sábado se registraron más entradas que el viernes.'],['El sábado más personas leyeron dentro de la biblioteca.','El sensor no registra las actividades dentro del edificio.'],
  ['El sábado fue mayor la proporción de lectores nuevos.','No identifica a las personas ni distingue las nuevas de las habituales.'],
  ['El sábado las visitas fueron más largas en promedio.','El dispositivo registra entradas, sin información de duración.']
 ],['Identifica qué acción registra el dispositivo.','El sensor cuenta pasos hacia el interior, sin indicar qué hace cada visitante.','Se puede comparar directamente el número de entradas registradas en dos días.'],0,'El sensor de la entrada registraba cada paso hacia el interior'),
 reading('LEC-004','PF-LEC-23','Interpretar','¿Por qué la encargada compara dos sábados imaginarios?',1,[
  ['Para calcular cuál habría registrado más primeras inscripciones.','La comparación no entrega valores suficientes para calcular inscripciones.'],
  ['Para mostrar que un total parecido puede ocultar situaciones distintas.'],
  ['Para defender que no se midan las entradas durante una feria.','Se objeta combinar indicadores, sin proponer que se dejen de medir durante ferias.'],
  ['Para demostrar que recibir lectores nuevos depende de realizar ferias.','Dos ejemplos hipotéticos no demuestran una relación causal.']
 ],['Un sábado concentra reentradas y el otro visitas de personas recién llegadas.','Ambos podrían generar una cifra combinada parecida.','El ejemplo muestra que el total puede ocultar la información necesaria para decidir.'],2,'Si ambos sábados obtenían un valor parecido'),
 reading('LEC-005','PF-LEC-24','Evaluar','¿Qué título alternativo recoge mejor el planteamiento del texto?',3,[
  ['El abandono de los sensores en bibliotecas','La biblioteca sigue usando el registro de entradas.'],
  ['El sábado en que aumentó la lectura en sala','El aumento de entradas no permite establecer por sí solo que hubo más lectura.'],
  ['Cómo combinar dos mediciones en una sola cifra','La opción de unificar el dato se presenta y luego se descarta.'],
  ['Qué puede decir un registro y qué decisiones permite tomar']
 ],['El problema inicial consiste en interpretar un aumento registrado.','El equipo asocia cada indicador con una pregunta y registra sus límites.','El título que mejor abarca el texto une qué se mide con el uso que se puede dar al dato.'],4,'qué decisiones podían apoyarse en ella'),
 reading('LEC-001','PF-LEC-25','Localizar','¿Qué acordó hacer el equipo antes de cambiar el horario?',2,[
  ['Reemplazar el sensor por un registro de ventas.','El texto no menciona un registro de ventas ni el reemplazo del sensor.'],
  ['Contar todas las entradas como primeras inscripciones.','El equipo mantiene ambos registros separados.'],['Observar jornadas evitando contar dos veces las reentradas.'],
  ['Impedir las salidas durante una feria.','La feria aparece en un caso imaginario y esa restricción nunca se acuerda.']
 ],['Ubica el acuerdo que aparece luego de separar las dos cifras.','El equipo decide observar jornadas evitando duplicar reentradas.','Esa observación ayuda a estimar el desfase antes de cambiar el horario.'],3,'acordó observar algunas jornadas sin contar dos veces las reentradas'),
 reading('LEC-029','PF-LEC-26','Interpretar','¿Qué significa en el texto que lo hecho por la biblioteca fuera «más modesto»?',0,[
  ['Delimitó el alcance de cada indicador y dejó abiertas preguntas que exigían más evidencia.'],
  ['Optó por presentar cifras más bajas para reducir las expectativas.','No se corrigen cifras para bajarlas. Se precisan sus usos.'],
  ['Dejó de elaborar informes para evitar conclusiones equivocadas.','El informe se conserva con mediciones separadas.'],
  ['Escogió cualquier indicador para cambiar el horario de inmediato.','El cambio de horario quedó pendiente hasta una observación posterior.']
 ],['El cierre contrapone una respuesta definitiva con precisar qué indica cada cifra.','El equipo conserva los datos y acuerda seguir observando.','La modestia está en acotar las conclusiones al alcance de la evidencia.'],4,'Lo que hizo la biblioteca fue más modesto'),
 reading('LEC-085','PF-LEC-27','Evaluar','¿Qué dato sería más útil para estimar cuántos lectores nuevos quedan fuera del registro de inscripciones?',1,[
  ['El total de entradas del mes anterior.','Ese total incluye reentradas y no distingue a quienes fueron por primera vez.'],
  ['El número de personas que van por primera vez, leen en sala y se van sin inscribirse.'],
  ['El número de personas que trabajan en el mesón los sábados.','Eso permite evaluar dotación, sin identificar lectores nuevos no inscritos.'],
  ['El número de préstamos que solicitan quienes ya estaban inscritos.','Registra a un grupo diferente del que interesa estimar.']
 ],['Identifica qué persona puede pasar inadvertida para el registro.','Debe ser su primera visita, leer en la sala y no inscribirse.','El dato que cuenta directamente a ese grupo permite estimar la omisión.'],1,'quienes llegaban por primera vez y leían ahí sin sacar un libro')
);
