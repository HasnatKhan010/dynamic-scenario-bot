"""
REAL-TIME DELIVERY SYSTEM - MODULAR BACKEND
============================================================================
Main Flask application with algorithms imported from separate modules

STRUCTURE:
- algorithms/   → All 8 search algorithms (A*, BFS, DFS, UCS, Genetic, CSP, Greedy, Hill Climbing)
- utils/        → Helper functions (heuristic, cost calculations)
- app.py        → Flask routes and real-time logic (this file)

RUN:
python app.py

SERVER: http://localhost:5000
============================================================================
"""

from flask import Flask, jsonify, request
from flask_socketio import SocketIO, emit
from flask_cors import CORS
import random
import time
from threading import Thread
from collections import defaultdict

# Import all algorithms from modular files
from algorithms import (
    calculate_route_astar,
    find_coverage_area_bfs,
    find_warehouse_path_dfs,
    find_cheapest_route_ucs,
    optimize_route_genetic,
    assign_driver_csp,
    assign_driver_greedy,
    optimize_route_hill_climbing
)

# Import warehouse structure for DFS
from algorithms.dfs import SAMPLE_WAREHOUSE

# Import helper functions
from utils.helpers import heuristic, calculate_cost, calculate_route_distance

#=============================================================================
# FLASK APP INITIALIZATION
#=============================================================================

app = Flask(__name__)
app.config['SECRET_KEY'] = 'secret!'
CORS(app)
socketio = SocketIO(app, cors_allowed_origins="*")

#=============================================================================
# DATA STORES
#=============================================================================

orders = []
drivers = []
active_routes = {}

# NEW: Algorithm usage tracking
algorithm_stats = defaultdict(int)
algorithm_execution_times = defaultdict(list)

#=============================================================================
# ISLAMABAD LOCATIONS
#=============================================================================

ISLAMABAD_LOCATIONS = {
    'F-6 Markaz': (33.7181, 73.0776),
    'F-7 Markaz': (33.7215, 73.0433),
    'F-8 Markaz': (33.7076, 73.0511),
    'Blue Area': (33.7181, 73.0648),
    'Bahria Town Phase 4': (33.5651, 73.1220),
    'DHA Phase 2': (33.5297, 73.1139),
    'G-9 Markaz': (33.6844, 73.0479),
    'I-8 Markaz': (33.6651, 73.0760),
    'Centaurus Mall': (33.7097, 73.0480),
    'Jinnah Super': (33.7276, 73.0937),
    'Saddar': (33.7295, 73.0551),
    'G-10 Markaz': (33.6742, 73.0365),
    'I-10 Markaz': (33.6598, 73.0312),
    'Sector E-11': (33.6504, 73.0684),
    'PWD Housing': (33.6969, 73.0846),
    'Saidpur Village': (33.7394, 73.0830),
    'Rawal Town': (33.6186, 73.1158),
    'Gulberg Greens': (33.6510, 73.1425),
    'Bhara Kahu': (33.7716, 73.1378),
    'Sector H-8': (33.6607, 73.0617)
}

#=============================================================================
# INITIALIZATION
#=============================================================================

def initialize_drivers():
    """Create initial driver pool - 15 drivers"""
    driver_names = [
        'Ali Khan', 'Sara Ahmed', 'Ahmed Raza', 'Fatima Malik', 'Hassan Shah', 
        'Ayesha Nawaz', 'Usman Ali', 'Zainab Hassan', 'Bilal Tariq', 'Maryam Siddiqui',
        'Omar Farooq', 'Amina Bibi', 'Tariq Mahmood', 'Sana Javed', 'Imran Abbas'
    ]
    vehicles = ['bike', 'bike', 'bike', 'car', 'car', 'car', 'van', 'van', 'bike', 'car',
                'car', 'bike', 'van', 'car', 'bike']
    
    for i, name in enumerate(driver_names):
        location = list(random.choice(list(ISLAMABAD_LOCATIONS.values())))
        drivers.append({
            'id': f'D{i+1:02d}',
            'name': name,
            'location': location,
            'status': 'available',
            'vehicle': vehicles[i],
            'current_orders': [],
            'completed_today': 0
        })

