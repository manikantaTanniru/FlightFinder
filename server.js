const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

// Import AI Chatbot
const FlightAIChatbot = require('./ai-chatbot.js');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// Enhanced features without external MCP dependencies
const enhancedFeatures = {
  realTimeData: true,
  recommendations: true,
  priceAlerts: true,
  airportInfo: true,
  aiChatbot: true
};

// Initialize AI Chatbot
const aiChatbot = new FlightAIChatbot();

// Initialize AI Chatbot MCP servers
aiChatbot.initializeMCPServers().then(success => {
  if (success) {
    console.log('🤖 AI Chatbot MCP servers initialized');
  } else {
    console.log('⚠️ AI Chatbot running in basic mode');
  }
});

// Initialize Amadeus
let amadeus;
try {
  const Amadeus = require('amadeus');
  amadeus = new Amadeus({
    clientId: process.env.AMADEUS_API_KEY,
    clientSecret: process.env.AMADEUS_API_SECRET
  });
} catch (error) {
  console.warn('Amadeus not configured. Using mock data only.');
}

// Helper functions
function parseDuration(durationString) {
  const match = durationString.match(/PT(?:(\d+)H)?(?:(\d+)M)?/);
  if (!match) return 0;
  const hours = parseInt(match[1] || 0);
  const minutes = parseInt(match[2] || 0);
  return hours * 60 + minutes;
}

function getAirlineName(code) {
  const airlines = {
    'UA': 'United Airlines', 'AA': 'American Airlines', 'DL': 'Delta Air Lines',
    'AS': 'Alaska Airlines', 'WN': 'Southwest Airlines', 'B6': 'JetBlue Airways',
    'NK': 'Spirit Airlines', 'F9': 'Frontier Airlines', 'AC': 'Air Canada',
    'LH': 'Lufthansa', 'BA': 'British Airways', 'AF': 'Air France',
    'KL': 'KLM', 'EK': 'Emirates', 'QR': 'Qatar Airways'
  };
  return airlines[code] || code;
}

// Enhanced flight search with built-in features
app.get('/api/flights/search', async (req, res) => {
  try {
    const { 
      origin, destination, depart, ret, adults = '1', cabin = 'ECONOMY',
      maxPrice, nonstopOnly, refundableOnly, includeEnhanced = 'true'
    } = req.query;

    if (!origin || !destination || !depart) {
      return res.status(400).json({ 
        error: 'Missing required parameters: origin, destination, depart' 
      });
    }

    console.log('🔍 Enhanced flight search...');
    
    // Get basic flight data
    const basicFlights = await getBasicFlights({ origin, destination, depart, ret, adults, cabin });
    
    // Generate enhanced data
    const enhancedData = includeEnhanced === 'true' ? await generateEnhancedData({
      origin, destination, depart, ret, adults, cabin, flights: basicFlights
    }) : { realTimeData: {}, recommendations: {}, alerts: [] };

    // Apply client-side filters
    let filteredFlights = basicFlights;
    
    if (nonstopOnly === 'true') {
      filteredFlights = filteredFlights.filter(item => item.stops === 0);
    }
    
    if (refundableOnly === 'true') {
      filteredFlights = filteredFlights.filter(item => item.refundable === true);
    }

    if (maxPrice) {
      filteredFlights = filteredFlights.filter(item => item.price.total <= parseFloat(maxPrice));
    }

    res.json({ 
      items: filteredFlights,
      realTimeData: enhancedData.realTimeData,
      recommendations: enhancedData.recommendations,
      alerts: enhancedData.alerts,
      enhancedEnabled: enhancedFeatures.realTimeData
    });

  } catch (error) {
    console.error('Flight search error:', error);
    
    // Fallback to mock data
    console.log('API error, falling back to mock data');
    const mockData = getMockData(req.query);
    res.json({ 
      items: mockData,
      realTimeData: {},
      recommendations: {},
      alerts: [],
      enhancedEnabled: false
    });
  }
});

// Enhanced endpoints with built-in features
app.get('/api/airport/:code', async (req, res) => {
  try {
    const { code } = req.params;
    const airportInfo = await getAirportInfo(code);
    res.json(airportInfo);
  } catch (error) {
    res.status(500).json({ error: 'Failed to get airport info' });
  }
});

