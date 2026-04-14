# 🎯 Advanced Recommendation System Documentation

## Overview
The recommendation system uses a **weighted multi-factor scoring algorithm** that combines three distinct data sources to provide highly relevant product recommendations.

---

## 🏗️ Architecture: Multi-Source Approach

The system retrieves candidate products from three complementary sources:

### 1. **Graph Relationships** (Co-Purchase Network)
```
Source: recommendationsGraph
Method: Graph-based collaborative filtering
Who sees it: Users who browsed similar products in sessions
Data: Edge weights representing relationship strength [0, 1]
```

### 2. **Category Similarity**
```
Source: categoryIndex  
Method: Product categorization from inventory
Who sees it: Users interested in the same product category
Logic: Binary match (same category = relevant)
```

### 3. **Price Range Proximity**
```
Source: Direct product data
Method: ±30% price tolerance window around base product
Who sees it: Users with similar purchasing power
Formula: Dynamic range = basePrice ± (basePrice × 0.30)
```

---

## 📊 Weighted Scoring Algorithm

### Score Composition
Each candidate product receives a composite score combining four normalized components:

```
FINAL SCORE = GraphComponent + CategoryComponent + PriceComponent + QualityComponent
```

### Component Breakdown

#### 1. **Graph Relationship Component** (Weight: 0.35 - 35%)
```
Formula: graphScore × 0.35

Range: [0.0, 0.35]
Interpretation:
  - 0.35 = Strong co-purchase history
  - 0.18 = Moderate relationship  
  - 0.0  = No graph connection

Example:
  - Edge weight: 0.8 (two products frequently bought together)
  - Component: 0.8 × 0.35 = 0.28
```

**Why 35%?** Highest weight because graph edges represent actual user behavior—the strongest signal.

---

#### 2. **Category Similarity Component** (Weight: 0.25 - 25%)
```
Formula: categoryScore × 0.25

Range: [0.0, 0.25]
Logic:
  - If candidate.category == base.category → score = 1.0
  - Otherwise → score = 0.0
Result:
  - Same category: +0.25
  - Different category: +0.0

Example:
  - Base: "Electronics"
  - Candidate: "Electronics" → 1.0 × 0.25 = 0.25
  - Candidate: "Home" → 0.0 × 0.25 = 0.0
```

**Why 25%?** Second-highest weight because category alignment is a reliable indicator of complementary products.

---

#### 3. **Price Similarity Component** (Weight: 0.20 - 20%)
```
Formula: priceScore × 0.20

Price Decay Function:
  - If priceDiff ≤ priceRange:
    priceScore = 1.0 - (priceDiff / priceRange) × 0.5
  - Else:
    priceScore = 0.0

Range: [0.5, 1.0] when within range, [0.0] when outside

Example 1 (Within ±30% range):
  - Base price: $100
  - Price range: ±$30 (decay window)
  - Candidate: $90 (diff = $10)
  - priceScore = 1.0 - (10/30) × 0.5 = 1.0 - 0.167 = 0.833
  - Component: 0.833 × 0.20 = 0.167

Example 2 (Outside range):
  - Candidate: $200 (diff = $100 > $30)
  - priceScore = 0.0
  - Component: 0.0 × 0.20 = 0.0
```

**Why 20%?** Users interested in similar price points are likely in the same budget segment.

**Why Gaussian decay?** Products at similar prices score higher; decay prevents harsh cliffs.

---

#### 4. **Quality & Popularity Component** (Weight: 0.20 - 20%)
```
Formula: ((qualityScore + popularityBonus) / 2.0) × 0.20

Components:
  - qualityScore = rating / 5.0  (normalizes to [0, 1])
  - popularityBonus = min(1.0, sales / 1000)  (capped at 1.0)

Example 1:
  - Rating: 4.5/5 → qualityScore = 0.90
  - Sales: 500 → popularityBonus = 0.50
  - Average: (0.90 + 0.50) / 2 = 0.70
  - Component: 0.70 × 0.20 = 0.14

Example 2:
  - Rating: 3.0/5 → qualityScore = 0.60
  - Sales: 2000 → popularityBonus = 1.0 (capped)
  - Average: (0.60 + 1.0) / 2 = 0.80
  - Component: 0.80 × 0.20 = 0.16
```

**Why 20%?** Equal to price (complements), ensures high-quality popular products rank well.

---

### Complete Scoring Example

**Scenario:** User views Gaming Laptop ($1299, Rating: 4.7, Electronics)

