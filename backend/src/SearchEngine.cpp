#include "SearchEngine.h"
#include "JsonLoader.h"
#include <cctype>
#include <cmath>

static std::string lowercase(const std::string& value) {
    std::string result;
    for (char ch : value) {
        result.push_back(static_cast<char>(std::tolower(static_cast<unsigned char>(ch))));
    }
    return result;
}

static DynamicArray<std::string> tokenizeWords(const std::string& value) {
    DynamicArray<std::string> tokens;
    std::string current;
    for (char ch : value) {
        if (std::isalnum(static_cast<unsigned char>(ch))) {
            current.push_back(static_cast<char>(std::tolower(static_cast<unsigned char>(ch))));
        } else {
            if (!current.empty()) {
                tokens.push_back(current);
                current.clear();
            }
        }
    }
    if (!current.empty()) {
        tokens.push_back(current);
    }
    return tokens;
}

SearchEngine::SearchEngine()
    : priceTree(AVLTree::KeyType::Price),
      ratingTree(AVLTree::KeyType::Rating),
      productsById(256),
      trendingQueue(50) {
}

bool SearchEngine::loadData(const std::string& productPath) {
    products = JsonLoader::loadProducts(productPath);
    if (products.size() == 0) {
        return false;
    }
    for (std::size_t i = 0; i < products.size(); ++i) {
        const Product& product = products[i];
        productsById.put(product.id, product);
        indexProduct(product);
        priceTree.insert(product);
        ratingTree.insert(product);
    }
    return true;
}

void SearchEngine::indexProduct(const Product& product) {
    std::string normalizedName = normalize(product.name);
    trie.insert(normalizedName, product.id);
    auto addToIndex = [&](DynamicArray<IndexBucket>& index, const std::string& key) {
        for (std::size_t i = 0; i < index.size(); ++i) {
            if (index[i].key == key) {
                index[i].ids.push_back(product.id);
                return;
            }
        }
        IndexBucket bucket;
        bucket.key = key;
        bucket.ids.push_back(product.id);
        index.push_back(bucket);
    };
    addToIndex(categoryIndex, normalize(product.category));
    addToIndex(brandIndex, normalize(product.brand));
    DynamicArray<std::string> tokens = tokenizeWords(normalizedName);
    for (std::size_t i = 0; i < tokens.size(); ++i) {
        addToIndex(wordIndex, tokens[i]);
    }
}

DynamicArray<std::string> SearchEngine::autocomplete(const std::string& prefix, int limit) const {
    std::string normalized = normalize(prefix);
    
    // First try prefix matching
    DynamicArray<std::string> results = trie.suggest(normalized, limit);
    
    // If no results found, try fuzzy search with adaptive distance
    if (results.size() == 0 && normalized.length() > 0) {
        int maxDistance = (normalized.length() < 3) ? 1 : (normalized.length() < 5) ? 2 : 3;
        DynamicArray<int> fuzzyIds = trie.lookupIdsFuzzy(normalized, maxDistance);
        DynamicArray<std::string> fuzzyResults;
        DynamicArray<int> seenIds;  // Track IDs to avoid duplicates
        
        for (std::size_t i = 0; i < fuzzyIds.size() && fuzzyResults.size() < static_cast<std::size_t>(limit); ++i) {
            int productId = fuzzyIds[i];
            
            // Check if already added
            bool alreadyAdded = false;
            for (std::size_t j = 0; j < seenIds.size(); ++j) {
                if (seenIds[j] == productId) {
                    alreadyAdded = true;
                    break;
                }
            }
            if (alreadyAdded) continue;
            
            Product product;
            if (productsById.get(productId, product)) {
                fuzzyResults.push_back(product.name);
                seenIds.push_back(productId);
            }
        }
        
        if (fuzzyResults.size() > 0) {
            return fuzzyResults;
        }
    }
    
    return results;
}

const DynamicArray<int> SearchEngine::findIndex(const DynamicArray<IndexBucket>& index,
                                               const std::string& key) const {
    for (std::size_t i = 0; i < index.size(); ++i) {
        if (index[i].key == key) {
            return index[i].ids;
        }
    }
    return DynamicArray<int>();
}

