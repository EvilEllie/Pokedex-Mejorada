
pokemons = ["empoleon", "staraptor", "luxray", "palkia", "umbreon", "espeon"];

galeria = {
    "piplup":    ["imagenes/piplup1.jpg",    "imagenes/piplup2.jpg"],
    "prinplup":  ["imagenes/prinplup1.jpg",  "imagenes/prinplup2.jpg"],
    "empoleon":  ["imagenes/empoleon1.jpg",  "imagenes/empoleon2.jpg"],
    "starly":    ["imagenes/starly1.jpg",    "imagenes/starly2.jpg"],
    "staravia":  ["imagenes/staravia1.jpg",  "imagenes/staravia2.jpg"],
    "staraptor": ["imagenes/staraptor1.jpg", "imagenes/staraptor2.jpg"],
    "shinx":     ["imagenes/shinx1.jpg",     "imagenes/shinx2.jpg"],
    "luxio":     ["imagenes/luxio1.jpg",     "imagenes/luxio2.jpg"],
    "luxray":    ["imagenes/luxray1.jpg",    "imagenes/luxray2.jpg"],
    "palkia":    ["imagenes/palkia1.jpg",    "imagenes/palkia2.jpg"],
    "eevee":     ["imagenes/eevee1.jpg",     "imagenes/eevee2.jpg"],
    "umbreon":   ["imagenes/umbreon1.jpg",   "imagenes/umbreon2.jpg"],
    "espeon":    ["imagenes/espeon1.jpg",    "imagenes/espeon2.jpg"]
};

eeveelutions = {
    "umbreon": ["eevee", "umbreon"],
    "espeon":  ["eevee", "espeon"],
    "eevee":   ["eevee", "umbreon", "espeon"]
};

// ---- index.html ----

pokemons.forEach(nombre => {
    fetch('https://pokeapi.co/api/v2/pokemon/' + nombre)
        .then(response => response.json())
        .then(json => mostrarCarta(json))
        .catch(error => console.log("Error con " + nombre));
});

function mostrarCarta(pokedata) {
    lista = document.getElementById('lista');
    if (!lista) return;

    let tipo = pokedata['types'][0]['type']['name'];
    let sprite = pokedata['sprites']['front_default'];

    let carta = document.createElement('div');
    carta.classList.add('carta', 'tipo-' + tipo);

    carta.innerHTML = "<img src='" + sprite + "' alt='" + pokedata['name'] + "'>"
    carta.innerHTML += "<div class='nombre'>" + pokedata['name'] + "</div>"
    carta.innerHTML += "<div class='tipo'>" + tipo + "</div>"

    carta.onclick = function() {
        window.location.href = 'detalle.html?nombre=' + pokedata['name'];
    };

    lista.appendChild(carta);
}

// ---- detalle.html ----

function verDetalle() {
    params = new URLSearchParams(window.location.search);
    nombre = params.get('nombre');

    fetch('https://pokeapi.co/api/v2/pokemon/' + nombre)
        .then(response => response.json())
        .then(json => {
            fetch(json['species']['url'])
                .then(r => r.json())
                .then(species => verDatos(json, species));
        })
        .catch(error => {
            document.getElementById('datos').innerHTML = "<br> Pokemon no encontrado";
        });
}

