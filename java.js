// Arreglo global para almacenar los productos
let productos = [];

// Cargar datos guardados al iniciar la página
window.onload = () => {
    cargarDeLocalStorage();
    actualizarInterfaz();
};

function agregarProducto() {
    // 1. Capturar los valores de los inputs
    let inputCodigo = document.getElementById("codigo").value.trim();
    let inputNombre = document.getElementById("nombre").value.trim();
    let inputPrecio = parseFloat(document.getElementById("precio").value);
    let inputCantidad = parseInt(document.getElementById("cantidad").value);

    // 2. Validaciones
    if (inputCodigo === "" || inputNombre === "" || isNaN(inputPrecio) || isNaN(inputCantidad)) {
        alert("Por favor, complete todos los campos con valores válidos.");
        return;
    }
    if (inputPrecio <= 0 || inputCantidad <= 0) {
        alert(" El precio y la cantidad deben ser mayores a cero.");
        return;
    }
    // Validar código repetido
    let existe = productos.some(p => p.codigo === inputCodigo);
    if (existe) {
        alert("Ya existe un producto con ese código.");
        return;
    }

    // 3. Crear el objeto producto (tal como lo pide la tarea)
    let producto = {
        codigo: inputCodigo,
        nombre: inputNombre,
        precio: inputPrecio,
        stock: inputCantidad
    };

    // 4. Agregar al arreglo
    productos.push(producto);

    // 5. Guardar cambios
    guardarEnLocalStorage();

    // 6. Limpiar formulario
    document.getElementById("codigo").value = "";
    document.getElementById("nombre").value = "";
    document.getElementById("precio").value = "";
    document.getElementById("cantidad").value = "";
    document.getElementById("codigo").focus();

    // 7. Actualizar vista
    actualizarInterfaz();
}

function actualizarInterfaz(listaProductos = productos) {
    let tablaBody = document.getElementById("tabla-body");
    tablaBody.innerHTML = ""; // Limpiar tabla

    let totalInventario = 0;
    let mayorValor = 0;
    let productoMayor = "";

    // Recorrer productos para pintar filas
    listaProductos.forEach((p, indice) => {
        let valorTotalProducto = p.precio * p.stock;
        totalInventario += valorTotalProducto;

        if (valorTotalProducto > mayorValor) {
            mayorValor = valorTotalProducto;
            productoMayor = p.nombre;
        }

        // Clase especial si tiene poco stock (menos de 5)
        let claseBajoStock = p.stock < 5 ? "bajo-stock" : "";

        // CREACIÓN CORRECTA DE LA FILA CON 6 COLUMNAS (coincide con el encabezado)
        let fila = `
            <tr class="${claseBajoStock}">
                <td>${p.codigo}</td>
                <td>${p.nombre}</td>
                <td>Q ${p.precio.toFixed(2)}</td>
                <td>${p.stock}</td>
                <td>Q ${valorTotalProducto.toFixed(2)}</td>
                <td>
                    <button class="btn-stock" onclick="modificarStock(${indice}, 1)">+</button>
                    <button class="btn-stock" onclick="modificarStock(${indice}, -1)">-</button>
                    <button class="btn-eliminar" onclick="eliminarProducto(${indice})">🗑</button>
                </td>
            </tr>`;

        tablaBody.innerHTML += fila;
    });

    // Actualizar resumen financiero
    document.getElementById("total-inventario").innerText = "Q " + totalInventario.toFixed(2);
    document.getElementById("producto-mayor").innerText = productoMayor ? `${productoMayor} (Q ${mayorValor.toFixed(2)})` : "N/A";
}

// Buscar productos por nombre
function buscarProductos() {
    let termino = document.getElementById("buscar").value.toLowerCase().trim();
    if (termino === "") {
        actualizarInterfaz();
        return;
    }
    let filtrados = productos.filter(p => p.nombre.toLowerCase().includes(termino));
    actualizarInterfaz(filtrados);
}

// Filtrar solo productos con bajo inventario (< 5)
function mostrarBajoInventario() {
    let bajos = productos.filter(p => p.stock < 5);
    actualizarInterfaz(bajos);
}

// Sumar o restar stock
function modificarStock(indice, cantidad) {
    let nuevoStock = productos[indice].stock + cantidad;
    if (nuevoStock < 0) {
        alert("⚠️ El stock no puede ser negativo.");
        return;
    }
    productos[indice].stock = nuevoStock;
    guardarEnLocalStorage();
    actualizarInterfaz();
}

// Eliminar producto
function eliminarProducto(indice) {
    if (confirm("¿Seguro que deseas eliminar este producto?")) {
        productos.splice(indice, 1);
        guardarEnLocalStorage();
        actualizarInterfaz();
    }
}

// Guardar en memoria del navegador
function guardarEnLocalStorage() {
    localStorage.setItem("inventarioData", JSON.stringify(productos));
}

// Cargar de memoria al iniciar
function cargarDeLocalStorage() {
    let datosGuardados = localStorage.getItem("inventarioData");
    if (datosGuardados) {
        productos = JSON.parse(datosGuardados);
    }
}