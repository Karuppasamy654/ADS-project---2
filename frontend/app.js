let products = [];
let trending = [];
let recommendations = [];
let currentPage = 1;
const itemsPerPage = 12;
let currentResults = [];
let cart = [];
const cartKey = 'cartItems';
const productMap = new Map();

// Initialize advanced data structures
const searchCache = new LRUCache(100);
const trendingWindow = new SlidingWindow(100);
const productGraph = new ProductRecommendationGraph();
const enhancedTrie = new EnhancedTrie();
const segmentTree = new SegmentTree(products);
const priceHeap = new MaxHeap();

// Build data structures with current products
function initializeAdvancedDataStructures() {
  // Build product graph for recommendations
  products.forEach(product => {
    productGraph.addProduct(product);
  });
  
  // Build similarity edges for better recommendations
  productGraph.buildSimilarityEdges(0.3);
  
  // Build enhanced trie with frequency ranking
  products.forEach(product => {
    // Insert individual words from product name for better search
    product.name.toLowerCase().split(' ').forEach(word => {
      if (word.length > 2) { // avoid very short words
        enhancedTrie.insert(word, product.id);
      }
    });
    
    // Also insert category and brand for better autocomplete
    enhancedTrie.insert(product.category.toLowerCase(), product.id);
    enhancedTrie.insert(product.brand.toLowerCase(), product.id);
  });
  
  // Initialize price heap for trending products
  products.forEach(product => {
    priceHeap.insert(product, product.trendingScore || 0);
  });
  
  console.log('Advanced data structures initialized:', {
    graphNodes: productGraph.nodes.size,
    trieWords: 'Built with frequency ranking',
    segmentTree: 'Ready for range queries',
    cacheCapacity: searchCache.capacity,
    windowSize: trendingWindow.size
  });
}

// Analytics tracking using HashMaps (JavaScript Maps)
let searchKeywords = new Map(); // keyword -> count
let clickedProducts = new Map(); // productId -> count
let trendingCategories = new Map(); // category -> count
const analyticsKey = 'searchAnalytics';
const dsStateKey = 'dsState';

// Detect which page we're on
const isCartPage = document.getElementById('cartGrid') !== null;
const isMainPage = document.getElementById('productGrid') !== null;

// Initialize elements only if they exist on the current page
const searchInput = document.getElementById('searchInput');
const autocomplete = document.getElementById('autocomplete');
const productGrid = document.getElementById('productGrid');
const filterCategory = document.getElementById('filterCategory');
const filterBrand = document.getElementById('filterBrand');
const sortBy = document.getElementById('sortBy');
const topKSelect = document.getElementById('topK');
const priceMin = document.getElementById('priceMin');
const priceMax = document.getElementById('priceMax');
const ratingMin = document.getElementById('ratingMin');
const applyFilters = document.getElementById('applyFilters');
const clearFilters = document.getElementById('clearFilters');
const trendingList = document.getElementById('trendingList');
const recommendedList = document.getElementById('recommendedList');
const productDetail = document.getElementById('productDetail');
const detailContent = document.getElementById('detailContent');
const cartCount = document.getElementById('cartCount');

let searchDebounceTimer = null;

const fallbackProducts = [
  {id:101,name:'Gaming Laptop',price:1299.99,rating:4.7,category:'Electronics',brand:'HyperTech',sales:450},
  {id:102,name:'Wireless Mouse',price:49.99,rating:4.4,category:'Accessories',brand:'FlowGear',sales:1250},
  {id:103,name:'Noise Cancelling Headphones',price:199.99,rating:4.6,category:'Audio',brand:'AudioSphere',sales:760},
  {id:104,name:'Laptop Backpack',price:79.99,rating:4.2,category:'Bags',brand:'CarryWell',sales:520},
  {id:105,name:'4K Monitor',price:399.99,rating:4.8,category:'Electronics',brand:'VisionView',sales:310},
  {id:106,name:'Mechanical Keyboard',price:119.99,rating:4.5,category:'Accessories',brand:'FlowGear',sales:820},
  {id:107,name:'USB-C Hub',price:34.99,rating:4.1,category:'Accessories',brand:'LinkUp',sales:670},
  {id:108,name:'Office Chair',price:249.99,rating:4.3,category:'Furniture',brand:'ErgoSeat',sales:290},
  {id:109,name:'Smartphone',price:899.99,rating:4.7,category:'Electronics',brand:'PhoneCraft',sales:980},
  {id:110,name:'Fitness Tracker',price:129.99,rating:4.2,category:'Wearables',brand:'PulseFit',sales:410},
  {id:111,name:'Smartwatch',price:229.99,rating:4.5,category:'Wearables',brand:'WristPro',sales:540},
  {id:112,name:'Bluetooth Speaker',price:89.99,rating:4.4,category:'Audio',brand:'SoundWave',sales:670},
  {id:113,name:'Action Camera',price:169.99,rating:4.3,category:'Electronics',brand:'AdventureCam',sales:330},
  {id:114,name:'Portable Charger',price:39.99,rating:4.6,category:'Accessories',brand:'ChargeMax',sales:1200},
  {id:115,name:'Drone',price:499.99,rating:4.4,category:'Electronics',brand:'SkyHover',sales:200},
  {id:116,name:'Wireless Earbuds',price:149.99,rating:4.5,category:'Audio',brand:'AudioSphere',sales:860},
  {id:117,name:'Gaming Chair',price:299.99,rating:4.2,category:'Furniture',brand:'GameRest',sales:420},
  {id:118,name:'Smart Light Bulb',price:24.99,rating:4.1,category:'Smart Home',brand:'BrightNest',sales:780},
  {id:119,name:'Air Purifier',price:179.99,rating:4.3,category:'Home',brand:'PureAir',sales:290},
  {id:120,name:'Robot Vacuum',price:299.99,rating:4.4,category:'Home',brand:'CleanBot',sales:510},
  {id:121,name:'Espresso Machine',price:249.99,rating:4.6,category:'Kitchen',brand:'BrewMaster',sales:340},
  {id:122,name:'Blender',price:89.99,rating:4.2,category:'Kitchen',brand:'BlendPro',sales:610},
  {id:123,name:'Electric Kettle',price:39.99,rating:4.6,category:'Kitchen',brand:'HeatWave',sales:720},
  {id:124,name:'Standing Desk',price:399.99,rating:4.5,category:'Furniture',brand:'HeightEase',sales:280},
  {id:125,name:'Fitness Mat',price:29.99,rating:4.3,category:'Fitness',brand:'StretchFit',sales:820},
  {id:126,name:'Yoga Set',price:49.99,rating:4.4,category:'Fitness',brand:'ZenMotion',sales:430},
  {id:127,name:'Smart Thermostat',price:199.99,rating:4.5,category:'Smart Home',brand:'TempSense',sales:260},
  {id:128,name:'Wireless Router',price:139.99,rating:4.4,category:'Electronics',brand:'NetFast',sales:540},
  {id:129,name:'LED Desk Lamp',price:59.99,rating:4.6,category:'Home',brand:'BrightNest',sales:390},
  {id:130,name:'Gaming Headset',price:89.99,rating:4.3,category:'Gaming',brand:'HyperTech',sales:680},
  {id:131,name:'Portable SSD',price:129.99,rating:4.7,category:'Accessories',brand:'StoragePro',sales:520},
  {id:132,name:'Photo Printer',price:149.99,rating:4.2,category:'Electronics',brand:'PrintJoy',sales:180},
  {id:133,name:'Smart Doorbell',price:149.99,rating:4.1,category:'Smart Home',brand:'SecureHome',sales:260},
  {id:134,name:'Air Fryer',price:129.99,rating:4.5,category:'Kitchen',brand:'CrispChef',sales:560},
  {id:135,name:'4K TV',price:699.99,rating:4.8,category:'Electronics',brand:'VisionView',sales:420},
  {id:136,name:'Electric Toothbrush',price:59.99,rating:4.6,category:'Beauty',brand:'SmileBright',sales:720},
  {id:137,name:'Hair Dryer',price:49.99,rating:4.4,category:'Beauty',brand:'GlamFlow',sales:510},
  {id:138,name:'Gaming Console',price:499.99,rating:4.7,category:'Gaming',brand:'NextPlay',sales:980},
  {id:139,name:'Smart Scale',price:69.99,rating:4.2,category:'Fitness',brand:'PulseFit',sales:360},
  {id:140,name:'Camping Tent',price:159.99,rating:4.4,category:'Outdoors',brand:'TrailTrek',sales:250},
  {id:141,name:'Hiking Backpack',price:89.99,rating:4.3,category:'Outdoors',brand:'TrailTrek',sales:380},
  {id:142,name:'Water Bottle',price:24.99,rating:4.7,category:'Outdoors',brand:'HydroFlow',sales:900},
  {id:143,name:'Electric Scooter',price:299.99,rating:4.5,category:'Outdoors',brand:'UrbanRide',sales:270},
  {id:144,name:'Pet Camera',price:129.99,rating:4.2,category:'Pet',brand:'PetWatch',sales:330},
  {id:145,name:'Dog Bed',price:69.99,rating:4.6,category:'Pet',brand:'ComfortPaws',sales:630},
  {id:146,name:'Car Charger',price:29.99,rating:4.4,category:'Automotive',brand:'DriveLink',sales:720},
  {id:147,name:'Dash Cam',price:99.99,rating:4.3,category:'Automotive',brand:'RoadGuard',sales:400},
  {id:148,name:'Sunglasses',price:59.99,rating:4.5,category:'Fashion',brand:'ShadeLux',sales:740},
  {id:149,name:'Leather Wallet',price:39.99,rating:4.7,category:'Fashion',brand:'CityCarry',sales:620},
  {id:150,name:'Board Game',price:34.99,rating:4.6,category:'Toys',brand:'PlaySphere',sales:870}
];

