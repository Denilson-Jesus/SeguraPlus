
// Ejecución de funciones cuando el documento HTML termina de cargar
document.addEventListener("DOMContentLoaded", function () {
    renderizarMenu();
    configurarMenu();
    configurarSimulador();
    mostrarComparador();
    configurarRegistro();
    configurarPreguntas();
    mostrarDatosNavegacion();
    configurarPanel();
    configurarAcceso();
    precargarRegistro();
    configurarConsultaDni();
});

// DOM: creación dinámica de la barra de navegación
function renderizarMenu() {
    const menu = document.querySelector(".menu");
    if (!menu) return;

    const pagina = decodeURIComponent(window.location.pathname.split("/").pop()) || "index.html";
    const activo = function (archivo) {
        return pagina === archivo ? "activo" : "";
    };

    menu.innerHTML = `
        <div class="contenedor">
            <button id="menu-toggle" class="menu-toggle" type="button">
                Mostrar menú
            </button>

            <ul id="menu-lista" class="js-menu">
                <li>
                    <a class="${activo("index.html")}" href="index.html">Inicio</a>
                </li>

                <li class="desplegable">
                    <button class="boton-desplegable" type="button">
                        Seguros y planes ▼
                    </button>

                    <ul class="sub-menu">
                        <li>
                            <a class="${activo("productos.html")}" href="productos.html">Planes de seguros</a>
                        </li>
                        <li>
                            <a class="${activo("cotizacion.html")}" href="cotizacion.html">Cotización</a>
                        </li>
                        <li>
                            <a class="${activo("sucursales.html")}" href="sucursales.html">Sucursales</a>
                        </li>
                        <li>
                            <a class="${activo("blog.html")}" href="blog.html">Blog</a>
                        </li>
                    </ul>
                </li>

                <li class="desplegable">
                    <button class="boton-desplegable" type="button">
                        Información previsional ▼
                    </button>

                    <ul class="sub-menu">
                        <li>
                            <a class="${activo("afp.html")}" href="afp.html">AFP</a>
                        </li>
                        <li>
                            <a class="${activo("onp.html")}" href="onp.html">ONP</a>
                        </li>
                        <li>
                            <a class="${activo("asesoramiento.html")}" href="asesoramiento.html">Asesoramiento empresarial</a>
                        </li>
                    </ul>
                </li>

                <li class="desplegable">
                    <button class="boton-desplegable" type="button">
                        Servicios en línea ▼
                    </button>

                    <ul class="sub-menu">
                        <li>
                            <a class="${activo("simulador.html")}" href="simulador.html">Simulador de cotización</a>
                        </li>
                        <li>
                            <a class="${activo("comparador.html")}" href="comparador.html">Comparador de planes</a>
                        </li>
                        <li>
                            <a class="${activo("registro.html")}" href="registro.html">Registro de cliente</a>
                        </li>
                        <li>
                            <a class="${activo("ayuda.html")}" href="ayuda.html">Centro de ayuda</a>
                        </li>
                        <li>
                            <a class="${activo("panel.html")}" href="panel.html">Consulta de póliza</a>
                        </li>
                    </ul>
                </li>

                <li>
                    <a class="${activo("contacto.html")}" href="contacto.html">Contacto</a>
                </li>
                ${Sesion.activa() ? `<li><a class="${activo("gestion.html")}" href="gestion.html">Administración</a></li>` : ""}
            </ul>
        </div>`;
}

// Menú responsivo: eventos y propiedades DOM
function configurarMenu() {
    const botonMenu = document.getElementById("menu-toggle");
    const listaMenu = document.getElementById("menu-lista");

    if (botonMenu && listaMenu) {
        botonMenu.addEventListener("click", function () {
            listaMenu.classList.toggle("abierto");
        });
    }

    const botonesDesplegables = document.querySelectorAll(".boton-desplegable");

    botonesDesplegables.forEach(function (boton) {
        boton.addEventListener("click", function () {
            if (window.innerWidth > 600) return;

            const actual = boton.parentElement;

            document.querySelectorAll(".desplegable").forEach(function (elemento) {
                if (elemento !== actual) elemento.classList.remove("abierto");
            });

            actual.classList.toggle("abierto");
        });
    });
}

