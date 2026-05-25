# Real-Time Delivery System

An AI-powered real-time delivery management system with route optimization using 7 different search algorithms.

## 🚀 Features

- **Real-time Updates**: WebSocket-based live tracking of drivers and orders
- **7 AI Algorithms**:
  - A\* - Pathfinding for optimal routes
  - CSP - Constraint Satisfaction for order-driver matching
  - Genetic Algorithm - Multi-delivery route optimization
  - Greedy - Fast urgent order assignment
  - UCS - Cost-optimal routing
  - Hill Climbing - Real-time route adjustment
  - BFS - Coverage area analysis
- **Interactive Map**: Live Islamabad map with driver/order tracking
- **Analytics Dashboard**: Real-time statistics and charts
- **Auto-simulation**: Automatic driver movement and order generation

## 📋 Prerequisites

- Python 3.8 or higher
- Node.js 14 or higher
- npm or yarn

## 🔧 Installation

### Backend Setup

1. Navigate to backend directory:

```bash
cd backend
```

2. Create virtual environment (recommended):

```bash
# Windows
python -m venv venv
venv\Scripts\activate

# Mac/Linux
python3 -m venv venv
source venv/bin/activate
```

3. Install dependencies:

```bash
pip install -r requirements.txt
```

4. Run backend:

```bash
python app.py
```

Backend will start on `http://localhost:5000`

### Frontend Setup

1. Navigate to frontend directory:

```bash
cd frontend
```

2. Install dependencies:

```bash
npm install
```

3. Start development server:

```bash
npm start
```

Frontend will open at `http://localhost:3000`

## 📖 Usage

1. Start the backend server first
2. Start the frontend development server
3. Open browser to `http://localhost:3000`
4. Use dashboard to:
   - Create individual orders
   - Generate bulk orders (10, 50, 100)
   - View real-time driver locations on map
   - Optimize driver routes with different algorithms
   - Monitor system statistics

## 🗂️ Project Structure

```
delivery-system/
├── backend/
│   ├── app.py                 # Main Flask app with all algorithms
│   └── requirements.txt       # Python dependencies
│
└── frontend/
    ├── public/
    │   └── index.html         # HTML template
    ├── src/
    │   ├── App.jsx            # Main React component
    │   ├── index.js           # React entry point
    │   └── index.css          # Tailwind CSS
    ├── package.json           # NPM dependencies
    ├── tailwind.config.js     # Tailwind configuration
    └── postcss.config.js      # PostCSS configuration
```

## 🧠 Algorithms Explained

| Algorithm         | Purpose                  | Use Case                                          |
| ----------------- | ------------------------ | ------------------------------------------------- |
| **A\***           | Pathfinding              | Calculate optimal path from driver to destination |
| **CSP**           | Assignment               | Match orders to drivers with constraints          |
| **Genetic**       | Optimization             | Solve TSP for drivers with 3+ orders              |
| **Greedy**        | Fast Assignment          | Assign nearest driver for express orders          |
| **UCS**           | Cost Optimization        | Find cheapest route considering fuel/time         |
| **Hill Climbing** | Incremental Optimization | Quick route adjustments                           |
| **BFS**           | Area Analysis            | Find all locations within delivery range          |

## 🎯 API Endpoints

- `GET /api/orders` - Get all orders
- `POST /api/orders` - Create new order
- `GET /api/drivers` - Get all drivers
- `GET /api/stats` - Get system statistics
- `GET /api/coverage-analysis` - BFS coverage analysis
- `POST /api/optimize-route/<driver_id>` - Optimize driver route
- `GET /api/generate-orders/<count>` - Generate bulk orders

## 🛠️ Technologies Used

### Backend

- Flask - Web framework
- Flask-SocketIO - WebSocket support
- Flask-CORS - Cross-origin support
- NumPy - Algorithm computations
- Geopy - Distance calculations

### Frontend

- React 18 - UI framework
- Leaflet - Interactive maps
- Socket.IO - Real-time updates
- Recharts - Data visualization
- Tailwind CSS - Styling
- Lucide React - Icons

## 📝 License

MIT License - Feel free to use this project for learning and development.

## 👥 Contributing

Contributions are welcome! Feel free to submit issues or pull requests.

## 📞 Support

For issues or questions, please open an issue on the repository.
