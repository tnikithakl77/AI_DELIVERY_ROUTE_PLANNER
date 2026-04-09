/* ═══════════════════════════════════════════
   script.js — AI Delivery Route Planner
   Algorithms: BFS, DFS, Dijkstra, A*, Greedy
═══════════════════════════════════════════ */

// ─────────────────────────────────────────
// GRAPH DATA: weighted adjacency list
// Nodes: A, B, C, D, E, F, G
// ─────────────────────────────────────────
const GRAPH = {
  A: { B: 4,  C: 2 },
  B: { A: 4,  C: 5,  D: 10, E: 3  },
  C: { A: 2,  B: 5,  D: 8,  F: 6  },
  D: { B: 10, C: 8,  E: 2,  G: 7  },
  E: { B: 3,  D: 2,  G: 9  },
  F: { C: 6,  G: 4  },
  G: { D: 7,  E: 9,  F: 4  }
};

// Heuristic distances to G (for A* and Greedy)
const HEURISTIC = {
  A: 14, B: 10, C: 11,
  D: 6,  E: 8,  F: 4,  G: 0
};

// SVG node positions for demo graph
const NODE_POS = {
  A: { x: 60,  y: 170 },
  B: { x: 170, y: 80  },
  C: { x: 170, y: 260 },
  D: { x: 290, y: 80  },
  E: { x: 290, y: 200 },
  F: { x: 290, y: 310 },
  G: { x: 430, y: 170 }
};

// Hero graph (simpler layout for animation)
const HERO_POS = {
  A: { x: 50,  y: 200 },
  B: { x: 130, y: 100 },
  C: { x: 130, y: 220 },
  D: { x: 220, y: 60  },
  E: { x: 220, y: 180 },
  F: { x: 220, y: 300 },
  G: { x: 310, y: 130 }
};

// ─────────────────────────────────────────
// NAVBAR: scroll effect + mobile menu
// ─────────────────────────────────────────
window.addEventListener('scroll', () => {
  const nav = document.getElementById('navbar');
  if (nav) {
    nav.style.boxShadow = window.scrollY > 20
      ? '0 4px 30px rgba(0,0,0,0.5)'
      : 'none';
  }
});

function toggleMenu() {
  const links = document.querySelector('.nav-links');
  if (links) links.classList.toggle('open');
}

// Close menu on nav link click
document.querySelectorAll('.nav-links a').forEach(link => {
  link.addEventListener('click', () => {
    document.querySelector('.nav-links')?.classList.remove('open');
  });
});

// ─────────────────────────────────────────
// COUNTER ANIMATION (stats bar)
// ─────────────────────────────────────────
function animateCounters() {
  document.querySelectorAll('.stat-num[data-target]').forEach(el => {
    const target = parseInt(el.dataset.target);
    let current = 0;
    const step = Math.ceil(target / 50);
    const timer = setInterval(() => {
      current = Math.min(current + step, target);
      el.textContent = current;
      if (current >= target) clearInterval(timer);
    }, 30);
  });
}

// ─────────────────────────────────────────
// SCROLL OBSERVER for animations
// ─────────────────────────────────────────
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
    }
  });
}, { threshold: 0.1 });

// ─────────────────────────────────────────
// SVG HELPERS
// ─────────────────────────────────────────

/**
 * Create an SVG element with given attributes
 */
function svgEl(tag, attrs = {}) {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  return el;
}

/**
 * Draw the graph on an SVG element
 * @param {SVGElement} svg
 * @param {Object} positions - node positions
 * @param {Object} options - { visitedNodes, pathNodes, startNode, endNode }
 */
