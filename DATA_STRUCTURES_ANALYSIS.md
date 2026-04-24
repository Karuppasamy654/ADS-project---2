# ADS Project: Comprehensive Data Structures Analysis

## Overview
The ADS (Advanced Data Structures) project is an e-commerce search and recommendation system that implements 11 core data structures in C++, with supporting JavaScript implementations for the frontend. The system showcases practical applications of advanced data structures for product search, filtering, recommendations, and trend analysis.

---

## Table of Contents
1. [Core Data Structures](#core-data-structures)
2. [Container/Utility Data Structures](#containerutility-data-structures)
3. [Integration and Usage Flow](#integration-and-usage-flow)
4. [Frontend Data Structures](#frontend-data-structures)

---

# CORE DATA STRUCTURES

## 1. **Trie (Prefix Tree)**

### Location
- **Header:** [backend/include/Trie.h](backend/include/Trie.h)
- **Implementation:** [backend/src/Trie.cpp](backend/src/Trie.cpp)

### Structure Definition
```cpp
struct TrieNode {
    bool isEnd;                    // Marks end of a word
    TrieNode* children[26];        // 26 children for a-z
    DynamicArray<int> productIds;  // Product IDs at this node
};

class Trie {
    TrieNode* root;
    // ... methods
};
```

### Key Methods
| Method | Purpose |
|--------|---------|
| `insert(word, productId)` | Insert a product name or keyword with product ID at each node along the path |
| `suggest(prefix, limit)` | Auto-complete: return up to `limit` words with given prefix |
| `lookupIds(prefix)` | Get all product IDs that match a given prefix |
| `lookupIdsFuzzy(query, maxDistance)` | Fuzzy search with edit distance tolerance (1-3 edits) |

### Where It's Used
1. **SearchEngine.cpp**
   - `indexProduct()`: Inserts normalized product names
   - `autocomplete()`: Provides product name suggestions
   - `search()`: Fuzzy fallback when exact keyword search returns no results
   
2. **main.cpp**: Line 257 - Tests autocomplete functionality

### Purpose/Use Case
- **Fast autocomplete**: O(m) prefix matching where m is prefix length
- **Fuzzy search**: Handles typos and spelling variations (e.g., "lapto" → "laptop")
- **Multi-keyword indexing**: Each product name word is indexed for discovery
- **Memory efficient**: Shares common prefixes across products
- **Enables suggestion ranking**: Tracks product frequency at each node

### Example Flow
```
Insert "Gaming Laptop" (productId: 101)
├─ 'g' (productIds: [101])
│  ├─ 'a' (productIds: [101])
│  │  └─ ... (isEnd: false)
│  └─ am (productIds: [101])
│     └─ ... (isEnd: true)
...
```

---

## 2. **AVL Tree (Self-Balancing Binary Search Tree)**

### Location
- **Header:** [backend/include/AVLTree.h](backend/include/AVLTree.h)
- **Implementation:** [backend/src/AVLTree.cpp](backend/src/AVLTree.cpp)

### Structure Definition
```cpp
struct AVLNode {
    Product product;      // Stores the full product
    AVLNode* left;
    AVLNode* right;
    int height;          // For balancing
};

class AVLTree {
    enum class KeyType { Price, Rating };  // Can sort by either
    AVLNode* root;
    KeyType keyType;
    // ... methods
};
```

### Key Methods
| Method | Purpose |
|--------|---------|
| `insert(product)` | Insert product, auto-balance if needed |
| `rangeQuery(low, high)` | Return all products with key in range [low, high] |
| `rotateLeft(node)` | Balance operation |
| `rotateRight(node)` | Balance operation |

### Where It's Used
1. **SearchEngine Constructor & loadData()**
   - Two AVL trees created: one for price, one for rating
   - `priceTree.insert(product)` for every product loaded
   - `ratingTree.insert(product)` for every product loaded

2. **SearchEngine::search()**
   - `priceTree.rangeQuery(minPrice, maxPrice)` - Filter by price range
   - `ratingTree.rangeQuery(minRating, 5.0)` - Filter by minimum rating

3. **main.cpp**: Line 290 - Tests filtered search with price/rating

### Purpose/Use Case
- **Efficient range queries**: O(log n) search + O(k) for k results
- **Fast filtering**: Enables quick price/rating-based filtering without scanning all products
- **Sorted order maintained**: Automatically keeps products ordered by key
- **Prevents performance degradation**: Balancing ensures O(log n) operations always
- **Two indexes**: Price tree and rating tree enable multi-dimensional filtering

### Performance Characteristics
- Insert: O(log n)
- Range Query: O(log n + k) where k is result count
- Memory: O(n)

---

## 3. **HashMap (Hash Table with Chaining)**

### Location
- **Header:** [backend/include/HashMap.h](backend/include/HashMap.h)
- **Implementation:** [backend/src/HashMap.cpp](backend/src/HashMap.cpp)

### Structure Definition
```cpp
struct HashEntry {
    int key;              // Product ID
    Product value;        // Full product data
    HashEntry* next;      // For collision chaining
};

class HashMap {
    DynamicArray<HashEntry*> buckets;  // Array of linked lists
    int bucketCount;
};
```

### Key Methods
| Method | Purpose |
|--------|---------|
| `put(key, product)` | Store product by ID |
| `get(key, product)` | Retrieve product by ID (O(1) average case) |
| `values()` | Return all products |

### Where It's Used
1. **SearchEngine Constructor**
   - `HashMap productsById(256)` - Created with 256 buckets

2. **SearchEngine::loadData()**
   - `productsById.put(product.id, product)` - Every product indexed by ID

3. **SearchEngine::search()**
   - `productsById.get(candidateIds[i], candidate)` - Retrieve full product for each candidate

4. **SearchEngine::recommend()**
   - `productsById.get(productId, baseProduct)` - Get base product for recommendations
   - `productsById.get(topIds[i], product)` - Retrieve recommended products

### Purpose/Use Case
- **O(1) average lookup**: Instant product retrieval by ID
- **Central product store**: All products accessible via ID lookup
- **Collision handling**: Chaining resolves hash collisions
- **Foundation for other operations**: Graph, trending, and heap rely on HashMap for product data

---

## 4. **Graph (Product Relationship Network)**

### Location
- **Header:** [backend/include/Graph.h](backend/include/Graph.h)
- **Implementation:** [backend/src/Graph.cpp](backend/src/Graph.cpp)

### Structure Definition
```cpp
struct Edge {
    int targetId;        // Related product
    double weight;       // Strength of relationship
};

struct GraphNode {
    int productId;
    DynamicArray<Edge> edges;  // Outgoing edges
};

class Graph {
    DynamicArray<GraphNode> nodes;
};
```

### Key Methods
| Method | Purpose |
|--------|---------|
| `addProduct(productId)` | Add a node to the graph |
| `addEdge(fromId, toId, weight)` | Add/update edge relationship |
| `topRelated(productId, k)` | Get k most related products by weight |
| `topRelatedEdges(productId, k)` | Get k edges with highest weights |

### Where It's Used
1. **SearchEngine::addRecommendationSession()**
   - Called when user views products in sequence
   - Creates edges between all product pairs in session
   - `recommendationsGraph.addEdge(session[i], session[j], 1.0)` - Bidirectional edges
   - Weights are incremented for repeated co-purchases/views

2. **SearchEngine::recommend()**
   - `recommendationsGraph.topRelatedEdges(productId, k*4)` - Get related products
   - Uses graph edges as primary recommendation source

### Purpose/Use Case
- **Product co-purchase tracking**: Learns what products are bought together
- **Session-based learning**: Analyzes user browsing patterns
- **Personalized recommendations**: Edges weight indicates relationship strength
- **Scalable relationships**: New sessions continuously strengthen related products
- **Weighted relationships**: High-weight edges = strong correlation

### Example Usage
```
User views: [Laptop, Mouse, USB-C Hub]
Adds edges:
- Laptop ↔ Mouse (weight: 1.0)
- Laptop ↔ USB-C Hub (weight: 1.0)
- Mouse ↔ USB-C Hub (weight: 1.0)

Second user views: [Laptop, Mouse, Keyboard]
- Laptop ↔ Mouse (weight: 2.0) - strengthened
- Laptop ↔ Keyboard (weight: 1.0) - new
- Mouse ↔ Keyboard (weight: 1.0) - new
```

---

## 5. **MaxHeap (Priority Queue)**

### Location
- **Header:** [backend/include/MaxHeap.h](backend/include/MaxHeap.h)
- **Implementation:** [backend/src/MaxHeap.cpp](backend/src/MaxHeap.cpp)

### Structure Definition
```cpp
class MaxHeap {
    DynamicArray<Product> heap;  // Binary heap stored in array
};
```

### Key Methods
| Method | Purpose |
|--------|---------|
| `push(product)` | Add product and maintain heap property |
| `pop()` | Remove highest-scoring product |
| `top()` | Get highest-scoring product without removal |
| `topK(k)` | Extract top k products in order |
| `empty()` | Check if heap is empty |

### Scoring Function
```cpp
score = (rating * 2.0) + (sales * 1.5) - (price * 0.3) + trendingScore
```
- **Rating**: Heavily weighted (2.0x) - quality matters
- **Sales**: Medium weight (1.5x) - popularity matters
- **Price**: Negative weight (0.3x) - lower prices better
- **Trending**: Raw value - recent views boost score

### Where It's Used
1. **SearchEngine::search()**
   - `MaxHeap heap` created in Phase 3: Ranking
   - `heap.push(candidateWithTrending)` - Add candidates with trending data
   - `heap.topK(topK)` - Extract top K results ranked by score

2. **Frontend [advanced-data-structures.js]**
   - JavaScript MaxHeap for priority-based sorting
   - Used in analytics ranking

### Purpose/Use Case
- **Efficient top-K selection**: O(n log k) instead of O(n log n) for full sort
- **Quality ranking**: Balances rating, sales, price, and trends
- **Multi-factor scoring**: Composite score from multiple product attributes
- **Returns results ranked**: `topK()` returns results in descending order

---

## 6. **TrendingQueue (Frequency-Based Tracking)**

### Location
- **Header:** [backend/include/TrendingQueue.h](backend/include/TrendingQueue.h)
- **Implementation:** [backend/src/TrendingQueue.cpp](backend/src/TrendingQueue.cpp)

### Structure Definition
```cpp
class TrendingQueue {
    DynamicArray<int> queue;        // Circular queue of product IDs
    DynamicArray<int> freqKey;      // Product IDs (unique)
    DynamicArray<int> freqValue;    // Frequency counts
    int head, tail;                 // Queue pointers
    int currentSize;
    int capacity;                   // Max queue size (50)
};
```

### Key Methods
| Method | Purpose |
|--------|---------|
| `push(productId)` | Record a product view |
| `topTrending(k)` | Get k most-viewed products |
| `frequency(productId)` | Get view count for product |
| `increment(productId)` | Increment view count |
| `evictOldest()` | Remove oldest view when capacity full |

### Where It's Used
1. **SearchEngine Constructor**
   - `TrendingQueue trendingQueue(50)` - Capacity 50 entries

2. **SearchEngine::recordView()**
   - `trendingQueue.push(productId)` - Called when user views a product

3. **SearchEngine::search() & recommend()**
   - `trendingQueue.frequency(candidate.id)` - Gets trending score for ranking
   - Updates heap's trendingScore field

4. **SearchEngine::trending()**
   - `trendingQueue.topTrending(k)` - Returns top k trending products
   - Used by frontend to display trending section

5. **frontend/app.js**: For trend analytics display

### Purpose/Use Case
- **Real-time trending**: Tracks most popular products right now
- **Limited memory**: Circular queue with capacity 50
- **Frequency tracking**: Counts how many times each product viewed
- **Boosts recommendations**: Trending products score higher in rankings
- **User behavior**: Reflects current user interests vs historical data

### Example Flow
```
User views:
- Laptop (push) → queue: [Laptop], freq: {Laptop: 1}
- Mouse (push) → queue: [Laptop, Mouse], freq: {Laptop: 1, Mouse: 1}
- Laptop (push) → queue: [Laptop, Mouse, Laptop], freq: {Laptop: 2, Mouse: 1}
  
topTrending(2) → [Laptop (freq: 2), Mouse (freq: 1)]
```

---

## 7. **FilterSet (Set Operations)**

### Location
- **Header:** [backend/include/FilterSet.h](backend/include/FilterSet.h)
- **Implementation:** [backend/src/FilterSet.cpp](backend/src/FilterSet.cpp)

### Structure Definition
```cpp
class FilterSet {
    // No data members - operates on DynamicArray<int>
};
```

### Key Methods
| Method | Purpose |
|--------|---------|
| `intersect(a, b)` | Return products in both sets (AND operation) |
| `unionSet(a, b)` | Return products in either set (OR operation) |

### Implementation Details
- **Intersect**: O(n*m) naive implementation - checks each element of a against all of b
- **Union**: O(n + m) - combines both arrays, removes duplicates
- **Output**: Removes duplicates automatically

### Where It's Used
1. **SearchEngine::search()** - Multiple filter operations
   - Intersect with category products
   - Intersect with brand products
   - Intersect with price range products
   - Intersect with rating range products

2. **SearchEngine::keywordSearch()**
   - Intersect keyword tokens to find products with ALL keywords

### Purpose/Use Case
- **Multi-filter combination**: Combine results from different filtering criteria
- **AND/OR logic**: Intersect for AND, union for OR filters
- **Candidate filtering**: Progressively narrows down candidates before ranking
- **Category/Brand/Price/Rating**: All combined via intersect operations

### Filter Pipeline Example
```
All Products
    ↓ (search by keywords → set A)
All products matching keywords
    ↓ (intersect with category filter → set A ∩ B)
Category matches with keywords
    ↓ (intersect with brand filter → result ∩ C)
Brand+Category+Keyword matches
    ↓ (intersect with price range → result ∩ D)
Price+Brand+Category+Keyword matches
    ↓ (intersect with rating range → result ∩ E)
Final filtered candidates
```

---

## 8. **DynamicArray (Template Container)**

### Location
- **Header:** [backend/include/Containers.h](backend/include/Containers.h)

### Structure Definition
```cpp
template <typename T>
class DynamicArray {
    T* data;
    std::size_t capacity;  // Allocated size
    std::size_t count;     // Current size
};
```

### Key Methods
| Method | Purpose |
|--------|---------|
| `push_back(value)` | Append element, auto-resize if needed |
| `pop_back()` | Remove last element |
| `operator[](index)` | Access element with bounds checking |
| `size()` | Get current count |
| `clear()` | Reset to empty |

### Growth Strategy
- Initial capacity: 4
- Growth factor: 2x when capacity exceeded
- Ensures amortized O(1) push_back

### Where It's Used
**EVERYWHERE** - Used throughout the codebase as primary container:
- HashEntry buckets
- Heap implementation
- TrendingQueue
- Product arrays
- Result sets
- All method return types: `DynamicArray<Product>`, `DynamicArray<int>`, `DynamicArray<std::string>`

### Purpose/Use Case
- **Custom container**: C++ doesn't have built-in dynamic arrays for this project
- **Memory control**: Encapsulates dynamic allocation/deallocation
- **Type safety**: Template provides type checking
- **Foundation**: All data structures built on DynamicArray

---

# CONTAINER/UTILITY DATA STRUCTURES

## 9. **Product (Data Model)**

### Location
- **Header:** [backend/include/Product.h](backend/include/Product.h)

### Structure Definition
```cpp
struct Product {
    int id;                  // Unique identifier
    std::string name;        // Product name
    double price;            // Price in dollars
    double rating;           // 0.0 - 5.0
    std::string category;    // Product category
    std::string brand;       // Manufacturer/brand
    int sales;               // Total sales count
    int stock;               // Inventory count
    double trendingScore;    // Calculated trending value
};

struct SearchResult {
    Product product;
    std::string explanation; // Why it ranked well
    double score;            // Final ranking score
    double searchTimeMs;     // Performance timing
    double filterTimeMs;     // Performance timing
    double rankTimeMs;       // Performance timing
    double totalTimeMs;      // Total operation time
};
```

### Where It's Used
- **Central data model**: Every data structure stores or references Products
- **JSON loading**: Loaded from [backend/data/products.json](backend/data/products.json)
- **Search results**: Returned in SearchResult format with metadata

---

## 10. **JsonLoader (Data Loading Utility)**

### Location
- **Header:** [backend/include/JsonLoader.h](backend/include/JsonLoader.h)
- **Implementation:** [backend/src/JsonLoader.cpp](backend/src/JsonLoader.cpp)

### Key Method
```cpp
static DynamicArray<Product> loadProducts(const std::string& path)
```

### Functionality
- Parses JSON file line by line
- Extracts product objects from JSON
- Deserializes fields: id, name, price, rating, category, brand, sales, stock, trendingScore
- Returns DynamicArray of all products
- Handles file I/O and formatting

### Where It's Used
1. **SearchEngine::loadData()**
   - Called once at initialization
   - Loads all products from [backend/data/products.json](backend/data/products.json)

2. **main.cpp**: Initialization phase

### Purpose/Use Case
- **Data initialization**: Populates system with product catalog
- **Persistence**: Loads data from disk storage
- **Format translation**: Converts JSON to internal structures

---

## 11. **SearchEngine (Orchestrator/Facade)**

### Location
- **Header:** [backend/include/SearchEngine.h](backend/include/SearchEngine.h)
- **Implementation:** [backend/src/SearchEngine.cpp](backend/src/SearchEngine.cpp)

### Structure Definition
```cpp
class SearchEngine {
    // Internal data structures:
    Trie trie;
    AVLTree priceTree;
    AVLTree ratingTree;
    Graph recommendationsGraph;
    HashMap productsById;
    FilterSet filterSet;
    DynamicArray<Product> products;
    DynamicArray<IndexBucket> categoryIndex;
    DynamicArray<IndexBucket> brandIndex;
    DynamicArray<IndexBucket> wordIndex;
    TrendingQueue trendingQueue;
};
```

### Key Public Methods
| Method | Phase | Purpose |
|--------|-------|---------|
| `loadData(path)` | Init | Load products and build all indexes |
| `search(query, category, brand, minPrice, maxPrice, minRating, topK)` | Core | 3-phase search: keyword → filter → rank |
| `autocomplete(prefix, limit)` | Core | Prefix/fuzzy suggestions |
| `recommend(productId, k)` | Core | Similar products via graph + category + price |
| `trending(k)` | Core | Top k viewed products |
| `recordView(productId)` | Tracking | Update trending queue |
| `addRecommendationSession(session)` | Tracking | Build recommendation graph |

### Internal Methods
| Method | Purpose |
|--------|---------|
| `indexProduct(product)` | Add product to all indexes (trie, category, brand, word) |
| `keywordSearch(query)` | Intersect word tokens for keyword matching |
| `findIndex(index, key)` | Lookup products by key in index |
| `normalize(value)` | Lowercase for case-insensitive searching |

### 3-Phase Search Algorithm
```
Phase 1: SEARCH (Trie-based)
├─ Keyword search via word tokenization and intersect
├─ Fallback: Prefix search in Trie
└─ Fallback: Fuzzy search with edit distance

Phase 2: FILTER (Set operations)
├─ Intersect with category index
├─ Intersect with brand index
├─ Intersect with price range (AVL tree query)
└─ Intersect with rating range (AVL tree query)

Phase 3: RANK (Heap-based)
├─ Create MaxHeap with scoring function
├─ Add all candidates with trending scores
└─ Extract top K products
```

### Where It's Used
1. **Backend API endpoints** (implicitly via main.cpp)
2. **Frontend via HTTP calls** (implicit in actual deployment)
3. **Testing suite** (main.cpp)

### Purpose/Use Case
- **Unified interface**: Single class encapsulates all search/recommendation logic
- **Separation of concerns**: Data structures hidden from caller
- **Multi-index strategy**: Multiple parallel indexes for different query types
- **Performance tracking**: Measures and reports phase-specific timing
- **Recommendation engine**: Beyond search - suggests related products

---

# INTEGRATION AND USAGE FLOW

## Data Loading Initialization
```
main() 
  ↓
loadData("products.json")
  ├─ JsonLoader::loadProducts() → DynamicArray<Product>
  ├─ For each product:
  │  ├─ HashMap.put(id, product)
  │  ├─ indexProduct():
  │  │  ├─ Trie.insert(name, id)
  │  │  ├─ Add to categoryIndex
  │  │  ├─ Add to brandIndex
  │  │  └─ Tokenize name, add to wordIndex
  │  ├─ priceTree.insert(product)
  │  └─ ratingTree.insert(product)
  └─ Ready for queries
```

## Search Query Execution
```
search(query="laptop", category="Electronics", minPrice=1000, maxPrice=1500, minRating=4.0, topK=5)
  
Phase 1: SEARCH
  ├─ Tokenize query → ["laptop"]
  ├─ keywordSearch: wordIndex.intersect([ids matching "laptop"])
  └─ Result: Set of product IDs with "laptop" in indexed keywords
  
Phase 2: FILTER
  ├─ categoryIndex.intersect(candidates, [products in "Electronics"])
  ├─ FilterSet.intersect for each filter
  ├─ priceTree.rangeQuery(1000, 1500)
  ├─ ratingTree.rangeQuery(4.0, 5.0)
  └─ Final candidates: intersection of all criteria
  
Phase 3: RANK
  ├─ Create MaxHeap
  ├─ For each candidate:
  │  ├─ HashMap.get(id, product)
  │  ├─ Calculate score = (rating*2.0) + (sales*1.5) - (price*0.3) + trendingScore
  │  ├─ trendingQueue.frequency(id) for trending component
  │  └─ heap.push(product)
  └─ heap.topK(5) → Returns top 5 ranked SearchResults
```

## Recommendation Flow
```
recommend(productId=101, k=5)
  ├─ HashMap.get(101) → baseProduct (e.g., "Laptop")
  ├─ Expand candidates:
  │  ├─ Graph.topRelatedEdges(101, k*4) → Related via co-purchases
  │  ├─ categoryIndex lookup → Same category products
  │  └─ priceTree.rangeQuery(price±30%) → Similar price range
  ├─ Merge and deduplicate candidates
  ├─ Rank via MaxHeap (same scoring as search)
  └─ Return top 5 recommended products
```

## Trending Products Flow
```
recordView(productId=102)
  └─ trendingQueue.push(102) → Increments view frequency

trending(k=5)
  ├─ trendingQueue.topTrending(5) → Get 5 most-viewed IDs
  ├─ For each ID:
  │  └─ HashMap.get(id) → Retrieve full product data
  └─ Return top 5 products
```

---

# FRONTEND DATA STRUCTURES

The frontend [advanced-data-structures.js](frontend/advanced-data-structures.js) implements JavaScript versions for client-side functionality:

## Frontend Implementations

### 1. **LRUCache** (Search Results Caching)
- Capacity: 100 entries
- Tracks hit/miss rates
- Used to cache expensive search results
- Methods: `get(key)`, `put(key, value)`, `getStats()`

### 2. **MaxHeap** (JavaScript)
- Priority queue for sorting products
- Supports custom priority functions
- Used for trending rankings

### 3. **SlidingWindow** (Time-Series Trending)
- 100-item window of recent views
- Tracks trending products over time
- Enables trend detection and analysis

### 4. **EnhancedTrie** (Client-side Autocomplete)
- Frequency-ranked suggestions
- Supports prefix search
- Provides autocomplete without backend calls

### 5. **ProductRecommendationGraph** (Client-side Recommendations)
- Builds similarity edges between products
- Threshold-based edge creation (0.3 similarity)
- Enables offline recommendation suggestions

### 6. **SegmentTree** (Range Query Support)
- Supports range min/max queries on products
- Used for price range analytics

---

## Summary Table

| Data Structure | Purpose | Time Complexity | Space | Location |
|---|---|---|---|---|
| **Trie** | Autocomplete, Fuzzy search | O(m) prefix, O(n) fuzzy | O(k*n) | backend/include/Trie.h |
| **AVL Tree** | Price/Rating filtering | O(log n + k) range | O(n) | backend/include/AVLTree.h |
| **HashMap** | Product lookup by ID | O(1) avg | O(n) | backend/include/HashMap.h |
| **Graph** | Co-purchase relationships | O(e) edges | O(n + e) | backend/include/Graph.h |
| **MaxHeap** | Top-K ranking | O(n log k) | O(k) | backend/include/MaxHeap.h |
| **TrendingQueue** | View frequency tracking | O(k) topK | O(c) fixed | backend/include/TrendingQueue.h |
| **FilterSet** | Set operations (AND/OR) | O(n*m) | O(k) results | backend/include/FilterSet.h |
| **DynamicArray** | Generic container | O(1) amortized push | O(n) | backend/include/Containers.h |

---

## Key Performance Features

1. **Multi-Index Strategy**: Different indexes for different query types (trie for keywords, AVL trees for ranges)
2. **Intersection-Based Filtering**: Uses FilterSet to combine multiple criteria efficiently
3. **Lazy Scoring**: Only scores final candidates with MaxHeap, not all products
4. **Frequency Tracking**: TrendingQueue provides real-time signals for ranking
5. **Graph-Based Recommendations**: Co-purchase graph learns from user behavior patterns
6. **Performance Instrumentation**: SearchResult includes per-phase timing data

---

## Data Flow Architecture

```
External Data (products.json)
  ↓
JsonLoader
  ↓
SearchEngine [Facade]
  ├─ Internal indexes:
  │  ├─ Trie (for keywords)
  │  ├─ AVL Trees (for ranges)
  │  ├─ HashMap (for lookups)
  │  ├─ Graph (for recommendations)
  │  ├─ IndexBuckets (for categories/brands)
  │  └─ TrendingQueue (for trending)
  │
  ├─ Public APIs:
  │  ├─ search()
  │  ├─ autocomplete()
  │  ├─ recommend()
  │  ├─ trending()
  │  └─ recordView()
  │
  └─ Frontend (JavaScript implementations for UI)
```

---

## Testing Coverage

The project includes comprehensive testing in [backend/src/main.cpp](backend/src/main.cpp):
- Empty search queries
- Non-existent products
- Long input strings
- Invalid filter combinations
- Out-of-stock items
- Invalid product IDs
- Extreme rating values
- Special characters handling
- Negative value handling
- Edge case robustness

---

## Conclusion

The ADS project demonstrates how 11 distinct data structures work together in an integrated e-commerce search system:
- **Search phase** uses Trie for fast keyword lookup
- **Filter phase** uses AVL Trees for range queries and FilterSet for combining criteria
- **Rank phase** uses MaxHeap to extract top results
- **Recommendation phase** uses Graph for co-purchase analysis
- **Trending phase** uses TrendingQueue for frequency tracking
- **Storage phase** uses HashMap for O(1) product access

This architecture showcases professional system design with clear separation of concerns, performance optimization, and practical data structure applications.
