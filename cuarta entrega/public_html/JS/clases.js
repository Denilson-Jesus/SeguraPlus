// SeguraPlus - Clases y estructuras de datos (Cuarta entrega)

// Arreglo bidimensional: recargos por rango de edad
// [edad mínima, edad máxima, recargo mensual en S/]
const RECARGOS_EDAD = [
    [0, 17, 8],
    [18, 59, 0],
    [60, 120, 18]
];

// Clase Plan: representa un seguro del catálogo
class Plan {
    constructor(codigo, nombre, precioBase, beneficio) {
        this.codigo = codigo;
        this.nombre = nombre;
        this.precioBase = precioBase;
        this.beneficio = beneficio;
    }

    // Recorre el arreglo bidimensional para hallar el recargo por edad
    recargoPorEdad(edad) {
        let recargo = 0;
        for (let i = 0; i < RECARGOS_EDAD.length; i++) {
            if (edad >= RECARGOS_EDAD[i][0] && edad <= RECARGOS_EDAD[i][1]) {
                recargo = RECARGOS_EDAD[i][2];
            }
        }
        return recargo;
    }

    // Prima mensual = precio base + recargo por edad + cobertura adicional (solo mayores de edad)
    calcularPrima(edad, adicional) {
        let prima = this.precioBase + this.recargoPorEdad(edad);
        if (adicional && edad >= 18) {
            prima += 12;
        }
        return prima;
    }
}

// Arreglo unidimensional: catálogo de planes
const PLANES = [
    new Plan("vida", "Vida Protegida", 35, "Apoyo económico a beneficiarios"),
    new Plan("salud", "Salud Familiar", 59, "Atención de salud"),
    new Plan("auto", "Auto Seguro", 49, "Asistencia vehicular")
];

function buscarPlan(codigo) {
    return PLANES.find(function (p) { return p.codigo === codigo; });
}

// Clase Cliente: datos de un cliente y su póliza
class Cliente {
    constructor(id, nombre, dni, correo, edad, codigoPlan, adicional) {
        this.id = id;
        this.nombre = nombre;
        this.dni = dni;
        this.correo = correo;
        this.edad = edad;
        this.codigoPlan = codigoPlan;
        this.adicional = adicional;
    }

    get plan() {
        return buscarPlan(this.codigoPlan);
    }

    primaMensual() {
        return this.plan.calcularPrima(this.edad, this.adicional);
    }

    primaAnual() {
        return this.primaMensual() * 12;
    }
}

// Clase GestorClientes: operaciones del sistema (insertar, buscar, editar, eliminar, ordenar, mostrar)
class GestorClientes {
    constructor() {
        this.clave = "seguraplus_clientes";
        this.lista = [];
        this.cargar();
    }

    cargar() {
        try {
            const guardado = localStorage.getItem(this.clave);
            const datos = guardado ? JSON.parse(guardado) : [];
            this.lista = datos.map(function (c) {
                return new Cliente(c.id, c.nombre, c.dni, c.correo, c.edad, c.codigoPlan, c.adicional);
            });
        } catch (error) {
            this.lista = [];
        }
    }

    guardar() {
        localStorage.setItem(this.clave, JSON.stringify(this.lista));
    }

    // Carga clientes de muestra una sola vez (para la demostración)
    sembrarEjemplos() {
        if (localStorage.getItem("seguraplus_ejemplos") === "1") return false;
        this.agregarEjemplos();
        localStorage.setItem("seguraplus_ejemplos", "1");
        return true;
    }

    agregarEjemplos() {
        const ejemplos = [
            ["Rosa Mamani Quispe", "41234567", "rosa.mamani@correo.com", 34, "vida", false],
            ["Carlos Huamán Flores", "42345678", "carlos.huaman@correo.com", 62, "salud", true],
            ["Lucía Paredes Ccori", "43456789", "lucia.paredes@correo.com", 17, "auto", false],
            ["Jorge Salas Vilca", "44567890", "jorge.salas@correo.com", 45, "auto", true],
            ["Ana Ccallo Mendoza", "45678901", "ana.ccallo@correo.com", 28, "salud", false],
            ["Miguel Apaza Cutipa", "46789012", "miguel.apaza@correo.com", 71, "vida", true]
        ];
        const gestor = this;
        ejemplos.forEach(function (e) {
            if (!gestor.existeDni(e[1], null)) {
                gestor.insertar(e[0], e[1], e[2], e[3], e[4], e[5]);
            }
        });
    }

