#pragma once
#include "Product.h"
#include "Containers.h"

class MaxHeap {
public:
    MaxHeap();
    void push(const Product& product);
    Product top() const;
    void pop();
    bool empty() const;
    DynamicArray<Product> topK(int k);

private:
    DynamicArray<Product> heap;
    void siftUp(int index);
    void siftDown(int index);
    bool compare(const Product& a, const Product& b) const;
};
