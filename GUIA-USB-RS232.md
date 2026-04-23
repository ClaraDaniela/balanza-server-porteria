# 🔌 Guía: Balanza con Adaptador USB-RS232

## Tu Conexión: Balanza → RS232 → USB → Computadora

Tu balanza usa un **adaptador conversor USB a RS232** (también llamado USB-Serial).

```
┌─────────┐      ┌──────────┐      ┌─────────────────┐      ┌──────────┐
│ Balanza │──────│ Cable    │──────│ Adaptador       │──────│ PC USB   │
│         │ RS232│ Serial   │ DB9  │ USB-RS232       │ USB  │          │
└─────────┘      └──────────┘      └─────────────────┘      └──────────┘
```

## ✅ Verificación Rápida

### Paso 1: Verificar que Windows reconoce el adaptador

1. **Presionar** `Win + X`
2. **Seleccionar** "Administrador de dispositivos"
3. **Expandir** "Puertos (COM y LPT)"
4. **Buscar** algo como:
   - `Prolific USB-to-Serial Comm Port (COM3)`
   - `USB Serial Port (COM5)`
   - `CH340 (COM4)`
   - `FTDI USB Serial Port (COM7)`

📝 **Anotar el número COM** (ej: COM3, COM5, etc.)

### Si NO aparece ningún puerto:

#### Opción A: Instalar drivers del adaptador

**Adaptadores comunes y sus drivers:**

1. **Prolific PL2303** (muy común en Argentina)
   - Descargar: http://www.prolific.com.tw/US/ShowProduct.aspx?p_id=225
   - Archivo: `PL2303_Prolific_DriverInstaller_vXXX.exe`

2. **FTDI FT232**
   - Descargar: https://ftdichip.com/drivers/vcp-drivers/
   - Windows instala automáticamente (usualmente)

3. **CH340/CH341** (muy económico, común en adaptadores genéricos)
   - Descargar: http://www.wch-ic.com/downloads/CH341SER_EXE.html
   - Archivo: `CH341SER.EXE`

#### Opción B: Probar el cable en otro puerto USB

A veces el puerto USB está dañado o deshabilitado.

---

## 🔧 Configuración del Servidor

### Opción 1: Detección Automática (Recomendado)

El servidor **detecta automáticamente** el adaptador USB-RS232. Solo:

1. Conectar la balanza
2. Ejecutar `iniciar-servidor.bat`
3. El servidor mostrará algo como:

```
📋 PUERTOS SERIE DISPONIBLES:
============================================================
1. Puerto: COM3
   Fabricante: Prolific Technology Inc.
   Producto: 2303
   Vendedor: 067b
------------------------------------------------------------
✓ Adaptador USB-RS232 detectado: COM3
============================================================
```

### Opción 2: Configuración Manual

Si la detección automática falla, editar `balanza-server.js` línea ~50:

```javascript
// CAMBIAR ESTA LÍNEA:
puertoBalanza = adaptadorUSB.path;

// POR ESTO (poner el COM que viste en el Administrador):
puertoBalanza = 'COM3'; // ⬅️ Tu puerto COM aquí
```

---

## ⚙️ Configurar Velocidad (BaudRate)

El adaptador USB-RS232 puede funcionar a diferentes velocidades. Probar en este orden:

### 1. Probar 9600 (más común)
```javascript
baudRate: 9600,  // ⬅️ DEFAULT, probar primero
```

### 2. Si no funciona, probar 4800
```javascript
baudRate: 4800,
```

### 3. Otras velocidades posibles
```javascript
baudRate: 19200,  // o 2400, 1200, 38400
```

---

## 🧪 Probar la Conexión con PuTTY

**Antes de usar el servidor**, verificar que la balanza envía datos:

### 1. Descargar PuTTY
https://www.putty.org/ → Descargar `putty.exe`

### 2. Configurar PuTTY
1. Abrir PuTTY
2. Tipo de conexión: **Serial**
3. Puerto serial: **COM3** (el tuyo)
4. Velocidad: **9600**
5. Click en **"Open"**

### 3. Ver los datos
Deberías ver algo como:
```
   125.50 kg
   125.52 kg
   125.48 kg
ST,GS,+00125.50,kg
```

Si ves algo → **¡Funciona!** El servidor también funcionará.

Si NO ves nada → Probar otras velocidades (4800, 19200, etc.)

---

## 🛠️ Problemas Comunes

### ❌ "Error al abrir puerto serial: Access denied"

**Causa:** Otro programa está usando el puerto.

**Solución:**
1. Cerrar programas que puedan usar el puerto:
   - Software de la balanza
   - Otros terminales seriales
   - Arduino IDE
   - PuTTY
2. Reiniciar la computadora
3. Reintentar

---

### ❌ "Error al abrir puerto serial: File not found"

**Causa:** Puerto COM incorrecto o driver no instalado.

**Solución:**
1. Verificar en Administrador de Dispositivos
2. Instalar drivers (ver sección arriba)
3. Cambiar el puerto manualmente en el código

---

### ❌ El servidor inicia pero dice "modo DEMO"

**Causa:** No detectó el puerto o no pudo abrirlo.

**Solución:**
1. Verificar que la balanza esté **encendida**
2. Verificar cable conectado firmemente
3. Revisar que el puerto COM sea correcto
4. Probar configuración manual (ver arriba)

---

### ❌ Se conecta pero no llegan datos (peso siempre en 0)

**Causa:** Velocidad (BaudRate) incorrecta o balanza en modo incorrecto.

**Solución:**
1. **Probar con PuTTY primero** (ver sección arriba)
2. Cambiar BaudRate (probar 4800, 9600, 19200)
3. Verificar configuración de la balanza:
   - Debe estar en modo "Transmisión Continua" o "Auto Print"
   - Consultar manual de la balanza

---

## 📋 Checklist Final

Antes de contactar soporte, verificar:

- [ ] Adaptador USB conectado
- [ ] Balanza encendida
- [ ] Driver instalado (aparece en Administrador de Dispositivos)
- [ ] Puerto COM identificado
- [ ] PuTTY muestra datos
- [ ] BaudRate correcto en el código
- [ ] Ningún otro programa usando el puerto
- [ ] Firewall permite el puerto 3000

---

## 🎯 Configuración Típica para Argentina

**Balanza Industrial Argentina** (mayoría de casos):

```javascript
serialPort = new SerialPort({
    path: 'COM3',           // ⬅️ Tu puerto COM aquí
    baudRate: 9600,         // ⬅️ Más común
    dataBits: 8,
    parity: 'none',
    stopBits: 1
});
```

---

## 💡 Tip Pro

Si tu balanza tiene un display digital con menú, buscar en el menú:

- **"Comunicación"** o **"COMM"**
- Verificar que esté en:
  - Modo: **"Continuo"** o **"Auto"**
  - Velocidad: **9600** bps
  - Protocolo: **Standard** o **Toledo**

---

## 📞 ¿Necesitas más ayuda?

Si después de todos estos pasos no funciona, revisar los logs del servidor:

```bash
npm start
```

Y enviar los logs que aparecen, especialmente:
- Lista de puertos detectados
- Mensajes de error
- Datos crudos recibidos (si aparecen)
