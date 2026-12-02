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