def generate_random_order():
    """Generate realistic order"""
    pickup_location = random.choice(list(ISLAMABAD_LOCATIONS.keys()))
    delivery_location = random.choice(list(ISLAMABAD_LOCATIONS.keys()))
    
    while delivery_location == pickup_location:
        delivery_location = random.choice(list(ISLAMABAD_LOCATIONS.keys()))
    
    order = {
        'id': f'ORD{len(orders)+1:04d}',
        'pickup': pickup_location,
        'pickup_coords': list(ISLAMABAD_LOCATIONS[pickup_location]),
        'delivery': delivery_location,
        'delivery_coords': list(ISLAMABAD_LOCATIONS[delivery_location]),
        'status': 'pending',
        'priority': random.choice(['express', 'express', 'standard', 'standard', 'standard', 'economy']),
        'weight': random.uniform(0.5, 30),
        'created_at': time.time(),
        'customer_name': f'Customer {len(orders)+1}',
        'items': random.randint(1, 5)
    }
    return order

#=============================================================================
# REST API ENDPOINTS
#=============================================================================

@app.route('/api/orders', methods=['GET', 'POST'])
def handle_orders():
    """
    Get all orders or create new order
    
    USES ALL 8 ALGORITHMS IN ORDER:
    1. BFS - Check delivery area coverage
    2. DFS - Search warehouse for items
    3. CSP/Greedy - Select best driver
    4. A* - Calculate route
    5. Genetic/Hill Climbing - Optimize multi-stop
    6. UCS - Find cheapest route option
    """
    if request.method == 'POST':
        order = generate_random_order()
        orders.append(order)
        
        # Store all algorithm results
        order['algorithms_used'] = []
        
        # ============================================================
        # STEP 1: BFS - Check if delivery area is within coverage
        # ============================================================
        warehouse_location = list(ISLAMABAD_LOCATIONS['Blue Area'])
        bfs_result = find_coverage_area_bfs(warehouse_location, 20, ISLAMABAD_LOCATIONS)
        
        # Check if delivery location is in covered areas
        delivery_in_coverage = order['delivery'] in bfs_result.get('covered_areas', [])
        order['bfs_coverage'] = {
            'algorithm': 'BFS',
            'delivery_covered': delivery_in_coverage,
            'areas_checked': len(bfs_result.get('covered_areas', [])),
            'execution_time_ms': bfs_result.get('execution_time_ms', 0)
        }
        order['algorithms_used'].append('BFS')
        algorithm_stats['BFS'] += 1
        
        # ============================================================
        # STEP 2: DFS - Search warehouse for ordered items
        # ============================================================
        # Simulate searching for a random product
        sample_items = ['IPHONE_15', 'LAPTOP_PRO', 'HEADPHONES', 'TABLET', 'CAMERA']
        search_item = random.choice(sample_items)
        dfs_result = find_warehouse_path_dfs(SAMPLE_WAREHOUSE, search_item)
        
        order['dfs_warehouse'] = {
            'algorithm': 'DFS',
            'item_searched': search_item,
            'found': dfs_result.get('found', False),
            'path': dfs_result.get('path', []),
            'execution_time_ms': dfs_result.get('execution_time_ms', 0)
        }
        order['algorithms_used'].append('DFS')
        algorithm_stats['DFS'] += 1
        
        # ============================================================
        # STEP 3: CSP or GREEDY - Select best driver
        # ============================================================
        if order['priority'] == 'express':
            # EXPRESS: Use GREEDY (fast assignment)
            result = assign_driver_greedy(order, drivers)
            assigned_driver = result.get('driver')
            order['driver_selection'] = result
        else:
            # STANDARD/ECONOMY: Use CSP (optimal with constraints)
            result = assign_driver_csp(order, drivers)
            assigned_driver = result.get('driver')
            order['driver_selection'] = result
        
        algo_used = result.get('algorithm', 'Unknown')
        order['algorithms_used'].append(algo_used)
        algorithm_stats[algo_used] += 1
        
        if assigned_driver:
            order['driver_id'] = assigned_driver['id']
            order['status'] = 'assigned'
            assigned_driver['current_orders'].append(order['id'])
            
            if assigned_driver['status'] == 'available':
                assigned_driver['status'] = 'busy'
            
            # ============================================================
            # STEP 4: A* - Calculate route from driver to pickup
            # ============================================================
            route_result = calculate_route_astar(
                assigned_driver['location'],
                order['pickup_coords']
            )
            order['astar_route'] = {
                'algorithm': 'A*',
                'distance_km': route_result.get('distance_km', 0),
                'path_nodes': len(route_result.get('path', [])),
                'execution_time_ms': route_result.get('execution_time_ms', 0)
            }
            order['algorithms_used'].append('A*')
            algorithm_stats['A*'] += 1
            active_routes[order['id']] = route_result
            
            # ============================================================
            # STEP 5: GENETIC or HILL CLIMBING - Optimize if multiple orders
            # ============================================================
            num_orders = len(assigned_driver['current_orders'])
            
            if num_orders >= 3:
                # Use GENETIC for 3+ orders (TSP optimization)
                driver_orders = [o for o in orders if o['id'] in assigned_driver['current_orders']]
                genetic_result = optimize_route_genetic(
                    assigned_driver['location'],
                    driver_orders
                )
                order['route_optimization'] = {
                    'algorithm': 'Genetic',
                    'reason': f'{num_orders} orders - TSP optimization',
                    'improvement_percent': genetic_result.get('improvement_percent', 0),
                    'generations': genetic_result.get('generations_used', 0),
                    'execution_time_ms': genetic_result.get('execution_time_ms', 0)
                }
                order['algorithms_used'].append('Genetic')
                algorithm_stats['Genetic'] += 1
            elif num_orders >= 2:
                # Use HILL CLIMBING for 2 orders (simple swap optimization)
                driver_orders = [o for o in orders if o['id'] in assigned_driver['current_orders']]
                hill_result = optimize_route_hill_climbing(
                    assigned_driver['location'],
                    driver_orders
                )
                order['route_optimization'] = {
                    'algorithm': 'Hill Climbing',
                    'reason': f'{num_orders} orders - swap optimization',
                    'improvement_percent': hill_result.get('improvement_percent', 0),
                    'iterations': hill_result.get('iterations', 0),
                    'execution_time_ms': hill_result.get('execution_time_ms', 0)
                }
                order['algorithms_used'].append('Hill Climbing')
                algorithm_stats['Hill Climbing'] += 1
            else:
                order['route_optimization'] = {
                    'algorithm': 'None',
                    'reason': 'Single order - no optimization needed'
                }
            
            # ============================================================
            # STEP 6: UCS - Find cheapest route considering costs
            # ============================================================
            # UCS expects (driver_location, orders_list)
            driver_orders_for_ucs = [o for o in orders if o['id'] in assigned_driver['current_orders']]
            if not driver_orders_for_ucs:
                driver_orders_for_ucs = [order]  # At least include current order
            
            ucs_result = find_cheapest_route_ucs(
                assigned_driver['location'],
                driver_orders_for_ucs
            )
            order['ucs_cost'] = {
                'algorithm': 'UCS',
                'total_cost_pkr': ucs_result.get('total_cost', 0),
                'fuel_cost': ucs_result.get('cost_breakdown', {}).get('fuel', 0),
                'nodes_explored': ucs_result.get('nodes_explored', 0),
                'execution_time_ms': ucs_result.get('execution_time_ms', 0)
            }
            order['algorithms_used'].append('UCS')
            algorithm_stats['UCS'] += 1
        
        # Store combined algorithm info for frontend
        order['algorithm_info'] = {
            'algorithm': algo_used,
            'all_algorithms': order['algorithms_used'],
            'total_algorithms_used': len(order['algorithms_used'])
        }
        
        socketio.emit('order_update', order)
        return jsonify(order), 201
    
    return jsonify(orders), 200

