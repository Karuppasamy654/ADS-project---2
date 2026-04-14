#pragma once
#include "Containers.h"

class TrendingQueue {
public:
    TrendingQueue(int capacity);
    void push(int productId);
    DynamicArray<int> topTrending(int k) const;
    int frequency(int productId) const;

private:
    DynamicArray<int> queue;
    DynamicArray<int> freqKey;
    DynamicArray<int> freqValue;
    int head;
    int tail;
    int currentSize;
    int capacity;
    void evictOldest();
    void increment(int productId);
    void decrement(int productId);
    int findFrequencyIndex(int productId) const;
};