function verDatos(pokedata, species) {
    datos = document.getElementById('datos');

    let tipo = pokedata['types'][0]['type']['name'];

    // descripcion en ingles
    let descObj = species['flavor_text_entries'].find(e => e['language']['name'] === 'en');
    let descripcion = descObj ? descObj['flavor_text'].replace(/\f|\n/g, ' ') : 'Sin descripcion.';

    
    datos.innerHTML = "<h2>" + pokedata['name'] + " #" + pokedata['id'] + "</h2>"
    datos.innerHTML += "<img src='" + pokedata['sprites']['front_default'] + "'><br>"
    datos.innerHTML += "<button onclick='reproducirSonido(" + pokedata['id'] + ")'>♪ Pokémon Cry</button><br>"
    

    datos.innerHTML += "<br><b>Tipo:</b> "
    pokedata['types'].forEach(t => { datos.innerHTML += t['type']['name'] + " "; });
    datos.innerHTML += "<br>"

    datos.innerHTML += "<b>Altura:</b> " + (pokedata['height'] / 10) + "m &nbsp;"
    datos.innerHTML += "<b>Peso:</b> " + (pokedata['weight'] / 10) + "kg <br>"

    datos.innerHTML += "<b>Habilidades:</b> "
    pokedata['abilities'].forEach(a => { datos.innerHTML += a['ability']['name'] + " "; });
    datos.innerHTML += "<br><br>"

    datos.innerHTML += "<i>" + descripcion + "</i><br>"

    datos.innerHTML += "<h3>Estadísticas</h3>"
    pokedata['stats'].forEach(stat => { datos.innerHTML += stat['stat']['name'] + ": " + stat['base_stat'] + "<br>"; });

    datos.innerHTML += "<h3>Evoluciones</h3>"
    datos.innerHTML += "<div id='evoluciones'>Cargando...</div>"

    datos.innerHTML += "<h3>Galería</h3>"
    galeriaHTML = "<div id='galeria'>";
    galeria[pokedata['name']].forEach(src => { galeriaHTML += "<img src='" + src + "'>"; });
    galeriaHTML += "</div>";
    datos.innerHTML += galeriaHTML;

    // color segun tipo
    datos.classList.add('tipo-' + tipo);

    // evoluciones
    if (eeveelutions[pokedata['name']]) {
        verEvolucionesManual(pokedata['name']);
    } else {
        fetch(species['evolution_chain']['url'])
            .then(r => r.json())
            .then(evoData => verEvoluciones(evoData['chain']));
    }
}

function verEvoluciones(chain) {
    contenedor = document.getElementById('evoluciones');
    contenedor.innerHTML = '';
    construirEvo(chain, contenedor);
}

function verEvolucionesManual(nombre) {
    contenedor = document.getElementById('evoluciones');
    contenedor.innerHTML = '';

    eeveelutions[nombre].forEach((evo, indice) => {
        fetch('https://pokeapi.co/api/v2/pokemon/' + evo)
            .then(r => r.json())
            .then(pokedata => {
                if (indice > 0) {
                    flecha = document.createElement('div');
                    flecha.classList.add('flecha');
                    flecha.textContent = '→';
                    contenedor.appendChild(flecha);
                }

                div = document.createElement('div');
                div.classList.add('evo-carta');
                div.innerHTML = "<img src='" + pokedata['sprites']['front_default'] + "'>"
                div.innerHTML += "<span>" + pokedata['name'] + "</span>"
                div.onclick = function() {
                    window.location.href = 'detalle.html?nombre=' + pokedata['name'];
                };
                contenedor.appendChild(div);
            });
    });
}

function construirEvo(chain, contenedor) {
    fetch('https://pokeapi.co/api/v2/pokemon/' + chain['species']['name'])
        .then(r => r.json())
        .then(pokedata => {
            div = document.createElement('div');
            div.classList.add('evo-carta');
            div.innerHTML = "<img src='" + pokedata['sprites']['front_default'] + "'>"
            div.innerHTML += "<span>" + pokedata['name'] + "</span>"
            div.onclick = function() {
                window.location.href = 'detalle.html?nombre=' + pokedata['name'];
            };
            contenedor.appendChild(div);

            if (chain['evolves_to'].length > 0) {
                flecha = document.createElement('div');
                flecha.classList.add('flecha');
                flecha.textContent = '→';
                contenedor.appendChild(flecha);

                chain['evolves_to'].forEach(evo => { construirEvo(evo, contenedor); });
            }
        });
}

function reproducirSonido(id) {
    audio = new Audio('https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/' + id + '.ogg');
    audio.volume = 0.2;
    audio.play().catch(() => { alert('No se pudo reproducir el sonido.'); });
}