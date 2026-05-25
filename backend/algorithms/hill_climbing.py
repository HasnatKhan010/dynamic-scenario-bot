import random
import time
from utils.helpers import heuristic


def optimize_route_hill_climbing(driver_location, current_route, max_iterations=100):
    if len(current_route) < 2:
        return {
            'route': current_route,
            'improvement': 0,
            'algorithm': 'Hill Climbing',
            'justification': 'Less than 2 orders - no optimization possible'
        }
    
    start_time = time.time()
    
    def calculate_cost(route):
        """Calculate total route distance"""
        total = 0
        current = driver_location
        for order in route:
            total += heuristic(current, order['pickup_coords'])
            total += heuristic(order['pickup_coords'], order['delivery_coords'])
            current = order['delivery_coords']
        return total
    
    initial_cost = calculate_cost(current_route)
    current_cost = initial_cost
    best_route = current_route.copy()
    
    improvements_found = 0
    restarts = 0
    
    for iteration in range(max_iterations):
        neighbor = best_route.copy()
        i = random.randint(0, len(neighbor) - 2)
        neighbor[i], neighbor[i+1] = neighbor[i+1], neighbor[i]
        
        neighbor_cost = calculate_cost(neighbor)
        
        
        if neighbor_cost < current_cost:
            best_route = neighbor
            current_cost = neighbor_cost
            improvements_found += 1
        else:
            
            if random.random() < 0.05:
                random.shuffle(best_route)
                current_cost = calculate_cost(best_route)
                restarts += 1
    
    final_cost = calculate_cost(best_route)
    improvement = ((initial_cost - final_cost) / initial_cost) * 100
    
    execution_time = (time.time() - start_time) * 1000
    
    return {
        'route': best_route,
        'improvement': round(improvement, 2),
        'algorithm': 'Hill Climbing',
        'execution_time_ms': round(execution_time, 2),
        'iterations_used': max_iterations,
        'improvements_found': improvements_found,
        'restarts': restarts,
        'initial_cost': round(initial_cost, 2),
        'final_cost': round(final_cost, 2),
        'justification': f'Hill Climbing made {improvements_found} improvements in {round(execution_time, 2)}ms',
        'why_not_others': {
            'Genetic': f'Would take {max(execution_time * 5, 100)}ms+ for same scenario',
            'Brute Force': 'Cannot handle real-time adjustments',
            'Greedy': 'Cannot modify existing routes, only create new'
        }
    }
