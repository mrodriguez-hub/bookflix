
# Bookflix — Frontend (Demo)

Versión **solo frontend** de Bookflix, pensada para usarse sin servidor. Ideal para prototipos, demos o catálogos estáticos de libros.

## Qué incluye
- `index.html` — página principal con buscador, ordenamiento, modal de detalles.
- `css/style.css` — estilos responsivos y modernos.
- `js/app.js` — lógica para cargar libros (desde `data/books.json`), buscar, ordenar, favoritos (almacenados en localStorage) e importar JSON.
- `data/books.json` — archivo de muestra con tres libros. Reemplazalo con tu propio JSON si lo deseas.
- `.gitignore` — recomendado para repos (ignora archivos de sistema y node_modules).


## Uso local (método simple)
1. Descargar o clonar este repo en tu máquina.
2. Abrir `index.html` en tu navegador (doble clic). *Nota:* algunas funciones como `fetch('data/books.json')` funcionan mejor si servís los archivos por HTTP (por ejemplo con `python -m http.server` en la carpeta raíz) porque algunos navegadores bloquean fetch con `file://` por políticas de CORS / orígenes.


### Servir con Python (recomendado para pruebas)
```bash
# desde la carpeta bookflix_frontend
python3 -m http.server 8000
# luego abrir http://localhost:8000 en tu navegador
```


## Cómo importar tus libros
El archivo `data/books.json` contiene un array de objetos con la forma:
```json
[
  {
    "id": "b1",
    "title": "Título",
    "author": "Autor",
    "year": 2020,
    "cover": "https://ruta/al/cover.jpg",
    "tags": ["tag1","tag2"],
    "description": "Descripción corta"
  }
]
```
También podés usar el botón **Importar JSON** para subir tu propio archivo desde la interfaz. Al importar, los libros se guardan en `localStorage` para mantenerlos en el navegador.


## Notas importantes
- Esta es una app **sin backend**. Los favoritos y la lista importada quedan en `localStorage` del navegador; si querés compartir datos entre dispositivos necesitás un backend.
- Si al abrir `index.html` el catálogo aparece vacío, probá sirviendo los archivos por HTTP (ver sección de Python arriba).


## Licencia / Créditos
Proyecto de demostración creado por Bookflix. Sentite libre de adaptarlo.