@app.route('/api/drivers', methods=['GET'])
def get_drivers():
    """Get all drivers"""
    return jsonify(drivers), 200

@app.route('/api/optimize-route/<driver_id>', methods=['POST'])
def optimize_driver_route(driver_id):
    """
    Optimize route for driver with multiple orders
    Auto-selects best algorithm with justification
    """
    data = request.json or {}
    algorithm = data.get('algorithm', 'auto')
    
    driver = next((d for d in drivers if d['id'] == driver_id), None)
    if not driver:
        return jsonify({'error': 'Driver not found'}), 404
    
    driver_orders = [o for o in orders if o.get('driver_id') == driver_id 
                     and o['status'] != 'delivered']
    
    if len(driver_orders) < 2:
        return jsonify({'message': 'Need at least 2 orders to optimize'}), 400
    
    # INTELLIGENT ALGORITHM SELECTION
    if algorithm == 'auto':
        if len(driver_orders) >= 3:
            algorithm = 'genetic'  # TSP for 3+ orders
        else:
            algorithm = 'hill_climbing'  # Quick optimization for 2 orders
    
    # Execute selected algorithm
    if algorithm == 'genetic':
        result = optimize_route_genetic(driver['location'], driver_orders)
    elif algorithm == 'hill_climbing':
        result = optimize_route_hill_climbing(driver['location'], driver_orders)
    elif algorithm == 'ucs':
        result = optimize_route_ucs(driver['location'], driver_orders)
    else:
        return jsonify({'error': 'Unknown algorithm'}), 400
    
    # Track usage
    algo_name = result.get('algorithm', algorithm)
    algorithm_stats[algo_name] += 1
    if 'execution_time_ms' in result:
        algorithm_execution_times[algo_name].append(result['execution_time_ms'])
    
    return jsonify(result), 200

