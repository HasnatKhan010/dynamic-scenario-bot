// Algorithm Demos - DELIVERY SYSTEM SPECIFIC EXAMPLES
// Each demo shows how the algorithm works in OUR project

import React, { useState, useEffect } from 'react';
import { Play, RotateCcw } from 'lucide-react';

// ==================== BFS - COVERAGE AREA ====================
export const BFSDemo = () => {
  const [layer, setLayer] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  
  const coverage = [
    { radius: '2km', areas: ['Blue Area'], customers: 50 },
    { radius: '5km', areas: ['F-6', 'F-7', 'G-6'], customers: 200 },
    { radius: '10km', areas: ['G-9', 'I-8', 'E-7'], customers: 500 },
    { radius: '15km', areas: ['DHA', 'Bahria'], customers: 1000 }
  ];

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setTimeout(() => {
      if (layer < coverage.length) setLayer(l => l + 1);
      else setIsPlaying(false);
    }, 700);
    return () => clearTimeout(timer);
  }, [isPlaying, layer]);

  return (
    <div className="bg-gradient-to-br from-cyan-800 to-cyan-600 rounded-xl p-4 text-white">
      <div className="flex justify-between items-start mb-3">
        <div>
          <h3 className="text-lg font-bold">🌊 BFS - Delivery Coverage Check</h3>
          <p className="text-xs opacity-80">Used in: find_coverage_area_bfs() | POST /api/orders Step 1</p>
        </div>
        <button onClick={() => { setLayer(0); setIsPlaying(true); }} className="bg-white/20 px-3 py-1 rounded flex items-center gap-1 text-sm">
          <Play size={14} /> Run
        </button>
      </div>
      
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-black/30 rounded p-3 relative h-40 flex items-center justify-center">
          {coverage.map((c, i) => (
            <div key={i} className={`absolute rounded-full border-2 transition-all ${i < layer ? 'opacity-100' : 'opacity-20'}`}
              style={{ width: `${(i+1)*35}px`, height: `${(i+1)*35}px`, borderColor: ['#22c55e','#3b82f6','#a855f7','#f97316'][i] }} />
          ))}
          <div className="bg-cyan-500 rounded-full w-6 h-6 flex items-center justify-center text-xs z-10">🏭</div>
        </div>
        <div className="text-xs space-y-2">
          <div className="font-bold">Expanding from Blue Area Warehouse:</div>
          {coverage.slice(0, layer).map((c, i) => (
            <div key={i} className="bg-black/30 p-1.5 rounded">
              <span className="text-cyan-300">{c.radius}:</span> {c.areas.join(', ')} ({c.customers} customers)
            </div>
          ))}
          <div className="mt-2 bg-cyan-900 p-2 rounded">
            <strong>WHY BFS?</strong> Explores layer by layer - perfect for "find all within X km"
          </div>
        </div>
      </div>
    </div>
  );
};

// ==================== DFS - WAREHOUSE SEARCH ====================
export const DFSDemo = () => {
  const [step, setStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  
  const path = [
    { depth: 0, name: 'Warehouse', icon: '🏭' },
    { depth: 1, name: 'Electronics', icon: '📱' },
    { depth: 2, name: 'Phones', icon: '📞' },
    { depth: 3, name: 'iPhone 15 ✓', icon: '✅' }
  ];

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setTimeout(() => {
      if (step < path.length) setStep(s => s + 1);
      else setIsPlaying(false);
    }, 600);
    return () => clearTimeout(timer);
  }, [isPlaying, step]);

  return (
    <div className="bg-gradient-to-br from-pink-800 to-pink-600 rounded-xl p-4 text-white">
      <div className="flex justify-between items-start mb-3">
        <div>
          <h3 className="text-lg font-bold">📚 DFS - Warehouse Inventory Search</h3>
          <p className="text-xs opacity-80">Used in: find_warehouse_path_dfs() | POST /api/orders Step 2</p>
        </div>
        <button onClick={() => { setStep(0); setIsPlaying(true); }} className="bg-white/20 px-3 py-1 rounded flex items-center gap-1 text-sm">
          <Play size={14} /> Search
        </button>
      </div>
      
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-black/30 rounded p-3">
          {path.map((p, i) => (
            <div key={i} style={{ marginLeft: p.depth * 12 }} className={`p-1.5 rounded mb-1 text-sm ${
              i < step ? p.name.includes('✓') ? 'bg-green-500' : 'bg-pink-700' : 'bg-gray-700/50'
            }`}>
              {p.icon} {p.name}
            </div>
          ))}
        </div>
        <div className="text-xs space-y-2">
          <div className="bg-black/30 p-2 rounded">
            <strong>Searching for:</strong> IPHONE_15
            <br/><strong>Warehouse:</strong> SAMPLE_WAREHOUSE in algorithms/dfs.py
          </div>
          <div className="bg-pink-900 p-2 rounded">
            <strong>WHY DFS?</strong> Goes deep first - efficient for hierarchical tree structures (Categories → Subcategories → Items)
          </div>
          {step >= path.length && <div className="bg-green-500 p-2 rounded text-center font-bold">Item found in {step} steps!</div>}
        </div>
      </div>
    </div>
  );
};

