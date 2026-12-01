# Thrift Help

Aplicación móvil-first para llevar finanzas personales en colones costarricenses. Está construida con HTML, CSS y JavaScript estándar, sin frameworks ni TypeScript.

## Inicio rápido

Puedes abrir `index.html` directamente para revisar la interfaz. Para probar la instalación como aplicación Android, el service worker y las notificaciones, sirve la carpeta con HTTPS o desde `localhost`.

Ejemplo con Node.js:

```bash
node -e "const h=require('http'),f=require('fs'),p=require('path');h.createServer((q,s)=>{const file=p.join(process.cwd(),q.url==='/'?'/index.html':q.url);f.readFile(file,(e,d)=>{s.statusCode=e?404:200;s.end(e?'Not found':d);});}).listen(4173)"
```

Después abre `http://localhost:4173`.

## Lo que ya incluye

- Panel móvil con balance total, resumen y actividad reciente.
- Cuenta principal editable y cuentas adicionales personalizadas.
- Registro de gastos, ingresos y transferencias.
- Categorías sugeridas y categorías creadas por el usuario.
- Metas de ahorro con barra de avance y reducción del progreso.
- Pagos habituales con generación automática al abrir la aplicación.
- Historial visible de acciones y movimientos automáticos.
- Modo oscuro único, optimizado para uso móvil.
- Datos persistentes en el dispositivo mediante almacenamiento local.
- Exportación de una copia JSON de los datos.
- Manifiesto y service worker preparados para instalar como PWA en Android.
- Acceso rápido "Anotar gasto" desde el menú contextual de la app instalada y desde una notificación con acción.
- Acción "🎙 Hablar" en la notificación y dictado por voz para completar monto, descripción y categoría.
- Sincronización opcional con Supabase mediante cuenta de usuario y RLS.
- Solicitud de permisos y base para recordatorios del dispositivo.

## Estructura

- `index.html`: entrada HTML y metadatos de instalación.
- `src/main.js`: estado local, navegación, formularios y lógica de la aplicación.
- `src/styles.css`: sistema visual responsive basado en el logo de Thrift Help.
- `manifest.webmanifest`: configuración de instalación como PWA.
- `sw.js`: caché offline y soporte base para notificaciones.
- `referencia/`: logo e imágenes visuales entregadas para el diseño.

## Próxima etapa

La interfaz ya funciona como prototipo local. La siguiente etapa puede conectar Supabase para registro con correo y contraseña, sincronización opcional y notificaciones más confiables cuando la aplicación no esté abierta.
