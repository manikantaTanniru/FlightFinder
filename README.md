# ✈️ Flight Finder Enhanced

A modern, feature-rich flight search application with real-time data, travel recommendations, and intelligent features. Built with Node.js/Express backend and vanilla JavaScript frontend, integrated with Amadeus API for real flight data.

## 🚀 Features

### ✈️ **Core Flight Search**
- **Real-time Flight Search** using Amadeus API
- **Airport Autocomplete** with smart suggestions
- **Flexible Date Selection** - One-way and round-trip flights
- **Multiple Passengers** - Support for 1-6 passengers
- **Cabin Class Selection** - Economy, Premium Economy, Business, First Class

### 🔮 **Enhanced Features**
- **Real-Time Flight Data** - Live status, gates, delays, weather
- **Travel Recommendations** - Booking tips, alternative airports, seasonal advice
- **Price Intelligence** - Trend analysis, deal alerts, smart recommendations
- **Airport Information** - Detailed terminal and facility data
- **Destination Insights** - Hotels, attractions, restaurants, transportation

### 🎨 **Advanced UI Features**
- **Interactive Modals** - Airport info, destination guides, flight status
- **Real-Time Data Panels** - Live flight tracking with visual indicators
- **Smart Filtering** - Non-stop, refundable, price range filters
- **Multiple Sorting** - Price, duration, departure, arrival, stops
- **Responsive Design** - Works on desktop, tablet, and mobile

## 🛠️ Technology Stack

- **Backend**: Node.js, Express.js
- **Frontend**: Vanilla JavaScript, HTML5, CSS3
- **API**: Amadeus Self-Service API
- **Styling**: Custom CSS with modern design patterns

## 📋 Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Amadeus API credentials (free tier available)

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Set Up API Credentials (Optional)
```bash
# Copy environment template
cp env.example .env

# Edit .env with your Amadeus API credentials
# Get free credentials at: https://developers.amadeus.com/
```

### 3. Start the Application
```bash
# Easy way
./start.sh

# Or with npm
npm start

# Or directly
node server.js
```

### 4. Access the App
Open `http://localhost:3000` in your browser

## 🎯 Usage

### **Basic Flight Search**
1. Enter origin and destination airports (e.g., "SFO" or "San Francisco")
2. Select departure date
3. Choose number of passengers and cabin class
4. Click "Search Flights"

### **Enhanced Features**
1. Click "🔮 Enhanced Features" to enable advanced features
2. Use the feature cards to access:
   - **Airport Information** - Detailed airport data
   - **Destination Insights** - Hotels, attractions, restaurants
   - **Flight Status** - Real-time flight tracking
   - **Price Alerts** - Set up price notifications

### **Advanced Filtering**
1. Click "⚙️ Advanced" to reveal additional filters
2. Use "Non-stop only" for direct flights
3. Set maximum price limit
4. Sort results by different criteria
5. Apply filters in real-time

## 🔧 API Endpoints

### **Flight Search**
```bash
GET /api/flights/search?origin=SFO&destination=SEA&depart=2024-12-15&includeEnhanced=true
```
**Response includes:**
- `items` - Flight results
- `realTimeData` - Live flight status, gates, delays
- `recommendations` - Travel tips and advice
- `alerts` - Price trends and deals

### **Airport Information**
```bash
GET /api/airport/SFO
```
**Response:** Airport name, terminals, facilities, city

### **Destination Information**
```bash
GET /api/destination/SEA
```
**Response:** Hotels, attractions, restaurants, transportation, weather

### **Flight Status**
```bash
GET /api/flight/UA1234/status?date=2024-12-15
```
**Response:** Real-time status, gate, terminal, delay

### **Price Alerts**
```bash
POST /api/price-alerts
Body: { "origin": "SFO", "destination": "SEA", "depart": "2024-12-15", "maxPrice": 300, "email": "user@example.com" }
```
**Response:** Alert creation confirmation

## 🎨 UI Features

### **Real-Time Data Panel**
- Live flight status updates with visual indicators
- Gate and terminal information
- Weather conditions at airports
- Delay notifications with live pulsing dots

