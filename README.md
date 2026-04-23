# 📊 Servidor de Balanza - API HTTP

Aplicación Node.js que lee el peso de una balanza industrial conectada por puerto serial (RS232/USB) y lo expone mediante una API HTTP REST para que otras aplicaciones puedan consumirlo en la red.

## 🔌 Compatible con Adaptadores USB-RS232

✅ **¿Tu balanza tiene un adaptador USB?** Este servidor funciona perfectamente con adaptadores USB-RS232 (conversor Serial a USB). Ver [GUIA-USB-RS232.md](GUIA-USB-RS232.md) para instrucciones específicas.

Típicamente la conexión es:
```
Balanza → Cable RS232 → Adaptador USB-RS232 → PC
```

## 🚀 Instalación Rápida

### 1. Instalar Node.js
Descargar e instalar desde: https://nodejs.org/ (versión LTS recomendada)

### 2. Instalar dependencias
Abrir terminal/CMD en la carpeta del proyecto y ejecutar:
```bash
npm install
```

### 3. Configurar la balanza
Editar el archivo `balanza-server.js` líneas 35-41:

**Si usas adaptador USB-RS232:** El servidor detecta automáticamente el adaptador. Solo asegúrate de tener el driver instalado. Ver [GUIA-USB-RS232.md](GUIA-USB-RS232.md) para detalles.

**Configuración manual (si es necesario):**
```javascript
serialPort = new SerialPort({
    path: 'COM1',        // ⚠️ CAMBIAR: COM1, COM2, COM3 (Windows) | /dev/ttyUSB0 (Linux)
    baudRate: 9600,      // ⚠️ VERIFICAR: común 9600, 4800, 19200
    dataBits: 8,
    parity: 'none',
    stopBits: 1
});
```

💡 **Tip:** Ejecutar `iniciar-servidor.bat` y el servidor te mostrará todos los puertos disponibles.

### 4. Iniciar el servidor
```bash
npm start
```

## 🔧 Configuración según tu balanza

### Parámetros comunes por marca:

**Toledo/Mettler:**
- BaudRate: 9600
- DataBits: 8
- Parity: none
- StopBits: 1

**Systel:**
- BaudRate: 9600
- DataBits: 7
- Parity: even
- StopBits: 1

**Accura:**
- BaudRate: 4800
- DataBits: 8
- Parity: none
- StopBits: 1

## 📡 Endpoints disponibles

### GET /peso
Retorna el peso actual en formato JSON simple:
```json
{
  "valor": 125.50,
  "unidad": "kg",
  "timestamp": "2025-02-05T14:30:00.000Z",
  "estable": true
}
```

**Ejemplo de consumo desde tu app:**
```javascript
fetch('http://192.168.1.100:3000/peso')
  .then(res => res.json())
  .then(data => {
    console.log(`Peso: ${data.valor} ${data.unidad}`);
  });
```

### GET /api/peso
Retorna información extendida:
```json
{
  "success": true,
  "data": {
    "valor": 125.50,
    "unidad": "kg",
    "timestamp": "2025-02-05T14:30:00.000Z",
    "estable": true
  },
  "servidor": {
    "puerto": 3000,
    "timestamp": "2025-02-05T14:30:01.000Z"
  }
}
```

### GET /health
Estado del servidor y conexión con la balanza:
```json
{
  "status": "ok",
  "balanza": "conectada",
  "ultimaLectura": "2025-02-05T14:30:00.000Z"
}
```

### GET /
Interfaz web de monitoreo en tiempo real

## 🌐 Acceso desde la red

### Obtener tu IP:
**Windows:**
```cmd
ipconfig
```
Buscar "Dirección IPv4" (ej: 192.168.1.100)

**Linux:**
```bash
ip addr
```

### Permitir acceso en Firewall (Windows):
1. Buscar "Firewall de Windows Defender"
2. Click en "Configuración avanzada"
3. Reglas de entrada → Nueva regla
4. Tipo: Puerto
5. Puerto TCP específico: 3000
6. Permitir conexión
7. Nombre: "Balanza Server"

### URLs para tu aplicación:
```
http://192.168.1.100:3000/peso
http://192.168.1.100:3000/api/peso
```

## 🔍 Solución de problemas

### "Error al abrir puerto serial"
1. **¿Usas adaptador USB-RS232?** Ver [GUIA-USB-RS232.md](GUIA-USB-RS232.md) para troubleshooting detallado
2. Verificar que la balanza esté encendida y conectada
3. Identificar el puerto correcto:
   - Windows: Administrador de dispositivos → Puertos COM
   - Linux: `ls /dev/tty*`
4. Verificar que ningún otro programa esté usando el puerto
5. Ajustar permisos (Linux): `sudo chmod 666 /dev/ttyUSB0`
6. **Instalar drivers del adaptador** (Prolific, FTDI, CH340) - ver guía USB-RS232

### "Cannot find module 'serialport'"
```bash
npm install
```

### La balanza no responde
1. Verificar cables de conexión
2. Probar diferentes baudRate (9600, 4800, 19200)
3. Verificar configuración de la balanza (modo de transmisión continua)
4. Ver datos crudos en consola para ajustar el parser

### Modo DEMO
Si no hay balanza conectada, el servidor inicia automáticamente en modo DEMO generando pesos aleatorios cada 2 segundos.

## 📱 Ejemplo de consumo desde navegador

```html
<!DOCTYPE html>
<html>
<head>
    <title>Peso en vivo</title>
</head>
<body>
    <h1 id="peso">Cargando...</h1>
    <script>
        setInterval(() => {
            fetch('http://192.168.1.100:3000/peso')
                .then(res => res.json())
                .then(data => {
                    document.getElementById('peso').textContent = 
                        `${data.valor} ${data.unidad}`;
                });
        }, 1000);
    </script>
</body>
</html>
```

## 🔄 Ejecutar como servicio (opcional)

### Windows - usando PM2:
```bash
npm install -g pm2
pm2 start balanza-server.js --name balanza
pm2 save
pm2 startup
```

### Linux - systemd:
Crear archivo `/etc/systemd/system/balanza.service`:
```ini
[Unit]
Description=Balanza Server
After=network.target

[Service]
Type=simple
User=tu-usuario
WorkingDirectory=/ruta/al/proyecto
ExecStart=/usr/bin/node balanza-server.js
Restart=always

[Install]
WantedBy=multi-user.target
```

Activar:
```bash
sudo systemctl enable balanza
sudo systemctl start balanza
```

## 📝 Notas importantes

- El servidor corre en el puerto 3000 por defecto (modificable en la línea 8)
- Los datos se actualizan en tiempo real según los envíe la balanza
- Compatible con la mayoría de balanzas industriales con salida serial
- Incluye CORS habilitado para consumo desde cualquier dominio
- En modo DEMO funciona sin balanza conectada

## 🆘 Soporte

Si la balanza no es detectada o los datos no se parsean correctamente, revisar los logs en la consola donde se ejecuta `npm start`. Los datos crudos que llegan de la balanza se muestran para facilitar el debugging.
