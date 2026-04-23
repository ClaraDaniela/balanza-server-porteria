# 🔧 Guía de Configuración por Modelo de Balanza

## Configuraciones Comunes en Argentina

### 🏭 Balanzas Toledo (Mettler Toledo)

**Modelos:** 8142, 8530, IND560, IND780

**Configuración Serial:**
```javascript
path: 'COM1',           // Verificar en Administrador de Dispositivos
baudRate: 9600,
dataBits: 8,
parity: 'none',
stopBits: 1
```

**Formato de datos típico:**
```
ST,GS,+00125.50,kg
```
- ST = Stable (estable)
- GS = Gross weight (peso bruto)
- +00125.50 = peso
- kg = unidad

**Configuración en balanza:**
- Modo: Continuo o por demanda
- Protocolo: Toledo Standard
- Velocidad: 9600 bps

---

### 🏭 Balanzas Systel

**Modelos:** Calesita, Clipse, Micra Plus

**Configuración Serial:**
```javascript
path: 'COM1',
baudRate: 9600,
dataBits: 7,              // ⚠️ Nota: 7 bits
parity: 'even',           // ⚠️ Nota: paridad par
stopBits: 1
```

**Formato de datos típico:**
```
   125.50 kg
```

**Configuración en balanza:**
- Menu → Comunicaciones
- Modo: Automático
- Velocidad: 9600

---

### 🏭 Balanzas Accura

**Modelos:** SB-51, SB-53, Línea Industrial

**Configuración Serial:**
```javascript
path: 'COM1',
baudRate: 4800,           // ⚠️ Nota: 4800 bps
dataBits: 8,
parity: 'none',
stopBits: 1
```

**Formato de datos típico:**
```
+0125.50
```

---

### 🏭 Balanzas Epelsa

**Modelos:** RC, SC, BC

**Configuración Serial:**
```javascript
path: 'COM1',
baudRate: 9600,
dataBits: 8,
parity: 'none',
stopBits: 1
```

**Formato de datos típico:**
```
125.50 KG S
```
- S = Stable (estable)
- M = Moving (en movimiento)

---

### 🏭 Balanzas KRETZ (Línea Industrial)

**Configuración Serial:**
```javascript
path: 'COM1',
baudRate: 9600,
dataBits: 8,
parity: 'none',
stopBits: 1
```

**Formato de datos típico:**
```
+000125.50KG
```

---

## 🔌 Identificar el Puerto COM en Windows

### Método 1: Administrador de Dispositivos
1. Presionar `Win + X`
2. Seleccionar "Administrador de dispositivos"
3. Expandir "Puertos (COM y LPT)"
4. Buscar el puerto de la balanza (ej: COM1, COM3, COM5)

### Método 2: PowerShell
```powershell
Get-WmiObject Win32_SerialPort | Select-Object Name, DeviceID
```

### Método 3: Desde Node.js
El servidor automáticamente lista los puertos disponibles al iniciar.

---

## 🐧 Identificar el Puerto en Linux

```bash
# Listar todos los puertos
ls /dev/tty*

# Puertos USB comunes
ls /dev/ttyUSB*
ls /dev/ttyACM*

# Ver información detallada
dmesg | grep tty
```

**Dar permisos:**
```bash
sudo chmod 666 /dev/ttyUSB0
# O agregar usuario al grupo dialout
sudo usermod -a -G dialout $USER
```

---

## 📋 Protocolo de Prueba

### 1. Verificar conexión física
- Cable serial conectado
- Balanza encendida
- LED de transmisión parpadeando (si tiene)

### 2. Probar con terminal serial

**Windows - PuTTY:**
1. Descargar PuTTY: https://www.putty.org/
2. Seleccionar "Serial"
3. Puerto: COM1 (el que corresponda)
4. Speed: 9600
5. Click "Open"
6. Debería ver los datos llegando

**Linux - minicom:**
```bash
sudo apt install minicom
minicom -D /dev/ttyUSB0 -b 9600
```

### 3. Configurar el parser

Si los datos que ves en la terminal no coinciden con el formato esperado, modificar la función `procesarDatosBalanza()` en `balanza-server.js`.

---

## 🛠️ Personalización del Parser

Si tu balanza envía un formato diferente, editar la función en líneas 70-95:

```javascript
function procesarDatosBalanza(data) {
    const limpio = data.trim();
    console.log('Datos recibidos:', limpio); // Ver qué llega
    
    // AGREGAR TU PATRÓN PERSONALIZADO AQUÍ
    // Ejemplo para formato "PESO:125.50:KG"
    if (limpio.includes('PESO:')) {
        const partes = limpio.split(':');
        ultimoPeso = {
            valor: parseFloat(partes[1]),
            unidad: partes[2].toLowerCase(),
            timestamp: new Date().toISOString(),
            estable: true,
            raw: limpio
        };
        return;
    }
    
    // ... resto del código
}
```

---

## 🔄 Modo de Transmisión de la Balanza

La mayoría de las balanzas tienen modos:

### Modo Continuo
La balanza envía el peso constantemente (cada X milisegundos).
- ✅ Ideal para este servidor
- No requiere solicitudes

### Modo Por Demanda
La balanza solo envía cuando se le solicita.
- Requiere enviar comandos (ej: "P\r\n")
- Modificar código para enviar solicitudes periódicas:

```javascript
setInterval(() => {
    if (serialPort && serialPort.isOpen) {
        serialPort.write('P\r\n'); // Comando común para solicitar peso
    }
}, 1000); // Cada segundo
```

---

## 📞 Soporte Adicional

Si tu balanza no está listada aquí:

1. Consultar el manual de la balanza (sección "Comunicación Serial" o "RS232")
2. Contactar al fabricante para obtener protocolo de comunicación
3. Usar terminal serial (PuTTY/minicom) para ver el formato de datos
4. Modificar el parser según sea necesario

**Datos necesarios del manual:**
- Velocidad (baud rate)
- Bits de datos
- Paridad
- Bits de parada
- Formato del mensaje
- Modo de transmisión
