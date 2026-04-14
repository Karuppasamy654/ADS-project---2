cmake_minimum_required(VERSION 3.10)
project(EcommerceIntelligentSearch)
set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

include_directories(backend/include)
add_executable(ecommerce-engine
    backend/src/main.cpp
    backend/src/Product.cpp
    backend/src/Trie.cpp
    backend/src/AVLTree.cpp
    backend/src/MaxHeap.cpp
    backend/src/Graph.cpp
    backend/src/HashMap.cpp
    backend/src/FilterSet.cpp
    backend/src/TrendingQueue.cpp
    backend/src/SearchEngine.cpp
    backend/src/JsonLoader.cpp
)

target_include_directories(ecommerce-engine PRIVATE backend/include)
