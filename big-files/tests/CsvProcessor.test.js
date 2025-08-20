const fs = require('fs');
const path = require('path');
const CsvProcessor = require('../src/CsvProcessor');
const CsvGenerator = require('../src/CsvGenerator');

describe('CsvProcessor', () => {
    let processor;
    let generator;
    let testOutputDir;

    beforeEach(() => {
        processor = new CsvProcessor();
        generator = new CsvGenerator();
        testOutputDir = path.join(__dirname, 'test-output');
        
        // Crear directorio de test si no existe
        if (!fs.existsSync(testOutputDir)) {
            fs.mkdirSync(testOutputDir, { recursive: true });
        }
        
        // Cambiar directorio de salida para tests
        processor.outputDir = testOutputDir;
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

    describe('calculateStandardDeviation', () => {
        test('debe calcular desviación típica correctamente', () => {
            const values = [2, 4, 4, 4, 5, 5, 7, 9];
            const mean = 5;
            const expectedDeviation = 2;
            
            const result = processor.calculateStandardDeviation(values, mean);
            expect(result).toBeCloseTo(expectedDeviation, 1);
        });

        test('debe retornar 0 para un solo valor', () => {
            const values = [5];
            const mean = 5;
            
            const result = processor.calculateStandardDeviation(values, mean);
            expect(result).toBe(0);
        });

        test('debe retornar 0 para array vacío', () => {
            const values = [];
            const mean = 0;
            
            const result = processor.calculateStandardDeviation(values, mean);
            expect(result).toBe(0);
        });
    });

    describe('processRow', () => {
        test('debe procesar fila válida correctamente', () => {
            const stats = new Map();
            const row = {
                fecha: '2023-05-15 14:30:00',
                total: '150.50'
            };
            
            processor.processRow(row, stats);
            
            const key = '2023-05';
            expect(stats.has(key)).toBe(true);
            
            const stat = stats.get(key);
            expect(stat.year).toBe(2023);
            expect(stat.month).toBe(5);
            expect(stat.count).toBe(1);
            expect(stat.total).toBe(150.50);
            expect(stat.min).toBe(150.50);
            expect(stat.max).toBe(150.50);
        });

        test('debe ignorar filas con fecha inválida', () => {
            const stats = new Map();
            const row = {
                fecha: 'fecha-invalida',
                total: '150.50'
            };
            
            processor.processRow(row, stats);
            
            expect(stats.size).toBe(0);
        });

        test('debe ignorar filas con total inválido', () => {
            const stats = new Map();
            const row = {
                fecha: '2023-05-15 14:30:00',
                total: 'no-es-numero'
            };
            
            processor.processRow(row, stats);
            
            expect(stats.size).toBe(0);
        });

        test('debe acumular estadísticas para el mismo mes', () => {
            const stats = new Map();
            const row1 = { fecha: '2023-05-15 14:30:00', total: '100.00' };
            const row2 = { fecha: '2023-05-20 16:45:00', total: '200.00' };
            
            processor.processRow(row1, stats);
            processor.processRow(row2, stats);
            
            const key = '2023-05';
            const stat = stats.get(key);
            
            expect(stat.count).toBe(2);
            expect(stat.total).toBe(300.00);
            expect(stat.min).toBe(100.00);
            expect(stat.max).toBe(200.00);
        });
    });

    describe('processTestCsv', () => {
        test('debe procesar archivo CSV de prueba', async () => {
            // Generar archivo de prueba
            const testFile = await generator.generateTestCsv(10);
            
            // Procesar el archivo
            const stats = await processor.processTestCsv(testFile);
            
            expect(stats.size).toBeGreaterThan(0);
            
            // Verificar que las estadísticas tienen la estructura correcta
            for (const [key, stat] of stats) {
                expect(stat).toHaveProperty('year');
                expect(stat).toHaveProperty('month');
                expect(stat).toHaveProperty('count');
                expect(stat).toHaveProperty('total');
                expect(stat).toHaveProperty('min');
                expect(stat).toHaveProperty('max');
                expect(stat).toHaveProperty('values');
            }
        });
    });

    describe('generateSummaryFile', () => {
        test('debe generar archivo de resumen correctamente', async () => {
            const stats = new Map();
            
            // Agregar datos de prueba
            stats.set('2023-01', {
                year: 2023,
                month: 1,
                count: 5,
                total: 500,
                min: 50,
                max: 150,
                values: [50, 100, 100, 150, 100]
            });
            
            stats.set('2023-02', {
                year: 2023,
                month: 2,
                count: 3,
                total: 300,
                min: 80,
                max: 120,
                values: [80, 100, 120]
            });
            
            const outputFile = path.join(testOutputDir, 'test_summary.csv');
            await processor.generateSummaryFile(stats, outputFile);
            
            expect(fs.existsSync(outputFile)).toBe(true);
            
            const content = fs.readFileSync(outputFile, 'utf8');
            const lines = content.trim().split('\n');
            
            expect(lines).toHaveLength(3); // 1 header + 2 meses
            
            // Verificar encabezados
            expect(lines[0]).toBe('year,month,ventas_count,ventas_total,ventas_min,ventas_max,ventas_media,ventas_desviacion_tipica');
            
            // Verificar primer mes
            const firstMonth = lines[1].split(',');
            expect(firstMonth[0]).toBe('2023');
            expect(firstMonth[1]).toBe('1');
            expect(firstMonth[2]).toBe('5');
            expect(firstMonth[3]).toBe('500.00');
            expect(firstMonth[4]).toBe('50.00');
            expect(firstMonth[5]).toBe('150.00');
            expect(firstMonth[6]).toBe('100.00');
        });
    });

    describe('processCsv', () => {
        test('debe procesar archivo CSV completo', async () => {
            // Generar archivo de prueba más grande
            const testFile = await generator.generateTestCsv(100);
            
            // Procesar el archivo
            const outputFile = await processor.processCsv(testFile);
            
            expect(fs.existsSync(outputFile)).toBe(true);
            
            const content = fs.readFileSync(outputFile, 'utf8');
            const lines = content.trim().split('\n');
            
            expect(lines.length).toBeGreaterThan(1); // Al menos header + 1 mes
            expect(lines[0]).toBe('year,month,ventas_count,ventas_total,ventas_min,ventas_max,ventas_media,ventas_desviacion_tipica');
        }, 30000);
    });
});
