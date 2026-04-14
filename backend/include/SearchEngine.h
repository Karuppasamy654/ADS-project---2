#pragma once
#include "Trie.h"
#include "AVLTree.h"
#include "MaxHeap.h"
#include "Graph.h"
#include "HashMap.h"
#include "FilterSet.h"
#include "TrendingQueue.h"
#include "Containers.h"
#include "Product.h"
#include <string>
#include <chrono>

struct IndexBucket {
    std::string key;
    DynamicArray<int> ids;
};

class SearchEngine {
public:
    SearchEngine();
    bool loadData(const std::string& productPath);
    void addRecommendationSession(const DynamicArray<int>& session);
    void recordView(int productId);
    DynamicArray<std::string> autocomplete(const std::string& prefix, int limit = 10) const;
    DynamicArray<SearchResult> search(const std::string& query,
                                 const std::string& category,
                                 const std::string& brand,
                                 double minPrice,
                                 double maxPrice,
                                 double minRating,
                                 int topK) const;
    DynamicArray<Product> recommend(int productId, int k) const;
    DynamicArray<Product> trending(int k) const;
    
    // Visualization data export methods
    std::string getTrieVisualizationData() const;
    std::string getGraphVisualizationData() const;
    std::string getHeapVisualizationData(int k) const;

private:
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

    void indexProduct(const Product& product);
    const DynamicArray<int> findIndex(const DynamicArray<IndexBucket>& index, const std::string& key) const;
    DynamicArray<int> keywordSearch(const std::string& query) const;
    static std::string normalize(const std::string& value);
};