DynamicArray<int> SearchEngine::keywordSearch(const std::string& query) const {
    DynamicArray<std::string> terms = tokenizeWords(normalize(query));
    DynamicArray<int> result;
    if (terms.size() == 0) {
        return result;
    }
    for (std::size_t i = 0; i < terms.size(); ++i) {
        DynamicArray<int> ids = findIndex(wordIndex, terms[i]);
        if (i == 0) {
            result = ids;
        } else {
            result = filterSet.intersect(result, ids);
        }
    }
    return result;
}

DynamicArray<SearchResult> SearchEngine::search(const std::string& query,
                                           const std::string& category,
                                           const std::string& brand,
                                           double minPrice,
                                           double maxPrice,
                                           double minRating,
                                           int topK) const {
    auto totalStart = std::chrono::high_resolution_clock::now();

    DynamicArray<SearchResult> result;
    DynamicArray<int> candidateIds;

    // Phase 1: Search (Trie operations)
    auto searchStart = std::chrono::high_resolution_clock::now();
    if (!query.empty()) {
        candidateIds = keywordSearch(query);
        if (candidateIds.size() == 0) {
            candidateIds = trie.lookupIds(normalize(query));
        }
        if (candidateIds.size() == 0) {
            candidateIds = trie.lookupIdsFuzzy(normalize(query), 2);
        }
    } else {
        for (std::size_t i = 0; i < products.size(); ++i) {
            candidateIds.push_back(products[i].id);
        }
    }
    auto searchEnd = std::chrono::high_resolution_clock::now();
    double searchTimeMs = std::chrono::duration<double, std::milli>(searchEnd - searchStart).count();

    // Phase 2: Filtering (AVL Tree and Set operations)
    auto filterStart = std::chrono::high_resolution_clock::now();
    if (!category.empty()) {
        DynamicArray<int> categoryIds = findIndex(categoryIndex, normalize(category));
        candidateIds = filterSet.intersect(candidateIds, categoryIds);
    }
    if (!brand.empty()) {
        DynamicArray<int> brandIds = findIndex(brandIndex, normalize(brand));
        candidateIds = filterSet.intersect(candidateIds, brandIds);
    }
    DynamicArray<Product> priceMatches = priceTree.rangeQuery(minPrice, maxPrice);
    DynamicArray<int> priceIds;
    for (std::size_t i = 0; i < priceMatches.size(); ++i) {
        priceIds.push_back(priceMatches[i].id);
    }
    DynamicArray<Product> ratingMatches = ratingTree.rangeQuery(minRating, 5.0);
    DynamicArray<int> ratingIds;
    for (std::size_t i = 0; i < ratingMatches.size(); ++i) {
        ratingIds.push_back(ratingMatches[i].id);
    }
    candidateIds = filterSet.intersect(candidateIds, priceIds);
    candidateIds = filterSet.intersect(candidateIds, ratingIds);
    auto filterEnd = std::chrono::high_resolution_clock::now();
    double filterTimeMs = std::chrono::duration<double, std::milli>(filterEnd - filterStart).count();

    // Phase 3: Ranking (Heap operations)
    auto rankStart = std::chrono::high_resolution_clock::now();
    MaxHeap heap;
    for (std::size_t i = 0; i < candidateIds.size(); ++i) {
        Product candidate;
        if (productsById.get(candidateIds[i], candidate) && candidate.rating >= minRating) {
            Product candidateWithTrending = candidate;
            candidateWithTrending.trendingScore = static_cast<double>(trendingQueue.frequency(candidate.id));
            heap.push(candidateWithTrending);
        }
    }
    DynamicArray<Product> topProducts = heap.topK(topK);
    auto rankEnd = std::chrono::high_resolution_clock::now();
    double rankTimeMs = std::chrono::duration<double, std::milli>(rankEnd - rankStart).count();
    
    // Convert to SearchResult with explanations
    for (std::size_t i = 0; i < topProducts.size(); ++i) {
        const Product& product = topProducts[i];
        double ratingContrib = product.rating * 2.0;
        double salesContrib = static_cast<double>(product.sales) * 1.5;
        double pricePenalty = product.price * 0.3;
        double trendingContrib = product.trendingScore;
        double totalScore = ratingContrib + salesContrib - pricePenalty + trendingContrib;
        
        std::string explanation = "This product ranks high due to ";
        DynamicArray<std::string> reasons;
        
        if (product.rating >= 4.5) {
            reasons.push_back("excellent rating (" + std::to_string(product.rating).substr(0, 3) + ")");
        } else if (product.rating >= 4.0) {
            reasons.push_back("good rating (" + std::to_string(product.rating).substr(0, 3) + ")");
        }
        
        if (product.sales >= 1000) {
            reasons.push_back("strong sales (" + std::to_string(product.sales) + "+)");
        } else if (product.sales >= 500) {
            reasons.push_back("moderate sales (" + std::to_string(product.sales) + ")");
        }
        
        if (pricePenalty > 50) {
            reasons.push_back("reasonable pricing");
        }
        
        if (trendingContrib > 5) {
            reasons.push_back("trending popularity");
        }
        
        if (reasons.size() == 0) {
            explanation += "balanced overall performance.";
        } else {
            for (std::size_t j = 0; j < reasons.size(); ++j) {
                if (j > 0) {
                    if (j == reasons.size() - 1) {
                        explanation += " and ";
                    } else {
                        explanation += ", ";
                    }
                }
                explanation += reasons[j];
            }
            explanation += ".";
        }
        
        SearchResult searchResult;
        searchResult.product = product;
        searchResult.explanation = explanation;
        searchResult.score = totalScore;
        searchResult.searchTimeMs = searchTimeMs;
        searchResult.filterTimeMs = filterTimeMs;
        searchResult.rankTimeMs = rankTimeMs;
        searchResult.totalTimeMs = searchTimeMs + filterTimeMs + rankTimeMs;
        result.push_back(searchResult);
    }

    auto totalEnd = std::chrono::high_resolution_clock::now();
    double actualTotalTimeMs = std::chrono::duration<double, std::milli>(totalEnd - totalStart).count();

    // Update total time to be accurate
    for (size_t i = 0; i < result.size(); ++i) {
        result[i].totalTimeMs = actualTotalTimeMs;
    }

    return result;
}

