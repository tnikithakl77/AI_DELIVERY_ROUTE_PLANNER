# AI_DELIVERY_ROUTE_PLANNER
# 🚚 RouteAI – AI Delivery Route Planner

An interactive web application that demonstrates how Graph Search Algorithms can be used for intelligent delivery route optimization. The project visualizes route planning using BFS, DFS, Dijkstra, A* Search, and Greedy Best-First Search algorithms on a weighted graph network.

## Link : http://127.0.0.1:5500/index.html

## 📌 Project Overview

RouteAI helps users understand how different search algorithms find paths between locations in a delivery network. It provides a visual graph representation, algorithm comparison, and real-time route computation.

## ✨ Features

- Interactive route planning interface
- Visual graph representation with weighted edges
- Supports 5 search algorithms:
  - Breadth-First Search (BFS)
  - Depth-First Search (DFS)
  - Dijkstra's Algorithm (Uniform Cost Search)
  - A* Search
  - Greedy Best-First Search
- Displays:
  - Optimal path
  - Total route cost
  - Number of explored nodes
- Animated graph visualization
- Responsive modern UI
- Algorithm performance comparison table

## 🧠 Algorithms Implemented

### BFS (Breadth-First Search)
- Explores level by level
- Suitable for unweighted graphs
- Complete but not optimal for weighted graphs

### DFS (Depth-First Search)
- Explores deeply before backtracking
- Low memory usage
- Does not guarantee optimal path

### Dijkstra's Algorithm
- Expands lowest-cost node first
- Guarantees shortest path
- Widely used in routing systems

### A* Search
- Uses:
  f(n) = g(n) + h(n)
- Combines path cost and heuristic estimation
- Fast and optimal
- Recommended for delivery routing

### Greedy Best-First Search
- Uses heuristic values only
- Very fast
- Does not always find the optimal route

## 🛠️ Technologies Used

- HTML5
- CSS3
- JavaScript (ES6)
- SVG Graphics
- Font Awesome Icons
- Google Fonts (Poppins)

## 📂 Project Structure

```
AI_DELIVERY_ROUTE_PLANNER/
│
├── index.html      # Main application page
├── style.css       # UI styling and responsive design
├── script.js       # Graph algorithms and visualization logic
└── README.md       # Project documentation
```

## 🎯 How It Works

1. Select an algorithm.
2. Choose a start node.
3. Choose a destination node.
4. Click **Find Optimal Route**.
5. View:
   - Computed route
   - Total travel cost
   - Nodes explored
   - Graph visualization

## 🌍 Real-World Applications

- Food Delivery Systems
- Logistics & Freight Management
- Ride Sharing Platforms
- GPS Navigation Systems
- Emergency Response Routing
- Smart City Transportation

## 📊 Graph Details

- Nodes: A, B, C, D, E, F, G
- Weighted edges represent travel distance/cost
- Heuristic values are used for A* and Greedy Search

## 🔮 Future Enhancements

- Real-time traffic integration
- Dynamic map support
- Multiple delivery stops
- Live GPS tracking
- Route history analytics
- Machine Learning based prediction

## 👩‍💻 Author

Nikitha

## 📜 License

This project is developed for educational and academic purposes.
