#pragma once
#include <string>

struct Product {
    int id;
    std::string name;
    double price;
    double rating;
    std::string category;
    std::string brand;
    int sales;
    int stock;
    double trendingScore;
};

struct SearchResult {
    Product product;
    std::string explanation;
    double score;
    // Performance timing in milliseconds
    double searchTimeMs;
    double filterTimeMs;
    double rankTimeMs;
    double totalTimeMs;
};
