// Express Backend Server for E-Commerce App
// This server provides REST APIs for products, categories, orders, users, and cart
// All data is stored in-memory (no database)

const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// In-Memory Data Storage
let categories = [
  { id: 1, name: 'Electronics', description: 'Electronic devices and accessories', createdAt: new Date().toISOString() },
  { id: 2, name: 'Clothing', description: 'Fashion and apparel', createdAt: new Date().toISOString() },
  { id: 3, name: 'Books', description: 'Books and reading materials', createdAt: new Date().toISOString() },
  { id: 4, name: 'Home & Garden', description: 'Home decor and garden supplies', createdAt: new Date().toISOString() }
];

let products = [
  { id: 1, name: 'Laptop', description: 'High-performance laptop for work and gaming', categoryId: 1, price: 899.99, stock: 15, image: '', createdAt: new Date().toISOString() },
  { id: 2, name: 'Smartphone', description: 'Latest smartphone with amazing camera', categoryId: 1, price: 699.99, stock: 25, image: '', createdAt: new Date().toISOString() },
  { id: 3, name: 'T-Shirt', description: 'Comfortable cotton t-shirt', categoryId: 2, price: 19.99, stock: 50, image: '', createdAt: new Date().toISOString() },
  { id: 4, name: 'Jeans', description: 'Classic blue jeans', categoryId: 2, price: 49.99, stock: 30, image: '', createdAt: new Date().toISOString() },
  { id: 5, name: 'JavaScript Book', description: 'Learn JavaScript from basics to advanced', categoryId: 3, price: 29.99, stock: 40, image: '', createdAt: new Date().toISOString() },
  { id: 6, name: 'Garden Tools Set', description: 'Complete set of garden tools', categoryId: 4, price: 79.99, stock: 20, image: '', createdAt: new Date().toISOString() },
  { id: 7, name: 'Wireless Mouse', description: 'Ergonomic wireless mouse', categoryId: 1, price: 29.99, stock: 45, image: '', createdAt: new Date().toISOString() },
  { id: 8, name: 'Sneakers', description: 'Comfortable sports sneakers', categoryId: 2, price: 89.99, stock: 35, image: '', createdAt: new Date().toISOString() },
  { id: 9, name: 'Python Programming', description: 'Master Python programming', categoryId: 3, price: 34.99, stock: 30, image: '', createdAt: new Date().toISOString() },
  { id: 10, name: 'Plant Pot Set', description: 'Set of 5 decorative plant pots', categoryId: 4, price: 39.99, stock: 25, image: '', createdAt: new Date().toISOString() }
];

let users = [
  { id: 1, name: 'Admin User', email: 'admin@store.com', password: 'admin123', role: 'admin', active: true, createdAt: new Date().toISOString() },
  { id: 2, name: 'John Doe', email: 'john@example.com', password: 'password123', role: 'customer', active: true, createdAt: new Date().toISOString() },
  { id: 3, name: 'Jane Smith', email: 'jane@example.com', password: 'password123', role: 'customer', active: true, createdAt: new Date().toISOString() }
];

let orders = [
  {
    id: 1,
    userId: 2,
    customerName: 'John Doe',
    email: 'john@example.com',
    phone: '+1234567890',
    address: '123 Main St, City, Country',
    items: [
      { productId: 1, name: 'Laptop', price: 899.99, quantity: 1 },
      { productId: 5, name: 'JavaScript Book', price: 29.99, quantity: 2 }
    ],
    totalAmount: 959.97,
    status: 'Delivered',
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 2,
    userId: 3,
    customerName: 'Jane Smith',
    email: 'jane@example.com',
    phone: '+1234567891',
    address: '456 Oak Ave, Town, Country',
    items: [
      { productId: 3, name: 'T-Shirt', price: 19.99, quantity: 3 }
    ],
    totalAmount: 59.97,
    status: 'Processing',
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 3,
    userId: 2,
    customerName: 'John Doe',
    email: 'john@example.com',
    phone: '+1234567890',
    address: '123 Main St, City, Country',
    items: [
      { productId: 2, name: 'Smartphone', price: 699.99, quantity: 1 }
    ],
    totalAmount: 699.99,
    status: 'Shipped',
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
  }
];

let cartItems = [];

// Auto-increment counters
let nextProductId = 11;
let nextCategoryId = 5;
let nextUserId = 4;
let nextOrderId = 4;
let nextCartItemId = 1;

// ============= PRODUCTS API =============

