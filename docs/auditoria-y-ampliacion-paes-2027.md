# Auditoría y ampliación PAES de ¿Cachaste?

El segundo lote complementa el piloto de 30 preguntas y agrega 33 casos originales. Se hizo un barrido del catálogo histórico de 802 ítems por cobertura, elegibilidad, familias, enunciados y estímulos. La revisión editorial priorizó las repeticiones, la recuperación de información aislada cuando existe otra práctica equivalente y los ítems que mencionaban un estímulo ausente. El [análisis del piloto](qa-formato-paes-2027.md) identifica los patrones oficiales usados como referencia y sus límites.

## Cobertura

| Prueba | Histórico elegible | Tras primer lote | Nuevas en la ampliación | Retiradas de selección | Elegibles finales |
|---|---:|---:|---:|---:|---:|
| M1 | 147 | 151 | 5 | 8 | 148 |
| M2 | 115 | 119 | 5 | 8 | 116 |
| Competencia Lectora | 130 | 139 | 9 | 2 | 146 |
| Ciencias | 262 | 271 | 9 | 10 | 270 |
| Historia | 101 | 105 | 5 | 7 | 103 |
| Total | 755 | 785 | 33 | 35 | 783 |

Los ítems elegibles con estímulos estructurados aumentaron de 148 a 207. El catálogo conserva 865 preguntas para consulta e historial. Hay 783 elegibles para selección PAES, 35 nuevas bajas y 47 entradas que ya tenían clasificación complementaria. Los 35 ítems retirados conservan IDs, respuesta, explicaciones y huella de evaluación. Las preguntas breves siguen disponibles cuando representan una habilidad vigente y cubren un objetivo que falta en casos más ricos.

Los retiros y sus motivos están en el [registro por ID](../content/paes-auditoria-2027.mjs). El cotejo de cobertura confirma que cada objetivo evaluable del banco histórico conserva al menos una pregunta activa. Esto documenta cobertura del catálogo actual. La suficiencia de todos los objetivos del temario requeriría una validación curricular adicional.

## Qué incorpora el segundo lote

- M1. Diagramas de caja en una escala común, funciones desde tablas, escalas de longitud y razonamiento sobre la unión de eventos.
- M2. Interés desde saldos sucesivos, trigonometría, dispersión y suficiencia de datos con cinco alternativas donde corresponde.
- Competencia Lectora. Un relato original completo y nueve preguntas de localizar, interpretar y evaluar. Los dos textos del piloto quedan agrupados por pasaje dentro del ensayo completo.
- Ciencias. Tres preguntas comunes, una por cada mención y tres para TP. Incluye evaluación de un diseño con dos factores, contraste de predicciones y lectura de mediciones.
- Historia. Contraste de fuentes, secuencia de acontecimientos e interpretación de consecuencias. Las recreaciones didácticas quedan rotuladas como tales. El ensayo clásico puede aprovechar casos de transferencia que ya existían en el banco general.

## Verificación y publicación

La carga primero registra las versiones en ambos catálogos. El despliegue comercial de sitio usa el banco activo. Después, Duelos habilita el lote y retira las 35 preguntas del selector. El procedimiento varía únicamente elegibilidad de nuevos duelos, sin borrar filas de contenido o intentos. La tabla de verificación del Plan Básico conserva las versiones válidas para que los intentos emitidos y clientes con una compilación anterior se puedan recuperar.

- Preparar usando `node scripts/paes-format-seed.mjs stage`.
- Verificar la versión desplegada y activar usando `node scripts/paes-format-seed.mjs activate`.
- Retirar de nuevos duelos usando `node scripts/paes-format-seed.mjs retire`. `restore` revierte esa lista en Duelos.
- La versión comercial publica en `version.json` la cantidad de ítems de formato PAES y la cantidad de retiros. Google Play mantiene el paquete instalado hasta una nueva versión firmada.

## Tercera tanda · diciembre de 2026

Se incorporan 33 preguntas originales. El banco elegible pasa de 783 a 816 y el histórico llega a 898 registros. Este lote conserva las dos tandas anteriores y los 35 retiros auditados. No reescribe preguntas ni agrega retiros.

| Prueba | Nuevas | Total con formato PAES del proyecto | Ejemplo de decisión |
| --- | ---: | ---: | --- |
| M1 | 5 | 14 | PF-M1-13 pondera grupos de tamaños diferentes antes de aceptar una conclusión porcentual. |
| M2 | 5 | 14 | PF-M2-14 lee un ciclo en un gráfico y predice la posición del siguiente mínimo. |
| Competencia Lectora | 9 | 27 | PF-LEC-23 interpreta para qué se contraponen dos ejemplos de un mismo pasaje, que también sirve para ocho ítems más. |
| Ciencias | 9 | 27 | PF-SCI-19 selecciona un par de montajes que aísla una variable. Se añaden tres ítems de módulo común, tres de mención y tres de técnico-profesional. |
| Historia y Ciencias Sociales | 5 | 14 | PF-HIS-10 cruza dos fuentes simuladas para inferir que el acceso vial y el acceso al agua mejoraron a ritmos distintos. |

Se usaron como referencia los facsímiles y clavijeros de Invierno rendidos del 15 al 17 de junio y las selecciones de la PAES Regular rendida del 30 de noviembre al 2 de diciembre. Ambas son aplicaciones de 2026 del Proceso de Admisión 2027. La referencia de la Regular es parcial por prueba. Los enunciados, datos, fuentes didácticas y alternativas del banco son originales.

- [Pruebas oficiales y clavijeros de Invierno · DEMRE](https://demre.cl/publicaciones/2027/pruebas-oficiales-paes-invierno-p2027)
- [Selecciones de la PAES Regular · DEMRE](https://demre.cl/publicaciones/2027/pruebas-oficiales-paes-regular-p2027)
- [Material de preparación y temarios · Acceso Mineduc](https://acceso.mineduc.cl/material-de-preparacion-paes/)

La carga individual usa `node scripts/paes-format-seed.mjs stage third` y se activa con `node scripts/paes-format-seed.mjs activate third`. El comando `archive third` excluye este lote de nuevas selecciones competitivas y conserva su consulta para intentos. Volver a la revisión pública anterior retira la selección del lote en los modos que usan el catálogo local.