    siguienteId() {
        let max = 0;
        this.lista.forEach(function (c) { if (c.id > max) max = c.id; });
        return max + 1;
    }

    existeDni(dni, ignorarId) {
        return this.lista.some(function (c) { return c.dni === dni && c.id !== ignorarId; });
    }

    // INSERTAR
    insertar(nombre, dni, correo, edad, codigoPlan, adicional) {
        const cliente = new Cliente(this.siguienteId(), nombre, dni, correo, edad, codigoPlan, adicional);
        this.lista.push(cliente);
        this.guardar();
        return cliente;
    }

    // BUSCAR por nombre o DNI
    buscar(texto) {
        const t = texto.trim().toLowerCase();
        if (t === "") return this.lista;
        return this.lista.filter(function (c) {
            return c.nombre.toLowerCase().includes(t) || c.dni.includes(t);
        });
    }

    obtener(id) {
        return this.lista.find(function (c) { return c.id === id; });
    }

    // EDITAR
    editar(id, nombre, dni, correo, edad, codigoPlan, adicional) {
        const c = this.obtener(id);
        if (!c) return false;
        c.nombre = nombre;
        c.dni = dni;
        c.correo = correo;
        c.edad = edad;
        c.codigoPlan = codigoPlan;
        c.adicional = adicional;
        this.guardar();
        return true;
    }

    // ELIMINAR
    eliminar(id) {
        const antes = this.lista.length;
        this.lista = this.lista.filter(function (c) { return c.id !== id; });
        this.guardar();
        return this.lista.length < antes;
    }

    // ORDENAR por nombre, edad o prima
    ordenar(criterio) {
        this.lista.sort(function (a, b) {
            if (criterio === "nombre") return a.nombre.localeCompare(b.nombre);
            if (criterio === "edad") return a.edad - b.edad;
            if (criterio === "prima") return a.primaMensual() - b.primaMensual();
            return a.id - b.id;
        });
        this.guardar();
    }

    // Cálculos con la lista
    totalClientes() {
        return this.lista.length;
    }

    totalPrimasMensuales() {
        let total = 0;
        for (let i = 0; i < this.lista.length; i++) {
            total += this.lista[i].primaMensual();
        }
        return total;
    }

    promedioPrima() {
        return this.lista.length === 0 ? 0 : this.totalPrimasMensuales() / this.lista.length;
    }

    // Arreglo con la cantidad de clientes por plan
    conteoPorPlan() {
        return PLANES.map(function (p) {
            const cantidad = this.lista.filter(function (c) { return c.codigoPlan === p.codigo; }).length;
            return [p.nombre, cantidad];
        }, this);
    }
}

// Acceso del personal (simulación en frontend)
// Lista de usuarios del personal (cambia aquí los nombres y claves)
const USUARIOS = [
    { usuario: "admin", clave: "seguraplus2026" },
    { usuario: "leo", clave: "roland" },
    { usuario: "integrante3", clave: "seguraplus3" }
];

// Clase Sesion: controla si el personal inició sesión (dura hasta cerrar la pestaña)
class Sesion {
    static iniciar(usuario, clave) {
        const valido = USUARIOS.some(function (u) {
            return u.usuario === usuario && u.clave === clave;
        });
        if (valido) {
            sessionStorage.setItem("seguraplus_sesion", "activa");
            sessionStorage.setItem("seguraplus_usuario", usuario);
        }
        return valido;
    }

    static usuario() {
        return sessionStorage.getItem("seguraplus_usuario") || "";
    }

    static activa() {
        try {
            return sessionStorage.getItem("seguraplus_sesion") === "activa";
        } catch (error) {
            return false;
        }
    }

    static cerrar() {
        sessionStorage.removeItem("seguraplus_sesion");
        sessionStorage.removeItem("seguraplus_usuario");
    }
}
