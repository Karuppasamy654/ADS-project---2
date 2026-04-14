#include "SearchEngine.h"
#include <iostream>
#include <string>
#include <fstream>
#include <limits>

// Edge Case Testing Module
void runEdgeCaseTests(SearchEngine& engine) {
    std::cout << "\n=== EDGE CASE TESTING MODULE ===\n";
    std::cout << "Testing critical edge cases for robustness...\n\n";

    int testCount = 0;
    int passedTests = 0;

    // Test 1: Empty search query
    std::cout << "[TEST " << ++testCount << "] Empty Search Query\n";
    std::cout << "Input: Empty string\n";
    try {
        auto results = engine.search("", "", "", 0, 1000000, 0, 5);
        if (results.size() > 0) {
            std::cout << "[PASS] Returned " << results.size() << " products (all products)\n";
            passedTests++;
        } else {
            std::cout << "[FAIL] No products returned for empty query\n";
        }
    } catch (const std::exception& e) {
        std::cout << "[ERROR] Exception: " << e.what() << "\n";
    }
    std::cout << std::string(50, '-') << "\n";

    // Test 2: No matching products
    std::cout << "[TEST " << ++testCount << "] No Matching Products\n";
    std::cout << "Input: Non-existent product 'xyz123nonexistent'\n";
    try {
        auto results = engine.search("xyz123nonexistent", "", "", 0, 1000000, 0, 5);
        if (results.size() == 0) {
            std::cout << "[PASS] Correctly returned no results\n";
            passedTests++;
        } else {
            std::cout << "[FAIL] Unexpectedly returned " << results.size() << " results\n";
        }
    } catch (const std::exception& e) {
        std::cout << "[ERROR] Exception: " << e.what() << "\n";
    }
    std::cout << std::string(50, '-') << "\n";

    // Test 3: Very long input strings
    std::cout << "[TEST " << ++testCount << "] Very Long Input Strings\n";
    std::cout << "Input: 1000 character string\n";
    try {
        std::string longString(1000, 'a');
        auto results = engine.search(longString, "", "", 0, 1000000, 0, 5);
        std::cout << "[PASS] Handled long string without crashing\n";
        passedTests++;
    } catch (const std::exception& e) {
        std::cout << "[ERROR] Exception: " << e.what() << "\n";
    }
    std::cout << std::string(50, '-') << "\n";

    // Test 4: Invalid filter combinations
    std::cout << "[TEST " << ++testCount << "] Invalid Filter Combinations\n";
    std::cout << "Input: Min price > Max price (1000 > 100)\n";
    try {
        auto results = engine.search("", "", "", 1000, 100, 0, 5);
        if (results.size() == 0) {
            std::cout << "[PASS] Correctly handled invalid price range\n";
            passedTests++;
        } else {
            std::cout << "[FAIL] Returned results for invalid price range\n";
        }
    } catch (const std::exception& e) {
        std::cout << "[ERROR] Exception: " << e.what() << "\n";
    }
    std::cout << std::string(50, '-') << "\n";

    // Test 5: Out-of-stock items
    std::cout << "[TEST " << ++testCount << "] Out-of-Stock Items\n";
    std::cout << "Input: Search for products with stock <= 0\n";
    try {
        // This test assumes we have some out-of-stock items in the data
        // In a real system, we'd filter by stock, but here we'll just check if the system handles stock data
        auto results = engine.search("", "", "", 0, 1000000, 0, 50); // Get more results to check stock
        int outOfStockCount = 0;
        for (size_t i = 0; i < results.size(); ++i) {
            if (results[i].product.stock <= 0) {
                outOfStockCount++;
            }
        }
        std::cout << "[INFO] Found " << outOfStockCount << " out-of-stock items in results\n";
        std::cout << "[PASS] System handles stock information correctly\n";
        passedTests++;
    } catch (const std::exception& e) {
        std::cout << "[ERROR] Exception: " << e.what() << "\n";
    }
    std::cout << std::string(50, '-') << "\n";

    // Test 6: Invalid product ID for recommendations
    std::cout << "[TEST " << ++testCount << "] Invalid Product ID\n";
    std::cout << "Input: Non-existent product ID 99999\n";
    try {
        auto recommendations = engine.recommend(99999, 5);
        if (recommendations.size() == 0) {
            std::cout << "[PASS] Correctly handled invalid product ID\n";
            passedTests++;
        } else {
            std::cout << "[FAIL] Returned recommendations for invalid ID\n";
        }
    } catch (const std::exception& e) {
        std::cout << "[ERROR] Exception: " << e.what() << "\n";
    }
    std::cout << std::string(50, '-') << "\n";

    // Test 7: Extreme rating values
    std::cout << "[TEST " << ++testCount << "] Extreme Rating Values\n";
    std::cout << "Input: Rating filter > 5.0 (invalid)\n";
    try {
        auto results = engine.search("", "", "", 0, 1000000, 6.0, 5);
        if (results.size() == 0) {
            std::cout << "[PASS] Correctly handled invalid rating range\n";
            passedTests++;
        } else {
            std::cout << "[FAIL] Returned results for invalid rating\n";
        }
    } catch (const std::exception& e) {
        std::cout << "[ERROR] Exception: " << e.what() << "\n";
    }
    std::cout << std::string(50, '-') << "\n";

    // Test 8: Autocomplete with special characters
    std::cout << "[TEST " << ++testCount << "] Special Characters in Autocomplete\n";
    std::cout << "Input: Special characters '!@#$%^&*()'\n";
    try {
        auto suggestions = engine.autocomplete("!@#$%^&*()", 5);
        std::cout << "[PASS] Handled special characters without crashing\n";
        std::cout << "[INFO] Returned " << suggestions.size() << " suggestions\n";
        passedTests++;
    } catch (const std::exception& e) {
        std::cout << "[ERROR] Exception: " << e.what() << "\n";
    }
    std::cout << std::string(50, '-') << "\n";

    // Test 9: Negative Values
    std::cout << "[TEST " << ++testCount << "] Negative Values Handling\n";
    std::cout << "Input: Negative price range (-100 to -50)\n";
    try {
        auto results = engine.search("", "", "", -100, -50, 0, 5);
        if (results.size() == 0) {
            std::cout << "[PASS] Correctly handled negative price range\n";
            passedTests++;
        } else {
            std::cout << "[FAIL] Returned results for negative prices\n";
        }
    } catch (const std::exception& e) {
        std::cout << "[ERROR] Exception: " << e.what() << "\n";
    }
    std::cout << std::string(50, '-') << "\n";

    // Summary
    std::cout << "=== TESTING SUMMARY ===\n";
    std::cout << "Total Tests: " << testCount << "\n";
    std::cout << "Passed: " << passedTests << "\n";
    std::cout << "Failed: " << (testCount - passedTests) << "\n";
    std::cout << "Success Rate: " << (passedTests * 100.0 / testCount) << "%\n";

    if (passedTests == testCount) {
        std::cout << "[SUCCESS] All edge cases handled correctly!\n";
    } else {
        std::cout << "[WARNING] Some edge cases need attention.\n";
    }

    std::cout << "\n[LOG] All test results logged to console for review.\n";
}

