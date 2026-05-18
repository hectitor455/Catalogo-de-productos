// Importa el módulo 'http' de Node.js para crear un servidor web
const http = require('http');
// Importa el módulo 'fs' (file system) para leer archivos del disco
const fs = require('fs');
// Importa el módulo 'path' para manejar rutas de archivos
const path = require('path');

// Define el puerto donde correrá el servidor (8001 por defecto, o la variable de entorno PORT)
const port = process.env.PORT || 8001;
// Obtiene la ruta absoluta de la carpeta donde está este archivo (directorio actual)
const baseDir = __dirname;

// Objeto que mapea extensiones de archivo a sus tipos MIME (para indicar al navegador qué tipo de contenido es)
const mime = {
  '.html':'text/html',           // Archivos HTML
  '.css':'text/css',             // Archivos CSS (estilos)
  '.js':'application/javascript', // Archivos JavaScript
  '.png':'image/png',            // Imágenes PNG
  '.jpg':'image/jpeg',           // Imágenes JPG
  '.jpeg':'image/jpeg',          // Imágenes JPEG
  '.gif':'image/gif',            // Imágenes GIF
  '.svg':'image/svg+xml',        // Imágenes SVG
  '.json':'application/json',    // Archivos JSON (datos)
};

// Crea un servidor HTTP que responde a cada solicitud
const server = http.createServer((req, res) => {
  // Intenta procesar la solicitud dentro de un bloque try-catch para manejar errores
  try {
    // Obtiene la ruta de la URL (sin parámetros de consulta como ?foo=bar)
    let reqPath = decodeURI(req.url.split('?')[0]);
    // Si el usuario accede a la raíz (/), redirige a /catalogo.html
    if (reqPath === '/') reqPath = '/catalogo.html';
    // Construye la ruta completa del archivo combinando el directorio base con la ruta solicitada
    const filePath = path.join(baseDir, reqPath);

    // Verifica si el archivo existe y es un archivo (no una carpeta)
    fs.stat(filePath, (err, stats) => {
      // Si hay error o no es un archivo
      if (err || !stats.isFile()) {
        // Establece el código de estado HTTP 404 (No encontrado)
        res.statusCode = 404;
        // Define el tipo de contenido como texto plano con codificación UTF-8
        res.setHeader('Content-Type', 'text/plain; charset=utf-8');
        // Envía el mensaje de error y cierra la conexión
        res.end('404 - Archivo no encontrado');
        return;
      }

      // Obtiene la extensión del archivo (ej: .html, .jpg)
      const ext = path.extname(filePath).toLowerCase();
      // Establece el encabezado Content-Type según la extensión del archivo (o un tipo genérico por defecto)
      res.setHeader('Content-Type', mime[ext] || 'application/octet-stream');
      // Abre un stream (flujo) para leer el archivo en pedazos, no de una sola vez
      const stream = fs.createReadStream(filePath);
      // Si hay un error al leer el archivo
      stream.on('error', () => {
        // Establece el código de estado HTTP 500 (Error interno del servidor)
        res.statusCode = 500;
        // Envía un mensaje de error
        res.end('500 - Error al leer el archivo');
      });
      // Envía el contenido del archivo al navegador
      stream.pipe(res);
    });
  } catch (e) {
    // Captura cualquier error no manejado
    // Establece el código de estado HTTP 500
    res.statusCode = 500;
    // Envía un mensaje de error genérico
    res.end('500 - Error interno');
  }
});

// Inicia el servidor en el puerto especificado
server.listen(port, () => {
  // Cuando el servidor está listo, imprime un mensaje en la consola
  console.log(`Servidor estático iniciado en http://localhost:${port}`);
});

