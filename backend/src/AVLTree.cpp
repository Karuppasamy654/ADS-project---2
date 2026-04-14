#include "AVLTree.h"
#include <algorithm>

AVLNode::AVLNode(const Product& p)
    : product(p), left(nullptr), right(nullptr), height(1) {
}

AVLTree::AVLTree(KeyType keyType)
    : root(nullptr), keyType(keyType) {
}

AVLTree::~AVLTree() {
    destroy(root);
}

void AVLTree::destroy(AVLNode* node) {
    if (!node) return;
    destroy(node->left);
    destroy(node->right);
    delete node;
}

int AVLTree::getHeight(AVLNode* node) const {
    return node ? node->height : 0;
}

int AVLTree::getBalance(AVLNode* node) const {
    return node ? getHeight(node->left) - getHeight(node->right) : 0;
}

AVLNode* AVLTree::rotateRight(AVLNode* y) {
    AVLNode* x = y->left;
    AVLNode* t2 = x->right;
    x->right = y;
    y->left = t2;
    y->height = 1 + std::max(getHeight(y->left), getHeight(y->right));
    x->height = 1 + std::max(getHeight(x->left), getHeight(x->right));
    return x;
}

AVLNode* AVLTree::rotateLeft(AVLNode* x) {
    AVLNode* y = x->right;
    AVLNode* t2 = y->left;
    y->left = x;
    x->right = t2;
    x->height = 1 + std::max(getHeight(x->left), getHeight(x->right));
    y->height = 1 + std::max(getHeight(y->left), getHeight(y->right));
    return y;
}

AVLNode* AVLTree::balance(AVLNode* node) {
    if (!node) return nullptr;
    node->height = 1 + std::max(getHeight(node->left), getHeight(node->right));
    int balance = getBalance(node);
    if (balance > 1 && getBalance(node->left) >= 0) {
        return rotateRight(node);
    }
    if (balance > 1 && getBalance(node->left) < 0) {
        node->left = rotateLeft(node->left);
        return rotateRight(node);
    }
    if (balance < -1 && getBalance(node->right) <= 0) {
        return rotateLeft(node);
    }
    if (balance < -1 && getBalance(node->right) > 0) {
        node->right = rotateRight(node->right);
        return rotateLeft(node);
    }
    return node;
}

double AVLTree::key(const Product& product) const {
    if (keyType == KeyType::Rating) {
        return product.rating;
    }
    return product.price;
}

AVLNode* AVLTree::insertNode(AVLNode* node, const Product& product) {
    if (!node) {
        return new AVLNode(product);
    }
    double currentKey = key(node->product);
    double newKey = key(product);
    if (newKey < currentKey) {
        node->left = insertNode(node->left, product);
    } else {
        node->right = insertNode(node->right, product);
    }
    return balance(node);
}

void AVLTree::insert(const Product& product) {
    root = insertNode(root, product);
}

DynamicArray<Product> AVLTree::rangeQuery(double low, double high) const {
    DynamicArray<Product> out;
    collectRange(root, low, high, out);
    return out;
}

void AVLTree::collectRange(AVLNode* node, double low, double high, DynamicArray<Product>& out) const {
    if (!node) return;
    double currentKey = key(node->product);
    if (currentKey > low) {
        collectRange(node->left, low, high, out);
    }
    if (currentKey >= low && currentKey <= high) {
        out.push_back(node->product);
    }
    if (currentKey < high) {
        collectRange(node->right, low, high, out);
    }
}