### **Travel Recommendations Panel**
- Best booking time advice
- Alternative airport suggestions
- Seasonal travel tips
- Local destination insights

### **Price Alerts Panel**
- Price trend analysis
- Special deal notifications
- Booking recommendations
- Discount code alerts

### **Interactive Modals**
- **Airport Info Modal** - Detailed airport information
- **Destination Guide Modal** - Local attractions and services
- **Flight Status Modal** - Real-time flight tracking
- **Price Alert Modal** - Set up price notifications

## 🔍 Enhanced Features in Detail

### **1. Real-Time Flight Data**
- **Live Status Updates** - On Time, Delayed, Boarding, Departed, Arrived
- **Gate Information** - Real gate assignments (simulated)
- **Terminal Details** - Terminal 1, Terminal 2, etc.
- **Delay Notifications** - Random delay simulation
- **Weather Conditions** - Temperature and weather at airports

### **2. Travel Intelligence**
- **Smart Recommendations** - Context-aware travel advice
- **Alternative Airports** - SFO → OAK/SJC, LAX → BUR/LGB/SNA
- **Seasonal Advice** - Month-specific travel strategies
- **Local Tips** - Destination-specific recommendations

### **3. Price Intelligence**
- **Trend Analysis** - "Prices are higher/lower than average"
- **Deal Alerts** - Special promotions with discount codes
- **Smart Recommendations** - "Good time to book" or "Consider booking soon"
- **Price Alerts** - Email notifications when prices drop

### **4. Airport & Destination Data**
- **Airport Information** - Terminals, facilities, city details
- **Destination Insights** - Hotels, attractions, restaurants
- **Transportation Options** - Local transport information
- **Weather Data** - Current conditions and forecasts

## 🎯 Configuration

### **Environment Variables**
| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `AMADEUS_API_KEY` | Your Amadeus API key | No* | - |
| `AMADEUS_API_SECRET` | Your Amadeus API secret | No* | - |
| `PORT` | Server port | No | 3000 |
| `NODE_ENV` | Environment mode | No | development |

*Required for real flight data. App works with mock data if not provided.

## 🚀 Scripts

```bash
# Start the application
npm start

# Start with auto-restart (development)
npm run dev

# Start with custom script
./start.sh
```

## 🎨 Customization

### **Styling**
The app uses CSS custom properties for easy theming. Modify the `:root` variables in `flights.html`:

```css
:root {
  --bg: #0f172a;           /* Background color */
  --card: #0b1324;         /* Card background */
  --accent: #22d3ee;       /* Accent color */
  --ok: #34d399;           /* Success color */
  --warn: #f59e0b;         /* Warning color */
  --err: #ef4444;          /* Error color */
}
```

### **Adding New Features**
1. Add new API endpoints in `server.js`
2. Update the frontend to call new endpoints
3. Add UI components for new features
4. Test thoroughly with various scenarios

## 🔧 Troubleshooting

### **Common Issues**

**"Invalid API credentials" error**
- Check your `.env` file has correct credentials
- Verify API key and secret are active
- Ensure no extra spaces in credentials

**"Date is in the past" error**
- The app automatically uses mock data for past dates
- Use future dates for real API calls

**"No flights found"**
- Try different date ranges
- Check if airports are valid
- Verify API is working with health check

**Enhanced features not showing**
- Click "🔮 Enhanced Features" button
- Check browser console for errors
- Verify enhanced endpoints are responding

### **Debug Mode**
Enable debug logging by setting `NODE_ENV=development` in your `.env` file.

## 📱 Browser Support

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details

## 🙏 Acknowledgments

- [Amadeus for Developers](https://developers.amadeus.com/) for the flight API
- Modern CSS techniques and responsive design patterns
- Vanilla JavaScript best practices

## 📞 Support

For issues and questions:
1. Check the troubleshooting section
2. Review the Amadeus API documentation
3. Open an issue in the repository

---

**Ready to search for flights? Start the app and explore all the enhanced features!** 🚀✈️