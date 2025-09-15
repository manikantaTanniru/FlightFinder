// AI Chatbot for Flight Search App
class FlightAIChatbot {
  constructor() {
    this.conversationHistory = [];
    this.context = {
      currentSearch: null,
      userPreferences: {},
      lastResults: null
    };
    this.mcpServers = new Map();
    this.isProcessing = false;
  }

  // Initialize MCP servers
  async initializeMCPServers() {
    try {
      // Initialize different MCP servers for different capabilities
      await this.setupFlightSearchMCP();
      await this.setupRecommendationMCP();
      await this.setupPriceAnalysisMCP();
      await this.setupTravelIntelligenceMCP();
      
      console.log('✅ AI Chatbot MCP servers initialized');
      return true;
    } catch (error) {
      console.error('❌ Failed to initialize MCP servers:', error);
      return false;
    }
  }

  // Setup flight search MCP server
  async setupFlightSearchMCP() {
    this.mcpServers.set('flightSearch', {
      name: 'Flight Search Agent',
      capabilities: ['search_flights', 'find_alternatives', 'compare_prices', 'suggest_dates'],
      endpoint: '/api/ai/flight-search'
    });
  }

  // Setup recommendation MCP server
  async setupRecommendationMCP() {
    this.mcpServers.set('recommendations', {
      name: 'Travel Recommendation Agent',
      capabilities: ['suggest_routes', 'recommend_airlines', 'find_deals', 'analyze_trends'],
      endpoint: '/api/ai/recommendations'
    });
  }

  // Setup price analysis MCP server
  async setupPriceAnalysisMCP() {
    this.mcpServers.set('priceAnalysis', {
      name: 'Price Analysis Agent',
      capabilities: ['analyze_prices', 'predict_trends', 'find_deals', 'set_alerts'],
      endpoint: '/api/ai/price-analysis'
    });
  }

  // Setup travel intelligence MCP server
  async setupTravelIntelligenceMCP() {
    this.mcpServers.set('travelIntelligence', {
      name: 'Travel Intelligence Agent',
      capabilities: ['weather_analysis', 'airport_info', 'destination_insights', 'travel_tips'],
      endpoint: '/api/ai/travel-intelligence'
    });
  }

  // Process user query with AI
  async processQuery(query, searchContext = null) {
    if (this.isProcessing) {
      return { type: 'error', message: 'Please wait, I\'m still processing your previous request.' };
    }

    this.isProcessing = true;
    
    try {
      // Add to conversation history
      this.conversationHistory.push({
        type: 'user',
        message: query,
        timestamp: new Date().toISOString()
      });

      // Analyze query intent
      const intent = await this.analyzeQueryIntent(query);
      
      // Process based on intent
      let response;
      switch (intent.type) {
        case 'flight_search':
          response = await this.handleFlightSearch(query, intent, searchContext);
          break;
        case 'price_inquiry':
          response = await this.handlePriceInquiry(query, intent, searchContext);
          break;
        case 'recommendation':
          response = await this.handleRecommendation(query, intent, searchContext);
          break;
        case 'general_question':
          response = await this.handleGeneralQuestion(query, intent);
          break;
        case 'complex_search':
          response = await this.handleComplexSearch(query, intent, searchContext);
          break;
        default:
          response = await this.handleGeneralQuestion(query, intent);
      }

      // Add response to conversation history
      this.conversationHistory.push({
        type: 'assistant',
        message: response.message,
        data: response.data,
        timestamp: new Date().toISOString()
      });

      return response;

    } catch (error) {
      console.error('Query processing error:', error);
      return {
        type: 'error',
        message: 'I encountered an error processing your request. Please try again.',
        data: null
      };
    } finally {
      this.isProcessing = false;
    }
  }