app.get('/api/destination/:destination', async (req, res) => {
  try {
    const { destination } = req.params;
    const destInfo = await getDestinationInfo(destination);
    res.json(destInfo);
  } catch (error) {
    res.status(500).json({ error: 'Failed to get destination info' });
  }
});

// Real-time flight status endpoint
app.get('/api/flight/:flightNumber/status', async (req, res) => {
  try {
    const { flightNumber } = req.params;
    const { date } = req.query;
    const status = await getFlightStatus(flightNumber, date);
    res.json(status);
  } catch (error) {
    res.status(500).json({ error: 'Failed to get flight status' });
  }
});

// Price alerts endpoint
app.post('/api/price-alerts', async (req, res) => {
  try {
    const { origin, destination, depart, maxPrice, email } = req.body;
    const alert = await createPriceAlert({ origin, destination, depart, maxPrice, email });
    res.json(alert);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create price alert' });
  }
});

// Airport search endpoint
app.get('/api/airports/search', async (req, res) => {
  try {
    const { keyword } = req.query;
    
    if (!keyword || keyword.length < 2) {
      return res.json({ data: [] });
    }

    if (!amadeus) {
      // Mock airport data
      const mockAirports = [
        { iataCode: 'SFO', name: 'San Francisco International Airport', city: 'San Francisco' },
        { iataCode: 'LAX', name: 'Los Angeles International Airport', city: 'Los Angeles' },
        { iataCode: 'SEA', name: 'Seattle-Tacoma International Airport', city: 'Seattle' },
        { iataCode: 'JFK', name: 'John F. Kennedy International Airport', city: 'New York' },
        { iataCode: 'LGA', name: 'LaGuardia Airport', city: 'New York' },
        { iataCode: 'ORD', name: 'O\'Hare International Airport', city: 'Chicago' },
        { iataCode: 'DFW', name: 'Dallas/Fort Worth International Airport', city: 'Dallas' },
        { iataCode: 'ATL', name: 'Hartsfield-Jackson Atlanta International Airport', city: 'Atlanta' },
        { iataCode: 'MIA', name: 'Miami International Airport', city: 'Miami' },
        { iataCode: 'LAS', name: 'McCarran International Airport', city: 'Las Vegas' }
      ];
      
      const filtered = mockAirports.filter(airport => 
        airport.iataCode.toLowerCase().includes(keyword.toLowerCase()) ||
        airport.name.toLowerCase().includes(keyword.toLowerCase()) ||
        airport.city.toLowerCase().includes(keyword.toLowerCase())
      );
      
      return res.json({ data: filtered });
    }

    const response = await amadeus.referenceData.locations.get({
      keyword: keyword,
      subType: 'AIRPORT'
    });

    const airports = response.data.map(airport => ({
      iataCode: airport.iataCode,
      name: airport.name,
      city: airport.address.cityName
    }));

    res.json({ data: airports });

  } catch (error) {
    console.error('Airport search error:', error);
    res.status(500).json({ error: 'Failed to search airports' });
  }
});

// AI Chatbot endpoints
app.post('/api/ai/chat', async (req, res) => {
  try {
    const { message, searchContext } = req.body;
    
    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    // Create a new chatbot instance for this request to avoid state issues
    const chatbot = new FlightAIChatbot();
    const response = await chatbot.processQuery(message, searchContext);
    res.json(response);
  } catch (error) {
    console.error('AI chat error:', error);
    res.status(500).json({ 
      type: 'error', 
      message: 'I encountered an error processing your request. Please try again.',
      data: null 
    });
  }
});

app.get('/api/ai/chat/history', (req, res) => {
  try {
    const history = aiChatbot.getConversationHistory();
    res.json({ history });
  } catch (error) {
    console.error('Chat history error:', error);
    res.status(500).json({ error: 'Failed to get chat history' });
  }
});

app.delete('/api/ai/chat/history', (req, res) => {
  try {
    aiChatbot.clearConversation();
    res.json({ message: 'Conversation history cleared' });
  } catch (error) {
    console.error('Clear chat error:', error);
    res.status(500).json({ error: 'Failed to clear chat history' });
  }
});

