// Improved Map Component with Warehouse, Road Routes, and Algorithm Visualization
import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, Circle, CircleMarker } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Custom marker icons
const createMarkerIcon = (color, label, size = 30) => {
  return L.divIcon({
    html: `<div style="
      width: ${size}px; height: ${size}px; border-radius: 50%;
      background: ${color}; border: 3px solid white;
      box-shadow: 0 3px 8px rgba(0,0,0,0.4);
      display: flex; align-items: center; justify-content: center;
      font-size: ${size * 0.5}px; font-weight: bold; color: white;
    ">${label}</div>`,
    className: '',
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2]
  });
};

// Warehouse icon - special building icon
const warehouseIcon = L.divIcon({
  html: `<div style="
    padding: 8px 12px; background: #8b5cf6; border-radius: 8px;
    border: 3px solid white; box-shadow: 0 4px 12px rgba(139,92,246,0.5);
    font-size: 20px; white-space: nowrap;
  ">🏭 Warehouse</div>`,
  className: '',
  iconSize: [100, 40],
  iconAnchor: [50, 20]
});

// Driver icon
const createDriverIcon = (vehicle, isActive) => {
  const emoji = vehicle === 'bike' ? '🏍️' : vehicle === 'car' ? '🚗' : '🚐';
  const bg = isActive ? '#22c55e' : '#6b7280';
  
  return L.divIcon({
    html: `<div style="
      padding: 5px 8px; background: ${bg}; border-radius: 20px;
      border: 2px solid white; box-shadow: 0 3px 8px rgba(0,0,0,0.3);
      font-size: 16px;
    ">${emoji}</div>`,
    className: '',
    iconSize: [40, 30],
    iconAnchor: [20, 15]
  });
};

// Generate road-like curved path between two points
const generateRoadPath = (start, end) => {
  if (!start || !end) return [start, end].filter(Boolean);
  
  const points = [];
  const numPoints = 6;
  
  for (let i = 0; i <= numPoints; i++) {
    const t = i / numPoints;
    // Add slight curve to make it look like road
    const curveAmount = 0.003 * Math.sin(t * Math.PI);
    const perpX = -(end[1] - start[1]) * curveAmount;
    const perpY = (end[0] - start[0]) * curveAmount;
    
    points.push([
      start[0] + (end[0] - start[0]) * t + perpX,
      start[1] + (end[1] - start[1]) * t + perpY
    ]);
  }
  
  return points;
};