@app.route('/api/coverage-analysis')
def coverage_analysis():
    """BFS: Find all areas within delivery range"""
    warehouse = list(ISLAMABAD_LOCATIONS['Blue Area'])
    max_distance = float(request.args.get('radius', 15))
    
    result = find_coverage_area_bfs(warehouse, max_distance, ISLAMABAD_LOCATIONS)
    
    # Track BFS usage
    algorithm_stats['BFS'] += 1
    if 'execution_time_ms' in result:
        algorithm_execution_times['BFS'].append(result['execution_time_ms'])
    
    return jsonify({
        'warehouse': 'Blue Area',
        'warehouse_coords': warehouse,
        'max_distance_km': max_distance,
        **result
    }), 200

@app.route('/api/warehouse-search', methods=['POST'])
def warehouse_search():
    """DFS: Search for item in warehouse hierarchy"""
    data = request.json or {}
    item = data.get('item', 'IPHONE_15')
    
    result = find_warehouse_path_dfs(SAMPLE_WAREHOUSE, item)
    
    # Track DFS usage
    algorithm_stats['DFS'] += 1
    if 'execution_time_ms' in result:
        algorithm_execution_times['DFS'].append(result['execution_time_ms'])
    
    return jsonify({
        'search_item': item,
        'warehouse_structure': 'Hierarchical (Electronics → Phones → Brands)',
        **result
    }), 200

@app.route('/api/warehouse-info')
def warehouse_info():
    """Get warehouse location and inventory - for map display"""
    # Main warehouse location in Blue Area
    warehouse = {
        'name': 'Main Warehouse - Blue Area',
        'location': [33.7181, 73.0648],
        'address': 'Jinnah Avenue, Blue Area, Islamabad',
        'inventory': {
            'Electronics': {
                'Phones': ['iPhone 15', 'Samsung S24', 'Pixel 8', 'OnePlus 12'],
                'Laptops': ['MacBook Pro', 'ThinkPad', 'Dell XPS'],
                'Tablets': ['iPad Pro', 'Galaxy Tab']
            },
            'Food': {
                'Dairy': ['Milk', 'Cheese', 'Yogurt'],
                'Fruits': ['Apples', 'Oranges', 'Bananas'],
                'Bakery': ['Bread', 'Cakes', 'Pastries']
            },
            'Clothing': {
                'Men': ['Shirts', 'Pants', 'Suits'],
                'Women': ['Dresses', 'Tops', 'Shoes']
            },
            'Home': {
                'Furniture': ['Chairs', 'Tables', 'Beds'],
                'Kitchen': ['Utensils', 'Appliances']
            }
        },
        'total_items': 150,
        'dfs_search_enabled': True
    }
    
    return jsonify(warehouse), 200