  // Analyze query intent using natural language processing
  async analyzeQueryIntent(query) {
    const lowerQuery = query.toLowerCase();
    
    // Flight search patterns
    if (this.matchesPattern(lowerQuery, [
      'find flights', 'search flights', 'show me flights', 'flights from', 'flights to',
      'cheapest flights', 'best flights', 'direct flights', 'non-stop flights'
    ])) {
      return { type: 'flight_search', confidence: 0.9 };
    }

    // Price inquiry patterns
    if (this.matchesPattern(lowerQuery, [
      'price', 'cost', 'expensive', 'cheap', 'budget', 'affordable',
      'how much', 'pricing', 'deal', 'discount'
    ])) {
      return { type: 'price_inquiry', confidence: 0.8 };
    }

    // Recommendation patterns
    if (this.matchesPattern(lowerQuery, [
      'recommend', 'suggest', 'best', 'good', 'alternative', 'options',
      'what should', 'which is better', 'compare'
    ])) {
      return { type: 'recommendation', confidence: 0.8 };
    }

    // Complex search patterns
    if (this.matchesPattern(lowerQuery, [
      'find me the best', 'show me options', 'what are the', 'help me find',
      'i need', 'looking for', 'can you help'
    ])) {
      return { type: 'complex_search', confidence: 0.7 };
    }

    // General question patterns
    return { type: 'general_question', confidence: 0.5 };
  }

  // Check if query matches any patterns
  matchesPattern(query, patterns) {
    return patterns.some(pattern => query.includes(pattern));
  }

  // Handle flight search queries
  async handleFlightSearch(query, intent, searchContext) {
    try {
      // Extract search parameters from query
      const searchParams = await this.extractSearchParams(query, searchContext);
      
      if (!searchParams.origin || !searchParams.destination) {
        return {
          type: 'clarification',
          message: 'I need to know your origin and destination airports. Could you please specify where you\'re flying from and to?',
          data: null
        };
      }

      // Perform intelligent search
      const searchResults = await this.performIntelligentSearch(searchParams);
      
      return {
        type: 'flight_search',
        message: `I found ${searchResults.length} flights for your search. Here are the best options:`,
        data: {
          flights: searchResults,
          searchParams: searchParams,
          recommendations: await this.generateSearchRecommendations(searchResults, searchParams)
        }
      };

    } catch (error) {
      console.error('Flight search error:', error);
      return {
        type: 'error',
        message: 'I had trouble searching for flights. Please try again with more specific details.',
        data: null
      };
    }
  }

  // Handle price inquiry queries
  async handlePriceInquiry(query, intent, searchContext) {
    try {
      const searchParams = await this.extractSearchParams(query, searchContext);
      const priceAnalysis = await this.analyzePrices(searchParams);
      
      return {
        type: 'price_analysis',
        message: `Here's the price analysis for ${searchParams.origin} to ${searchParams.destination}:`,
        data: {
          analysis: priceAnalysis,
          recommendations: await this.generatePriceRecommendations(priceAnalysis)
        }
      };

    } catch (error) {
      console.error('Price inquiry error:', error);
      return {
        type: 'error',
        message: 'I couldn\'t analyze the prices. Please try again.',
        data: null
      };
    }
  }

  // Handle recommendation queries
  async handleRecommendation(query, intent, searchContext) {
    try {
      const searchParams = await this.extractSearchParams(query, searchContext);
      const recommendations = await this.generateRecommendations(searchParams, query);
      
      return {
        type: 'recommendations',
        message: 'Here are my recommendations based on your query:',
        data: {
          recommendations: recommendations,
          searchParams: searchParams
        }
      };

    } catch (error) {
      console.error('Recommendation error:', error);
      return {
        type: 'error',
        message: 'I couldn\'t generate recommendations. Please try again.',
        data: null
      };
    }
  }

  // Handle complex search queries
  async handleComplexSearch(query, intent, searchContext) {
    try {
      const searchParams = await this.extractSearchParams(query, searchContext);
      const complexResults = await this.performComplexSearch(searchParams, query);
      
      return {
        type: 'complex_search',
        message: 'I\'ve performed a comprehensive search based on your requirements:',
        data: {
          results: complexResults,
          searchParams: searchParams,
          insights: await this.generateSearchInsights(complexResults, query)
        }
      };

    } catch (error) {
      console.error('Complex search error:', error);
      return {
        type: 'error',
        message: 'I couldn\'t complete the complex search. Please try again with more specific details.',
        data: null
      };
    }
  }