// Get all products (with optional category filter)
app.get('/api/products', (req, res) => {
  const { categoryId, search } = req.query;
  let filteredProducts = [...products];
  
  if (categoryId) {
    filteredProducts = filteredProducts.filter(p => p.categoryId === parseInt(categoryId));
  }
  
  if (search) {
    const searchLower = search.toLowerCase();
    filteredProducts = filteredProducts.filter(p => 
      p.name.toLowerCase().includes(searchLower) || 
      p.description.toLowerCase().includes(searchLower)
    );
  }
  
  res.json(filteredProducts);
});

// Get single product
app.get('/api/products/:id', (req, res) => {
  const product = products.find(p => p.id === parseInt(req.params.id));
  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }
  res.json(product);
});

// Create product
app.post('/api/products', (req, res) => {
  const { name, description, categoryId, price, stock } = req.body;
  
  if (!name || !categoryId || price === undefined || stock === undefined) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  
  const newProduct = {
    id: nextProductId++,
    name,
    description: description || '',
    categoryId: parseInt(categoryId),
    price: parseFloat(price),
    stock: parseInt(stock),
    image: '',
    createdAt: new Date().toISOString()
  };
  
  products.push(newProduct);
  res.status(201).json(newProduct);
});

// Update product
app.put('/api/products/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = products.findIndex(p => p.id === id);
  
  if (index === -1) {
    return res.status(404).json({ error: 'Product not found' });
  }
  
  const { name, description, categoryId, price, stock } = req.body;
  
  products[index] = {
    ...products[index],
    name: name || products[index].name,
    description: description !== undefined ? description : products[index].description,
    categoryId: categoryId ? parseInt(categoryId) : products[index].categoryId,
    price: price !== undefined ? parseFloat(price) : products[index].price,
    stock: stock !== undefined ? parseInt(stock) : products[index].stock
  };
  
  res.json(products[index]);
});

// Delete product
app.delete('/api/products/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = products.findIndex(p => p.id === id);
  
  if (index === -1) {
    return res.status(404).json({ error: 'Product not found' });
  }
  
  products.splice(index, 1);
  res.json({ message: 'Product deleted successfully' });
});

// ============= CATEGORIES API =============

// Get all categories
app.get('/api/categories', (req, res) => {
  res.json(categories);
});

// Get single category
app.get('/api/categories/:id', (req, res) => {
  const category = categories.find(c => c.id === parseInt(req.params.id));
  if (!category) {
    return res.status(404).json({ error: 'Category not found' });
  }
  res.json(category);
});

// Create category
app.post('/api/categories', (req, res) => {
  const { name, description } = req.body;
  
  if (!name) {
    return res.status(400).json({ error: 'Name is required' });
  }
  
  const newCategory = {
    id: nextCategoryId++,
    name,
    description: description || '',
    createdAt: new Date().toISOString()
  };
  
  categories.push(newCategory);
  res.status(201).json(newCategory);
});

// Update category
app.put('/api/categories/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = categories.findIndex(c => c.id === id);
  
  if (index === -1) {
    return res.status(404).json({ error: 'Category not found' });
  }
  
  const { name, description } = req.body;
  
  categories[index] = {
    ...categories[index],
    name: name || categories[index].name,
    description: description !== undefined ? description : categories[index].description
  };
  
  res.json(categories[index]);
});

// Delete category
app.delete('/api/categories/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = categories.findIndex(c => c.id === id);
  
  if (index === -1) {
    return res.status(404).json({ error: 'Category not found' });
  }
  
  // Check if any products use this category
  const hasProducts = products.some(p => p.categoryId === id);
  if (hasProducts) {
    return res.status(400).json({ error: 'Cannot delete category with existing products' });
  }
  
  categories.splice(index, 1);
  res.json({ message: 'Category deleted successfully' });
});

// ============= ORDERS API =============

// Get all orders (with optional status filter)
app.get('/api/orders', (req, res) => {
  const { status } = req.query;
  let filteredOrders = [...orders];
  
  if (status) {
    filteredOrders = filteredOrders.filter(o => o.status.toLowerCase() === status.toLowerCase());
  }
  
  res.json(filteredOrders);
});

// Get single order
app.get('/api/orders/:id', (req, res) => {
  const order = orders.find(o => o.id === parseInt(req.params.id));
  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }
  res.json(order);
});

// Create order
app.post('/api/orders', (req, res) => {
  const { userId, customerName, email, phone, address, items, totalAmount } = req.body;
  
  if (!customerName || !email || !items || items.length === 0) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  
  const newOrder = {
    id: nextOrderId++,
    userId: userId || null,
    customerName,
    email,
    phone: phone || '',
    address: address || '',
    items,
    totalAmount: parseFloat(totalAmount),
    status: 'Pending',
    createdAt: new Date().toISOString()
  };
  
  orders.push(newOrder);
  res.status(201).json(newOrder);
});

