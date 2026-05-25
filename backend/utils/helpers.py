"""
Utility Functions for Delivery System
Common helper functions used across algorithms
"""
import math

def heuristic(pos1, pos2):
    """
    Calculate Haversine distance between two lat/lon points in km
    
    Args:
        pos1: Tuple of (latitude, longitude)
        pos2: Tuple of (latitude, longitude)
    
    Returns:
        Distance in kilometers
    """
    lat1, lon1 = pos1
    lat2, lon2 = pos2
    
    R = 6371  
    
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    
    a = math.sin(dlat/2)**2 + math.cos(math.radians(lat1)) * \
        math.cos(math.radians(lat2)) * math.sin(dlon/2)**2
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1-a))
    
    return R * c


def calculate_cost(route, driver_location):
    """
    Calculate total cost (distance + fuel + time) for a route
    
    Args:
        route: List of orders
        driver_location: Starting location [lat, lon]
    
    Returns:
        Total cost in dollars
    """
    total_distance = 0
    current = driver_location
    
    for order in route:
        
        total_distance += heuristic(current, order['pickup_coords'])
        
        total_distance += heuristic(order['pickup_coords'], order['delivery_coords'])
        current = order['delivery_coords']
    
    
    fuel_cost = total_distance * 2  
    time_cost = (total_distance / 40) * 10  
    
    return total_distance + fuel_cost + time_cost


def calculate_route_distance(route, driver_location):
    """
    Calculate total distance for a delivery route
    
    Args:
        route: List of orders
        driver_location: Starting location
    
    Returns:
        Total distance in km
    """
    total = 0
    current = driver_location
    
    for order in route:
        total += heuristic(current, order['pickup_coords'])
        total += heuristic(order['pickup_coords'], order['delivery_coords'])
        current = order['delivery_coords']
    
    return total
