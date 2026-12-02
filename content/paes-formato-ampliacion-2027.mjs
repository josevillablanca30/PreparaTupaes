// Nuevos estímulos propios. Las fuentes simuladas se identifican en pantalla.
const tabla=(caption,headers,rows)=>({type:'table',caption,headers,rows});
const fuentes=(caption,rows)=>({type:'sources',caption,rows});
function caso(base,id,skill,visual,question,correct,alternatives,steps,position,extra={}){
 const options=alternatives.map(([option])=>option);
 const errors=alternatives.map(([,error])=>error);
 options.splice(position,0,correct);
 errors.splice(position,0,'');
 return {base,id,skill,visual,question,options,answer:position,steps,errors,...extra};
}
export const formatItems2=[
 caso('M1:257','PF-M1-05','Representar',{
  type:'box',caption:'Duración de los trayectos en minutos',labels:['Ruta A','Ruta B'],
  summaries:[[10,15,25,30,50],[5,10,25,35,45]]
 },'Según los diagramas, ¿en cuál de las rutas el 50 % central de los tiempos de viaje se concentra en un intervalo menor?',
  'En la ruta A, porque su rango intercuartílico es de 15 minutos.',[
   ['En la ruta B, porque contiene el tiempo mínimo más bajo.','El mínimo está en el extremo del bigote. No determina cuánto mide la caja.'],
   ['En ambas, porque tienen la misma mediana.','La mediana coincide, pero las cajas tienen anchos distintos.'],
   ['En ambas, porque tienen el mismo rango total.','El rango total considera los extremos. Aquí se pide comparar el 50 % central.']
  ],['El 50 % central queda entre los extremos de cada caja.','En A los cuartiles son 15 y 30, y en B son 10 y 35.','Al restar, los rangos intercuartílicos son 15 y 25 minutos. La ruta A tiene el intervalo más corto.'],2),
 caso('M1:275','PF-M1-06','Modelar',
  tabla('Cobro por afilar cuchillos de una misma medida',['Cantidad','Cobro total'],[['3','$5.900'],['7','$9.100']]),
  'El cobro total tiene un costo fijo por pedido y un mismo precio por cada cuchillo. ¿Cuál es el costo fijo?',
  '$3.500',[
   ['$800','Es lo que aumenta el cobro por cada cuchillo adicional.'],
   ['$3.200','Es la diferencia entre los dos pedidos, que tienen cuatro cuchillos de diferencia.'],
   ['$5.900','Es el cobro de un pedido de tres cuchillos y ya los incluye.']
  ],['De 3 a 7 hay 4 cuchillos adicionales por $3.200.','Cada cuchillo cuesta $800. Los tres del primer pedido representan $2.400.','Al quitar el costo de los tres cuchillos de $5.900 queda un costo fijo de $3.500.'],1),
 caso('M1:248','PF-M1-07','Resolver problemas',
  tabla('Medidas del letrero en un plano',['Tramo','Longitud en el plano'],[['Horizontal','6 cm'],['Vertical','2,5 cm']]),
  'La escala del plano es 1:20. ¿Cuántos metros de perfil se necesitan para enmarcar todo el letrero rectangular, sin sobrantes?',
  '3,4 m',[
   ['1,7 m','Esa es la suma de un lado de cada tipo. Falta repetir ambos para cerrar el marco.'],
   ['0,34 m','Esa conversión equivale a dividir los centímetros por mil y no por cien.'],
   ['34 m','La escala entrega 340 centímetros para el perímetro, que son 3,4 metros.']
  ],['El perímetro en el plano es 2(6 + 2,5) = 17 cm.','Cada centímetro del plano representa 20 cm reales, de modo que el perímetro real es 340 cm.','Como 100 cm equivalen a 1 m, se necesitan 3,4 m de perfil.'],3),
 caso('M1:262','PF-M1-08','Argumentar',
  tabla('Uso de dos servicios en una biblioteca',['Grupo','Personas'],[['Solo préstamos','14'],['Solo sala de estudio','9'],['Ambos servicios','5'],['Ninguno','12']]),
  'Se elige al azar a una de las personas de la tabla. Un estudiante afirma que la probabilidad de que use préstamos o sala de estudio es 33/40. ¿Qué explica el error?',
  'Contó dos veces a las cinco personas que usan ambos servicios.',[
   ['Sumó a quienes no usan ninguno de los servicios.','El error está entre quienes sí usan servicios. El grupo de 12 solo entra en el total.'],
   ['Contó en el total a quienes no usan servicios.','Las 40 personas pueden salir. El denominador de 40 es correcto.'],
   ['Sumó a quienes usan solo uno de los servicios.','Los dos grupos que usan exactamente un servicio sí pertenecen al evento.']
  ],['El total de personas es 14 + 9 + 5 + 12 = 40.','Usar uno u otro servicio incluye a 14 + 9 + 5 = 28 personas.','Sumar 19 usuarios de préstamos y 14 de sala produce 33 porque los cinco de la intersección se cuentan dos veces.'],0),
 caso('M1:231','PF-M1-09','Modelar',
  tabla('Ingresos por entradas de una actividad',['Entradas vendidas','Ingreso (miles de pesos)'],[['0','0'],['20','120'],['40','160'],['60','120'],['80','0']]),
  'Si el ingreso se modela mediante una función cuadrática, ¿cuál de las siguientes expresiones lo representa para x entradas vendidas?',
  '160 − 0,1(x − 40)²',[
   ['160 + 0,1(x − 40)²','Ese modelo da un mínimo en 40 entradas, pero la tabla muestra un máximo.'],
   ['160 − 0,1(x + 40)²','El vértice quedaría en x = −40. En la tabla el máximo ocurre con 40 entradas.'],
   ['120 − 0,1(x − 40)²','El ingreso para 40 entradas sería 120, pero la tabla da 160.']
  ],['A ambos lados de 40 entradas hay ingresos iguales para distancias iguales.','La expresión debe alcanzar el máximo de 160 en x = 40.','Al evaluar x = 20 en 160 − 0,1(x − 40)² se obtiene 120. El modelo también reproduce los valores de los extremos.'],1),

 caso('M2:M2-076','PF-M2-05','Modelar',
  tabla('Saldo después de un depósito inicial de $320.000',['Mes','Cuenta A','Cuenta B'],[['1','$329.600','$328.000'],['2','$339.200','$336.200']]),
  'Una cuenta aplica interés simple y la otra aplica interés compuesto. Si ambas mantienen su forma de cálculo y la misma tasa mensual propia, ¿cuál es el saldo en la cuenta B al terminar el tercer mes?',
  '$344.605',[
   ['$344.000','Suma $8.000 cada mes como si el interés de B fuera simple.'],
   ['$344.200','Mantiene fijo el interés del primer mes en $8.000.'],
   ['$348.800','Extiende el aporte fijo de $9.600 de A, aunque se pregunta por B.']
  ],['En A el aumento es fijo. En B sube de $8.000 a $8.200.','En B, $328.000/$320.000 = 1,025. El segundo mes confirma el mismo factor.','Al multiplicar $336.200 por 1,025 se obtiene $344.605.'],0),
 caso('M2:M2-065','PF-M2-06','Resolver problemas',
  tabla('Mediciones desde dos puntos sobre suelo horizontal',['Punto','Distancia al pie del mástil','Tangente del ángulo de elevación'],[['P','12 m','3/4'],['Q','Distancia por determinar','1/2']]),
  'En ambos puntos, el ángulo se mide desde el suelo hasta la punta de un mástil vertical. ¿A qué distancia de su pie está Q?',
  '18 m',[
   ['6 m','Multiplica un largo por 1/2, aunque para encontrar el cateto adyacente se divide por la tangente.'],
   ['9 m','Es la altura del mástil, no la distancia desde Q.'],
   ['24 m','Usa los 12 m de P como altura en el segundo triángulo.']
  ],['La tangente relaciona altura con distancia horizontal al mástil.','En P se cumple altura/12 = 3/4. La altura es 9 m.','En Q, 9/distancia = 1/2, de modo que la distancia es 18 m.'],2),
 caso('M2:M2-074','PF-M2-07','Argumentar',
  tabla('Resultados de dos equipos en cinco pruebas',['Equipo','Prueba 1','Prueba 2','Prueba 3','Prueba 4','Prueba 5'],[['A','8','9','10','11','12'],['B','7','10','10','10','13']]),
  'Ambos equipos promedian 10 puntos. Para comparar se usa la desviación estándar poblacional. ¿Cuál afirmación sobre esa desviación se justifica?',
  'La de B es mayor, porque la suma de los cuadrados de sus distancias a la media es mayor.',[
   ['La de A es mayor, porque cuatro de sus puntajes difieren de la media.','Contar puntajes distintos ignora cuánto se apartan de la media.'],
   ['Son iguales, porque las dos medias valen 10.','La media mide el centro. La desviación mide la dispersión respecto de ese centro.'],
   ['Son iguales, porque en ambos equipos la suma de las desviaciones con signo es cero.','La desviación estándar usa cuadrados para evitar que los signos se cancelen.']
  ],['En A, las distancias con signo a 10 son −2, −1, 0, 1 y 2. Sus cuadrados suman 10.','En B, son −3, 0, 0, 0 y 3. Sus cuadrados suman 18.','Con la misma cantidad de datos, dividir y sacar raíz conserva el orden. B tiene mayor desviación estándar.'],3),
 caso('M2:M2-050','PF-M2-08','Argumentar',null,
  'Una máquina produce una cantidad entera positiva n de piezas en cada tanda. Es posible determinar n si se sabe que:\n\n(1) n es múltiplo de 4.\n(2) 9 < n < 14.',
  'Ambas juntas, (1) y (2)',[
   ['(1) por sí sola','Cumplen muchos valores, por ejemplo 4, 8 y 12.'],
   ['(2) por sí sola','Hay cuatro enteros en el intervalo: 10, 11, 12 y 13.'],
   ['Cada una por sí sola, (1) o (2)','Cada condición deja más de una posibilidad cuando se usa por separado.'],
   ['Se requiere información adicional','Al intersectar las condiciones se obtiene solo el número 12.']
  ],['La primera condición permite cualquier múltiplo positivo de 4.','La segunda restringe a 10, 11, 12 o 13.','De esos cuatro valores solo 12 es múltiplo de 4. Las dos condiciones juntas bastan.'],2),
 caso('M2:M2-061','PF-M2-09','Modelar',
  tabla('Altura de una plataforma oscilante',['Tiempo (s)','Altura (m)'],[['0','5'],['2','3'],['4','1'],['6','3'],['8','5']]),
  'La altura se modela como h(t) = c + a·cos(bt), con a y b positivos y un período igual al intervalo entre los dos máximos indicados. ¿Cuál modelo coincide con la tabla?',
  'h(t) = 3 + 2·cos(πt/4)',[
   ['h(t) = 2 + 3·cos(πt/4)','Produce el máximo correcto, pero su mínimo sería −1 en vez de 1.'],
   ['h(t) = 3 + 2·cos(πt/2)','Su período sería 4 s. A t = 4 daría un máximo, no un mínimo.'],
   ['h(t) = 3 + 2·cos(πt/8)','Su período sería 16 s y a los 8 s daría el mínimo.']
  ],['Los extremos son 1 y 5. El punto medio es 3 y la amplitud es 2.','La distancia entre máximos es de 8 segundos, por lo que b = 2π/8 = π/4.','El modelo entrega 5 en t = 0 y 1 en t = 4.'],0),

 caso('Ciencias:SCI-012','PF-SCI-10','Evaluar',
  tabla('Cuatro cultivos de la misma especie',['Cultivo','Luz (h/día)','Nitrógeno agregado (mg/L)','Masa seca final (g)'],[['A','6','0','4'],['B','6','10','6'],['C','10','0','5'],['D','10','10','9']]),
  'Los cultivos parten con la misma biomasa y las demás condiciones son iguales. Se afirma que agregar nitrógeno produce el mismo aumento de biomasa con ambas duraciones de iluminación. ¿Qué comparación pone a prueba esa afirmación?',
  'Comparar B con A y D con C.',
  [['Comparar D con A.','Ambos factores cambian entre A y D. Esa diferencia no aísla el nitrógeno.'],['Comparar B con D y A con C.','Esas diferencias aíslan la luz, pero no miden directamente el efecto de agregar nitrógeno.'],['Comparar solo D con C.','Esa pareja entrega el efecto para 10 horas. Falta conocer el efecto a 6 horas.']],
  ['Con 6 horas se compara B con A: el aumento es 2 g.','Con 10 horas se compara D con C: el aumento es 4 g.','Los aumentos difieren en los datos del experimento. Cada comparación mantiene constante la luz.'],1),
 caso('Ciencias:SCI-022','PF-SCI-11','Procesar y analizar evidencia',
  tabla('Mediciones en dos conductores a temperatura constante',['Tensión (V)','Corriente en A (mA)','Corriente en B (mA)'],[['1','20','10'],['2','40','20'],['3','60','30']]),
  '¿Qué comparación de las resistencias es compatible con las mediciones?',
  'La resistencia de B es el doble de la resistencia de A.',
  [['La resistencia de A es el doble de la resistencia de B.','A tiene mayor corriente con la misma tensión. Bajo ese criterio su resistencia es menor.'],['Ambas resistencias son iguales.','La diferencia de corriente a una misma tensión indica resistencias distintas.'],['No se pueden comparar porque la corriente está en miliamperios.','Ambas corrientes usan la misma unidad. Las razones se pueden comparar.']],
  ['En cada fila ambos conductores se miden con la misma tensión.','En 2 V, A conduce 40 mA y B conduce 20 mA.','Al dividir tensión por corriente se obtienen 50 Ω y 100 Ω. B tiene el doble de resistencia.'],2),
 caso('Ciencias:SCI-175','PF-SCI-12','Evaluar',
  tabla('Resultados de un ensayo con láminas del mismo material',['Grosor de la lámina','Pasan recto (%)','Desvío pequeño (%)','Desvío grande (%)'],[['Una capa','96','3','1'],['Dos capas','92','6','2']]),
  'Se propone que las desviaciones grandes ocurren en la mayoría de las partículas que llegan a cualquier lámina del ensayo. ¿Qué evaluación respaldan los datos?',
  'La propuesta se contradice con las mediciones de ambos grosores.',
  [['La propuesta se confirma porque el desvío grande aumenta al duplicar el grosor.','El aumento existe, pero el porcentaje sigue siendo muy inferior a una mayoría.'],['La propuesta se confirma con dos capas porque aumentan ambos tipos de desvío.','Un aumento relativo no demuestra que las desviaciones grandes sean mayoritarias.'],['La propuesta solo se puede evaluar si se conoce el número exacto de partículas.','El porcentaje es suficiente para comparar la proporción con un 50 %.']],
  ['Una mayoría corresponde a más de la mitad.','El desvío grande se registró en 1 % y 2 % para los dos grosores.','En ambos casos las desviaciones grandes son infrecuentes, aunque el resultado suba de 1 % a 2 %.'],0),
 caso('Ciencias:SCI-163','PF-SCI-13','Procesar y analizar evidencia',
  tabla('Respuestas observadas al estimular una sinapsis química',['Condición','Impulso en neurona emisora','Liberación de neurotransmisor','Respuesta de receptora'],[['Control','Sí','Sí','Sí'],['P','Sí','No','No'],['Q','Sí','Sí','No']]),
  'Si un tratamiento bloquea receptores del neurotransmisor en la neurona receptora, ¿qué condición es compatible con ese mecanismo?',
  'Q, porque hay liberación de neurotransmisor pero no respuesta de la neurona receptora.',
  [['P, porque no hay impulso en la neurona emisora.','La tabla registra un impulso en la neurona emisora bajo P.'],['P, porque no se detecta neurotransmisor.','Eso indica una interrupción anterior al contacto con el receptor.'],['Control, porque la neurona receptora responde.','Una respuesta en la receptora es compatible con receptores funcionales.']],
  ['Un bloqueo en la receptora permite que la emisora siga liberando el mensajero.','En Q hay impulso y liberación, pero la receptora no responde.','En P falla antes la liberación. Q es la condición compatible con receptores bloqueados.'],3),
 caso('Ciencias:SCI-097','PF-SCI-14','Evaluar',
  tabla('Mediciones en un espejo plano. Todos los ángulos se miden desde la normal.',['Ensayo','Incidencia (°)','Reflexión (°)'],[['1','20','19'],['2','35','36'],['3','50','65'],['4','60','59']]),
  'El equipo considera compatible con la ley de reflexión una diferencia de hasta 2°. ¿En qué ensayo corresponde repetir la medición por quedar fuera de ese margen?',
  'Ensayo 3',
  [['Ensayo 1','La diferencia de 1° cae dentro del margen.'],['Ensayo 2','Aunque la reflexión medida es mayor, la diferencia es solo de 1°.'],['Ensayo 4','La diferencia absoluta es de 1°, inferior al límite.']],
  ['La ley predice ángulos de incidencia y reflexión iguales.','Las diferencias absolutas medidas son 1°, 1°, 15° y 1°.','Solo el ensayo 3 rebasa los 2° y amerita repetir la medición.'],1),
 caso('Ciencias:SCI-114','PF-SCI-15','Planificar y conducir una investigación',
  tabla('Combinaciones para estudiar una dilución',['Ensayo','Disolución inicial (mL)','Concentración inicial (mol/L)','Volumen final (mL)'],[['A','50','1','100'],['B','50','1','200'],['C','100','1','200'],['D','50','2','200']]),
  'Se quiere evaluar el efecto del volumen final sobre la concentración, partiendo de la misma cantidad de soluto y del mismo volumen inicial. ¿Con qué ensayos se puede hacer esa comparación?',
  'A y B',
  [['B y C','Ambos tienen igual volumen final y además difieren en la cantidad inicial de soluto.'],['B y D','El volumen final es el mismo y cambia la concentración de partida.'],['A y C','El volumen inicial y la cantidad de soluto cambian al mismo tiempo que cambia el volumen final.']],
  ['Hay que mantener iguales el volumen y la concentración inicial para partir con la misma cantidad de soluto.','Solo A y B parten con 50 mL a 1 mol/L y tienen volúmenes finales distintos.','Al cambiar únicamente el volumen final, el diseño permite comparar el efecto de diluir más.'],2),
 caso('Ciencias:SCI-142','PF-SCI-16','Observar y plantear preguntas',
  fuentes('Observaciones en un humedal (datos simulados)',[['Evidencia A','Los peces pequeños se alimentan de larvas acuáticas y las garzas se alimentan de esos peces.'],['Evidencia B','Durante un mes disminuyeron las larvas. Luego se observó una disminución de peces pequeños.']]),
  '¿Qué hipótesis relaciona ambas observaciones y se podría contrastar con nuevos datos?',
  'La disminución de larvas redujo el alimento de los peces pequeños.',
  [['Las garzas consumieron directamente las larvas y por eso bajó el número de peces.','La red entregada identifica a los peces pequeños como consumidores de las larvas.'],['La disminución de larvas aumentó el número de presas de los peces.','En la red descrita las larvas son su alimento. Su disminución reduce ese recurso.'],['El descenso de peces demuestra que las garzas fueron la única causa del cambio.','El registro no mide abundancia ni alimentación de las garzas.']],
  ['Las larvas aparecen como presa de los peces.','Los datos registran primero la caída de las larvas y luego la de los peces.','La falta de alimento es una hipótesis compatible que requiere nuevas mediciones para comprobarse.'],0),
 caso('Ciencias:SCI-147','PF-SCI-17','Procesar y analizar evidencia',
  tabla('Rapidez de un carro con la misma rapidez inicial en tres superficies',['Tiempo (s)','P (m/s)','Q (m/s)','R (m/s)'],[['0','6','6','6'],['1','5','4','6'],['2','4','2','6']]),
  'El carro rueda libremente en horizontal. Si la fuerza horizontal neta se opone al movimiento y se mantiene aproximadamente constante en cada superficie, ¿en cuál tiene mayor magnitud?',
  'En Q',
  [['En P','La rapidez en P disminuye 1 m/s por segundo. En Q cambia el doble.'],['En R','La rapidez en R se mantiene constante, de modo que la aceleración horizontal es cero.'],['En todas por igual','Las tres partidas son iguales, pero los cambios de rapidez por segundo son distintos.']],
  ['La comparación exige mirar cuánto cae la rapidez por segundo.','En P cae 1 m/s por segundo, en Q 2 y en R 0.','Para el mismo carro, la magnitud de la fuerza neta es mayor donde la magnitud de la aceleración es mayor: en Q.'],3),
 caso('Ciencias:SCI-155','PF-SCI-18','Evaluar',
  tabla('Masa del montaje antes y después del mismo cambio químico',['Montaje','Inicial (g)','Final (g)'],[['Recipiente abierto','135','131'],['Recipiente cerrado','150','150']]),
  'Los montajes contienen inicialmente la misma cantidad de reactivos. En ambos se observa desprendimiento de gas. ¿Qué explicación es compatible con la conservación de masa?',
  'En el montaje abierto salió parte del material en forma de gas.',
  [['En el abierto desaparecieron 4 g de átomos.','Medir solo el recipiente abierto deja fuera lo que sale del montaje.'],['En el cerrado se crearon 4 g que compensaron una pérdida.','El registro mantiene la masa del sistema cerrado. No indica creación de materia.'],['El montaje cerrado impidió que se produjera gas.','Se observó desprendimiento en ambos montajes; en el cerrado el gas quedó dentro.']],
  ['En el montaje abierto se miden 4 g menos en el recipiente.','El cerrado conserva la masa total pese a que también se produce gas.','Contabilizar el gas que escapó del abierto explica la diferencia sin requerir destrucción de materia.'],1),

 caso('Historia:HIS-025','PF-HIS-05','Análisis de fuentes',
  fuentes('Dos perspectivas sobre la reforma agraria chilena (recreaciones didácticas)',[['Organización campesina','Quienes trabajan la tierra deberían participar en las decisiones y acceder a ella.'],['Asociación de propietarios','El cambio en la propiedad altera la manera en que se organiza la producción del fundo.']]),
  '¿En qué coinciden los dos textos acerca del efecto posible de la reforma?',
  'En que cambiaría quién controla la tierra y decide sobre su uso.',
  [['En que el cambio garantiza un aumento de la producción.','La primera posición habla de acceso y la segunda de organización. Ninguna presenta datos de rendimiento.'],['En que se deben conservar intactas las relaciones entre propietarios y trabajadores.','La demanda campesina busca intervenir en esas decisiones y ampliar el acceso.'],['En que debía impedirse toda participación de organizaciones campesinas.','La organización del primer texto reivindica esa participación.']],
  ['La organización campesina pide acceso y capacidad de decisión.','Los propietarios anticipan un cambio en quién organiza la producción cuando cambia la propiedad.','Ambos textos reconocen que la reforma afecta el control sobre la tierra, aunque la consideran desde posiciones distintas.'],0),
 caso('Historia:HIS-026','PF-HIS-06','Pensamiento temporal y espacial',
  tabla('Tres hitos de la transición chilena',['Fecha','Hito'],[['1988','Triunfa el No en el plebiscito'],['1989','Se realizan elecciones presidenciales'],['1990','Asume el presidente electo']]),
  '¿Qué inferencia sobre la relación entre los hitos se sustenta con esta secuencia?',
  'El plebiscito abrió una etapa que pasó por elecciones antes del traspaso presidencial.',
  [['El nuevo presidente fue designado directamente mediante el plebiscito.','El plebiscito y la elección presidencial son hitos distintos.'],['El traspaso presidencial precedió al nuevo proceso electoral.','Las elecciones están fechadas en 1989, antes de la asunción de 1990.'],['La elección presidencial decidió la opción ganadora del plebiscito.','La tabla sitúa el plebiscito un año antes de la elección.']],
  ['La secuencia parte con el resultado del plebiscito de 1988.','En 1989 hubo una elección presidencial y el electo asumió al año siguiente.','La información muestra un proceso con tres hitos. Distinguir plebiscito y elección permite explicar el orden.'],2),
 caso('Historia:HIS-049','PF-HIS-07','Pensamiento crítico',
  fuentes('Archivo de un barrio ferroviario (documentos simulados)',[['Plano de 1885','La estación queda al borde del área poblada.'],['Plano de 1910','Aparecen viviendas y comercios en calles cercanas a la estación.']]),
  '¿Qué documento adicional ayudaría mejor a explicar si la actividad ferroviaria contribuyó a esa expansión?',
  'Un registro de empleos y locales abiertos en torno a la estación durante ese periodo.',
  [['Otra copia del plano de 1910 con mejor calidad gráfica.','Confirma la ubicación final, pero no vincula el crecimiento a la estación.'],['Un plano actual con los nombres de todas las calles.','Los nombres actuales no muestran la actividad económica del periodo.'],['Una lista de las estaciones construidas en todo el país.','La lista compara instalaciones, pero no explica los cambios de este barrio.']],
  ['Los planos muestran dónde apareció la expansión entre dos fechas.','Para evaluar una causa hace falta evidencia local que relacione la actividad ferroviaria con nuevos empleos o negocios.','El registro propuesto aporta esa relación. Una imagen adicional del resultado no explica por sí sola cómo se produjo.'],1),
 caso('Historia:HIS-044','PF-HIS-08','Análisis de fuentes',
  fuentes('Acta de una audiencia municipal (simulación)',[['Empresa','El costo de operar la planta solo incluye el pago por energía, mantención y personal.'],['Vecinos','Desde que se amplió la planta, debemos gastar más en limpiar el polvo que llega a las casas.']]),
  '¿Qué problema económico se puede identificar al poner en relación las dos intervenciones?',
  'Parte del costo asociado a producir recae sobre hogares ajenos a la transacción.',
  [['La empresa paga dos veces por la misma mantención.','La segunda fuente describe un costo de los hogares. No informa doble cobro a la empresa.'],['Los hogares reciben una compensación equivalente al daño.','La fuente vecinal menciona gastos adicionales, sin indicar compensación.'],['El precio de la energía determina completamente el gasto de los hogares.','La fuente vecinal vincula el gasto con el polvo, no con la tarifa eléctrica.']],
  ['El listado de la empresa cubre sus costos privados.','Los vecinos reportan un gasto adicional que aparece fuera de ese listado.','Una externalidad negativa ocurre cuando parte del costo de una actividad recae sobre terceros.'],3),
 caso('Historia:HIS-007','PF-HIS-09','Pensamiento crítico',
  fuentes('Dos reglas propuestas para una elección vecinal (simulación)',[['Regla A','La papeleta se emite en un espacio privado y se deposita sin el nombre del votante.'],['Regla B','Cada votante firma al lado del nombre de la candidatura elegida.']]),
  '¿Cuál diferencia explica por qué la regla A protege mejor la decisión libre de presiones?',
  'Impide relacionar públicamente una preferencia con la identidad de quien vota.',
  [['Impide que las personas participen como candidatas.','El procedimiento describe cómo se vota. No fija quién puede postular.'],['Permite contar más de un voto por persona.','El anonimato de la papeleta no elimina la posibilidad de verificar que cada persona vote una sola vez.'],['Otorga mayor influencia a quienes demuestran su preferencia.','La regla A justamente evita hacer pública la preferencia individual.']],
  ['Una elección secreta separa la identidad del votante de la alternativa que eligió.','A evita asociar nombre y preferencia. En B quedan registrados lado a lado.','Si otros no pueden verificar la elección de una persona, disminuye la posibilidad de castigarla o presionarla por lo que marcó.'],1)
];