// ==================== CSP - DRIVER SELECTION ====================
export const CSPDemo = () => {
  const [step, setStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  
  const drivers = [
    { name: 'Ali (Bike)', check: '✗ Heavy order 25kg needs Van', pass: false },
    { name: 'Sara (Car)', check: '✗ At max capacity (3 orders)', pass: false },
    { name: 'Ahmed (Van)', check: '✓ All constraints pass!', pass: true }
  ];

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setTimeout(() => {
      if (step < drivers.length + 1) setStep(s => s + 1);
      else setIsPlaying(false);
    }, 700);
    return () => clearTimeout(timer);
  }, [isPlaying, step]);

  return (
    <div className="bg-gradient-to-br from-green-800 to-green-600 rounded-xl p-4 text-white">
      <div className="flex justify-between items-start mb-3">
        <div>
          <h3 className="text-lg font-bold">🧠 CSP - Constraint Driver Selection</h3>
          <p className="text-xs opacity-80">Used in: assign_driver_csp() | Standard/Economy orders</p>
        </div>
        <button onClick={() => { setStep(0); setIsPlaying(true); }} className="bg-white/20 px-3 py-1 rounded flex items-center gap-1 text-sm">
          <Play size={14} /> Check
        </button>
      </div>
      
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-black/30 rounded p-3 text-sm">
          <div className="font-bold mb-2">Checking constraints for 25kg order:</div>
          {drivers.map((d, i) => (
            <div key={i} className={`p-2 rounded mb-1 ${i < step ? d.pass ? 'bg-green-500' : 'bg-red-500/70' : 'bg-gray-700/50'}`}>
              {d.name}: {i < step ? d.check : '...'}
            </div>
          ))}
        </div>
        <div className="text-xs space-y-2">
          <div className="bg-black/30 p-2 rounded">
            <strong>Constraints:</strong>
            <div>• Vehicle capacity (bike≤5kg, car≤15kg, van≤30kg)</div>
            <div>• Driver capacity (&lt;3 orders)</div>
            <div>• Online status</div>
          </div>
          <div className="bg-green-900 p-2 rounded">
            <strong>WHY CSP?</strong> Checks ALL constraints before selecting - ensures valid assignment
          </div>
        </div>
      </div>
    </div>
  );
};

// ==================== GREEDY - EXPRESS ORDERS ====================
export const GreedyDemo = () => {
  const [step, setStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  
  const drivers = [
    { name: 'Ali Khan', distance: '5.2km' },
    { name: 'Sara Ahmed', distance: '1.8km', nearest: true },
    { name: 'Hassan Shah', distance: '3.4km' }
  ];

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setTimeout(() => {
      if (step < drivers.length + 1) setStep(s => s + 1);
      else setIsPlaying(false);
    }, 500);
    return () => clearTimeout(timer);
  }, [isPlaying, step]);

  return (
    <div className="bg-gradient-to-br from-yellow-700 to-yellow-500 rounded-xl p-4 text-white">
      <div className="flex justify-between items-start mb-3">
        <div>
          <h3 className="text-lg font-bold">⚡ Greedy - Express Order Assignment</h3>
          <p className="text-xs opacity-80">Used in: assign_driver_greedy() | Express priority orders</p>
        </div>
        <button onClick={() => { setStep(0); setIsPlaying(true); }} className="bg-white/20 px-3 py-1 rounded flex items-center gap-1 text-sm">
          <Play size={14} /> Find
        </button>
      </div>
      
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-black/30 rounded p-3 text-sm">
          <div className="font-bold mb-2">Finding nearest driver:</div>
          {drivers.map((d, i) => (
            <div key={i} className={`p-2 rounded mb-1 flex justify-between ${
              step > drivers.length && d.nearest ? 'bg-green-500 font-bold' : i < step ? 'bg-yellow-700' : 'bg-gray-700/50'
            }`}>
              <span>{d.name}</span>
              <span>{d.distance}</span>
            </div>
          ))}
          {step > drivers.length && <div className="bg-green-500 p-2 rounded mt-2 text-center font-bold">Selected: Sara Ahmed (1.8km)</div>}
        </div>
        <div className="text-xs space-y-2">
          <div className="bg-black/30 p-2 rounded">
            <strong>Express Order Logic:</strong>
            <div>• Speed is priority</div>
            <div>• Pick NEAREST available driver</div>
            <div>• No complex constraint checking</div>
          </div>
          <div className="bg-yellow-800 p-2 rounded">
            <strong>WHY GREEDY?</strong> Fastest decision - O(n) time, perfect for urgent orders
          </div>
        </div>
      </div>
    </div>
  );
};

