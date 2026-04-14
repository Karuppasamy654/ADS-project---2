#include "TrendingQueue.h"

TrendingQueue::TrendingQueue(int capacity)
    : head(0), tail(0), currentSize(0), capacity(capacity) {
    queue = DynamicArray<int>();
    queue.push_back(0); // allocate at least one slot
    for (int i = 1; i < capacity; ++i) {
        queue.push_back(0);
    }
}

void TrendingQueue::increment(int productId) {
    int index = findFrequencyIndex(productId);
    if (index >= 0) {
        freqValue[index] += 1;
        return;
    }
    freqKey.push_back(productId);
    freqValue.push_back(1);
}

void TrendingQueue::decrement(int productId) {
    int index = findFrequencyIndex(productId);
    if (index < 0) {
        return;
    }
    if (freqValue[index] > 1) {
        freqValue[index] -= 1;
        return;
    }
    for (std::size_t i = index; i + 1 < freqKey.size(); ++i) {
        freqKey[i] = freqKey[i + 1];
        freqValue[i] = freqValue[i + 1];
    }
}

int TrendingQueue::findFrequencyIndex(int productId) const {
    for (std::size_t i = 0; i < freqKey.size(); ++i) {
        if (freqKey[i] == productId) {
            return static_cast<int>(i);
        }
    }
    return -1;
}

void TrendingQueue::evictOldest() {
    if (currentSize <= 0) {
        return;
    }
    int id = queue[head];
    decrement(id);
    head = (head + 1) % capacity;
    currentSize -= 1;
}

void TrendingQueue::push(int productId) {
    if (currentSize == capacity) {
        evictOldest();
    }
    queue[tail] = productId;
    tail = (tail + 1) % capacity;
    currentSize += 1;
    increment(productId);
}

DynamicArray<int> TrendingQueue::topTrending(int k) const {
    DynamicArray<int> sortedKeys;
    DynamicArray<int> sortedValues;
    for (std::size_t i = 0; i < freqKey.size(); ++i) {
        int value = freqValue[i];
        int key = freqKey[i];
        int pos = static_cast<int>(sortedValues.size());
        sortedValues.push_back(value);
        sortedKeys.push_back(key);
        for (int j = pos; j > 0; --j) {
            if (sortedValues[j] > sortedValues[j - 1]) {
                int tmpVal = sortedValues[j];
                sortedValues[j] = sortedValues[j - 1];
                sortedValues[j - 1] = tmpVal;
                int tmpKey = sortedKeys[j];
                sortedKeys[j] = sortedKeys[j - 1];
                sortedKeys[j - 1] = tmpKey;
            }
        }
    }
    DynamicArray<int> result;
    for (int i = 0; i < k && i < static_cast<int>(sortedKeys.size()); ++i) {
        result.push_back(sortedKeys[i]);
    }
    return result;
}

int TrendingQueue::frequency(int productId) const {
    int index = findFrequencyIndex(productId);
    if (index < 0) {
        return 0;
    }
    return freqValue[index];
}