DynamicArray<Product> SearchEngine::recommend(int productId, int k) const {
    DynamicArray<Product> result;
    Product baseProduct;
    if (!productsById.get(productId, baseProduct)) {
        return result;
    }

    // Expand search: Get graph-related products + same category + similar price range
    DynamicArray<Edge> graphEdges = recommendationsGraph.topRelatedEdges(productId, k * 4);
    DynamicArray<int> candidateIds;
    
    // Add graph-related products
    for (std::size_t i = 0; i < graphEdges.size(); ++i) {
        candidateIds.push_back(graphEdges[i].targetId);
    }

    // Add same-category products
    DynamicArray<int> sameCategoryIds = findIndex(categoryIndex, normalize(baseProduct.category));
    for (std::size_t i = 0; i < sameCategoryIds.size(); ++i) {
        if (sameCategoryIds[i] != productId) {
            candidateIds.push_back(sameCategoryIds[i]);
        }
    }

    // Add products in similar price range (±30% of base price)
    double priceRange = baseProduct.price * 0.3;
    double minPrice = baseProduct.price - priceRange;
    double maxPrice = baseProduct.price + priceRange;
    if (minPrice < 0) minPrice = 0;
    
    for (std::size_t i = 0; i < products.size(); ++i) {
        if (products[i].id != productId && 
            products[i].price >= minPrice && 
            products[i].price <= maxPrice) {
            candidateIds.push_back(products[i].id);
        }
    }

    // Remove duplicates
    DynamicArray<int> uniqueIds;
    for (std::size_t i = 0; i < candidateIds.size(); ++i) {
        int id = candidateIds[i];
        bool found = false;
        for (std::size_t j = 0; j < uniqueIds.size(); ++j) {
            if (uniqueIds[j] == id) {
                found = true;
                break;
            }
        }
        if (!found) {
            uniqueIds.push_back(id);
        }
    }

    struct ScoredProduct {
        Product product;
        double score;
    };

    // Calculate weighted scores for each candidate
    DynamicArray<ScoredProduct> scored;
    for (std::size_t i = 0; i < uniqueIds.size(); ++i) {
        Product candidate;
        if (!productsById.get(uniqueIds[i], candidate)) {
            continue;
        }

        // ========== SCORING LOGIC ==========
        // Combines three factors with scientific weights:
        
        // 1. GRAPH RELATIONSHIP SCORE (Weight: 0.35)
        // Measures co-purchase/user behavior relationships
        // Higher edge weight = users who bought base product also bought this one
        double graphScore = 0.0;
        for (std::size_t j = 0; j < graphEdges.size(); ++j) {
            if (graphEdges[j].targetId == candidate.id) {
                graphScore = graphEdges[j].weight;  // Normalized [0, 1]
                break;
            }
        }
        double graphComponent = graphScore * 0.35;

        // 2. CATEGORY SIMILARITY SCORE (Weight: 0.25)
        // Products in same category are more likely to complement each other
        double categoryScore = (candidate.category == baseProduct.category) ? 1.0 : 0.0;
        double categoryComponent = categoryScore * 0.25;

        // 3. PRICE SIMILARITY SCORE (Weight: 0.20)
        // Users interested in products at similar price points
        // Gaussian-like decay: max score when price matches, decreases with distance
        double priceDiff = std::abs(candidate.price - baseProduct.price);
        double priceDecay = baseProduct.price * 0.3;  // ±30% price range
        double priceScore = (priceDiff <= priceDecay) 
            ? 1.0 - (priceDiff / priceDecay) * 0.5  // Range [0.5, 1.0]
            : 0.0;
        double priceComponent = priceScore * 0.20;

        // 4. RATING & POPULARITY SCORE (Weight: 0.20)
        // High-quality, trending products are good recommendations
        double qualityScore = (candidate.rating / 5.0);  // Normalize rating to [0, 1]
        double popularityBonus = std::min(1.0, static_cast<double>(candidate.sales) / 1000.0);  // Cap at 1.0
        double qualityComponent = ((qualityScore + popularityBonus) / 2.0) * 0.20;

        // FINAL WEIGHTED SCORE
        double finalScore = graphComponent + categoryComponent + priceComponent + qualityComponent;

        ScoredProduct entry;
        entry.product = candidate;
        entry.score = finalScore;
        scored.push_back(entry);
    }

    // Sort by score (descending)
    for (std::size_t i = 0; i < scored.size(); ++i) {
        for (std::size_t j = i + 1; j < scored.size(); ++j) {
            if (scored[j].score > scored[i].score) {
                ScoredProduct temp = scored[i];
                scored[i] = scored[j];
                scored[j] = temp;
            }
        }
    }

    // Return top k recommendations (typically 3)
    int limit = k < 3 ? k : 3;  // Cap at 3 recommendations for focused results
    for (int i = 0; i < limit && i < static_cast<int>(scored.size()); ++i) {
        result.push_back(scored[i].product);
    }
    return result;
}

