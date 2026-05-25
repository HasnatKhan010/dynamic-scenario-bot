// Algorithm Justification Modal
import React from 'react';
import { X, CheckCircle, XCircle, Clock, Target } from 'lucide-react';

const JustificationModal = ({ order, onClose }) => {
  if (!order || !order.algorithm_info) return null;

  const info = order.algorithm_info;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-2xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-purple-600 text-white p-4 rounded-t-lg flex items-center justify-between">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Target size={24} />
            Algorithm Selection for {order.id}
          </h2>
          <button 
            onClick={onClose}
            className="text-white hover:bg-white/20 rounded-full p-1"
          >
            <X size={24} />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {/* Selected Algorithm */}
          <div className="bg-green-50 border-2 border-green-500 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle className="text-green-600" size={24} />
              <h3 className="text-lg font-bold text-green-800">
                ✅ SELECTED: {info.algorithm}
              </h3>
            </div>
            <p className="text-sm text-green-700 font-medium">
              {info.justification}
            </p>
            {info.execution_time_ms && (
              <div className="mt-2 flex items-center gap-2 text-xs text-green-600">
                <Clock size={16} />
                <span>Executed in {info.execution_time_ms}ms</span>
              </div>
            )}
          </div>

          {/* Order Details */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h4 className="font-bold mb-2">Order Details:</h4>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div><strong>Priority:</strong> {order.priority}</div>
              <div><strong>Weight:</strong> {order.weight?.toFixed(1)} kg</div>
              <div><strong>Pickup:</strong> {order.pickup}</div>
              <div><strong>Delivery:</strong> {order.delivery}</div>
            </div>
          </div>

          {/* Why Not Others */}
          {info.why_not_others && Object.keys(info.why_not_others).length > 0 && (
            <div className="space-y-2">
              <h4 className="font-bold flex items-center gap-2">
                <XCircle className="text-red-500" size={20} />
                Why Not These Algorithms?
              </h4>
              {Object.entries(info.why_not_others).map(([algo, reason]) => (
                <div key={algo} className="bg-red-50 border-l-4 border-red-500 p-3">
                  <div className="font-semibold text-red-800">❌ {algo}</div>
                  <div className="text-sm text-red-700">{reason}</div>
                </div>
              ))}
            </div>
          )}

          {/* Constraints Checked (for CSP) */}
          {info.constraints_checked && (
            <div className="bg-blue-50 rounded-lg p-4">
              <h4 className="font-bold mb-2 text-blue-800">Constraints Checked:</h4>
              <ul className="list-disc list-inside text-sm text-blue-700 space-y-1">
                {info.constraints_checked.map((constraint, idx) => (
                  <li key={idx}>{constraint}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Performance Metrics */}
          {(info.nodes_explored || info.distance_km || info.feasible_drivers) && (
            <div className="bg-purple-50 rounded-lg p-4">
              <h4 className="font-bold mb-2 text-purple-800">Performance Metrics:</h4>
              <div className="grid grid-cols-2 gap-2 text-sm text-purple-700">
                {info.nodes_explored && <div>🔍 Nodes explored: {info.nodes_explored}</div>}
                {info.distance_km && <div>📏 Distance: {info.distance_km} km</div>}
                {info.feasible_drivers !== undefined && <div>👥 Feasible drivers: {info.feasible_drivers}/{info.total_drivers}</div>}
                {info.drivers_checked && <div>✓ Drivers checked: {info.drivers_checked}</div>}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default JustificationModal;
