// Create animated background particles
function createParticles() {
  const container = document.getElementById('particles');
  for (let i = 0; i < 20; i++) {
    const particle = document.createElement('div');
    particle.className = 'particle';
    particle.style.left = Math.random() * 100 + '%';
    particle.style.animationDelay = Math.random() * 15 + 's';
    particle.style.animationDuration = (10 + Math.random() * 10) + 's';
    container.appendChild(particle);
  }
}
createParticles();

// ============ DATA MANAGEMENT ============

// Global variables
let bucketList = [];
let currentFilter = 'all';

// Initialize data from sessionStorage
function initData() {
  const stored = sessionStorage.getItem('travelBucketList');
  if (stored) {
    try {
      bucketList = JSON.parse(stored);
    } catch (e) {
      console.error('Error loading data:', e);
      bucketList = [];
    }
  }
}

// Save data to sessionStorage
function saveData() {
  try {
    sessionStorage.setItem('travelBucketList', JSON.stringify(bucketList));
    render();
  } catch (e) {
    console.error('Error saving data:', e);
  }
}

// ============ CRUD OPERATIONS ============

// Add new destination
function addPlace() {
  const placeInput = document.getElementById('placeInput');
  const priorityInput = document.getElementById('priorityInput');

  const place = placeInput.value.trim();
  
  if (place) {
    const newDestination = {
      id: Date.now(),
      name: place,
      priority: priorityInput.value,
      visited: false,
      addedDate: new Date().toISOString()
    };
    
    bucketList.push(newDestination);

    // Reset form fields
    placeInput.value = '';
    priorityInput.value = 'medium';
    
    // Focus back on destination input
    placeInput.focus();
    
    saveData();
  } else {
    alert('Please enter a destination name!');
  }
}

// Toggle visited status
function toggleVisited(id) {
  const index = bucketList.findIndex(item => item.id === id);
  if (index !== -1) {
    bucketList[index].visited = !bucketList[index].visited;
    
    // Add timestamp when marked as visited
    if (bucketList[index].visited) {
      bucketList[index].visitedDate = new Date().toISOString();
    } else {
      delete bucketList[index].visitedDate;
    }
    
    saveData();
  }
}

// Delete destination
function deletePlace(id) {
  if (confirm('Are you sure you want to delete this destination?')) {
    bucketList = bucketList.filter(item => item.id !== id);
    saveData();
  }
}

// ============ FILTERING & SEARCH ============

// Set priority filter
function setFilter(filter) {
  currentFilter = filter;
  
  // Update active filter tab
  document.querySelectorAll('.filter-tab').forEach(tab => {
    tab.classList.remove('active');
  });
  event.target.classList.add('active');
  
  render();
}

// Get filtered and searched list
function getFilteredList() {
  const searchTerm = document.getElementById('searchInput').value.toLowerCase();
  let filtered = bucketList;

  // Apply search filter
  if (searchTerm) {
    filtered = filtered.filter(item => 
      item.name.toLowerCase().includes(searchTerm)
    );
  }

  // Apply priority filter
  if (currentFilter !== 'all') {
    filtered = filtered.filter(item => item.priority === currentFilter);
  }

  return filtered;
}

// ============ RENDERING ============

// Main render function
function render() {
  const toVisitList = document.getElementById('toVisitList');
  const visitedList = document.getElementById('visitedList');
  
  // Clear existing content
  toVisitList.innerHTML = '';
  visitedList.innerHTML = '';

  // Get filtered destinations
  const filtered = getFilteredList();
  const toVisit = filtered.filter(p => !p.visited);
  const visited = filtered.filter(p => p.visited);

  // Update statistics
  updateStatistics();
  
  // Update badge counts
  document.getElementById('toVisitBadge').textContent = toVisit.length;
  document.getElementById('visitedBadge').textContent = visited.length;

  // Render "To Visit" list
  renderList(toVisitList, toVisit, false);
  
  // Render "Visited" list
  renderList(visitedList, visited, true);
}

// Update statistics bar
function updateStatistics() {
  const total = bucketList.length;
  const toVisit = bucketList.filter(p => !p.visited).length;
  const visited = bucketList.filter(p => p.visited).length;
  
  document.getElementById('totalCount').textContent = total;
  document.getElementById('toVisitCount').textContent = toVisit;
  document.getElementById('visitedCount').textContent = visited;
}

// Render a specific list (to visit or visited)
function renderList(listElement, items, isVisited) {
  if (items.length === 0) {
    listElement.innerHTML = createEmptyState(isVisited);
  } else {
    items.forEach(place => {
      listElement.appendChild(createDestinationCard(place, isVisited));
    });
  }
}

// Create empty state message
function createEmptyState(isVisited) {
  if (isVisited) {
    return `
      <div class="empty-state">
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
        </svg>
        <p>No visited places yet. Time to travel!</p>
      </div>
    `;
  } else {
    return `
      <div class="empty-state">
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2zm9-13.5V9"></path>
        </svg>
        <p>No destinations yet. Start planning your adventure!</p>
      </div>
    `;
  }
}

// Create destination card element
function createDestinationCard(place, isVisited) {
  const card = document.createElement('div');
  card.className = `destination-card ${place.priority} ${isVisited ? 'visited' : ''}`;

  // Build card HTML
  card.innerHTML = `
    <div class="destination-header">
      <div class="destination-name">${escapeHtml(place.name)}</div>
      <div class="priority-badge ${place.priority}">${place.priority}</div>
    </div>
    <div class="card-actions">
      <button class="btn-small ${isVisited ? 'btn-unmark' : 'btn-visited'}" onclick="toggleVisited(${place.id})">
        ${isVisited ? '↩️ Unmark' : '✓ Mark Visited'}
      </button>
      <button class="btn-small btn-delete" onclick="deletePlace(${place.id})">
        🗑️ Delete
      </button>
    </div>
  `;
  
  return card;
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// ============ EVENT LISTENERS ============

// Allow Enter key to add destination
document.getElementById('placeInput').addEventListener('keypress', function(e) {
  if (e.key === 'Enter') {
    addPlace();
  }
});

// ============ APP INITIALIZATION ============

// Initialize app when DOM is ready
initData();
render();

console.log('Travel Bucket List initialized successfully!');