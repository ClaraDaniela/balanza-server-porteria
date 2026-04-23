# ⚙️ Configuración de Inicio Automático

## 🎯 Objetivo
Que el servidor se ejecute automáticamente al encender la PC de portería, sin que nadie tenga que hacer nada.

---

## 📋 INSTALACIÓN ÚNICA (Solo hacer UNA vez)

### Paso 1: Instalar Node.js

1. Descargar Node.js desde: **https://nodejs.org/**
2. Descargar la versión **LTS** (recomendada)
3. Ejecutar el instalador
4. Siguiente → Siguiente → **Instalar**
5. **Reiniciar la computadora** cuando termine

---

### Paso 2: Preparar la carpeta del servidor

1. Descomprimir **balanza-server.zip**
2. Copiar la carpeta completa a una ubicación fija, por ejemplo:
   ```
   C:\BalanzaServer\
   ```
   ⚠️ **IMPORTANTE:** NO mover esta carpeta después de configurar el inicio automático

3. Abrir la carpeta `C:\BalanzaServer\`
4. Hacer **doble click** en `iniciar-servidor-auto.bat`
5. Esperar a que aparezca: **"✅ Servidor listo y esperando conexiones"**
6. Si funciona correctamente, continuar al Paso 3

---

### Paso 3: Configurar inicio automático con Windows

#### OPCIÓN A: Carpeta de Inicio (Más simple)

1. Presionar `Win + R`
2. Escribir: `shell:startup` y presionar Enter
3. Se abre la carpeta "Inicio"
4. **Hacer click derecho** dentro de la carpeta → **Nuevo** → **Acceso directo**
5. En "Ubicación del elemento" poner:
   ```
   C:\BalanzaServer\iniciar-invisible.vbs
   ```
6. Click en **Siguiente**
7. Nombre: `Servidor Balanza Portería`
8. Click en **Finalizar**

✅ **Listo!** El servidor se iniciará automáticamente al encender la PC (sin ventanas visibles)

---

#### OPCIÓN B: Tarea Programada (Más robusto)

Si necesitas que funcione incluso antes de que alguien inicie sesión:

1. Presionar `Win + R`
2. Escribir: `taskschd.msc` y presionar Enter
3. Click en **"Crear tarea básica..."**
4. Nombre: `Servidor Balanza Portería`
5. Click **Siguiente**

**Desencadenador:**
- Seleccionar: **"Al iniciar el equipo"**
- Click **Siguiente**

**Acción:**
- Seleccionar: **"Iniciar un programa"**
- Click **Siguiente**

**Programa:**
- Programa o script: `C:\Windows\System32\wscript.exe`
- Agregar argumentos: `C:\BalanzaServer\iniciar-invisible.vbs`
- Click **Siguiente**

**Finalizar:**
- Marcar ☑ **"Abrir el cuadro de diálogo Propiedades..."**
- Click **Finalizar**

**En la ventana de Propiedades:**
- Pestaña **General**:
  - Marcar ☑ **"Ejecutar con los privilegios más altos"**
  - Marcar ☑ **"Ejecutar tanto si el usuario inició sesión como si no"**
- Pestaña **Condiciones**:
  - Desmarcar ☐ **"Iniciar la tarea solo si el equipo está conectado a la corriente alterna"**
- Click **Aceptar**
- Poner la contraseña del usuario de Windows si pide

✅ **Listo!** El servidor se iniciará antes del login de Windows

---

## 🧪 Probar el inicio automático

1. **Reiniciar la computadora**
2. Esperar 30 segundos después de que cargue Windows
3. Desde otra PC en la red, abrir el navegador:
   ```
   http://[IP-DE-PORTERIA]:3000
   ```
4. Deberías ver la interfaz del monitor de balanza

---

## ✅ Verificar que el servidor está corriendo

### Método 1: Administrador de Tareas
1. Presionar `Ctrl + Shift + Esc`
2. Ir a la pestaña **"Detalles"**
3. Buscar **"node.exe"**
4. Si aparece → ✅ El servidor está corriendo

### Método 2: Desde otra PC
1. Abrir navegador
2. Ir a: `http://[IP-PC-PORTERIA]:3000/health`
3. Debería mostrar: `{"status":"ok",...}`

---