// ==================== A* - ROUTE CALCULATION ====================
export const AStarDemo = () => {
  const [step, setStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  
  const nodes = [
    { from: 'Driver (F-6)', to: 'Junction', g: 1.2, h: 6.0, f: 7.2 },
    { from: 'Junction', to: 'Blue Area', g: 2.8, h: 4.4, f: 7.2 },
    { from: 'Blue Area', to: 'G-9 Entry', g: 5.1, h: 2.1, f: 7.2 },
    { from: 'G-9 Entry', to: 'Pickup ✓', g: 7.2, h: 0, f: 7.2 }
  ];

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setTimeout(() => {
      if (step < nodes.length) setStep(s => s + 1);
      else setIsPlaying(false);
    }, 600);
    return () => clearTimeout(timer);
  }, [isPlaying, step]);

  return (
    <div className="bg-gradient-to-br from-blue-800 to-blue-600 rounded-xl p-4 text-white">
      <div className="flex justify-between items-start mb-3">
        <div>
          <h3 className="text-lg font-bold">🗺️ A* - Route Calculation</h3>
          <p className="text-xs opacity-80">Used in: calculate_route_astar() | POST /api/orders Step 4</p>
        </div>
        <button onClick={() => { setStep(0); setIsPlaying(true); }} className="bg-white/20 px-3 py-1 rounded flex items-center gap-1 text-sm">
          <Play size={14} /> Calculate
        </button>
      </div>
      
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-black/30 rounded p-3 text-xs">
          <div className="font-bold mb-2">Route: Driver → Pickup (G-9)</div>
          {nodes.map((n, i) => (
            <div key={i} className={`p-1.5 rounded mb-1 flex justify-between ${i < step ? 'bg-blue-700' : 'bg-gray-700/50'}`}>
              <span>{n.from} → {n.to}</span>
              <span className="font-mono">f={n.f}</span>
            </div>
          ))}
          {step >= nodes.length && <div className="bg-green-500 p-2 rounded mt-2 text-center font-bold">Path found: 7.2km</div>}
        </div>
        <div className="text-xs space-y-2">
          <div className="bg-black/30 p-2 rounded font-mono">
            <strong>Formula:</strong> f(n) = g(n) + h(n)
            <div>g = actual distance traveled</div>
            <div>h = heuristic (straight-line to goal)</div>
          </div>
          <div className="bg-blue-900 p-2 rounded">
            <strong>WHY A*?</strong> Uses heuristic to find shortest path faster than BFS/Dijkstra
          </div>
        </div>
      </div>
    </div>
  );
};

// ==================== GENETIC - MULTI-STOP TSP ====================
export const GeneticDemo = () => {
  const [gen, setGen] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  
  const generations = [
    { route: 'A→B→C→D', distance: 15.2, fitness: 'Low' },
    { route: 'A→C→B→D', distance: 12.8, fitness: 'Medium' },
    { route: 'A→B→D→C', distance: 11.5, fitness: 'High' },
    { route: 'A→D→B→C', distance: 10.2, fitness: 'Optimal!' }
  ];

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setTimeout(() => {
      if (gen < generations.length) setGen(g => g + 1);
      else setIsPlaying(false);
    }, 800);
    return () => clearTimeout(timer);
  }, [isPlaying, gen]);

  return (
    <div className="bg-gradient-to-br from-purple-800 to-purple-600 rounded-xl p-4 text-white">
      <div className="flex justify-between items-start mb-3">
        <div>
          <h3 className="text-lg font-bold">🧬 Genetic - Multi-Stop Optimization</h3>
          <p className="text-xs opacity-80">Used in: optimize_route_genetic() | Driver has 3+ orders</p>
        </div>
        <button onClick={() => { setGen(0); setIsPlaying(true); }} className="bg-white/20 px-3 py-1 rounded flex items-center gap-1 text-sm">
          <Play size={14} /> Evolve
        </button>
      </div>
      
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-black/30 rounded p-3 text-sm">
          <div className="font-bold mb-2">Evolution (TSP):</div>
          {generations.slice(0, gen).map((g, i) => (
            <div key={i} className={`p-2 rounded mb-1 ${i === gen - 1 ? 'bg-purple-600' : 'bg-purple-800/50'}`}>
              Gen {(i+1)*5}: {g.route} = {g.distance}km
            </div>
          ))}
        </div>
        <div className="text-xs space-y-2">
          <div className="bg-black/30 p-2 rounded">
            <strong>When driver has 3+ orders:</strong>
            <div>• Find optimal delivery sequence</div>
            <div>• Crossover + Mutation</div>
            <div>• Survives fittest routes</div>
          </div>
          <div className="bg-purple-900 p-2 rounded">
            <strong>WHY GENETIC?</strong> TSP is NP-hard - genetic finds near-optimal fast
          </div>
        </div>
      </div>
    </div>
  );
};