  // Handle general questions
  async handleGeneralQuestion(query, intent) {
    const responses = {
      'hello': 'Hello! I\'m your AI flight assistant. I can help you search for flights, compare prices, and provide travel recommendations. What would you like to know?',
      'help': 'I can help you with:\n• Finding flights between cities\n• Comparing prices and deals\n• Recommending the best travel options\n• Analyzing flight trends\n• Providing travel tips\n\nJust ask me anything about flights!',
      'what can you do': 'I\'m an AI flight assistant that can:\n• Search for flights using natural language\n• Find the best deals and alternatives\n• Analyze prices and trends\n• Recommend travel options\n• Answer questions about airports and destinations\n• Help with complex travel planning\n\nTry asking me something like "Find me cheap flights from New York to London"!',
      'default': 'I\'m here to help with your flight search needs! You can ask me to find flights, compare prices, or get travel recommendations. What would you like to know?'
    };

    const lowerQuery = query.toLowerCase();
    let response = responses.default;

    for (const [key, value] of Object.entries(responses)) {
      if (lowerQuery.includes(key)) {
        response = value;
        break;
      }
    }

    return {
      type: 'general',
      message: response,
      data: null
    };
  }

  // Extract search parameters from natural language query
  async extractSearchParams(query, searchContext) {
    const params = {
      origin: null,
      destination: null,
      depart: null,
      ret: null,
      adults: 1,
      cabin: 'ECONOMY',
      maxPrice: null,
      nonstopOnly: false,
      refundableOnly: false
    };

    console.log('Extracting params from query:', query);

    // Extract origin and destination
    const airportPattern = /\b([A-Z]{3})\b/g;
    const airports = query.match(airportPattern);
    
    if (airports && airports.length >= 2) {
      params.origin = airports[0];
      params.destination = airports[1];
    } else {
      // Try to extract from city names
      const cityMappings = {
        'new york': 'JFK', 'nyc': 'JFK', 'manhattan': 'JFK',
        'los angeles': 'LAX', 'la': 'LAX',
        'san francisco': 'SFO', 'sf': 'SFO',
        'chicago': 'ORD', 'miami': 'MIA',
        'seattle': 'SEA', 'boston': 'BOS',
        'london': 'LHR', 'paris': 'CDG',
        'tokyo': 'NRT', 'sydney': 'SYD'
      };

      for (const [city, code] of Object.entries(cityMappings)) {
        if (query.toLowerCase().includes(city)) {
          if (!params.origin) {
            params.origin = code;
          } else if (!params.destination) {
            params.destination = code;
          }
        }
      }
    }

    // Extract dates
    const datePattern = /(\d{1,2}\/\d{1,2}\/\d{4}|\d{4}-\d{2}-\d{2})/g;
    const dates = query.match(datePattern);
    if (dates && dates.length >= 1) {
      params.depart = dates[0];
      if (dates.length >= 2) {
        params.ret = dates[1];
      }
    } else {
      // If no specific date mentioned, use a future date
      const today = new Date();
      const futureDate = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
      params.depart = futureDate.toISOString().split('T')[0];
      console.log('No date found, using future date:', params.depart);
    }

    // Extract preferences
    if (query.toLowerCase().includes('non-stop') || query.toLowerCase().includes('direct')) {
      params.nonstopOnly = true;
    }
    if (query.toLowerCase().includes('refundable')) {
      params.refundableOnly = true;
    }
    if (query.toLowerCase().includes('business')) {
      params.cabin = 'BUSINESS';
    }
    if (query.toLowerCase().includes('first')) {
      params.cabin = 'FIRST';
    }

    // Extract price limit
    const priceMatch = query.match(/\$(\d+)/);
    if (priceMatch) {
      params.maxPrice = parseInt(priceMatch[1]);
    }

    // Use search context if available
    if (searchContext) {
      Object.assign(params, searchContext);
    }

    console.log('Final extracted params:', params);
    return params;
  }

  // Perform intelligent flight search
  async performIntelligentSearch(searchParams) {
    try {
      // Ensure we have a valid date
      if (!searchParams.depart) {
        const today = new Date();
        const futureDate = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
        searchParams.depart = futureDate.toISOString().split('T')[0];
      }
      
      // Clean up null values
      const cleanParams = Object.fromEntries(
        Object.entries(searchParams).filter(([_, value]) => value !== null)
      );
      
      const response = await fetch('http://localhost:3000/api/flights/search?' + new URLSearchParams({
        ...cleanParams,
        includeEnhanced: true
      }));
      const data = await response.json();
      return data.items || [];
    } catch (error) {
      console.error('Search error:', error);
      return [];
    }
  }

