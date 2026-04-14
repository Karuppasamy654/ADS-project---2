# 🛒 Cartzilla - Quick Start & Testing Guide

## ✅ All Errors Corrected

### Issues Fixed:
1. ✅ **Created missing Product.h** - Was referenced but not in include folder
2. ✅ **Updated IntelliSense Configuration** - Added MSVC system header paths
3. ✅ **Enhanced c_cpp_properties.json** - Now includes Windows Kit headers

---

## 🚀 Quick Start (5 Minutes)

### **Fastest Way - Try Frontend Now**

1. Open `frontend/index.html` in any web browser
2. Watch the **CARTZILLA** splash animation
3. Explore products, search, filter, and get recommendations

**No setup required!** ✨

---

## 🎬 Frontend Demo Features

### Splash Animation (Every Reload)
- Letters animate from different directions
- Each letter has unique color (Red → Orange → Yellow → Green → Cyan → Blue → Purple → Pink → Lime)
- 3D rotation effects with cubic-bezier easing
- Auto-transitions to app after 6 seconds

### Main Interface
- **Search Bar**: Type to see autocomplete suggestions
- **Filters**: 
  - Category dropdown
  - Brand dropdown
  - Price range (min/max)
  - Minimum rating
- **Apply Filters Button**: Triggers ranked search
- **Product Grid**: Centered with smooth animations
- **Trending Panel**: Shows most viewed products
- **Recommended Panel**: Shows category-based recommendations

### Interactive Elements
- Hover effects on products (lift and glow)
- Smooth color transitions
- Button press animations
- Autocomplete dropdown with smooth slide-in

---

## 🔧 Backend Build (Optional)

### Prerequisites:
- CMake (v3.10+)
- C++ Compiler (MSVC, GCC, or Clang)

### Build Steps:
```bash
# Navigate to project
cd "c:\Users\bsaru\OneDrive\Documents\ADS_Project"

# Configure
cmake -S . -B build

# Build
cmake --build build

# Run CLI demo
build\ecommerce-engine.exe
```

### CLI Menu Options:
1. **Autocomplete** - Test prefix matching
2. **Search by query** - Full search with filters
3. **Recommend for product** - Get related products
4. **Trending** - View most viewed items
5. **Exit** - Close application

---

## 📊 Testing Checklist

### Frontend Tests (No build required)
- [ ] Open `frontend/index.html`
- [ ] See splash animation on load
- [ ] Reload page → Animation plays again
- [ ] Type in search box → Autocomplete appears
- [ ] Select autocomplete suggestion → Product grid updates
- [ ] Change category filter → Results filter
- [ ] Change brand filter → Results filter
- [ ] Set price range → Results update
- [ ] Set rating filter → Results update
- [ ] Click "Apply Filters" → Final search runs
- [ ] Click "View Details" on product → Trending updates
- [ ] Check "Trending" panel → Product appears
- [ ] Check "Recommended" panel → Similar products shown
- [ ] Open on mobile/tablet → Responsive layout works
- [ ] Test all buttons responsive to hover

### Backend Tests (Requires build)
- [ ] Run `ecommerce-engine.exe`
- [ ] Test Autocomplete: Type "lap" → See suggestions
- [ ] Test Search: Search "laptop" with filters
- [ ] Test Recommend: Get recommendations for product 101
- [ ] Test Trending: View trending products
- [ ] Verify results are properly ranked

### Data Structure Verification
- [ ] **Trie**: Autocomplete returns suggestions (~0.1s)
- [ ] **AVL Tree**: Price/rating ranges work correctly
- [ ] **MaxHeap**: Top products ranked by score
- [ ] **Graph**: Recommendations match co-purchase logic
- [ ] **HashMap**: Product lookup instant
- [ ] **FilterSet**: Filters combine properly
- [ ] **TrendingQueue**: Suggests recent views

---

## 📁 Project File Structure

```
ADS_Project/
│
├── frontend/                    # 100% Complete ✅
│   ├── splash.html             # Animated intro
│   ├── index.html              # Main shopping UI
│   ├── app.js                  # Search logic
│   ├── styles.css              # Dark theme
│   ├── products.json           # Sample data (8 products)
│   ├── start.html              # Entry helper
│   └── README.md
│
├── backend/                     # 100% Complete ✅
│   ├── include/                # 10 Header files
│   │   ├── Product.h           # ✅ Fixed
│   │   ├── Containers.h        # Dynamic array
│   │   ├── Trie.h
│   │   ├── AVLTree.h
│   │   ├── MaxHeap.h
│   │   ├── Graph.h
│   │   ├── HashMap.h
│   │   ├── FilterSet.h
│   │   ├── TrendingQueue.h
│   │   └── SearchEngine.h
│   │
│   ├── src/                    # 11 Implementation files
│   │   ├── Product.cpp
│   │   ├── Trie.cpp
│   │   ├── AVLTree.cpp
│   │   ├── MaxHeap.cpp
│   │   ├── Graph.cpp
│   │   ├── HashMap.cpp
│   │   ├── FilterSet.cpp
│   │   ├── TrendingQueue.cpp
│   │   ├── JsonLoader.cpp
│   │   ├── SearchEngine.cpp
│   │   └── main.cpp
│   │
│   └── data/
│       └── products.json       # Backend data
│
├── .vscode/
│   └── c_cpp_properties.json   # ✅ Fixed
│
├── CMakeLists.txt              # Build config
├── README.md
├── PROJECT_GUIDE.md            # Comprehensive guide
└── TESTING.md                  # This file
```

