// Driver Comparison Modal - shows ALL drivers with distances
import React, { useState, useEffect } from 'react';
import { X, MapPin, Truck, AlertCircle } from 'lucide-react';

const DriverComparisonModal = ({ order, onClose }) => {
  const [comparison, setComparison] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!order) return;

    fetch('http://localhost:5000/api/compare-driver-assignment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ order })
    })
      .then(res => res.json())
      .then(data => {
        setComparison(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, [order]);

  if (!order) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-4 rounded-t-xl flex items-center justify-between z-10">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <MapPin size={24} />
            Driver Selection Analysis - {order.id}
          </h2>
          <button onClick={onClose} className="text-white hover:bg-white/20 rounded-full p-1">
            <X size={24} />
          </button>
        </div>

        {loading ? (
          <div className="p-8 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Analyzing all drivers...</p>
          </div>
        ) : comparison ? (
          <div className="p-6 space-y-6">
            {/* Order Info */}
            <div className="bg-purple-50 border-2 border-purple-200 rounded-lg p-4">
              <h3 className="font-bold text-purple-900 mb-2">📦 Order Details</h3>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div><strong>Pickup:</strong> {comparison.pickup_location}</div>
                <div><strong>Priority:</strong> <span className="font-bold text-purple-700">{comparison.order_priority}</span></div>
                <div><strong>Weight:</strong> {comparison.order_weight?.toFixed(1)} kg</div>
                <div><strong>Algorithm:</strong> <span className="font-bold text-green-700">{comparison.algorithm_used}</span></div>
              </div>
            </div>

            {/* Selected Driver */}
            <div className="bg-green-50 border-2 border-green-500 rounded-lg p-4">
              <h3 className="font-bold text-green-800 mb-2 flex items-center gap-2">
                ✅ SELECTED DRIVER: {comparison.selected_driver_id}
              </h3>
              <div className="text-sm text-green-700">
                {comparison.algorithm_used === 'Greedy' ? (
                  <div>
                    <div className="font-semibold mb-1">Greedy Selected: {comparison.greedy_choice?.driver_id}</div>
                    <div>Distance: {comparison.greedy_choice?.distance_km} km</div>
                    <div className="italic mt-2">{comparison.greedy_choice?.reason}</div>
                  </div>
                ) : (
                  <div>
                    <div className="font-semibold mb-1">CSP Selected: {comparison.csp_choice?.driver_id}</div>
                    <div>Distance: {comparison.csp_choice?.distance_km} km</div>
                    <div>Score: {comparison.csp_choice?.score}</div>
                    <div className="italic mt-2">{comparison.csp_choice?.reason}</div>
                  </div>
                )}
              </div>
            </div>

            {/* Explanation */}
            <div className="bg-blue-50 border-l-4 border-blue-500 p-4">
              <div className="flex items-start gap-2">
                <AlertCircle className="text-blue-600 mt-0.5" size={20} />
                <p className="text-sm text-blue-800">{comparison.explanation}</p>
              </div>
            </div>

            {/* ALL Drivers Table */}
            <div>
              <h3 className="font-bold mb-3 text-lg">🚗 All Drivers (Sorted by Score)</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="px-3 py-2 text-left">Rank</th>
                      <th className="px-3 py-2 text-left">Driver</th>
                      <th className="px-3 py-2 text-left">Vehicle</th>
                      <th className="px-3 py-2 text-right">Distance</th>
                      <th className="px-3 py-2 text-right">Weighted</th>
                      <th className="px-3 py-2 text-right">Final Score</th>
                      <th className="px-3 py-2 text-center">Status</th>
                      <th className="px-3 py-2 text-center">Eligible</th>
                    </tr>
                  </thead>
                  <tbody>
                    {comparison.all_drivers?.map((driver, idx) => {
                      const isSelected = driver.driver_id === comparison.selected_driver_id;
                      return (
                        <tr 
                          key={driver.driver_id}
                          className={`border-b ${
                            isSelected ? 'bg-green-100 font-bold' :
                            !driver.eligible ? 'bg-red-50 opacity-60' :
                            idx === 0 ? 'bg-blue-50' : ''
                          }`}
                        >
                          <td className="px-3 py-2">
                            {idx === 0 && driver.eligible && driver.driver_id !== comparison.selected_driver_id && (
                              <span className="text-blue-600 font-bold">⭐ Nearest</span>
                            )}
                            {isSelected && <span className="text-green-600">✅ Selected</span>}
                            {!driver.eligible && <span className="text-red-600">❌</span>}
                            {!isSelected && driver.eligible && idx !== 0 && `#${idx + 1}`}
                          </td>
                          <td className="px-3 py-2">
                            <div className="font-semibold">{driver.driver_id}</div>
                            <div className="text-xs text-gray-600">{driver.driver_name}</div>
                          </td>
                          <td className="px-3 py-2">{driver.vehicle}</td>
                          <td className="px-3 py-2 text-right font-mono">{driver.distance_km} km</td>
                          <td className="px-3 py-2 text-right font-mono text-xs text-gray-600">
                            {driver.weighted_distance}
                          </td>
                          <td className="px-3 py-2 text-right font-mono font-bold">
                            {driver.final_score}
                          </td>
                          <td className="px-3 py-2 text-center text-xs">
                            <span className={`px-2 py-1 rounded ${
                              driver.status === 'available' ? 'bg-green-100 text-green-800' :
                              driver.status === 'busy' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-gray-100 text-gray-800'
                            }`}>
                              {driver.status}
                            </span>
                          </td>
                          <td className="px-3 py-2 text-center">
                            {driver.eligible ? (
                              <span className="text-green-600 text-xl">✓</span>
                            ) : (
                              <div className="text-xs text-red-600">
                                {!driver.constraints.capacity_ok && '⚠️ Full'}
                                {!driver.constraints.vehicle_ok && '⚠️ Vehicle'}
                                {!driver.constraints.online && '⚠️ Offline'}
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Legend */}
            <div className="bg-gray-50 rounded-lg p-4 text-sm">
              <h4 className="font-bold mb-2">📊 Understanding the Scores</h4>
              <ul className="space-y-1 text-gray-700">
                <li><strong>Distance:</strong> Straight-line distance from driver to pickup</li>
                <li><strong>Weighted Distance:</strong> Distance × Priority multiplier (Express=0.3, Standard=1.0, Economy=1.5)</li>
                <li><strong>Final Score:</strong> Weighted Distance × Vehicle efficiency (Bike=1.0, Car=1.2, Van=1.5)</li>
                <li className="mt-2 text-blue-700"><strong>Lower score = Better choice!</strong></li>
              </ul>
            </div>
          </div>
        ) : (
          <div className="p-8 text-center text-red-600">
            Failed to load comparison data
          </div>
        )}
      </div>
    </div>
  );
};

export default DriverComparisonModal;
