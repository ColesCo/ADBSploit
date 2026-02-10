# ADBSploit
una herramienta basada en Python para explotar y administrar dispositivos Android a través de ADB

## Demo web: Escritorio narrativo con dos agentes

Se añadió una interfaz web tipo **sistema operativo** con:
- Archivo/ícono **Chat Femenino**.
- Archivo/ícono **Chat Masculino**.
- Archivo/ícono **Bloc de notas** con el texto: **"Busca el final de esta historia."**.

Los dos chats intercambian contexto entre sí y se adaptan al hilo narrativo usando la API de Chat Completions de OpenAI.

### Ejecutar (compatible con vista previa)
```bash
python3 -m http.server 8000
```
Luego abre en tu navegador (por orden recomendado):
1. `http://localhost:8000`
2. `http://localhost:8000/public/index.html`
3. `http://localhost:8000/web/index.html`

También se añadió `404.html` con redirección automática para entornos de preview que inician en rutas no estándar.

### Uso
1. Introduce tu `OpenAI API Key` en la barra inferior.
2. Pulsa **Guardar**.
3. Escribe en cualquiera de los dos chats.
4. El otro chat recibirá automáticamente el contexto y responderá adaptándose a la historia.
