let inventario = [];

try {
    const datosGuardados = localStorage.getItem('inventarioTech');
    if (datosGuardados) {
        inventario = JSON.parse(datosGuardados);
    }
} catch (error) {
    console.warn("Usando almacenamiento temporal en memoria:", error);
}

document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('inventarioForm');
    const listaProductos = document.getElementById('listaProductos');
    const mensajeVacio = document.getElementById('mensajeVacio');
    const contadorProductos = document.getElementById('contadorProductos');
    
    // Elementos para modo edición
    const productoIdInput = document.getElementById('productoId');
    const formTitulo = document.getElementById('formTitulo');
    const btnGuardar = document.getElementById('btnGuardar');
    const btnCancelar = document.getElementById('btnCancelar');

    renderizarTabla();

    // Guardar o Actualizar producto
    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const idEditando = productoIdInput.value;
        const codigo = document.getElementById('codigo').value.trim();
        const nombre = document.getElementById('nombre').value.trim();
        const categoria = document.getElementById('categoria').value;
        const cantidad = parseInt(document.getElementById('cantidad').value);
        const precio = parseFloat(document.getElementById('precio').value);

        if (idEditando) {
            // MODO EDICIÓN
            // Validar que el código no choque con otro producto distinto
            const codigoDuplicado = inventario.some(
                prod => prod.codigo.toLowerCase() === codigo.toLowerCase() && prod.id != idEditando
            );
            if (codigoDuplicado) {
                alert(`El código "${codigo}" ya pertenece a otro producto.`);
                return;
            }

            // Actualizar el producto en el arreglo
            inventario = inventario.map(prod => {
                if (prod.id == idEditando) {
                    return { id: prod.id, codigo, nombre, categoria, cantidad, precio };
                }
                return prod;
            });

            salirModoEdicion();
        } else {
            // MODO CREACIÓN
            const existe = inventario.some(prod => prod.codigo.toLowerCase() === codigo.toLowerCase());
            if (existe) {
                alert(`El código "${codigo}" ya está registrado en el inventario.`);
                return;
            }

            const nuevoProducto = {
                id: Date.now(),
                codigo,
                nombre,
                categoria,
                cantidad,
                precio
            };

            inventario.push(nuevoProducto);
        }

        guardarYActualizar();
        form.reset();
    });

    // Botón cancelar edición
    btnCancelar.addEventListener('click', () => {
        salirModoEdicion();
        form.reset();
    });

    function renderizarTabla() {
        listaProductos.innerHTML = '';

        if (inventario.length === 0) {
            mensajeVacio.style.display = 'block';
        } else {
            mensajeVacio.style.display = 'none';

            inventario.forEach((prod) => {
                const subtotal = (prod.cantidad * prod.precio).toFixed(2);
                const fila = document.createElement('tr');

                fila.innerHTML = `
                    <td class="fw-bold text-info">${prod.codigo}</td>
                    <td>${prod.nombre}</td>
                    <td><span class="badge badge-categoria">${prod.categoria}</span></td>
                    <td class="text-center">${prod.cantidad}</td>
                    <td class="text-end">$${prod.precio.toFixed(2)}</td>
                    <td class="text-end fw-semibold text-light">$${subtotal}</td>
                    <td class="text-center">
                        <div class="btn-group btn-group-sm">
                            <button class="btn btn-outline-info" onclick="cargarEdicion(${prod.id})" title="Editar">
                                <i class="bi bi-pencil"></i>
                            </button>
                            <button class="btn btn-outline-danger" onclick="eliminarProducto(${prod.id})" title="Eliminar">
                                <i class="bi bi-trash"></i>
                            </button>
                        </div>
                    </td>
                `;
                listaProductos.appendChild(fila);
            });
        }

        contadorProductos.textContent = `${inventario.length} ${inventario.length === 1 ? 'ítem' : 'ítems'}`;
    }

    function guardarYActualizar() {
        try {
            localStorage.setItem('inventarioTech', JSON.stringify(inventario));
        } catch (error) {
            console.warn("No se pudo guardar en localStorage:", error);
        }
        renderizarTabla();
    }

    function salirModoEdicion() {
        productoIdInput.value = '';
        formTitulo.innerHTML = '<i class="bi bi-plus-circle me-2"></i>Nuevo Producto';
        btnGuardar.innerHTML = '<i class="bi bi-box-arrow-in-down me-2"></i>Agregar Producto';
        btnGuardar.classList.remove('btn-dusk-edit');
        btnCancelar.classList.add('d-none');
    }

    // Funciones globales para los botones de la tabla
    window.cargarEdicion = (id) => {
        const prod = inventario.find(p => p.id === id);
        if (!prod) return;

        // Llenar el formulario con los datos del producto
        productoIdInput.value = prod.id;
        document.getElementById('codigo').value = prod.codigo;
        document.getElementById('nombre').value = prod.nombre;
        document.getElementById('categoria').value = prod.categoria;
        document.getElementById('cantidad').value = prod.cantidad;
        document.getElementById('precio').value = prod.precio;

        // Cambiar apariencia del formulario a Modo Edición
        formTitulo.innerHTML = '<i class="bi bi-pencil-square me-2 text-info"></i>Editando Producto';
        btnGuardar.innerHTML = '<i class="bi bi-check-lg me-2"></i>Guardar Cambios';
        btnGuardar.classList.add('btn-dusk-edit');
        btnCancelar.classList.remove('d-none');
    };

    window.eliminarProducto = (id) => {
        if (confirm('¿Seguro que deseas eliminar este producto?')) {
            // Si estábamos editando ese mismo producto, limpiamos el formulario
            if (productoIdInput.value == id) {
                salirModoEdicion();
                form.reset();
            }
            inventario = inventario.filter(prod => prod.id !== id);
            guardarYActualizar();
        }
    };
});