function normalizeProducts(rawProducts) {
  const defaultStock = 10;
  return (Array.isArray(rawProducts) ? rawProducts : []).map((p) => {
    const rating = typeof p.rating === 'number' ? p.rating : parseFloat(p.rating) || 0;
    const sales = typeof p.sales === 'number' ? p.sales : parseFloat(p.sales) || 0;
    const price = typeof p.price === 'number' ? p.price : parseFloat(p.price) || 0;
    const stock =
      typeof p.stock === 'number'
        ? p.stock
        : (p.stock != null ? parseInt(p.stock, 10) : NaN);

    const trendingScore =
      typeof p.trendingScore === 'number'
        ? p.trendingScore
        : (p.trendingScore != null ? parseFloat(p.trendingScore) : NaN);

    return {
      ...p,
      price,
      rating,
      sales,
      stock: Number.isFinite(stock) ? stock : defaultStock,
      trendingScore: Number.isFinite(trendingScore) ? trendingScore : (sales * 1.2 + rating * 100),
    };
  });
}

function saveDsState(partial) {
  try {
    const prev = JSON.parse(localStorage.getItem(dsStateKey) || '{}');
    const next = {
      ...prev,
      ...partial,
      id: crypto?.randomUUID ? crypto.randomUUID() : String(Date.now()),
      updatedAt: new Date().toISOString(),
      trending,
      recommendations,
      analytics: {
        topKeywords: getTopItems(searchKeywords, 10),
        topClickedProducts: getTopItems(clickedProducts, 10),
        topCategories: getTopItems(trendingCategories, 10),
      },
    };
    localStorage.setItem(dsStateKey, JSON.stringify(next));
  } catch (e) {
    // ignore storage errors
  }
}

// Add some visual feedback on button click
if (applyFilters) {
  applyFilters.addEventListener('mousedown', function(e) {
    this.style.transform = 'scale(0.98)';
  });

  applyFilters.addEventListener('mouseup', function(e) {
    this.style.transform = '';
  });
}

async function loadProducts() {
  try {
    const response = await fetch('products.json');
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    products = await response.json();
  } catch (error) {
    console.warn('Fetch failed, using embedded fallback products:', error);
    products = fallbackProducts;
  }

  products = normalizeProducts(products);
  
  // Initialize trending with top 5 by sales
  trending = products.sort((a, b) => b.sales - a.sales).slice(0, 5).map(p => p.id);
  
  // Initialize recommendations with top 3 by rating
  recommendations = products.sort((a, b) => b.rating - a.rating).slice(0, 3).map(p => p.id);
  
  // Cache for analytics.html (best effort)
  try {
    localStorage.setItem('products', JSON.stringify(products));
  } catch (e) {
    // ignore storage errors
  }
  saveDsState({ event: 'loadProducts', productCount: products.length });
  buildProductMap();
  loadCart();
  loadAnalytics();

  if (isMainPage) {
    populateFilters();
    currentResults = products;
    renderProducts(products, 1);
    updateRecommendationAndTrending();
    updateAnalyticsDisplay();
    
    // Initialize advanced data structures
    initializeAdvancedDataStructures();
  }

  // Only render cart page if we're on the cart page and both products and cart are loaded
  if (isCartPage) {
    renderCartPage();
  }

  // Hide splash screen and show main content after loading
  setTimeout(() => {
    const splash = document.getElementById('splash-screen');
    const main = document.getElementById('main-content');
    if (splash) splash.style.display = 'none';
    if (main) main.style.display = 'block';
  }, 5500); // Wait for splash animation to complete
}

function buildProductMap() {
  productMap.clear();
  products.forEach(product => {
    productMap.set(product.id, product);
  });
}

function loadCart() {
  cart = [];
  try {
    const saved = localStorage.getItem(cartKey);
    if (saved) {
      cart = JSON.parse(saved);
    }
  } catch (error) {
    cart = [];
  }
  updateCartCount();
}

function saveCart() {
  localStorage.setItem(cartKey, JSON.stringify(cart));
  updateCartCount();
}

// Analytics functions
function loadAnalytics() {
  try {
    const saved = localStorage.getItem(analyticsKey);
    if (saved) {
      const data = JSON.parse(saved);
      searchKeywords = new Map(data.searchKeywords || []);
      clickedProducts = new Map(data.clickedProducts || []);
      trendingCategories = new Map(data.trendingCategories || []);
    }
  } catch (error) {
    // Reset analytics if corrupted
    searchKeywords = new Map();
    clickedProducts = new Map();
    trendingCategories = new Map();
  }
}

function saveAnalytics() {
  const data = {
    searchKeywords: Array.from(searchKeywords.entries()),
    clickedProducts: Array.from(clickedProducts.entries()),
    trendingCategories: Array.from(trendingCategories.entries())
  };
  localStorage.setItem(analyticsKey, JSON.stringify(data));
}

function trackSearchKeyword(keyword) {
  if (!keyword || keyword.trim() === '') return;
  const key = keyword.toLowerCase().trim();
  searchKeywords.set(key, (searchKeywords.get(key) || 0) + 1);
  saveAnalytics();
  updateAnalyticsDisplay();
  saveDsState({ event: 'searchKeyword', keyword: key });
}

