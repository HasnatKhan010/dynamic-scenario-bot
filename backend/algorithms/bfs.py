from collections import deque
from utils.helpers import heuristic

def find_coverage_area_bfs(warehouse_location, max_distance_km, locations_dict):
    import time
    start_time = time.time()
    
    queue = deque([warehouse_location])
    visited = {tuple(warehouse_location)}
    reachable = []
    nodes_explored = 0
    
    while queue:
        current = queue.popleft()
        nodes_explored += 1
        
        for location_name, coords in locations_dict.items():
            coords_tuple = tuple(coords)
            
            if coords_tuple not in visited:
                distance = heuristic(current, coords)
                
                if distance <= max_distance_km:
                    visited.add(coords_tuple)
                    reachable.append({
                        'name': location_name,
                        'coords': list(coords),
                        'distance': round(distance, 2)
                    })
                    queue.append(coords)
    
    execution_time = (time.time() - start_time) * 1000
    
    return {
        'reachable': reachable,
        'coverage_count': len(reachable),
        'total_locations': len(locations_dict),
        'coverage_percentage': round(len(reachable) / len(locations_dict) * 100, 2),
        'algorithm': 'BFS',
        'execution_time_ms': round(execution_time, 2),
        'nodes_explored': nodes_explored,
        'justification': 'BFS explores all neighbors at same distance level, perfect for coverage analysis',
        'why_not_others': {
            'DFS': 'Would miss nearby locations, explores depth first',
            'A*': 'Unnecessary - we need ALL locations, not path to one',
            'Dijkstra': 'Overkill - BFS sufficient for uniform cost'
        }
    }
