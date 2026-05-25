// COMPLETE ALGORITHM DEMONSTRATION SYSTEM
// Shows ALL 8 search algorithms with visual map representation!

import React, { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import { Package, User, Activity, RefreshCw, Map, Play, BookOpen } from 'lucide-react';
import AlgorithmPanel from './components/AlgorithmPanel';
import JustificationModal from './components/JustificationModal';
import AlgorithmMap from './components/AlgorithmMap';
import AlgorithmAnimation from './components/AlgorithmAnimation';
import DriverComparisonModal from './components/DriverComparisonModal';
import { AStarDemo, BFSDemo, DFSDemo, UCSDemo, CSPDemo, GreedyDemo, GeneticDemo, HillClimbingDemo } from './components/AlgorithmDemos';
import CompleteOrderDemo from './components/CompleteOrderDemo';

const socket = io('http://localhost:5000');

function App() {
  const [orders, setOrders] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [stats, setStats] = useState({});
  const [algorithmStats, setAlgorithmStats] = useState({});
  const [notification, setNotification] = useState(null);
  const [showJustification, setShowJustification] = useState(false);
  const [activeTab, setActiveTab] = useState('demo');
  const [showComparison, setShowComparison] = useState(false);
  const [pendingOrder, setPendingOrder] = useState(null);

  // Fetch data
  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  const fetchData = () => {
    fetch('http://localhost:5000/api/orders').then(res => res.json()).then(setOrders).catch(console.error);
    fetch('http://localhost:5000/api/drivers').then(res => res.json()).then(setDrivers).catch(console.error);
    fetch('http://localhost:5000/api/stats').then(res => res.json()).then(setStats).catch(console.error);
    fetch('http://localhost:5000/api/algorithm-stats').then(res => res.json()).then(data => {
      const stats = {};
      Object.entries(data.stats || {}).forEach(([algo, info]) => {
        stats[algo.toLowerCase().replace(/[^a-z]/g, '')] = info.usage_count;
      });
      setAlgorithmStats(stats);
    }).catch(console.error);
  };

  // Socket listeners
  useEffect(() => {
    socket.on('order_update', (order) => {
      setOrders(prev => [...prev, order]);
      showNotification(`New: ${order.id} - ${order.algorithm_info?.algorithm || 'N/A'}`, 'success');
      setTimeout(fetchData, 500);
    });

    socket.on('order_status_change', (data) => {
      setOrders(prev => prev.map(o => o.id === data.order_id ? { ...o, status: data.status } : o));
    });

    socket.on('driver_location', (data) => {
      setDrivers(prev => prev.map(d => d.id === data.driver_id ? { ...d, location: data.location } : d));
    });

    return () => {
      socket.off('order_update');
      socket.off('order_status_change');
      socket.off('driver_location');
    };
  }, []);

  const showNotification = (message, type) => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const createOrder = () => {
    fetch('http://localhost:5000/api/orders', { method: 'POST' })
      .then(() => setTimeout(fetchData, 500));
  };

  const generateBulk = (count) => {
    fetch(`http://localhost:5000/api/generate-orders/${count}`)
      .then(() => {
        showNotification(`Generated ${count} orders!`, 'success');
        setTimeout(fetchData, 1000);
      });
  };

  const getAlgorithmBadge = (algo) => {
    const badges = {
      'A*': 'bg-blue-500', 'CSP': 'bg-green-500', 'Genetic': 'bg-purple-500',
      'Greedy': 'bg-yellow-500', 'BFS': 'bg-cyan-500', 'DFS': 'bg-pink-500',
      'UCS': 'bg-orange-500', 'Hill Climbing': 'bg-red-500'
    };
    return badges[algo] || 'bg-gray-500';
  };

  return (
    <div className="h-screen flex flex-col bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Header */}
      <header className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white shadow-2xl">
        <div className="px-6 py-3">
          <h1 className="text-2xl font-bold flex items-center gap-3">
            <Activity className="animate-pulse" size={28} />
            🔍 SEARCH ALGORITHMS - LIVE DEMONSTRATION
          </h1>
          <p className="text-xs text-purple-100">
            8 AI Algorithms • Visual Path Analysis • Real-Time Performance
          </p>
        </div>
        
        <div className="px-6 flex gap-2 border-t border-purple-400/30">
          <button
            onClick={() => setActiveTab('demo')}
            className={`px-6 py-2 font-semibold transition-all flex items-center gap-2 ${
              activeTab === 'demo' ? 'bg-green-500 text-white rounded-t-lg shadow-lg' : 'text-purple-100 hover:text-white bg-green-700/50'
            }`}
          >
            <Play size={18} />
            🎯 LIVE DEMO
          </button>
          <button
            onClick={() => setActiveTab('map')}
            className={`px-6 py-2 font-semibold transition-all flex items-center gap-2 ${
              activeTab === 'map' ? 'bg-white text-purple-700 rounded-t-lg shadow-lg' : 'text-purple-100 hover:text-white'
            }`}
          >
            <Map size={18} />
            🗺️ Map
          </button>
          <button
            onClick={() => setActiveTab('animate')}
            className={`px-6 py-2 font-semibold transition-all flex items-center gap-2 ${
              activeTab === 'animate' ? 'bg-white text-purple-700 rounded-t-lg shadow-lg' : 'text-purple-100 hover:text-white'
            }`}
          >
            ▶️ Step-by-Step
          </button>
          <button
            onClick={() => setActiveTab('learn')}
            className={`px-6 py-2 font-semibold transition-all flex items-center gap-2 ${
              activeTab === 'learn' ? 'bg-white text-purple-700 rounded-t-lg shadow-lg' : 'text-purple-100 hover:text-white'
            }`}
          >
            <BookOpen size={18} />
            📚 Learn
          </button>
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`px-6 py-2 font-semibold transition-all ${
              activeTab === 'dashboard' ? 'bg-white text-purple-700 rounded-t-lg shadow-lg' : 'text-purple-100 hover:text-white'
            }`}
          >
            📊 Stats
          </button>
        </div>
      </header>

      {/* Notification */}
      {notification && (
        <div className={`fixed top-20 right-4 z-50 px-6 py-3 rounded-lg shadow-2xl text-white ${
          notification.type === 'success' ? 'bg-green-500' : 'bg-blue-500'
        }`}>
          {notification.message}
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden p-4 gap-4">
        {activeTab === 'demo' ? (
          /* === DEMO VIEW - MAIN DEMONSTRATION === */
          <div className="flex-1 overflow-y-auto">
            <CompleteOrderDemo drivers={drivers} onComplete={() => fetchData()} />
            
            <div className="mt-4 bg-white rounded-xl p-4 shadow-lg">
              <h3 className="text-lg font-bold mb-3 text-purple-900">📋 What This Demo Shows:</h3>
              <div className="grid grid-cols-4 gap-4 text-sm">
                <div className="bg-purple-50 p-3 rounded-lg">
                  <div className="text-xl mb-1">1️⃣</div>
                  <div className="font-bold text-purple-700">Order Received</div>
                  <div className="text-xs text-gray-600">System receives new delivery request</div>
                </div>
                <div className="bg-yellow-50 p-3 rounded-lg">
                  <div className="text-xl mb-1">2️⃣</div>
                  <div className="font-bold text-yellow-700">Driver Selection</div>
                  <div className="text-xs text-gray-600">CSP/Greedy algorithm finds best driver</div>
                </div>
                <div className="bg-blue-50 p-3 rounded-lg">
                  <div className="text-xl mb-1">3️⃣</div>
                  <div className="font-bold text-blue-700">Route (A*)</div>
                  <div className="text-xs text-gray-600">A* calculates optimal path</div>
                </div>
                <div className="bg-green-50 p-3 rounded-lg">
                  <div className="text-xl mb-1">4️⃣</div>
                  <div className="font-bold text-green-700">Assignment</div>
                  <div className="text-xs text-gray-600">Order assigned to driver</div>
                </div>
              </div>
            </div>
          </div>
        ) : activeTab === 'map' ? (
          /* === MAP VIEW === */
          <>
            <div className="w-72 bg-white rounded-lg shadow-lg overflow-hidden flex flex-col">
              <div className="bg-indigo-600 text-white p-3">
                <h3 className="font-bold flex items-center gap-2">
                  <Package size={18} /> Orders ({orders.length})
                </h3>
              </div>
              <div className="flex-1 overflow-y-auto p-2 space-y-2">
                {orders.slice().reverse().slice(0, 40).map(order => (
                  <div 
                    key={order.id}
                    onClick={() => {
                      setSelectedOrder(order);
                      if (order.algorithm_info) setShowJustification(true);
                    }}
                    className={`border-2 rounded-lg p-2 cursor-pointer transition ${
                      selectedOrder?.id === order.id ? 'border-purple-500 bg-purple-50' : 'border-gray-200 bg-white'
                    }`}
                  >
                    <div className="flex justify-between text-xs mb-1">
                      <span className="font-bold">{order.id}</span>
                      <span className={`px-2 py-0.5 rounded text-white ${
                        order.status === 'delivered' ? 'bg-green-600' :
                        order.status === 'in_transit' ? 'bg-blue-600' :
                        order.status === 'assigned' ? 'bg-yellow-600' : 'bg-red-600'
                      }`}>
                        {order.status}
                      </span>
                    </div>
                    {order.algorithm_info && (
                      <div className={`${getAlgorithmBadge(order.algorithm_info.algorithm)} text-white text-xs px-2 py-1 rounded font-bold mb-1`}>
                        🔍 {order.algorithm_info.algorithm}
                      </div>
                    )}
                    <div className="text-xs text-gray-600">
                      <div>📍 {order.pickup}</div>
                      <div>🏁 {order.delivery}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex-1 bg-white rounded-lg shadow-lg overflow-hidden">
              <AlgorithmMap orders={orders.filter(o => o.status !== 'delivered')} drivers={drivers} selectedOrder={selectedOrder} />
            </div>

            <div className="w-72 space-y-3">
              <div className="bg-white rounded-lg shadow-lg p-3">
                <h3 className="font-bold text-sm mb-2">🔍 Algorithm Usage</h3>
                <div className="space-y-1.5">
                  {[
                    ['A*', algorithmStats.astar || 0],
                    ['CSP', algorithmStats.csp || 0],
                    ['Genetic', algorithmStats.genetic || 0],
                    ['Greedy', algorithmStats.greedy || 0],
                    ['BFS', algorithmStats.bfs || 0],
                    ['DFS', algorithmStats.dfs || 0],
                    ['UCS', algorithmStats.ucs || 0],
                    ['Hill Climbing', algorithmStats.hillclimbing || 0]
                  ].map(([algo, count]) => (
                    <div key={algo} className="flex justify-between items-center">
                      <span className={`${getAlgorithmBadge(algo)} text-white text-xs px-2 py-1 rounded font-bold flex-1`}>
                        {algo}
                      </span>
                      <span className="text-lg font-bold ml-2">{count}</span>
                    </div>
                  ))}
                </div>
              </div>

              {selectedOrder?.algorithm_info && (
                <div className="bg-white rounded-lg shadow-lg p-3">
                  <h3 className="font-bold text-sm mb-2">📋 {selectedOrder.id}</h3>
                  <div className={`${getAlgorithmBadge(selectedOrder.algorithm_info.algorithm)} text-white p-2 rounded mb-2`}>
                    <div className="font-bold text-sm">🔍 {selectedOrder.algorithm_info.algorithm}</div>
                    <div className="text-xs opacity-90">{selectedOrder.algorithm_info.execution_time_ms}ms</div>
                  </div>
                  <div className="text-xs text-gray-700 mb-2">
                    {selectedOrder.algorithm_info.justification?.substring(0, 100)}...
                  </div>
                  <button 
                    onClick={() => setShowJustification(true)}
                    className="w-full bg-purple-600 text-white text-xs py-2 rounded hover:bg-purple-700 font-semibold"
                  >
                    📖 Full Justification
                  </button>
                </div>
              )}

              <div className="bg-white rounded-lg shadow-lg p-3">
                <h3 className="font-bold text-sm mb-2">⚡ Actions</h3>
                <div className="space-y-2">
                  <button onClick={createOrder} className="w-full bg-indigo-600 text-white px-3 py-2 rounded hover:bg-indigo-700 font-semibold text-sm">
                    + Create Order
                  </button>
                  <button onClick={() => generateBulk(10)} className="w-full bg-green-600 text-white px-3 py-2 rounded hover:bg-green-700 font-semibold text-sm">
                    Generate 10
                  </button>
                  <button onClick={fetchData} className="w-full bg-orange-600 text-white px-3 py-2 rounded hover:bg-orange-700 font-semibold text-sm flex items-center justify-center gap-2">
                    <RefreshCw size={16} /> Refresh
                  </button>
                </div>
              </div>
            </div>
          </>
        ) : activeTab === 'animate' ? (
          /* === ANIMATION VIEW === */
          <>
            <div className="w-80 bg-white rounded-lg shadow-lg p-4 overflow-y-auto">
              <h3 className="font-bold mb-3 flex items-center gap-2">
                <Package size={20} /> Select Order to Animate
              </h3>
              <div className="space-y-2">
                {orders.filter(o => o.status === 'pending' || o.status === 'assigned').slice().reverse().slice(0, 20).map(order => (
                  <div 
                    key={order.id}
                    onClick={() => setPendingOrder(order)}
                    className={`border-2 rounded-lg p-3 cursor-pointer transition ${
                      pendingOrder?.id === order.id ? 'border-purple-500 bg-purple-50' : 'border-gray-200 bg-white'
                    }`}
                  >
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-bold">{order.id}</span>
                      <span className={`px-2 py-0.5 rounded text-xs text-white ${
                        order.priority === 'express' ? 'bg-red-600' : 'bg-blue-600'
                      }`}>
                        {order.priority}
                      </span>
                    </div>
                    <div className="text-xs text-gray-600">
                      <div>📍 {order.pickup}</div>
                      <div>🏁 {order.delivery}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto">
              {pendingOrder ? (
                <AlgorithmAnimation 
                  order={pendingOrder} 
                  drivers={drivers}
                  onComplete={(driver) => {
                    showNotification(`Selected: ${driver?.id || 'None'}`, 'success');
                  }}
                />
              ) : (
                <div className="bg-white rounded-lg shadow-lg p-8 text-center">
                  <div className="text-6xl mb-4">🔍</div>
                  <h3 className="text-xl font-bold mb-2">Algorithm Animation</h3>
                  <p className="text-gray-600 mb-4">
                    Select an order from the left panel to see how the search algorithm
                    evaluates each driver step-by-step and selects the best match.
                  </p>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="bg-yellow-50 p-3 rounded-lg">
                      <div className="font-bold text-yellow-700">⚡ Greedy</div>
                      <div className="text-gray-600">For express orders</div>
                    </div>
                    <div className="bg-green-50 p-3 rounded-lg">
                      <div className="font-bold text-green-700">🧠 CSP</div>
                      <div className="text-gray-600">For standard orders</div>
                    </div>
                  </div>
                </div>
              )}

              <div className="bg-white rounded-lg shadow-lg p-4">
                <h3 className="font-bold mb-3">🎯 What This Shows</h3>
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div className="text-center p-3 bg-blue-50 rounded-lg">
                    <div className="text-2xl mb-2">1️⃣</div>
                    <div className="font-semibold">Check Each Driver</div>
                    <div className="text-gray-600 text-xs">Distance, vehicle, capacity</div>
                  </div>
                  <div className="text-center p-3 bg-purple-50 rounded-lg">
                    <div className="text-2xl mb-2">2️⃣</div>
                    <div className="font-semibold">Calculate Score</div>
                    <div className="text-gray-600 text-xs">Distance × priority × vehicle</div>
                  </div>
                  <div className="text-center p-3 bg-green-50 rounded-lg">
                    <div className="text-2xl mb-2">3️⃣</div>
                    <div className="font-semibold">Select Best</div>
                    <div className="text-gray-600 text-xs">Lowest score wins</div>
                  </div>
                </div>
              </div>
            </div>
          </>
        ) : activeTab === 'learn' ? (
          /* === LEARN ALGORITHMS VIEW === */
          <div className="flex-1 overflow-y-auto space-y-6 p-2">
            <div className="bg-white rounded-xl p-6 shadow-lg">
              <h2 className="text-2xl font-bold mb-2 text-purple-900">📚 Search Algorithm Demonstrations</h2>
              <p className="text-gray-600">Interactive visual demos showing how each algorithm works step-by-step. Click "Run Demo" on each to see the animation!</p>
            </div>
            
            <div className="grid grid-cols-1 gap-6">
              {/* A* Pathfinding */}
              <AStarDemo />
              
              {/* BFS */}
              <BFSDemo />
              
              {/* DFS */}
              <DFSDemo />
              
              {/* UCS */}
              <UCSDemo />
              
              {/* CSP */}
              <CSPDemo />
              
              {/* Greedy */}
              <GreedyDemo />
              
              {/* Genetic */}
              <GeneticDemo />
              
              {/* Hill Climbing */}
              <HillClimbingDemo />
            </div>
          </div>
        ) : (
          /* === DASHBOARD VIEW === */
          <>
            <div className="w-80 bg-white rounded-lg shadow-lg p-4 overflow-y-auto">
              <h3 className="font-bold mb-3 flex items-center gap-2">
                <User size={20} /> Drivers ({drivers.length})
              </h3>
              <div className="space-y-2">
                {drivers.map(driver => (
                  <div key={driver.id} className="border-2 border-gray-200 rounded-lg p-2">
                    <div className="font-bold text-sm">{driver.name}</div>
                    <div className="text-xs text-gray-600">
                      <div>🚗 {driver.vehicle}</div>
                      <div>📦 Active: {driver.current_orders?.length || 0}</div>
                      <div>✅ Done: {driver.completed_today || 0}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto space-y-4">
              <AlgorithmPanel stats={algorithmStats} />
              
              <div className="grid grid-cols-4 gap-4">
                {[
                  ['Total Orders', stats.total_orders || 0, 'bg-blue-500'],
                  ['Active Drivers', stats.total_drivers || 0, 'bg-green-500'],
                  ['Delivered', stats.delivered || 0, 'bg-purple-500'],
                  ['Pending', stats.pending || 0, 'bg-red-500']
                ].map(([label, value, color]) => (
                  <div key={label} className={`${color} text-white rounded-lg p-4 shadow-lg`}>
                    <div className="text-2xl font-bold">{value}</div>
                    <div className="text-sm opacity-90">{label}</div>
                  </div>
                ))}
              </div>

              <div className="bg-white rounded-lg shadow-lg p-4">
                <h3 className="font-bold mb-3">Quick Actions</h3>
                <div className="grid grid-cols-4 gap-3">
                  <button onClick={createOrder} className="bg-blue-500 text-white px-4 py-3 rounded-lg font-semibold hover:bg-blue-600">
                    Create Order
                  </button>
                  <button onClick={() => generateBulk(10)} className="bg-green-500 text-white px-4 py-3 rounded-lg font-semibold hover:bg-green-600">
                    Generate 10
                  </button>
                  <button onClick={() => generateBulk(50)} className="bg-purple-500 text-white px-4 py-3 rounded-lg font-semibold hover:bg-purple-600">
                    Generate 50
                  </button>
                  <button onClick={fetchData} className="bg-orange-500 text-white px-4 py-3 rounded-lg font-semibold hover:bg-orange-600">
                    <RefreshCw size={18} className="inline" /> Refresh
                  </button>
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {showJustification && selectedOrder && (
        <JustificationModal order={selectedOrder} onClose={() => setShowJustification(false)} />
      )}

      {showComparison && selectedOrder && (
        <DriverComparisonModal order={selectedOrder} onClose={() => setShowComparison(false)} />
      )}
    </div>
  );
}

export default App;