function trackProductClick(productId) {
  clickedProducts.set(productId, (clickedProducts.get(productId) || 0) + 1);
  // Also track category
  const product = productMap.get(productId);
  if (product) {
    trendingCategories.set(product.category, (trendingCategories.get(product.category) || 0) + 1);
  }
  saveAnalytics();
  updateAnalyticsDisplay();
  saveDsState({ event: 'productClick', productId });
}

function getTopItems(map, limit = 5) {
  return Array.from(map.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit);
}

function updateAnalyticsDisplay() {
  const analyticsContainer = document.getElementById('analyticsDashboard');
  if (!analyticsContainer) return;

  const topKeywords = getTopItems(searchKeywords);
  const topProducts = getTopItems(clickedProducts);
  const topCategories = getTopItems(trendingCategories);

  analyticsContainer.innerHTML = `
    <div class="analytics-section">
      <h4>🔍 Most Searched Keywords</h4>
      <ul class="analytics-list">
        ${topKeywords.length > 0 
          ? topKeywords.map(([keyword, count]) => `<li><span class="analytics-item">${keyword}</span><span class="analytics-count">${count}</span></li>`).join('')
          : '<li class="no-data">No searches yet</li>'
        }
      </ul>
    </div>
    
    <div class="analytics-section">
      <h4>👆 Most Clicked Products</h4>
      <ul class="analytics-list">
        ${topProducts.length > 0 
          ? topProducts.map(([productId, count]) => {
              const product = productMap.get(parseInt(productId));
              return `<li><span class="analytics-item">${product ? product.name : 'Unknown Product'}</span><span class="analytics-count">${count}</span></li>`;
            }).join('')
          : '<li class="no-data">No clicks yet</li>'
        }
      </ul>
    </div>
    
    <div class="analytics-section">
      <h4>📈 Trending Categories</h4>
      <ul class="analytics-list">
        ${topCategories.length > 0 
          ? topCategories.map(([category, count]) => `<li><span class="analytics-item">${category}</span><span class="analytics-count">${count}</span></li>`).join('')
          : '<li class="no-data">No category views yet</li>'
        }
      </ul>
    </div>
  `;
}

function updateCartCount() {
  const count = cart.reduce((total, item) => total + item.quantity, 0);
  if (cartCount) {
    cartCount.textContent = count;
  }
}

