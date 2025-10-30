// React E-Commerce Frontend Application
// Full-featured e-commerce app with customer and admin panels

import React from 'https://esm.sh/react@18.2.0';
import ReactDOM from 'https://esm.sh/react-dom@18.2.0';

const { useState, useEffect, createContext, useContext } = React;

// ============= API Configuration =============
const API_BASE_URL = 'http://localhost:3001/api';

// API Service
const api = {
  // Products
  getProducts: (categoryId = '', search = '') => {
    let url = `${API_BASE_URL}/products?`;
    if (categoryId) url += `categoryId=${categoryId}&`;
    if (search) url += `search=${search}&`;
    return fetch(url).then(res => res.json());
  },
  getProduct: (id) => fetch(`${API_BASE_URL}/products/${id}`).then(res => res.json()),
  createProduct: (data) => fetch(`${API_BASE_URL}/products`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(res => res.json()),
  updateProduct: (id, data) => fetch(`${API_BASE_URL}/products/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(res => res.json()),
  deleteProduct: (id) => fetch(`${API_BASE_URL}/products/${id}`, { method: 'DELETE' }).then(res => res.json()),
  
  // Categories
  getCategories: () => fetch(`${API_BASE_URL}/categories`).then(res => res.json()),
  getCategory: (id) => fetch(`${API_BASE_URL}/categories/${id}`).then(res => res.json()),
  createCategory: (data) => fetch(`${API_BASE_URL}/categories`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(res => res.json()),
  updateCategory: (id, data) => fetch(`${API_BASE_URL}/categories/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(res => res.json()),
  deleteCategory: (id) => fetch(`${API_BASE_URL}/categories/${id}`, { method: 'DELETE' }).then(res => res.json()),
  
  // Orders
  getOrders: (status = '') => {
    let url = `${API_BASE_URL}/orders`;
    if (status) url += `?status=${status}`;
    return fetch(url).then(res => res.json());
  },
  getOrder: (id) => fetch(`${API_BASE_URL}/orders/${id}`).then(res => res.json()),
  createOrder: (data) => fetch(`${API_BASE_URL}/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(res => res.json()),
  updateOrder: (id, data) => fetch(`${API_BASE_URL}/orders/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(res => res.json()),
  deleteOrder: (id) => fetch(`${API_BASE_URL}/orders/${id}`, { method: 'DELETE' }).then(res => res.json()),
  
  // Users
  getUsers: () => fetch(`${API_BASE_URL}/users`).then(res => res.json()),
  getUser: (id) => fetch(`${API_BASE_URL}/users/${id}`).then(res => res.json()),
  createUser: (data) => fetch(`${API_BASE_URL}/users`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(res => res.json()),
  updateUser: (id, data) => fetch(`${API_BASE_URL}/users/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(res => res.json()),
  deleteUser: (id) => fetch(`${API_BASE_URL}/users/${id}`, { method: 'DELETE' }).then(res => res.json()),
  login: (email, password) => fetch(`${API_BASE_URL}/users/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  }).then(res => res.json()),
};

// ============= Context =============
const AppContext = createContext();

const AppProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [cart, setCart] = useState([]);
  const [currentPage, setCurrentPage] = useState('home');
  const [toast, setToast] = useState(null);
  const [selectedProductId, setSelectedProductId] = useState(null);
  const [selectedOrderId, setSelectedOrderId] = useState(null);

  const showToast = (message, type = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const addToCart = (product, quantity = 1) => {
    setCart(prevCart => {
      const existingItem = prevCart.find(item => item.id === product.id);
      if (existingItem) {
        return prevCart.map(item =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prevCart, { ...product, quantity }];
    });
    showToast(`${product.name} added to cart`, 'success');
  };

  const updateCartQuantity = (productId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart(prevCart =>
      prevCart.map(item =>
        item.id === productId ? { ...item, quantity } : item
      )
    );
  };

  const removeFromCart = (productId) => {
    setCart(prevCart => prevCart.filter(item => item.id !== productId));
    showToast('Item removed from cart', 'info');
  };

  const clearCart = () => {
    setCart([]);
  };

  const getTotalItems = () => {
    return cart.reduce((total, item) => total + item.quantity, 0);
  };

  const getTotalPrice = () => {
    return cart.reduce((total, item) => total + item.price * item.quantity, 0);
  };

  const navigate = (page, params = {}) => {
    setCurrentPage(page);
    if (params.productId) setSelectedProductId(params.productId);
    if (params.orderId) setSelectedOrderId(params.orderId);
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        setCurrentUser,
        cart,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        getTotalItems,
        getTotalPrice,
        currentPage,
        navigate,
        showToast,
        toast,
        selectedProductId,
        selectedOrderId,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

const useApp = () => useContext(AppContext);

// ============= Components =============

// Toast Notification
const Toast = ({ message, type }) => {
  if (!message) return null;
  
  return (
    <div className={`toast toast-${type}`}>
      {message}
    </div>
  );
};

// Header Component
const Header = () => {
  const { currentPage, navigate, getTotalItems, currentUser, setCurrentUser } = useApp();
  
  const handleLogout = () => {
    setCurrentUser(null);
    navigate('home');
  };

  return (
    <header className="header">
      <div className="header-content">
        <div className="logo" onClick={() => navigate('home')}>🛒 E-Store</div>
        <nav className="nav">
          <a
            className={`nav-link ${currentPage === 'home' ? 'active' : ''}`}
            onClick={() => navigate('home')}
          >
            Home
          </a>
          <a
            className={`nav-link ${currentPage === 'products' ? 'active' : ''}`}
            onClick={() => navigate('products')}
          >
            Products
          </a>
          {currentUser?.role === 'admin' && (
            <a
              className={`nav-link ${currentPage === 'admin' ? 'active' : ''}`}
              onClick={() => navigate('admin')}
            >
              Admin
            </a>
          )}
          {currentUser ? (
            <a className="nav-link" onClick={handleLogout}>
              Logout ({currentUser.name})
            </a>
          ) : (
            <a
              className={`nav-link ${currentPage === 'login' ? 'active' : ''}`}
              onClick={() => navigate('login')}
            >
              Login
            </a>
          )}
        </nav>
        <div className="cart-icon" onClick={() => navigate('cart')}>
          🛒
          {getTotalItems() > 0 && (
            <span className="cart-badge">{getTotalItems()}</span>
          )}
        </div>
      </div>
    </header>
  );
};

// Loading Spinner
const Loading = () => (
  <div className="loading">
    <div className="spinner"></div>
  </div>
);

// Error Message
const ErrorMessage = ({ message }) => (
  <div className="error-message">{message}</div>
);

// Empty State
const EmptyState = ({ icon, message }) => (
  <div className="empty-state">
    <div className="empty-state-icon">{icon}</div>
    <p>{message}</p>
  </div>
);

// Product Card
const ProductCard = ({ product, onAddToCart }) => {
  const { navigate } = useApp();
  const initials = product.name.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase();
  
  return (
    <div className="card product-card">
      <div className="product-image" onClick={() => navigate('product-detail', { productId: product.id })}>
        {initials}
      </div>
      <div className="product-content">
        <h3 className="product-name">{product.name}</h3>
        <p className="product-category">{product.categoryName || 'Uncategorized'}</p>
        <div className="product-price">RS{product.price.toFixed(2)}</div>
        <div className="product-actions">
          <button className="btn btn-primary" style={{ width: '100%' }} onClick={() => onAddToCart(product)}>
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
};

// Modal Component
const Modal = ({ isOpen, onClose, title, children, footer }) => {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">{title}</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-footer">{footer}</div>}
      </div>
    </div>
  );
};

// ============= Pages =============

// Home Page
const HomePage = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToCart, navigate } = useApp();

  useEffect(() => {
    Promise.all([api.getProducts(), api.getCategories()])
      .then(([productsData, categoriesData]) => {
        const enrichedProducts = productsData.slice(0, 6).map(product => {
          const category = categoriesData.find(c => c.id === product.categoryId);
          return { ...product, categoryName: category?.name };
        });
        setProducts(enrichedProducts);
        setCategories(categoriesData);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  if (loading) return <Loading />;

  const categoryIcons = ['💻', '👕', '📚', '🏡'];

  return (
    <div className="container">
      <div className="hero">
        <h1>Welcome to E-Store</h1>
        <p>Your one-stop shop for everything you need</p>
        <button className="btn btn-primary btn-lg" onClick={() => navigate('products')}>
          Shop Now
        </button>
      </div>

      <h2 className="page-title">Featured Products</h2>
      <div className="products-grid">
        {products.map(product => (
          <ProductCard key={product.id} product={product} onAddToCart={addToCart} />
        ))}
      </div>

      <h2 className="page-title" style={{ marginTop: '48px' }}>Shop by Category</h2>
      <div className="categories-grid">
        {categories.map((category, index) => (
          <div key={category.id} className="category-card" onClick={() => navigate('products')}>
            <div className="category-icon">{categoryIcons[index] || '🏷️'}</div>
            <div className="category-name">{category.name}</div>
            <div className="category-desc">{category.description}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

// Products Page
const ProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const { addToCart } = useApp();

  useEffect(() => {
    api.getCategories()
      .then(data => setCategories(data))
      .catch(err => console.error(err));
  }, []);

  useEffect(() => {
    setLoading(true);
    api.getProducts(selectedCategory, searchTerm)
      .then(data => {
        const enrichedProducts = data.map(product => {
          const category = categories.find(c => c.id === product.categoryId);
          return { ...product, categoryName: category?.name };
        });
        setProducts(enrichedProducts);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, [selectedCategory, searchTerm, categories]);

  const sortedProducts = [...products].sort((a, b) => {
    if (sortBy === 'price-low') return a.price - b.price;
    if (sortBy === 'price-high') return b.price - a.price;
    return a.name.localeCompare(b.name);
  });

  return (
    <div className="container">
      <h1 className="page-title">All Products</h1>

      <div className="filter-bar">
        <input
          type="text"
          className="form-control"
          placeholder="Search products..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <select
          className="form-control"
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
        >
          <option value="">All Categories</option>
          {categories.map(cat => (
            <option key={cat.id} value={cat.id}>{cat.name}</option>
          ))}
        </select>
        <select
          className="form-control"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
        >
          <option value="name">Sort by Name</option>
          <option value="price-low">Price: Low to High</option>
          <option value="price-high">Price: High to Low</option>
        </select>
      </div>

      {loading ? (
        <Loading />
      ) : sortedProducts.length === 0 ? (
        <EmptyState icon="🔍" message="No products found" />
      ) : (
        <div className="products-grid">
          {sortedProducts.map(product => (
            <ProductCard key={product.id} product={product} onAddToCart={addToCart} />
          ))}
        </div>
      )}
    </div>
  );
};

// Product Detail Page
const ProductDetailPage = () => {
  const { selectedProductId, navigate, addToCart } = useApp();
  const [product, setProduct] = useState(null);
  const [category, setCategory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (selectedProductId) {
      Promise.all([api.getProduct(selectedProductId), api.getCategories()])
        .then(([productData, categoriesData]) => {
          setProduct(productData);
          const cat = categoriesData.find(c => c.id === productData.categoryId);
          setCategory(cat);
          setLoading(false);
        })
        .catch(err => {
          console.error(err);
          setLoading(false);
        });
    }
  }, [selectedProductId]);

  if (loading) return <Loading />;
  if (!product) return <EmptyState icon="❌" message="Product not found" />;

  const initials = product.name.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase();

  const handleAddToCart = () => {
    addToCart(product, quantity);
  };

  return (
    <div className="container">
      <button className="btn btn-secondary" onClick={() => navigate('products')}>
        ← Back to Products
      </button>

      <div className="card" style={{ marginTop: '24px', padding: '32px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px' }}>
          <div>
            <div
              className="product-image"
              style={{ height: '400px', fontSize: '80px' }}
            >
              {initials}
            </div>
          </div>
          <div>
            <h1 style={{ marginBottom: '16px' }}>{product.name}</h1>
            <p style={{ color: 'var(--color-text-secondary)', marginBottom: '16px' }}>
              Category: {category?.name || 'Uncategorized'}
            </p>
            <div style={{ fontSize: '32px', fontWeight: 'bold', color: 'var(--color-primary)', marginBottom: '24px' }}>
              Rs{product.price.toFixed(2)}
            </div>
            <p style={{ marginBottom: '24px', lineHeight: '1.6' }}>{product.description}</p>
            <p style={{ color: 'var(--color-text-secondary)', marginBottom: '24px' }}>
              Stock: {product.stock} units available
            </p>

            <div style={{ display: 'flex', gap: '16px', alignItems: 'center', marginBottom: '24px' }}>
              <label style={{ fontWeight: '500' }}>Quantity:</label>
              <div className="quantity-control">
                <button className="quantity-btn" onClick={() => setQuantity(Math.max(1, quantity - 1))}>-</button>
                <span className="quantity-value">{quantity}</span>
                <button className="quantity-btn" onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}>+</button>
              </div>
            </div>

            <button className="btn btn-primary btn-lg" onClick={handleAddToCart}>
              Add to Cart
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Cart Page
const CartPage = () => {
  const { cart, updateCartQuantity, removeFromCart, getTotalPrice, navigate } = useApp();

  if (cart.length === 0) {
    return (
      <div className="container">
        <h1 className="page-title">Shopping Cart</h1>
        <EmptyState icon="🛒" message="Your cart is empty" />
        <div style={{ textAlign: 'center', marginTop: '24px' }}>
          <button className="btn btn-primary" onClick={() => navigate('products')}>
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <h1 className="page-title">Shopping Cart</h1>
      
      <div className="two-column">
        <div>
          <div className="cart-items">
            {cart.map(item => {
              const initials = item.name.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase();
              return (
                <div key={item.id} className="cart-item">
                  <div className="cart-item-image">{initials}</div>
                  <div className="cart-item-details">
                    <div className="cart-item-name">{item.name}</div>
                    <div className="cart-item-price">Rs{item.price.toFixed(2)} each</div>
                    <div className="cart-item-actions">
                      <div className="quantity-control">
                        <button
                          className="quantity-btn"
                          onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                        >
                          -
                        </button>
                        <span className="quantity-value">{item.quantity}</span>
                        <button
                          className="quantity-btn"
                          onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                        >
                          +
                        </button>
                      </div>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => removeFromCart(item.id)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                  <div style={{ fontWeight: 'bold', fontSize: '18px' }}>
                    Rs{(item.price * item.quantity).toFixed(2)}
                  </div>
                </div>
              );
            })}
          </div>
          <button className="btn btn-secondary" onClick={() => navigate('products')}>
            Continue Shopping
          </button>
        </div>

        <div>
          <div className="cart-summary">
            <h3 style={{ marginBottom: '16px' }}>Order Summary</h3>
            <div className="summary-row">
              <span>Subtotal:</span>
              <span>Rs{getTotalPrice().toFixed(2)}</span>
            </div>
            <div className="summary-row">
              <span>Shipping:</span>
              <span>Free</span>
            </div>
            <div className="summary-row summary-total">
              <span>Total:</span>
              <span>Rs{getTotalPrice().toFixed(2)}</span>
            </div>
            <button
              className="btn btn-primary"
              style={{ width: '100%', marginTop: '16px' }}
              onClick={() => navigate('checkout')}
            >
              Proceed to Checkout
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Checkout Page
const CheckoutPage = () => {
  const { cart, getTotalPrice, clearCart, navigate, showToast } = useApp();
  const [formData, setFormData] = useState({
    customerName: '',
    email: '',
    phone: '',
    address: '',
    paymentMethod: 'cod'
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!formData.customerName || !formData.email || !formData.address) {
      showToast('Please fill in all required fields', 'error');
      return;
    }

    setLoading(true);

    const orderData = {
      userId: null,
      customerName: formData.customerName,
      email: formData.email,
      phone: formData.phone,
      address: formData.address,
      items: cart.map(item => ({
        productId: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity
      })),
      totalAmount: getTotalPrice()
    };

    api.createOrder(orderData)
      .then(order => {
        clearCart();
        setLoading(false);
        navigate('order-confirmation', { orderId: order.id });
      })
      .catch(err => {
        console.error(err);
        showToast('Failed to place order', 'error');
        setLoading(false);
      });
  };

  if (cart.length === 0) {
    navigate('cart');
    return null;
  }

  return (
    <div className="container">
      <h1 className="page-title">Checkout</h1>

      <div className="two-column">
        <div>
          <div className="card" style={{ padding: '24px' }}>
            <h3 style={{ marginBottom: '24px' }}>Customer Information</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Full Name *</label>
                <input
                  type="text"
                  className="form-control"
                  value={formData.customerName}
                  onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Email *</label>
                <input
                  type="email"
                  className="form-control"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Phone</label>
                <input
                  type="tel"
                  className="form-control"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Shipping Address *</label>
                <textarea
                  className="form-control"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  required
                ></textarea>
              </div>
              <div className="form-group">
                <label className="form-label">Payment Method</label>
                <select
                  className="form-control"
                  value={formData.paymentMethod}
                  onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                >
                  <option value="cod">Cash on Delivery</option>
                  <option value="card">Credit Card (Simulation)</option>
                </select>
              </div>
              <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={loading}>
                {loading ? 'Processing...' : 'Place Order'}
              </button>
            </form>
          </div>
        </div>

        <div>
          <div className="cart-summary">
            <h3 style={{ marginBottom: '16px' }}>Order Summary</h3>
            {cart.map(item => (
              <div key={item.id} className="summary-row">
                <span>{item.name} × {item.quantity}</span>
                <span>Rs{(item.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
            <div className="summary-row summary-total">
              <span>Total:</span>
              <span>Rs{getTotalPrice().toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Order Confirmation Page
const OrderConfirmationPage = () => {
  const { selectedOrderId, navigate } = useApp();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (selectedOrderId) {
      api.getOrder(selectedOrderId)
        .then(data => {
          setOrder(data);
          setLoading(false);
        })
        .catch(err => {
          console.error(err);
          setLoading(false);
        });
    }
  }, [selectedOrderId]);

  if (loading) return <Loading />;
  if (!order) return <EmptyState icon="❌" message="Order not found" />;

  return (
    <div className="container">
      <div className="card" style={{ padding: '48px', textAlign: 'center' }}>
        <div style={{ fontSize: '64px', marginBottom: '24px' }}>✅</div>
        <h1 style={{ marginBottom: '16px' }}>Order Placed Successfully!</h1>
        <p style={{ fontSize: '18px', color: 'var(--color-text-secondary)', marginBottom: '32px' }}>
          Thank you for your order. Your order ID is <strong>#{order.id}</strong>
        </p>

        <div className="card" style={{ padding: '24px', textAlign: 'left', marginBottom: '24px' }}>
          <h3 style={{ marginBottom: '16px' }}>Order Details</h3>
          <div style={{ marginBottom: '8px' }}>
            <strong>Customer:</strong> {order.customerName}
          </div>
          <div style={{ marginBottom: '8px' }}>
            <strong>Email:</strong> {order.email}
          </div>
          <div style={{ marginBottom: '8px' }}>
            <strong>Phone:</strong> {order.phone}
          </div>
          <div style={{ marginBottom: '16px' }}>
            <strong>Address:</strong> {order.address}
          </div>
          <h4 style={{ marginBottom: '12px' }}>Items:</h4>
          {order.items.map((item, index) => (
            <div key={index} style={{ marginBottom: '8px', paddingLeft: '16px' }}>
              {item.name} × {item.quantity} - Rs{(item.price * item.quantity).toFixed(2)}
            </div>
          ))}
          <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '2px solid var(--color-border)', fontSize: '18px', fontWeight: 'bold' }}>
            Total: Rs{order.totalAmount.toFixed(2)}
          </div>
        </div>

        <button className="btn btn-primary btn-lg" onClick={() => navigate('home')}>
          Continue Shopping
        </button>
      </div>
    </div>
  );
};

// Login Page
const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { setCurrentUser, navigate, showToast } = useApp();

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);

    api.login(email, password)
      .then(user => {
        if (user.error) {
          showToast(user.error, 'error');
          setLoading(false);
        } else {
          setCurrentUser(user);
          showToast(`Welcome back, ${user.name}!`, 'success');
          navigate(user.role === 'admin' ? 'admin' : 'home');
        }
      })
      .catch(err => {
        console.error(err);
        showToast('Login failed', 'error');
        setLoading(false);
      });
  };

  return (
    <div className="container">
      <div className="card" style={{ maxWidth: '400px', margin: '48px auto', padding: '32px' }}>
        <h1 style={{ textAlign: 'center', marginBottom: '24px' }}>Login</h1>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input
              type="email"
              className="form-control"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-control"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>
        <div style={{ marginTop: '16px', textAlign: 'center', fontSize: '14px', color: 'var(--color-text-secondary)' }}>
          <p>Demo accounts:</p>
          <p>Admin: admin@store.com / admin123</p>
          <p>Customer: john@example.com / password123</p>
        </div>
      </div>
    </div>
  );
};

// Admin Dashboard Page
const AdminDashboard = () => {
  const [stats, setStats] = useState({ products: 0, orders: 0, categories: 0, users: 0 });
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const { navigate } = useApp();

  useEffect(() => {
    Promise.all([
      api.getProducts(),
      api.getOrders(),
      api.getCategories(),
      api.getUsers()
    ])
      .then(([products, orders, categories, users]) => {
        setStats({
          products: products.length,
          orders: orders.length,
          categories: categories.length,
          users: users.length
        });
        setRecentOrders(orders.slice(0, 5));
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  if (loading) return <Loading />;

  return (
    <div className="container">
      <h1 className="page-title">Admin Dashboard</h1>

      <div className="stats-grid">
        <div className="card stat-card">
          <div className="stat-value">{stats.products}</div>
          <div className="stat-label">Total Products</div>
        </div>
        <div className="card stat-card">
          <div className="stat-value">{stats.orders}</div>
          <div className="stat-label">Total Orders</div>
        </div>
        <div className="card stat-card">
          <div className="stat-value">{stats.categories}</div>
          <div className="stat-label">Categories</div>
        </div>
        <div className="card stat-card">
          <div className="stat-value">{stats.users}</div>
          <div className="stat-label">Total Users</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginTop: '32px' }}>
        <div className="card" style={{ padding: '24px' }}>
          <h3 style={{ marginBottom: '16px' }}>Recent Orders</h3>
          {recentOrders.length === 0 ? (
            <p style={{ color: 'var(--color-text-secondary)' }}>No orders yet</p>
          ) : (
            <div>
              {recentOrders.map(order => (
                <div key={order.id} style={{ padding: '12px 0', borderBottom: '1px solid var(--color-border)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <strong>Order #{order.id}</strong>
                    <span className={`status-badge status-${order.status.toLowerCase()}`}>
                      {order.status}
                    </span>
                  </div>
                  <div style={{ fontSize: '14px', color: 'var(--color-text-secondary)' }}>
                    {order.customerName} - Rs{order.totalAmount.toFixed(2)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card" style={{ padding: '24px' }}>
          <h3 style={{ marginBottom: '16px' }}>Quick Actions</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <button className="btn btn-primary" onClick={() => navigate('admin-products')}>
              Manage Products
            </button>
            <button className="btn btn-primary" onClick={() => navigate('admin-categories')}>
              Manage Categories
            </button>
            <button className="btn btn-primary" onClick={() => navigate('admin-orders')}>
              Manage Orders
            </button>
            <button className="btn btn-primary" onClick={() => navigate('admin-users')}>
              Manage Users
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Admin Products Management
const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    categoryId: '',
    price: '',
    stock: ''
  });
  const { showToast } = useApp();

  const loadData = () => {
    setLoading(true);
    Promise.all([api.getProducts(), api.getCategories()])
      .then(([productsData, categoriesData]) => {
        setProducts(productsData);
        setCategories(categoriesData);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAdd = () => {
    setEditingProduct(null);
    setFormData({ name: '', description: '', categoryId: '', price: '', stock: '' });
    setShowModal(true);
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      description: product.description,
      categoryId: product.categoryId,
      price: product.price,
      stock: product.stock
    });
    setShowModal(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const apiCall = editingProduct
      ? api.updateProduct(editingProduct.id, formData)
      : api.createProduct(formData);

    apiCall
      .then(() => {
        showToast(editingProduct ? 'Product updated' : 'Product created', 'success');
        setShowModal(false);
        loadData();
      })
      .catch(err => {
        console.error(err);
        showToast('Operation failed', 'error');
      });
  };

  const handleDelete = (id) => {
    if (confirm('Are you sure you want to delete this product?')) {
      api.deleteProduct(id)
        .then(() => {
          showToast('Product deleted', 'success');
          loadData();
        })
        .catch(err => {
          console.error(err);
          showToast('Delete failed', 'error');
        });
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1 className="page-title" style={{ marginBottom: 0 }}>Product Management</h1>
        <button className="btn btn-primary" onClick={handleAdd}>
          + Add Product
        </button>
      </div>

      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Category</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map(product => {
              const category = categories.find(c => c.id === product.categoryId);
              return (
                <tr key={product.id}>
                  <td>{product.id}</td>
                  <td>{product.name}</td>
                  <td>{category?.name || 'N/A'}</td>
                  <td>Rs{product.price.toFixed(2)}</td>
                  <td>{product.stock}</td>
                  <td>
                    <div className="action-buttons">
                      <button className="btn btn-sm btn-secondary" onClick={() => handleEdit(product)}>
                        Edit
                      </button>
                      <button className="btn btn-sm btn-danger" onClick={() => handleDelete(product.id)}>
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editingProduct ? 'Edit Product' : 'Add Product'}
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setShowModal(false)}>
              Cancel
            </button>
            <button className="btn btn-primary" onClick={handleSubmit}>
              Save
            </button>
          </>
        }
      >
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Name</label>
            <input
              type="text"
              className="form-control"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              className="form-control"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            ></textarea>
          </div>
          <div className="form-group">
            <label className="form-label">Category</label>
            <select
              className="form-control"
              value={formData.categoryId}
              onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
              required
            >
              <option value="">Select Category</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Price</label>
            <input
              type="number"
              step="0.01"
              className="form-control"
              value={formData.price}
              onChange={(e) => setFormData({ ...formData, price: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Stock</label>
            <input
              type="number"
              className="form-control"
              value={formData.stock}
              onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
              required
            />
          </div>
        </form>
      </Modal>
    </div>
  );
};

// Admin Categories Management
const AdminCategories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [formData, setFormData] = useState({ name: '', description: '' });
  const { showToast } = useApp();

  const loadData = () => {
    setLoading(true);
    api.getCategories()
      .then(data => {
        setCategories(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAdd = () => {
    setEditingCategory(null);
    setFormData({ name: '', description: '' });
    setShowModal(true);
  };

  const handleEdit = (category) => {
    setEditingCategory(category);
    setFormData({ name: category.name, description: category.description });
    setShowModal(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const apiCall = editingCategory
      ? api.updateCategory(editingCategory.id, formData)
      : api.createCategory(formData);

    apiCall
      .then(() => {
        showToast(editingCategory ? 'Category updated' : 'Category created', 'success');
        setShowModal(false);
        loadData();
      })
      .catch(err => {
        console.error(err);
        showToast('Operation failed', 'error');
      });
  };

  const handleDelete = (id) => {
    if (confirm('Are you sure you want to delete this category?')) {
      api.deleteCategory(id)
        .then((result) => {
          if (result.error) {
            showToast(result.error, 'error');
          } else {
            showToast('Category deleted', 'success');
            loadData();
          }
        })
        .catch(err => {
          console.error(err);
          showToast('Delete failed', 'error');
        });
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1 className="page-title" style={{ marginBottom: 0 }}>Category Management</h1>
        <button className="btn btn-primary" onClick={handleAdd}>
          + Add Category
        </button>
      </div>

      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Description</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {categories.map(category => (
              <tr key={category.id}>
                <td>{category.id}</td>
                <td>{category.name}</td>
                <td>{category.description}</td>
                <td>
                  <div className="action-buttons">
                    <button className="btn btn-sm btn-secondary" onClick={() => handleEdit(category)}>
                      Edit
                    </button>
                    <button className="btn btn-sm btn-danger" onClick={() => handleDelete(category.id)}>
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editingCategory ? 'Edit Category' : 'Add Category'}
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setShowModal(false)}>
              Cancel
            </button>
            <button className="btn btn-primary" onClick={handleSubmit}>
              Save
            </button>
          </>
        }
      >
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Name</label>
            <input
              type="text"
              className="form-control"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              className="form-control"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            ></textarea>
          </div>
        </form>
      </Modal>
    </div>
  );
};

// Admin Orders Management
const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const { showToast } = useApp();

  const loadData = () => {
    setLoading(true);
    api.getOrders(filterStatus)
      .then(data => {
        setOrders(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  };

  useEffect(() => {
    loadData();
  }, [filterStatus]);

  const handleViewDetails = (order) => {
    setSelectedOrder(order);
    setShowModal(true);
  };

  const handleStatusChange = (orderId, newStatus) => {
    api.updateOrder(orderId, { status: newStatus })
      .then(() => {
        showToast('Order status updated', 'success');
        loadData();
      })
      .catch(err => {
        console.error(err);
        showToast('Update failed', 'error');
      });
  };

  const handleDelete = (id) => {
    if (confirm('Are you sure you want to delete this order?')) {
      api.deleteOrder(id)
        .then(() => {
          showToast('Order deleted', 'success');
          loadData();
        })
        .catch(err => {
          console.error(err);
          showToast('Delete failed', 'error');
        });
    }
  };

  if (loading) return <Loading />;

  const statuses = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

  return (
    <div className="container">
      <h1 className="page-title">Order Management</h1>

      <div style={{ marginBottom: '24px' }}>
        <select
          className="form-control"
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          style={{ maxWidth: '300px' }}
        >
          <option value="">All Statuses</option>
          {statuses.map(status => (
            <option key={status} value={status}>{status}</option>
          ))}
        </select>
      </div>

      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Customer</th>
              <th>Total</th>
              <th>Status</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {orders.map(order => (
              <tr key={order.id}>
                <td>#{order.id}</td>
                <td>{order.customerName}</td>
                <td>Rs{order.totalAmount.toFixed(2)}</td>
                <td>
                  <select
                    className="form-control"
                    value={order.status}
                    onChange={(e) => handleStatusChange(order.id, e.target.value)}
                    style={{ minWidth: '130px' }}
                  >
                    {statuses.map(status => (
                      <option key={status} value={status}>{status}</option>
                    ))}
                  </select>
                </td>
                <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                <td>
                  <div className="action-buttons">
                    <button className="btn btn-sm btn-secondary" onClick={() => handleViewDetails(order)}>
                      View
                    </button>
                    <button className="btn btn-sm btn-danger" onClick={() => handleDelete(order.id)}>
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={`Order #${selectedOrder?.id} Details`}
      >
        {selectedOrder && (
          <div>
            <div style={{ marginBottom: '16px' }}>
              <strong>Customer:</strong> {selectedOrder.customerName}
            </div>
            <div style={{ marginBottom: '16px' }}>
              <strong>Email:</strong> {selectedOrder.email}
            </div>
            <div style={{ marginBottom: '16px' }}>
              <strong>Phone:</strong> {selectedOrder.phone}
            </div>
            <div style={{ marginBottom: '16px' }}>
              <strong>Address:</strong> {selectedOrder.address}
            </div>
            <div style={{ marginBottom: '16px' }}>
              <strong>Status:</strong>{' '}
              <span className={`status-badge status-${selectedOrder.status.toLowerCase()}`}>
                {selectedOrder.status}
              </span>
            </div>
            <h4 style={{ marginTop: '24px', marginBottom: '12px' }}>Items:</h4>
            {selectedOrder.items.map((item, index) => (
              <div key={index} style={{ padding: '12px', background: 'var(--color-bg-1)', marginBottom: '8px', borderRadius: 'var(--radius-base)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>{item.name} × {item.quantity}</span>
                  <span>Rs{(item.price * item.quantity).toFixed(2)}</span>
                </div>
              </div>
            ))}
            <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '2px solid var(--color-border)', fontSize: '18px', fontWeight: 'bold' }}>
              Total: Rs{selectedOrder.totalAmount.toFixed(2)}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

// Admin Users Management
const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'customer',
    active: true
  });
  const { showToast } = useApp();

  const loadData = () => {
    setLoading(true);
    api.getUsers()
      .then(data => {
        setUsers(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAdd = () => {
    setEditingUser(null);
    setFormData({ name: '', email: '', password: '', role: 'customer', active: true });
    setShowModal(true);
  };

  const handleEdit = (user) => {
    setEditingUser(user);
    setFormData({
      name: user.name,
      email: user.email,
      password: '',
      role: user.role,
      active: user.active
    });
    setShowModal(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const apiCall = editingUser
      ? api.updateUser(editingUser.id, formData)
      : api.createUser(formData);

    apiCall
      .then((result) => {
        if (result.error) {
          showToast(result.error, 'error');
        } else {
          showToast(editingUser ? 'User updated' : 'User created', 'success');
          setShowModal(false);
          loadData();
        }
      })
      .catch(err => {
        console.error(err);
        showToast('Operation failed', 'error');
      });
  };

  const handleDelete = (id) => {
    if (confirm('Are you sure you want to delete this user?')) {
      api.deleteUser(id)
        .then(() => {
          showToast('User deleted', 'success');
          loadData();
        })
        .catch(err => {
          console.error(err);
          showToast('Delete failed', 'error');
        });
    }
  };

  const toggleActive = (user) => {
    api.updateUser(user.id, { ...user, active: !user.active })
      .then(() => {
        showToast('User status updated', 'success');
        loadData();
      })
      .catch(err => {
        console.error(err);
        showToast('Update failed', 'error');
      });
  };

  if (loading) return <Loading />;

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1 className="page-title" style={{ marginBottom: 0 }}>User Management</h1>
        <button className="btn btn-primary" onClick={handleAdd}>
          + Add User
        </button>
      </div>

      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map(user => (
              <tr key={user.id}>
                <td>{user.id}</td>
                <td>{user.name}</td>
                <td>{user.email}</td>
                <td>
                  <span className={`status-badge ${user.role === 'admin' ? 'status-processing' : 'status-delivered'}`}>
                    {user.role}
                  </span>
                </td>
                <td>
                  <span className={`status-badge ${user.active ? 'status-delivered' : 'status-cancelled'}`}>
                    {user.active ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td>
                  <div className="action-buttons">
                    <button className="btn btn-sm btn-secondary" onClick={() => handleEdit(user)}>
                      Edit
                    </button>
                    <button className="btn btn-sm btn-secondary" onClick={() => toggleActive(user)}>
                      {user.active ? 'Deactivate' : 'Activate'}
                    </button>
                    <button className="btn btn-sm btn-danger" onClick={() => handleDelete(user.id)}>
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editingUser ? 'Edit User' : 'Add User'}
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setShowModal(false)}>
              Cancel
            </button>
            <button className="btn btn-primary" onClick={handleSubmit}>
              Save
            </button>
          </>
        }
      >
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Name</label>
            <input
              type="text"
              className="form-control"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input
              type="email"
              className="form-control"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Password {editingUser && '(leave blank to keep current)'}</label>
            <input
              type="password"
              className="form-control"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              required={!editingUser}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Role</label>
            <select
              className="form-control"
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value })}
            >
              <option value="customer">Customer</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <div className="form-group">
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={formData.active}
                onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
              />
              Active
            </label>
          </div>
        </form>
      </Modal>
    </div>
  );
};

// ============= Main App =============

const App = () => {
  const { currentPage, toast, currentUser } = useApp();

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <HomePage />;
      case 'products':
        return <ProductsPage />;
      case 'product-detail':
        return <ProductDetailPage />;
      case 'cart':
        return <CartPage />;
      case 'checkout':
        return <CheckoutPage />;
      case 'order-confirmation':
        return <OrderConfirmationPage />;
      case 'login':
        return <LoginPage />;
      case 'admin':
        return currentUser?.role === 'admin' ? <AdminDashboard /> : <HomePage />;
      case 'admin-products':
        return currentUser?.role === 'admin' ? <AdminProducts /> : <HomePage />;
      case 'admin-categories':
        return currentUser?.role === 'admin' ? <AdminCategories /> : <HomePage />;
      case 'admin-orders':
        return currentUser?.role === 'admin' ? <AdminOrders /> : <HomePage />;
      case 'admin-users':
        return currentUser?.role === 'admin' ? <AdminUsers /> : <HomePage />;
      default:
        return <HomePage />;
    }
  };

  return (
    <div>
      <Header />
      <main>{renderPage()}</main>
      {toast && <Toast message={toast.message} type={toast.type} />}
    </div>
  );
};

// Render App
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <AppProvider>
    <App />
  </AppProvider>
);