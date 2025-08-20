const fs = require('fs');
const path = require('path');
const moment = require('moment');

class CsvGenerator {
    constructor() {
        this.outputDir = __dirname;
    }

    /**
     * Genera un archivo CSV con el número especificado de registros
     * @param {number} recordCount - Número de registros a generar
     * @returns {Promise<string>} - Ruta del archivo generado
     */
    async generateCsv(recordCount) {
        const filename = `sales_data_${recordCount.toLocaleString()}_records.csv`;
        const filepath = path.join(this.outputDir, filename);
        
        // Crear stream de escritura
        const writeStream = fs.createWriteStream(filepath);
        
        // Escribir encabezados
        writeStream.write('id,order_id,customer_id,total,fecha\n');
        
        // Generar registros en lotes para optimizar memoria
        const batchSize = 10000;
        const totalBatches = Math.ceil(recordCount / batchSize);
        
        console.log(`📝 Generando ${recordCount.toLocaleString()} registros en ${totalBatches} lotes...`);
        
        for (let batch = 0; batch < totalBatches; batch++) {
            const startIndex = batch * batchSize;
            const endIndex = Math.min(startIndex + batchSize, recordCount);
            
            const batchData = this.generateBatch(startIndex + 1, endIndex);
            writeStream.write(batchData);
            
            // Mostrar progreso cada 10 lotes
            if ((batch + 1) % 10 === 0 || batch === totalBatches - 1) {
                const progress = ((batch + 1) / totalBatches * 100).toFixed(1);
                console.log(`📊 Progreso: ${progress}% (${endIndex.toLocaleString()}/${recordCount.toLocaleString()} registros)`);
            }
        }
        
        return new Promise((resolve, reject) => {
            writeStream.end();
            writeStream.on('finish', () => {
                console.log(`💾 Archivo guardado en: ${filepath}`);
                resolve(filepath);
            });
            writeStream.on('error', reject);
        });
    }

    /**
     * Genera un lote de registros
     * @param {number} startId - ID inicial del lote
     * @param {number} endId - ID final del lote
     * @returns {string} - Datos del lote en formato CSV
     */
    generateBatch(startId, endId) {
        let batchData = '';
        
        for (let id = startId; id <= endId; id++) {
            const record = this.generateRecord(id);
            batchData += `${record.id},${record.order_id},${record.customer_id},${record.total},${record.fecha}\n`;
        }
        
        return batchData;
    }

    /**
     * Genera un registro individual
     * @param {number} id - ID del registro
     * @returns {Object} - Registro generado
     */
    generateRecord(id) {
        return {
            id: id,
            order_id: Math.floor(Math.random() * 999999999) + 1,
            customer_id: Math.floor(Math.random() * 999999) + 1,
            total: parseFloat((Math.random() * 9999.99 + 0.01).toFixed(2)),
            fecha: moment()
                .subtract(Math.floor(Math.random() * 365 * 3), 'days')
                .subtract(Math.floor(Math.random() * 24), 'hours')
                .subtract(Math.floor(Math.random() * 60), 'minutes')
                .format('YYYY-MM-DD HH:mm:ss')
        };
    }

    /**
     * Genera un archivo CSV de prueba con pocos registros para testing
     * @param {number} recordCount - Número de registros (por defecto 100)
     * @returns {Promise<string>} - Ruta del archivo generado
     */
    async generateTestCsv(recordCount = 100) {
        const filename = `test_sales_data_${recordCount}_records.csv`;
        const filepath = path.join(this.outputDir, filename);
        
        const writeStream = fs.createWriteStream(filepath);
        writeStream.write('id,order_id,customer_id,total,fecha\n');
        
        for (let id = 1; id <= recordCount; id++) {
            const record = this.generateRecord(id);
            writeStream.write(`${record.id},${record.order_id},${record.customer_id},${record.total},${record.fecha}\n`);
        }
        
        return new Promise((resolve, reject) => {
            writeStream.end();
            writeStream.on('finish', () => resolve(filepath));
            writeStream.on('error', reject);
        });
    }
}

module.exports = CsvGenerator;
