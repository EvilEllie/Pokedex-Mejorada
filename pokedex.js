// mis pokémons favoritos
let pokes = [
    "empoleon", "staraptor", "luxray", "palkia",
    "umbreon", "espeon"
];

let galeria = {
    "piplup":["imagenes/piplup1.jpg","imagenes/piplup2.jpg"],
    "prinplup":["imagenes/prinplup1.jpg","imagenes/prinplup2.jpg"],
    "empoleon":["imagenes/empoleon1.jpg", "imagenes/empoleon2.jpg"],
    "starly":["imagenes/starly1.jpg","imagenes/starly2.jpg"],
    "staravia":["imagenes/staravia1.jpg","imagenes/staravia2.jpg"],
    "staraptor":["imagenes/staraptor1.jpg", "imagenes/staraptor2.jpg"],
    "shinx":["imagenes/shinx1.jpg", "imagenes/shinx2.jpg"],
    "luxio":["imagenes/luxio1.jpg", "imagenes/luxio2.jpg"],
    "luxray":["imagenes/luxray1.jpg", "imagenes/luxray2.jpg"],
    "palkia":["imagenes/palkia1.jpg", "imagenes/palkia2.jpg"],
    "eevee":["imagenes/eevee1.jpg", "imagenes/eevee2.jpg"],
    "umbreon":["imagenes/umbreon1.jpg", "imagenes/umbreon2.jpg"],
    "espeon":["imagenes/espeon1.jpg", "imagenes/espeon2.jpg"]
};

let eeveelutions = {
    "umbreon":["eevee", "umbreon"],
    "espeon":["eevee", "espeon"],
    "eevee":["eevee", "umbreon", "espeon"]
};

window.onload = function() {
    if (document.getElementById('lista')) {
        cargarLista();
    }
}

function cargarLista() {
    pokes.forEach(nombre => {
        fetch('https://pokeapi.co/api/v2/pokemon/' + nombre)
            .then(response => response.json())
            .then(poke => mostrarCarta(poke))
            .catch(error => console.log("Error con " + nombre));
    });
}

function mostrarCarta(poke) {
    let lista = document.getElementById('lista');
    let tipo = poke['types'][0]['type']['name'];
    let sprite = poke['sprites']['front_default'];

    let carta = document.createElement('div');
    carta.classList.add('carta', 'tipo-' + tipo);

    carta.innerHTML = '<img src="' + sprite + '" alt="' + poke['name'] + '">';
    carta.innerHTML += '<div class="nombre">' + poke['name'] + '</div>';
    carta.innerHTML += '<div class="tipo">' + tipo + '</div>';

    carta.onclick = function() {
        window.location.href = 'detalle.html?nombre=' + poke['name'];
    };

    lista.appendChild(carta);
}

// ---- detalle ----

function verDetalle() {
    let params = new URLSearchParams(window.location.search);
    let nombre = params.get('nombre');

    fetch('https://pokeapi.co/api/v2/pokemon/' + nombre)
        .then(response => response.json())
        .then(poke => {
            fetch(poke['species']['url'])
                .then(r => r.json())
                .then(species => mostrarDetalle(poke, species));
        })
        .catch(error => {
            document.getElementById('datos').innerHTML = '<p>No se encontro el pokemon.</p>';
        });
}

