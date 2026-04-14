/**
 * Advanced Features for Cartzilla E-Commerce
 * 
 * These features showcase advanced algorithms and data structures
 * for impressive academic demonstrations and viva presentations
 */

// ========== ADVANCED FEATURE 1: REAL-TIME ANALYTICS DASHBOARD ==========
class RealTimeAnalytics {
  constructor() {
    this.sessionData = {
      searches: [],
      clicks: [],
      conversions: [],
      revenue: 0,
      startTime: Date.now()
    };
    this.updateInterval = null;
  }

  startRealTimeTracking() {
    // Update analytics every 5 seconds
    this.updateInterval = setInterval(() => {
      this.updateAnalyticsDisplay();
    }, 5000);
    
    console.log('Real-time analytics tracking started');
  }

  trackSearch(query, resultsCount, searchTime) {
    this.sessionData.searches.push({
      query,
      resultsCount,
      searchTime,
      timestamp: Date.now(),
      type: 'search'
    });
  }

  trackClick(productId, productName, category) {
    this.sessionData.clicks.push({
      productId,
      productName,
      category,
      timestamp: Date.now(),
      type: 'click'
    });
  }

  trackConversion(productId, price, quantity) {
    this.sessionData.conversions.push({
      productId,
      price,
      quantity,
      revenue: price * quantity,
      timestamp: Date.now(),
      type: 'conversion'
    });
    this.sessionData.revenue += price * quantity;
  }

  updateAnalyticsDisplay() {
    const container = document.getElementById('advancedAnalytics');
    if (!container) return;

    const sessionDuration = Date.now() - this.sessionData.startTime;
    const minutes = Math.floor(sessionDuration / 60000);
    const seconds = Math.floor((sessionDuration % 60000) / 1000);

    container.innerHTML = `
      <div class="analytics-header">
        <h3>🔥 Live Analytics Dashboard</h3>
        <div class="session-stats">
          <div class="stat-card">
            <h4>Session Duration</h4>
            <p class="stat-value">${minutes}:${seconds.toString().padStart(2, '0')}</p>
          </div>
          <div class="stat-card">
            <h4>Total Revenue</h4>
            <p class="stat-value">Rs. ${this.sessionData.revenue.toFixed(2)}</p>
          </div>
          <div class="stat-card">
            <h4>Searches</h4>
            <p class="stat-value">${this.sessionData.searches.length}</p>
          </div>
          <div class="stat-card">
            <h4>Conversions</h4>
            <p class="stat-value">${this.sessionData.conversions.length}</p>
          </div>
        </div>
      </div>
      
      <div class="analytics-grid">
        <div class="analytics-section">
          <h4>🔍 Recent Searches</h4>
          <div class="search-history">
            ${this.sessionData.searches.slice(-5).map(search => `
              <div class="search-item">
                <span class="search-query">${search.query}</span>
                <span class="search-stats">${search.resultsCount} results (${search.searchTime}ms)</span>
              </div>
            `).join('')}
          </div>
        </div>
        
        <div class="analytics-section">
          <h4>👆 Recent Clicks</h4>
          <div class="click-history">
            ${this.sessionData.clicks.slice(-5).map(click => `
              <div class="click-item">
                <span class="click-product">${click.productName}</span>
                <span class="click-category">${click.category}</span>
                <span class="click-time">${new Date(click.timestamp).toLocaleTimeString()}</span>
              </div>
            `).join('')}
          </div>
        </div>
        
        <div class="analytics-section">
          <h4>💰 Recent Conversions</h4>
          <div class="conversion-history">
            ${this.sessionData.conversions.slice(-3).map(conv => `
              <div class="conversion-item">
                <span class="conversion-product">Product ${conv.productId}</span>
                <span class="conversion-details">${conv.quantity} × Rs. ${conv.price.toFixed(2)} = Rs. ${conv.revenue.toFixed(2)}</span>
                <span class="conversion-time">${new Date(conv.timestamp).toLocaleTimeString()}</span>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  }

  stopTracking() {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
    }
    console.log('Real-time analytics tracking stopped');
  }

  getSessionReport() {
    return {
      duration: Date.now() - this.sessionData.startTime,
      totalSearches: this.sessionData.searches.length,
      totalClicks: this.sessionData.clicks.length,
      totalConversions: this.sessionData.conversions.length,
      totalRevenue: this.sessionData.revenue,
      averageSearchTime: this.sessionData.searches.reduce((sum, s) => sum + s.searchTime, 0) / this.sessionData.searches.length,
      conversionRate: this.sessionData.clicks.length > 0 ? (this.sessionData.conversions.length / this.sessionData.clicks.length * 100).toFixed(2) + '%' : '0%'
    };
  }
}