// AI-powered flight search
app.post('/api/ai/flight-search', async (req, res) => {
  try {
    const { searchParams, query } = req.body;
    
    // Perform intelligent search
    const response = await fetch(`${req.protocol}://${req.get('host')}/api/flights/search?${new URLSearchParams({
      ...searchParams,
      includeEnhanced: true
    })}`);
    
    const data = await response.json();
    
    // Add AI insights
    const aiInsights = await generateAIFlightInsights(data.items, searchParams, query);
    
    res.json({
      flights: data.items,
      realTimeData: data.realTimeData,
      recommendations: data.recommendations,
      alerts: data.alerts,
      aiInsights: aiInsights
    });
  } catch (error) {
    console.error('AI flight search error:', error);
    res.status(500).json({ error: 'AI flight search failed' });
  }
});

// AI price analysis
app.post('/api/ai/price-analysis', async (req, res) => {
  try {
    const { origin, destination, depart } = req.body;
    
    // Simulate price analysis
    const analysis = {
      currentPrice: Math.floor(Math.random() * 500) + 200,
      averagePrice: Math.floor(Math.random() * 400) + 250,
      trend: Math.random() > 0.5 ? 'increasing' : 'decreasing',
      bestTimeToBook: '2-3 weeks in advance',
      priceRange: {
        min: Math.floor(Math.random() * 200) + 150,
        max: Math.floor(Math.random() * 300) + 400
      },
      recommendations: [
        'Prices are currently below average',
        'Consider booking on weekdays for better deals',
        'Flexible dates can save up to 30%'
      ]
    };
    
    res.json(analysis);
  } catch (error) {
    console.error('Price analysis error:', error);
    res.status(500).json({ error: 'Price analysis failed' });
  }
});

// AI recommendations
app.post('/api/ai/recommendations', async (req, res) => {
  try {
    const { searchParams, query } = req.body;
    
    const recommendations = {
      airlines: ['United Airlines', 'American Airlines', 'Delta Air Lines'],
      routes: ['Consider connecting flights for better prices', 'Non-stop flights available'],
      timing: ['Book 2-3 weeks in advance', 'Tuesday-Thursday typically cheaper'],
      deals: ['Check for seasonal promotions', 'Sign up for airline newsletters'],
      tips: ['Pack light to avoid baggage fees', 'Check in online 24 hours before']
    };
    
    res.json(recommendations);
  } catch (error) {
    console.error('Recommendations error:', error);
    res.status(500).json({ error: 'Recommendations failed' });
  }
});

// AI deals and promotions
app.post('/api/ai/deals', async (req, res) => {
  try {
    const { origin, destination } = req.body;
    
    const deals = [
      {
        airline: 'United Airlines',
        discount: '15% off',
        code: 'SAVE15',
        validUntil: '2024-12-31',
        description: 'Save 15% on select routes'
      },
      {
        airline: 'American Airlines',
        discount: '$50 off',
        code: 'AA50',
        validUntil: '2024-12-25',
        description: 'Get $50 off your next flight'
      }
    ];
    
    res.json(deals);
  } catch (error) {
    console.error('Deals error:', error);
    res.status(500).json({ error: 'Deals failed' });
  }
});

// AI travel intelligence
app.post('/api/ai/travel-intelligence', async (req, res) => {
  try {
    const { destination, query } = req.body;
    
    const intelligence = {
      weather: {
        current: 'Sunny, 22°C',
        forecast: 'Clear skies for the next 5 days',
        recommendation: 'Perfect weather for travel'
      },
      airport: {
        status: 'Normal operations',
        delays: 'Minimal delays expected',
        tips: 'Arrive 2 hours early for international flights'
      },
      destination: {
        attractions: ['Space Needle', 'Pike Place Market', 'Chihuly Garden'],
        restaurants: ['Canlis', 'The Walrus and the Carpenter'],
        transportation: 'Light Rail, Uber, Taxi available'
      }
    };
    
    res.json(intelligence);
  } catch (error) {
    console.error('Travel intelligence error:', error);
    res.status(500).json({ error: 'Travel intelligence failed' });
  }
});