function mostrarDetalle(poke, species) {
    let datos = document.getElementById('datos');
    let tipo = poke['types'][0]['type']['name'];

    // descripcion en ingles
    let descObj = species['flavor_text_entries'].find(e => e['language']['name'] === 'en');
    let descripcion = descObj ? descObj['flavor_text'].replace(/\f|\n/g, ' ') : 'Sin descripcion.';

    // armar el HTML igual que lo hacías tú con innerHTML +=
    datos.innerHTML = '<h2>' + poke['name'] + ' #' + poke['id'] + '</h2>';
    datos.innerHTML += '<img src="' + poke['sprites']['front_default'] + '" alt="' + poke['name'] + '">';
    datos.innerHTML += '<br>';

    datos.innerHTML += '<b>Tipo:</b> ';
    poke['types'].forEach(t => { datos.innerHTML += t['type']['name'] + ' '; });
    datos.innerHTML += '<br>';

    datos.innerHTML += '<b>Altura:</b> ' + (poke['height'] / 10) + ' m &nbsp;';
    datos.innerHTML += '<b>Peso:</b> ' + (poke['weight'] / 10) + ' kg <br>';

    datos.innerHTML += '<b>Habilidades:</b> ';
    poke['abilities'].forEach(a => { datos.innerHTML += a['ability']['name'] + ' '; });
    datos.innerHTML += '<br><br>';

    datos.innerHTML += '<p><i>' + descripcion + '</i></p>';

    datos.innerHTML += '<h3>Estadísticas</h3>';
    poke['stats'].forEach(s => { datos.innerHTML += s['stat']['name'] + ': ' + s['base_stat'] + '<br>'; });

    datos.innerHTML += '<h3>Evoluciones</h3>';
    datos.innerHTML += '<div id="evoluciones">Cargando...</div>';

    datos.innerHTML += '<h3>Galería</h3>';
    let misImagenes = galeria[poke['name']] || [];
    let galeriaHTML = '<div id="galeria">';
    misImagenes.forEach(src => { galeriaHTML += '<img src="' + src + '">'; });
    galeriaHTML += '</div>';
    datos.innerHTML += galeriaHTML;

    // aplicar color segun tipo
    datos.classList.add('tipo-' + tipo);

    // cargar evoluciones
    if (eeveelutions[poke['name']]) {
        mostrarEvolucionesEevee(poke['name']);
    } else {
        fetch(species['evolution_chain']['url'])
            .then(r => r.json())
            .then(evoData => mostrarEvoluciones(evoData['chain']));
    }
}

function mostrarEvoluciones(chain) {
    let contenedor = document.getElementById('evoluciones');
    contenedor.innerHTML = '';
    construirEvo(chain, contenedor);
}

function mostrarEvolucionesEevee(nombre) {
    let contenedor = document.getElementById('evoluciones');
    contenedor.innerHTML = '';

    eeveelutions[nombre].forEach((evo, indice) => {
        fetch('https://pokeapi.co/api/v2/pokemon/' + evo)
            .then(r => r.json())
            .then(poke => {
                if (indice > 0) {
                    let flecha = document.createElement('div');
                    flecha.classList.add('flecha');
                    flecha.textContent = '→';
                    contenedor.appendChild(flecha);
                }

                let div = document.createElement('div');
                div.classList.add('evo-carta');
                div.innerHTML = '<img src="' + poke['sprites']['front_default'] + '">';
                div.innerHTML += '<span>' + poke['name'] + '</span>';
                div.onclick = function() {
                    window.location.href = 'detalle.html?nombre=' + poke['name'];
                };
                contenedor.appendChild(div);
            });
    });
}

function construirEvo(chain, contenedor) {
    fetch('https://pokeapi.co/api/v2/pokemon/' + chain['species']['name'])
        .then(r => r.json())
        .then(poke => {
            let div = document.createElement('div');
            div.classList.add('evo-carta');
            div.innerHTML = '<img src="' + poke['sprites']['front_default'] + '">';
            div.innerHTML += '<span>' + poke['name'] + '</span>';
            div.onclick = function() {
                window.location.href = 'detalle.html?nombre=' + poke['name'];
            };
            contenedor.appendChild(div);

            if (chain['evolves_to'].length > 0) {
                let flecha = document.createElement('div');
                flecha.classList.add('flecha');
                flecha.textContent = '→';
                contenedor.appendChild(flecha);

                chain['evolves_to'].forEach(evo => {
                    construirEvo(evo, contenedor);
                });
            }
        });
}