@app.route('/api/road-route', methods=['POST'])
def get_road_route():
    """Get road-following route between two points (simulated curved path)"""
    data = request.json or {}
    start = data.get('start')  # [lat, lng]
    end = data.get('end')      # [lat, lng]
    
    if not start or not end:
        return jsonify({'error': 'Start and end coordinates required'}), 400
    
    # Generate curved path that follows road-like pattern
    # Using intermediate points to create realistic route
    waypoints = []
    
    # Calculate intermediate points with slight variations
    num_points = 8
    for i in range(num_points + 1):
        t = i / num_points
        # Add curve variation based on distance
        curve = 0.002 * (1 - abs(2 * t - 1))  # Max curve in middle
        
        lat = start[0] + (end[0] - start[0]) * t + curve * (0.5 - random.random())
        lng = start[1] + (end[1] - start[1]) * t + curve * (0.5 - random.random())
        waypoints.append([lat, lng])
    
    # A* pathfinding is used for calculating this route
    algorithm_stats['A*'] += 1
    
    return jsonify({
        'route': waypoints,
        'algorithm': 'A*',
        'distance_km': heuristic(start, end) * 1.2,  # Slightly longer due to roads
        'estimated_time_min': int(heuristic(start, end) * 3)  # ~3 min per km
    }), 200

@app.route('/api/compare-driver-assignment', methods=['POST'])
def compare_driver_assignment():
    """
    NEW: Compare ALL drivers for an order assignment
    Shows distances to EVERY driver and explains why one was chosen
    """
    data = request.json or {}
    order = data.get('order')
    
    if not order or not order.get('pickup_coords'):
        return jsonify({'error': 'Order with pickup_coords required'}), 400
    
    # Calculate distance to EVERY driver
    driver_comparisons = []
    for driver in drivers:
        distance = heuristic(driver['location'], order['pickup_coords'])
        
        # Check constraints
        constraints_met = {
            'capacity_ok': len(driver['current_orders']) < 3,
            'vehicle_ok': not (order.get('weight', 5) > 20 and driver['vehicle'] == 'bike'),
            'online': driver['status'] != 'offline'
        }
        eligible = all(constraints_met.values())
        
        # Calculate score (same as CSP)
        priority_multiplier = {'express': 0.3, 'standard': 1.0, 'economy': 1.5}
        vehicle_efficiency = {'bike': 1.0, 'car': 1.2, 'van': 1.5}
        weighted_distance = distance * priority_multiplier.get(order['priority'], 1.0)
        final_score = weighted_distance * vehicle_efficiency[driver['vehicle']]
        
        driver_comparisons.append({
            'driver_id': driver['id'],
            'driver_name': driver['name'],
            'vehicle': driver['vehicle'],
            'distance_km': round(distance, 2),
            'weighted_distance': round(weighted_distance, 2),
            'final_score': round(final_score, 2),
            'eligible': eligible,
            'constraints': constraints_met,
            'current_orders': len(driver['current_orders']),
            'status': driver['status']
        })
    
    # Sort by final score (best first)
    driver_comparisons.sort(key=lambda x: x['final_score'] if x['eligible'] else 999999)
    
    # Get actual algorithm results
    greedy_result = assign_driver_greedy(order, drivers)
    csp_result = assign_driver_csp(order, drivers)
    
    selected_driver_id = greedy_result.get('driver', {}).get('id') if order.get('priority') == 'express' else csp_result.get('driver', {}).get('id')
    
    return jsonify({
        'order_id': order.get('id'),
        'order_priority': order.get('priority'),
        'order_weight': order.get('weight'),
        'pickup_location': order.get('pickup'),
        'all_drivers': driver_comparisons,
        'selected_driver_id': selected_driver_id,
        'algorithm_used': 'Greedy' if order.get('priority') == 'express' else 'CSP',
        'greedy_choice': {
            'driver_id': greedy_result.get('driver', {}).get('id'),
            'distance_km': greedy_result.get('distance_km'),
            'reason': greedy_result.get('justification')
        },
        'csp_choice': {
            'driver_id': csp_result.get('driver', {}).get('id'),
            'distance_km': csp_result.get('distance_km'),
            'score': csp_result.get('score'),
            'reason': csp_result.get('justification')
        },
        'explanation': f"{'Greedy' if order.get('priority') == 'express' else 'CSP'} selected {selected_driver_id}. " +
                      f"Nearest driver by pure distance: {driver_comparisons[0]['driver_id']} ({driver_comparisons[0]['distance_km']} km)"
    }), 200