app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    amadeusConfigured: !!amadeus,
    enhancedEnabled: enhancedFeatures.realTimeData,
    features: {
      realTimeData: enhancedFeatures.realTimeData,
      recommendations: enhancedFeatures.recommendations,
      priceAlerts: enhancedFeatures.priceAlerts,
      airportInfo: enhancedFeatures.airportInfo,
      aiChatbot: enhancedFeatures.aiChatbot
    }
  });
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'flights.html'));
});

// Enhanced data generation functions
async function generateEnhancedData({ origin, destination, depart, ret, adults, cabin, flights }) {
  const realTimeData = {};
  const recommendations = {};
  const alerts = [];

  // Generate real-time data for each flight
  for (const flight of flights) {
    const flightNumber = flight.segments[0].flightNumber;
    realTimeData[flightNumber] = {
      status: Math.random() > 0.1 ? 'On Time' : 'Delayed',
      gate: `G${Math.floor(Math.random() * 20) + 1}`,
      terminal: Math.random() > 0.5 ? 'Terminal 1' : 'Terminal 2',
      delay: Math.random() > 0.8 ? Math.floor(Math.random() * 60) : 0,
      weather: {
        temperature: Math.floor(Math.random() * 20) + 10,
        condition: ['Sunny', 'Cloudy', 'Rainy', 'Clear'][Math.floor(Math.random() * 4)]
      }
    };
  }

  // Generate travel recommendations
  recommendations.bestBookingTime = 'Book 2-3 weeks in advance for best prices';
  recommendations.alternativeAirports = getAlternativeAirports(origin, destination);
  recommendations.seasonalAdvice = getSeasonalAdvice(depart);
  recommendations.localTips = getLocalTips(destination);

  // Generate price alerts
  const avgPrice = flights.reduce((sum, f) => sum + f.price.total, 0) / flights.length;
  alerts.push({
    type: 'price_trend',
    message: `Prices are ${avgPrice > 300 ? 'higher' : 'lower'} than average`,
    recommendation: avgPrice > 300 ? 'Consider booking soon' : 'Good time to book'
  });

  if (Math.random() > 0.7) {
    alerts.push({
      type: 'deal_alert',
      message: 'Special promotion available!',
      discount: '10% off with code SAVE10'
    });
  }

  return { realTimeData, recommendations, alerts };
}

async function getAirportInfo(code) {
  const airports = {
    'SFO': { name: 'San Francisco International Airport', city: 'San Francisco', terminals: 4, facilities: ['WiFi', 'Restaurants', 'Shopping', 'Lounge'] },
    'LAX': { name: 'Los Angeles International Airport', city: 'Los Angeles', terminals: 9, facilities: ['WiFi', 'Restaurants', 'Shopping', 'Lounge', 'Spa'] },
    'SEA': { name: 'Seattle-Tacoma International Airport', city: 'Seattle', terminals: 2, facilities: ['WiFi', 'Restaurants', 'Shopping'] },
    'JFK': { name: 'John F. Kennedy International Airport', city: 'New York', terminals: 6, facilities: ['WiFi', 'Restaurants', 'Shopping', 'Lounge', 'Spa', 'Hotel'] },
    'ORD': { name: 'O\'Hare International Airport', city: 'Chicago', terminals: 4, facilities: ['WiFi', 'Restaurants', 'Shopping', 'Lounge'] },
    'DFW': { name: 'Dallas/Fort Worth International Airport', city: 'Dallas', terminals: 5, facilities: ['WiFi', 'Restaurants', 'Shopping', 'Lounge', 'Spa'] },
    'ATL': { name: 'Hartsfield-Jackson Atlanta International Airport', city: 'Atlanta', terminals: 2, facilities: ['WiFi', 'Restaurants', 'Shopping', 'Lounge'] },
    'MIA': { name: 'Miami International Airport', city: 'Miami', terminals: 3, facilities: ['WiFi', 'Restaurants', 'Shopping', 'Lounge', 'Spa'] }
  };

  return airports[code] || {
    name: `${code} Airport`,
    city: 'Unknown',
    terminals: 1,
    facilities: ['WiFi', 'Restaurants']
  };
}

