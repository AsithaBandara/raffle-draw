// State for each tab
const tabState = {
    static: {
        allNames: [],
        availableNames: [],
        winners: [],
        isSpinning: false,
        spinInterval: null,
        csvFile: 'name-list-static.csv'
    },
    dynamic: {
        allNames: [],
        availableNames: [],
        winners: [],
        isSpinning: false,
        spinInterval: null,
        csvFile: 'name-list.csv'
    }
};

let activeTab = 'static';

// DOM Elements
const confettiContainer = document.getElementById('confetti');
const tabBtns = document.querySelectorAll('.tab-btn');
const tabContents = document.querySelectorAll('.tab-content');

// Get tab-specific elements
function getElements(tabId) {
    return {
        startBtn: document.getElementById(`startBtn-${tabId}`),
        resetBtn: document.getElementById(`resetBtn-${tabId}`),
        slotNames: document.getElementById(`slotNames-${tabId}`),
        slotMachine: document.querySelector(`#tab-${tabId} .slot-machine`),
        status: document.getElementById(`status-${tabId}`),
        participantList: document.getElementById(`participantList-${tabId}`),
        participantCount: document.getElementById(`participantCount-${tabId}`),
        winnerSlot: document.getElementById(`winner1-${tabId}`)
    };
}

// Load names from CSV file
async function loadNamesFromCSV(tabId) {
    const state = tabState[tabId];
    const elements = getElements(tabId);
    
    try {
        const response = await fetch(state.csvFile);
        if (!response.ok) {
            throw new Error('Failed to load CSV file');
        }
        const csvText = await response.text();
        
        // Parse CSV - each line is a name
        const names = csvText
            .split('\n')
            .map(line => line.trim())
            .filter(line => line.length > 0);
        
        state.allNames = names;
        state.availableNames = [...names];
        
        return names;
    } catch (error) {
        console.error('Error loading CSV:', error);
        updateStatus(tabId, '❌ Error loading participant list. Please refresh the page.', true);
        return [];
    }
}

// Initialize a tab
async function initTab(tabId) {
    const elements = getElements(tabId);
    updateStatus(tabId, '⏳ Loading participants...');
    elements.startBtn.disabled = true;
    
    await loadNamesFromCSV(tabId);
    
    if (tabState[tabId].allNames.length > 0) {
        renderParticipants(tabId);
        updateStatus(tabId, '');
        elements.startBtn.disabled = false;
    }
}

// Initialize all tabs
async function init() {
    await initTab('static');
    await initTab('dynamic');
    
    // Set up event listeners for tabs
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });
    
    // Set up event listeners for each tab's buttons
    ['static', 'dynamic'].forEach(tabId => {
        const elements = getElements(tabId);
        elements.startBtn.addEventListener('click', () => startSpin(tabId));
        elements.resetBtn.addEventListener('click', () => resetRaffle(tabId));
    });
}

// Switch between tabs
function switchTab(tabId) {
    activeTab = tabId;
    
    tabBtns.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.tab === tabId);
    });
    
    tabContents.forEach(content => {
        content.classList.toggle('active', content.id === `tab-${tabId}`);
    });
    
    // Update main title based on tab
    const mainTitle = document.getElementById('mainTitle');
    if (tabId === 'static') {
        mainTitle.textContent = 'Bike Winner of the night  🎉';
    } else {
        mainTitle.textContent = 'Grand Raffle Draw 🎉';
    }
}

// Render participant list
function renderParticipants(tabId) {
    const state = tabState[tabId];
    const elements = getElements(tabId);
    
    elements.participantList.innerHTML = '';
    elements.participantCount.textContent = state.allNames.length;

    state.allNames.forEach(name => {
        const tag = document.createElement('span');
        tag.className = 'participant-tag';
        tag.textContent = name;
        tag.id = `participant-${tabId}-${name.replace(/\s+/g, '-')}`;

        if (state.winners.includes(name)) {
            tag.classList.add('winner');
        } else if (!state.availableNames.includes(name)) {
            tag.classList.add('eliminated');
        }

        elements.participantList.appendChild(tag);
    });
}

// Update status message
function updateStatus(tabId, message, highlight = false) {
    const elements = getElements(tabId);
    elements.status.innerHTML = `<p>${message}</p>`;
    elements.status.classList.toggle('highlight', highlight);
}

// Shuffle array
function shuffleArray(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}

