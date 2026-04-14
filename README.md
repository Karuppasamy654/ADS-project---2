# E-Commerce Intelligent Search and Recommendation Engine

## Project Structure

- `backend/` - C++ backend engine and data structures
- `frontend/` - static HTML/CSS/JS prototype UI
- `backend/data/products.json` - sample product dataset
- `CMakeLists.txt` - build configuration for the backend

## Build Instructions

1. Install CMake and a C++ compiler.
2. Open a terminal in `c:\Users\bsaru\OneDrive\Documents\ADS_Project`.
3. Run:
   ```bash
   cmake -S . -B build
   cmake --build build
   ```
4. Run the CLI demo:
   ```bash
   build\ecommerce-engine.exe
   ```

## Notes

- The backend implements Trie, AVL Tree, Max Heap, Weighted Graph, HashMap, Set-style intersection, and Queue-based trending.
- The frontend prototype loads `frontend/products.json` and demonstrates search, filtering, trending, and recommendations.
- The C++ engine reads `backend/data/products.json` and exposes an interactive CLI demo.
