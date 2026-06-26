/* ======================================
   CONFIGURACIÓN GLOBAL
====================================== */

let unidadActual = "C";

/* ======================================
   BUSCAR CLIMA
====================================== */

function buscarClima() {

    const ciudad = document.getElementById("ciudad").value.trim();

    if (ciudad === "") {
        mostrarError("Por favor escribe una ciudad.");
        return;
    }

    mostrarCargando();

    const urlGeocoding =
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(ciudad)}&count=1&language=es&format=json`;

    fetch(urlGeocoding)

        .then(respuesta => respuesta.json())

        .then(datosCiudad => {

            if (!datosCiudad.results || datosCiudad.results.length === 0) {
                throw new Error("Ciudad no encontrada.");
            }

            const ciudadInfo = datosCiudad.results[0];

            const latitud = ciudadInfo.latitude;
            const longitud = ciudadInfo.longitude;

            const nombreCiudad = ciudadInfo.name;
            const pais = ciudadInfo.country || "";

            const urlClima =
           `https://api.open-meteo.com/v1/forecast?latitude=${latitud}&longitude=${longitud}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&forecast_days=7&timezone=auto`;
            return fetch(urlClima)

                .then(res => res.json())

                .then(datosClima => {

                    mostrarClima(
                        nombreCiudad,
                        pais,
                        datosClima
                    );

                });

        })

        .catch(error => {

            mostrarError(
                error.message || "Error al obtener información."
            );

        });

}

/* ======================================
   MOSTRAR CLIMA
====================================== */

function mostrarClima(ciudad, pais, datos) {

    const clima = datos.current;

    let temperatura = clima.temperature_2m;

    if (unidadActual === "F") {

        temperatura =
            (temperatura * 9 / 5) + 32;
    }

    temperatura = Math.round(temperatura);

    const humedad =
        clima.relative_humidity_2m;

    const viento =
        Math.round(clima.wind_speed_10m);

    const codigo =
        clima.weather_code;

    const info =
        obtenerInfoClima(codigo);

    cambiarFondo(codigo);

    const fechaHora =
        obtenerFechaActual();

    document.getElementById("resultado").innerHTML = `

        <div class="clima-card">

            <h2>
                ${ciudad}
            </h2>

            <p style="text-align:center;color:#636e72;">
                ${pais}
            </p>

            <p style="text-align:center;margin-top:8px;color:#636e72;">
                🕒 ${fechaHora}
            </p>

            <div class="icono-clima">
                ${info.icono}
            </div>

            <div class="temperatura">
                ${temperatura}°${unidadActual}
            </div>

            <div class="descripcion">
                ${info.descripcion}
            </div>

            <div class="mensaje">
                ${obtenerMensaje(clima.temperature_2m)}
            </div>

            ${crearBarraTemperatura(clima.temperature_2m)}

            <div class="detalles">

                <div class="detalle">

                    <span class="etiqueta">
                        💧 Humedad
                    </span>

                    <span class="valor">
                        ${humedad}%
                    </span>

                </div>

                <div class="detalle">

                    <span class="etiqueta">
                        💨 Viento
                    </span>

                    <span class="valor">
                        ${viento} km/h
                    </span>

                </div>

            </div>

            <div class="pronostico">

                <h3>
                    📅 Pronóstico de 7 días
                </h3>

                ${crearPronostico(datos.daily)}

            </div>

        </div>
    `;
}

/* ======================================
   PRONÓSTICO
====================================== */

function crearPronostico(daily){

    let html = `
        <div class="pronostico-grid">
    `;

    for(let i = 0; i < daily.time.length; i++){

        const info =
            obtenerInfoClima(
                daily.weather_code[i]
            );

        html += `

            <div class="dia">

                <div class="dia-fecha">
                    ${formatearFechaCompleta(
                        daily.time[i]
                    )}
                </div>

                <div class="dia-icono">
                    ${info.icono}
                </div>

                <div class="maxima">
                    ↑ ${Math.round(
                        daily.temperature_2m_max[i]
                    )}°
                </div>

                <div class="minima">
                    ↓ ${Math.round(
                        daily.temperature_2m_min[i]
                    )}°
                </div>

            </div>

        `;
    }

    html += `
        </div>
    `;

    return html;
}
/* ======================================
   INFORMACIÓN DEL CLIMA
====================================== */

