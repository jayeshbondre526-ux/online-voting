// Candidates Data
const candidates = [
    { id: 'c1', name: 'Arjun Verma', avatar: '👨‍💼', manifesto: 'Greener spaces, upgraded gym facilities, and 24/7 centralized security monitoring.' },
    { id: 'c2', name: 'Priya Sharma', avatar: '👩‍💻', manifesto: 'Digital society management, transparent maintenance tracking, and regular audits.' },
    { id: 'c3', name: 'Rohan Desai', avatar: '👨‍🔧', manifesto: 'Sustainable water harvesting, solar panel implementation, and community events.' }
];

let selectedCandidateId = null;
let currentVoter = null;

// Initialize on load
document.addEventListener('DOMContentLoaded', () => {
    initVoteStorage();
    renderCandidates();
    
    // Auth Form Submit
    document.getElementById('login-form').addEventListener('submit', (e) => {
        e.preventDefault();
        authenticateVoter();
    });
});

// Navigation functions
function showView(viewId) {
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active-view'));
    document.getElementById(viewId).classList.add('active-view');
}

// Authentication Fake Logic
function authenticateVoter() {
    const flatNo = document.getElementById('flat-no').value.trim().toUpperCase();
    const pin = document.getElementById('voter-pin').value.trim();
    const errorEl = document.getElementById('login-error');

    if (!flatNo || !pin) {
        errorEl.innerText = "Please fill in all fields.";
        return;
    }

    // Check if voter already voted
    const votedUsers = JSON.parse(localStorage.getItem('society_voted_users')) || [];
    
    const hasVoted = votedUsers.includes(flatNo);

    if (hasVoted) {
        // Skip ballot, go straight to results
        currentVoter = flatNo;
        document.getElementById('success-banner').style.display = 'none'; // Don't show "just voted" banner
        renderResults();
        showView('view-results');
    } else {
        // Go to ballot
        currentVoter = flatNo;
        document.getElementById('logged-in-user').innerText = `Flat: ${currentVoter}`;
        showView('view-ballot');
    }
}

function logout() {
    currentVoter = null;
    selectedCandidateId = null;
    document.getElementById('login-form').reset();
    document.getElementById('login-error').innerText = '';
    
    // Reset selections visually
    document.querySelectorAll('.candidate-card').forEach(c => c.classList.remove('selected'));
    document.getElementById('ballot-actions').classList.add('hidden');
    
    showView('view-login');
}

// LocalStorage setup
function initVoteStorage() {
    if (!localStorage.getItem('society_votes')) {
        const initialVotes = {};
        candidates.forEach(c => initialVotes[c.id] = 0);
        localStorage.setItem('society_votes', JSON.stringify(initialVotes));
    }
    if (!localStorage.getItem('society_voted_users')) {
        localStorage.setItem('society_voted_users', JSON.stringify([]));
    }
}

// Ballot Rendering
function renderCandidates() {
    const grid = document.getElementById('candidates-grid');
    grid.innerHTML = '';

    candidates.forEach(c => {
        const card = document.createElement('div');
        card.className = 'candidate-card';
        card.id = `card-${c.id}`;
        card.onclick = () => selectCandidate(c.id, c.name);
        
        card.innerHTML = `
            <i class="fa-solid fa-circle-check check-icon"></i>
            <div class="candidate-avatar">${c.avatar}</div>
            <h3 class="candidate-name">${c.name}</h3>
            <p class="candidate-manifesto">${c.manifesto}</p>
        `;
        grid.appendChild(card);
    });
}

function selectCandidate(id, name) {
    selectedCandidateId = id;
    
    // Update UI selection
    document.querySelectorAll('.candidate-card').forEach(c => c.classList.remove('selected'));
    document.getElementById(`card-${id}`).classList.add('selected');
    
    // Show Action Button
    document.getElementById('selected-candidate-name').innerText = name;
    document.getElementById('ballot-actions').classList.remove('hidden');
}

// Submitting Vote
function submitVote() {
    if (!selectedCandidateId || !currentVoter) return;

    // Show Loader
    document.getElementById('loader').classList.remove('hidden');

    // Simulate Network Request
    setTimeout(() => {
        // Register Vote
        const votes = JSON.parse(localStorage.getItem('society_votes'));
        votes[selectedCandidateId]++;
        localStorage.setItem('society_votes', JSON.stringify(votes));

        // Mark User as Voted
        const votedUsers = JSON.parse(localStorage.getItem('society_voted_users'));
        votedUsers.push(currentVoter);
        localStorage.setItem('society_voted_users', JSON.stringify(votedUsers));

        // Hide Loader
        document.getElementById('loader').classList.add('hidden');

        // Show Results
        document.getElementById('success-banner').style.display = 'block';
        renderResults();
        showView('view-results');

    }, 2000); // 2 seconds fake delay for effect
}

// Results Rendering
function renderResults() {
    const list = document.getElementById('results-list');
    list.innerHTML = '';
    
    const votes = JSON.parse(localStorage.getItem('society_votes'));
    let totalVotes = 0;
    let maxVotes = -1;

    // Calculate totals
    Object.values(votes).forEach(v => {
        totalVotes += v;
        if (v > maxVotes) maxVotes = v;
    });

    document.getElementById('total-votes-count').innerText = totalVotes;

    // Sort candidates by votes (descending)
    const sortedCandidates = [...candidates].sort((a, b) => votes[b.id] - votes[a.id]);

    sortedCandidates.forEach((c, index) => {
        const count = votes[c.id] || 0;
        // avoid division by zero
        const percentage = totalVotes === 0 ? 0 : Math.round((count / totalVotes) * 100);
        const isWinner = count === maxVotes && totalVotes > 0 && index === 0;

        const div = document.createElement('div');
        div.className = 'result-item';
        div.innerHTML = `
            <div class="result-header">
                <div class="result-name">
                    ${c.avatar} ${c.name}
                    <span class="winner-badge" style="display: ${isWinner ? 'inline-block' : 'none'}">Leading <i class="fa-solid fa-crown"></i></span>
                </div>
                <div class="result-count">${count} votes (${percentage}%)</div>
            </div>
            <div class="progress-bg">
                <div class="progress-bar" style="width: 0%"></div>
            </div>
        `;
        list.appendChild(div);

        // Animate progress bar after a tiny delay for CSS transition to trigger
        setTimeout(() => {
            div.querySelector('.progress-bar').style.width = `${percentage}%`;
        }, 100);
    });
}
