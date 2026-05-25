"""
Traffic and Obstacle Data for Islamabad
Used by algorithms to calculate realistic routes
"""

# Traffic congestion zones (0.0 = free flow, 1.0 = heavy traffic)
TRAFFIC_ZONES = {
    'Blue Area': {
        'center': (33.7181, 73.0648),
        'radius_km': 1.5,
        'congestion': 0.8,  # Heavy traffic
        'speed_factor': 0.5,  # 50% of normal speed
        'color': '#ef4444'  # Red
    },
    'Saddar': {
        'center': (33.7295, 73.0551),
        'radius_km': 1.0,
        'congestion': 0.7,
        'speed_factor': 0.6,
        'color': '#f97316'  # Orange
    },
    'F-6 Markaz': {
        'center': (33.7181, 73.0776),
        'radius_km': 0.8,
        'congestion': 0.5,
        'speed_factor': 0.75,
        'color': '#eab308'  # Yellow
    },
    'Centaurus Mall': {
        'center': (33.7097, 73.0480),
        'radius_km': 0.5,
        'congestion': 0.6,
        'speed_factor': 0.7,
        'color': '#f97316'  # Orange
    }
}

# Construction/Road closure obstacles
CONSTRUCTION_ZONES = [
    {
        'location': (33.7150, 73.0700),
        'name': 'Blue Area Road Work',
        'radius_km': 0.3,
        'delay_minutes': 10,
        'active': True
    },
    {
        'location': (33.6900, 73.0500),
        'name': 'G-9 Construction',
        'radius_km': 0.4,
        'delay_minutes': 15,
        'active': True
    },
    {
        'location': (33.7300, 73.0850),
        'name': 'Jinnah Super Maintenance',
        'radius_km': 0.2,
        'delay_minutes': 5,
        'active': True
    }
]

# Road preferences (some roads are faster/better)
PREFERRED_ROUTES = {
    'Expressway': {
        'start': (33.5651, 73.1220),  # Bahria Town
        'end': (33.7181, 73.0648),    # Blue Area
        'speed_multiplier': 1.5,       # 50% faster
        'toll': 50  # PKR
    },
    'Kashmir Highway': {
        'start': (33.7394, 73.0830),  # Saidpur
        'end': (33.6186, 73.1158),    # Rawal Town
        'speed_multiplier': 1.3,
        'toll': 0
    }
}


def is_in_traffic(location, traffic_zones=TRAFFIC_ZONES):
    """Check if location is in a traffic zone and return congestion factor"""
    from utils.helpers import heuristic
    
    for zone_name, zone_data in traffic_zones.items():
        distance = heuristic(location, zone_data['center'])
        if distance <= zone_data['radius_km']:
            return {
                'in_traffic': True,
                'zone_name': zone_name,
                'congestion': zone_data['congestion'],
                'speed_factor': zone_data['speed_factor'],
                'color': zone_data['color']
            }
    
    return {'in_traffic': False, 'speed_factor': 1.0}


def is_near_construction(location, construction_zones=CONSTRUCTION_ZONES):
    """Check if location is near construction"""
    from utils.helpers import heuristic
    
    for construction in construction_zones:
        if not construction['active']:
            continue
            
        distance = heuristic(location, construction['location'])
        if distance <= construction['radius_km']:
            return {
                'near_construction': True,
                'name': construction['name'],
                'delay_minutes': construction['delay_minutes']
            }
    
    return {'near_construction': False, 'delay_minutes': 0}


def calculate_realistic_time(distance_km, start, end, traffic_zones=TRAFFIC_ZONES):
    """
    Calculate realistic travel time considering traffic
    
    Args:
        distance_km: Distance in kilometers
        start: Start coordinates
        end: End coordinates
    
    Returns:
        Time in minutes with traffic consideration
    """
    base_speed = 40  # km/h base speed
    
    # Check traffic at start
    start_traffic = is_in_traffic(start, traffic_zones)
    end_traffic = is_in_traffic(end, traffic_zones)
    
    # Average speed factor
    avg_speed_factor = (start_traffic['speed_factor'] + end_traffic['speed_factor']) / 2
    
    # Adjusted speed
    actual_speed = base_speed * avg_speed_factor
    
    # Time in minutes
    time_minutes = (distance_km / actual_speed) * 60
    
    # Add construction delays
    construction_start = is_near_construction(start)
    construction_end = is_near_construction(end)
    
    total_delay = construction_start['delay_minutes'] + construction_end['delay_minutes']
    
    return {
        'time_minutes': time_minutes + total_delay,
        'base_time': (distance_km / base_speed) * 60,
        'traffic_delay': time_minutes - ((distance_km / base_speed) * 60),
        'construction_delay': total_delay,
        'affected_by_traffic': start_traffic['in_traffic'] or end_traffic['in_traffic']
    }
