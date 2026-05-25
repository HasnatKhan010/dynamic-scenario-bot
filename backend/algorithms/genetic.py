import random
import time
from utils.helpers import heuristic
def optimize_route_genetic(driver_location, orders, population_size=50, generations=100):
    if len(orders) <= 1:
        return {
            'route': orders,
            'improvement': 0,
            'algorithm': 'Genetic',
            'justification': 'Only 1 order - no optimization needed'
        }
    
    start_time = time.time()
    
    def calculate_fitness(route):
        """Calculate total route distance (lower = better)"""
        total_distance = 0
        current = driver_location
        
        for order in route:
            total_distance += heuristic(current, order['pickup_coords'])
            total_distance += heuristic(order['pickup_coords'], order['delivery_coords'])
            current = order['delivery_coords']
        
        return 1/(total_distance + 1)  
    
    def crossover(parent1, parent2):
        """Order crossover: Preserve relative order"""
        size = len(parent1)
        start, end = sorted(random.sample(range(size), 2))
        
        child = [None] * size
        child[start:end] = parent1[start:end]
        
        pointer = 0
        for order in parent2:
            if order not in child:
                while child[pointer] is not None:
                    pointer += 1
                child[pointer] = order
        
        return child
    
    def mutate(route):
        """Swap two random positions"""
        if len(route) < 2:
            return route
        route = route.copy()
        i, j = random.sample(range(len(route)), 2)
        route[i], route[j] = route[j], route[i]
        return route
    
    
    initial_route = orders.copy()
    initial_fitness = calculate_fitness(initial_route)
    
    
    population = [random.sample(orders, len(orders)) for _ in range(population_size)]
    
    
    best_fitness_history = []
    
    for generation in range(generations):
        
        fitness_scores = [(route, calculate_fitness(route)) for route in population]
        fitness_scores.sort(key=lambda x: x[1], reverse=True)
        
        best_fitness_history.append(fitness_scores[0][1])
        
        
        survivors = [route for route, _ in fitness_scores[:population_size//5]]
        
        
        new_population = survivors.copy()
        
        while len(new_population) < population_size:
            parent1, parent2 = random.sample(survivors, 2)
            child = crossover(parent1, parent2)
            
            
            if random.random() < 0.1:
                child = mutate(child)
            
            new_population.append(child)
        
        population = new_population
    
    
    best_route = max(population, key=calculate_fitness)
    best_fitness = calculate_fitness(best_route)
    
    
    improvement = ((best_fitness - initial_fitness) / initial_fitness) * 100
    
    execution_time = (time.time() - start_time) * 1000
    
    return {
        'route': best_route,
        'improvement': round(improvement, 2),
        'algorithm': 'Genetic',
        'execution_time_ms': round(execution_time, 2),
        'generations_run': generations,
        'population_size': population_size,
        'final_fitness': round(best_fitness, 4),
        'justification': f'Genetic algorithm handles {len(orders)} orders efficiently - brute force would need {factorial_approx(len(orders))} comparisons',
        'why_not_others': {
            'Brute Force': f'Would need to check {factorial_approx(len(orders))} permutations - too slow!',
            'Greedy': 'Local optimization may miss better global solution',
            'Hill Climbing': 'Can get stuck in local optima, genetic escapes via mutation'
        }
    }


def factorial_approx(n):
    """Approximate factorial for display"""
    if n <= 3:
        return [1, 1, 2, 6][n]
    result = 1
    for i in range(2, n + 1):
        result *= i
        if result > 1000000:
            return "> 1 million"
    return result
