import time
def find_warehouse_path_dfs(warehouse_structure, target_item, max_depth=10):
    start_time = time.time()
    
    visited = set()
    path = []
    nodes_explored = 0
    
    def dfs_recursive(current_location, current_depth):
        nonlocal nodes_explored
        if current_depth > max_depth:
            return False
        
        if current_location in visited:
            return False
        
        visited.add(current_location)
        nodes_explored += 1
        path.append(current_location)
        
        
        if current_location == target_item:
            return True
        
        
        if current_location in warehouse_structure:
            for child in warehouse_structure[current_location]:
                if dfs_recursive(child, current_depth + 1):
                    return True
        
        
        path.pop()
        return False
    
    
    found = dfs_recursive('ENTRANCE', 0)
    execution_time = (time.time() - start_time) * 1000
    
    return {
        'path': path if found else [],
        'found': found,
        'depth': len(path),
        'algorithm': 'DFS',
        'execution_time_ms': round(execution_time, 2),
        'nodes_explored': nodes_explored,
        'justification': 'DFS explores deep into warehouse hierarchy, perfect for categorized storage',
        'why_not_others': {
            'BFS': 'Would search all shelves at same level - inefficient for deep hierarchies',
            'A*': 'No clear heuristic for warehouse category navigation',
            'Greedy': 'May miss items in unexplored branches'
        }
    }



SAMPLE_WAREHOUSE = {
    'ENTRANCE': ['ELECTRONICS', 'CLOTHING', 'FOOD'],
    'ELECTRONICS': ['PHONES', 'LAPTOPS', 'ACCESSORIES'],
    'PHONES': ['APPLE', 'SAMSUNG', 'XIAOMI'],
    'APPLE': ['IPHONE_14', 'IPHONE_15', 'IPHONE_16'],
    'CLOTHING': ['MENS', 'WOMENS', 'KIDS'],
    'MENS': ['SHIRTS', 'PANTS', 'SHOES'],
    'FOOD': ['FRESH', 'FROZEN', 'CANNED'],
    'FRESH': ['FRUITS', 'VEGETABLES', 'DAIRY']
}