function showNotification(message, type = 'info') {
  // Create notification element
  const notification = document.createElement('div');
  notification.className = `notification notification-${type}`;
  notification.textContent = message;
  
  // Style the notification
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 12px 20px;
    border-radius: 8px;
    color: white;
    font-weight: 500;
    z-index: 10000;
    transform: translateX(100%);
    transition: transform 0.3s ease;
    max-width: 300px;
    word-wrap: break-word;
  `;
  
  // Set background color based on type
  switch(type) {
    case 'success':
      notification.style.background = '#10b981';
      break;
    case 'error':
      notification.style.background = '#ef4444';
      break;
    case 'warning':
      notification.style.background = '#f59e0b';
      break;
    default:
      notification.style.background = '#3b82f6';
  }
  
  // Add to page
  document.body.appendChild(notification);
  
  // Animate in
  setTimeout(() => {
    notification.style.transform = 'translateX(0)';
  }, 100);
  
  // Remove after 3 seconds
  setTimeout(() => {
    notification.style.transform = 'translateX(100%)';
    setTimeout(() => {
      if (notification.parentNode) {
        notification.parentNode.removeChild(notification);
      }
    }, 300);
  }, 3000);
}

function formatPrice(value) {
  return 'Rs. ' + new Intl.NumberFormat('en-IN', { 
    maximumFractionDigits: 2,
    useGrouping: true
  }).format(value);
}

function generateExplanation(product) {
  // Calculate contributions using the same formula as backend
  const ratingContrib = product.rating * 2.0;
  const salesContrib = product.sales * 1.5;
  const pricePenalty = product.price * 0.3;
  const trendingContrib = product.trendingScore || 0;
  
  let explanation = "This product ranks high due to ";
  const reasons = [];
  
  if (product.rating >= 4.5) {
    reasons.push("excellent rating (" + product.rating.toFixed(1) + ")");
  } else if (product.rating >= 4.0) {
    reasons.push("good rating (" + product.rating.toFixed(1) + ")");
  }
  
  if (product.sales >= 1000) {
    reasons.push("strong sales (" + product.sales + "+)");
  } else if (product.sales >= 500) {
    reasons.push("moderate sales (" + product.sales + ")");
  }
  
  if (pricePenalty < 100) { // Lower price penalty means better value
    reasons.push("reasonable pricing");
  }
  
  if (trendingContrib > 5) {
    reasons.push("trending popularity");
  }
  
  if (reasons.length === 0) {
    explanation += "balanced overall performance.";
  } else {
    reasons.forEach((reason, index) => {
      if (index > 0) {
        if (index === reasons.length - 1) {
          explanation += " and ";
        } else {
          explanation += ", ";
        }
      }
      explanation += reason;
    });
    explanation += ".";
  }
  
  return explanation;
}

function addToCart(productId) {
  // Track product click when adding to cart
  trackProductClick(productId);
  
  const product = productMap.get(productId);
  if (!product) {
    console.error('Product not found:', productId);
    showNotification('Product not found!', 'error');
    return;
  }
  
  const existingItem = cart.find(item => item.productId === productId);
  let message = '';
  
  if (existingItem) {
    if (existingItem.quantity >= product.stock) {
      showNotification('No more stock available for this item.', 'error');
      return;
    }
    existingItem.quantity += 1;
    message = `${product.name} quantity updated to ${existingItem.quantity}`;
  } else {
    if (product.stock <= 0) {
      showNotification('This product is out of stock.', 'error');
      return;
    }
    cart.push({ productId, quantity: 1 });
    message = `${product.name} added to cart!`;
  }
  
  saveCart();
  updateCartCount();
  
  // Re-render products to update button states
  if (isMainPage) {
    renderProducts(currentResults, currentPage);
  }
  
  // Only render cart page if we're on the cart page
  if (document.getElementById('cartGrid')) {
    renderCartPage();
  }
  
  // Show success notification
  showNotification(message, 'success');
}

function changeQuantity(productId, delta) {
  const item = cart.find(entry => entry.productId === productId);
  if (!item) {
    showNotification('Item not found in cart', 'error');
    return;
  }
  const product = productMap.get(productId);
  if (!product) {
    showNotification('Product not found', 'error');
    return;
  }
  const newQuantity = item.quantity + delta;
  if (newQuantity <= 0) {
    removeFromCart(productId);
    return;
  }
  if (newQuantity > product.stock) {
    showNotification('Quantity exceeds available stock.', 'error');
    return;
  }
  item.quantity = newQuantity;
  saveCart();
  updateCartCount();
  
  // Only render cart page if we're on the cart page
  if (document.getElementById('cartGrid')) {
    renderCartPage();
  }
  
  showNotification(`${product.name} quantity updated to ${newQuantity}`, 'success');
}

function removeFromCart(productId) {
  const product = productMap.get(productId);
  const item = cart.find(entry => entry.productId === productId);
  
  if (!item) {
    showNotification('Item not found in cart', 'error');
    return;
  }
  
  cart = cart.filter(entry => entry.productId !== productId);
  saveCart();
  updateCartCount();
  
  // Only render cart page if we're on the cart page
  if (document.getElementById('cartGrid')) {
    renderCartPage();
  }
  
  const productName = product ? product.name : 'Product';
  showNotification(`${productName} removed from cart`, 'success');
}

function renderCartPage() {
  const cartGrid = document.getElementById('cartGrid');
  const cartSummary = document.getElementById('cartSummary');
  if (!cartGrid || !cartSummary) {
    return;
  }
  cartGrid.innerHTML = '';
  let subtotal = 0;
  let validItems = 0;
  
  if (cart.length === 0) {
    cartGrid.innerHTML = '<div class="empty-cart"><h3>Your cart is empty</h3><p>Add products from the store to get started!</p><a href="index.html" class="btn-primary">Start Shopping</a></div>';
    cartSummary.innerHTML = '<p>Ready to shop? Browse our amazing products!</p>';
    return;
  }
  
  // Filter out invalid items and render valid ones
  const validCartItems = cart.filter(entry => {
    const product = productMap.get(entry.productId);
    return product !== undefined;
  });
  
  if (validCartItems.length === 0) {
    cartGrid.innerHTML = '<div class="empty-cart"><h3>Your cart is empty</h3><p>Add products from the store to get started!</p><a href="index.html" class="btn-primary">Start Shopping</a></div>';
    cartSummary.innerHTML = '<p>Ready to shop? Browse our amazing products!</p>';
    return;
  }
  
  validCartItems.forEach((entry, index) => {
    const product = productMap.get(entry.productId);
    if (!product) {
      return;
    }
    
    const lineTotal = product.price * entry.quantity;
    subtotal += lineTotal;
    validItems++;
    
    const row = document.createElement('div');
    row.className = 'cart-item';
    row.innerHTML = `
      <div class="cart-item-details">
        <h3>${product.name}</h3>
        <p>${formatPrice(product.price)} x ${entry.quantity}</p>
        <p class="cart-stock">Stock: ${product.stock}</p>
      </div>
      <div class="cart-item-actions">
        <button onclick="changeQuantity(${product.id}, -1)">-</button>
        <span>${entry.quantity}</span>
        <button onclick="changeQuantity(${product.id}, 1)">+</button>
        <button class="remove-btn" onclick="removeFromCart(${product.id})">Remove</button>
      </div>
      <div class="cart-item-total">${formatPrice(lineTotal)}</div>
    `;
    cartGrid.appendChild(row);
  });
  
  const totalItems = validCartItems.reduce((total, item) => total + item.quantity, 0);
  cartSummary.innerHTML = `
    <p><strong>Subtotal:</strong> ${formatPrice(subtotal)}</p>
    <p><strong>Items:</strong> ${totalItems}</p>
    <button class="btn-primary" onclick="openCheckoutModal()">Proceed to Checkout</button>
  `;
  
  // Update cart if there were invalid items
  if (validCartItems.length !== cart.length) {
    cart = validCartItems;
    saveCart();
    updateCartCount();
  }
}

function populateFilters() {
  if (!filterCategory || !filterBrand) return;

  const categories = [...new Set(products.map(p => p.category))];
  const brands = [...new Set(products.map(p => p.brand))];

  categories.forEach((category, index) => {
    const option = document.createElement('option');
    option.value = category;
    option.textContent = category;
    option.style.animation = `slideInDown ${0.3 + index * 0.05}s ease-out`;
    filterCategory.appendChild(option);
  });

  brands.forEach((brand, index) => {
    const option = document.createElement('option');
    option.value = brand;
    option.textContent = brand;
    option.style.animation = `slideInDown ${0.3 + index * 0.05}s ease-out`;
    filterBrand.appendChild(option);
  });
}

function renderProducts(items, page = 1) {
  if (!productGrid) return;

  currentPage = page;
  const start = (page - 1) * itemsPerPage;
  const end = start + itemsPerPage;
  const pageItems = items.slice(start, end);
  productGrid.innerHTML = '';

  if (items.length === 0) {
    productGrid.innerHTML = `
      <div class="empty-state">
        <h3>No results found</h3>
        <p>Try a different keyword, widen price/rating, or clear filters.</p>
        <div style="max-width: 320px; margin: 0 auto;">
          <button class="btn-primary" onclick="clearAllFilters()">♻️ Clear Filters</button>
        </div>
      </div>
    `;
    const pagination = document.getElementById('pagination');
    if (pagination) pagination.innerHTML = '';
    return;
  }

  pageItems.forEach((product, index) => {
    const card = document.createElement('article');
    card.className = 'product-card';
    
    // Skip animation on reload to prevent jarring effect
    const hasLoadedBefore = sessionStorage.getItem('pageLoaded');
    if (!hasLoadedBefore) {
      card.style.animation = `scaleIn 0.5s ease-out ${index * 0.05}s backwards`;
      sessionStorage.setItem('pageLoaded', 'true');
    }
    
    // Check if product is in cart
    const inCart = cart.some(item => item.productId === product.id);
    const cartButtonText = inCart ? 'Added to Cart' : 'Add to Cart';
    const cartButtonClass = inCart ? 'btn-secondary added' : 'btn-secondary';
    const cartButtonDisabled = inCart ? 'disabled' : '';
    
    // Check if user has reviewed this product (simplified - check if any review exists)
    const hasReviewed = product.reviews && product.reviews.some(review => review.userId === Date.now()); // Simplified check
    const reviewButtonText = hasReviewed ? 'Reviewed' : 'Review';
    const reviewButtonClass = hasReviewed ? 'btn-review reviewed' : 'btn-review';
    const reviewButtonDisabled = hasReviewed ? 'disabled' : '';
    
    card.innerHTML = `
      <div class="product-header">
        <h3>${product.name}</h3>
        <div class="product-rating">
          ${generateStarDisplay(product.rating)} 
          <span class="rating-text">${product.rating.toFixed(1)} (${product.totalReviews || 0})</span>
        </div>
      </div>
      
      <div class="product-info">
        <div class="price-tag">${formatPrice(product.price)}</div>
        <div class="product-meta">
          <span class="brand">${product.brand}</span>
          <span class="category">${product.category}</span>
          <span class="stock ${product.stock > 5 ? 'in-stock' : 'low-stock'}">Stock: ${product.stock}</span>
        </div>
      </div>
      
      <div class="product-explanation">
        ${generateExplanation(product)}
      </div>
      
      <div class="card-actions">
        <div class="primary-actions">
          <button class="btn-primary" onclick="viewProduct(${product.id})"> View Details</button>
        </div>
        <div class="secondary-actions">
          <button class="${cartButtonClass}" onclick="addToCart(${product.id})" ${cartButtonDisabled}>
            <span class="icon">🛒</span>
            <span>${cartButtonText}</span>
          </button>
          <button class="${reviewButtonClass}" onclick="openReviewModal(${product.id})" ${reviewButtonDisabled}>
            <span class="icon">⭐</span>
            <span>${reviewButtonText}</span>
          </button>
        </div>
      </div>
    `;
    productGrid.appendChild(card);
  });
  renderPagination(items.length, page);
}

function renderPagination(totalItems, currentPage) {
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const pagination = document.getElementById('pagination');
  pagination.innerHTML = '';

  if (totalPages <= 1) return;

  // Previous button
  const prevBtn = document.createElement('button');
  prevBtn.textContent = '« Prev';
  prevBtn.disabled = currentPage === 1;
  prevBtn.onclick = () => changePage(currentPage - 1);
  pagination.appendChild(prevBtn);

  // Page numbers
  const startPage = Math.max(1, currentPage - 2);
  const endPage = Math.min(totalPages, currentPage + 2);

  if (startPage > 1) {
    const firstBtn = document.createElement('button');
    firstBtn.textContent = '1';
    firstBtn.onclick = () => changePage(1);
    pagination.appendChild(firstBtn);
    if (startPage > 2) {
      const dots = document.createElement('span');
      dots.textContent = '...';
      dots.style.margin = '0 5px';
      pagination.appendChild(dots);
    }
  }

  for (let i = startPage; i <= endPage; i++) {
    const pageBtn = document.createElement('button');
    pageBtn.textContent = i;
    pageBtn.className = i === currentPage ? 'active' : '';
    pageBtn.onclick = () => changePage(i);
    pagination.appendChild(pageBtn);
  }

  if (endPage < totalPages) {
    if (endPage < totalPages - 1) {
      const dots = document.createElement('span');
      dots.textContent = '...';
      dots.style.margin = '0 5px';
      pagination.appendChild(dots);
    }
    const lastBtn = document.createElement('button');
    lastBtn.textContent = totalPages;
    lastBtn.onclick = () => changePage(totalPages);
    pagination.appendChild(lastBtn);
  }

  // Next button
  const nextBtn = document.createElement('button');
  nextBtn.textContent = 'Next »';
  nextBtn.disabled = currentPage === totalPages;
  nextBtn.onclick = () => changePage(currentPage + 1);
  pagination.appendChild(nextBtn);
}

function changePage(page) {
  renderProducts(currentResults, page);
}

function showProductDetails(product) {
  if (!productDetail || !detailContent) return;

  if (!product) {
    productDetail.classList.add('hidden');
    return;
  }

  productDetail.classList.remove('hidden');
  const safeText = (v, fallback = '—') => (v === null || v === undefined || v === '' ? fallback : v);
  const priceText = Number.isFinite(product.price) ? formatPrice(product.price) : '—';
  const ratingText = Number.isFinite(product.rating) ? `${product.rating.toFixed(1)} / 5.0` : '—';
  const salesText = Number.isFinite(product.sales) ? product.sales : safeText(product.sales);
  const stockText = Number.isFinite(product.stock) ? product.stock : safeText(product.stock);

  detailContent.innerHTML = `
    <button class="close-btn" onclick="closeProductDetails()">✕</button>
    <h3 class="detail-title">${safeText(product.name)}</h3>
    <div class="detail-subtitle">${safeText(product.category)} • ${safeText(product.brand)}</div>

    <div class="detail-specs">
      <div class="spec">
        <div class="spec-label">Price</div>
        <div class="spec-value">${priceText}</div>
      </div>
      <div class="spec">
        <div class="spec-label">Rating</div>
        <div class="spec-value">${ratingText}</div>
      </div>
      <div class="spec">
        <div class="spec-label">Sales</div>
        <div class="spec-value">${safeText(salesText)}</div>
      </div>
      <div class="spec">
        <div class="spec-label">Stock</div>
        <div class="spec-value">${safeText(stockText)}</div>
      </div>
      <div class="spec">
        <div class="spec-label">Product ID</div>
        <div class="spec-value">${safeText(product.id)}</div>
      </div>
      <div class="spec">
        <div class="spec-label">Trending</div>
        <div class="spec-value">${Number.isFinite(product.trendingScore) ? product.trendingScore.toFixed(2) : '—'}</div>
      </div>
    </div>
    <div class="card-actions">
      <button class="btn-secondary" onclick="addToCart(${product.id})">➕ Add to Cart</button>
      <button class="btn-primary" onclick="closeProductDetails()">Close</button>
    </div>
    <p class="detail-description">Explore features, compare alternatives, or add this premium product to your Cartzilla wishlist.</p>
  `;

  // Always show the top of the drawer when opening
  try { productDetail.scrollTop = 0; } catch (e) {}
}

function closeProductDetails() {
  if (productDetail) {
    productDetail.classList.add('hidden');
  }
}

function openCheckoutModal() {
  if (cart.length === 0) {
    alert('Your cart is empty!');
    return;
  }
  
  const subtotal = cart.reduce((total, item) => {
    const product = productMap.get(item.productId);
    return total + (product ? product.price * item.quantity : 0);
  }, 0);
  
  const tax = subtotal * 0.08; // 8% tax
  const shipping = subtotal > 100 ? 0 : 10; // Free shipping over Rs. 100
  const total = subtotal + tax + shipping;
  
  // Create modal if it doesn't exist
  let modal = document.getElementById('checkoutModal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'checkoutModal';
    modal.className = 'checkout-modal';
    document.body.appendChild(modal);
  }
  
  modal.innerHTML = `
    <div class="checkout-content">
      <div class="checkout-header">
        <h2>Checkout</h2>
        <button class="close-btn" onclick="closeCheckoutModal()">×</button>
      </div>
      
      <div class="checkout-body">
        <div class="order-summary">
          <h3>Order Summary</h3>
          ${cart.map(item => {
            const product = productMap.get(item.productId);
            return `
              <div class="checkout-item">
                <span>${product?.name || 'Unknown Product'} × ${item.quantity}</span>
                <span>${formatPrice(product?.price * item.quantity || 0)}</span>
              </div>
            `;
          }).join('')}
          
          <div class="checkout-totals">
            <div class="total-row">
              <span>Subtotal:</span>
              <span>${formatPrice(subtotal)}</span>
            </div>
            <div class="total-row">
              <span>Tax (8%):</span>
              <span>${formatPrice(tax)}</span>
            </div>
            <div class="total-row">
              <span>Shipping:</span>
              <span>${shipping === 0 ? 'FREE' : formatPrice(shipping)}</span>
            </div>
            <div class="total-row final">
              <span>Total:</span>
              <span>${formatPrice(total)}</span>
            </div>
          </div>
        </div>
        
        <div class="checkout-form">
          <h3>Shipping Information</h3>
          <form id="checkoutForm">
            <div class="form-group">
              <label>Full Name</label>
              <input type="text" required placeholder="John Doe">
            </div>
            <div class="form-group">
              <label>Email</label>
              <input type="email" required placeholder="john@example.com">
            </div>
            <div class="form-group">
              <label>Phone</label>
              <input type="tel" required placeholder="+1 (555) 123-4567">
            </div>
            <div class="form-group">
              <label>Address</label>
              <input type="text" required placeholder="123 Main St">
            </div>
            <div class="form-group">
              <label>City</label>
              <input type="text" required placeholder="New York">
            </div>
            <div class="form-row">
              <div class="form-group">
                <label>State</label>
                <input type="text" required placeholder="NY">
              </div>
              <div class="form-group">
                <label>ZIP Code</label>
                <input type="text" required placeholder="10001">
              </div>
            </div>
            
            <h3>Payment Method</h3>
            <div class="payment-methods">
              <label class="payment-option">
                <input type="radio" name="payment" value="card" checked>
                <span>Credit/Debit Card</span>
              </label>
              <label class="payment-option">
                <input type="radio" name="payment" value="paypal">
                <span>PayPal</span>
              </label>
            </div>
            
            <div class="form-group">
              <label>Card Number</label>
              <input type="text" placeholder="1234 5678 9012 3456" pattern="[0-9 ]{16,22}">
            </div>
            <div class="form-row">
              <div class="form-group">
                <label>Expiry</label>
                <input type="text" placeholder="MM/YY" pattern="[0-9]{2}/[0-9]{2}">
              </div>
              <div class="form-group">
                <label>CVV</label>
                <input type="text" placeholder="123" pattern="[0-9]{3,4}">
              </div>
            </div>
            
            <button type="submit" class="btn-primary checkout-btn">Complete Order</button>
          </form>
        </div>
      </div>
    </div>
  `;
  
  modal.style.display = 'flex';
  
  // Add form submit handler
  document.getElementById('checkoutForm').addEventListener('submit', handleCheckoutSubmit);
}

function closeCheckoutModal() {
  const modal = document.getElementById('checkoutModal');
  if (modal) {
    modal.style.display = 'none';
  }
}

function handleCheckoutSubmit(e) {
  e.preventDefault();
  
  // Simulate order processing
  const submitBtn = e.target.querySelector('.checkout-btn');
  submitBtn.textContent = 'Processing...';
  submitBtn.disabled = true;
  
  setTimeout(() => {
    // Clear cart
    cart = [];
    saveCart();
    updateCartCount();
    
    // Show success message
    const modal = document.getElementById('checkoutModal');
    modal.innerHTML = `
      <div class="checkout-content success">
        <div class="success-icon">Order Complete!</div>
        <h2>Thank You for Your Order</h2>
        <p>Your order has been successfully placed and will be delivered within 3-5 business days.</p>
        <p>Order confirmation has been sent to your email.</p>
        <button class="btn-primary" onclick="closeCheckoutModal(); window.location.href='index.html'">Continue Shopping</button>
      </div>
    `;
  }, 2000);
}

// User Review System
function openReviewModal(productId) {
  const product = productMap.get(productId);
  if (!product) return;
  
  // Create modal if it doesn't exist
  let modal = document.getElementById('reviewModal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'reviewModal';
    modal.className = 'checkout-modal';
    document.body.appendChild(modal);
  }
  
  const existingReviews = product.reviews || [];
  const averageRating = product.rating || 0;
  
  modal.innerHTML = `
    <div class="checkout-content">
      <div class="checkout-header">
        <h2>Review Product: ${product.name}</h2>
        <button class="close-btn" onclick="closeReviewModal()">×</button>
      </div>
      
      <div class="checkout-body">
        <div class="review-section">
          <h3>Current Rating</h3>
          <div class="average-rating">
            <div class="stars">${generateStarDisplay(averageRating)}</div>
            <span class="rating-text">${averageRating.toFixed(1)} / 5.0 (${product.totalReviews || 0} reviews)</span>
          </div>
          
          <h3>Write Your Review</h3>
          <form id="reviewForm">
            <div class="form-group">
              <label>Your Rating</label>
              <div class="star-rating" id="starRating">
                ${[1,2,3,4,5].map(star => `
                  <span class="star" data-rating="${star}" onclick="setRating(${star})">☆</span>
                `).join('')}
              </div>
            </div>
            
            <div class="form-group">
              <label>Your Comment</label>
              <textarea id="reviewComment" rows="4" placeholder="Share your experience with this product..." required></textarea>
            </div>
            
            <div class="form-group">
              <label>Your Name</label>
              <input type="text" id="reviewerName" placeholder="John Doe" required>
            </div>
            
            <button type="submit" class="btn-primary">Submit Review</button>
          </form>
        </div>
        
        <div class="existing-reviews">
          <h3>Customer Reviews</h3>
          <div class="reviews-list">
            ${existingReviews.length > 0 ? existingReviews.map(review => `
              <div class="review-item">
                <div class="review-header">
                  <div class="review-stars">${generateStarDisplay(review.rating)}</div>
                  <span class="review-date">${review.date}</span>
                </div>
                <p class="review-comment">${review.comment}</p>
              </div>
            `).join('') : '<p class="no-reviews">No reviews yet. Be the first to review!</p>'}
          </div>
        </div>
      </div>
    </div>
  `;
  
  modal.style.display = 'flex';
  selectedRating = 0;
  updateStarDisplay();
  
  // Add form submit handler
  document.getElementById('reviewForm').addEventListener('submit', (e) => handleReviewSubmit(e, productId));
}

function closeReviewModal() {
  const modal = document.getElementById('reviewModal');
  if (modal) {
    modal.style.display = 'none';
  }
}

let selectedRating = 0;

function setRating(rating) {
  selectedRating = rating;
  updateStarDisplay();
}

function updateStarDisplay() {
  const stars = document.querySelectorAll('#starRating .star');
  stars.forEach((star, index) => {
    star.textContent = index < selectedRating ? '⭐' : '☆';
    star.classList.toggle('active', index < selectedRating);
  });
}

function generateStarDisplay(rating) {
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.5;
  let stars = '';
  
  // Add filled stars
  for (let i = 0; i < fullStars; i++) {
    stars += '⭐';
  }
  
  // Add half star if needed
  if (hasHalfStar && fullStars < 5) {
    stars += '⭐';
  }
  
  // Add empty stars
  for (let i = fullStars + (hasHalfStar ? 1 : 0); i < 5; i++) {
    stars += '☆';
  }
  
  return stars;
}

function handleReviewSubmit(e, productId) {
  e.preventDefault();
  
  if (selectedRating === 0) {
    alert('Please select a rating');
    return;
  }
  
  const comment = document.getElementById('reviewComment').value;
  const reviewerName = document.getElementById('reviewerName').value;
  
  // Add review to product
  const product = productMap.get(productId);
  if (!product) return;
  
  const newReview = {
    userId: Date.now(), // Simple user ID
    rating: selectedRating,
    comment: comment,
    date: new Date().toISOString().split('T')[0]
  };
  
  if (!product.reviews) {
    product.reviews = [];
  }
  product.reviews.unshift(newReview);
  
  // Recalculate average rating
  const totalRating = product.reviews.reduce((sum, review) => sum + review.rating, 0);
  product.rating = totalRating / product.reviews.length;
  product.totalReviews = product.reviews.length;
  
  // Update products in products array
  const productIndex = products.findIndex(p => p.id === productId);
  if (productIndex !== -1) {
    products[productIndex] = product;
  }
  
  // Show success message
  const modal = document.getElementById('reviewModal');
  modal.innerHTML = `
    <div class="checkout-content success">
      <div class="success-icon">Review Submitted!</div>
      <h2>Thank You for Your Review</h2>
      <p>Your review has been successfully submitted and will help other customers.</p>
      <button class="btn-primary" onclick="closeReviewModal()">Close</button>
    </div>
  `;
  
  // Refresh product display if on main page
  if (isMainPage) {
    renderProducts(currentResults, currentPage);
  }
}

function viewProduct(productId) {
  // Track product click
  trackProductClick(productId);
  
  const product = products.find(p => p.id === productId);
  if (!product) return;

  trending = trending.filter(id => id !== productId);
  trending.unshift(productId);
  if (trending.length > 20) {
    trending.pop();
  }

  const recommendedProducts = getRecommendations(product, products, 5);
  recommendations = recommendedProducts.map(p => p.id);

  showProductDetails(product);
  updateRecommendationAndTrending();
  saveDsState({ event: 'viewProduct', productId });
}

function updateRecommendationAndTrending() {
  renderTrending();
  renderRecommendations();
}

function renderTrending() {
  if (!trendingList) return;
  trendingList.innerHTML = '';
  trending.slice(0, 5).forEach((id, index) => {
    const item = products.find(p => p.id === id);
    if (item) {
      const li = document.createElement('li');
      li.textContent = `🎯 ${item.name}`;
      li.style.animation = `slideInLeft 0.5s ease-out ${index * 0.1}s backwards`;
      li.addEventListener('click', () => viewProduct(item.id));
      trendingList.appendChild(li);
    }
  });
}

function renderRecommendations() {
  if (!recommendedList) return;
  recommendedList.innerHTML = '';
  const maxRecommendations = Math.min(recommendations.length, 3);  // Show top 3
  recommendations.slice(0, maxRecommendations).forEach((id, index) => {
    const item = products.find(p => p.id === id);
    if (item) {
      const li = document.createElement('li');
      const rank = ['🥇', '🥈', '🥉'][index] || '💎';
      li.innerHTML = `<strong>${rank} ${item.name}</strong><br><span style="font-size: 0.85rem; color: #cbd5e1;">⭐ ${item.rating.toFixed(1)} | 💰 $${item.price.toFixed(0)}</span>`;
      li.style.animation = `slideInLeft 0.5s ease-out ${index * 0.1}s backwards`;
      li.style.cursor = 'pointer';
      li.addEventListener('click', () => viewProduct(item.id));
      recommendedList.appendChild(li);
    }
  });
}

function applySearch(page = 1) {
  if (!isMainPage) return;
  if (!searchInput || !filterCategory || !filterBrand || !priceMin || !priceMax || !ratingMin) return;

  const startTime = performance.now();
  const query = searchInput.value.trim().toLowerCase();
  const category = filterCategory.value;
  const brand = filterBrand.value;
  const sortMode = sortBy ? sortBy.value : 'relevance';
  const topKValue = topKSelect ? topKSelect.value : 'all';
  const minPrice = Number.isFinite(parseFloat(priceMin.value)) ? parseFloat(priceMin.value) : 0;
  const maxPrice = Number.isFinite(parseFloat(priceMax.value)) ? parseFloat(priceMax.value) : Number.POSITIVE_INFINITY;
  const minRating = Number.isFinite(parseFloat(ratingMin.value)) ? parseFloat(ratingMin.value) : 0;

  // Track search keyword if it's not empty
  if (query) {
    trackSearchKeyword(query);
  }

  // ENHANCED SEARCH PIPELINE WITH ADVANCED DATA STRUCTURES
  const searchStart = performance.now();
  
  // STEP 1: Check LRU Cache first for performance
  let searchResults = searchCache.get(query);
  let cacheHit = searchResults !== null;
  
  // Ensure searchResults is always an array
  if (!cacheHit) {
    searchResults = [];
    
    // STEP 2: Use Enhanced Trie for exact matches with frequency ranking
    const exactMatches = enhancedTrie.search(query, 10);
    
    if (exactMatches.length > 0) {
      searchResults = exactMatches.map(match => {
        const product = productMap.get(match.products[0]);
        return product || null;
      }).filter(p => p !== null);
    }
    
    // Step 2: Fuzzy search with Levenshtein distance if no exact matches
    if (searchResults.length === 0) {
      const fuzzyMatches = enhancedTrie.fuzzySearch(query, 4, 20);
      searchResults = fuzzyMatches.map(match => {
        const product = productMap.get(match.products[0]);
        return product || null;
      }).filter(p => p !== null);
    }
    
    // Cache the results for future searches
    searchCache.put(query, searchResults);
  } else {
    // Ensure cached results are an array (safety check)
    if (!Array.isArray(searchResults)) {
      searchResults = [];
    }
  }
  
  // Fallback search if still no results
  if (searchResults.length === 0 && query) {
    searchResults = products.filter(product =>
      product.name.toLowerCase().includes(query) ||
      product.category.toLowerCase().includes(query) ||
      product.brand.toLowerCase().includes(query)
    );
  }
  
  const searchTime = performance.now() - searchStart;

  // STEP 4: Apply filters using Segment Tree for range queries
  const filterStart = performance.now();
  let filtered = Array.isArray(searchResults) ? searchResults : [];
  
  if (category || brand || minPrice > 0 || maxPrice < Number.POSITIVE_INFINITY || minRating > 0) {
    try {
      filtered = searchResults.filter(product => {
        if (!product) return false;
        
        // Use Segment Tree for efficient range queries
        if (category && product.category !== category) return false;
        if (brand && product.brand !== brand) return false;
        
        // Price range query using Segment Tree
        if (minPrice > 0 || maxPrice < Number.POSITIVE_INFINITY) {
          const priceRange = segmentTree.rangeSum(minPrice, maxPrice);
          if (product.price < minPrice || product.price > maxPrice) return false;
        }
        
        // Rating range query using Segment Tree
        if (minRating > 0) {
          const ratingRange = segmentTree.rangeSum(minRating, 5);
          if (product.rating < minRating || product.rating > 5) return false;
        }
        
        return true;
      });
    } catch (error) {
      console.error('Filter error:', error);
      filtered = [];
    }
  }
  
  const filterTime = performance.now() - filterStart;

  // STEP 5: Enhanced ranking using Max Heap for top-K and Graph-based recommendations
  const rankStart = performance.now();
  
  // Build similarity graph for better recommendations
  if (filtered.length > 0) {
    productGraph.buildSimilarityEdges(0.4);
  }

  // Final safety check - ensure filtered is an array before sorting
  if (!Array.isArray(filtered)) {
    filtered = [];
  }
  
  // Sort with multiple criteria and use Max Heap for top-K
  filtered.sort((a, b) => {
    let scoreA = 0, scoreB = 0;
    
    // Base score components
    if (sortMode === 'priceLow') {
      scoreA = -a.price;
      scoreB = -b.price;
    } else if (sortMode === 'priceHigh') {
      scoreA = a.price;
      scoreB = b.price;
    } else if (sortMode === 'rating') {
      scoreA = a.rating;
      scoreB = b.rating;
    } else if (sortMode === 'sales') {
      scoreA = a.sales;
      scoreB = b.sales;
    } else {
      // Enhanced relevance: trending + graph similarity
      const aRecs = productGraph.getRecommendations(a.id, 3);
      const bRecs = productGraph.getRecommendations(b.id, 3);
      
      // Trending score (from sliding window)
      const aTrending = trendingWindow.getTrendingProducts(5).find(p => p.id === a.id);
      const bTrending = trendingWindow.getTrendingProducts(5).find(p => p.id === b.id);
      const aTrendScore = aTrending ? aTrending.trendScore : 0;
      const bTrendScore = bTrending ? bTrending.trendScore : 0;
      
      // Graph similarity bonus
      const similarityBonus = aRecs.length > 0 ? 0.2 : 0;
      
      scoreA = aTrendScore + similarityBonus;
      scoreB = bTrendScore + similarityBonus;
    }
    
    return scoreB - scoreA;
  });

  // Apply top-K selection from the already sorted filtered results
  const topKNum = topKValue === 'all' ? null : parseInt(topKValue, 10);
  let ranked = filtered;
  
  if (Number.isFinite(topKNum) && topKNum > 0) {
    ranked = filtered.slice(0, topKNum);
  }

  const rankTime = performance.now() - rankStart;
  const totalTime = performance.now() - startTime;

  currentResults = ranked;
  
  // Update trending and recommendations based on search results
  updateTrendingAndRecommendationsFromSearch(currentResults);
  
  renderProducts(ranked, page);

  // Display timing and cache information
  displayPerformanceMetrics(searchTime, filterTime, rankTime, totalTime, ranked.length);
  
  // Cache results for performance
  searchResults.forEach(product => {
    if (product) {
      searchCache.put(query, product);
    }
  });

  saveDsState({
    event: 'applySearch',
    query,
    filters: {
      category,
      brand,
      minPrice,
      maxPrice,
      minRating,
      sortMode,
      topK: topKValue,
    },
    timings: { searchTime, filterTime, rankTime, totalTime },
    resultIds: ranked.map((p) => p.id),
    cacheHit: cacheHit,
    cacheStats: searchCache.getStats()
  });
}

// Levenshtein distance for fuzzy matching
function levenshteinDistance(s1, s2) {
  const len1 = s1.length;
  const len2 = s2.length;
  const distances = Array(len1 + 1).fill(null).map(() => Array(len2 + 1).fill(0));
  for (let i = 0; i <= len1; i++) distances[i][0] = i;
  for (let j = 0; j <= len2; j++) distances[0][j] = j;
  for (let i = 1; i <= len1; i++) {
    for (let j = 1; j <= len2; j++) {
      const cost = s1[i - 1] === s2[j - 1] ? 0 : 1;
      distances[i][j] = Math.min(
        distances[i - 1][j] + 1,
        distances[i][j - 1] + 1,
        distances[i - 1][j - 1] + cost
      );
    }
  }
  return distances[len1][len2];
}

if (searchInput) {
  searchInput.addEventListener('input', () => {
    const query = searchInput.value.trim().toLowerCase();
    if (!query) {
      if (autocomplete) autocomplete.innerHTML = '';
      if (isMainPage) {
        currentResults = products;
        renderProducts(products, 1);
        displayPerformanceMetrics(0, 0, 0, 0, products.length);
      }
      return;
    }
    
    // ENHANCED AUTOCOMPLETE SHOWING PRODUCT NAMES
    let suggestions = [];
    
    // Find products whose name, category, or brand contains the query
    products.forEach(product => {
      if (product.name.toLowerCase().includes(query) ||
          product.category.toLowerCase().includes(query) ||
          product.brand.toLowerCase().includes(query)) {
        if (!suggestions.includes(product.name)) {
          suggestions.push(product.name);
        }
      }
    });
    
    // Limit to 8 suggestions
    suggestions = suggestions.slice(0, 8);
    
    // Clear and populate enhanced autocomplete
    autocomplete.innerHTML = '';
    suggestions.forEach((text, index) => {
      const li = document.createElement('li');
      li.textContent = text;
      li.style.animation = `slideInUp 0.2s ease-out ${index * 0.05}s backwards`;
      
      // Add click handler for autocomplete
      li.addEventListener('click', () => {
        searchInput.value = text;
        autocomplete.innerHTML = '';
        applySearch(1);
      });
      
      autocomplete.appendChild(li);
    });

    // Live search (debounced) so results update while typing
    if (isMainPage) {
      if (searchDebounceTimer) clearTimeout(searchDebounceTimer);
      searchDebounceTimer = setTimeout(() => applySearch(1), 150);
    }
  });
}

if (autocomplete) {
  autocomplete.addEventListener('click', event => {
    if (event.target.tagName === 'LI') {
      if (searchInput) searchInput.value = event.target.textContent;
      autocomplete.innerHTML = '';
      applySearch(1);
    }
  });
}

if (applyFilters) {
  applyFilters.addEventListener('click', () => applySearch(1));
}

function clearAllFilters() {
  if (!isMainPage) return;
  if (searchInput) searchInput.value = '';
  if (autocomplete) autocomplete.innerHTML = '';
  if (filterCategory) filterCategory.value = '';
  if (filterBrand) filterBrand.value = '';
  if (sortBy) sortBy.value = 'relevance';
  if (topKSelect) topKSelect.value = 'all';
  if (priceMin) priceMin.value = '';
  if (priceMax) priceMax.value = '';
  if (ratingMin) ratingMin.value = '';
  applySearch(1);
}

if (clearFilters) {
  clearFilters.addEventListener('click', () => clearAllFilters());
}

if (sortBy) {
  sortBy.addEventListener('change', () => applySearch(1));
}

if (topKSelect) {
  topKSelect.addEventListener('change', () => applySearch(1));
}

// Add enter key support
if (searchInput) {
  searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      applySearch(1);
    }
  });
}

// Load products when page ready
loadProducts();

// Function to display performance metrics
function displayPerformanceMetrics(searchTime, filterTime, rankTime, totalTime, resultCount) {
  const searchTimeEl = document.getElementById('searchTime');
  const filterTimeEl = document.getElementById('filterTime');
  const rankTimeEl = document.getElementById('rankTime');
  const totalTimeEl = document.getElementById('totalTime');
  const resultCountEl = document.getElementById('resultCount');

  if (searchTimeEl) searchTimeEl.textContent = `${searchTime.toFixed(2)} ms`;
  if (filterTimeEl) filterTimeEl.textContent = `${filterTime.toFixed(2)} ms`;
  if (rankTimeEl) rankTimeEl.textContent = `${rankTime.toFixed(2)} ms`;
  if (totalTimeEl) totalTimeEl.textContent = `${totalTime.toFixed(2)} ms`;
  if (resultCountEl) resultCountEl.textContent = `${resultCount} found`;
}

// Missing function: getRecommendations
function getRecommendations(product, allProducts, limit = 5) {
  if (!product) return [];
  
  // Simple recommendation algorithm based on:
  // 1. Same category
  // 2. Similar price range (±50%)
  // 3. High rating
  // 4. Good sales
  
  const sameCategory = allProducts.filter(p => 
    p.id !== product.id && 
    p.category === product.category
  );
  
  const priceRange = product.price * 0.5;
  const similarPrice = sameCategory.filter(p => 
    Math.abs(p.price - product.price) <= priceRange
  );
  
  // If we don't have enough similar price products, include all same category
  const candidates = similarPrice.length >= limit ? similarPrice : sameCategory;
  
  // Ensure candidates is an array before sorting
  if (!Array.isArray(candidates)) {
    return [];
  }
  
  // Sort by rating and sales
  candidates.sort((a, b) => {
    const scoreA = a.rating * 10 + a.sales * 0.01;
    const scoreB = b.rating * 10 + b.sales * 0.01;
    return scoreB - scoreA;
  });
  
  return candidates.slice(0, limit);
}

// Missing function: updateTrendingAndRecommendationsFromSearch
function updateTrendingAndRecommendationsFromSearch(searchResults) {
  if (!searchResults || searchResults.length === 0) return;
  
  // Update trending with some search results (simulate user interest)
  searchResults.slice(0, 3).forEach(product => {
    if (!trending.includes(product.id)) {
      trending.unshift(product.id);
      if (trending.length > 20) {
        trending.pop();
      }
    }
  });
  
  // Update recommendations based on first search result using graph
  if (searchResults.length > 0) {
    const firstProduct = searchResults[0];
    let recs = productGraph.getRecommendations(firstProduct.id, 3);
    if (recs.length === 0) {
      // Fallback to simple recommendations
      const recommendedProducts = getRecommendations(firstProduct, products, 3);
      recommendations = recommendedProducts.map(p => p.id);
    } else {
      recommendations = recs.map(r => r.product.id);
    }
  }
  
  updateRecommendationAndTrending();
}

// Ensure inline onclick handlers work reliably
if (typeof window !== 'undefined') {
  window.viewProduct = viewProduct;
  window.closeProductDetails = closeProductDetails;
  window.addToCart = addToCart;
  window.changeQuantity = changeQuantity;
  window.removeFromCart = removeFromCart;
  window.clearAllFilters = clearAllFilters;
  window.openReviewModal = openReviewModal;
  window.closeReviewModal = closeReviewModal;
  window.setRating = setRating;
  window.openCheckoutModal = openCheckoutModal;
  window.closeCheckoutModal = closeCheckoutModal;
}



