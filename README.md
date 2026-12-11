# Pijubix Awards 2026

Página de premiación entre amigos: nominados, votación, resultados en vivo y una ceremonia en pantalla completa.
Es HTML/CSS/JS puro (sin instalar nada) y está publicada con GitHub Pages:
https://notkingbryanpy.github.io/pijubix-awards/

## Estructura

```
index.html        página
css/styles.css    estilos y animaciones
js/config.js      lo único que hay que editar: nombres, fotos, categorías, PIN, Firebase
js/store.js       guardado de votos (Firebase o modo demo)
js/images.js      logo, mascota y favicon incrustados (WebP en base64)
js/app.js         lógica: inicio, votar, resultados, admin, ceremonia
```

## 1. Fotos

1. En GitHub: **Add file → Upload files**, sube las fotos (cuadradas de preferencia) y escribe `img/` delante del nombre para que queden en esa carpeta.
2. En `js/config.js` pon la ruta de cada una:

```js
{ id: "marcos", name: "Marcos Mojica", photo: "img/marcos.jpg" },
```

## 2. Base de datos para que todos voten (Firebase, gratis)

Sin esto, la página está en **modo demo** y cada quien solo ve sus propios votos.

1. Entra a https://console.firebase.google.com y crea un proyecto (sin Analytics).
2. Menú **Build → Realtime Database → Create database** → elige ubicación → **Start in test mode**.
3. Copia la URL que aparece arriba (algo como `https://tu-proyecto-default-rtdb.firebaseio.com`).
4. Pégala en `js/config.js` → `firebaseDbUrl`.
5. En la pestaña **Rules** de la base de datos pon esto (permite leer/escribir solo la carpeta de los premios):

```json
{
  "rules": {
    "pijubix-2026": { ".read": true, ".write": true },
    ".read": false,
    ".write": false
  }
}
```

> Es una página entre amigos: cualquiera con el enlace podría votar o tocar la base de datos.
> El PIN de admin solo evita que alguien entre al panel por accidente; no es seguridad real.

## Cómo se usa la noche de la ceremonia

1. Cada uno entra a **Votar**, elige quién es y vota las 17 categorías (no se puede votar por uno mismo).
2. El admin entra a **Admin** (PIN en `js/config.js`, por defecto `2026`) y ve quién falta.
3. **Iniciar ceremonia**: cierra la votación y abre la pantalla completa. Clic / espacio / → para avanzar:
   categoría → nominados → sobre → ganador. Esc para salir.
4. Cada sobre abierto aparece en vivo en la página **Resultados** de todos.
5. Al final se anuncia el **máximo ganador de la noche**.