DynamicArray<Product> SearchEngine::trending(int k) const {
    DynamicArray<Product> result;
    DynamicArray<int> topIds = trendingQueue.topTrending(k);
    for (std::size_t i = 0; i < topIds.size(); ++i) {
        Product product;
        if (productsById.get(topIds[i], product)) {
            result.push_back(product);
        }
    }
    return result;
}

void SearchEngine::recordView(int productId) {
    trendingQueue.push(productId);
}

void SearchEngine::addRecommendationSession(const DynamicArray<int>& session) {
    for (std::size_t i = 0; i < session.size(); ++i) {
        for (std::size_t j = i + 1; j < session.size(); ++j) {
            recommendationsGraph.addEdge(session[i], session[j], 1.0);
            recommendationsGraph.addEdge(session[j], session[i], 1.0);
        }
    }
}

// Visualization data export methods
std::string SearchEngine::getTrieVisualizationData() const {
    std::string json = "{";
    json += "\"type\":\"trie\",";
    json += "\"nodes\":[";
    
    // Get some sample words from the trie for visualization
    DynamicArray<std::string> sampleWords;
    for (std::size_t i = 0; i < products.size() && sampleWords.size() < 10; ++i) {
        std::string normalized = normalize(products[i].name);
        if (normalized.length() >= 3) {
            sampleWords.push_back(normalized.substr(0, 3)); // First 3 chars
        }
    }
    
    // For simplicity, create a basic tree structure
    json += "{\"id\":\"root\",\"label\":\"\",\"level\":0}";
    for (std::size_t i = 0; i < sampleWords.size(); ++i) {
        for (std::size_t j = 0; j < sampleWords[i].length(); ++j) {
            json += ",{\"id\":\"" + sampleWords[i].substr(0, j+1) + "\",\"label\":\"" + 
                    std::string(1, sampleWords[i][j]) + "\",\"level\":" + std::to_string(j+1) + 
                    ",\"parent\":\"" + (j == 0 ? "root" : sampleWords[i].substr(0, j)) + "\"}";
        }
    }
    
    json += "],\"edges\":[";
    bool firstEdge = true;
    for (std::size_t i = 0; i < sampleWords.size(); ++i) {
        for (std::size_t j = 0; j < sampleWords[i].length(); ++j) {
            if (!firstEdge) json += ",";
            json += "{\"from\":\"" + (j == 0 ? "root" : sampleWords[i].substr(0, j)) + 
                    "\",\"to\":\"" + sampleWords[i].substr(0, j+1) + "\"}";
            firstEdge = false;
        }
    }
    
    json += "]}";
    return json;
}

