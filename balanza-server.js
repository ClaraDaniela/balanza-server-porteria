const express = require('express');
const { SerialPort } = require('serialport');
const { ReadlineParser } = require('@serialport/parser-readline');

const app = express();
const PORT = 3000;

// Variable global para almacenar el último peso leído
let ultimoPeso = {
    valor: 0,
    unidad: 'kg',
    timestamp: new Date().toISOString(),
    estable: false
};

// Configuración del puerto serial (ajustar según tu balanza)
let serialPort = null;
let parser = null;

// Función para inicializar la balanza
async function inicializarBalanza() {
    try {
        // Listar puertos disponibles
        const ports = await SerialPort.list();
        console.log('\n📋 PUERTOS SERIE DISPONIBLES:');
        console.log('='.repeat(60));
        
        if (ports.length === 0) {
            console.log('⚠️  No se detectaron puertos serie.');
            console.log('   Verificar que el adaptador USB-RS232 esté conectado.');
            console.log('   En Windows: Buscar "Administrador de dispositivos"');
            console.log('='.repeat(60));
        }
        
        ports.forEach((port, index) => {
            console.log(`${index + 1}. Puerto: ${port.path}`);
            console.log(`   Fabricante: ${port.manufacturer || 'Desconocido'}`);
            console.log(`   Producto: ${port.productId || 'N/A'}`);
            console.log(`   Vendedor: ${port.vendorId || 'N/A'}`);
            console.log('-'.repeat(60));
        });
        
        // Buscar adaptador USB común (FTDI, Prolific, CH340)
        let puertoBalanza = null;
        
        // Priorizar adaptadores USB conocidos
        const adaptadorUSB = ports.find(p => 
            p.manufacturer?.includes('FTDI') ||
            p.manufacturer?.includes('Prolific') ||
            p.manufacturer?.includes('CH340') ||
            p.manufacturer?.includes('Silicon Labs') ||
            p.manufacturer?.includes('USB-SERIAL')
        );
        
        // Configuración fija para portería - Prolific PL2303GT en COM9
        puertoBalanza = 'COM9';
        
        if (adaptadorUSB) {
            console.log(`✓ Adaptador USB-RS232 detectado: ${adaptadorUSB.path}`);
        }
        
        console.log(`📌 Usando puerto configurado: ${puertoBalanza}`);
        console.log('='.repeat(60));
        
        serialPort = new SerialPort({
            path: puertoBalanza,
            baudRate: 9600, // Común: 9600, 4800, 19200
            dataBits: 8,
            parity: 'none',
            stopBits: 1,
            autoOpen: false
        });

        // Parser para leer líneas completas
        parser = serialPort.pipe(new ReadlineParser({ delimiter: '\r\n' }));

        // Abrir puerto
        serialPort.open((err) => {
            if (err) {
                console.error('Error al abrir puerto serial:', err.message);
                console.log('Ejecutando en modo DEMO sin balanza conectada');
                iniciarModoDEMO();
                return;
            }
            console.log(`✓ Balanza conectada en ${puertoBalanza}`);
            
            // ===== NUEVO: Solicitar peso continuamente =====
            console.log('📡 Iniciando solicitud periódica de peso (cada 1 segundo)...');
            setInterval(() => {
                if (serialPort && serialPort.isOpen) {
                    // Comando 'P' es el más común para solicitar peso
                    // Si no funciona, probar: 'W\r\n', 'S\r\n', o solo '\r\n'
                    serialPort.write('P\r\n');
                }
            }, 1000); // Cada 1 segundo
            // ===== FIN NUEVO =====
        });

        // Evento cuando llegan datos
        parser.on('data', (data) => {
            console.log('Datos recibidos:', data);
            procesarDatosBalanza(data);
        });

        // Manejo de errores
        serialPort.on('error', (err) => {
            console.error('Error en puerto serial:', err.message);
        });

    } catch (error) {
        console.error('Error al inicializar balanza:', error.message);
        console.log('Ejecutando en modo DEMO');
        iniciarModoDEMO();
    }
}

// Función para procesar datos de la balanza
function procesarDatosBalanza(data) {
    try {
        // Limpieza de datos
        const limpio = data.trim();
        
        // Patrones comunes de balanzas:
        // "  125.50 kg"
        // "ST,GS,+00125.50,kg"
        // "125.50"
        
        let peso = 0;
        let unidad = 'kg';
        let estable = false;

        // Patrón 1: Peso con unidad (ej: "125.50 kg")
        const patron1 = limpio.match(/([-+]?\d+\.?\d*)\s*(kg|g|lb|t)?/i);
        
        // Patrón 2: Formato con comas (ej: "ST,GS,+00125.50,kg")
        const patron2 = limpio.split(',');
        
        if (patron2.length >= 3) {
            // Formato con comas
            estable = patron2[0].includes('ST');
            peso = parseFloat(patron2[2]);
            unidad = patron2[3] || 'kg';
        } else if (patron1) {
            // Formato simple
            peso = parseFloat(patron1[1]);
            unidad = patron1[2] || 'kg';
            estable = !limpio.includes('US'); // US = inestable
        }

        // Actualizar peso global
        if (!isNaN(peso)) {
            ultimoPeso = {
                valor: peso,
                unidad: unidad.toLowerCase(),
                timestamp: new Date().toISOString(),
                estable: estable,
                raw: limpio
            };
        }
    } catch (error) {
        console.error('Error procesando datos:', error.message);
    }
}

// Modo DEMO para pruebas sin balanza
function iniciarModoDEMO() {
    console.log('⚠️  MODO DEMO ACTIVADO');
    console.log('   Generando pesos aleatorios cada 2 segundos');
    setInterval(() => {
        ultimoPeso = {
            valor: parseFloat((Math.random() * 1000).toFixed(2)),
            unidad: 'kg',
            timestamp: new Date().toISOString(),
            estable: Math.random() > 0.3,
            demo: true
        };
    }, 2000);
}