// Create confetti
function createConfetti() {
    const colors = ['#d4af37', '#f5d76e', '#c9a227', '#b8972e', '#e8c252', '#ffd700'];
    
    for (let i = 0; i < 100; i++) {
        setTimeout(() => {
            const confetti = document.createElement('div');
            confetti.className = 'confetti';
            confetti.style.left = Math.random() * 100 + 'vw';
            confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
            confetti.style.transform = `rotate(${Math.random() * 360}deg)`;
            confetti.style.animationDuration = (2 + Math.random() * 2) + 's';
            
            // Random shapes
            if (Math.random() > 0.5) {
                confetti.style.borderRadius = '50%';
            }
            
            confettiContainer.appendChild(confetti);
            
            // Remove after animation
            setTimeout(() => {
                confetti.remove();
            }, 4000);
        }, i * 30);
    }
}

// Start spinning animation
function startSpin(tabId) {
    const state = tabState[tabId];
    const elements = getElements(tabId);
    
    if (state.isSpinning || state.availableNames.length === 0) return;
    
    state.isSpinning = true;
    elements.startBtn.disabled = true;
    elements.slotMachine.classList.add('spinning');
    
    updateStatus(tabId, `🎰 Spinning for the winner...`, true);
    
    // Shuffle names for display
    let displayNames = shuffleArray(state.availableNames);
    let displayIndex = 0;
    
    // Fast spinning phase
    const spinDuration = 3000 + Math.random() * 2000; // 3-5 seconds
    const startTime = Date.now();
    
    let speed = 50;
    
    state.spinInterval = setInterval(() => {
        const elapsed = Date.now() - startTime;
        const progress = elapsed / spinDuration;
        
        // Slow down towards the end
        if (progress > 0.7) {
            speed = 50 + (progress - 0.7) * 500;
        }
        if (progress > 0.9) {
            speed = 200 + (progress - 0.9) * 1000;
        }
        
        // Update displayed name
        displayIndex = (displayIndex + 1) % displayNames.length;
        elements.slotNames.innerHTML = `<div class="name-item">${displayNames[displayIndex]}</div>`;
        
        // Check if spin is complete
        if (elapsed >= spinDuration) {
            stopSpin(tabId);
        }
    }, speed);
    
    // Ensure spin stops after max duration
    setTimeout(() => {
        if (state.isSpinning) {
            stopSpin(tabId);
        }
    }, spinDuration + 500);
}

// Stop spinning and reveal winner
function stopSpin(tabId) {
    const state = tabState[tabId];
    const elements = getElements(tabId);
    
    clearInterval(state.spinInterval);
    state.isSpinning = false;
    elements.slotMachine.classList.remove('spinning');
    
    // Select random winner
    const winnerIndex = Math.floor(Math.random() * state.availableNames.length);
    const winner = state.availableNames[winnerIndex];
    
    // Add to winners
    state.winners.push(winner);
    
    // Remove from available
    state.availableNames = state.availableNames.filter(name => name !== winner);
    
    // Update slot display
    elements.slotNames.innerHTML = `<div class="name-item">🎉 ${winner} 🎉</div>`;
    
    // Update winner slot
    elements.winnerSlot.querySelector('.winner-name').textContent = winner;
    elements.winnerSlot.classList.add('revealed');
    elements.winnerSlot.classList.add('celebration');
    
    // Remove celebration class after animation
    setTimeout(() => {
        elements.winnerSlot.classList.remove('celebration');
    }, 500);
    
    // Update participant list
    renderParticipants(tabId);
    
    // Create confetti
    createConfetti();
    
    // Update status and button
    updateStatus(tabId, `🏆 Congratulations ${winner}! You are the winner! 🏆`, true);
    elements.startBtn.style.display = 'none';
    elements.resetBtn.style.display = 'inline-block';
    
    // Extra celebration
    setTimeout(() => {
        createConfetti();
    }, 1000);
}

// Reset the raffle
async function resetRaffle(tabId) {
    const state = tabState[tabId];
    const elements = getElements(tabId);
    
    // Reload names from CSV in case it was updated
    await loadNamesFromCSV(tabId);
    
    state.winners = [];
    state.isSpinning = false;
    
    // Reset winner slot
    elements.winnerSlot.classList.remove('revealed');
    elements.winnerSlot.querySelector('.winner-name').textContent = '???';
    
    // Reset slot machine
    elements.slotNames.innerHTML = '<div class="name-item">Click Start to Begin!</div>';
    
    // Reset buttons
    elements.startBtn.style.display = 'inline-block';
    elements.startBtn.disabled = false;
    elements.startBtn.querySelector('.btn-text').textContent = '🎲 Start Draw';
    elements.resetBtn.style.display = 'none';
    
    // Reset participants
    renderParticipants(tabId);
    
    // Reset status
    updateStatus(tabId, '');
}

// Initialize on load
init();
