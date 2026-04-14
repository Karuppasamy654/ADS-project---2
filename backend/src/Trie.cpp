#include "Trie.h"
#include <cctype>

TrieNode::TrieNode()
    : isEnd(false) {
    for (int i = 0; i < 26; ++i) {
        children[i] = nullptr;
    }
}

Trie::Trie() {
    root = new TrieNode();
}

Trie::~Trie() {
    destroy(root);
}

void Trie::destroy(TrieNode* node) {
    if (!node) return;
    for (int i = 0; i < 26; ++i) {
        destroy(node->children[i]);
    }
    delete node;
}

int indexForChar(char ch) {
    ch = static_cast<char>(std::tolower(static_cast<unsigned char>(ch)));
    if (ch < 'a' || ch > 'z') {
        return -1;
    }
    return ch - 'a';
}

void Trie::insert(const std::string& word, int productId) {
    TrieNode* node = root;
    for (char raw : word) {
        int idx = indexForChar(raw);
        if (idx < 0) {
            continue;
        }
        if (!node->children[idx]) {
            node->children[idx] = new TrieNode();
        }
        node = node->children[idx];
        node->productIds.push_back(productId);
    }
    node->isEnd = true;
}

DynamicArray<int> Trie::lookupIds(const std::string& prefix) const {
    DynamicArray<int> result;
    TrieNode* node = root;
    for (char raw : prefix) {
        int idx = indexForChar(raw);
        if (idx < 0) {
            continue;
        }
        if (!node->children[idx]) {
            return result;
        }
        node = node->children[idx];
    }
    for (std::size_t i = 0; i < node->productIds.size(); ++i) {
        result.push_back(node->productIds[i]);
    }
    return result;
}

DynamicArray<std::string> Trie::suggest(const std::string& prefix, int limit) const {
    DynamicArray<std::string> results;
    TrieNode* node = root;
    std::string cleaned;
    for (char raw : prefix) {
        int idx = indexForChar(raw);
        if (idx < 0) {
            continue;
        }
        cleaned.push_back(static_cast<char>('a' + idx));
        if (!node->children[idx]) {
            return results;
        }
        node = node->children[idx];
    }
    std::string path = cleaned;
    collect(node, path, results, limit);
    return results;
}

DynamicArray<int> Trie::lookupIdsFuzzy(const std::string& query, int maxDistance) const {
    DynamicArray<int> results;
    TrieNode* node = root;
    std::string cleaned;
    for (char raw : query) {
        int idx = indexForChar(raw);
        if (idx < 0) {
            continue;
        }
        cleaned.push_back(static_cast<char>('a' + idx));
    }
    if (cleaned.empty()) {
        return results;
    }
    lookupFuzzyRecursive(root, cleaned, 0, 0, maxDistance, results);
    return results;
}

void Trie::lookupFuzzyRecursive(TrieNode* node, const std::string& query, int pos, int edits, int maxDistance, DynamicArray<int>& results) const {
    if (!node || edits > maxDistance) {
        return;
    }
    if (pos == static_cast<int>(query.size())) {
        collectIds(node, results);
        return;
    }

    // Deletion: skip a character in query
    lookupFuzzyRecursive(node, query, pos + 1, edits + 1, maxDistance, results);

    for (int i = 0; i < 26; ++i) {
        TrieNode* child = node->children[i];
        if (!child) {
            continue;
        }
        char letter = static_cast<char>('a' + i);
        if (letter == query[pos]) {
            // Exact match
            lookupFuzzyRecursive(child, query, pos + 1, edits, maxDistance, results);
        } else {
            // Substitution
            lookupFuzzyRecursive(child, query, pos + 1, edits + 1, maxDistance, results);
        }
        // Insertion: advance into trie without consuming query character
        lookupFuzzyRecursive(child, query, pos, edits + 1, maxDistance, results);
    }
}

void Trie::collectIds(TrieNode* node, DynamicArray<int>& results) const {
    if (!node) {
        return;
    }
    for (std::size_t i = 0; i < node->productIds.size(); ++i) {
        int id = node->productIds[i];
        bool found = false;
        for (std::size_t j = 0; j < results.size(); ++j) {
            if (results[j] == id) {
                found = true;
                break;
            }
        }
        if (!found) {
            results.push_back(id);
        }
    }
    for (int i = 0; i < 26; ++i) {
        if (node->children[i]) {
            collectIds(node->children[i], results);
        }
    }
}

void Trie::collect(TrieNode* node, std::string& path, DynamicArray<std::string>& results, int limit) const {
    if (!node || static_cast<int>(results.size()) >= limit) {
        return;
    }
    if (node->isEnd) {
        results.push_back(path);
    }
    for (int i = 0; i < 26; ++i) {
        if (node->children[i]) {
            path.push_back(static_cast<char>('a' + i));
            collect(node->children[i], path, results, limit);
            path.pop_back();
        }
    }
}
