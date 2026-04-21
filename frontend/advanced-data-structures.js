/**
 * Advanced Data Structures for Cartzilla E-Commerce
 * JavaScript implementations for frontend functionality
 */

// ========== LRU CACHE IMPLEMENTATION ==========
class LRUNode {
  constructor(key, value) {
    this.key = key;
    this.value = value;
    this.prev = null;
    this.next = null;
  }
}

class LRUCache {
  constructor(capacity = 100) {
    this.capacity = capacity;
    this.cache = new Map();
    this.head = null;
    this.tail = null;
    this.size = 0;
    this.hits = 0;
    this.misses = 0;
  }

  get(key) {
    if (this.cache.has(key)) {
      const node = this.cache.get(key);
      this.moveToFront(node);
      this.hits++;
      return node.value;
    }
    this.misses++;
    return null;
  }

  put(key, value) {
    if (this.cache.has(key)) {
      const node = this.cache.get(key);
      node.value = value;
      this.moveToFront(node);
      return;
    }

    if (this.size >= this.capacity) {
      const lru = this.tail;
      this.cache.delete(lru.key);
      this.removeNode(lru);
      this.size--;
    }

    const newNode = new LRUNode(key, value);
    this.addToFront(newNode);
    this.cache.set(key, newNode);
    this.size++;
  }

  moveToFront(node) {
    if (node === this.head) return;

    this.removeNode(node);
    this.addToFront(node);
  }

  removeNode(node) {
    if (node.prev) node.prev.next = node.next;
    if (node.next) node.next.prev = node.prev;

    if (node === this.head) this.head = node.next;
    if (node === this.tail) this.tail = node.prev;
  }

  addToFront(node) {
    node.next = this.head;
    node.prev = null;

    if (this.head) this.head.prev = node;
    this.head = node;

    if (!this.tail) this.tail = node;
  }

  getStats() {
    const total = this.hits + this.misses;
    return {
      hits: this.hits,
      misses: this.misses,
      hitRate: total > 0 ? (this.hits / total * 100).toFixed(1) + '%' : '0%'
    };
  }
}

// ========== MAX HEAP IMPLEMENTATION ==========
class MaxHeap {
  constructor() {
    this.heap = [];
  }

  insert(value, priority = value) {
    const item = { value, priority };
    this.heap.push(item);
    this.bubbleUp(this.heap.length - 1);
  }

  extractMax() {
    if (this.heap.length === 0) return null;

    const max = this.heap[0];
    const last = this.heap.pop();

    if (this.heap.length > 0) {
      this.heap[0] = last;
      this.bubbleDown(0);
    }

    return max;
  }

  getTopK(k) {
    const result = [];
    const tempHeap = [...this.heap];

    for (let i = 0; i < k && tempHeap.length > 0; i++) {
      const max = this.extractMax();
      if (max) result.push(max);
    }

    this.heap = tempHeap;
    return result;
  }

  peek() {
    return this.heap.length > 0 ? this.heap[0] : null;
  }

  size() {
    return this.heap.length;
  }

  bubbleUp(index) {
    while (index > 0) {
      const parentIndex = Math.floor((index - 1) / 2);
      if (this.heap[index].priority <= this.heap[parentIndex].priority) break;

      [this.heap[index], this.heap[parentIndex]] = [this.heap[parentIndex], this.heap[index]];
      index = parentIndex;
    }
  }

  bubbleDown(index) {
    const length = this.heap.length;

    while (true) {
      let left = 2 * index + 1;
      let right = 2 * index + 2;
      let largest = index;

      if (left < length && this.heap[left].priority > this.heap[largest].priority) {
        largest = left;
      }

      if (right < length && this.heap[right].priority > this.heap[largest].priority) {
        largest = right;
      }

      if (largest === index) break;

      [this.heap[index], this.heap[largest]] = [this.heap[largest], this.heap[index]];
      index = largest;
    }
  }
}

// ========== SLIDING WINDOW IMPLEMENTATION ==========
class SlidingWindow {
  constructor(size = 100) {
    this.size = size;
    this.window = [];
    this.sum = 0;
  }

