import time
from utils.helpers import heuristic


def assign_driver_csp(order, drivers):
    start_time = time.time()
    constraints_checked = []
    candidates = []
    rejected = {'capacity': 0, 'vehicle': 0, 'offline': 0}
    
    for driver in drivers:
        
        if len(driver['current_orders']) >= 3:
            rejected['capacity'] += 1
            continue
        if order.get('weight', 5) > 20 and driver['vehicle'] == 'bike':
            rejected['vehicle'] += 1
            continue
        if driver['status'] == 'offline':
            rejected['offline'] += 1
            continue
        distance = heuristic(driver['location'], order['pickup_coords'])
        
        
        priority_multiplier = {
            'express': 0.3,
            'standard': 1.0,
            'economy': 1.5
        }
        weighted_distance = distance * priority_multiplier.get(order['priority'], 1.0)
        
        
        vehicle_efficiency = {
            'bike': 1.0,   
            'car': 1.2,    
            'van': 1.5     
        }
        final_score = weighted_distance * vehicle_efficiency[driver['vehicle']]
        
        candidates.append((driver, final_score, distance))
    
    constraints_checked = [
        f"Capacity: {len(drivers) - rejected['capacity']}/{len(drivers)} passed",
        f"Vehicle type: {len(drivers) - rejected['vehicle']}/{len(drivers)} suitable",
        f"Availability: {len(drivers) - rejected['offline']}/{len(drivers)} online"
    ]
    
    execution_time = (time.time() - start_time) * 1000
    
    if not candidates:
        return {
            'driver': None,
            'algorithm': 'CSP',
            'execution_time_ms': round(execution_time, 2),
            'constraints_checked': constraints_checked,
            'feasible_drivers': 0,
            'rejected': rejected,
            'justification': 'No driver satisfied all constraints'
        }
    best_driver, best_score, distance = min(candidates, key=lambda x: x[1])
    
    return {
        'driver': best_driver,
        'score': round(best_score, 2),
        'distance_km': round(distance, 2),
        'algorithm': 'CSP',
        'execution_time_ms': round(execution_time, 2),
        'constraints_checked': constraints_checked,
        'feasible_drivers': len(candidates),
        'total_drivers': len(drivers),
        'rejected': rejected,
        'justification': f'CSP evaluated {len(candidates)} feasible drivers after constraint checks',
        'why_not_others': {
            'Greedy': f'Would pick nearest without checking constraints - could fail',
            'Random': f'Might violate capacity or vehicle constraints',
            'Brute Force': f'CSP is smarter - prunes infeasible options early'
        }
    }
