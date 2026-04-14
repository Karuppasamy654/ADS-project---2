#include "HashMap.h"
#include <cstring>

HashEntry::HashEntry(int k, const Product& v)
    : key(k), value(v), next(nullptr) {
}

HashMap::HashMap(int bucketCount)
    : bucketCount(bucketCount) {
    buckets = DynamicArray<HashEntry*>();
    for (int i = 0; i < bucketCount; ++i) {
        buckets.push_back(nullptr);
    }
}

HashMap::~HashMap() {
    destroy();
}

void HashMap::destroy() {
    for (int i = 0; i < bucketCount; ++i) {
        HashEntry* entry = buckets[i];
        while (entry) {
            HashEntry* next = entry->next;
            delete entry;
            entry = next;
        }
    }
}

int HashMap::hash(int key) const {
    int hashValue = key ^ (key >> 16);
    if (hashValue < 0) {
        hashValue = -hashValue;
    }
    return hashValue % bucketCount;
}

void HashMap::put(int key, const Product& product) {
    int index = hash(key);
    HashEntry* entry = buckets[index];
    while (entry) {
        if (entry->key == key) {
            entry->value = product;
            return;
        }
        entry = entry->next;
    }
    HashEntry* newEntry = new HashEntry(key, product);
    newEntry->next = buckets[index];
    buckets[index] = newEntry;
}

bool HashMap::get(int key, Product& out) const {
    int index = hash(key);
    HashEntry* entry = buckets[index];
    while (entry) {
        if (entry->key == key) {
            out = entry->value;
            return true;
        }
        entry = entry->next;
    }
    return false;
}

DynamicArray<Product> HashMap::values() const {
    DynamicArray<Product> result;
    for (int i = 0; i < bucketCount; ++i) {
        HashEntry* entry = buckets[i];
        while (entry) {
            result.push_back(entry->value);
            entry = entry->next;
        }
    }
    return result;
}