function drawGraph(svg, positions, options = {}) {
  const { visitedNodes = new Set(), pathNodes = [], startNode = '', endNode = '' } = options;
  svg.innerHTML = '';

  // Build set from path for quick lookup
  const pathSet = new Set(pathNodes);
  const pathEdges = new Set();
  for (let i = 0; i < pathNodes.length - 1; i++) {
    pathEdges.add(`${pathNodes[i]}-${pathNodes[i + 1]}`);
    pathEdges.add(`${pathNodes[i + 1]}-${pathNodes[i]}`);
  }

  // Draw edges
  const drawnEdges = new Set();
  for (const [node, neighbors] of Object.entries(GRAPH)) {
    const p1 = positions[node];
    if (!p1) continue;
    for (const [neighbor, weight] of Object.entries(neighbors)) {
      const edgeKey = [node, neighbor].sort().join('-');
      if (drawnEdges.has(edgeKey)) continue;
      drawnEdges.add(edgeKey);

      const p2 = positions[neighbor];
      if (!p2) continue;

      const isPath = pathEdges.has(`${node}-${neighbor}`);
      const line = svgEl('line', {
        x1: p1.x, y1: p1.y,
        x2: p2.x, y2: p2.y,
        class: isPath ? 'svg-edge-path' : 'svg-edge',
        'stroke-dasharray': isPath ? 'none' : '6,4'
      });
      if (isPath) {
        line.style.strokeDasharray = 'none';
        line.style.animation = 'none';
      }
      svg.appendChild(line);

      // Weight label
      const mx = (p1.x + p2.x) / 2;
      const my = (p1.y + p2.y) / 2;
      const bg = svgEl('circle', { cx: mx, cy: my, r: 10, fill: 'rgba(10,15,44,0.9)' });
      const wt = svgEl('text', { x: mx, y: my, class: 'svg-weight' });
      wt.textContent = weight;
      wt.setAttribute('dominant-baseline', 'central');
      svg.appendChild(bg);
      svg.appendChild(wt);
    }
  }

  // Draw nodes
  for (const [node, pos] of Object.entries(positions)) {
    let circleClass = 'svg-node-circle';
    if (node === startNode && pathSet.has(node)) circleClass = 'svg-node-start';
    else if (node === endNode && pathSet.has(node)) circleClass = 'svg-node-end';
    else if (pathSet.has(node)) circleClass = 'svg-node-onpath';
    else if (visitedNodes.has(node)) circleClass = 'svg-node-visited';
    else if (node === startNode) circleClass = 'svg-node-start';
    else if (node === endNode) circleClass = 'svg-node-end';

    const circle = svgEl('circle', {
      cx: pos.x, cy: pos.y, r: 22,
      class: circleClass
    });
    svg.appendChild(circle);

    const label = svgEl('text', {
      x: pos.x, y: pos.y,
      class: 'svg-label'
    });
    label.textContent = node;
    svg.appendChild(label);
  }
}

// ─────────────────────────────────────────
// HERO GRAPH (animated decorative graph)
// ─────────────────────────────────────────
function initHeroGraph() {
  const svg = document.getElementById('heroSvg');
  if (!svg) return;
  drawGraph(svg, HERO_POS, {
    pathNodes: ['A', 'B', 'D', 'G'],
    startNode: 'A',
    endNode: 'G'
  });
}

// ─────────────────────────────────────────
// DEMO GRAPH (interactive)
// ─────────────────────────────────────────
function initDemoGraph() {
  const svg = document.getElementById('demoSvg');
  if (!svg) return;

  // Populate edge list
  const edgeList = document.getElementById('edgeList');
  if (edgeList) {
    const drawn = new Set();
    for (const [n, nbrs] of Object.entries(GRAPH)) {
      for (const [nb, w] of Object.entries(nbrs)) {
        const key = [n, nb].sort().join('-');
        if (!drawn.has(key)) {
          drawn.add(key);
          const span = document.createElement('span');
          span.className = 'edge-tag';
          span.textContent = `${n}↔${nb}: ${w}`;
          edgeList.appendChild(span);
        }
      }
    }
  }

  // Initial draw
  const start = document.getElementById('startNode')?.value || 'A';
  const end   = document.getElementById('endNode')?.value   || 'G';
  drawGraph(svg, NODE_POS, { startNode: start, endNode: end });
}

// ─────────────────────────────────────────
// PRIORITY QUEUE (min-heap for Dijkstra/A*)
// ─────────────────────────────────────────
class PriorityQueue {
  constructor() { this.heap = []; }

  push(priority, value) {
    this.heap.push({ priority, value });
    this.heap.sort((a, b) => a.priority - b.priority);
  }

  pop() {
    return this.heap.shift();
  }

  get size() { return this.heap.length; }
  get isEmpty() { return this.heap.length === 0; }
}

// ─────────────────────────────────────────
// ALGORITHM IMPLEMENTATIONS
// ─────────────────────────────────────────

/**
 * BFS — Breadth-First Search (ignores weights)
 * Returns { path, cost, visited }
 */
function bfs(start, end) {
  const queue = [[start, [start]]];
  const visited = new Set([start]);

  while (queue.length > 0) {
    const [current, path] = queue.shift();
    if (current === end) {
      return { path, cost: pathCost(path), visited };
    }
    for (const neighbor of Object.keys(GRAPH[current] || {})) {
      if (!visited.has(neighbor)) {
        visited.add(neighbor);
        queue.push([neighbor, [...path, neighbor]]);
      }
    }
  }
  return { path: [], cost: Infinity, visited };
}

/**
 * DFS — Depth-First Search (iterative, ignores weights)
 */
