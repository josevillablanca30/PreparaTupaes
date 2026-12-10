// Original revisions of existing questions. The previous IDs remain available for history.
export const revisions = [
 ['PF-M1-01','PF-M1-15','Para comprar una mochila, una persona compara el precio de lista y el descuento de cada local.'],
 ['PF-M1-04','PF-M1-16','Para estimar cuánto tarda su personal en llegar al trabajo, una empresa reunió los tiempos de viaje de 12 personas.'],
 ['PF-M1-10','PF-M1-17','Un centro cultural revisa sus talleres para saber en cuál participó una mayor fracción de quienes se inscribieron.'],
 ['PF-M1-11','PF-M1-18','Una tienda arrienda bicicletas con dos planes. Cada plan cobra una inscripción por única vez y un monto fijo por cada hora de uso.'],
 ['PF-M1-14','PF-M1-19','Para evitar que el agua salga de un estanque decorativo, se mide el ancho del chorro a distintas alturas.'],
 ['PF-M2-02','PF-M2-15','Un grupo necesita reservar una sala de grabación. Dos salas publican sus precios para diferentes duraciones.'],
 ['PF-M2-04','PF-M2-16','Un comercio revisa sus pedidos para comparar los atrasos según el canal por el que recibió cada pedido.'],
 ['PF-M2-07','PF-M2-17','Una entrenadora quiere comparar la regularidad de dos equipos a partir de sus puntajes en cinco pruebas.'],
 ['PF-M2-14','PF-M2-18','En un estanque de pruebas con olas regulares, un equipo mide la altura de un flotador respecto del fondo. El gráfico muestra un ciclo completo.',
  'Si el patrón se repite, ¿en qué segundo alcanza por primera vez su punto más bajo después de los 12 s?'],
 ['PF-SCI-02','PF-SCI-28','Para evaluar si un resorte sirve como medidor de fuerza, un equipo registra cuánto se alarga al aplicarle cargas cada vez mayores.'],
 ['PF-SCI-07','PF-SCI-29','Un vivero quiere evaluar si dos condiciones de iluminación producen distintos cambios en la altura de sus plantas durante el mismo periodo.'],
 ['PF-SCI-11','PF-SCI-30','Un equipo aplica distintos voltajes a dos conductores y registra la corriente que pasa por cada uno. La temperatura se mantiene constante.'],
 ['PF-SCI-19','PF-SCI-31','Para estudiar cómo influye el riego en la germinación, un equipo prepara montajes con semillas del mismo lote. Solo varían las condiciones de la tabla.',
  '¿Qué par de montajes permite aislar el efecto del agua sobre la proporción de semillas germinadas?'],
 ['PF-SCI-20','PF-SCI-32','Para comparar la fuerza neta sobre dos esferas de igual masa mientras caen, un equipo registra su velocidad en los mismos instantes.'],
 ['PF-SCI-21','PF-SCI-33','Un equipo de laboratorio prepara tres disoluciones de sal con distintos volúmenes. Registra la masa de sal disuelta en cada vaso.'],
 ['PF-SCI-25','PF-SCI-34','Un equipo explora cómo se relaciona la exposición al sol con la cobertura vegetal de una zona costera. Registra ambas variables en cuatro cuadrantes.'],
 ['PF-SCI-26','PF-SCI-35','Para evaluar una barrera acústica, un equipo prueba tres parlantes. Mide el nivel sonoro a la misma distancia antes y después de instalarla.'],
 ['PF-HIS-01','PF-HIS-15','Para investigar cambios en las ideas sobre el poder político, un curso compara dos posturas recreadas sobre el origen y los límites de la autoridad.'],
 ['PF-HIS-06','PF-HIS-16','Un curso prepara una línea de tiempo para explicar cómo cambiaron las instituciones políticas chilenas durante la transición.'],
 ['PF-HIS-10','PF-HIS-17','Para reconstruir cambios en una comuna chilena de fines del siglo XIX, un grupo compara dos registros recreados sobre la misma localidad.'],
 ['PF-HIS-11','PF-HIS-18','Un equipo compara registros de dos sectores de una ciudad chilena para reconocer cambios en el uso del suelo urbano.'],
 ['PF-HIS-14','PF-HIS-19','Un curso investiga cómo se discutió la construcción de un camino chileno en el siglo XIX. Para ello analiza dos documentos recreados sobre el proyecto.'],
 ['PF-LEC-22','PF-LEC-28','Después de leer «Cuando un dato cambia de escala», un compañero propone usar los registros de la biblioteca para comparar dos días.'],
 ['PF-LEC-23','PF-LEC-29','En «Cuando un dato cambia de escala», un voluntario propone reunir las entradas y las primeras inscripciones en una sola cifra.']
];

export function contextualRevisions(items) {
 const byId=new Map(items.map(item=>[item.id,item]));
 return revisions.map(([previous,id,context,question])=>{
  const source=byId.get(previous);
  if(!source || byId.has(id))throw Error('Revisión de contexto inválida: '+id);
  const prompt=question??source.question;
  return {...source,id,previous,context,prompt,question:context+'\n\n'+prompt};
 });
}