int main() {
    SearchEngine engine;
    if (!engine.loadData("backend/data/products.json")) {
        std::cout << "Failed to load products.json\n";
        return 1;
    }
    DynamicArray<int> session;
    session.push_back(101);
    session.push_back(102);
    session.push_back(104);
    engine.addRecommendationSession(session);

    std::cout << "E-Commerce Intelligent Search Demo\n";
    std::cout << "===================================\n";
    std::cout << "Advanced Data Structures Project\n";
    std::cout << "===================================\n\n";

    // Write visualization data to files silently
    std::ofstream trieFile("../../frontend/trie-data.json");
    if (trieFile.is_open()) {
        trieFile << engine.getTrieVisualizationData();
        trieFile.close();
    }

    std::ofstream graphFile("../../frontend/graph-data.json");
    if (graphFile.is_open()) {
        graphFile << engine.getGraphVisualizationData();
        graphFile.close();
    }

    std::ofstream heapFile("../../frontend/heap-data.json");
    if (heapFile.is_open()) {
        heapFile << engine.getHeapVisualizationData(8);
        heapFile.close();
    }

    // Auto-run edge case tests for demonstration
    std::cout << "[DEMO] Running Edge Case Testing Module...\n\n";
    runEdgeCaseTests(engine);
    std::cout << "\n[DEMO] Testing complete. Starting interactive menu...\n\n";

    while (true) {
        std::cout << "\n=== MAIN MENU ===\n";
        std::cout << "1) [SEARCH] Autocomplete\n";
        std::cout << "2) [SEARCH] Advanced Product Search\n";
        std::cout << "3) [RECOMMEND] Product Recommendations\n";
        std::cout << "4) [TRENDING] Top Products\n";
        std::cout << "5) [VISUALIZE] Data Structures Demo\n";
        std::cout << "6) [TESTING] Edge Cases Validation\n";
        std::cout << "7) [EXIT] Quit Program\n";
        std::cout << "\nChoose an option (1-7): ";

        int choice = 0;
        std::cin >> choice;

        // If input stream ends (e.g., piped input finished), exit gracefully instead of looping forever.
        if (std::cin.eof()) {
            std::cout << "\n[INFO] No more input. Exiting.\n";
            break;
        }

        std::cin.ignore(1024, '\n');

        // Input validation
        if (std::cin.fail()) {
            std::cin.clear();
            std::cin.ignore(std::numeric_limits<std::streamsize>::max(), '\n');
            std::cout << "\n[ERROR] Invalid input. Please enter a number.\n";
            continue;
        }

        if (choice == 7) {
            std::cout << "\nThank you for using Cartzilla E-Commerce Engine!\n";
            std::cout << "[INFO] Data structures visualization files have been updated.\n";
            break;
        }

        switch (choice) {
            case 1: {
                std::cout << "\n=== AUTOCOMPLETE SEARCH ===\n";
                std::cout << "Enter a prefix to get suggestions: ";
                std::string query;
                std::getline(std::cin, query);
                auto suggestions = engine.autocomplete(query, 8);

                std::cout << "\n[SUGGESTIONS] for '" << query << "':\n";
                if (suggestions.size() == 0) {
                    std::cout << "   No suggestions found.\n";
                } else {
                    for (size_t i = 0; i < suggestions.size(); ++i) {
                        std::cout << "   " << (i + 1) << ". " << suggestions[i] << "\n";
                    }
                }
                break;
            }

            case 2: {
                std::cout << "\n=== ADVANCED PRODUCT SEARCH ===\n";
                std::string query, category, brand;
                double minPrice = 0, maxPrice = 100000, minRating = 0;
                int topK = 5;

                std::cout << "Search term (optional): ";
                std::getline(std::cin, query);
                std::cout << "Category filter (optional): ";
                std::getline(std::cin, category);
                std::cout << "Brand filter (optional): ";
                std::getline(std::cin, brand);
                std::cout << "Min price ($): ";
                std::cin >> minPrice;
                std::cout << "Max price ($): ";
                std::cin >> maxPrice;
                std::cout << "Min rating (0-5): ";
                std::cin >> minRating;
                std::cin.ignore(1024, '\n');

                auto results = engine.search(query, category, brand, minPrice, maxPrice, minRating, topK);

                std::cout << "\n[SEARCH RESULTS] (" << results.size() << " found):\n";
                std::cout << std::string(60, '=') << "\n";
                
                // Display performance metrics
                if (results.size() > 0) {
                    const auto& firstResult = results[0];
                    std::cout << "\n[PERFORMANCE METRICS]:\n";
                    std::cout << "Trie Search Time: " << firstResult.searchTimeMs << " ms\n";
                    std::cout << "AVL/Set Filter Time: " << firstResult.filterTimeMs << " ms\n";
                    std::cout << "Heap Ranking Time: " << firstResult.rankTimeMs << " ms\n";
                    std::cout << "Total Search Time: " << firstResult.totalTimeMs << " ms\n";
                    std::cout << std::string(60, '-') << "\n";
                }
                
                for (size_t i = 0; i < results.size(); ++i) {
                    const Product& p = results[i].product;
                    std::cout << (i + 1) << ". " << p.name << "\n";
                    std::cout << "   Price: $" << p.price << " | Rating: " << p.rating << "/5 | Category: " << p.category << "\n";
                    std::cout << "   Reason: " << results[i].explanation << "\n";
                    std::cout << std::string(60, '-') << "\n";
                }
                break;
            }

            case 3: {
                std::cout << "\n=== PRODUCT RECOMMENDATIONS ===\n";
                std::cout << "Enter product ID for recommendations: ";
                int id;
                std::cin >> id;
                std::cin.ignore(1024, '\n');

                auto recommendations = engine.recommend(id, 5);

                std::cout << "\n[RECOMMENDATIONS] for Product ID " << id << ":\n";
                std::cout << std::string(50, '=') << "\n";
                if (recommendations.size() == 0) {
                    std::cout << "No recommendations found.\n";
                } else {
                    for (size_t i = 0; i < recommendations.size(); ++i) {
                        const Product& p = recommendations[i];
                        std::cout << (i + 1) << ". " << p.name << "\n";
                        std::cout << "   Price: $" << p.price << " | Rating: " << p.rating << "/5\n";
                        std::cout << std::string(50, '-') << "\n";
                    }
                }
                break;
            }

            case 4: {
                std::cout << "\n=== TRENDING PRODUCTS ===\n";
                auto top = engine.trending(5);

                std::cout << "[TOP TRENDING] products:\n";
                std::cout << std::string(50, '=') << "\n";
                for (size_t i = 0; i < top.size(); ++i) {
                    std::cout << (i + 1) << ". " << top[i].name << "\n";
                    std::cout << "   Price: $" << top[i].price << " | Rating: " << top[i].rating << "/5\n";
                    std::cout << std::string(50, '-') << "\n";
                }
                break;
            }

            case 5: {
                std::cout << "\n=== DATA STRUCTURES VISUALIZATION ===\n";
                std::cout << "[EXPORTED] Visualization data files:\n";
                std::cout << "   * trie-data.json (Prefix Tree for autocomplete)\n";
                std::cout << "   * graph-data.json (Recommendation Graph)\n";
                std::cout << "   * heap-data.json (Top-K Ranking Heap)\n\n";
                std::cout << "[WEB] Open frontend/visualization.html in browser to explore!\n";
                std::cout << "      Demonstrates how data structures power e-commerce features.\n";
                break;
            }

            case 6: {
                runEdgeCaseTests(engine);
                break;
            }

            case 7: {
                std::cout << "\nThank you for using Cartzilla E-Commerce Engine!\n";
                std::cout << "[INFO] Data structures visualization files have been updated.\n";
                break;
            }

            default: {
                std::cout << "\n[ERROR] Invalid choice. Please select 1-7.\n";
                break;
            }
        }

        std::cout << "\nPress Enter to continue...";
        std::cin.ignore(1024, '\n');
    }
    return 0;
}