// ==================== HILL CLIMBING - ROUTE SWAP ====================
export const HillClimbingDemo = () => {
  const [step, setStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  
  const steps = [
    { route: 'A→B', distance: 8.5 },
    { route: 'B→A (swap)', distance: 7.2, improved: true },
    { route: 'Try more swaps...', distance: 7.2, improved: false },
    { route: 'Local optimum!', distance: 7.2, final: true }
  ];

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setTimeout(() => {
      if (step < steps.length) setStep(s => s + 1);
      else setIsPlaying(false);
    }, 600);
    return () => clearTimeout(timer);
  }, [isPlaying, step]);

  return (
    <div className="bg-gradient-to-br from-red-800 to-red-600 rounded-xl p-4 text-white">
      <div className="flex justify-between items-start mb-3">
        <div>
          <h3 className="text-lg font-bold">⛰️ Hill Climbing - Route Refinement</h3>
          <p className="text-xs opacity-80">Used in: optimize_route_hill_climbing() | Driver has 2 orders</p>
        </div>
        <button onClick={() => { setStep(0); setIsPlaying(true); }} className="bg-white/20 px-3 py-1 rounded flex items-center gap-1 text-sm">
          <Play size={14} /> Optimize
        </button>
      </div>
      
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-black/30 rounded p-3 text-sm">
          {steps.slice(0, step).map((s, i) => (
            <div key={i} className={`p-2 rounded mb-1 ${s.final ? 'bg-green-500' : s.improved ? 'bg-green-600/70' : 'bg-red-800/50'}`}>
              {s.route}: {s.distance}km {s.improved && '✓'}
            </div>
          ))}
        </div>
        <div className="text-xs space-y-2">
          <div className="bg-black/30 p-2 rounded">
            <strong>For 2 orders:</strong>
            <div>• Try swapping delivery order</div>
            <div>• Keep if shorter</div>
            <div>• Stop when no improvement</div>
          </div>
          <div className="bg-red-900 p-2 rounded">
            <strong>WHY HILL CLIMBING?</strong> Simple & fast for small optimizations
          </div>
        </div>
      </div>
    </div>
  );
};

// ==================== UCS - CHEAPEST ROUTE ====================
export const UCSDemo = () => {
  const [step, setStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  
  const routes = [
    { name: 'Highway (toll)', cost: 120, details: 'Fast but toll: 80 PKR' },
    { name: 'City roads', cost: 95, details: 'More fuel: 95 PKR' },
    { name: 'Mixed route', cost: 65, details: 'Optimal: 65 PKR', best: true }
  ];

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setTimeout(() => {
      if (step < routes.length + 1) setStep(s => s + 1);
      else setIsPlaying(false);
    }, 700);
    return () => clearTimeout(timer);
  }, [isPlaying, step]);

  return (
    <div className="bg-gradient-to-br from-orange-800 to-orange-600 rounded-xl p-4 text-white">
      <div className="flex justify-between items-start mb-3">
        <div>
          <h3 className="text-lg font-bold">💰 UCS - Cheapest Route</h3>
          <p className="text-xs opacity-80">Used in: find_cheapest_route_ucs() | POST /api/orders Step 6</p>
        </div>
        <button onClick={() => { setStep(0); setIsPlaying(true); }} className="bg-white/20 px-3 py-1 rounded flex items-center gap-1 text-sm">
          <Play size={14} /> Compare
        </button>
      </div>
      
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-black/30 rounded p-3 text-sm">
          <div className="font-bold mb-2">Comparing route costs:</div>
          {routes.map((r, i) => (
            <div key={i} className={`p-2 rounded mb-1 flex justify-between ${
              step > routes.length && r.best ? 'bg-green-500' : i < step ? 'bg-orange-700' : 'bg-gray-700/50'
            }`}>
              <span>{r.name}</span>
              <span>{r.cost} PKR</span>
            </div>
          ))}
          {step > routes.length && <div className="bg-green-500 p-2 rounded mt-2 text-center font-bold">Cheapest: 65 PKR saved!</div>}
        </div>
        <div className="text-xs space-y-2">
          <div className="bg-black/30 p-2 rounded">
            <strong>Cost factors:</strong>
            <div>• Fuel cost per km</div>
            <div>• Toll charges</div>
            <div>• Time value</div>
          </div>
          <div className="bg-orange-900 p-2 rounded">
            <strong>WHY UCS?</strong> Always expands lowest-cost node first - guarantees cheapest!
          </div>
        </div>
      </div>
    </div>
  );
};
