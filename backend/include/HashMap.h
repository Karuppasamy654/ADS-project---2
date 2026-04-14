#pragma once
#include "Product.h"
#include "Containers.h"

struct HashEntry {
    int key;
    Product value;
    HashEntry* next;
    HashEntry(int k, const Product& v);
};

class HashMap {
public:
    HashMap(int bucketCount = 128);
    ~HashMap();
    void put(int key, const Product& product);
    bool get(int key, Product& out) const;
    DynamicArray<Product> values() const;

private:
    DynamicArray<HashEntry*> buckets;
    int bucketCount;
    int hash(int key) const;
    void destroy();
};