// ========== ADVANCED FEATURE 2: PREDICTIVE RECOMMENDATION ENGINE ==========
class PredictiveRecommendationEngine {
  constructor() {
    this.userBehavior = new Map();
    this.productFeatures = new Map();
    this.mlModel = {
      categoryWeights: new Map(),
      priceSensitivity: 0.3,
      brandLoyalty: new Map(),
      timeDecayFactor: 0.95
    };
  }

  analyzeUserBehavior(userId) {
    const behavior = this.userBehavior.get(userId) || {
      searchHistory: [],
      clickHistory: [],
      purchaseHistory: [],
      categoryPreferences: new Map(),
      priceRange: { min: Infinity, max: 0 },
      brandPreferences: new Map()
    };

    // Analyze patterns from behavior
    this.extractPatterns(behavior);
    this.userBehavior.set(userId, behavior);
    return behavior;
  }

  extractPatterns(behavior) {
    // Category preference analysis
    const categoryCounts = new Map();
    behavior.searchHistory.forEach(search => {
      const category = this.getProductCategory(search.query);
      categoryCounts.set(category, (categoryCounts.get(category) || 0) + 1);
    });

    // Price range analysis
    const prices = behavior.clickHistory.map(click => this.getProductPrice(click.productId));
    if (prices.length > 0) {
      behavior.priceRange.min = Math.min(...prices);
      behavior.priceRange.max = Math.max(...prices);
    }

    // Brand preference analysis
    const brandCounts = new Map();
    behavior.clickHistory.forEach(click => {
      const brand = this.getProductBrand(click.productId);
      brandCounts.set(brand, (brandCounts.get(brand) || 0) + 1);
    });

    // Update preferences
    categoryCounts.forEach((count, category) => {
      behavior.categoryPreferences.set(category, count / behavior.searchHistory.length);
    });

    brandCounts.forEach((count, brand) => {
      behavior.brandPreferences.set(brand, count / behavior.clickHistory.length);
    });
  }

  generatePredictiveRecommendations(userId, limit = 5) {
    const behavior = this.analyzeUserBehavior(userId);
    const recommendations = [];

    // Collaborative filtering based on similar users
    const similarUsers = this.findSimilarUsers(userId);
    similarUsers.forEach(similarUser => {
      similarUser.purchaseHistory.forEach(purchase => {
        const product = this.getProductById(purchase.productId);
        if (product && !recommendations.find(r => r.id === product.id)) {
          const score = this.calculateRecommendationScore(behavior, product);
          recommendations.push({
            id: product.id,
            name: product.name,
            score: score,
            reason: 'Users like you also bought this',
            confidence: this.calculateConfidence(score, behavior)
          });
        }
      });
    });

    // Content-based filtering
    behavior.categoryPreferences.forEach((preference, category) => {
      const categoryProducts = this.getProductsByCategory(category);
      categoryProducts.forEach(product => {
        if (!recommendations.find(r => r.id === product.id)) {
          const score = this.calculateRecommendationScore(behavior, product);
          if (score > 0.5) {
            recommendations.push({
              id: product.id,
              name: product.name,
              score: score,
              reason: `Based on your interest in ${category}`,
              confidence: this.calculateConfidence(score, behavior)
            });
          }
        }
      });
    });

    // Sort by score and confidence
    recommendations.sort((a, b) => (b.score * b.confidence) - (a.score * a.confidence));
    return recommendations.slice(0, limit);
  }

  calculateRecommendationScore(behavior, product) {
    let score = 0;

    // Category preference bonus
    const categoryPref = behavior.categoryPreferences.get(product.category) || 0;
    score += categoryPref * 0.3;

    // Price range compatibility
    if (product.price >= behavior.priceRange.min && product.price <= behavior.priceRange.max) {
      score += 0.25;
    }

    // Brand loyalty bonus
    const brandPref = behavior.brandPreferences.get(product.brand) || 0;
    score += brandPref * 0.2;

    // Rating bonus
    score += (product.rating / 5) * 0.25;

    return Math.min(score, 1);
  }

  calculateConfidence(score, behavior) {
    // Higher confidence with more user data
    const dataPoints = behavior.searchHistory.length + behavior.clickHistory.length + behavior.purchaseHistory.length;
    return Math.min(0.9, dataPoints / 100 * 0.5);
  }

  // Helper methods
  getProductCategory(productId) {
    const product = this.getProductById(productId);
    return product ? product.category : 'Unknown';
  }

  getProductPrice(productId) {
    const product = this.getProductById(productId);
    return product ? product.price : 0;
  }