## 🔧 Configuración de Red

### Obtener la IP de la PC de portería:

1. Presionar `Win + R`
2. Escribir: `cmd` y presionar Enter
3. Escribir: `ipconfig` y presionar Enter
4. Buscar **"Dirección IPv4"** (ejemplo: `192.168.1.105`)

### Permitir el servidor en el Firewall de Windows:

1. Buscar **"Firewall de Windows Defender"**
2. Click en **"Configuración avanzada"**
3. Click en **"Reglas de entrada"** (izquierda)
4. Click en **"Nueva regla..."** (derecha)
5. Tipo de regla: **Puerto** → Siguiente
6. Protocolo: **TCP**
7. Puerto local específico: **3000** → Siguiente
8. Acción: **Permitir la conexión** → Siguiente
9. Perfil: Marcar **Dominio, Privado y Público** → Siguiente
10. Nombre: **Servidor Balanza Portería** → Finalizar

---

## 🌐 URL para tu aplicación

Una vez todo configurado, tu aplicación podrá consumir el peso desde:

```
http://192.168.1.105:3000/peso
```

(Reemplazar `192.168.1.105` por la IP real de la PC de portería)

**Ejemplo de consumo:**
```javascript
fetch('http://192.168.1.105:3000/peso')
  .then(response => response.json())
  .then(data => {
    console.log(`Peso: ${data.valor} ${data.unidad}`);
    console.log(`Estable: ${data.estable}`);
  });
```

---

## 🛑 Detener el servidor (si es necesario)

Si necesitas detener el servidor manualmente:

1. Presionar `Ctrl + Shift + Esc` (Administrador de Tareas)
2. Ir a **"Detalles"**
3. Buscar **"node.exe"**
4. Click derecho → **"Finalizar tarea"**

---

## 📝 Logs del servidor

El servidor guarda un log básico en:
```
C:\BalanzaServer\servidor.log
```

Puedes abrirlo con el Bloc de notas para ver cuándo se inició.

---

## ❓ Problemas Comunes

### El servidor no inicia al encender la PC

**Solución 1:** Verificar que el acceso directo esté en la carpeta correcta
```
Win + R → shell:startup
```

**Solución 2:** Verificar la ruta en el acceso directo
- Click derecho en el acceso directo → Propiedades
- Debe decir: `C:\BalanzaServer\iniciar-invisible.vbs`

**Solución 3:** Usar Tarea Programada (Opción B) en lugar de carpeta Inicio

---

### La PC de portería no tiene contraseña

Si Windows pide contraseña al configurar la Tarea Programada y no hay contraseña:

1. No usar la Tarea Programada
2. Usar solo la **Opción A** (Carpeta de Inicio)
3. O establecer una contraseña al usuario de Windows

---

### Cambié la ubicación de la carpeta

Si moviste la carpeta después de configurar:

1. Eliminar el acceso directo o tarea anterior
2. Volver a crear el acceso directo con la nueva ubicación

---

## 📞 Soporte

Si después de seguir estos pasos algo no funciona:

1. Verificar que Node.js esté instalado: abrir `cmd` y escribir `node --version`
2. Probar manualmente con doble click en `iniciar-servidor-auto.bat`
3. Verificar los logs en `servidor.log`
4. Verificar el Firewall de Windows
5. Verificar que el puerto COM9 siga siendo el mismo (Administrador de dispositivos)

---

## ✅ Checklist Final

Antes de dar por terminada la instalación:

- [ ] Node.js instalado
- [ ] Carpeta en ubicación fija (C:\BalanzaServer\)
- [ ] Servidor funciona con `iniciar-servidor-auto.bat`
- [ ] Acceso directo creado en carpeta Inicio
- [ ] PC reiniciada y servidor inicia automáticamente
- [ ] Firewall configurado (puerto 3000 permitido)
- [ ] URL accesible desde otra PC
- [ ] Balanza enviando datos correctamente

---

## 📊 Configuración Actual

**Puerto COM:** COM9  
**Adaptador:** Prolific PL2303GT USB Serial  
**Velocidad:** 9600 bps  
**Puerto HTTP:** 3000  
**Inicio:** Automático al encender PC  

**Endpoint principal:** `http://[IP-PORTERIA]:3000/peso`
