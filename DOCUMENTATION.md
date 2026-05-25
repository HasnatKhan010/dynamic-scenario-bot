# 🚀 REAL-TIME DELIVERY SYSTEM - COMPLETE DOCUMENTATION

## 📋 Table of Contents

1. [Project Overview](#project-overview)
2. [System Architecture](#system-architecture)
3. [Technologies Used](#technologies-used)
4. [All 8 Search Algorithms](#all-8-search-algorithms)
5. [Python Code Explanation](#python-code-explanation)
6. [API Endpoints](#api-endpoints)
7. [Frontend Components](#frontend-components)
8. [How to Run](#how-to-run)

---

## 📖 Project Overview

This is a **Real-Time Delivery System** that demonstrates the practical application of **8 AI Search Algorithms** in a food/package delivery context. The system simulates order creation, driver assignment, and route optimization using algorithms from Artificial Intelligence.

### Key Features:

- Real-time order management with WebSockets
- Visual demonstration of all 8 search algorithms
- Interactive map showing Islamabad locations
- Live algorithm execution logs
- Driver selection with constraint checking
- Route optimization for multiple orders

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        FRONTEND (React)                         │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌───────────┐ │
│  │ Live Demo   │ │ Algorithm   │ │   Learn     │ │   Map     │ │
│  │ (All 8)     │ │ Animation   │ │  Section    │ │   View    │ │
│  └─────────────┘ └─────────────┘ └─────────────┘ └───────────┘ │
│                            │                                     │
│                     Socket.IO / HTTP                             │
└────────────────────────────┼────────────────────────────────────┘
                             │
┌────────────────────────────┼────────────────────────────────────┐
│                     BACKEND (Flask)                              │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │                      app.py                               │   │
│  │  • Flask Routes (REST API)                                │   │
│  │  • Socket.IO (Real-time updates)                          │   │
│  │  • Order Processing (uses ALL 8 algorithms)               │   │
│  └──────────────────────────────────────────────────────────┘   │
│                             │                                    │
│  ┌──────────────────────────┼──────────────────────────────┐    │
│  │                    algorithms/                           │    │
│  │  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────────┐    │    │
│  │  │ astar.py│ │ bfs.py  │ │ dfs.py  │ │ genetic.py  │    │    │
│  │  └─────────┘ └─────────┘ └─────────┘ └─────────────┘    │    │
│  │  ┌─────────┐ ┌─────────┐ ┌───────────────────┐ ┌─────┐  │    │
│  │  │ csp.py  │ │greedy.py│ │hill_climbing.py   │ │ucs.py│  │    │
│  │  └─────────┘ └─────────┘ └───────────────────┘ └─────┘  │    │
│  └─────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🛠️ Technologies Used

### Backend (Python)

| Technology                  | Purpose                                |
| --------------------------- | -------------------------------------- |
| **Flask**                   | Web framework for REST API             |
| **Flask-SocketIO**          | Real-time WebSocket communication      |
| **Flask-CORS**              | Cross-Origin Resource Sharing          |
| **heapq**                   | Priority queue for A\*, UCS algorithms |
| **random**                  | Order/location generation              |
| **time**                    | Execution time measurement             |
| **collections.defaultdict** | Algorithm statistics tracking          |
| **threading**               | Background simulation                  |

### Frontend (JavaScript/React)

| Technology           | Purpose                |
| -------------------- | ---------------------- |
| **React**            | UI component framework |
| **Leaflet**          | Interactive map        |
| **Socket.IO Client** | Real-time updates      |
| **Tailwind CSS**     | Styling                |
| **Lucide React**     | Icons                  |

---

## 🧠 All 8 Search Algorithms

### Order Processing Flow

When a new order is created (`POST /api/orders`), ALL 8 algorithms run in sequence:

```
Step 1: BFS      → Check delivery area coverage
Step 2: DFS      → Search warehouse for items
Step 3: CSP/Greedy → Select best driver
Step 4: A*       → Calculate optimal route
Step 5: Genetic/Hill Climbing → Optimize multi-stop routes
Step 6: UCS      → Find cheapest route option
```

---

### 1️⃣ BFS (Breadth-First Search)

**File:** `algorithms/bfs.py`  
**Function:** `find_coverage_area_bfs(warehouse, max_distance, locations)`  
**Use Case:** Check if delivery location is within service area

```python
def find_coverage_area_bfs(warehouse_location, max_distance_km, locations):
    """
    BFS explores locations layer by layer (by distance).

    Algorithm:
    1. Start from warehouse
    2. Use queue (FIFO) - First In, First Out
    3. Check all locations at distance d before d+1
    4. Return all areas within max_distance

    Time Complexity: O(V + E) where V=vertices, E=edges
    """
    from collections import deque

    queue = deque([(warehouse_location, 0)])  # (location, distance)
    visited = set()
    covered_areas = []

    while queue:
        current, distance = queue.popleft()  # FIFO - BFS characteristic

        if distance <= max_distance_km:
            covered_areas.append(current)
            # Add neighbors to queue
            for location in locations:
                if location not in visited:
                    queue.append((location, new_distance))
                    visited.add(location)

    return covered_areas
```

**Why BFS?** Explores all locations at distance X before X+1. Perfect for "find all within radius".

---

### 2️⃣ DFS (Depth-First Search)

**File:** `algorithms/dfs.py`  
**Function:** `find_warehouse_path_dfs(warehouse, item)`  
**Use Case:** Search for item in hierarchical warehouse inventory

```python
SAMPLE_WAREHOUSE = {
    'Electronics': {
        'Phones': ['IPHONE_15', 'SAMSUNG_S24'],
        'Laptops': ['MACBOOK', 'THINKPAD']
    },
    'Food': {...}
}

def find_warehouse_path_dfs(warehouse, target_item, path=[]):
    """
    DFS goes deep into one branch before backtracking.

    Algorithm:
    1. Start at root
    2. Go deep into first child
    3. If not found, backtrack and try next
    4. Uses recursion (implicit stack)

    Time Complexity: O(n) where n = nodes in tree
    """
    for key, value in warehouse.items():
        current_path = path + [key]

        if isinstance(value, dict):
            # Go deeper (recursive call)
            result = find_warehouse_path_dfs(value, target_item, current_path)
            if result['found']:
                return result
        elif isinstance(value, list):
            if target_item in value:
                return {'found': True, 'path': current_path + [target_item]}

    return {'found': False, 'path': []}
```

**Why DFS?** Efficient for tree/hierarchical structures. Uses less memory than BFS for deep trees.

---

### 3️⃣ CSP (Constraint Satisfaction Problem)

**File:** `algorithms/csp.py`  
**Function:** `assign_driver_csp(order, drivers)`  
**Use Case:** Select driver for Standard/Economy orders with constraint checking

```python
def assign_driver_csp(order, drivers):
    """
    CSP checks multiple constraints before selecting.

    Constraints:
    1. Capacity: driver.current_orders < 3
    2. Vehicle: can carry order weight
       - bike: <= 5kg
       - car: <= 15kg
       - van: <= 30kg
    3. Status: driver is online

    Algorithm:
    1. For each driver:
    2.   Check ALL constraints
    3.   If all pass → candidate
    4. Select best candidate (by distance)
    """
    valid_drivers = []

    for driver in drivers:
        # Constraint 1: Capacity
        if len(driver['current_orders']) >= 3:
            continue

        # Constraint 2: Vehicle capability
        weight = order['weight']
        vehicle = driver['vehicle']
        if weight > 20 and vehicle == 'bike':
            continue
        if weight > 15 and vehicle == 'car':
            continue

        # Constraint 3: Online status
        if driver['status'] == 'offline':
            continue

        # All constraints pass!
        valid_drivers.append(driver)

    # Select closest valid driver
    return min(valid_drivers, key=lambda d: distance(d, order))
```

**Why CSP?** Ensures ALL constraints are satisfied. Prevents invalid assignments.

---

### 4️⃣ Greedy Algorithm

**File:** `algorithms/greedy.py`  
**Function:** `assign_driver_greedy(order, drivers)`  
**Use Case:** Fast driver selection for Express orders

```python
def assign_driver_greedy(order, drivers):
    """
    Greedy makes locally optimal choice (nearest driver).

    Algorithm:
    1. Calculate distance to ALL drivers
    2. Pick the NEAREST available driver
    3. No complex constraint checking (speed priority)

    Time Complexity: O(n) - single pass
    """
    available_drivers = [d for d in drivers if d['status'] != 'offline']

    # Sort by distance (greedy choice)
    sorted_drivers = sorted(
        available_drivers,
        key=lambda d: heuristic(d['location'], order['pickup_coords'])
    )

    return sorted_drivers[0] if sorted_drivers else None
```

**Why Greedy?** Fastest decision. O(n) time. Perfect for urgent orders.

---

### 5️⃣ A\* (A-Star) Algorithm

**File:** `algorithms/astar.py`  
**Function:** `calculate_route_astar(start, goal)`  
**Use Case:** Calculate shortest route from driver to pickup

```python
import heapq

def calculate_route_astar(start, goal):
    """
    A* = Best of Dijkstra + Greedy

    Formula: f(n) = g(n) + h(n)
    - g(n) = actual cost from start to n
    - h(n) = heuristic estimate from n to goal

    Uses: Priority Queue (heapq)
    """
    # Priority queue: (f_score, node)
    open_set = [(0, start)]
    heapq.heapify(open_set)

    g_score = {start: 0}
    f_score = {start: heuristic(start, goal)}
    came_from = {}

    while open_set:
        # Pop node with lowest f_score
        current_f, current = heapq.heappop(open_set)

        if current == goal:
            return reconstruct_path(came_from, current)

        for neighbor in get_neighbors(current):
            tentative_g = g_score[current] + distance(current, neighbor)

            if tentative_g < g_score.get(neighbor, float('inf')):
                came_from[neighbor] = current
                g_score[neighbor] = tentative_g
                f_score[neighbor] = tentative_g + heuristic(neighbor, goal)

                heapq.heappush(open_set, (f_score[neighbor], neighbor))

    return None  # No path found

def heuristic(a, b):
    """Haversine distance (straight-line on Earth)"""
    from math import radians, sin, cos, sqrt, atan2

    lat1, lon1 = radians(a[0]), radians(a[1])
    lat2, lon2 = radians(b[0]), radians(b[1])

    dlat = lat2 - lat1
    dlon = lon2 - lon1

    a = sin(dlat/2)**2 + cos(lat1) * cos(lat2) * sin(dlon/2)**2
    c = 2 * atan2(sqrt(a), sqrt(1-a))

    return 6371 * c  # Earth radius in km
```

**Why A\*?** Optimal shortest path. Uses heuristic to guide search (faster than Dijkstra).

---

### 6️⃣ Genetic Algorithm

**File:** `algorithms/genetic.py`  
**Function:** `optimize_route_genetic(driver_location, orders)`  
**Use Case:** Optimize delivery sequence for driver with 3+ orders (TSP)

```python
import random

def optimize_route_genetic(driver_location, orders, population_size=50, generations=100):
    """
    Genetic Algorithm for Traveling Salesperson Problem (TSP)

    Steps:
    1. Initial Population: Random route permutations
    2. Fitness: 1 / total_distance (shorter = better)
    3. Selection: Tournament selection
    4. Crossover: Order crossover (OX)
    5. Mutation: Swap two cities
    6. Repeat for N generations
    """

    def fitness(route):
        """Fitness = 1/distance (higher is better)"""
        total_distance = calculate_total_distance(route)
        return 1 / total_distance

    def crossover(parent1, parent2):
        """Order Crossover (OX)"""
        start, end = sorted(random.sample(range(len(parent1)), 2))
        child = [None] * len(parent1)
        child[start:end] = parent1[start:end]

        remaining = [x for x in parent2 if x not in child]
        idx = 0
        for i in range(len(child)):
            if child[i] is None:
                child[i] = remaining[idx]
                idx += 1
        return child

    def mutate(route, mutation_rate=0.1):
        """Swap mutation"""
        if random.random() < mutation_rate:
            i, j = random.sample(range(len(route)), 2)
            route[i], route[j] = route[j], route[i]
        return route

    # Initialize population
    population = [random.sample(orders, len(orders)) for _ in range(population_size)]

    for generation in range(generations):
        # Calculate fitness
        scored = [(fitness(route), route) for route in population]
        scored.sort(reverse=True, key=lambda x: x[0])

        # Selection (top 50%)
        survivors = [route for _, route in scored[:population_size//2]]

        # Create next generation
        new_population = survivors.copy()
        while len(new_population) < population_size:
            parent1, parent2 = random.sample(survivors, 2)
            child = crossover(parent1, parent2)
            child = mutate(child)
            new_population.append(child)

        population = new_population

    return max(population, key=fitness)
```

**Why Genetic?** TSP is NP-hard. Genetic finds near-optimal solution in polynomial time.

---

### 7️⃣ Hill Climbing

**File:** `algorithms/hill_climbing.py`  
**Function:** `optimize_route_hill_climbing(driver_location, orders)`  
**Use Case:** Quick optimization for driver with 2 orders

```python
def optimize_route_hill_climbing(driver_location, orders):
    """
    Hill Climbing: Local search optimization

    Algorithm:
    1. Start with current solution
    2. Generate neighbors (swap orders)
    3. If neighbor is better → move there
    4. Repeat until no improvement (local optimum)

    Simple but may get stuck in local optima.
    """
    current_route = orders.copy()
    current_distance = calculate_total_distance(driver_location, current_route)

    improved = True
    iterations = 0

    while improved:
        improved = False
        iterations += 1

        # Try all possible swaps
        for i in range(len(current_route)):
            for j in range(i + 1, len(current_route)):
                # Create neighbor by swapping i and j
                neighbor = current_route.copy()
                neighbor[i], neighbor[j] = neighbor[j], neighbor[i]

                neighbor_distance = calculate_total_distance(driver_location, neighbor)

                # If better, accept it
                if neighbor_distance < current_distance:
                    current_route = neighbor
                    current_distance = neighbor_distance
                    improved = True
                    break
            if improved:
                break

    return {
        'route': current_route,
        'distance': current_distance,
        'iterations': iterations
    }
```

**Why Hill Climbing?** Simple, fast. Perfect for small optimizations (2-3 items).

---

### 8️⃣ UCS (Uniform Cost Search)

**File:** `algorithms/ucs.py`  
**Function:** `find_cheapest_route_ucs(driver_location, orders)`  
**Use Case:** Find route with minimum total cost (fuel + time + tolls)

```python
import heapq

def find_cheapest_route_ucs(driver_location, orders):
    """
    UCS: Dijkstra's algorithm (explores by cost, not distance)

    Unlike A*:
    - No heuristic (h=0)
    - Explores cheapest paths first
    - Guarantees minimum COST solution

    Cost = fuel_cost + time_cost + toll_cost
    """
    # Priority queue: (accumulated_cost, position, path)
    queue = [(0, driver_location, [])]
    heapq.heapify(queue)

    visited = set()

    while queue:
        cost, current, path = heapq.heappop(queue)

        # Goal check
        if len(path) == len(orders):
            return {'route': path, 'total_cost': cost}

        state = (tuple(current), tuple(sorted([o['id'] for o in path])))
        if state in visited:
            continue
        visited.add(state)

        # Explore unvisited orders
        for order in orders:
            if order not in path:
                distance = heuristic(current, order['pickup_coords'])

                # Calculate costs
                fuel_cost = distance * 25  # 25 PKR per km
                time_cost = distance / 40 * 100  # 100 PKR per hour
                toll_cost = 50 if distance > 10 else 0

                total = cost + fuel_cost + time_cost + toll_cost

                heapq.heappush(queue, (total, order['delivery_coords'], path + [order]))

    return None
```

**Why UCS?** Guarantees minimum cost. Fuel prices, tolls, time value vary by route.

---

## 🐍 Python Code Explanation

### Key Python Concepts Used

#### 1. **heapq (Priority Queue)**

```python
import heapq

# Create min-heap
queue = [(priority, item)]
heapq.heapify(queue)

# Push item
heapq.heappush(queue, (priority, item))

# Pop smallest
priority, item = heapq.heappop(queue)
```

Used in: A\*, UCS for getting minimum cost/distance node.

#### 2. **collections.deque (Queue for BFS)**

```python
from collections import deque

queue = deque()
queue.append(item)      # Add to right
item = queue.popleft()  # Remove from left (FIFO)
```

Used in: BFS for level-by-level traversal.

#### 3. **collections.defaultdict**

```python
from collections import defaultdict

stats = defaultdict(int)
stats['A*'] += 1  # No KeyError if key doesn't exist
```

Used in: Algorithm usage tracking.

#### 4. **Lambda Functions**

```python
# Sort drivers by distance
sorted(drivers, key=lambda d: heuristic(d['location'], pickup))

# Find minimum
min(drivers, key=lambda d: d['distance'])
```

Used in: Greedy, CSP for sorting/filtering.

#### 5. **List Comprehensions**

```python
# Filter available drivers
available = [d for d in drivers if d['status'] == 'available']

# Extract IDs
order_ids = [o['id'] for o in orders]
```

Used throughout for filtering and transforming data.

#### 6. **Decorators (@app.route)**

```python
@app.route('/api/orders', methods=['GET', 'POST'])
def handle_orders():
    # This function handles /api/orders endpoint
    pass
```

Flask uses decorators to map URLs to functions.

#### 7. **Dictionary Methods**

```python
order.get('priority', 'standard')  # Returns 'standard' if key missing
driver.update({'status': 'busy'})  # Update multiple keys
```

#### 8. **Recursion (DFS)**

```python
def dfs(node, target):
    if node == target:
        return True
    for child in node.children:
        if dfs(child, target):  # Recursive call
            return True
    return False
```

---

## 📡 API Endpoints

| Method | Endpoint                 | Purpose                 | Algorithms Used                              |
| ------ | ------------------------ | ----------------------- | -------------------------------------------- |
| GET    | `/api/orders`            | Get all orders          | -                                            |
| POST   | `/api/orders`            | Create new order        | BFS, DFS, CSP/Greedy, A\*, Genetic/Hill, UCS |
| GET    | `/api/drivers`           | Get all drivers         | -                                            |
| GET    | `/api/traffic-zones`     | Get traffic data        | -                                            |
| GET    | `/api/warehouse-info`    | Get warehouse inventory | -                                            |
| POST   | `/api/warehouse-search`  | Search item with DFS    | DFS                                          |
| GET    | `/api/coverage-analysis` | Get coverage area       | BFS                                          |
| POST   | `/api/calculate-route`   | Calculate route         | A\*, UCS                                     |

---

## 🎨 Frontend Components

| Component                | Purpose                             |
| ------------------------ | ----------------------------------- |
| `App.jsx`                | Main app with 5 tabs                |
| `CompleteOrderDemo.jsx`  | Live demo of all 8 algorithms       |
| `AlgorithmDemos.jsx`     | Learn section with individual demos |
| `AlgorithmMap.jsx`       | Interactive map with markers        |
| `AlgorithmAnimation.jsx` | Step-by-step animation              |
| `JustificationModal.jsx` | Why algorithm was chosen            |

---

## ▶️ How to Run

### Backend

```bash
cd backend
pip install -r requirements.txt
python app.py
# Server runs on http://localhost:5000
```

### Frontend

```bash
cd frontend
npm install
npm start
# Opens http://localhost:3000
```

---

## 📊 Algorithm Comparison

| Algorithm     | Time Complexity | Use Case            | Optimal?         |
| ------------- | --------------- | ------------------- | ---------------- |
| BFS           | O(V+E)          | Coverage area       | Yes (unweighted) |
| DFS           | O(V+E)          | Tree search         | No               |
| A\*           | O(b^d)          | Shortest path       | Yes              |
| UCS           | O(b^d)          | Cheapest path       | Yes              |
| Greedy        | O(n)            | Fast selection      | No               |
| CSP           | O(n\*c)         | Constraint checking | Depends          |
| Genetic       | O(g*p*n)        | TSP optimization    | Near-optimal     |
| Hill Climbing | O(n²)           | Local optimization  | No (local)       |

---

## 👨‍💻 Author

Real-Time Delivery System with AI Search Algorithms

**Demonstrates practical application of 8 AI algorithms in a delivery logistics context.**
