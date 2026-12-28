// "El último en pie": nivel|pregunta corta|correcta|tres opciones parecidas, para confundir.
(function (root) {
  const T = `
1|¿Cuál está bien escrita?|Zanahoria|Sanahoria|Zanaoria|Zanhaoria
1|¿Cuál está bien escrita?|Huevo|Uevo|Huebo|Webo
1|¿Cuál está bien escrita?|Cabeza|Cabesa|Caveza|Cavesa
1|¿Cuál está bien escrita?|Estrella|Estreya|Extrella|Estrela
1|¿Cuál está bien escrita?|Lluvia|Yuvia|Llubia|Yubia
1|¿Cuál está bien escrita?|Ambulancia|Anbulancia|Ambulansia|Hambulancia
1|¿Cuál está bien escrita?|Piscina|Picina|Pisina|Pizcina
1|¿Cuál está bien escrita?|Bicicleta|Bisicleta|Visicleta|Bicisleta
2|¿Cuál está bien escrita?|Vergüenza|Verguenza|Vergüensa|Bergüenza
2|¿Cuál está bien escrita?|Exagerar|Exajerar|Hexagerar|Esagerar
2|¿Cuál está bien escrita?|Absorber|Absorver|Abzorber|Avsorber
2|¿Cuál está bien escrita?|Excelente|Exelente|Ecselente|Exselente
2|¿Cuál está bien escrita?|Cónyuge|Cónyugue|Cónyuje|Cónllugue
2|¿Cuál está bien escrita?|Espontáneo|Expontáneo|Espontanio|Expontanio
2|¿Cuál está bien escrita?|Desarrollo|Desarollo|Dezarrollo|Desarroyo
2|¿Cuál está bien escrita?|Izquierda|Isquierda|Hizquierda|Izqierda
2|¿Cuál está bien escrita?|Prohibir|Proibir|Prohivir|Proivir
2|¿Cuál está bien escrita?|Bahía|Baía|Vahía|Bajía
3|¿Cuál está bien escrita?|Exhausto|Exausto|Eshausto|Exahusto
3|¿Cuál está bien escrita?|Idiosincrasia|Idiosincracia|Ideosincrasia|Ideosincracia
3|¿Cuál está bien escrita?|Inflación|Inflacción|Imflación|Inflasión
3|¿Cuál está bien escrita?|Adolescente|Adolecente|Adolesente|Hadolescente
3|¿Cuál está bien escrita?|Exuberante|Exhuberante|Exuverante|Exhuverante
3|¿Cuál está bien escrita?|Rehén|Reén|Rrehén|Rején
1|¿Cuál es la capital de España?|Madrid|Barcelona|Valencia|Sevilla
1|¿Cuál es la capital de Italia?|Roma|Milán|Venecia|Nápoles
1|¿Cuál es la capital de Estados Unidos?|Washington D. C.|Nueva York|Los Ángeles|Chicago
2|¿Cuál es la capital de Brasil?|Brasilia|Río de Janeiro|São Paulo|Salvador
2|¿Cuál es la capital de China?|Pekín|Shanghái|Hong Kong|Cantón
2|¿Cuál es la capital de la India?|Nueva Delhi|Bombay|Calcuta|Bangalore
2|¿Cuál es la capital de Alemania?|Berlín|Múnich|Hamburgo|Fráncfort
2|¿Cuál es la capital de Venezuela?|Caracas|Maracaibo|Valencia|Mérida
2|¿Cuál es la capital de Uruguay?|Montevideo|Punta del Este|Colonia|Salto
3|¿Cuál es la capital de Suiza?|Berna|Zúrich|Ginebra|Basilea
3|¿Cuál es la capital de Escocia?|Edimburgo|Glasgow|Aberdeen|Dundee
3|¿Cuál es la capital de Hungría?|Budapest|Bucarest|Belgrado|Bratislava
3|¿Cuál es la capital de Rumania?|Bucarest|Budapest|Belgrado|Bratislava
3|¿Cuál es la capital de Serbia?|Belgrado|Bucarest|Budapest|Bratislava
3|¿Cuál es la capital de los Países Bajos?|Ámsterdam|La Haya|Róterdam|Utrecht
3|¿Cuál es la capital de los Emiratos Árabes Unidos?|Abu Dabi|Dubái|Doha|Mascate
3|¿Cuál es la capital de Catar?|Doha|Dubái|Abu Dabi|Manama
1|¿Cuál es la capital del Guayas?|Guayaquil|Durán|Milagro|Daule
2|¿Cuál es la capital de Manabí?|Portoviejo|Manta|Chone|Jipijapa
2|¿Cuál es la capital de El Oro?|Machala|Pasaje|Huaquillas|Santa Rosa
2|¿Cuál es la capital de Cotopaxi?|Latacunga|Salcedo|Pujilí|Saquisilí
2|¿Cuál es la capital de Chimborazo?|Riobamba|Guano|Alausí|Guamote
2|¿Cuál es la capital de Imbabura?|Ibarra|Otavalo|Cotacachi|Atuntaqui
2|¿Cuál es la capital de la provincia de Santa Elena?|Santa Elena|Salinas|La Libertad|Montañita
3|¿Cuál es la capital del Cañar?|Azogues|Cañar|La Troncal|Biblián
3|¿Cuál es la capital de Morona Santiago?|Macas|Sucúa|Puyo|Gualaquiza
3|¿Cuál es la capital de Sucumbíos?|Nueva Loja|Shushufindi|Cascales|Loreto
3|¿Cuál es la capital de Napo?|Tena|Archidona|Baeza|Puyo
3|¿Cuál es la capital de la provincia de Bolívar?|Guaranda|San Miguel|Chillanes|Caluma
1|¿En qué provincia está Atacames?|Esmeraldas|Manabí|Santa Elena|Guayas
2|¿En qué provincia está la playa de Salinas?|Santa Elena|Guayas|Manabí|El Oro
2|¿En qué provincia está Puerto López?|Manabí|Santa Elena|Esmeraldas|Guayas
2|¿En qué provincia está Mindo?|Pichincha|Imbabura|Santo Domingo|Cotopaxi
2|¿En qué provincia está Vilcabamba?|Loja|Zamora Chinchipe|Azuay|El Oro
3|¿En qué provincia está Zaruma?|El Oro|Loja|Azuay|Zamora Chinchipe
3|¿En qué provincia está Gualaceo?|Azuay|Cañar|Loja|Chimborazo
3|¿En qué provincia está Alausí?|Chimborazo|Cañar|Bolívar|Tungurahua
3|¿En qué provincia está Quevedo?|Los Ríos|Guayas|Cotopaxi|Manabí
3|¿En qué provincia está Píllaro?|Tungurahua|Cotopaxi|Chimborazo|Pastaza
1|¿Qué volcán está más cerca de Quito?|Pichincha|Cotopaxi|Cayambe|Antisana
2|¿Cuándo fue la Batalla de Pichincha?|24 de mayo de 1822|24 de mayo de 1830|10 de agosto de 1809|9 de octubre de 1820
2|¿Cuándo se independizó Guayaquil?|9 de octubre de 1820|9 de octubre de 1822|3 de noviembre de 1820|10 de agosto de 1820
3|¿Cuándo se independizó Cuenca?|3 de noviembre de 1820|3 de noviembre de 1822|9 de octubre de 1820|12 de abril de 1820
2|¿En qué año empezó el Ecuador a usar el dólar?|2000|1999|2001|1998
2|¿En qué año fue Ecuador a su primer Mundial?|2002|1998|2006|2001
2|¿En qué año ganó Liga de Quito la Libertadores?|2008|2007|2009|2006
2|¿En qué año ganó Jefferson Pérez el oro olímpico?|1996|1992|2000|1994
3|¿En qué año ganó Carapaz el Giro de Italia?|2019|2018|2020|2021
2|¿Quién fue el primer presidente del Ecuador?|Juan José Flores|Vicente Rocafuerte|José Joaquín de Olmedo|Vicente Ramón Roca
2|¿Cuántas provincias tiene el Ecuador?|24|22|23|25
2|¿A qué altura está Quito, más o menos?|2850 metros|2580 metros|3250 metros|2250 metros
3|¿Cuánto mide el Chimborazo?|6263 metros|6236 metros|6623 metros|6362 metros
3|¿Cuánto mide el Cotopaxi?|5897 metros|5987 metros|5798 metros|5789 metros
1|¿Cuál es el orden de la bandera del Ecuador, de arriba abajo?|Amarillo, azul, rojo|Amarillo, rojo, azul|Azul, amarillo, rojo|Rojo, azul, amarillo
1|¿Qué se siente al decir "¡achachay!"?|Frío|Calor|Asco|Dolor
1|¿Qué se siente al decir "¡arrarray!"?|Calor|Frío|Asco|Miedo
1|¿Qué se siente al decir "¡atatay!"?|Asco|Frío|Calor|Hambre
1|Verde majado en forma de bola:|Bolón|Tigrillo|Corviche|Patacón
1|Rodaja gruesa de verde, aplastada y frita:|Patacón|Chifle|Bolón|Corviche
2|Verde majado y revuelto con huevo y queso:|Tigrillo|Bolón|Corviche|Patacón
2|Masa de choclo molido envuelta en su propia hoja:|Humita|Quimbolito|Tamal|Ayampaco
3|Pastelito dulce y esponjoso en hoja de achira:|Quimbolito|Humita|Tamal|Ayampaco
2|Sopa espesa de papa, queso y aguacate:|Locro|Fanesca|Viche|Sancocho
2|Sopa manabita con maní y pescado:|Viche|Locro|Fanesca|Encebollado
1|¿Cuántas patas tiene una araña?|8|6|10|7
1|¿Cuántos minutos hay en dos horas?|120|100|140|90
1|¿Cuántos lados tiene un octágono?|8|6|7|10
1|¿Cuánto es una docena y media?|18|16|20|24
1|¿Cuántas patas suman tres perros?|12|9|10|16
1|¿Cuántos días tiene un año normal?|365|364|366|360
2|¿Cuántas letras tiene el abecedario español?|27|26|28|29
2|¿Cuántas cartas tiene la baraja de póquer sin comodines?|52|48|50|54
2|¿Cuántos segundos hay en cinco minutos?|300|350|250|500
2|¿Cuántas horas tiene una semana?|168|164|172|148
2|¿Cuántos huesos tiene normalmente un adulto?|206|208|203|216
2|¿Cuántas teclas tiene un piano estándar?|88|86|84|90
3|¿Cuánto mide el Everest?|8849 metros|8489 metros|8948 metros|8498 metros
2|¿En qué año llegó el ser humano a la Luna?|1969|1968|1967|1971
2|¿En qué año cayó el Muro de Berlín?|1989|1988|1990|1991
2|¿En qué año se hundió el Titanic?|1912|1910|1914|1921
2|¿En qué año terminó la Segunda Guerra Mundial?|1945|1944|1946|1943
3|¿En qué año terminó la Primera Guerra Mundial?|1918|1917|1919|1914
1|¿Cuándo llegó Colón a América?|12 de octubre de 1492|12 de octubre de 1942|12 de octubre de 1482|12 de octubre de 1592
1|Si hoy es martes, ¿qué día es pasado mañana?|Jueves|Miércoles|Viernes|Lunes
2|Si ayer fue domingo, ¿qué día es mañana?|Martes|Lunes|Miércoles|Domingo
2|Si mañana es viernes, ¿qué día fue ayer?|Miércoles|Jueves|Martes|Sábado
1|¿Qué mes va después de octubre?|Noviembre|Diciembre|Septiembre|Enero
2|¿Qué mes está dos antes que agosto?|Junio|Julio|Mayo|Octubre
1|El hermano de mi mamá es mi...|Tío|Primo|Cuñado|Padrino
1|El hijo de mi tío es mi...|Primo|Sobrino|Cuñado|Nieto
1|El hijo de mi hermana es mi...|Sobrino|Primo|Nieto|Ahijado
2|La mamá de mi esposa es mi...|Suegra|Cuñada|Nuera|Consuegra
2|La esposa de mi hijo es mi...|Nuera|Suegra|Cuñada|Hijastra
2|El papá de mi abuelo es mi...|Bisabuelo|Tatarabuelo|Tío abuelo|Bisnieto
1|¿Qué planeta está más cerca del Sol?|Mercurio|Venus|Marte|Tierra
2|¿Qué planeta va justo después de la Tierra?|Marte|Venus|Júpiter|Mercurio
2|¿Cuál es el planeta más lejano del Sol?|Neptuno|Urano|Saturno|Júpiter
2|¿Cuál es el símbolo de la plata?|Ag|Au|Pt|Al
3|¿Cuál es el símbolo del sodio?|Na|So|S|Ni
3|¿Cuál es el símbolo del potasio?|K|P|Po|Pt
1|¿Cuál es la fórmula del agua?|H₂O|HO₂|H₂O₂|CO₂
1|¿Cómo se escribe 9 en números romanos?|IX|XI|VIIII|IIX
2|¿Cómo se escribe 40 en números romanos?|XL|LX|XXXX|IVX
3|¿Cómo se escribe 90 en números romanos?|XC|CX|LXL|IC
2|¿Qué número es XIX?|19|21|11|29
2|¿De izquierda a derecha, cómo es la bandera de Italia?|Verde, blanco, rojo|Verde, blanco, naranja|Rojo, blanco, verde|Azul, blanco, rojo
2|¿De izquierda a derecha, cómo es la bandera de Francia?|Azul, blanco, rojo|Rojo, blanco, azul|Azul, rojo, blanco|Verde, blanco, rojo
3|¿De izquierda a derecha, cómo es la bandera de Irlanda?|Verde, blanco, naranja|Naranja, blanco, verde|Verde, blanco, rojo|Verde, naranja, blanco
2|¿Quién pintó La última cena?|Leonardo|Miguel Ángel|Rafael|Donatello
3|¿Quién esculpió la Piedad del Vaticano?|Miguel Ángel|Donatello|Leonardo|Rafael
2|¿Qué tortuga ninja usa antifaz azul?|Leonardo|Donatello|Rafael|Miguel Ángel
2|¿Qué tortuga ninja usa antifaz rojo?|Rafael|Leonardo|Donatello|Miguel Ángel
2|¿Quién canta "Querida"?|Juan Gabriel|José José|Luis Miguel|Marco Antonio Solís
2|¿Quién hizo famosa "El triste"?|José José|Juan Gabriel|Vicente Fernández|José Luis Perales
2|¿Quién canta "La incondicional"?|Luis Miguel|Chayanne|Ricky Martin|Cristian Castro
2|¿Quién canta "Si no te hubieras ido", que él compuso?|Marco Antonio Solís|Juan Gabriel|Joan Sebastian|José José
1|¿Quién canta "Livin' la vida loca"?|Ricky Martin|Chayanne|Enrique Iglesias|Marc Anthony
2|¿Quién canta "Torero"?|Chayanne|Ricky Martin|Marc Anthony|Luis Miguel
2|¿Quién canta "Pedro Navaja"?|Rubén Blades|Héctor Lavoe|Óscar D'León|Gilberto Santa Rosa
3|¿Quién canta "Llorarás"?|Óscar D'León|Rubén Blades|Héctor Lavoe|Cheo Feliciano
1|¿Quién canta "Gasolina"?|Daddy Yankee|Don Omar|Tego Calderón|Nicky Jam
2|¿Quién canta "Danza kuduro"?|Don Omar|Daddy Yankee|Pitbull|Wisin
1|¿Cómo se llama la cría de la vaca?|Ternero|Cordero|Potro|Cabrito
1|¿Cómo se llama la cría de la oveja?|Cordero|Ternero|Cabrito|Lechón
1|¿Qué hace el burro?|Rebuzna|Relincha|Muge|Gruñe
2|¿Qué hace la oveja?|Bala|Muge|Relincha|Grazna
2|¿Cuál de estos es un reptil?|Tortuga|Rana|Salamandra|Anguila
2|¿Cuál de estos es un anfibio?|Salamandra|Lagartija|Iguana|Camaleón
1|¿Cuál de estos NO es un insecto?|Araña|Hormiga|Mosca|Grillo
1|¿Cuál de estos NO es un pez?|Ballena|Atún|Tiburón|Sardina
2|¿Cuál de estas aves NO vuela?|Pingüino|Pelícano|Pato|Flamenco
2|¿Quién estudia científicamente los astros?|Astrónomo|Astrólogo|Astronauta|Gastrónomo
2|¿Qué médico atiende a los niños?|Pediatra|Podólogo|Geriatra|Psiquiatra
2|¿Qué médico ve el corazón?|Cardiólogo|Neurólogo|Nefrólogo|Neumólogo
3|¿Qué médico ve los riñones?|Nefrólogo|Neurólogo|Neumólogo|Cardiólogo
3|¿Qué médico ve los pulmones?|Neumólogo|Nefrólogo|Neurólogo|Reumatólogo
2|¿Quién cuida los pies?|Podólogo|Pediatra|Patólogo|Odontólogo
1|¿Cómo se dice "martes" en inglés?|Tuesday|Thursday|Wednesday|Monday
2|¿Cómo se dice "jueves" en inglés?|Thursday|Tuesday|Saturday|Wednesday
1|¿Cómo se dice "pollo" en inglés?|Chicken|Kitchen|Kitten|Cheese
2|¿Cómo se dice "queso" en inglés?|Cheese|Chess|Cherry|Chase
2|¿Cómo se dice "trece" en inglés?|Thirteen|Thirty|Fourteen|Three
2|¿Cómo se dice "cocina", el lugar?|Kitchen|Chicken|Kitten|Cooker`;
  const DEFAULT_TRAPS = T.trim().split('\n').map((l, i) => { const [lv, text, ...options] = l.split('|'); return { id: 't' + (i + 1), text, options, lv: +lv }; }); // options[0] es la correcta
  if (typeof module !== 'undefined') module.exports = { DEFAULT_TRAPS }; else root.DEFAULT_TRAPS = DEFAULT_TRAPS;
})(this);
