#pragma once
#include "Product.h"
#include "Containers.h"
#include <vector>

struct AVLNode {
    Product product;
    AVLNode* left;
    AVLNode* right;
    int height;
    AVLNode(const Product& p);
};

class AVLTree {
public:
    enum class KeyType {
        Price,
        Rating
    };

    AVLTree(KeyType keyType = KeyType::Price);
    ~AVLTree();
    void insert(const Product& product);
    DynamicArray<Product> rangeQuery(double low, double high) const;

private:
    AVLNode* root;
    KeyType keyType;
    AVLNode* insertNode(AVLNode* node, const Product& product);
    AVLNode* balance(AVLNode* node);
    AVLNode* rotateLeft(AVLNode* y);
    AVLNode* rotateRight(AVLNode* x);
    int getHeight(AVLNode* node) const;
    int getBalance(AVLNode* node) const;
    void collectRange(AVLNode* node, double low, double high, DynamicArray<Product>& out) const;
    void destroy(AVLNode* node);
    double key(const Product& product) const;
};