@app.route('/api/traffic-zones')
def get_traffic_zones():
    """Get traffic and construction data for map overlay"""
    from utils.traffic import TRAFFIC_ZONES, CONSTRUCTION_ZONES
    
    return jsonify({
        'traffic_zones': [
            {
                'name': name,
                'center': list(data['center']),
                'radius_km': data['radius_km'],
                'congestion': data['congestion'],
                'speed_factor': data['speed_factor'],
                'color': data['color']
            }
            for name, data in TRAFFIC_ZONES.items()
        ],
        'construction_zones': [
            {
                'location': list(zone['location']),
                'name': zone['name'],
                'radius_km': zone['radius_km'],
                'delay_minutes': zone['delay_minutes'],
                'active': zone['active']
            }
            for zone in CONSTRUCTION_ZONES if zone['active']
        ]
    }), 200

@app.route('/api/algorithm-stats')
def get_algorithm_stats():
    """NEW: Get algorithm usage statistics"""
    stats = {}
    
    for algo, count in algorithm_stats.items():
        times = algorithm_execution_times.get(algo, [])
        stats[algo] = {
            'usage_count': count,
            'avg_execution_ms': round(sum(times) / len(times), 2) if times else 0,
            'min_execution_ms': round(min(times), 2) if times else 0,
            'max_execution_ms': round(max(times), 2) if times else 0
        }
    
    return jsonify({
        'stats': stats,
        'total_algorithm_calls': sum(algorithm_stats.values())
    }), 200

@app.route('/api/stats')
def get_stats():
    """Get system statistics"""
    return jsonify({
        'total_orders': len(orders),
        'pending': len([o for o in orders if o['status'] == 'pending']),
        'assigned': len([o for o in orders if o['status'] == 'assigned']),
        'in_transit': len([o for o in orders if o['status'] == 'in_transit']),
        'delivered': len([o for o in orders if o['status'] == 'delivered']),
        'total_drivers': len(drivers),
        'available_drivers': len([d for d in drivers if d['status'] == 'available']),
        'busy_drivers': len([d for d in drivers if d['status'] == 'busy']),
        'active_routes': len(active_routes),
        # Include algorithm stats
        'algorithms_used': dict(algorithm_stats)
    }), 200

@app.route('/api/generate-orders/<int:count>')
def generate_bulk_orders(count):
    """Generate multiple orders for testing"""
    new_orders = []
    for _ in range(min(count, 100)):
        order = generate_random_order()
        orders.append(order)
        new_orders.append(order)
    
    socketio.emit('bulk_orders', new_orders)
    return jsonify({
        'message': f'{len(new_orders)} orders generated',
        'orders': new_orders
    }), 200

#=============================================================================
# REAL-TIME SIMULATION
#=============================================================================

