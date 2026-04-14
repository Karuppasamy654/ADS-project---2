#include "MaxHeap.h"

MaxHeap::MaxHeap() {
}

bool MaxHeap::compare(const Product& a, const Product& b) const {
    double scoreA = (a.rating * 2.0) + (a.sales * 1.5) - (a.price * 0.3) + a.trendingScore;
    double scoreB = (b.rating * 2.0) + (b.sales * 1.5) - (b.price * 0.3) + b.trendingScore;
    return scoreA > scoreB;
}

void MaxHeap::siftUp(int index) {
    while (index > 0) {
        int parent = (index - 1) / 2;
        if (compare(heap[index], heap[parent])) {
            Product temp = heap[parent];
            heap[parent] = heap[index];
            heap[index] = temp;
            index = parent;
            continue;
        }
        break;
    }
}

void MaxHeap::siftDown(int index) {
    int n = static_cast<int>(heap.size());
    while (true) {
        int left = 2 * index + 1;
        int right = 2 * index + 2;
        int best = index;
        if (left < n && compare(heap[left], heap[best])) {
            best = left;
        }
        if (right < n && compare(heap[right], heap[best])) {
            best = right;
        }
        if (best == index) break;
        Product temp = heap[index];
        heap[index] = heap[best];
        heap[best] = temp;
        index = best;
    }
}

void MaxHeap::push(const Product& product) {
    heap.push_back(product);
    siftUp(static_cast<int>(heap.size()) - 1);
}

Product MaxHeap::top() const {
    if (empty()) {
        throw "Heap is empty";
    }
    return heap[0];
}

void MaxHeap::pop() {
    if (empty()) {
        return;
    }
    int n = static_cast<int>(heap.size());
    heap[0] = heap[n - 1];
    heap.pop_back();
    if (!empty()) {
        siftDown(0);
    }
}

bool MaxHeap::empty() const {
    return heap.size() == 0;
}

DynamicArray<Product> MaxHeap::topK(int k) {
    DynamicArray<Product> result;
    int count = 0;
    DynamicArray<Product> copy;
    for (std::size_t i = 0; i < heap.size(); ++i) {
        copy.push_back(heap[i]);
    }
    while (!empty() && count < k) {
        result.push_back(top());
        pop();
        count++;
    }
    heap = copy;
    return result;
}
