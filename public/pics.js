// Foto misteriosa: nivel|tema|respuesta. El orden es el de los cuadros de pics.webp (12 por fila).
// Ilustraciones: Fluent Emoji, de Microsoft, licencia MIT. Ver LICENCIA-IMAGENES.txt.
(function (root) {
  const T = `
1|Animales|Elefante
1|Animales|Perro
1|Animales|Gato
1|Animales|Vaca
1|Animales|Chancho/Cerdo/Puerco
1|Animales|León
1|Animales|Rana/Sapo
1|Animales|Pingüino
1|Animales|Tortuga
1|Animales|Conejo
1|Animales|Mariposa
2|Animales|Llama/Alpaca
2|Animales|Pulpo
2|Animales|Tiburón
2|Animales|Delfín
2|Animales|Perezoso/Oso perezoso
2|Animales|Loro/Papagayo/Guacamayo
2|Animales|Caracol
2|Animales|Cangrejo
2|Animales|Koala
2|Animales|Cebra
3|Animales|Erizo
3|Animales|Nutria
3|Animales|Flamenco
3|Animales|Pavo real
3|Animales|Lagartija/Lagarto/Iguana
3|Animales|Murciélago
3|Animales|Escorpión/Alacrán
1|Comida|Pizza
1|Comida|Hamburguesa
1|Comida|Guineo/Banano/Plátano
1|Comida|Sandía
1|Comida|Fresa/Frutilla
1|Comida|Piña
1|Comida|Zanahoria
1|Comida|Arroz
1|Comida|Canguil/Palomitas
1|Comida|Torta/Pastel
2|Comida|Choclo/Maíz
2|Comida|Aguacate
2|Comida|Camarón
2|Comida|Tamal/Humita
2|Comida|Coco
2|Comida|Hot dog/Perro caliente
2|Comida|Taco
2|Comida|Mango
3|Comida|Ajo
3|Comida|Berenjena
3|Comida|Pretzel
3|Comida|Maní/Cacahuate
3|Comida|Fréjol/Frejoles/Porotos
3|Comida|Castaña
1|Lugares y transporte|Avión
1|Lugares y transporte|Bus/Autobús
1|Lugares y transporte|Bicicleta/Bici
1|Lugares y transporte|Casa
1|Lugares y transporte|Cohete
2|Lugares y transporte|Volcán
2|Lugares y transporte|Helicóptero
2|Lugares y transporte|Castillo
2|Lugares y transporte|Iglesia
2|Lugares y transporte|Canoa/Bote
2|Lugares y transporte|Tractor
2|Lugares y transporte|Rueda moscovita/Rueda de la fortuna/Noria
2|Lugares y transporte|Isla
3|Lugares y transporte|Teleférico
3|Lugares y transporte|Estadio
3|Lugares y transporte|Fuente/Pileta
3|Lugares y transporte|Ovni/Platillo volador/Nave espacial
1|Cosas|Guitarra
1|Cosas|Paraguas
1|Cosas|Balón de fútbol/Pelota/Balón
1|Cosas|Reloj despertador/Despertador/Reloj
1|Cosas|Televisor/Tele/Televisión
1|Cosas|Globo
1|Cosas|Oso de peluche/Peluche/Osito
2|Cosas|Escoba
2|Cosas|Mochila
2|Cosas|Trofeo/Copa
2|Cosas|Corona
2|Cosas|Árbol de Navidad
2|Cosas|Imán
2|Cosas|Martillo
2|Cosas|Cámara
2|Cosas|Saxofón/Saxo
2|Cosas|Cactus/Cacto
2|Cosas|Chancla/Sandalia
3|Cosas|Acordeón
3|Cosas|Brújula
3|Cosas|Microscopio
3|Cosas|Reloj de arena
3|Cosas|Imperdible
3|Cosas|Ancla
3|Cosas|Paracaídas
3|Cosas|Bumerán
3|Cosas|Yoyo/Yoyó`;
  const PICS = T.trim().split('\n').map((l, i) => { const [lv, theme, word] = l.split('|'); return { id: 'f' + i, theme, word, lv: +lv, src: 'pics.webp#' + i }; });
  if (typeof module !== 'undefined') module.exports = { PICS }; else root.PICS = PICS;
})(this);