**Candidate 1: Mechanical Keyboard ($119, Rating: 4.5, Accessories)**
```
Graph edge weight:     0.75
Category match:        No (Accessories ≠ Electronics)  [but complementary]
Price diff:            $1180 (outside ±$389 range)
Sales:                 820

Calculations:
- Graph:       0.75 × 0.35 = 0.263
- Category:    0.0 × 0.25 = 0.000
- Price:       0.0 × 0.20 = 0.000  (outside range)
- Quality:     ((4.5/5 + 820/1000) / 2) × 0.20 = 0.188

FINAL SCORE = 0.263 + 0.000 + 0.000 + 0.188 = 0.451
```

**Candidate 2: 4K Monitor ($399, Rating: 4.8, Electronics)**
```
Graph edge weight:     0.60
Category match:        Yes (Electronics = Electronics)
Price diff:            $900 (within ±$389? No, outside)
Sales:                 310

Calculations:
- Graph:       0.60 × 0.35 = 0.210
- Category:    1.0 × 0.25 = 0.250  ✓ Same category boost
- Price:       0.0 × 0.20 = 0.000  (outside range)
- Quality:     ((4.8/5 + 310/1000) / 2) × 0.20 = 0.188

FINAL SCORE = 0.210 + 0.250 + 0.000 + 0.188 = 0.648
```

**Candidate 3: Gaming Headset ($89, Rating: 4.3, Gaming)**
```
Graph edge weight:     0.55
Category match:        No (Gaming ≠ Electronics)
Price diff:            $1210 (way outside range)
Sales:                 680

Calculations:
- Graph:       0.55 × 0.35 = 0.193
- Category:    0.0 × 0.25 = 0.000
- Price:       0.0 × 0.20 = 0.000
- Quality:     ((4.3/5 + 680/1000) / 2) × 0.20 = 0.172

FINAL SCORE = 0.193 + 0.000 + 0.000 + 0.172 = 0.365
```

**Ranking (Top 3):**
1. 4K Monitor: **0.648** ← Best recommendation
2. Mechanical Keyboard: **0.451**
3. Gaming Headset: **0.365**

---

## 🎯 Return Strategy: Top 3 Recommendations

```cpp
int limit = k < 3 ? k : 3;  // Cap at 3 recommendations for focused results
```

**Why limit to 3?**
- **Cognitive Load:** Users can meaningfully process 3 recommendations
- **Quality over Quantity:** Top 3 are most relevant
- **Decision Paralysis:** Too many options reduces conversion
- **UI Consistency:** Sidebar fits neatly with 3 items

---

## 🔄 Data Flow

```
User selects product
    ↓
recommend(productId, k=3)
    ↓
[Fetch candidates from 3 sources]
├─ Graph relationships (k×4 edges)
├─ Same category products
└─ Similar price range (±30%)
    ↓
[Deduplicate candidates]
    ↓
[Score each with 4 components]
├─ Graph score (0.35 weight)
├─ Category score (0.25 weight)
├─ Price score (0.20 weight)
└─ Quality score (0.20 weight)
    ↓
[Sort by final score]
    ↓
[Return top 3]
```

---

## 📈 Performance Characteristics

| Operation | Complexity | Note |
|-----------|-----------|------|
| Get candidates | O(E + C + P) | E=edges, C=category, P=products |
| Scoring | O(n) | n = candidates |
| Sorting | O(n²) | Simple bubble sort |
| **Total** | **O(n²)** | Acceptable for recommendation |

---

## 🧪 Testing Insights

The improved system handles edge cases:

1. **No Graph Data:** Falls back to category + price + quality
2. **Cross-Category:** Still scores well if price/quality align
3. **Price Outliers:** Naturally scored lower (price component = 0)
4. **New Products:** Category and quality drive recommendations

---

## 🚀 Future Enhancements

- [ ] Negative weights for products recently viewed
- [ ] User preference history weighting
- [ ] Seasonal price adjustment
- [ ] A/B testing different weight combinations
- [ ] Machine learning to optimize weights dynamically

---

## 📝 Summary

| Component | Weight | Purpose | Source |
|-----------|--------|---------|--------|
| **Graph** | 35% | Co-purchase relationships | Session history |
| **Category** | 25% | Product alignment | Product catalog |
| **Price** | 20% | Budget compatibility | Price data |
| **Quality** | 20% | Product excellence | Ratings + sales |

**Total:** 100% | **Scale:** [0.0, 1.0] | **Top Results:** 3 recommendations
