const fs = require('fs');
const path = require('path');
const CsvGenerator = require('../src/CsvGenerator');

describe('CsvGenerator', () => {
    let generator;
    let testOutputDir;

    beforeEach(() => {
        generator = new CsvGenerator();
        testOutputDir = path.join(__dirname, 'test-output');
        
        // Crear directorio de test si no existe
        if (!fs.existsSync(testOutputDir)) {
            fs.mkdirSync(testOutputDir, { recursive: true });
        }
        
        // Cambiar directorio de salida para tests
        generator.outputDir = testOutputDir;
    });

    afterEach(() => {
        // Limpiar archivos de test
        if (fs.existsSync(testOutputDir)) {
            try {
                const files = fs.readdirSync(testOutputDir);
                files.forEach(file => {
                    try {
                        fs.unlinkSync(path.join(testOutputDir, file));
                    } catch (error) {
                        // Ignorar errores de archivos bloqueados
                        console.warn(`No se pudo eliminar archivo: ${file}`);
                    }
                });
                try {
                    fs.rmdirSync(testOutputDir);
                } catch (error) {
                    // Ignorar errores de directorio no vacío
                    console.warn(`No se pudo eliminar directorio: ${testOutputDir}`);
                }
            } catch (error) {
                // Ignorar errores generales de limpieza
                console.warn(`Error durante limpieza: ${error.message}`);
            }
        }
    });

    describe('generateRecord', () => {
        test('debe generar un registro con ID incremental', () => {
            const record1 = generator.generateRecord(1);
            const record2 = generator.generateRecord(2);
            
            expect(record1.id).toBe(1);
            expect(record2.id).toBe(2);
        });

        test('debe generar campos con tipos correctos', () => {
            const record = generator.generateRecord(1);
            
            expect(typeof record.id).toBe('number');
            expect(typeof record.order_id).toBe('number');
            expect(typeof record.customer_id).toBe('number');
            expect(typeof record.total).toBe('number');
            expect(typeof record.fecha).toBe('string');
        });

        test('debe generar total entre 0.01 y 10000', () => {
            const record = generator.generateRecord(1);
            
            expect(record.total).toBeGreaterThanOrEqual(0.01);
            expect(record.total).toBeLessThanOrEqual(10000);
        });

        test('debe generar fecha en formato correcto', () => {
            const record = generator.generateRecord(1);
            const fecha = require('moment')(record.fecha, 'YYYY-MM-DD HH:mm:ss');
            
            expect(fecha.isValid()).toBe(true);
        });
    });

    describe('generateBatch', () => {
        test('debe generar lote con número correcto de registros', () => {
            const batchData = generator.generateBatch(1, 10);
            const lines = batchData.trim().split('\n');
            
            expect(lines).toHaveLength(10);
        });

        test('debe generar registros con IDs secuenciales', () => {
            const batchData = generator.generateBatch(5, 8);
            const lines = batchData.trim().split('\n');
            
            lines.forEach((line, index) => {
                const id = parseInt(line.split(',')[0]);
                expect(id).toBe(5 + index);
            });
        });
    });

    describe('generateTestCsv', () => {
        test('debe generar archivo CSV de prueba', async () => {
            const filepath = await generator.generateTestCsv(5);
            
            expect(fs.existsSync(filepath)).toBe(true);
            
            const content = fs.readFileSync(filepath, 'utf8');
            const lines = content.trim().split('\n');
            
            expect(lines).toHaveLength(6); // 1 header + 5 registros
            expect(lines[0]).toBe('id,order_id,customer_id,total,fecha');
        });

        test('debe generar número correcto de registros', async () => {
            const filepath = await generator.generateTestCsv(3);
            
            const content = fs.readFileSync(filepath, 'utf8');
            const lines = content.trim().split('\n');
            
            expect(lines).toHaveLength(4); // 1 header + 3 registros
        });
    });

    describe('generateCsv', () => {
        test('debe generar archivo CSV grande', async () => {
            const filepath = await generator.generateCsv(1000);
            
            expect(fs.existsSync(filepath)).toBe(true);
            
            const content = fs.readFileSync(filepath, 'utf8');
            const lines = content.trim().split('\n');
            
            expect(lines).toHaveLength(1001); // 1 header + 1000 registros
        }, 30000); // Timeout más largo para archivos grandes

        test('debe manejar archivos muy grandes', async () => {
            const filepath = await generator.generateCsv(10000);
            
            expect(fs.existsSync(filepath)).toBe(true);
            
            const stats = fs.statSync(filepath);
            expect(stats.size).toBeGreaterThan(0);
        }, 60000);
    });
});