// Variables, arreglos, operadores, condicionales y métodos de entrada/salida
function configurarSimulador() {
    const formulario = document.getElementById("form-simulador");
    if (!formulario) return;

    formulario.addEventListener("submit", function (evento) {
        evento.preventDefault();

        const edad = Number(document.getElementById("edad").value);
        const plan = document.getElementById("plan-simulador").value;
        if (!Number.isInteger(edad) || edad <= 0) {
    alert("Ingresa una edad válida.");
    return;
}
        const adicional = document.getElementById("cobertura-adicional").checked;
        // Se usa la clase Plan (clases.js) para calcular la prima
        const planElegido = buscarPlan(plan);
        const precio = planElegido.calcularPrima(edad, adicional);

        if (adicional && edad < 18) {
            alert("La cobertura adicional se aplica solo a mayores de edad.");
        }

        const confirmar = confirm("¿Deseas calcular esta cotización?");

        if (confirmar) {
            const enlace = "registro.html?plan=" + plan + "&edad=" + edad + "&adicional=" + (adicional && edad >= 18 ? 1 : 0);
            document.getElementById("resultado-simulador").innerHTML = "<strong>Cotización estimada:</strong> S/ " + precio + " mensuales." +
                '<br><a class="boton" href="' + enlace + '">Contratar este plan</a>';
            document.getElementById("resultado-simulador").classList.remove("oculto");
            alert("La cotización se calculó correctamente.");
        }
    });
}

// Arreglo bidimensional, FOR, FOREACH y modificación del DOM
function mostrarComparador() {
    const cuerpoTabla = document.getElementById("tabla-comparador");
    if (!cuerpoTabla) return;

    // Arreglo bidimensional construido a partir del catálogo PLANES (clases.js)
    const planes = PLANES.map(function (p) {
        return [p.nombre, "S/ " + p.precioBase, p.beneficio];
    });

    for (let fila = 0; fila < planes.length; fila++) {
        let contenido = "<tr>";

        planes[fila].forEach(function (dato) {
            contenido += "<td>" + dato + "</td>";
        });

        contenido += "</tr>";
        cuerpoTabla.innerHTML += contenido;
    }
}

// Validación de datos y condicional IF-ELSE
function configurarRegistro() {
    const formulario = document.getElementById("form-registro");
    if (!formulario) return;

    formulario.addEventListener("submit", function (evento) {
        evento.preventDefault();

        const nombre = document.getElementById("registro-nombre").value.trim();
        const dni = document.getElementById("registro-dni").value.trim();
        const edad = Number(document.getElementById("registro-edad").value);
        const correo = document.getElementById("registro-correo").value.trim();
        const plan = document.getElementById("registro-plan").value;
        const adicional = document.getElementById("registro-adicional").checked && edad >= 18;
        const resultado = document.getElementById("resultado-registro");
        const gestor = new GestorClientes();

        if (nombre === "" || correo === "") {
            resultado.textContent = "Completa todos los campos obligatorios.";
        } else if (!/^\d{8}$/.test(dni)) {
            resultado.textContent = "El DNI debe tener exactamente 8 dígitos.";
        } else if (!Number.isInteger(edad) || edad <= 0 || edad > 100) {
            resultado.textContent = "Ingresa una edad válida.";
        } else if (gestor.existeDni(dni, null)) {
            resultado.textContent = "Ya existe un cliente registrado con ese DNI.";
        } else {
            const cliente = gestor.insertar(nombre, dni, correo, edad, plan, adicional);
            resultado.innerHTML = "Solicitud registrada, " + nombre + ". Tu prima mensual estimada es S/ " + cliente.primaMensual() +
                ". Un asesor se comunicará al correo " + correo + ". Puedes consultar tu póliza con tu DNI en la sección " +
                '<a href="panel.html">Consulta de póliza</a>.';
            formulario.reset();
        }

        resultado.classList.remove("oculto");
    });
}

