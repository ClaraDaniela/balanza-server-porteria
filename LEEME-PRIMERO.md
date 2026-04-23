# 🎯 GUÍA RÁPIDA - Servidor de Balanza Portería

## ✅ Configuración Actual

- **Puerto COM:** COM9 (Prolific PL2303GT)
- **Configurado para inicio automático:** Sí
- **Sin intervención manual necesaria:** Sí

---

## 📦 INSTALACIÓN (Solo hacer UNA vez)

### 1. Instalar Node.js
- Ir a: https://nodejs.org/
- Descargar versión **LTS**
- Instalar con opciones por defecto
- **Reiniciar PC**

### 2. Colocar carpeta en ubicación fija
- Descomprimir este ZIP a: `C:\BalanzaServer\`
- **NO mover la carpeta después**

### 3. Probar manualmente
- Doble click en: `iniciar-servidor-auto.bat`
- Debe aparecer: "✅ Servidor listo"
- Si funciona → continuar al paso 4

### 4. Configurar inicio automático
- Presionar: `Win + R`
- Escribir: `shell:startup` + Enter
- Click derecho en la carpeta → Nuevo → Acceso directo
- Ubicación: `C:\BalanzaServer\iniciar-invisible.vbs`
- Nombre: `Servidor Balanza`
- Finalizar

### 5. Configurar Firewall
- Buscar: "Firewall de Windows"
- Configuración avanzada
- Reglas de entrada → Nueva regla
- Puerto → TCP → Puerto 3000
- Permitir conexión
- Nombre: "Servidor Balanza"

### 6. Reiniciar PC y verificar
- Reiniciar la computadora
- Esperar 30 segundos
- Doble click en: `verificar-servidor.bat`
- Debe decir: "[OK] El servidor está CORRIENDO"

---

## 🌐 Consumir desde tu aplicación

### Obtener IP de la PC de portería:
```
Win + R → cmd → ipconfig
```
Buscar "Dirección IPv4" (ej: 192.168.1.105)

### Endpoint para tu app:
```
http://192.168.1.105:3000/peso
```

### Ejemplo JavaScript:
```javascript
fetch('http://192.168.1.105:3000/peso')
  .then(res => res.json())
  .then(data => {
    console.log(`Peso: ${data.valor} ${data.unidad}`);
    console.log(`Estable: ${data.estable}`);
  });
```

### Respuesta JSON:
```json
{
  "valor": 125.50,
  "unidad": "kg",
  "timestamp": "2025-02-05T14:30:00.000Z",
  "estable": true
}
```

---

## 🔧 Archivos incluidos

| Archivo | Uso |
|---------|-----|
| `iniciar-invisible.vbs` | Inicio automático (invisible) |
| `iniciar-servidor-auto.bat` | Inicio manual (con ventana) |
| `verificar-servidor.bat` | Verificar si está corriendo |
| `balanza-server.js` | Código del servidor |
| `INSTALACION-INICIO-AUTOMATICO.md` | Guía detallada completa |

---

## ✅ Verificar funcionamiento

### Método 1: Script de verificación
```
Doble click en: verificar-servidor.bat
```

### Método 2: Administrador de Tareas
```
Ctrl + Shift + Esc → Detalles → Buscar "node.exe"
```

### Método 3: Navegador (desde otra PC)
```
http://[IP-PORTERIA]:3000
```

---

## 🛑 Detener el servidor (si necesario)

```
Ctrl + Shift + Esc → Detalles → node.exe → Finalizar tarea
```

---

## 📞 Problemas?

1. Verificar instalación de Node.js: `cmd → node --version`
2. Ver guía completa: `INSTALACION-INICIO-AUTOMATICO.md`
3. Ver logs: `servidor.log`
4. Verificar puerto COM en Administrador de Dispositivos

---

## 📋 Checklist

- [ ] Node.js instalado
- [ ] Carpeta en C:\BalanzaServer\
- [ ] Servidor probado manualmente
- [ ] Acceso directo en carpeta Inicio
- [ ] Firewall configurado
- [ ] PC reiniciada y funciona
- [ ] Accesible desde la red

**Una vez completado, la PC de portería solo necesita estar encendida. El servidor iniciará automáticamente sin intervención.**
