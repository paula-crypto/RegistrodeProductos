let inventario = JSON.parse(localStorage.getItem('tienda_pro_db')) || [];

if (inventario.length === 0) {
  inventario = [
    { id: 1, nombre: 'Coca Cola', precio: 2.50, cantidad: 50, categoria: 'Bebidas', estado: 'Activo' },
    { id: 2, nombre: 'Leche Entera', precio: 1.80, cantidad: 0, categoria: 'Lácteos', estado: 'Inactivo' },
    { id: 3, nombre: 'Arroz Integral', precio: 3.20, cantidad: 25, categoria: 'Abarrotes', estado: 'Activo' }
  ];
  localStorage.setItem('tienda_pro_db', JSON.stringify(inventario));
}

const form = document.getElementById('prod-form');
const tabla = document.getElementById('tabla-body');

function guardar() {
    localStorage.setItem('tienda_pro_db', JSON.stringify(inventario));
    render();
}

form.addEventListener('submit', (e) => {
    e.preventDefault();

    const id = document.getElementById('p-id').value;
    const nombre = document.getElementById('p-nombre').value.trim();
    const precio = parseFloat(document.getElementById('p-precio').value);
    const cantidad = parseInt(document.getElementById('p-cantidad').value);
    const categoria = document.getElementById('p-categoria').value;

    const nuevoEstado = (cantidad === 0) ? 'Inactivo' : 'Activo';

    if (id) {
        const idx = inventario.findIndex(p => p.id == id);
        inventario[idx] = { ...inventario[idx], nombre, precio, cantidad, categoria, estado: nuevoEstado };
    } else {
        if (inventario.some(p => p.nombre.toLowerCase() === nombre.toLowerCase())) {
            return alert("⚠️ El producto ya existe");
        }
        inventario.push({ id: Date.now(), nombre, precio, cantidad, categoria, estado: nuevoEstado });
    }

    form.reset();
    document.getElementById('p-id').value = "";
    document.getElementById('btn-text').innerText = "GUARDAR PRODUCTO";
    guardar();
});

function render() {
    const busqueda = document.getElementById('busqueda').value.toLowerCase();
    const filtro = document.getElementById('filtro-estado').value;

    tabla.innerHTML = "";

    inventario.filter(p => {
        const match = p.nombre.toLowerCase().includes(busqueda);
        const matchEstado = filtro === "Todos" || p.estado === filtro;
        return match && matchEstado;
    }).forEach(p => {
        const tr = document.createElement('tr');
        
        if (p.cantidad === 0) tr.style.opacity = "0.6";

        tr.innerHTML = `
            <td><strong>${p.nombre}</strong></td>
            <td>${p.categoria}</td>
            <td>$${p.precio.toFixed(2)}</td>
            <td>${p.cantidad}</td>
            <td><span class="badge bg-${p.estado.toLowerCase()}">${p.estado}</span></td>
            <td class="actions">
                <button class="btn-icon edit" onclick="editar(${p.id})" title="Editar">✏️</button>
                ${p.estado === 'Activo' 
                    ? `<button class="btn-icon delete" onclick="cambiarEstado(${p.id}, 'Inactivo')" title="Inactivar">🗑️</button>`
                    : `<button class="btn-icon restore" onclick="cambiarEstado(${p.id}, 'Activo')" title="Activar">🔄</button>`
                }
            </td>
        `;
        tabla.appendChild(tr);
    });
}

window.cambiarEstado = (id, estado) => {
    const idx = inventario.findIndex(p => p.id == id);
    if (estado === 'Activo' && inventario[idx].cantidad === 0) {
        return alert("❌ No puedes activar sin stock (Cantidad 0)");
    }
    inventario[idx].estado = estado;
    guardar();
};

window.editar = (id) => {
    const p = inventario.find(p => p.id == id);
    document.getElementById('p-id').value = p.id;
    document.getElementById('p-nombre').value = p.nombre;
    document.getElementById('p-precio').value = p.precio;
    document.getElementById('p-cantidad').value = p.cantidad;
    document.getElementById('p-categoria').value = p.categoria;
    document.getElementById('btn-text').innerText = "ACTUALIZAR PRODUCTO";
    document.querySelector('html, body').scrollTo({ top: 0, behavior: 'smooth' });
};

document.getElementById('busqueda').addEventListener('input', render);
document.getElementById('filtro-estado').addEventListener('change', render);

render();