  // Perform complex search with multiple criteria
  async performComplexSearch(searchParams, query) {
    const results = {
      primary: await this.performIntelligentSearch(searchParams),
      alternatives: [],
      deals: [],
      recommendations: []
    };

    // Find alternative dates if no specific date
    if (!searchParams.depart) {
      const alternativeDates = await this.findAlternativeDates(searchParams);
      results.alternatives = alternativeDates;
    }

    // Find deals and promotions
    results.deals = await this.findDeals(searchParams);

    // Generate recommendations
    results.recommendations = await this.generateRecommendations(searchParams, query);

    return results;
  }

  // Analyze prices and trends
  async analyzePrices(searchParams) {
    try {
      const response = await fetch('/api/ai/price-analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(searchParams)
      });
      return await response.json();
    } catch (error) {
      console.error('Price analysis error:', error);
      return { error: 'Price analysis unavailable' };
    }
  }

  // Generate recommendations
  async generateRecommendations(searchParams, query) {
    try {
      const response = await fetch('/api/ai/recommendations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ searchParams, query })
      });
      return await response.json();
    } catch (error) {
      console.error('Recommendations error:', error);
      return { error: 'Recommendations unavailable' };
    }
  }

  // Find alternative dates
  async findAlternativeDates(searchParams) {
    const dates = [];
    const today = new Date();
    
    for (let i = 1; i <= 30; i++) {
      const date = new Date(today.getTime() + i * 24 * 60 * 60 * 1000);
      dates.push(date.toISOString().split('T')[0]);
    }
    
    return dates.slice(0, 7); // Return next 7 days
  }

  // Find deals and promotions
  async findDeals(searchParams) {
    try {
      const response = await fetch('/api/ai/deals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(searchParams)
      });
      return await response.json();
    } catch (error) {
      console.error('Deals error:', error);
      return [];
    }
  }

  // Generate search recommendations
  async generateSearchRecommendations(flights, searchParams) {
    const recommendations = [];
    
    if (flights.length === 0) {
      recommendations.push({
        type: 'no_results',
        message: 'No flights found. Try different dates or nearby airports.',
        suggestions: ['Check alternative dates', 'Try nearby airports', 'Consider different airlines']
      });
    } else {
      const avgPrice = flights.reduce((sum, f) => sum + f.price.total, 0) / flights.length;
      const nonstopFlights = flights.filter(f => f.stops === 0);
      
      if (nonstopFlights.length > 0) {
        recommendations.push({
          type: 'nonstop_available',
          message: `${nonstopFlights.length} non-stop flights available`,
          suggestions: ['Consider non-stop for convenience', 'Check if price difference is worth it']
        });
      }
      
      if (avgPrice < 300) {
        recommendations.push({
          type: 'good_deal',
          message: 'Prices are below average - good time to book!',
          suggestions: ['Book soon to secure these prices', 'Consider flexible dates for better deals']
        });
      }
    }
    
    return recommendations;
  }

  // Generate price recommendations
  async generatePriceRecommendations(priceAnalysis) {
    const recommendations = [];
    
    if (priceAnalysis.trend === 'increasing') {
      recommendations.push({
        type: 'price_trend',
        message: 'Prices are trending upward',
        suggestion: 'Book soon to avoid higher prices'
      });
    } else if (priceAnalysis.trend === 'decreasing') {
      recommendations.push({
        type: 'price_trend',
        message: 'Prices are trending downward',
        suggestion: 'Wait a bit for potentially better deals'
      });
    }
    
    return recommendations;
  }

  // Generate search insights
  async generateSearchInsights(results, query) {
    const insights = [];
    
    if (results.primary && results.primary.length > 0) {
      insights.push({
        type: 'search_success',
        message: `Found ${results.primary.length} flights matching your criteria`
      });
    }
    
    if (results.alternatives && results.alternatives.length > 0) {
      insights.push({
        type: 'alternatives',
        message: `Found ${results.alternatives.length} alternative dates to consider`
      });
    }
    
    if (results.deals && results.deals.length > 0) {
      insights.push({
        type: 'deals',
        message: `Found ${results.deals.length} special deals and promotions`
      });
    }
    
    return insights;
  }

  // Get conversation history
  getConversationHistory() {
    return this.conversationHistory;
  }

  // Clear conversation history
  clearConversation() {
    this.conversationHistory = [];
    this.context = {
      currentSearch: null,
      userPreferences: {},
      lastResults: null
    };
  }

  // Get available MCP servers
  getMCPServers() {
    return Array.from(this.mcpServers.values());
  }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = FlightAIChatbot;
}
