// ============================================================
// Gestión de clientes: insertar, buscar, editar, eliminar,
// mostrar y ordenar (usa las clases de clases.js)
// ============================================================

const gestor = new GestorClientes();
let idEditando = null;

document.addEventListener("DOMContentLoaded", function () {
    const formulario = document.getElementById("form-gestion");
    if (!formulario || !Sesion.activa()) return;

    document.getElementById("sesion-usuario").textContent = "Sesión: " + Sesion.usuario();
    gestor.sembrarEjemplos();

    document.getElementById("btn-ejemplos").addEventListener("click", function () {
        gestor.agregarEjemplos();
        mensaje("Se cargaron los datos de ejemplo.", false);
        mostrarTabla();
    });

    document.getElementById("btn-cerrar-sesion").addEventListener("click", function () {
        Sesion.cerrar();
        window.location.href = "index.html";
    });

    formulario.addEventListener("submit", guardarCliente);
    document.getElementById("btn-cancelar").addEventListener("click", limpiarFormulario);
    document.getElementById("buscador").addEventListener("input", mostrarTabla);
    document.getElementById("orden").addEventListener("change", function () {
        gestor.ordenar(this.value);
        mostrarTabla();
    });

    document.getElementById("btn-limpiar-todo").addEventListener("click", function () {
        if (gestor.totalClientes() === 0) return;
        if (confirm("¿Eliminar TODOS los clientes registrados?")) {
            gestor.lista = [];
            gestor.guardar();
            limpiarFormulario();
            mensaje("Se eliminaron todos los registros.", false);
            mostrarTabla();
        }
    });

    // Delegación de eventos para los botones Editar y Eliminar de cada fila
    document.getElementById("tabla-clientes").addEventListener("click", function (e) {
        const boton = e.target.closest("button");
        if (!boton) return;
        const id = Number(boton.dataset.id);
        if (boton.dataset.accion === "editar") prepararEdicion(id);
        if (boton.dataset.accion === "eliminar") eliminarCliente(id);
    });

    cargarPlanes();
    mostrarTabla();
});

// Llena el <select> con el arreglo PLANES
function cargarPlanes() {
    const select = document.getElementById("gestion-plan");
    PLANES.forEach(function (plan) {
        const opcion = document.createElement("option");
        opcion.value = plan.codigo;
        opcion.textContent = plan.nombre + " (S/ " + plan.precioBase + ")";
        select.appendChild(opcion);
    });
}

function mensaje(texto, esError) {
    const caja = document.getElementById("resultado-gestion");
    caja.textContent = texto;
    caja.classList.remove("oculto");
    caja.classList.toggle("error", esError);
}

// INSERTAR o EDITAR según el estado
function guardarCliente(evento) {
    evento.preventDefault();

    const nombre = document.getElementById("gestion-nombre").value.trim();
    const dni = document.getElementById("gestion-dni").value.trim();
    const correo = document.getElementById("gestion-correo").value.trim();
    const edad = Number(document.getElementById("gestion-edad").value);
    const plan = document.getElementById("gestion-plan").value;
    const adicional = document.getElementById("gestion-adicional").checked;

    if (nombre === "" || correo === "") {
        mensaje("Completa todos los campos obligatorios.", true);
        return;
    }
    if (!/^\d{8}$/.test(dni)) {
        mensaje("El DNI debe tener exactamente 8 dígitos.", true);
        return;
    }
    if (!Number.isInteger(edad) || edad <= 0 || edad > 100) {
        mensaje("Ingresa una edad válida (1 a 100).", true);
        return;
    }
    if (gestor.existeDni(dni, idEditando)) {
        mensaje("Ya existe un cliente con ese DNI.", true);
        return;
    }

    if (idEditando === null) {
        gestor.insertar(nombre, dni, correo, edad, plan, adicional);
        mensaje("Cliente registrado correctamente.", false);
    } else {
        gestor.editar(idEditando, nombre, dni, correo, edad, plan, adicional);
        mensaje("Cliente actualizado correctamente.", false);
    }

    limpiarFormulario(true);
    mostrarTabla();
}

function prepararEdicion(id) {
    const c = gestor.obtener(id);
    if (!c) return;

    idEditando = id;
    document.getElementById("gestion-nombre").value = c.nombre;
    document.getElementById("gestion-dni").value = c.dni;
    document.getElementById("gestion-correo").value = c.correo;
    document.getElementById("gestion-edad").value = c.edad;
    document.getElementById("gestion-plan").value = c.codigoPlan;
    document.getElementById("gestion-adicional").checked = c.adicional;

    document.getElementById("titulo-form").textContent = "Editar cliente";
    document.getElementById("btn-guardar").textContent = "Guardar cambios";
    document.getElementById("btn-cancelar").classList.remove("oculto");
    document.getElementById("form-gestion").scrollIntoView({ behavior: "smooth" });
}

function eliminarCliente(id) {
    const c = gestor.obtener(id);
    if (!c) return;
    if (confirm("¿Eliminar a " + c.nombre + "?")) {
        gestor.eliminar(id);
        mensaje("Cliente eliminado.", false);
        mostrarTabla();
    }
}

function limpiarFormulario(mantenerMensaje) {
    document.getElementById("form-gestion").reset();
    idEditando = null;
    document.getElementById("titulo-form").textContent = "Registrar cliente";
    document.getElementById("btn-guardar").textContent = "Registrar cliente";
    document.getElementById("btn-cancelar").classList.add("oculto");
    if (mantenerMensaje !== true) {
        document.getElementById("resultado-gestion").classList.add("oculto");
    }
}

// MOSTRAR (con filtro de búsqueda) + estadísticas
function mostrarTabla() {
    const texto = document.getElementById("buscador").value;
    const datos = gestor.buscar(texto);
    const cuerpo = document.getElementById("tabla-clientes");

    if (datos.length === 0) {
        cuerpo.innerHTML = '<tr><td colspan="7">No hay clientes para mostrar.</td></tr>';
    } else {
        let filas = "";
        datos.forEach(function (c) {
            filas += "<tr>" +
                "<td>" + c.nombre + "</td>" +
                "<td>" + c.dni + "</td>" +
                "<td>" + c.edad + "</td>" +
                "<td>" + c.plan.nombre + (c.adicional ? " + adicional" : "") + "</td>" +
                "<td>S/ " + c.primaMensual() + "</td>" +
                "<td>S/ " + c.primaAnual() + "</td>" +
                '<td class="acciones">' +
                '<button class="boton boton-secundario" type="button" data-accion="editar" data-id="' + c.id + '">Editar</button> ' +
                '<button class="boton boton-peligro" type="button" data-accion="eliminar" data-id="' + c.id + '">Eliminar</button>' +
                "</td></tr>";
        });
        cuerpo.innerHTML = filas;
    }

    mostrarEstadisticas();
}

function mostrarEstadisticas() {
    document.getElementById("est-total").textContent = gestor.totalClientes();
    document.getElementById("est-primas").textContent = "S/ " + gestor.totalPrimasMensuales();
    document.getElementById("est-promedio").textContent = "S/ " + gestor.promedioPrima().toFixed(2);

    let detalle = "";
    gestor.conteoPorPlan().forEach(function (par) {
        detalle += par[0] + ": " + par[1] + " &nbsp; ";
    });
    document.getElementById("est-planes").innerHTML = detalle;
}