std::string SearchEngine::getGraphVisualizationData() const {
    std::string json = "{";
    json += "\"type\":\"graph\",";
    json += "\"nodes\":[";
    
    // Get top 10 products for visualization
    for (std::size_t i = 0; i < products.size() && i < 10; ++i) {
        if (i > 0) json += ",";
        json += "{\"id\":" + std::to_string(products[i].id) + 
                ",\"label\":\"" + products[i].name.substr(0, 15) + 
                (products[i].name.length() > 15 ? "..." : "") + "\"}";
    }
    
    json += "],\"edges\":[";
    
    // Get some edges for visualization
    bool first = true;
    for (std::size_t i = 0; i < products.size() && i < 5; ++i) {
        DynamicArray<Edge> edges = recommendationsGraph.topRelatedEdges(products[i].id, 2);
        for (std::size_t j = 0; j < edges.size(); ++j) {
            if (!first) json += ",";
            first = false;
            json += "{\"from\":" + std::to_string(products[i].id) + 
                    ",\"to\":" + std::to_string(edges[j].targetId) + 
                    ",\"weight\":" + std::to_string(edges[j].weight).substr(0, 4) + "}";
        }
    }
    
    json += "]}";
    return json;
}

std::string SearchEngine::getHeapVisualizationData(int k) const {
    std::string json = "{";
    json += "\"type\":\"heap\",";
    json += "\"nodes\":[";
    
    // Get top K products as they would appear in heap
    DynamicArray<SearchResult> results = search("", "", "", 0, 1000000, 0, k);
    
    for (std::size_t i = 0; i < results.size(); ++i) {
        if (i > 0) json += ",";
        double score = (results[i].product.rating * 2.0) + (results[i].product.sales * 1.5) - 
                      (results[i].product.price * 0.3) + results[i].product.trendingScore;
        json += "{\"id\":" + std::to_string(results[i].product.id) + 
                ",\"label\":\"" + results[i].product.name.substr(0, 12) + 
                (results[i].product.name.length() > 12 ? "..." : "") + 
                "\",\"score\":" + std::to_string(score).substr(0, 5) + 
                ",\"level\":" + std::to_string(static_cast<int>(i == 0 ? 0 : (i < 3 ? 1 : (i < 7 ? 2 : 3)))) + "}";
    }
    
    json += "]}";
    return json;
}

std::string SearchEngine::normalize(const std::string& value) {
    std::string result;
    for (char ch : value) {
        if (std::isalnum(static_cast<unsigned char>(ch))) {
            result.push_back(static_cast<char>(std::tolower(static_cast<unsigned char>(ch))));
        } else if (std::isspace(static_cast<unsigned char>(ch))) {
            result.push_back(' ');
        }
    }
    return result;
}
