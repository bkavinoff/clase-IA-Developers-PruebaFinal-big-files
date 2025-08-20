const fs = require('fs');
const csv = require('csv-parser');
const path = require('path');
const moment = require('moment');

class CsvProcessor {
    constructor() {
        this.outputDir = __dirname;
    }

    /**
     * Procesa el archivo CSV y genera un resumen agrupado por año y mes
     * @param {string} inputFile - Ruta del archivo CSV de entrada
     * @returns {Promise<string>} - Ruta del archivo de resumen generado
     */
    async processCsv(inputFile) {
        const filename = `sales_summary_${moment().format('YYYYMMDD_HHmmss')}.csv`;
        const outputFile = path.join(this.outputDir, filename);
        
        // Objeto para almacenar estadísticas por año y mes
        const stats = new Map();
        
        console.log('📖 Leyendo archivo CSV y procesando datos...');
        
        return new Promise((resolve, reject) => {
            let recordCount = 0;
            
            fs.createReadStream(inputFile)
                .pipe(csv())
                .on('data', (row) => {
                    this.processRow(row, stats);
                    recordCount++;
                    
                    // Mostrar progreso cada 100,000 registros
                    if (recordCount % 100000 === 0) {
                        console.log(`📊 Procesados ${recordCount.toLocaleString()} registros...`);
                    }
                })
                .on('end', async () => {
                    console.log(`✅ Procesamiento completado. Total de registros: ${recordCount.toLocaleString()}`);
                    console.log('📝 Generando archivo de resumen...');
                    
                    try {
                        await this.generateSummaryFile(stats, outputFile);
                        resolve(outputFile);
                    } catch (error) {
                        reject(error);
                    }
                })
                .on('error', reject);
        });
    }

    /**
     * Procesa una fila individual del CSV
     * @param {Object} row - Fila del CSV
     * @param {Map} stats - Mapa de estadísticas
     */
    processRow(row, stats) {
        try {
            const fecha = moment(row.fecha, 'YYYY-MM-DD HH:mm:ss');
            if (!fecha.isValid()) return;
            
            const year = fecha.year();
            const month = fecha.month() + 1; // moment usa 0-11 para meses
            const total = parseFloat(row.total);
            
            if (isNaN(total)) return;
            
            const key = `${year}-${month.toString().padStart(2, '0')}`;
            
            if (!stats.has(key)) {
                stats.set(key, {
                    year: year,
                    month: month,
                    count: 0,
                    total: 0,
                    min: total,
                    max: total,
                    values: []
                });
            }
            
            const stat = stats.get(key);
            stat.count++;
            stat.total += total;
            stat.min = Math.min(stat.min, total);
            stat.max = Math.max(stat.max, total);
            stat.values.push(total);
            
        } catch (error) {
            // Ignorar filas con errores
            console.warn(`⚠️ Error procesando fila: ${error.message}`);
        }
    }

    /**
     * Genera el archivo CSV de resumen
     * @param {Map} stats - Estadísticas procesadas
     * @param {string} outputFile - Ruta del archivo de salida
     */
    async generateSummaryFile(stats, outputFile) {
        const writeStream = fs.createWriteStream(outputFile);
        
        // Escribir encabezados
        writeStream.write('year,month,ventas_count,ventas_total,ventas_min,ventas_max,ventas_media,ventas_desviacion_tipica\n');
        
        // Ordenar por año y mes
        const sortedKeys = Array.from(stats.keys()).sort();
        
        for (const key of sortedKeys) {
            const stat = stats.get(key);
            const media = stat.total / stat.count;
            const desviacion = this.calculateStandardDeviation(stat.values, media);
            
            const line = `${stat.year},${stat.month},${stat.count},${stat.total.toFixed(2)},${stat.min.toFixed(2)},${stat.max.toFixed(2)},${media.toFixed(2)},${desviacion.toFixed(2)}\n`;
            writeStream.write(line);
        }
        
        return new Promise((resolve, reject) => {
            writeStream.end();
            writeStream.on('finish', () => {
                console.log(`💾 Archivo de resumen guardado en: ${outputFile}`);
                resolve();
            });
            writeStream.on('error', reject);
        });
    }

    /**
     * Calcula la desviación típica
     * @param {Array<number>} values - Array de valores
     * @param {number} mean - Media de los valores
     * @returns {number} - Desviación típica
     */
    calculateStandardDeviation(values, mean) {
        if (values.length <= 1) return 0;
        
        const variance = values.reduce((sum, value) => {
            return sum + Math.pow(value - mean, 2);
        }, 0) / values.length;
        
        return Math.sqrt(variance);
    }

    /**
     * Procesa un archivo CSV de prueba para testing
     * @param {string} inputFile - Ruta del archivo CSV de entrada
     * @returns {Promise<Object>} - Estadísticas procesadas
     */
    async processTestCsv(inputFile) {
        const stats = new Map();
        
        return new Promise((resolve, reject) => {
            fs.createReadStream(inputFile)
                .pipe(csv())
                .on('data', (row) => {
                    this.processRow(row, stats);
                })
                .on('end', () => {
                    resolve(stats);
                })
                .on('error', reject);
        });
    }
}

module.exports = CsvProcessor;
