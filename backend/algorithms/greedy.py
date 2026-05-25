import time
from utils.helpers import heuristic


def assign_driver_greedy(order, drivers):
    start_time = time.time()
    
    available = [d for d in drivers if d['status'] == 'available']
    
    if not available:
        
        available = [d for d in drivers 
                    if len(d['current_orders']) < 3 and d['status'] != 'offline']
    
    if not available:
        execution_time = (time.time() - start_time) * 1000
        return {
            'driver': None,
            'algorithm': 'Greedy',
            'execution_time_ms': round(execution_time, 2),
            'drivers_checked': len(drivers),
            'justification': 'No drivers available - greedy search found no options'
        }
    driver_distances = [
        (d, heuristic(d['location'], order['pickup_coords'])) 
        for d in available
    ]
    nearest_driver, min_distance = min(driver_distances, key=lambda x: x[1])
    
    execution_time = (time.time() - start_time) * 1000
    
    return {
        'driver': nearest_driver,
        'distance_km': round(min_distance, 2),
        'algorithm': 'Greedy',
        'execution_time_ms': round(execution_time, 2),
        'drivers_checked': len(available),
        'total_drivers': len(drivers),
        'justification': 'Greedy selects nearest driver - optimal for express orders needing fast assignment',
        'speed_advantage': f'{round(execution_time, 2)}ms vs 20-50ms for CSP',
        'why_not_others': {
            'CSP': f'Too slow for express orders - need instant decision',
            'A*': 'Pathfinding algorithm, not for assignment',
            'Genetic': 'Massive overkill for single assignment'
        }
    }