  add(value) {
    this.window.push(value);
    this.sum += value;

    if (this.window.length > this.size) {
      const removed = this.window.shift();
      this.sum -= removed;
    }
  }

  getAverage() {
    return this.window.length > 0 ? this.sum / this.window.length : 0;
  }

  getSum() {
    return this.sum;
  }

  getCount() {
    return this.window.length;
  }

  clear() {
    this.window = [];
    this.sum = 0;
  }
}

// ========== ENHANCED TRIE IMPLEMENTATION ==========
class TrieNode {
  constructor() {
    this.children = new Map();
    this.isEndOfWord = false;
    this.frequency = 0;
    this.products = [];
  }
}

class EnhancedTrie {
  constructor() {
    this.root = new TrieNode();
  }

  insert(word, product = null) {
    let node = this.root;
    for (const char of word.toLowerCase()) {
      if (!node.children.has(char)) {
        node.children.set(char, new TrieNode());
      }
      node = node.children.get(char);
    }
    node.isEndOfWord = true;
    node.frequency++;
    if (product) {
      node.products.push(product);
    }
  }

  search(prefix) {
    let node = this.root;
    for (const char of prefix.toLowerCase()) {
      if (!node.children.has(char)) {
        return [];
      }
      node = node.children.get(char);
    }
    return this.getAllWords(node, prefix);
  }

  getAllWords(node, prefix) {
    const results = [];

    if (node.isEndOfWord) {
      results.push({
        word: prefix,
        frequency: node.frequency,
        products: node.products
      });
    }

    for (const [char, childNode] of node.children) {
      results.push(...this.getAllWords(childNode, prefix + char));
    }

    return results.sort((a, b) => b.frequency - a.frequency);
  }

  fuzzySearch(query, maxDistance = 2, limit = 10) {
    const results = [];
    const allWords = this.getAllWordsFromRoot(this.root, '');
    
    for (const wordData of allWords) {
      const distance = this.levenshteinDistance(query.toLowerCase(), wordData.word.toLowerCase());
      if (distance <= maxDistance) {
        results.push({
          word: wordData.word,
          frequency: wordData.frequency,
          products: wordData.products,
          distance: distance
        });
      }
    }
    
    return results
      .sort((a, b) => a.distance - b.distance || b.frequency - a.frequency)
      .slice(0, limit);
  }

  getAllWordsFromRoot(node, prefix) {
    const results = [];

    if (node.isEndOfWord) {
      results.push({
        word: prefix,
        frequency: node.frequency,
        products: node.products
      });
    }

    for (const [char, childNode] of node.children) {
      results.push(...this.getAllWordsFromRoot(childNode, prefix + char));
    }

    return results;
  }

  levenshteinDistance(str1, str2) {
    const matrix = [];
    const len1 = str1.length;
    const len2 = str2.length;

    if (len1 === 0) return len2;
    if (len2 === 0) return len1;

    for (let i = 0; i <= len1; i++) {
      matrix[i] = [i];
    }

    for (let j = 0; j <= len2; j++) {
      matrix[0][j] = j;
    }

    for (let i = 1; i <= len1; i++) {
      for (let j = 1; j <= len2; j++) {
        const cost = str1[i - 1] === str2[j - 1] ? 0 : 1;
        matrix[i][j] = Math.min(
          matrix[i - 1][j] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j - 1] + cost
        );
      }
    }

    return matrix[len1][len2];
  }
}

// ========== SEGMENT TREE IMPLEMENTATION ==========
class SegmentTree {
  constructor(data = []) {
    this.data = data;
    this.tree = new Array(4 * data.length).fill(0);
    if (data.length > 0) {
      this.build(0, 0, data.length - 1);
    }
  }

  build(node, start, end) {
    if (start === end) {
      this.tree[node] = this.data[start] || 0;
      return;
    }

    const mid = Math.floor((start + end) / 2);
    this.build(2 * node + 1, start, mid);
    this.build(2 * node + 2, mid + 1, end);
    this.tree[node] = this.tree[2 * node + 1] + this.tree[2 * node + 2];
  }

