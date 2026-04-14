#pragma once
#include <string>
#include "Containers.h"

struct TrieNode {
    bool isEnd;
    TrieNode* children[26];
    DynamicArray<int> productIds;

    TrieNode();
};

class Trie {
public:
    Trie();
    ~Trie();
    void insert(const std::string& word, int productId);
    DynamicArray<std::string> suggest(const std::string& prefix, int limit = 10) const;
    DynamicArray<int> lookupIds(const std::string& prefix) const;
    DynamicArray<int> lookupIdsFuzzy(const std::string& query, int maxDistance = 2) const;

private:
    TrieNode* root;
    void collect(TrieNode* node, std::string& path, DynamicArray<std::string>& results, int limit) const;
    void collectIds(TrieNode* node, DynamicArray<int>& results) const;
    void lookupFuzzyRecursive(TrieNode* node, const std::string& query, int pos, int edits, int maxDistance, DynamicArray<int>& results) const;
    void destroy(TrieNode* node);
};