async function getDestinationInfo(destination) {
  const destinations = {
    'SEA': {
      hotels: ['Marriott Seattle', 'Hyatt Regency Seattle', 'Four Seasons Seattle'],
      attractions: ['Space Needle', 'Pike Place Market', 'Chihuly Garden and Glass'],
      restaurants: ['Canlis', 'The Walrus and the Carpenter', 'Tilikum Place Cafe'],
      transportation: ['Light Rail', 'Uber', 'Taxi', 'Bus'],
      weather: { temperature: 15, condition: 'Cloudy' }
    },
    'SFO': {
      hotels: ['Fairmont San Francisco', 'Palace Hotel', 'St. Regis San Francisco'],
      attractions: ['Golden Gate Bridge', 'Alcatraz Island', 'Fisherman\'s Wharf'],
      restaurants: ['Gary Danko', 'State Bird Provisions', 'Swan Oyster Depot'],
      transportation: ['BART', 'Uber', 'Taxi', 'Cable Car'],
      weather: { temperature: 18, condition: 'Foggy' }
    },
    'LAX': {
      hotels: ['Beverly Hills Hotel', 'The Ritz-Carlton', 'Shutters on the Beach'],
      attractions: ['Hollywood Sign', 'Santa Monica Pier', 'Griffith Observatory'],
      restaurants: ['Nobu', 'Spago', 'Providence'],
      transportation: ['Uber', 'Taxi', 'Metro', 'Bus'],
      weather: { temperature: 22, condition: 'Sunny' }
    }
  };

  return destinations[destination] || {
    hotels: ['Local Hotels Available'],
    attractions: ['Local Attractions'],
    restaurants: ['Local Restaurants'],
    transportation: ['Uber', 'Taxi', 'Public Transport'],
    weather: { temperature: 20, condition: 'Clear' }
  };
}

async function getFlightStatus(flightNumber, date) {
  // Simulate real-time flight status
  const statuses = ['On Time', 'Delayed', 'Boarding', 'Departed', 'Arrived'];
  const status = statuses[Math.floor(Math.random() * statuses.length)];
  
  return {
    flightNumber,
    date,
    status,
    gate: `G${Math.floor(Math.random() * 20) + 1}`,
    terminal: Math.random() > 0.5 ? 'Terminal 1' : 'Terminal 2',
    delay: status === 'Delayed' ? Math.floor(Math.random() * 60) : 0,
    lastUpdated: new Date().toISOString()
  };
}

async function createPriceAlert({ origin, destination, depart, maxPrice, email }) {
  // Simulate price alert creation
  const alertId = `alert_${Date.now()}`;
  
  return {
    success: true,
    alertId,
    message: `Price alert created for ${origin} → ${destination} on ${depart}`,
    maxPrice: parseFloat(maxPrice),
    email,
    created: new Date().toISOString()
  };
}

function getAlternativeAirports(origin, destination) {
  const alternatives = {
    'SFO': ['OAK', 'SJC'],
    'LAX': ['BUR', 'LGB', 'SNA'],
    'SEA': ['BFI', 'PAE'],
    'JFK': ['LGA', 'EWR'],
    'ORD': ['MDW'],
    'DFW': ['DAL'],
    'ATL': ['PDK'],
    'MIA': ['FLL', 'PBI']
  };

  return {
    origin: alternatives[origin] || [],
    destination: alternatives[destination] || []
  };
}

function getSeasonalAdvice(departDate) {
  const month = new Date(departDate).getMonth();
  const advice = {
    0: 'January: Great time to travel, lower prices',
    1: 'February: Valentine\'s Day peak, book early',
    2: 'March: Spring break season, higher prices',
    3: 'April: Good weather, moderate prices',
    4: 'May: Memorial Day weekend peak',
    5: 'June: Summer travel begins, book early',
    6: 'July: Peak summer season, highest prices',
    7: 'August: Summer vacation peak',
    8: 'September: Back to school, prices drop',
    9: 'October: Fall travel, good deals',
    10: 'November: Thanksgiving peak, book early',
    11: 'December: Holiday season, highest prices'
  };

  return advice[month] || 'Check current travel trends';
}

