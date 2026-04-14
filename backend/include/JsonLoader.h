#pragma once
#include "Product.h"
#include "Containers.h"
#include <string>

class JsonLoader {
public:
    static DynamicArray<Product> loadProducts(const std::string& path);
};
