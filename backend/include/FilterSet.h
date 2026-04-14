#pragma once
#include "Containers.h"

class FilterSet {
public:
    FilterSet();
    DynamicArray<int> intersect(const DynamicArray<int>& a, const DynamicArray<int>& b) const;
    DynamicArray<int> unionSet(const DynamicArray<int>& a, const DynamicArray<int>& b) const;
};
