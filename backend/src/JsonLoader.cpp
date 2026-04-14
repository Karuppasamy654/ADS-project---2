#include "JsonLoader.h"
#include <fstream>
#include <sstream>
#include <algorithm>
#include <cctype>

static std::string trim(const std::string& value) {
    size_t start = 0;
    while (start < value.size() && std::isspace(static_cast<unsigned char>(value[start]))) {
        ++start;
    }
    size_t end = value.size();
    while (end > start && std::isspace(static_cast<unsigned char>(value[end - 1]))) {
        --end;
    }
    return value.substr(start, end - start);
}

static std::string stripQuotes(const std::string& token) {
    std::string result;
    for (char ch : token) {
        if (ch != '"' && ch != '\r' && ch != '\n' && ch != '\t') {
            result.push_back(ch);
        }
    }
    return result;
}

DynamicArray<Product> JsonLoader::loadProducts(const std::string& path) {
    DynamicArray<Product> products;
    std::ifstream file(path);
    if (!file.is_open()) {
        return products;
    }
    std::string content;
    std::string line;
    while (std::getline(file, line)) {
        content += line;
    }
    file.close();
    size_t pos = 0;
    while (pos < content.size()) {
        pos = content.find('{', pos);
        if (pos == std::string::npos) {
            break;
        }
        size_t end = content.find('}', pos);
        if (end == std::string::npos) {
            break;
        }
        std::string block = content.substr(pos + 1, end - pos - 1);
        Product product{};
        std::stringstream stream(block);
        std::string pair;
        while (std::getline(stream, pair, ',')) {
            size_t colon = pair.find(':');
            if (colon == std::string::npos) {
                continue;
            }
            std::string key = trim(pair.substr(0, colon));
            std::string value = trim(pair.substr(colon + 1));
            if (key == "\"id\"") {
                product.id = std::stoi(value);
            } else if (key == "\"name\"") {
                product.name = stripQuotes(value);
            } else if (key == "\"price\"") {
                product.price = std::stod(value);
            } else if (key == "\"rating\"") {
                product.rating = std::stod(value);
            } else if (key == "\"category\"") {
                product.category = stripQuotes(value);
            } else if (key == "\"brand\"") {
                product.brand = stripQuotes(value);
            } else if (key == "\"sales\"") {
                product.sales = std::stoi(value);
            } else if (key == "\"stock\"") {
                product.stock = std::stoi(value);
            } else if (key == "\"trendingScore\"") {
                product.trendingScore = std::stod(value);
            }
        }
        products.push_back(product);
        pos = end + 1;
    }
    return products;
}
