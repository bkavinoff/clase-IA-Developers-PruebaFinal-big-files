const CsvGenerator = require('./src/CsvGenerator');
const CsvProcessor = require('./src/CsvProcessor');

async function main() {
    try {
        console.log('🚀 Iniciando generación de archivo CSV con 1,000,000 de registros...');
        
        const generator = new CsvGenerator();
        const inputFile = await generator.generateCsv(1000000);
        
        console.log(`✅ Archivo CSV generado exitosamente: ${inputFile}`);
        console.log('📊 Procesando datos para generar resumen agrupado...');
        
        const processor = new CsvProcessor();
        const outputFile = await processor.processCsv(inputFile);
        
        console.log(`✅ Archivo de resumen generado exitosamente: ${outputFile}`);
        console.log('🎉 Proceso completado exitosamente!');
        
    } catch (error) {
        console.error('❌ Error durante la ejecución:', error.message);
        process.exit(1);
    }
}

// Ejecutar solo si es el archivo principal
if (require.main === module) {
    main();
}

module.exports = { main };