export const formatPassage2={
 id:'PF-T02',type:'Literario',title:'La hora del pasaje',
 paragraphs:[
  'En el pasaje Las Moreras el reloj de la puerta de mi abuela adelantaba siete minutos. Ella lo sabía. Cuando yo salía tarde al liceo, todavía tenía que detenerme a abrir el portón de su casa y avisarle que iba pasando. A esas alturas, pensaba yo, siete minutos eran una deuda que el reloj tenía conmigo. Mi abuela decía que un reloj adelantado podía salvar una micro. A mí me parecía que, al hacerme entrar, la perdía igual.',
  'El día en que se mudó, quitó las cortinas, descolgó los cuadros y dejó el reloj sobre la mesa. Me lo ofreció envuelto en la toalla azul que usábamos para secar la loza. No entendí por qué me tocaba a mí guardarlo. Mi mamá llevaba años pidiéndole que se deshiciera de él: la esfera tenía una mancha oscura y, cada vez que había que cambiarle la pila, era necesario levantar la tapa con la punta de un cuchillo. Mi abuela me dijo que no ocupara la punta de un cuchillo. Dijo otra cosa también, pero afuera estaba pasando la micro y el ruido se la llevó.',
  'En mi pieza lo puse a la hora exacta y lo colgué junto a la ventana. La primera semana lo encontré insoportable. Marcaba cada segundo con un golpe seco, como si alguien dejara caer una piedrita sobre el piso. Después empecé a olvidarme de él. Hasta que, un lunes, vi desde la ventana que un niño nuevo esperaba solo en el portón del pasaje. Cuando por fin llegó la micro, el chofer abrió las puertas y volvió a cerrarlas antes de que el niño alcanzara la esquina.',
  'Al martes siguiente salí siete minutos antes. El niño estaba otra vez junto al portón. Pensé en decirle que se apurara, pero me quedé a su lado. Por un rato, ninguno habló. Después me mostró una figurita que llevaba apretada en la mano. La miramos hasta que dobló la micro. Ese día llegué al liceo con tiempo de sobra y con una figurita prestada en el bolsillo.',
  'Esa tarde llamé a mi abuela para preguntarle qué me había dicho durante la mudanza. Hubo un silencio. Después dijo que no se acordaba. Antes de despedirse me preguntó si yo seguía yendo apurado. Le dije que sí. Miré el reloj, todavía exacto, y agregué que ahora me daba tiempo para esperar.'
 ]
};
function lectura(base,id,skill,question,correct,alternatives,steps,position,paragraph,quote){
 return caso('Lectura:'+base,id,skill,null,question,correct,alternatives,steps,position,
  {passageId:formatPassage2.id,paragraph,quote});
}
formatItems2.push(
 lectura('LEC-001','PF-LEC-10','Localizar','¿Qué hace el narrador con el reloj al llevarlo a su pieza?',
  'Lo ajusta a la hora exacta y lo cuelga junto a la ventana.',
  [['Lo guarda en la toalla y lo deja sobre una mesa.','Eso reúne acciones de la mudanza, antes de llevarlo a su pieza.'],['Lo adelanta siete minutos antes de colgarlo.','El adelanto correspondía al reloj cuando estaba donde la abuela.'],['Lo desarma para cambiarle la pila.','Se habla de lo difícil que era cambiarla, pero no se narra que él lo haga.']],
  ['El tercer párrafo indica qué hizo al trasladar el reloj a su pieza.','Lo puso a la hora exacta y escogió un lugar junto a la ventana.','La pregunta pide acciones realizadas. El problema de la pila corresponde a otro momento.'],0,2,'lo puse a la hora exacta y lo colgué junto a la ventana'),
 lectura('LEC-029','PF-LEC-11','Interpretar','¿Qué cambio del narrador se aprecia al comparar el primer párrafo con su encuentro con el niño?',
  'Pasa de vivir la espera como una pérdida de tiempo a darle un lugar en su rutina.',
  [['Pasa de depender de la micro a buscar otro medio de transporte.','Sigue usando la micro después de acompañar al niño.'],['Pasa de admirar la puntualidad de la abuela a reprocharle sus atrasos.','Al inicio ya cuestionaba la utilidad de adelantar el reloj.'],['Pasa de compartir sus mañanas con el niño a preferir salir solo.','El encuentro con el niño ocurre después de la mudanza.']],
  ['Al inicio interpreta detenerse en el portón como un atraso que podría costarle la micro.','Al acompañar al niño, reserva tiempo para esperar y compartir.','Sigue preocupado por llegar, pero ahora incorpora la espera a su rutina.'],2,3,'pero me quedé a su lado'),
 lectura('LEC-009','PF-LEC-12','Interpretar','¿Qué función cumple el ruido de la micro durante la mudanza?',
  'Deja sin resolver parte de la despedida y motiva una pregunta posterior del narrador.',
  [['Explica por qué la abuela decide llevarse el reloj.','La abuela entrega el reloj al narrador.'],['Demuestra que la abuela decidió guardar silencio.','El texto indica que dijo otra cosa, pero no se alcanzó a oír.'],['Introduce la causa por la que el niño llega tarde a la esquina.','El niño aparece después. Aquí la micro interviene en la despedida.']],
  ['La abuela habla durante la entrega del reloj.','El ruido impide oír parte de lo que dijo.','En el último párrafo el narrador vuelve sobre ese vacío y la llama para preguntarle.'],1,1,'el ruido se la llevó'),
 lectura('LEC-085','PF-LEC-13','Evaluar','¿Cuál interpretación del final se aparta de la evidencia del relato?',
  'El narrador vuelve a adelantar el reloj para imitar a su abuela.',
  [['El narrador cambia su forma de usar los minutos antes de salir.','Sale antes para esperar en el portón.'],['La conversación deja abierta la frase que se pierde con el ruido.','La abuela dice que no la recuerda. La frase sigue sin resolverse.'],['Acompañar al niño hace que esperar adquiera otro sentido.','La figurita y la espera compartida muestran un uso distinto de ese tiempo.']],
  ['Busca las acciones finales vinculadas con el reloj y con la espera.','El narrador dice que el reloj sigue exacto y que ahora dispone de tiempo para esperar.','Lo que cambia es su conducta. El relato no muestra que haya alterado nuevamente la hora.'],3,4,'Miré el reloj, todavía exacto'),
 lectura('LEC-004','PF-LEC-14','Interpretar','¿Qué sentido adquieren los siete minutos a lo largo del relato?',
  'Primero parecen un atraso impuesto y luego se convierten en tiempo que el narrador decide dedicar a otra persona.',
  [['Primero se usan para esperar al niño y luego se pierden con la mudanza.','La mudanza ocurre antes de que el narrador conozca al niño.'],['Primero explican un problema del reloj y luego revelan que alguien lo reparó.','Se ajusta la hora. El relato no presenta una reparación del reloj.'],['Primero se vinculan con la micro y luego dejan de tener relación con el trayecto.','Los siete minutos le permiten acompañar al niño antes de tomar la micro.']],
  ['Para el narrador, los siete minutos originales parecían tiempo que el reloj le quitaba.','Después sale exactamente siete minutos antes para llegar al portón con tiempo.','Al repetir la misma cantidad, el relato muestra cómo cambia el sentido de esos minutos.'],0,3,'salí siete minutos antes'),
 lectura('LEC-002','PF-LEC-15','Localizar','¿Qué hace el niño mientras espera la micro con el narrador?',
  'Le muestra una figurita que tiene apretada en la mano.',
  [['Le pide que le avise al chofer que se detenga.','No hay una petición al narrador sobre el chofer.'],['Le cuenta por qué se mudó al pasaje.','La conversación sobre el traslado corresponde a la abuela y su casa.'],['Le presta un reloj para saber cuándo llega la micro.','El objeto que aparece en la escena es una figurita.']],
  ['En el cuarto párrafo ambos esperan un momento sin hablar.','Luego el niño muestra lo que lleva apretado en la mano.','La figurita es el objeto compartido en esa escena.'],1,3,'me mostró una figurita que llevaba apretada en la mano'),
 lectura('LEC-005','PF-LEC-16','Evaluar','¿Qué pasaje sostiene mejor que acompañar al niño fue una decisión y no una coincidencia?',
  'El momento en que el narrador considera decirle que se apure y decide quedarse a su lado.',
  [['El momento en que el narrador ajusta el reloj de su pieza.','La acción previa explica cómo usa el reloj, pero no prueba una decisión de acompañar.'],['El momento en que el niño pierde la micro el día anterior.','Eso puede motivar al narrador, pero todavía no muestra qué hace él para acompañarlo.'],['El momento en que la abuela envuelve el reloj en una toalla.','Ese gesto pertenece a la mudanza y no ocurre durante la espera.']],
  ['Para justificar la decisión conviene buscar una acción que el narrador pudo hacer de otra manera.','El narrador considera apurar al niño y elige quedarse junto a él.','Ese contraste entre dos acciones posibles es la evidencia más directa de que decide acompañarlo.'],2,3,'Pensé en decirle que se apurara, pero me quedé a su lado'),
 lectura('LEC-028','PF-LEC-17','Interpretar','¿Qué efecto produce comparar el sonido del reloj con una piedrita que cae?',
  'Presenta el sonido como una sucesión de golpes pequeños y molestos para el narrador.',
  [['Hace pensar que el reloj se cayó y se rompió.','La piedra es parte de una comparación sonora. El reloj sigue funcionando.'],['Presenta el reloj como un objeto silencioso que pasa inadvertido desde el principio.','Dice que la primera semana el sonido le parecía insoportable.'],['Sugiere que alguien arrojaba piedritas para llamarlo desde afuera.','La comparación describe el golpe que marca cada segundo, no a otra persona.']],
  ['La comparación aparece después de que el narrador llama insoportable al sonido.','Se describe un golpe seco que se repite cada segundo.','La imagen de la piedrita hace fácil imaginar un golpe breve y repetido que molesta.'],3,2,'como si alguien dejara caer una piedrita sobre el piso'),
 lectura('LEC-005','PF-LEC-18','Evaluar','¿Cuál de los siguientes títulos alternativos recoge mejor la transformación que muestra la historia?',
  'Aprender a llegar con tiempo para esperar',
  [['Cómo reparar un reloj antiguo','La historia recuerda el problema de la pila, pero no explica una reparación.'],['El día en que dejaron de pasar las micros','Las micros siguen circulando y cumplen una función en varias escenas.'],['Por qué la puntualidad impide hacer amigos','El narrador combina llegar con tiempo y compartir la espera.']],
  ['El título debe relacionar la preocupación inicial por llegar con la experiencia de la espera al final.','El narrador sale antes y utiliza ese tiempo para estar con el niño.','El título elegido combina dos ideas que al principio parecían opuestas: llegar a tiempo y esperar.'],0,4,'ahora me daba tiempo para esperar')
);
