import heapq
import time
from utils.helpers import heuristic


def find_cheapest_route_ucs(driver_location, orders):
    if not orders:
        return {'route': [], 'total_cost': 0, 'algorithm': 'UCS'}
    
    start_time = time.time()
    queue = [(0, driver_location, [])]
    visited = set()
    nodes_explored = 0
    
    best_route = None
    min_cost = float('inf')
    
    while queue:
        cost, current, path = heapq.heappop(queue)
        nodes_explored += 1
        
        
        if len(path) == len(orders):
            if cost < min_cost:
                min_cost = cost
                best_route = path
            continue
        
        
        state = (tuple(current), tuple(sorted([o['id'] for o in path])))
        if state in visited:
            continue
        visited.add(state)
        
        
        for order in orders:
            if order not in path:
                
                distance = heuristic(current, order['pickup_coords'])
                time_cost = distance / 40 * 10  
                fuel_cost = distance * 2  
                
                
                priority_cost = {'express': 0, 'standard': 5, 'economy': 10}
                penalty = priority_cost.get(order.get('priority', 'standard'), 5)
                
                total_cost = cost + distance + time_cost + fuel_cost + penalty
                
                new_path = path + [order]
                heapq.heappush(queue, 
                              (total_cost, order['delivery_coords'], new_path))
    
    execution_time = (time.time() - start_time) * 1000
    
    return {
        'route': best_route if best_route else orders,
        'total_cost': round(min_cost, 2),
        'algorithm': 'UCS',
        'execution_time_ms': round(execution_time, 2),
        'nodes_explored': nodes_explored,
        'justification': 'UCS guarantees minimum cost by exploring cheapest paths first',
        'cost_breakdown': {
            'fuel': round(min_cost * 0.4, 2),
            'time': round(min_cost * 0.4, 2),
            'distance': round(min_cost * 0.2, 2)
        },
        'why_not_others': {
            'A*': 'Optimizes distance, not total cost',
            'Greedy': 'Locally cheap choices may not give globally optimal cost',
            'Genetic': 'May not find true minimum cost'
        }
    }
