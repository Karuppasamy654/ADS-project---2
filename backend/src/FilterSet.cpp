#include "FilterSet.h"

FilterSet::FilterSet() {
}

DynamicArray<int> FilterSet::intersect(const DynamicArray<int>& a, const DynamicArray<int>& b) const {
    DynamicArray<int> result;
    for (std::size_t i = 0; i < a.size(); ++i) {
        int value = a[i];
        for (std::size_t j = 0; j < b.size(); ++j) {
            if (value == b[j]) {
                bool found = false;
                for (std::size_t k = 0; k < result.size(); ++k) {
                    if (result[k] == value) {
                        found = true;
                        break;
                    }
                }
                if (!found) {
                    result.push_back(value);
                }
                break;
            }
        }
    }
    return result;
}

DynamicArray<int> FilterSet::unionSet(const DynamicArray<int>& a, const DynamicArray<int>& b) const {
    DynamicArray<int> result;
    for (std::size_t i = 0; i < a.size(); ++i) {
        result.push_back(a[i]);
    }
    for (std::size_t j = 0; j < b.size(); ++j) {
        int value = b[j];
        bool found = false;
        for (std::size_t k = 0; k < result.size(); ++k) {
            if (result[k] == value) {
                found = true;
                break;
            }
        }
        if (!found) {
            result.push_back(value);
        }
    }
    return result;
}