function dfs(start, end) {
  const stack = [[start, [start]]];
  const visited = new Set();

  while (stack.length > 0) {
    const [current, path] = stack.pop();
    if (visited.has(current)) continue;
    visited.add(current);
    if (current === end) {
      return { path, cost: pathCost(path), visited };
    }
    for (const neighbor of Object.keys(GRAPH[current] || {}).reverse()) {
      if (!visited.has(neighbor)) {
        stack.push([neighbor, [...path, neighbor]]);
      }
    }
  }
  return { path: [], cost: Infinity, visited };
}

/**
 * Dijkstra / UCS — Uniform Cost Search (optimal, no heuristic)
 */
function dijkstra(start, end) {
  const pq = new PriorityQueue();
  pq.push(0, { node: start, path: [start] });
  const dist = { [start]: 0 };
  const visited = new Set();

  while (!pq.isEmpty) {
    const { priority: cost, value: { node, path } } = pq.pop();
    if (visited.has(node)) continue;
    visited.add(node);
    if (node === end) return { path, cost, visited };

    for (const [neighbor, weight] of Object.entries(GRAPH[node] || {})) {
      const newCost = cost + weight;
      if (dist[neighbor] === undefined || newCost < dist[neighbor]) {
        dist[neighbor] = newCost;
        pq.push(newCost, { node: neighbor, path: [...path, neighbor] });
      }
    }
  }
  return { path: [], cost: Infinity, visited };
}

/**
 * A* — Heuristic-guided optimal search
 * f(n) = g(n) + h(n)
 */
function aStar(start, end) {
  const pq = new PriorityQueue();
  const h = HEURISTIC[start] || 0;
  pq.push(h, { node: start, path: [start], g: 0 });
  const gCost = { [start]: 0 };
  const visited = new Set();

  while (!pq.isEmpty) {
    const { value: { node, path, g } } = pq.pop();
    if (visited.has(node)) continue;
    visited.add(node);
    if (node === end) return { path, cost: g, visited };

    for (const [neighbor, weight] of Object.entries(GRAPH[node] || {})) {
      const newG = g + weight;
      if (gCost[neighbor] === undefined || newG < gCost[neighbor]) {
        gCost[neighbor] = newG;
        const f = newG + (HEURISTIC[neighbor] || 0);
        pq.push(f, { node: neighbor, path: [...path, neighbor], g: newG });
      }
    }
  }
  return { path: [], cost: Infinity, visited };
}

/**
 * Greedy Best-First Search (uses heuristic only, not optimal)
 */
function greedy(start, end) {
  const pq = new PriorityQueue();
  pq.push(HEURISTIC[start] || 0, { node: start, path: [start] });
  const visited = new Set();

  while (!pq.isEmpty) {
    const { value: { node, path } } = pq.pop();
    if (visited.has(node)) continue;
    visited.add(node);
    if (node === end) {
      return { path, cost: pathCost(path), visited };
    }
    for (const neighbor of Object.keys(GRAPH[node] || {})) {
      if (!visited.has(neighbor)) {
        pq.push(HEURISTIC[neighbor] || 0, { node: neighbor, path: [...path, neighbor] });
      }
    }
  }
  return { path: [], cost: Infinity, visited };
}

/**
 * Helper: compute actual path cost from path array
 */
function pathCost(path) {
  let cost = 0;
  for (let i = 0; i < path.length - 1; i++) {
    cost += GRAPH[path[i]]?.[path[i + 1]] ?? 0;
  }
  return cost;
}