// DOM: selección de elementos y eventos de clic
function configurarPreguntas() {
    const preguntas = document.querySelectorAll(".pregunta");

    preguntas.forEach(function (pregunta) {
        pregunta.addEventListener("click", function () {
            const respuesta = pregunta.nextElementSibling;
            respuesta.classList.toggle("oculto");
        });
    });
}

// Propiedades de navegación: window, navigator e history
function mostrarDatosNavegacion() {
    const datos = document.getElementById("datos-navegacion");
    if (!datos) return;

const paginaActual = window.location.pathname.split("/").pop();

let navegador = "Otro navegador";

if (navigator.userAgent.includes("Edg")) {
    navegador = "Microsoft Edge";
} else if (navigator.userAgent.includes("Chrome")) {
    navegador = "Google Chrome";
}

datos.innerHTML =
    "<strong>Página actual:</strong> " + paginaActual +
    "<br><strong>Navegador detectado:</strong> " + navegador +
    "<br><strong>Páginas en historial:</strong> " + history.length;}

// Ventana flotante y navegación del historial
function configurarPanel() {
    const boton = document.getElementById("btn-consultar-poliza");
    const volver = document.getElementById("btn-volver");
    const abrirModal = document.getElementById("btn-abrir-modal");
    const cerrarModal = document.getElementById("btn-cerrar-modal");

    if (boton) boton.addEventListener("click", consultarPoliza);

    if (volver) {
        volver.addEventListener("click", function () {
            history.back();
        });
    }

    if (abrirModal) {
        abrirModal.addEventListener("click", function () {
            document.getElementById("modal-info").classList.add("mostrar");
        });
    }

    if (cerrarModal) {
        cerrarModal.addEventListener("click", function () {
            document.getElementById("modal-info").classList.remove("mostrar");
        });
    }
}

// WHILE, SWITCH-CASE, PROMPT y ALERT
function consultarPoliza() {
    let tipo = prompt("Escribe VIDA, SALUD o AUTO para consultar una póliza.");

    while (tipo !== null && tipo.trim() === "") {
        tipo = prompt("No dejes el campo vacío. Escribe VIDA, SALUD o AUTO.");
    }

    if (tipo === null) return;

    let mensaje = "";

    switch (tipo.toUpperCase()) {
        case "VIDA":
            mensaje = "Póliza Vida: cobertura de apoyo económico para beneficiarios.";
            break;

        case "SALUD":
            mensaje = "Póliza Salud: cobertura de atención médica según el plan.";
            break;

        case "AUTO":
            mensaje = "Póliza Auto: asistencia y protección para el vehículo.";
            break;

        default:
            mensaje = "No encontramos ese tipo de póliza. Intenta nuevamente.";
    }

    document.getElementById("resultado-poliza").textContent = mensaje;
    document.getElementById("resultado-poliza").classList.remove("oculto");
}

// Precarga del formulario de registro con los datos del simulador (propiedad location.search)
function precargarRegistro() {
    if (!document.getElementById("form-registro")) return;

    const params = new URLSearchParams(window.location.search);
    const plan = params.get("plan");
    const edad = params.get("edad");

    if (plan && buscarPlan(plan)) document.getElementById("registro-plan").value = plan;
    if (edad) document.getElementById("registro-edad").value = edad;
    if (params.get("adicional") === "1") document.getElementById("registro-adicional").checked = true;
}