// ========== ENDPOINTS API ==========

// Middleware CORS
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type');
    next();
});

// Endpoint principal - obtener peso actual
app.get('/peso', (req, res) => {
    res.json(ultimoPeso);
});

// Endpoint alternativo con más información
app.get('/api/peso', (req, res) => {
    res.json({
        success: true,
        data: ultimoPeso,
        servidor: {
            puerto: PORT,
            timestamp: new Date().toISOString()
        }
    });
});

// Endpoint de salud del servidor
app.get('/health', (req, res) => {
    res.json({
        status: 'ok',
        balanza: serialPort?.isOpen ? 'conectada' : 'desconectada',
        ultimaLectura: ultimoPeso.timestamp
    });
});

// Página de prueba HTML
app.get('/', (req, res) => {
    res.send(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Monitor de Balanza</title>
            <meta charset="UTF-8">
            <style>
                body {
                    font-family: Arial, sans-serif;
                    max-width: 800px;
                    margin: 50px auto;
                    padding: 20px;
                    background: #f5f5f5;
                }
                .container {
                    background: white;
                    padding: 30px;
                    border-radius: 10px;
                    box-shadow: 0 2px 10px rgba(0,0,0,0.1);
                }
                .peso-display {
                    font-size: 72px;
                    font-weight: bold;
                    color: #2c3e50;
                    text-align: center;
                    margin: 30px 0;
                }
                .unidad {
                    font-size: 36px;
                    color: #7f8c8d;
                }
                .info {
                    background: #ecf0f1;
                    padding: 15px;
                    border-radius: 5px;
                    margin: 20px 0;
                }
                .estable {
                    display: inline-block;
                    padding: 5px 15px;
                    border-radius: 20px;
                    font-weight: bold;
                }
                .estable.si {
                    background: #2ecc71;
                    color: white;
                }
                .estable.no {
                    background: #e74c3c;
                    color: white;
                }
                .endpoints {
                    background: #34495e;
                    color: white;
                    padding: 20px;
                    border-radius: 5px;
                    margin-top: 20px;
                }
                .endpoint {
                    margin: 10px 0;
                    font-family: monospace;
                }
                .demo-badge {
                    background: #f39c12;
                    color: white;
                    padding: 5px 10px;
                    border-radius: 5px;
                    font-size: 12px;
                    display: inline-block;
                    margin-left: 10px;
                }
            </style>
        </head>
        <body>
            <div class="container">
                <h1>🔷 Monitor de Balanza - Portería</h1>
                
                <div class="peso-display">
                    <span id="peso">0.00</span>
                    <span class="unidad" id="unidad">kg</span>
                    <span id="demo-badge" class="demo-badge" style="display: none;">DEMO</span>
                </div>
                
                <div class="info">
                    <p><strong>Estado:</strong> <span class="estable" id="estable">---</span></p>
                    <p><strong>Última actualización:</strong> <span id="timestamp">---</span></p>
                </div>
                
                <div class="endpoints">
                    <h3>📡 Endpoints disponibles:</h3>
                    <div class="endpoint">GET http://[TU-IP]:3000/peso</div>
                    <div class="endpoint">GET http://[TU-IP]:3000/api/peso</div>
                    <div class="endpoint">GET http://[TU-IP]:3000/health</div>
                </div>
            </div>
            
            <script>
                function actualizarPeso() {
                    fetch('/peso')
                        .then(res => res.json())
                        .then(data => {
                            document.getElementById('peso').textContent = 
                                parseFloat(data.valor).toFixed(2);
                            document.getElementById('unidad').textContent = data.unidad;
                            
                            const estableEl = document.getElementById('estable');
                            estableEl.textContent = data.estable ? 'ESTABLE' : 'INESTABLE';
                            estableEl.className = 'estable ' + (data.estable ? 'si' : 'no');
                            
                            const fecha = new Date(data.timestamp);
                            document.getElementById('timestamp').textContent = 
                                fecha.toLocaleString('es-AR');
                            
                            // Mostrar badge si está en modo DEMO
                            const demoBadge = document.getElementById('demo-badge');
                            if (data.demo) {
                                demoBadge.style.display = 'inline-block';
                            } else {
                                demoBadge.style.display = 'none';
                            }
                        })
                        .catch(err => console.error('Error:', err));
                }
                
                // Actualizar cada segundo
                actualizarPeso();
                setInterval(actualizarPeso, 1000);
            </script>
        </body>
        </html>
    `);
});

// Iniciar servidor
app.listen(PORT, '0.0.0.0', async () => {
    console.log('='.repeat(60));
    console.log('🚀 SERVIDOR DE BALANZA - PORTERÍA');
    console.log('='.repeat(60));
    console.log(`📍 Acceder desde cualquier PC de la red:`);
    console.log(`   http://[IP-DE-ESTA-PC]:${PORT}/peso`);
    console.log('='.repeat(60));
    console.log(`⚙️  Puerto configurado: COM9 (Prolific PL2303GT)`);
    console.log(`⚙️  Velocidad: 9600 bps`);
    console.log('='.repeat(60));
    
    // Inicializar balanza
    await inicializarBalanza();
    
    console.log('='.repeat(60));
    console.log('✅ Servidor listo y esperando conexiones');
    console.log('💡 Minimizar esta ventana (NO cerrarla)');
    console.log('='.repeat(60));
});

// Manejo de cierre
process.on('SIGINT', () => {
    console.log('\n👋 Cerrando servidor...');
    if (serialPort && serialPort.isOpen) {
        serialPort.close();
    }
    process.exit(0);
});