const AlgorithmMap = ({ orders = [], drivers = [], selectedOrder }) => {
  const center = [33.6950, 73.0550]; // Islamabad center
  const [warehouse, setWarehouse] = useState(null);
  const [trafficData, setTrafficData] = useState({ traffic_zones: [], construction_zones: [] });

  // Fetch warehouse data
  useEffect(() => {
    fetch('http://localhost:5000/api/warehouse-info')
      .then(res => res.json())
      .then(data => setWarehouse(data))
      .catch(err => console.log('Warehouse data not available'));
  }, []);

  // Fetch traffic data
  useEffect(() => {
    fetch('http://localhost:5000/api/traffic-zones')
      .then(res => res.json())
      .then(data => setTrafficData(data))
      .catch(err => console.log('Traffic data not available'));
  }, []);

  const getAlgorithmColor = (algorithm) => {
    const colors = {
      'A*': '#3b82f6', 'CSP': '#10b981', 'Genetic': '#a855f7',
      'Greedy': '#eab308', 'BFS': '#06b6d4', 'DFS': '#ec4899',
      'UCS': '#f97316', 'Hill Climbing': '#ef4444'
    };
    return colors[algorithm] || '#6b7280';
  };

  return (
    <div className="h-full w-full relative">
      <MapContainer 
        center={center} 
        zoom={12} 
        className="h-full w-full"
        zoomControl={true}
        scrollWheelZoom={true}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; OpenStreetMap'
        />

        {/* ===== WAREHOUSE MARKER ===== */}
        {warehouse && (
          <Marker position={warehouse.location} icon={warehouseIcon}>
            <Popup minWidth={300}>
              <div className="p-2">
                <h3 className="font-bold text-lg text-purple-700 mb-2">🏭 {warehouse.name}</h3>
                <div className="text-xs text-gray-600 mb-3">{warehouse.address}</div>
                
                <div className="text-sm font-bold mb-2">📦 Inventory (DFS Searchable):</div>
                <div className="max-h-48 overflow-y-auto text-xs space-y-2">
                  {warehouse.inventory && Object.entries(warehouse.inventory).map(([category, subcats]) => (
                    <div key={category} className="bg-gray-100 rounded p-2">
                      <div className="font-bold text-purple-600">{category}</div>
                      {Object.entries(subcats).map(([subcat, items]) => (
                        <div key={subcat} className="ml-2">
                          <span className="text-gray-600">└ {subcat}:</span>
                          <span className="text-gray-500 ml-1">{items.join(', ')}</span>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
                
                <div className="mt-2 bg-purple-100 p-2 rounded text-xs">
                  <strong>🔍 DFS Search:</strong> Used to find items in this hierarchy
                </div>
              </div>
            </Popup>
          </Marker>
        )}

        {/* ===== TRAFFIC ZONES ===== */}
        {trafficData.traffic_zones?.map((zone, idx) => (
          <Circle
            key={`traffic-${idx}`}
            center={zone.center}
            radius={zone.radius_km * 1000}
            pathOptions={{
              color: zone.color, fillColor: zone.color,
              fillOpacity: 0.1, weight: 2, dashArray: '8, 8'
            }}
          >
            <Popup>
              <strong style={{ color: zone.color }}>⚠️ {zone.name}</strong>
              <br/>Traffic: {(zone.congestion * 100).toFixed(0)}%
            </Popup>
          </Circle>
        ))}

        {/* ===== CONSTRUCTION ZONES ===== */}
        {trafficData.construction_zones?.map((zone, idx) => (
          <CircleMarker
            key={`construction-${idx}`}
            center={zone.location}
            radius={8}
            pathOptions={{ color: '#ef4444', fillColor: '#fee2e2', fillOpacity: 0.9, weight: 2 }}
          >
            <Popup>
              <strong className="text-red-600">🚧 {zone.name}</strong>
              <br/>Delay: +{zone.delay_minutes} min
            </Popup>
          </CircleMarker>
        ))}

        {/* ===== DRIVER MARKERS WITH DESTINATION INFO ===== */}
        {drivers.map(driver => {
          if (!driver.location?.[0]) return null;
          
          // Find driver's current orders
          const driverOrders = orders.filter(o => o.driver_id === driver.id && o.status !== 'delivered');
          const activeOrder = driverOrders[0];
          const hasOrder = driverOrders.length > 0;
          
          // Determine driver status/destination - CORRECT LOGIC
          // Flow: Warehouse ships item → Pickup point → Driver collects → Delivers to customer
          let destination = 'Available - Waiting for Order';
          let destinationIcon = '✓';
          let destinationColor = 'text-green-600';
          let routeStep = '';
          
          if (activeOrder) {
            if (activeOrder.status === 'assigned') {
              // Driver assigned, heading to PICKUP location to collect
              destination = `Going to PICKUP`;
              destinationIcon = '🚗→📦';
              destinationColor = 'text-orange-600';
              routeStep = `Heading to: ${activeOrder.pickup}`;
            } else if (activeOrder.status === 'in_transit') {
              // Driver has collected, heading to DELIVERY
              destination = `Going to DELIVERY`;
              destinationIcon = '📦→🏁';
              destinationColor = 'text-blue-600';
              routeStep = `Delivering to: ${activeOrder.delivery}`;
            } else {
              destination = `Order ${activeOrder.status}`;
              destinationIcon = '📋';
              destinationColor = 'text-gray-600';
            }
          }
          
          return (
            <Marker
              key={driver.id}
              position={driver.location}
              icon={createDriverIcon(driver.vehicle, hasOrder)}
            >
              <Popup minWidth={240}>
                <div className="p-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-2xl">{driver.vehicle === 'bike' ? '🏍️' : driver.vehicle === 'car' ? '🚗' : '🚐'}</span>
                    <div>
                      <div className="font-bold text-base">{driver.name}</div>
                      <div className="text-xs text-gray-500">{driver.id} • {driver.vehicle.toUpperCase()}</div>
                    </div>
                  </div>
                  
                  <div className={`p-2 rounded-lg text-center mb-2 ${hasOrder ? 'bg-blue-50 border border-blue-200' : 'bg-green-50 border border-green-200'}`}>
                    <div className="text-xl">{destinationIcon}</div>
                    <div className={`font-bold ${destinationColor}`}>{destination}</div>
                    {routeStep && <div className="text-xs text-gray-600 mt-1">{routeStep}</div>}
                  </div>
                  
                  {activeOrder && (
                    <div className="bg-gray-50 rounded p-2 text-xs border">
                      <div className="font-bold text-gray-700 mb-1">📋 Order: {activeOrder.id}</div>
                      <div className="space-y-1">
                        <div className={activeOrder.status === 'assigned' ? 'text-orange-600 font-bold' : ''}>
                          📍 Pickup: {activeOrder.pickup}
                        </div>
                        <div className={activeOrder.status === 'in_transit' ? 'text-blue-600 font-bold' : ''}>
                          🏁 Delivery: {activeOrder.delivery}
                        </div>
                        <div>⚡ Priority: <span className={activeOrder.priority === 'express' ? 'text-red-600 font-bold' : ''}>{activeOrder.priority}</span></div>
                      </div>
                      {activeOrder.algorithm_info?.algorithm && (
                        <div className="mt-2 p-1 bg-purple-100 rounded text-purple-700 text-center font-bold">
                          🔍 Selected by: {activeOrder.algorithm_info.algorithm}
                        </div>
                      )}
                    </div>
                  )}
                  
                  {!activeOrder && (
                    <div className="text-xs text-center text-gray-500 bg-gray-50 p-2 rounded">
                      Ready to receive new delivery orders
                    </div>
                  )}
                  
                  <div className="mt-2 flex gap-1 text-xs">
                    <div className="flex-1 bg-gray-100 p-1 rounded text-center">
                      📦 {driver.current_orders?.length || 0}/3 orders
                    </div>
                    <div className={`flex-1 p-1 rounded text-center font-bold ${driver.status === 'available' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                      {driver.status.toUpperCase()}
                    </div>
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}

        {/* ===== ORDER MARKERS WITH ROAD ROUTES ===== */}
        {orders.map(order => {
          if (!order.pickup_coords?.[0]) return null;
          
          const algorithm = order.algorithm_info?.algorithm || '';
          const color = getAlgorithmColor(algorithm);
          const driver = drivers.find(d => d.id === order.driver_id);
          const isSelected = selectedOrder?.id === order.id;
          
          // Generate curved road paths
          const driverToPickupPath = driver ? generateRoadPath(driver.location, order.pickup_coords) : null;
          const pickupToDeliveryPath = order.delivery_coords?.[0] 
            ? generateRoadPath(order.pickup_coords, order.delivery_coords) 
            : null;
          
          // Path from warehouse to pickup (if needed)
          const warehouseToPickupPath = warehouse 
            ? generateRoadPath(warehouse.location, order.pickup_coords) 
            : null;
          
          return (
            <React.Fragment key={order.id}>
              {/* Pickup Marker */}
              <Marker
                position={order.pickup_coords}
                icon={createMarkerIcon(isSelected ? '#a855f7' : '#22c55e', 'P', isSelected ? 35 : 28)}
              >
                <Popup minWidth={200}>
                  <div className="font-bold">{order.id}</div>
                  <div className="text-xs">
                    📍 <strong>Pickup:</strong> {order.pickup}<br/>
                    🏁 <strong>Delivery:</strong> {order.delivery}<br/>
                    Priority: <span className={order.priority === 'express' ? 'text-red-600 font-bold' : ''}>
                      {order.priority}
                    </span>
                  </div>
                  {algorithm && (
                    <div className="mt-2 p-1 rounded text-white text-xs text-center font-bold" style={{ backgroundColor: color }}>
                      🔍 {algorithm}
                    </div>
                  )}
                </Popup>
              </Marker>

              {/* Delivery Marker */}
              {order.delivery_coords?.[0] && (
                <Marker
                  position={order.delivery_coords}
                  icon={createMarkerIcon(isSelected ? '#a855f7' : '#ef4444', 'D', isSelected ? 35 : 28)}
                >
                  <Popup>
                    <div className="font-bold">🏁 Delivery</div>
                    <div className="text-xs">{order.delivery}<br/>Order: {order.id}</div>
                  </Popup>
                </Marker>
              )}

              {/* Warehouse to Pickup (dotted line - shows item comes from warehouse) */}
              {warehouseToPickupPath && order.status !== 'delivered' && (
                <Polyline
                  positions={warehouseToPickupPath}
                  pathOptions={{
                    color: '#8b5cf6',
                    weight: 2,
                    opacity: 0.4,
                    dashArray: '4, 8'
                  }}
                />
              )}

              {/* Driver to Pickup Route (curved road path) */}
              {driverToPickupPath && order.status !== 'pending' && order.status !== 'delivered' && (
                <Polyline
                  positions={driverToPickupPath}
                  pathOptions={{
                    color: color,
                    weight: 4,
                    opacity: 0.8
                  }}
                >
                  <Popup>
                    <strong style={{ color }}>{algorithm}</strong> Route
                    <br/>Driver → Pickup (A* pathfinding)
                  </Popup>
                </Polyline>
              )}

              {/* Pickup to Delivery Route (curved road path) */}
              {pickupToDeliveryPath && order.status === 'in_transit' && (
                <Polyline
                  positions={pickupToDeliveryPath}
                  pathOptions={{
                    color: color,
                    weight: 3,
                    opacity: 0.6,
                    dashArray: '5, 10'
                  }}
                />
              )}
            </React.Fragment>
          );
        })}
      </MapContainer>

      {/* Legend */}
      <div className="absolute bottom-4 right-4 bg-white p-3 rounded-lg shadow-xl z-[1000] text-xs">
        <div className="font-bold mb-2 border-b pb-1">🗺️ Map Legend</div>
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span>🏭</span> <span>Warehouse (DFS inventory)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-green-500"></div> <span>Pickup (P)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-red-500"></div> <span>Delivery (D)</span>
          </div>
          <div className="flex items-center gap-2">
            <span>🚗</span> <span>Driver</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-0.5 bg-purple-500"></div> <span>From Warehouse</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-0.5 bg-blue-500"></div> <span>Route (A*)</span>
          </div>
        </div>
      </div>

      {/* Warehouse Quick Info */}
      {warehouse && (
        <div className="absolute top-4 left-4 bg-purple-600 text-white p-2 rounded-lg shadow-xl z-[1000] text-xs">
          <div className="font-bold">🏭 Warehouse Active</div>
          <div className="opacity-80">{warehouse.total_items} items | DFS Search</div>
        </div>
      )}
    </div>
  );
};

export default AlgorithmMap;
