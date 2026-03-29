const express = require('express');
const path = require('path');
const { promises: fs } = require('fs');
const { v4: uuidv4 } = require('uuid');

const DATA_DIR = path.join(__dirname, 'data');
const FILE_PROD = path.join(DATA_DIR, 'productos.json');
const FILE_VENT = path.join(DATA_DIR, 'ventas.json');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public'))); // Servir frontend

const leerJson = async (file) => JSON.parse(await fs.readFile(file, 'utf-8'));
const escribirJson = async (file, data) =>
  fs.writeFile(file, JSON.stringify(data, null, 2), 'utf-8');

// ===== RUTAS =====

// GET productos
app.get('/productos', async (req, res) => {
  try {
    const productos = await leerJson(FILE_PROD);
    res.status(200).json(productos);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al leer productos' });
  }
});

// POST producto
app.post('/producto', async (req, res) => {
  try {
    const { nombre, precio, stock, imagen } = req.body;
    if (!nombre || precio == null || stock == null || !imagen)
      return res.status(400).json({ error: 'Datos incompletos' });

    const productos = await leerJson(FILE_PROD);
    const nuevo = { id: uuidv4(), nombre, precio, stock, imagen };
    productos.push(nuevo);
    await escribirJson(FILE_PROD, productos);
    res.status(201).json(nuevo);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al crear producto' });
  }
});

// PUT producto
app.put('/producto', async (req, res) => {
  try {
    const { id, nombre, precio, stock, imagen } = req.body;
    const productos = await leerJson(FILE_PROD);
    const index = productos.findIndex(p => p.id === id);
    if (index === -1) return res.status(404).json({ error: 'Producto no encontrado' });

    productos[index] = { id, nombre, precio, stock, imagen };
    await escribirJson(FILE_PROD, productos);
    res.status(200).json(productos[index]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al actualizar producto' });
  }
});

// DELETE producto
app.delete('/producto', async (req, res) => {
  try {
    const { id } = req.body;
    let productos = await leerJson(FILE_PROD);
    const index = productos.findIndex(p => p.id === id);
    if (index === -1) return res.status(404).json({ error: 'Producto no encontrado' });

    const eliminado = productos.splice(index, 1)[0];
    await escribirJson(FILE_PROD, productos);
    res.status(200).json(eliminado);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al eliminar producto' });
  }
});

// POST venta
app.post('/venta', async (req, res) => {
  try {
    const { carrito } = req.body;
    if (!carrito || !carrito.length) return res.status(400).json({ error: 'Carrito vacío' });

    const productos = await leerJson(FILE_PROD);
    const ventas = await leerJson(FILE_VENT);

    // Validar stock
    for (let item of carrito) {
      const prod = productos.find(p => p.id === item.id);
      if (!prod) return res.status(404).json({ error: `Producto ${item.id} no encontrado` });
      if (prod.stock < item.cantidad) return res.status(409).json({ error: `Stock insuficiente para ${prod.nombre}` });
    }

    // Descontar stock
    for (let item of carrito) {
      const prod = productos.find(p => p.id === item.id);
      prod.stock -= item.cantidad;
    }
    await escribirJson(FILE_PROD, productos);

    // Registrar venta
    const venta = {
      id: uuidv4(),
      fecha: new Date(),
      items: carrito
    };
    ventas.push(venta);
    await escribirJson(FILE_VENT, ventas);

    res.status(201).json(venta);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al registrar venta' });
  }
});

// GET ventas
app.get('/ventas', async (req, res) => {
  try {
    const ventas = await leerJson(FILE_VENT);
    res.status(200).json(ventas);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al leer ventas' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`API en http://localhost:${PORT}`));