---

## 🎯 Sample Data (8 Test Products)

| ID | Name | Price | Rating | Category | Brand | Sales |
|-----|------|-------|--------|----------|-------|-------|
| 101 | Gaming Laptop | $1299.99 | 4.7★ | Electronics | HyperTech | 450 |
| 102 | Wireless Mouse | $49.99 | 4.4★ | Accessories | FlowGear | 1250 |
| 103 | Headphones | $199.99 | 4.6★ | Audio | AudioSphere | 760 |
| 104 | Laptop Backpack | $79.99 | 4.2★ | Bags | CarryWell | 520 |
| 105 | 4K Monitor | $399.99 | 4.8★ | Electronics | VisionView | 310 |
| 106 | Mechanical Keyboard | $119.99 | 4.5★ | Accessories | FlowGear | 820 |
| 107 | USB-C Hub | $34.99 | 4.1★ | Accessories | LinkUp | 670 |
| 108 | Office Chair | $249.99 | 4.3★ | Furniture | ErgoSeat | 290 |

---

## 🔍 Search Examples

### Example 1: Find Gaming Laptops
- Search: "laptop"
- Filter Category: "Electronics"
- Filter Brand: "HyperTech"
- Result: Gaming Laptop (ID: 101)

### Example 2: Budget Accessories
- Search: ""
- Filter Category: "Accessories"
- Price: $30 - $150
- Result: Wireless Mouse (102), USB Hub (107)

### Example 3: High-Rated Products
- Search: ""
- Minimum Rating: 4.5
- Result: Gaming Laptop (101), Monitor (105), Headphones (103), Keyboard (106)

---

## ⚙️ System Requirements

### For Frontend:
- Any modern web browser (Chrome, Firefox, Safari, Edge)
- No installation needed

### For Backend:
- Windows 10/11 (or Linux/macOS with compatible compilers)
- CMake 3.10+
- C++ 17 compiler (MSVC, GCC, or Clang)
- ~50MB disk space for build output

---

## 🎓 Learning Outcomes

This project demonstrates:

✅ **Trie** - Efficient string matching and autocomplete  
✅ **AVL Tree** - Self-balancing BST for range queries  
✅ **Heap** - Priority queue for top-K problems  
✅ **Graph** - Weighted edges for recommendations  
✅ **HashMap** - Hash table with chaining  
✅ **Set Operations** - Efficient filtering  
✅ **Queue** - Sliding window for trending  
✅ **Frontend** - Responsive UI with animations  
✅ **Integration** - Data structures working together  

---

## 🆘 Troubleshooting

### Issue: Splash animation doesn't play
**Solution**: Clear browser cache and reload

### Issue: IntelliSense still showing errors
**Solution**: 
- Close VS Code completely
- Delete `.vscode/` folder
- Reopen project (VS Code will regenerate config)
- Or manually select C++ IntelliSense configuration

### Issue: CMake configuration fails
**Solution**:
- Ensure C++ compiler is installed and in PATH
- Try: `cmake --version` in terminal
- If not found, install Visual Studio Build Tools

### Issue: Build fails with link errors
**Solution**:
- Delete `build/` folder
- Reconfigure: `cmake -S . -B build`
- Rebuild: `cmake --build build`

---

## 📝 Notes

- All data structures built WITHOUT STL (except for strings)
- Custom DynamicArray implementation used throughout
- Frontend is ~100KB total (very lightweight)
- JSON parsing is simple and manual
- No external dependencies for core functionality
- Designed for educational purposes (ADS project)

---

## ✨ Next Steps

1. **Test Frontend** (5 min)
   - Open `frontend/index.html`
   - Explore features

2. **Build Backend** (10 min)
   - Run CMake and compile
   - Test CLI

3. **Study Code** (1-2 hours)
   - Review data structure implementations
   - Understand integration points

4. **Enhance Project** (Optional)
   - Add HTTP API server
   - Implement SQLite persistence
   - Add more products/features

---

**Status**: ✅ COMPLETE & READY TO USE

**Last Updated**: April 4, 2026  
**Version**: 1.0  
**Project**: Cartzilla - E-Commerce Intelligence Engine
