// Algorithm Visualization Component
import React from 'react';
import { Activity, Zap, TrendingUp, Search, Brain, Target, Layers, GitBranch } from 'lucide-react';

const AlgorithmPanel = ({ stats }) => {
  const algorithms = [
    { 
      name: 'A*', 
      icon: Target, 
      color: 'bg-blue-500', 
      count: stats.astar || 0,
      purpose: 'Navigation',
      when: 'Every route calculation'
    },
    { 
      name: 'CSP', 
      icon: Brain, 
      color: 'bg-green-500', 
      count: stats.csp || 0,
      purpose: 'Assignment',
      when: 'Standard orders'
    },
    { 
      name: 'Genetic', 
      icon: GitBranch, 
      color: 'bg-purple-500', 
      count: stats.genetic || 0,
      purpose: 'TSP (3+ orders)',
      when: 'Multiple deliveries'
    },
    { 
      name: 'Greedy', 
      icon: Zap, 
      color: 'bg-yellow-500', 
      count: stats.greedy || 0,
      purpose: 'Fast assign',
      when: 'Express orders'
    },
    { 
      name: 'BFS', 
      icon: Layers, 
      color: 'bg-cyan-500', 
      count: stats.bfs || 0,
      purpose: 'Coverage',
      when: 'Area analysis'
    },
    { 
      name: 'DFS', 
      icon: Search, 
      color: 'bg-pink-500', 
      count: stats.dfs || 0,
      purpose: 'Warehouse',
      when: 'Deep search'
    },
    { 
      name: 'UCS', 
      icon: TrendingUp, 
      color: 'bg-orange-500', 
      count: stats.ucs || 0,
      purpose: 'Cost optimal',
      when: 'Budget routes'
    },
    { 
      name: 'Hill Climb', 
      icon: Activity, 
      color: 'bg-red-500', 
      count: stats.hill_climbing || 0,
      purpose: 'Refinement',
      when: 'Quick tweaks'
    }
  ];

  const totalUsage = algorithms.reduce((sum, algo) => sum + algo.count, 0);

  return (
    <div className="bg-white rounded-lg shadow-lg p-4 mb-4">
      <h2 className="text-xl font-bold mb-3 flex items-center gap-2">
        <Brain className="text-purple-600" size={24} />
        <span>🔍 SEARCH ALGORITHMS IN ACTION</span>
        <span className="text-sm bg-purple-100 text-purple-700 px-2 py-1 rounded-full ml-auto">
          {totalUsage} calls
        </span>
      </h2>
      
      <div className="grid grid-cols-4 gap-3">
        {algorithms.map((algo) => {
          const Icon = algo.icon;
          const percentage = totalUsage > 0 ? ((algo.count / totalUsage) * 100).toFixed(1) : 0;
          
          return (
            <div 
              key={algo.name}
              className={`${algo.color} text-white rounded-lg p-3 transform hover:scale-105 transition-all cursor-pointer`}
            >
              <div className="flex items-center justify-between mb-2">
                <Icon size={20} />
                <span className="text-2xl font-bold">{algo.count}</span>
              </div>
              <div className="text-xs font-semibold">{algo.name}</div>
              <div className="text-xs opacity-90 mt-1">{algo.purpose}</div>
              <div className="text-xs opacity-75 mt-1 border-t border-white/30 pt-1">
                {algo.when}
              </div>
              {totalUsage > 0 && (
                <div className="mt-2 bg-white/20 rounded-full h-1.5">
                  <div 
                    className="bg-white rounded-full h-full transition-all"
                    style={{ width: `${percentage}%` }}
                  ></div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AlgorithmPanel;
