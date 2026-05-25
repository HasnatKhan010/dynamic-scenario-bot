// Route Visualization Component
// Shows animated route calculation with algorithm comparison

import React, { useState, useEffect } from 'react';
import { MapPin, Navigation, Timer, DollarSign } from 'lucide-react';

const RouteVisualization = ({ pickup, delivery, algorithm }) => {
  const [progress, setProgress] = useState(0);
  const [nodes, setNodes] = useState([]);
  const [isAnimating, setIsAnimating] = useState(false);

  // Calculate route nodes (simulated A* exploration)
  const calculateNodes = () => {
    if (!pickup || !delivery) return [];
    
    const steps = 10;
    const path = [];
    
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      // Add some variation for realistic path
      const variation = Math.sin(t * Math.PI) * 0.01;
      path.push({
        lat: pickup[0] + (delivery[0] - pickup[0]) * t + variation,
        lon: pickup[1] + (delivery[1] - pickup[1]) * t + variation,
        explored: false
      });
    }
    return path;
  };

  const startAnimation = () => {
    setIsAnimating(true);
    setProgress(0);
    setNodes(calculateNodes().map(n => ({ ...n, explored: false })));
  };

  useEffect(() => {
    if (!isAnimating) return;

    const timer = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          setIsAnimating(false);
          return 100;
        }
        return prev + 5;
      });

      setNodes(prev => {
        const exploredCount = Math.floor((progress / 100) * prev.length);
        return prev.map((node, idx) => ({
          ...node,
          explored: idx <= exploredCount
        }));
      });
    }, 100);

    return () => clearInterval(timer);
  }, [isAnimating, progress]);

  const getAlgorithmDescription = () => {
    const descriptions = {
      'A*': {
        icon: '🎯',
        title: 'A* Pathfinding',
        desc: 'Uses heuristic (straight-line distance) to guide search toward goal',
        complexity: 'O(b^d)',
        optimal: true
      },
      'BFS': {
        icon: '🔄',
        title: 'Breadth-First Search',
        desc: 'Explores all neighbors at same distance before going deeper',
        complexity: 'O(V + E)',
        optimal: true
      },
      'DFS': {
        icon: '📚',
        title: 'Depth-First Search',
        desc: 'Explores as deep as possible before backtracking',
        complexity: 'O(V + E)',
        optimal: false
      },
      'UCS': {
        icon: '💰',
        title: 'Uniform Cost Search',
        desc: 'Explores paths by total cost, guarantees cheapest solution',
        complexity: 'O(b^(C*/ε))',
        optimal: true
      },
      'Greedy': {
        icon: '⚡',
        title: 'Greedy Best-First',
        desc: 'Always picks option that looks best right now',
        complexity: 'O(b^m)',
        optimal: false
      },
      'Genetic': {
        icon: '🧬',
        title: 'Genetic Algorithm',
        desc: 'Evolves population of solutions through selection & mutation',
        complexity: 'O(g × p × n)',
        optimal: false
      }
    };
    return descriptions[algorithm] || descriptions['A*'];
  };

  const algoInfo = getAlgorithmDescription();

  return (
    <div className="bg-gradient-to-br from-indigo-900 to-purple-900 rounded-xl p-4 text-white">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-lg flex items-center gap-2">
          <Navigation size={20} className="text-indigo-400" />
          Route Calculation: {algoInfo.title}
        </h3>
        <button 
          onClick={startAnimation}
          disabled={isAnimating}
          className={`px-4 py-2 rounded-lg font-semibold ${
            isAnimating 
              ? 'bg-gray-600 cursor-not-allowed' 
              : 'bg-indigo-600 hover:bg-indigo-700'
          }`}
        >
          {isAnimating ? 'Calculating...' : 'Visualize'}
        </button>
      </div>

      {/* Algorithm Info */}
      <div className="bg-white/10 rounded-lg p-3 mb-4">
        <div className="flex items-center gap-3 mb-2">
          <span className="text-3xl">{algoInfo.icon}</span>
          <div>
            <div className="font-bold">{algoInfo.title}</div>
            <div className="text-sm opacity-80">{algoInfo.desc}</div>
          </div>
        </div>
        <div className="flex gap-4 text-xs">
          <span className="bg-purple-600 px-2 py-1 rounded">Complexity: {algoInfo.complexity}</span>
          <span className={`px-2 py-1 rounded ${algoInfo.optimal ? 'bg-green-600' : 'bg-yellow-600'}`}>
            {algoInfo.optimal ? '✓ Optimal' : '⚠ May not be optimal'}
          </span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-4">
        <div className="flex justify-between text-sm mb-1">
          <span>Exploration Progress</span>
          <span>{progress}%</span>
        </div>
        <div className="h-3 bg-gray-700 rounded-full overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-100"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Route Path Visualization */}
      <div className="relative h-32 bg-gray-800 rounded-lg overflow-hidden mb-4">
        <div className="absolute inset-0 flex items-center justify-between px-4">
          <div className="flex flex-col items-center">
            <MapPin size={24} className="text-green-400" />
            <span className="text-xs mt-1">Pickup</span>
          </div>
          
          {/* Path nodes */}
          <div className="flex-1 mx-4 relative h-2">
            <div className="absolute inset-0 bg-gray-600 rounded-full" />
            <div 
              className="absolute inset-y-0 left-0 bg-gradient-to-r from-green-500 to-blue-500 rounded-full transition-all duration-100"
              style={{ width: `${progress}%` }}
            />
            {nodes.map((node, idx) => (
              <div
                key={idx}
                className={`absolute top-1/2 transform -translate-y-1/2 w-3 h-3 rounded-full transition-all duration-300 ${
                  node.explored 
                    ? 'bg-blue-400 scale-100' 
                    : 'bg-gray-500 scale-50'
                }`}
                style={{ left: `${(idx / (nodes.length - 1)) * 100}%` }}
              />
            ))}
          </div>
          
          <div className="flex flex-col items-center">
            <Navigation size={24} className="text-red-400" />
            <span className="text-xs mt-1">Delivery</span>
          </div>
        </div>
      </div>

      {/* Metrics */}
      {progress === 100 && (
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-blue-600 rounded-lg p-3 text-center">
            <Timer size={20} className="mx-auto mb-1" />
            <div className="font-bold">12.5 min</div>
            <div className="text-xs opacity-80">Est. Time</div>
          </div>
          <div className="bg-green-600 rounded-lg p-3 text-center">
            <Navigation size={20} className="mx-auto mb-1" />
            <div className="font-bold">8.3 km</div>
            <div className="text-xs opacity-80">Distance</div>
          </div>
          <div className="bg-purple-600 rounded-lg p-3 text-center">
            <DollarSign size={20} className="mx-auto mb-1" />
            <div className="font-bold">PKR 250</div>
            <div className="text-xs opacity-80">Est. Cost</div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RouteVisualization;