  getProductBrand(productId) {
    const product = this.getProductById(productId);
    return product ? product.brand : 'Unknown';
  }

  getProductById(productId) {
    return products.find(p => p.id === productId);
  }

  getProductsByCategory(category) {
    return products.filter(p => p.category === category);
  }

  findSimilarUsers(userId) {
    // Simple similarity based on overlapping purchase history
    const targetUser = this.userBehavior.get(userId);
    if (!targetUser) return [];

    const similarities = new Map();
    this.userBehavior.forEach((user, id) => {
      if (id !== userId) {
        const similarity = this.calculateUserSimilarity(targetUser, user);
        similarities.set(id, similarity);
      }
    });

    return Array.from(similarities.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([id, similarity]) => ({ userId: id, similarity }));
  }

  calculateUserSimilarity(user1, user2) {
    // Jaccard similarity on purchase categories
    const categories1 = new Set(user1.purchaseHistory.map(p => this.getProductCategory(p.productId)));
    const categories2 = new Set(user2.purchaseHistory.map(p => this.getProductCategory(p.productId)));
    
    const intersection = new Set([...categories1].filter(cat => categories2.has(cat)));
    const union = new Set([...categories1, ...categories2]);
    
    return intersection.size / union.size;
  }
}

// ========== ADVANCED FEATURE 3: DYNAMIC PRICING ENGINE ==========
class DynamicPricingEngine {
  constructor() {
    this.demandData = new Map();
    this.competitorPrices = new Map();
    this.pricingRules = {
      baseMargin: 0.25,
      demandMultiplier: 1.2,
      competitorThreshold: 0.1,
      timeDecay: 0.98
    };
  }

  updateDemand(productId, viewCount, searchCount) {
    const current = this.demandData.get(productId) || {
      views: 0,
      searches: 0,
      purchases: 0,
      lastUpdate: Date.now()
    };

    current.views += viewCount;
    current.searches += searchCount;
    current.lastUpdate = Date.now();

    // Calculate demand score
    const demandScore = (current.views * 0.3) + (current.searches * 0.5) + (current.purchases * 2);
    this.demandData.set(productId, current);

    return demandScore;
  }

  updateCompetitorPricing(productId, competitorPrice) {
    this.competitorPrices.set(productId, competitorPrice);
  }

  calculateOptimalPrice(productId, baseCost) {
    const demand = this.demandData.get(productId);
    if (!demand) return baseCost * (1 + this.pricingRules.baseMargin);

    let optimalPrice = baseCost * (1 + this.pricingRules.baseMargin);

    // Demand-based adjustment
    if (demand.demandScore > 10) {
      optimalPrice *= this.pricingRules.demandMultiplier;
    }

    // Competitor-based adjustment
    const competitorPrices = Array.from(this.competitorPrices.get(productId) || []);
    if (competitorPrices.length > 0) {
      const avgCompetitorPrice = competitorPrices.reduce((sum, price) => sum + price, 0) / competitorPrices.length;
      const priceDifference = Math.abs(optimalPrice - avgCompetitorPrice);
      
      if (priceDifference / avgCompetitorPrice > this.pricingRules.competitorThreshold) {
        optimalPrice = avgCompetitorPrice * 0.95; // Undercut competitors
      }
    }

    return Math.max(optimalPrice, baseCost * 1.1); // Minimum 10% margin
  }

  getPricingInsights(productId) {
    const demand = this.demandData.get(productId);
    const competitorPrices = this.competitorPrices.get(productId);
    
    if (!demand) return null;

    return {
      demandScore: demand.demandScore,
      demandLevel: this.getDemandLevel(demand.demandScore),
      competitorAvg: competitorPrices ? competitorPrices.reduce((sum, p) => sum + p, 0) / competitorPrices.length : null,
      priceOptimization: this.calculateOptimalPrice(productId, 100),
      recommendation: this.getPricingRecommendation(demand.demandScore)
    };
  }

  getDemandLevel(score) {
    if (score > 50) return 'Very High';
    if (score > 25) return 'High';
    if (score > 10) return 'Medium';
    if (score > 5) return 'Low';
    return 'Very Low';
  }

  getPricingRecommendation(demandScore) {
    if (demandScore > 30) return 'Increase price - high demand detected';
    if (demandScore > 15) return 'Maintain current price - good demand';
    if (demandScore > 8) return 'Consider price decrease - low demand';
    return 'Significant price decrease needed - very low demand';
  }
}

// Export advanced features
window.RealTimeAnalytics = RealTimeAnalytics;
window.PredictiveRecommendationEngine = PredictiveRecommendationEngine;
window.DynamicPricingEngine = DynamicPricingEngine;
