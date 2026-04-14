#pragma once
#include <cstddef>
#include <stdexcept>

template <typename T>
class DynamicArray {
public:
    DynamicArray()
        : data(nullptr), capacity(0), count(0) {
    }

    DynamicArray(const DynamicArray& other)
        : data(nullptr), capacity(0), count(0) {
        ensureCapacity(other.count);
        for (std::size_t i = 0; i < other.count; ++i) {
            data[i] = other.data[i];
        }
        count = other.count;
    }

    DynamicArray& operator=(const DynamicArray& other) {
        if (this == &other) {
            return *this;
        }
        delete[] data;
        data = nullptr;
        capacity = 0;
        count = 0;
        ensureCapacity(other.count);
        for (std::size_t i = 0; i < other.count; ++i) {
            data[i] = other.data[i];
        }
        count = other.count;
        return *this;
    }

    ~DynamicArray() {
        delete[] data;
    }

    void push_back(const T& value) {
        ensureCapacity(count + 1);
        data[count++] = value;
    }

    void pop_back() {
        if (count > 0) {
            --count;
        }
    }

    T& operator[](std::size_t index) {
        if (index >= count) {
            throw std::out_of_range("DynamicArray index out of range");
        }
        return data[index];
    }

    const T& operator[](std::size_t index) const {
        if (index >= count) {
            throw std::out_of_range("DynamicArray index out of range");
        }
        return data[index];
    }

    std::size_t size() const {
        return count;
    }

    void clear() {
        count = 0;
    }

private:
    T* data;
    std::size_t capacity;
    std::size_t count;

    void ensureCapacity(std::size_t required) {
        if (required <= capacity) {
            return;
        }
        std::size_t newCapacity = capacity == 0 ? 4 : capacity * 2;
        while (newCapacity < required) {
            newCapacity *= 2;
        }
        T* newData = new T[newCapacity];
        for (std::size_t i = 0; i < count; ++i) {
            newData[i] = data[i];
        }
        delete[] data;
        data = newData;
        capacity = newCapacity;
    }
};
