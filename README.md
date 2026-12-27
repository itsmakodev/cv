# ItsMako · Marcos Velázquez Carmona

Portfolio bilingüe servido desde [GitHub Pages](https://itsmakodev.github.io/cv/) y visible en [itsmako.store](https://itsmako.store/).

## Desarrollo

Ejecuta `python3 -m http.server 8000` en la raíz y abre [localhost:8000](http://localhost:8000/). Los módulos ES necesitan un servidor HTTP. El sitio funciona sin compilación y sirve las fuentes y las imágenes desde el propio repositorio.

- `index.html` contiene los textos en español. Los atributos `data-en` y `data-en-label` incluyen las traducciones.
- `assets/css/styles.css` define los temas, la navegación y los tamaños de pantalla.
- `assets/js/main.js` controla las preferencias, la navegación, el archivo de proyectos y los diálogos.
- `assets/js/motion.js` utiliza D3 Motion Pro para las entradas, la respuesta al puntero y el indicador de navegación. Respeta la preferencia del sistema para reducir el movimiento.
- `curriculum.html` contiene la versión imprimible del CV.

## Comprobaciones antes de publicar

1. Revisa la portada a 320, 390, 768, 1024 y 1440 px, tanto en español como en inglés.
2. Prueba los dos temas, el menú móvil, la navegación con teclado y el cierre con Escape.
3. Abre las tres fichas, despliega los otros diez proyectos y comprueba los enlaces al CV, a GitHub y al correo.
4. Abre `/#itsmako-rewards` en local y comprueba que la ficha de ItsMako Rewards se despliega en ambos idiomas y enlaza a la aplicación.
5. Activa la reducción de movimiento. Comprueba que los controles siguen funcionando y que no hay desplazamientos animados.

Inter y Bebas Neue se distribuyen bajo la SIL Open Font License. Los textos de licencia están en `assets/fonts/`.
