// Algorithm Selection Animation Component
// Shows the step-by-step process of how algorithms select drivers and routes

import React, { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, Check, X, Truck, Navigation } from 'lucide-react';

const AlgorithmAnimation = ({ order, drivers, onComplete }) => {
  const [step, setStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [evaluatedDrivers, setEvaluatedDrivers] = useState([]);
  const [selectedDriver, setSelectedDriver] = useState(null);
  const [animationPhase, setAnimationPhase] = useState('idle'); // idle, evaluating, selecting, routing

  const algorithmName = order?.priority === 'express' ? 'Greedy' : 'CSP';

  // Calculate distances for all drivers
  const driversWithDistance = drivers.map(driver => {
    const lat1 = driver.location[0];
    const lon1 = driver.location[1];
    const lat2 = order?.pickup_coords?.[0] || 0;
    const lon2 = order?.pickup_coords?.[1] || 0;
    
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    const distance = R * c;

    const eligible = driver.current_orders?.length < 3 && driver.status !== 'offline';
    const priorityMult = {'express': 0.3, 'standard': 1.0, 'economy': 1.5}[order?.priority] || 1;
    const vehicleMult = {'bike': 1.0, 'car': 1.2, 'van': 1.5}[driver.vehicle] || 1;
    const score = distance * priorityMult * vehicleMult;

    return { ...driver, distance, eligible, score };
  }).sort((a, b) => a.distance - b.distance);

  const startAnimation = () => {
    setIsPlaying(true);
    setStep(0);
    setEvaluatedDrivers([]);
    setSelectedDriver(null);
    setAnimationPhase('evaluating');
  };

  const resetAnimation = () => {
    setIsPlaying(false);
    setStep(0);
    setEvaluatedDrivers([]);
    setSelectedDriver(null);
    setAnimationPhase('idle');
  };

  useEffect(() => {
    if (!isPlaying) return;

    const timer = setTimeout(() => {
      if (animationPhase === 'evaluating') {
        if (step < driversWithDistance.length) {
          setEvaluatedDrivers(prev => [...prev, driversWithDistance[step]]);
          setStep(prev => prev + 1);
        } else {
          setAnimationPhase('selecting');
        }
      } else if (animationPhase === 'selecting') {
        // Find best driver based on algorithm
        const eligibleDrivers = driversWithDistance.filter(d => d.eligible);
        if (eligibleDrivers.length > 0) {
          if (algorithmName === 'Greedy') {
            setSelectedDriver(eligibleDrivers[0]); // Nearest
          } else {
            // CSP: Best score
            const best = eligibleDrivers.reduce((a, b) => a.score < b.score ? a : b);
            setSelectedDriver(best);
          }
        }
        setAnimationPhase('routing');
      } else if (animationPhase === 'routing') {
        setTimeout(() => {
          setAnimationPhase('complete');
          setIsPlaying(false);
          if (onComplete) onComplete(selectedDriver);
        }, 1500);
      }
    }, animationPhase === 'evaluating' ? 400 : 1000);

    return () => clearTimeout(timer);
  }, [isPlaying, step, animationPhase, driversWithDistance, algorithmName, selectedDriver, onComplete]);

  if (!order) return null;

  return (
    <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl p-4 text-white shadow-2xl">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-lg flex items-center gap-2">
          <Navigation size={20} className="text-purple-400" />
          {algorithmName} Algorithm Animation
        </h3>
        <div className="flex gap-2">
          {!isPlaying ? (
            <button 
              onClick={startAnimation}
              className="bg-green-600 hover:bg-green-700 px-4 py-2 rounded-lg flex items-center gap-2 font-semibold"
            >
              <Play size={18} /> Start
            </button>
          ) : (
            <button 
              onClick={() => setIsPlaying(false)}
              className="bg-yellow-600 hover:bg-yellow-700 px-4 py-2 rounded-lg flex items-center gap-2 font-semibold"
            >
              <Pause size={18} /> Pause
            </button>
          )}
          <button 
            onClick={resetAnimation}
            className="bg-gray-600 hover:bg-gray-700 px-3 py-2 rounded-lg"
          >
            <RotateCcw size={18} />
          </button>
        </div>
      </div>

      {/* Order Info */}
      <div className="bg-purple-900/50 rounded-lg p-3 mb-4">
        <div className="flex justify-between text-sm">
          <span><strong>Order:</strong> {order.id}</span>
          <span><strong>Priority:</strong> <span className="text-yellow-400">{order.priority}</span></span>
          <span><strong>Pickup:</strong> {order.pickup}</span>
        </div>
      </div>

      {/* Animation Phase Indicator */}
      <div className="flex justify-between mb-4">
        {['Evaluating Drivers', 'Selecting Best', 'Calculating Route', 'Complete'].map((phase, idx) => (
          <div 
            key={phase}
            className={`flex-1 text-center py-2 text-xs font-semibold border-b-2 ${
              idx === ['evaluating', 'selecting', 'routing', 'complete'].indexOf(animationPhase)
                ? 'border-purple-500 text-purple-400'
                : idx < ['evaluating', 'selecting', 'routing', 'complete'].indexOf(animationPhase)
                  ? 'border-green-500 text-green-400'
                  : 'border-gray-700 text-gray-500'
            }`}
          >
            {phase}
          </div>
        ))}
      </div>

      {/* Driver Evaluation List */}
      <div className="space-y-2 max-h-64 overflow-y-auto">
        {driversWithDistance.map((driver, idx) => {
          const isEvaluated = evaluatedDrivers.find(d => d.id === driver.id);
          const isSelected = selectedDriver?.id === driver.id;
          const isPending = !isEvaluated && animationPhase === 'evaluating' && idx === step;

          return (
            <div 
              key={driver.id}
              className={`flex items-center justify-between p-3 rounded-lg transition-all duration-300 ${
                isSelected 
                  ? 'bg-green-600 scale-105 shadow-lg shadow-green-500/30' 
                  : isPending
                    ? 'bg-yellow-600 animate-pulse'
                    : isEvaluated 
                      ? driver.eligible 
                        ? 'bg-slate-700' 
                        : 'bg-red-900/50 opacity-50'
                      : 'bg-slate-800/50 opacity-30'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  isSelected ? 'bg-white text-green-600' :
                  driver.eligible ? 'bg-blue-600' : 'bg-red-600'
                }`}>
                  {isSelected ? <Check size={16} /> : 
                   !driver.eligible ? <X size={16} /> : 
                   <Truck size={16} />}
                </div>
                <div>
                  <div className="font-bold">{driver.id}</div>
                  <div className="text-xs opacity-80">{driver.name} • {driver.vehicle}</div>
                </div>
              </div>

              <div className="text-right">
                <div className="font-mono font-bold">{driver.distance.toFixed(2)} km</div>
                {isEvaluated && (
                  <div className="text-xs opacity-80">
                    Score: {driver.score.toFixed(2)}
                  </div>
                )}
              </div>

              <div className="w-20 text-right">
                {isSelected && <span className="text-green-200 font-bold">✓ SELECTED</span>}
                {!driver.eligible && isEvaluated && <span className="text-red-300 text-xs">Ineligible</span>}
                {isPending && <span className="text-yellow-200">Checking...</span>}
              </div>
            </div>
          );
        })}
      </div>

      {/* Result Summary */}
      {animationPhase === 'complete' && selectedDriver && (
        <div className="mt-4 bg-green-600 rounded-lg p-4">
          <div className="font-bold text-lg mb-2">✅ {algorithmName} Selected: {selectedDriver.id}</div>
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div>
              <div className="opacity-70">Distance</div>
              <div className="font-bold">{selectedDriver.distance.toFixed(2)} km</div>
            </div>
            <div>
              <div className="opacity-70">Vehicle</div>
              <div className="font-bold">{selectedDriver.vehicle}</div>
            </div>
            <div>
              <div className="opacity-70">Final Score</div>
              <div className="font-bold">{selectedDriver.score.toFixed(2)}</div>
            </div>
          </div>
          <div className="mt-3 text-sm opacity-90">
            💡 {algorithmName === 'Greedy' 
              ? 'Greedy selected the nearest available driver for fast express delivery.'
              : 'CSP evaluated all constraints and selected the optimal driver based on distance, vehicle type, and priority.'}
          </div>
        </div>
      )}
    </div>
  );
};

export default AlgorithmAnimation;
