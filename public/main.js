let carrito = [];
let productosGlobal = [];

const productosEl = document.getElementById('productos');
const countEl = document.getElementById('count');
const productsView = document.getElementById('products-view');
const cartView = document.getElementById('cart-view');
const confirmationView = document.getElementById('confirmation-view');

const cartItemsEl = document.getElementById('cart-items');
const subtotalEl = document.getElementById('subtotal');
const ivaEl = document.getElementById('iva');
const totalEl = document.getElementById('total');
const comprarBtn = document.getElementById('comprar');
const volverBtn = document.getElementById('volver');

const ventaIdEl = document.getElementById('venta-id');
const ventaFechaEl = document.getElementById('venta-fecha');
const ventaItemsEl = document.getElementById('venta-items');
const ventaSubtotalEl = document.getElementById('venta-subtotal');
const ventaIvaEl = document.getElementById('venta-iva');
const ventaTotalEl = document.getElementById('venta-total');
const volverProductosBtn = document.getElementById('volver-productos');

// ====================
// Función cargar productos
// ====================
fetch('/productos')
.then(res => res.json())
.then(data => {
  productosGlobal = data;
  renderProductos();
});

function renderProductos(){
  productosEl.innerHTML = productosGlobal.map(p => `
    <div class="producto">
      <img src="${p.imagen}" alt="${p.nombre}">
      <h3>${p.nombre}</h3>
      <p>Precio: $${p.precio}</p>
      <p>Stock: ${p.stock}</p>
      <button onclick="agregarAlCarrito('${p.id}')">Agregar al carrito</button>
    </div>
  `).join('');
}

// ====================
// Funciones Carrito
// ====================
function agregarAlCarrito(id){
  const item = carrito.find(i=>i.id===id);
  if(item) item.cantidad++;
  else carrito.push({id,cantidad:1});
  actualizarCarrito();
}

function actualizarCarrito(){
  countEl.textContent = carrito.reduce((a,b)=>a+b.cantidad,0);
  productsView.classList.remove('oculto');
  cartView.classList.add('oculto');
  confirmationView.classList.add('oculto');
}

function mostrarCarrito(){
  productsView.classList.add('oculto');
  cartView.classList.remove('oculto');
  confirmationView.classList.add('oculto');

  cartItemsEl.innerHTML = carrito.map(c=>{
    const p = productosGlobal.find(prod=>prod.id===c.id);
    const subtotal = p.precio*c.cantidad;
    return `<tr>
      <td>${p.nombre}</td>
      <td>${c.cantidad}</td>
      <td>$${p.precio}</td>
      <td>$${subtotal}</td>
      <td><button onclick="eliminarDelCarrito('${c.id}')">Eliminar</button></td>
    </tr>`;
  }).join('');

  const subtotal = carrito.reduce((sum,c)=>{
    const p = productosGlobal.find(prod=>prod.id===c.id);
    return sum + (p.precio*c.cantidad);
  },0);
  const iva = Math.round(subtotal*0.19);
  const total = subtotal+iva;
  subtotalEl.textContent = subtotal;
  ivaEl.textContent = iva;
  totalEl.textContent = total;
}

function eliminarDelCarrito(id){
  carrito = carrito.filter(c=>c.id!==id);
  mostrarCarrito();
}

// ====================
// Botones
// ====================
countEl.addEventListener('click', mostrarCarrito);
volverBtn.addEventListener('click',()=>{
  productsView.classList.remove('oculto');
  cartView.classList.add('oculto');
});

comprarBtn.addEventListener('click', ()=>{
  fetch('/venta',{
    method:'POST',
    headers:{'Content-Type':'application/json'},
    body: JSON.stringify({ carrito })
  })
  .then(r=>r.json())
  .then(res=>{
    mostrarConfirmacion(res);
    carrito=[];
    countEl.textContent=0;
    fetch('/productos').then(r=>r.json()).then(data=>{
      productosGlobal = data;
      renderProductos();
    });
  });
});

volverProductosBtn.addEventListener('click', ()=>{
  productsView.classList.remove('oculto');
  confirmationView.classList.add('oculto');
});

// ====================
// Confirmación
// ====================
function mostrarConfirmacion(venta){
  productsView.classList.add('oculto');
  cartView.classList.add('oculto');
  confirmationView.classList.remove('oculto');

  ventaIdEl.textContent = venta.id;
  ventaFechaEl.textContent = new Date(venta.fecha).toLocaleString();
  ventaItemsEl.innerHTML = venta.items.map(item=>{
    const p = productosGlobal.find(prod=>prod.id===item.id);
    return `<li>${p.nombre} x ${item.cantidad} = $${p.precio*item.cantidad}</li>`;
  }).join('');

  const subtotal = venta.items.reduce((sum,item)=>{
    const p = productosGlobal.find(prod=>prod.id===item.id);
    return sum + (p.precio*item.cantidad);
  },0);
  const iva = Math.round(subtotal*0.19);
  const total = subtotal+iva;

  ventaSubtotalEl.textContent = subtotal;
  ventaIvaEl.textContent = iva;
  ventaTotalEl.textContent = total;
}
function renderProductos(){
  productosEl.innerHTML = productosGlobal.map(p => `
    <div class="producto">
      <img src="${p.imagen}" alt="${p.nombre}">
      <h3>${p.nombre}</h3>
      <p>$${p.precio}</p>
      <p>Stock: ${p.stock}</p>
      <button onclick="agregarAlCarrito('${p.id}')">Agregar al carrito</button>
    </div>
  `).join('');
}
