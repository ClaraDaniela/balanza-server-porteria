const { SerialPort } = require('serialport');

console.log('========================================');
console.log('  DIAGNÓSTICO DE BALANZA - v1.0');
console.log('========================================\n');

async function diagnosticar() {
    try {
        // 1. Listar puertos disponibles
        console.log('📋 1. PUERTOS SERIE DETECTADOS:\n');
        const ports = await SerialPort.list();
        
        if (ports.length === 0) {
            console.log('❌ NO se detectaron puertos serie.\n');
            console.log('Posibles causas:');
            console.log('  - Adaptador USB-RS232 no conectado');
            console.log('  - Driver no instalado');
            console.log('  - Cable defectuoso\n');
            console.log('Solución:');
            console.log('  1. Verificar conexión física');
            console.log('  2. Instalar drivers (ver GUIA-USB-RS232.md)');
            console.log('  3. Abrir Administrador de Dispositivos (Windows)\n');
            return;
        }
        
        ports.forEach((port, index) => {
            console.log(`Puerto ${index + 1}:`);
            console.log(`  Ruta: ${port.path}`);
            console.log(`  Fabricante: ${port.manufacturer || 'Desconocido'}`);
            console.log(`  ID Producto: ${port.productId || 'N/A'}`);
            console.log(`  ID Vendedor: ${port.vendorId || 'N/A'}`);
            
            // Identificar tipo de adaptador
            if (port.manufacturer?.includes('Prolific')) {
                console.log('  Tipo: ✓ Adaptador USB-RS232 Prolific PL2303');
            } else if (port.manufacturer?.includes('FTDI')) {
                console.log('  Tipo: ✓ Adaptador USB-RS232 FTDI FT232');
            } else if (port.manufacturer?.includes('CH340') || port.manufacturer?.includes('CH341')) {
                console.log('  Tipo: ✓ Adaptador USB-RS232 CH340/CH341');
            }
            console.log('');
        });
        
        // 2. Probar conexión
        console.log('📡 2. PROBANDO CONEXIÓN:\n');
        
        for (const port of ports) {
            console.log(`Probando ${port.path}...`);
            
            const velocidades = [9600, 4800, 19200, 2400];
            
            for (const baud of velocidades) {
                try {
                    const testPort = new SerialPort({
                        path: port.path,
                        baudRate: baud,
                        dataBits: 8,
                        parity: 'none',
                        stopBits: 1,
                        autoOpen: false
                    });
                    
                    await new Promise((resolve, reject) => {
                        testPort.open((err) => {
                            if (err) {
                                reject(err);
                            } else {
                                console.log(`  ✓ ${baud} bps - Conexión exitosa`);
                                testPort.close();
                                resolve();
                            }
                        });
                    });
                    
                } catch (error) {
                    console.log(`  ✗ ${baud} bps - ${error.message}`);
                }
            }
            console.log('');
        }
        
        // 3. Recomendaciones
        console.log('========================================');
        console.log('📝 RECOMENDACIONES:\n');
        
        const adaptadorUSB = ports.find(p => 
            p.manufacturer?.includes('FTDI') ||
            p.manufacturer?.includes('Prolific') ||
            p.manufacturer?.includes('CH340') ||
            p.manufacturer?.includes('CH341')
        );
        
        if (adaptadorUSB) {
            console.log('✓ Adaptador USB-RS232 detectado correctamente');
            console.log(`  Usar puerto: ${adaptadorUSB.path}`);
            console.log('  Velocidad recomendada: 9600 bps');
            console.log('');
            console.log('Siguiente paso:');
            console.log('  1. Editar balanza-server.js');
            console.log(`  2. Cambiar path a: '${adaptadorUSB.path}'`);
            console.log('  3. Ejecutar: npm start');
        } else {
            console.log('⚠ No se detectó adaptador USB-RS232 conocido');
            console.log('  Puede ser un modelo genérico');
            console.log(`  Intentar con: ${ports[0].path}`);
        }
        
        console.log('');
        console.log('Para más ayuda, ver:');
        console.log('  - README.md');
        console.log('  - GUIA-USB-RS232.md');
        console.log('  - CONFIGURACION-BALANZAS.md');
        console.log('========================================\n');
        
    } catch (error) {
        console.error('Error durante diagnóstico:', error.message);
    }
}

diagnosticar();