function obtenerInfoClima(codigo) {

    if (codigo === 0) {
        return {
            descripcion: "Despejado",
            icono: "☀️"
        };
    }

    if (codigo >= 1 && codigo <= 3) {
        return {
            descripcion: "Parcialmente nublado",
            icono: "⛅"
        };
    }

    if (codigo >= 45 && codigo <= 48) {
        return {
            descripcion: "Niebla",
            icono: "🌫️"
        };
    }

    if (codigo >= 51 && codigo <= 67) {
        return {
            descripcion: "Lluvia",
            icono: "🌧️"
        };
    }

    if (codigo >= 71 && codigo <= 77) {
        return {
            descripcion: "Nieve",
            icono: "❄️"
        };
    }

    if (codigo >= 80 && codigo <= 82) {
        return {
            descripcion: "Chubascos",
            icono: "🌦️"
        };
    }

    if (codigo >= 95 && codigo <= 99) {
        return {
            descripcion: "Tormenta",
            icono: "⛈️"
        };
    }

    return {
        descripcion: "Clima desconocido",
        icono: "🌡️"
    };
}

/* ======================================
   MENSAJES INTELIGENTES
====================================== */

function obtenerMensaje(temp) {

    if (temp >= 38) {
        return "🔥 Calor extremo. Mantente hidratado.";
    }

    if (temp >= 30) {
        return "☀️ Excelente día para salir.";
    }

    if (temp >= 20) {
        return "🌤️ Temperatura agradable.";
    }

    if (temp >= 10) {
        return "🍃 Ambiente fresco.";
    }

    return "❄️ Hace bastante frío.";
}

/* ======================================
   BARRA DE TEMPERATURA
====================================== */

function crearBarraTemperatura(temp) {

    let porcentaje =
        Math.min(
            Math.max(temp, 0),
            40
        ) * 2.5;

    return `

        <div style="
            margin-top:20px;
        ">

            <div style="
                height:12px;
                border-radius:50px;
                background:#dfe6e9;
                overflow:hidden;
            ">

                <div style="
                    width:${porcentaje}%;
                    height:100%;
                    background:linear-gradient(
                        90deg,
                        #74b9ff,
                        #fdcb6e,
                        #ff7675
                    );
                    transition:1s;
                "></div>

            </div>

        </div>

    `;
}

/* ======================================
   CAMBIO DE UNIDAD
====================================== */

function cambiarUnidad() {

    unidadActual =
        unidadActual === "C"
            ? "F"
            : "C";

    const boton =
        document.getElementById("btnUnidad");

    boton.innerHTML =
        unidadActual === "C"
            ? "🌡️ Cambiar a °F"
            : "🌡️ Cambiar a °C";

    if (
        document
            .getElementById("ciudad")
            .value
            .trim() !== ""
    ) {

        buscarClima();
    }
}

/* ======================================
   FONDO DINÁMICO
====================================== */

function cambiarFondo(codigo) {

    const body = document.body;

    body.className = "";

    if (codigo === 0) {

        body.classList.add("soleado");

    } else if (codigo >= 1 && codigo <= 3) {

        body.classList.add("nublado");

    } else if (codigo >= 51 && codigo <= 82) {

        body.classList.add("lluvioso");

    } else if (codigo >= 95) {

        body.classList.add("tormenta");

    } else if (codigo >= 71 && codigo <= 77) {

        body.classList.add("nieve");

    } else {

        body.classList.add("normal");
    }
}

/* ======================================
   FECHA
====================================== */

function obtenerFechaActual() {

    const ahora =
        new Date();

    return ahora.toLocaleString(
        "es-ES",
        {
            dateStyle: "full",
            timeStyle: "short"
        }
    );
}

function formatearFechaCompleta(fecha){

    const dias = [
        "Domingo",
        "Lunes",
        "Martes",
        "Miércoles",
        "Jueves",
        "Viernes",
        "Sábado"
    ];

    const fechaObj =
        new Date(fecha);

    return dias[
        fechaObj.getDay()
    ];
}

/* ======================================
   MENSAJES
====================================== */

function mostrarError(mensaje) {

    document.getElementById("resultado").innerHTML = `

        <div class="error">
            ❌ ${mensaje}
        </div>

    `;
}

function mostrarCargando() {

    document.getElementById("resultado").innerHTML = `

        <div class="cargando">
            ⏳ Consultando clima...
        </div>

    `;
}

/* ======================================
   ENTER PARA BUSCAR
====================================== */

document
    document
    .getElementById("ciudad")
    .addEventListener(
        "keydown",
        function (event) {

            if (event.key === "Enter") {

                buscarClima();
            }

        }
    );
/* ======================================
   CARGA INICIAL
====================================== */

window.addEventListener("load", () => {

    const contenedor =
        document.querySelector(".contenedor");

    if (contenedor) {

        contenedor.style.opacity = "1";

    }

});