function getLocalTips(destination) {
  const tips = {
    'SEA': ['Try the coffee culture', 'Visit during summer for best weather', 'Bring layers for unpredictable weather'],
    'SFO': ['Bring a jacket - it\'s always cool', 'Try the sourdough bread', 'Visit during fall for best weather'],
    'LAX': ['Traffic can be heavy, plan extra time', 'Try the food trucks', 'Visit during spring for best weather'],
    'JFK': ['Allow extra time for security', 'Try the pizza', 'Visit during fall for best weather'],
    'ORD': ['Chicago winters are cold', 'Try the deep dish pizza', 'Visit during summer for best weather']
  };

  return tips[destination] || ['Check local weather', 'Research local attractions', 'Plan for local customs'];
}

// Mock data function
function getMockData(params) {
  const baseFlights = [
    { airline: 'Alaska Airlines', code: 'AS', flightNumber: 'AS 335', price: 189, duration: 125, stops: 0 },
    { airline: 'United Airlines', code: 'UA', flightNumber: 'UA 2049', price: 208, duration: 120, stops: 0 },
    { airline: 'Delta Air Lines', code: 'DL', flightNumber: 'DL 1875', price: 232, duration: 130, stops: 1 },
    { airline: 'American Airlines', code: 'AA', flightNumber: 'AA 1432', price: 256, duration: 140, stops: 1 },
    { airline: 'Southwest Airlines', code: 'WN', flightNumber: 'WN 1234', price: 175, duration: 135, stops: 0 },
    { airline: 'JetBlue Airways', code: 'B6', flightNumber: 'B6 5678', price: 198, duration: 128, stops: 0 },
    { airline: 'Spirit Airlines', code: 'NK', flightNumber: 'NK 9012', price: 145, duration: 150, stops: 1 },
    { airline: 'Frontier Airlines', code: 'F9', flightNumber: 'F9 3456', price: 165, duration: 142, stops: 1 }
  ];

  const now = new Date(params.depart);
  return baseFlights.map((flight, i) => {
    const departAt = new Date(now.getTime() + i * 45 * 60000);
    const arriveAt = new Date(departAt.getTime() + flight.duration * 60000);
    
    let basePrice = flight.price;
    if (params.cabin === 'PREMIUM_ECONOMY') basePrice += 80;
    else if (params.cabin === 'BUSINESS') basePrice += 180;
    else if (params.cabin === 'FIRST') basePrice += 320;

    return {
      cabin: params.cabin,
      stops: flight.stops,
      refundable: i % 2 === 0,
      price: { 
        total: basePrice, 
        currency: 'USD' 
      },
      durationMinutes: flight.duration,
      segments: [{
        origin: params.origin.toUpperCase(),
        destination: params.destination.toUpperCase(),
        airline: flight.airline,
        flightNumber: flight.flightNumber,
        departAt: departAt.toISOString(),
        arriveAt: arriveAt.toISOString()
      }],
      fareBasis: ['Q', 'L', 'M', 'W', 'Y', 'B', 'H', 'K'][i % 8] + '21'
    };
  });
}

async function getBasicFlights(params) {
  // Use Amadeus API if available, otherwise return mock data
  if (amadeus) {
    try {
      // Check if date is in the past and adjust if needed
      const departDate = new Date(params.depart);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      if (departDate < today) {
        console.log('⚠️ Date is in the past, using mock data instead');
        return getMockData(params);
      }

      const searchParams = {
        originLocationCode: params.origin.toUpperCase(),
        destinationLocationCode: params.destination.toUpperCase(),
        departureDate: params.depart,
        adults: String(params.adults),
        travelClass: params.cabin,
        max: 25
      };

      if (params.ret) searchParams.returnDate = params.ret;

      const response = await amadeus.shopping.flightOffersSearch.get(searchParams);
      
      if (!response.data) {
        return getMockData(params);
      }

      return response.data.slice(0, 25).map(offer => {
        const itinerary = offer.itineraries[0];
        const segments = itinerary.segments.map(segment => ({
          origin: segment.departure.iataCode,
          destination: segment.arrival.iataCode,
          airline: getAirlineName(segment.carrierCode),
          flightNumber: `${segment.carrierCode} ${segment.number}`,
          departAt: segment.departure.at,
          arriveAt: segment.arrival.at
        }));

        const durationMinutes = parseDuration(itinerary.duration);
        const stops = segments.length - 1;
        const refundable = offer.pricingOptions?.refundable || false;

        return {
          cabin: params.cabin,
          stops: stops,
          refundable: refundable,
          price: {
            total: parseFloat(offer.price.total),
            currency: offer.price.currency
          },
          durationMinutes: durationMinutes,
          segments: segments,
          fareBasis: offer.travelerPricings?.[0]?.fareDetailsBySegment?.[0]?.fareBasis || 'N/A'
        };
      });
    } catch (error) {
      console.error('Amadeus API error:', error);
      return getMockData(params);
    }
  } else {
    return getMockData(params);
  }
}