// Consulta de póliza por DNI (buscar) y cancelación de solicitud (eliminar) para el cliente
function configurarConsultaDni() {
    const formulario = document.getElementById("form-consulta-dni");
    if (!formulario) return;

    const salida = document.getElementById("resultado-dni");

    formulario.addEventListener("submit", function (evento) {
        evento.preventDefault();

        const dni = document.getElementById("consulta-dni").value.trim();
        const gestor = new GestorClientes();
        salida.classList.remove("oculto", "error");

        if (!/^\d{8}$/.test(dni)) {
            salida.classList.add("error");
            salida.textContent = "Ingresa un DNI válido de 8 dígitos.";
            return;
        }

        const cliente = gestor.lista.find(function (c) { return c.dni === dni; });

        if (!cliente) {
            salida.classList.add("error");
            salida.textContent = "No encontramos una solicitud con ese DNI. Puedes registrarte desde el simulador.";
            return;
        }

        salida.innerHTML =
            "<strong>Hola, " + cliente.nombre.split(" ")[0] + ".</strong><br>" +
            "Plan: " + cliente.plan.nombre + (cliente.adicional ? " (con cobertura adicional)" : "") + "<br>" +
            "Beneficio: " + cliente.plan.beneficio + "<br>" +
            "Prima mensual: S/ " + cliente.primaMensual() + " &nbsp;|&nbsp; Prima anual: S/ " + cliente.primaAnual() + "<br>" +
            '<button id="btn-cancelar-solicitud" class="boton boton-secundario" type="button">Cancelar mi solicitud</button>';

        document.getElementById("btn-cancelar-solicitud").addEventListener("click", function () {
            if (confirm("¿Seguro que deseas cancelar tu solicitud?")) {
                gestor.eliminar(cliente.id);
                salida.textContent = "Tu solicitud fue cancelada correctamente.";
            }
        });
    });
}

// Acceso del personal: ventana flotante (modal) creada con DOM y enlace en el pie de página
function configurarAcceso() {
    const pieFlex = document.querySelector(".pie-flex");
    if (!pieFlex) return;

    const enlace = document.createElement("a");
    enlace.className = "enlace-acceso";
    enlace.href = Sesion.activa() ? "gestion.html" : "#";
    enlace.textContent = Sesion.activa() ? "Panel de administración" : "Acceso del personal";
    pieFlex.appendChild(enlace);

    if (Sesion.activa()) return;

    const modal = document.createElement("div");
    modal.id = "modal-acceso";
    modal.className = "modal";
    modal.innerHTML = `
        <div class="modal-contenido login">
            <p class="marca login-marca">SEGURA<span>PLUS</span></p>
            <h2>Acceso del personal</h2>
            <p class="login-texto">Ingresa tus credenciales para administrar clientes y pólizas.</p>

            <form id="form-acceso" class="formulario">
                <label for="acceso-usuario">Usuario</label>
                <input id="acceso-usuario" type="text" autocomplete="username" required>

                <label for="acceso-clave">Contraseña</label>
                <input id="acceso-clave" type="password" autocomplete="current-password" required>

                <div id="acceso-error" class="resultado error oculto"></div>

                <button class="boton boton-secundario" type="submit">Ingresar</button>
                <button id="acceso-cerrar" class="boton" type="button">Cancelar</button>
            </form>
        </div>`;
    document.body.appendChild(modal);

    function abrir() {
        modal.classList.add("mostrar");
        document.getElementById("acceso-usuario").focus();
    }

    function cerrar() {
        modal.classList.remove("mostrar");
        document.getElementById("form-acceso").reset();
        document.getElementById("acceso-error").classList.add("oculto");
    }

    enlace.addEventListener("click", function (evento) {
        evento.preventDefault();
        abrir();
    });

    document.getElementById("acceso-cerrar").addEventListener("click", cerrar);

    modal.addEventListener("click", function (evento) {
        if (evento.target === modal) cerrar();
    });

    document.addEventListener("keydown", function (evento) {
        if (evento.key === "Escape") cerrar();
    });

    document.getElementById("form-acceso").addEventListener("submit", function (evento) {
        evento.preventDefault();

        const usuario = document.getElementById("acceso-usuario").value.trim();
        const clave = document.getElementById("acceso-clave").value;

        if (Sesion.iniciar(usuario, clave)) {
            window.location.href = "gestion.html";
        } else {
            const error = document.getElementById("acceso-error");
            error.textContent = "Usuario o contraseña incorrectos.";
            error.classList.remove("oculto");
            document.getElementById("acceso-clave").value = "";
        }
    });

    // Si el personal intentó entrar a gestion.html sin sesión, se abre el login
    if (new URLSearchParams(window.location.search).get("login") === "1") abrir();
}