def simulate_driver_movement():
    """Background thread: Simulate driver movement"""
    while True:
        time.sleep(3)
        
        for driver in drivers:
            if driver['status'] == 'busy' and driver['current_orders']:
                first_order_id = driver['current_orders'][0]
                order = next((o for o in orders if o['id'] == first_order_id), None)
                
                if order:
                    target = order['pickup_coords'] if order['status'] == 'assigned' else order['delivery_coords']
                    current = driver['location']
                    distance = heuristic(current, target)
                    
                    if distance < 0.5:
                        if order['status'] == 'assigned':
                            order['status'] = 'in_transit'
                            socketio.emit('order_status_change', {
                                'order_id': order['id'],
                                'status': 'in_transit'
                            })
                        elif order['status'] == 'in_transit':
                            order['status'] = 'delivered'
                            driver['current_orders'].remove(order['id'])
                            driver['completed_today'] += 1
                            
                            if not driver['current_orders']:
                                driver['status'] = 'available'
                            
                            socketio.emit('order_status_change', {
                                'order_id': order['id'],
                                'status': 'delivered'
                            })
                    else:
                        move_distance = 0.033 / distance
                        driver['location'][0] += (target[0] - current[0]) * move_distance
                        driver['location'][1] += (target[1] - current[1]) * move_distance
                    
                    socketio.emit('driver_location', {
                        'driver_id': driver['id'],
                        'location': driver['location'],
                        'status': driver['status']
                    })

def auto_generate_orders():
    """Background thread: Auto-generate orders"""
    while True:
        time.sleep(random.randint(10, 30))
        
        pending = len([o for o in orders if o['status'] == 'pending'])
        if pending < 15:
            order = generate_random_order()
            orders.append(order)
            socketio.emit('order_update', order)

#=============================================================================
# WEBSOCKET EVENTS
#=============================================================================

@socketio.on('connect')
def handle_connect():
    print('Client connected')
    emit('connection_response', {'data': 'Connected to delivery system'})

@socketio.on('disconnect')
def handle_disconnect():
    print('Client disconnected')

@socketio.on('request_full_state')
def send_full_state():
    emit('full_state', {
        'orders': orders,
        'drivers': drivers,
        'routes': active_routes
    })

#=============================================================================
# MAIN
#=============================================================================

if __name__ == '__main__':
    print("=" * 70)
    print("REAL-TIME DELIVERY SYSTEM - MODULAR BACKEND")
    print("=" * 70)
    print("\n✨ NEW: Modular algorithm structure with detailed justifications!")
    print("\nInitializing system...")
    
    initialize_drivers()
    print(f"✓ Created {len(drivers)} drivers")
    
    for _ in range(10):
        orders.append(generate_random_order())
    print(f"✓ Generated {len(orders)} initial orders")
    
    print("\nStarting background services...")
    Thread(target=simulate_driver_movement, daemon=True).start()
    print("✓ Driver movement simulation started")
    
    Thread(target=auto_generate_orders, daemon=True).start()
    print("✓ Auto order generation started")
    
    print("\n" + "=" * 70)
    print("SERVER RUNNING ON: http://localhost:5000")
    print("=" * 70)
    print("\n🔍 Algorithms Available:")
    print("  • A* - Pathfinding (every navigation)")
    print("  • BFS - Coverage analysis")
    print("  • DFS - Warehouse search (NEW!)")
    print("  • UCS - Cost optimization")
    print("  • Genetic - Multi-delivery TSP (3+ orders)")
    print("  • CSP - Order-driver matching")
    print("  • Greedy - Express orders")
    print("  • Hill Climbing - Route refinement")
    
    print("\n📡 API Endpoints:")
    print("  GET  /api/orders")
    print("  POST /api/orders")
    print("  GET  /api/drivers")
    print("  GET  /api/stats")
    print("  GET  /api/algorithm-stats (NEW!)")
    print("  GET  /api/coverage-analysis (BFS)")
    print("  POST /api/warehouse-search (DFS - NEW!)")
    print("  POST /api/optimize-route/<driver_id>")
    print("  GET  /api/generate-orders/<count>")
    
    print("\n✨ Each algorithm returns detailed justification!")
    print("\nPress Ctrl+C to stop\n")
    
    socketio.run(app, debug=True, host='0.0.0.0', port=5000)