  update(index, value) {
    if (index >= 0 && index < this.data.length) {
      this.data[index] = value;
      this.updateUtil(0, 0, this.data.length - 1, index, value);
    }
  }

  updateUtil(node, start, end, index, value) {
    if (start === end) {
      this.tree[node] = value;
      return;
    }

    const mid = Math.floor((start + end) / 2);
    if (index <= mid) {
      this.updateUtil(2 * node + 1, start, mid, index, value);
    } else {
      this.updateUtil(2 * node + 2, mid + 1, end, index, value);
    }
    this.tree[node] = this.tree[2 * node + 1] + this.tree[2 * node + 2];
  }

  query(left, right) {
    if (left > right || left < 0 || right >= this.data.length) return 0;
    return this.queryUtil(0, 0, this.data.length - 1, left, right);
  }

  queryUtil(node, start, end, left, right) {
    if (right < start || end < left) return 0;
    if (left <= start && end <= right) return this.tree[node];

    const mid = Math.floor((start + end) / 2);
    const leftSum = this.queryUtil(2 * node + 1, start, mid, left, right);
    const rightSum = this.queryUtil(2 * node + 2, mid + 1, end, left, right);
    return leftSum + rightSum;
  }
}

// ========== PRODUCT RECOMMENDATION GRAPH ==========
class ProductRecommendationGraph {
  constructor() {
    this.nodes = new Map(); // productId -> product
    this.edges = new Map(); // productId -> Map<productId, weight>
  }

  addProduct(product) {
    this.nodes.set(product.id, product);
    this.edges.set(product.id, new Map());
  }

  addEdge(productId1, productId2, weight) {
    if (!this.edges.has(productId1)) this.edges.set(productId1, new Map());
    if (!this.edges.has(productId2)) this.edges.set(productId2, new Map());

    this.edges.get(productId1).set(productId2, weight);
    this.edges.get(productId2).set(productId1, weight);
  }

  buildSimilarityEdges(threshold = 0.3) {
    const productList = Array.from(this.nodes.values());

    for (let i = 0; i < productList.length; i++) {
      for (let j = i + 1; j < productList.length; j++) {
        const similarity = this.calculateSimilarity(productList[i], productList[j]);
        if (similarity >= threshold) {
          this.addEdge(productList[i].id, productList[j].id, similarity);
        }
      }
    }
  }

  calculateSimilarity(product1, product2) {
    let similarity = 0;

    // Category similarity
    if (product1.category === product2.category) similarity += 0.3;

    // Price similarity (inverse of price difference)
    const priceDiff = Math.abs(product1.price - product2.price);
    const avgPrice = (product1.price + product2.price) / 2;
    const priceSimilarity = 1 - Math.min(priceDiff / avgPrice, 1);
    similarity += priceSimilarity * 0.3;

    // Rating similarity
    const ratingDiff = Math.abs(product1.rating - product2.rating);
    similarity += (1 - ratingDiff / 5) * 0.2;

    // Brand similarity (bonus for same brand)
    if (product1.brand === product2.brand) similarity += 0.2;

    return similarity;
  }

  getRecommendations(productId, limit = 5) {
    const recommendations = [];
    const visited = new Set();
    const queue = [{ id: productId, distance: 0 }];

    visited.add(productId);

    while (queue.length > 0 && recommendations.length < limit) {
      const current = queue.shift();
      const neighbors = this.edges.get(current.id) || new Map();

      for (const [neighborId, weight] of neighbors) {
        if (!visited.has(neighborId)) {
          visited.add(neighborId);
          const neighbor = this.nodes.get(neighborId);
          if (neighbor) {
            recommendations.push({
              product: neighbor,
              score: weight,
              reason: 'Similar products'
            });
            queue.push({ id: neighborId, distance: current.distance + 1 });
          }
        }
      }
    }

    return recommendations.slice(0, limit);
  }
}

// Make classes globally available
window.LRUCache = LRUCache;
window.MaxHeap = MaxHeap;
window.SlidingWindow = SlidingWindow;
window.EnhancedTrie = EnhancedTrie;
window.SegmentTree = SegmentTree;
window.ProductRecommendationGraph = ProductRecommendationGraph;