// Update order (mainly status)
app.put('/api/orders/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = orders.findIndex(o => o.id === id);
  
  if (index === -1) {
    return res.status(404).json({ error: 'Order not found' });
  }
  
  const { status } = req.body;
  
  if (status) {
    orders[index].status = status;
  }
  
  res.json(orders[index]);
});

// Delete order
app.delete('/api/orders/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = orders.findIndex(o => o.id === id);
  
  if (index === -1) {
    return res.status(404).json({ error: 'Order not found' });
  }
  
  orders.splice(index, 1);
  res.json({ message: 'Order deleted successfully' });
});

// ============= USERS API =============

// Get all users
app.get('/api/users', (req, res) => {
  res.json(users.map(u => ({ ...u, password: undefined })));
});

// Get single user
app.get('/api/users/:id', (req, res) => {
  const user = users.find(u => u.id === parseInt(req.params.id));
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  res.json({ ...user, password: undefined });
});

// Create user
app.post('/api/users', (req, res) => {
  const { name, email, password, role } = req.body;
  
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  
  // Check if email already exists
  if (users.some(u => u.email === email)) {
    return res.status(400).json({ error: 'Email already exists' });
  }
  
  const newUser = {
    id: nextUserId++,
    name,
    email,
    password,
    role: role || 'customer',
    active: true,
    createdAt: new Date().toISOString()
  };
  
  users.push(newUser);
  res.status(201).json({ ...newUser, password: undefined });
});

// Update user
app.put('/api/users/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = users.findIndex(u => u.id === id);
  
  if (index === -1) {
    return res.status(404).json({ error: 'User not found' });
  }
  
  const { name, email, password, role, active } = req.body;
  
  users[index] = {
    ...users[index],
    name: name || users[index].name,
    email: email || users[index].email,
    password: password || users[index].password,
    role: role || users[index].role,
    active: active !== undefined ? active : users[index].active
  };
  
  res.json({ ...users[index], password: undefined });
});

// Delete user
app.delete('/api/users/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = users.findIndex(u => u.id === id);
  
  if (index === -1) {
    return res.status(404).json({ error: 'User not found' });
  }
  
  users.splice(index, 1);
  res.json({ message: 'User deleted successfully' });
});

// Login
app.post('/api/users/login', (req, res) => {
  const { email, password } = req.body;
  
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }
  
  const user = users.find(u => u.email === email && u.password === password);
  
  if (!user) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  
  if (!user.active) {
    return res.status(403).json({ error: 'User account is inactive' });
  }
  
  res.json({ ...user, password: undefined });
});

// ============= CART API =============

// Get user's cart
app.get('/api/cart/:userId', (req, res) => {
  const userId = parseInt(req.params.userId);
  const userCart = cartItems.filter(item => item.userId === userId);
  
  // Enrich with product details
  const enrichedCart = userCart.map(item => {
    const product = products.find(p => p.id === item.productId);
    return {
      ...item,
      product
    };
  });
  
  res.json(enrichedCart);
});

// Add item to cart
app.post('/api/cart', (req, res) => {
  const { userId, productId, quantity } = req.body;
  
  if (!userId || !productId || !quantity) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  
  // Check if item already in cart
  const existingItem = cartItems.find(item => 
    item.userId === parseInt(userId) && item.productId === parseInt(productId)
  );
  
  if (existingItem) {
    existingItem.quantity += parseInt(quantity);
    res.json(existingItem);
  } else {
    const newItem = {
      id: nextCartItemId++,
      userId: parseInt(userId),
      productId: parseInt(productId),
      quantity: parseInt(quantity)
    };
    cartItems.push(newItem);
    res.status(201).json(newItem);
  }
});

// Update cart item quantity
app.put('/api/cart/:itemId', (req, res) => {
  const id = parseInt(req.params.itemId);
  const { quantity } = req.body;
  
  const item = cartItems.find(item => item.id === id);
  
  if (!item) {
    return res.status(404).json({ error: 'Cart item not found' });
  }
  
  item.quantity = parseInt(quantity);
  res.json(item);
});

// Remove from cart
app.delete('/api/cart/:itemId', (req, res) => {
  const id = parseInt(req.params.itemId);
  const index = cartItems.findIndex(item => item.id === id);
  
  if (index === -1) {
    return res.status(404).json({ error: 'Cart item not found' });
  }
  
  cartItems.splice(index, 1);
  res.json({ message: 'Item removed from cart' });
});

// Clear user's cart
app.delete('/api/cart/user/:userId', (req, res) => {
  const userId = parseInt(req.params.userId);
  cartItems = cartItems.filter(item => item.userId !== userId);
  res.json({ message: 'Cart cleared' });
});

// ============= SERVER =============

app.get('/', (req, res) => {
  res.json({ message: 'E-Commerce API Server', version: '1.0.0' });
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});

module.exports = app;