const CsvGenerator = require('./src/CsvGenerator');
const CsvProcessor = require('./src/CsvProcessor');

async function exampleUsage() {
    console.log('🚀 Ejemplo de uso del Generador y Procesador de CSV\n');
    
    // Ejemplo 1: Archivo pequeño para pruebas
    console.log('📝 Ejemplo 1: Generando archivo pequeño (1,000 registros)');
    try {
        const generator = new CsvGenerator();
        const smallFile = await generator.generateCsv(1000);
        console.log(`✅ Archivo generado: ${smallFile}\n`);
        
        const processor = new CsvProcessor();
        const smallSummary = await processor.processCsv(smallFile);
        console.log(`✅ Resumen generado: ${smallSummary}\n`);
        
    } catch (error) {
        console.error('❌ Error:', error.message);
    }
    
    // Ejemplo 2: Archivo mediano
    console.log('📝 Ejemplo 2: Generando archivo mediano (10,000 registros)');
    try {
        const generator = new CsvGenerator();
        const mediumFile = await generator.generateCsv(10000);
        console.log(`✅ Archivo generado: ${mediumFile}\n`);
        
        const processor = new CsvProcessor();
        const mediumSummary = await processor.processCsv(mediumFile);
        console.log(`✅ Resumen generado: ${mediumSummary}\n`);
        
    } catch (error) {
        console.error('❌ Error:', error.message);
    }
    
    console.log('💡 Para generar 1,000,000 de registros, ejecuta: npm start');
    console.log('💡 Para ejecutar tests: npm test');
}

// Ejecutar solo si es el archivo principal
if (require.main === module) {
    exampleUsage();
}

module.exports = { exampleUsage };