// ─────────────────────────────────────────
// FIND ROUTE — main button handler
// ─────────────────────────────────────────
function findRoute() {
  const algo  = document.getElementById('algoSelect')?.value || 'astar';
  const start = document.getElementById('startNode')?.value  || 'A';
  const end   = document.getElementById('endNode')?.value    || 'G';

  // Validate
  if (start === end) {
    showStatus('⚠️ Start and End nodes must be different!', 'warn');
    return;
  }

  // Disable button
  const btn = document.getElementById('findBtn');
  if (btn) { btn.disabled = true; btn.innerHTML = '<i class="fa fa-spinner fa-spin"></i> Computing...'; }

  // Small delay for UX feel
  setTimeout(() => {
    let result;
    const algoNames = {
      bfs: 'BFS — Breadth-First Search',
      dfs: 'DFS — Depth-First Search',
      dijkstra: 'Dijkstra (UCS) — Uniform Cost Search',
      astar: 'A* Search — Heuristic Guided',
      greedy: 'Greedy Best-First Search'
    };

    // Run selected algorithm
    switch (algo) {
      case 'bfs':      result = bfs(start, end);      break;
      case 'dfs':      result = dfs(start, end);      break;
      case 'dijkstra': result = dijkstra(start, end); break;
      case 'astar':    result = aStar(start, end);    break;
      case 'greedy':   result = greedy(start, end);   break;
      default:         result = aStar(start, end);
    }

    // Re-enable button
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = '<i class="fa fa-magnifying-glass-location"></i> Find Optimal Route';
    }

    if (!result.path || result.path.length === 0) {
      showStatus('❌ No path found between selected nodes.', 'error');
      return;
    }

    // Update SVG
    const svg = document.getElementById('demoSvg');
    if (svg) {
      drawGraph(svg, NODE_POS, {
        visitedNodes: result.visited,
        pathNodes: result.path,
        startNode: start,
        endNode: end
      });
    }

    // Display results
    const pathStr = result.path.join(' → ');
    document.getElementById('pathDisplay').textContent   = pathStr;
    document.getElementById('costDisplay').textContent   = `${result.cost} units`;
    document.getElementById('nodesDisplay').textContent  = `${result.visited.size} nodes`;
    document.getElementById('algoTag').textContent       = `✓ Algorithm: ${algoNames[algo]}`;

    document.getElementById('resultEmpty').style.display = 'none';
    document.getElementById('resultData').style.display  = 'grid';
    showStatus(`✓ Route found via ${algoNames[algo]}`, 'success');

  }, 400);
}

/**
 * Update status bar in graph header
 */
function showStatus(msg, type = 'info') {
  const el = document.getElementById('graphStatus');
  if (!el) return;
  const colors = { success: '#10b981', error: '#ef4444', warn: '#f7c948', info: '#8892b0' };
  el.textContent = msg;
  el.style.color = colors[type] || colors.info;
}

// ─────────────────────────────────────────
// INTERSECTION OBSERVER for fade-in
// ─────────────────────────────────────────
function setupScrollAnimations() {
  const cards = document.querySelectorAll('.algo-card, .app-card, .metric-card, .step-card, .ps-card');
  cards.forEach((card, i) => {
    card.style.opacity = '0';
    card.style.transform = 'translateY(30px)';
    card.style.transition = `opacity 0.5s ease ${i * 0.05}s, transform 0.5s ease ${i * 0.05}s`;
    observer.observe(card);
  });
}

// ─────────────────────────────────────────
// ACTIVE NAV LINK on scroll
// ─────────────────────────────────────────
function setupActiveNavLinks() {
  const sections = document.querySelectorAll('section[id]');
  const links = document.querySelectorAll('.nav-links a');

  window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(sec => {
      if (window.scrollY >= sec.offsetTop - 100) {
        current = sec.getAttribute('id');
      }
    });
    links.forEach(link => {
      link.classList.remove('active-nav');
      if (link.getAttribute('href') === `#${current}`) {
        link.classList.add('active-nav');
      }
    });
  });
}

// ─────────────────────────────────────────
// ALGORITHM SELECT CHANGE — update start/end hints
// ─────────────────────────────────────────
document.getElementById('algoSelect')?.addEventListener('change', () => {
  const algo = document.getElementById('algoSelect').value;
  const hints = {
    bfs:      'BFS ignores weights — finds fewest hops, not lowest cost.',
    dfs:      'DFS explores deep — may not find the shortest path.',
    dijkstra: 'Dijkstra guarantees lowest cost without a heuristic.',
    astar:    'A* uses f=g+h for fast and optimal results. Best for delivery!',
    greedy:   'Greedy uses only the heuristic — fast but not always optimal.'
  };
  showStatus(hints[algo] || '', 'info');
});

// ─────────────────────────────────────────
// INIT on DOM ready
// ─────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initHeroGraph();
  initDemoGraph();
  setupScrollAnimations();
  setupActiveNavLinks();

  // Animate counters when hero is in view (or immediately since hero is first)
  setTimeout(animateCounters, 800);

  // Smooth scroll for all anchor links
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // Update graph when nodes change
  ['startNode', 'endNode'].forEach(id => {
    document.getElementById(id)?.addEventListener('change', () => {
      const start = document.getElementById('startNode')?.value || 'A';
      const end   = document.getElementById('endNode')?.value   || 'G';
      const svg   = document.getElementById('demoSvg');
      if (svg) drawGraph(svg, NODE_POS, { startNode: start, endNode: end });
      // Reset result
      document.getElementById('resultEmpty').style.display = 'flex';
      document.getElementById('resultData').style.display  = 'none';
      showStatus('Select nodes and click Find Route', 'info');
    });
  });
});
