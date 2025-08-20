# Generador y Procesador de CSV

Este proyecto genera archivos CSV con 1 millón de registros de ventas y luego los procesa para crear un resumen agrupado por año y mes.

## Características

- **Generación eficiente**: Utiliza streams para generar archivos CSV grandes sin problemas de memoria
- **Procesamiento por lotes**: Procesa los datos en lotes para optimizar el rendimiento
- **Estadísticas completas**: Calcula número de ventas, total, mínimo, máximo, media y desviación típica
- **Tests completos**: Cobertura de tests para todas las funcionalidades

## Estructura del Proyecto

```
├── src/
│   ├── CsvGenerator.js    # Genera archivos CSV con datos aleatorios
│   └── CsvProcessor.js    # Procesa CSV y genera resúmenes
├── tests/
│   ├── CsvGenerator.test.js
│   └── CsvProcessor.test.js
├── main.js                # Archivo principal de ejecución
├── package.json
└── README.md
```

## Campos del CSV

Cada registro contiene:
- `id`: Identificador incremental (int)
- `order_id`: ID de la orden (int)
- `customer_id`: ID del cliente (int)
- `total`: Monto total de la venta (float)
- `fecha`: Fecha y hora de la venta (datetime)

## Instalación

```bash
npm install
```

## Uso

### Ejecutar el programa completo

```bash
npm start
```

Esto generará:
1. Un archivo CSV con 1,000,000 de registros
2. Un archivo CSV de resumen agrupado por año y mes

### Ejecutar tests

```bash
npm test
```

### Ejecutar tests en modo watch

```bash
npm run test:watch
```

## Archivos Generados

### Archivo de Datos
- **Nombre**: `sales_data_1,000,000_records.csv`
- **Ubicación**: Directorio `src/`
- **Contenido**: 1 millón de registros de ventas

### Archivo de Resumen
- **Nombre**: `sales_summary_YYYYMMDD_HHMMSS.csv`
- **Ubicación**: Directorio `src/`
- **Contenido**: Estadísticas agrupadas por año y mes:
  - `year`: Año
  - `month`: Mes
  - `ventas_count`: Número de ventas
  - `ventas_total`: Total de ventas
  - `ventas_min`: Venta mínima
  - `ventas_max`: Venta máxima
  - `ventas_media`: Venta media
  - `ventas_desviacion_tipica`: Desviación típica

## Optimizaciones de Memoria

- **Generación por lotes**: Los registros se generan en lotes de 10,000 para evitar picos de memoria
- **Streams de lectura**: El procesamiento utiliza streams para leer archivos grandes
- **Procesamiento incremental**: Las estadísticas se calculan línea por línea sin cargar todo en memoria

## Dependencias

- **csv-writer**: Para escribir archivos CSV
- **csv-parser**: Para leer y parsear archivos CSV
- **moment**: Para manejo de fechas
- **jest**: Para testing

## Rendimiento

- **Generación**: Aproximadamente 2-3 minutos para 1 millón de registros
- **Procesamiento**: Aproximadamente 1-2 minutos para analizar 1 millón de registros
- **Memoria**: Uso constante de memoria independientemente del tamaño del archivo

## Notas Técnicas

- Los archivos se guardan en el directorio `src/` por defecto
- Las fechas se generan en un rango de los últimos 3 años
- Los totales de venta varían entre 0.01 y 10,000.00
- El programa maneja errores de forma robusta y continúa procesando