// AI Flight Insights Generator
async function generateAIFlightInsights(flights, searchParams, query) {
  const insights = [];
  
  if (!flights || flights.length === 0) {
    insights.push({
      type: 'no_results',
      message: 'No flights found for your search criteria',
      suggestions: [
        'Try different dates',
        'Consider nearby airports',
        'Check alternative airlines'
      ]
    });
    return insights;
  }

  // Price analysis
  const prices = flights.map(f => f.price.total);
  const avgPrice = prices.reduce((sum, price) => sum + price, 0) / prices.length;
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);

  if (avgPrice < 300) {
    insights.push({
      type: 'price_insight',
      message: 'Great deals available! Average price is below $300',
      suggestion: 'Book soon to secure these prices'
    });
  } else if (avgPrice > 500) {
    insights.push({
      type: 'price_insight',
      message: 'Prices are higher than average',
      suggestion: 'Consider flexible dates or nearby airports'
    });
  }

  // Non-stop analysis
  const nonstopFlights = flights.filter(f => f.stops === 0);
  if (nonstopFlights.length > 0) {
    insights.push({
      type: 'route_insight',
      message: `${nonstopFlights.length} non-stop flights available`,
      suggestion: 'Non-stop flights offer convenience and time savings'
    });
  }

  // Duration analysis
  const durations = flights.map(f => f.durationMinutes);
  const avgDuration = durations.reduce((sum, dur) => sum + dur, 0) / durations.length;
  const shortestFlight = flights.find(f => f.durationMinutes === Math.min(...durations));

  if (shortestFlight) {
    insights.push({
      type: 'duration_insight',
      message: `Shortest flight: ${shortestFlight.airline} ${shortestFlight.flightNumber} (${Math.floor(avgDuration / 60)}h ${avgDuration % 60}m)`,
      suggestion: 'Consider shortest duration for time efficiency'
    });
  }

  // Refundable analysis
  const refundableFlights = flights.filter(f => f.refundable);
  if (refundableFlights.length > 0) {
    insights.push({
      type: 'flexibility_insight',
      message: `${refundableFlights.length} refundable flights available`,
      suggestion: 'Refundable tickets offer flexibility for uncertain travel plans'
    });
  }

  // Best value recommendation
  const bestValue = flights.reduce((best, current) => {
    const currentValue = current.price.total / current.durationMinutes;
    const bestValue = best.price.total / best.durationMinutes;
    return currentValue < bestValue ? current : best;
  });

  insights.push({
    type: 'best_value',
    message: `Best value: ${bestValue.airline} ${bestValue.flightNumber} at $${bestValue.price.total}`,
    suggestion: 'This flight offers the best price-to-duration ratio'
  });

  return insights;
}

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Enhanced Flight Search App running on http://localhost:${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
  console.log(`🔮 Enhanced Features: ${enhancedFeatures.realTimeData ? 'Enabled' : 'Disabled'}`);
  console.log(`   - Real-time data: ${enhancedFeatures.realTimeData ? '✅' : '❌'}`);
  console.log(`   - Recommendations: ${enhancedFeatures.recommendations ? '✅' : '❌'}`);
  console.log(`   - Price alerts: ${enhancedFeatures.priceAlerts ? '✅' : '❌'}`);
  console.log(`   - Airport info: ${enhancedFeatures.airportInfo ? '✅' : '❌'}`);
  console.log(`   - AI Chatbot: ${enhancedFeatures.aiChatbot ? '✅' : '❌'}`);
  if (amadeus) {
    console.log('✅ Amadeus API configured');
  } else {
    console.log('⚠️  Amadeus API not configured - using mock data only');
  }
});
