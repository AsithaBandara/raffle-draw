// Names loaded dynamically from CSV
let allNames = [];

// State
let availableNames = [];
let winners = [];
let isSpinning = false;
let spinInterval = null;
let currentWinnerIndex = 0;

// DOM Elements
const startBtn = document.getElementById('startBtn');
const resetBtn = document.getElementById('resetBtn');
const slotNames = document.getElementById('slotNames');
const slotMachine = document.querySelector('.slot-machine');
const status = document.getElementById('status');
const participantList = document.getElementById('participantList');
const participantCount = document.getElementById('participantCount');
const confettiContainer = document.getElementById('confetti');

// Load names from CSV file
async function loadNamesFromCSV() {
    try {
        const response = await fetch('name-list.csv');
        if (!response.ok) {
            throw new Error('Failed to load CSV file');
        }
        const csvText = await response.text();
        
        // Parse CSV - each line is a name
        const names = csvText
            .split('\n')
            .map(line => line.trim())
            .filter(line => line.length > 0);
        
        allNames = names;
        availableNames = [...allNames];
        
        return names;
    } catch (error) {
        console.error('Error loading CSV:', error);
        updateStatus('❌ Error loading participant list. Please refresh the page.', true);
        return [];
    }
}

// Initialize
async function init() {
    updateStatus('⏳ Loading participants...');
    startBtn.disabled = true;
    
    await loadNamesFromCSV();
    
    if (allNames.length > 0) {
        renderParticipants();
        updateStatus('Click "Start Draw" to pick the first winner!');
        startBtn.disabled = false;
    }
}

// Render participant list
function renderParticipants() {
    participantList.innerHTML = '';
    participantCount.textContent = allNames.length;

    allNames.forEach(name => {
        const tag = document.createElement('span');
        tag.className = 'participant-tag';
        tag.textContent = name;
        tag.id = `participant-${name.replace(/\s+/g, '-')}`;

        if (winners.includes(name)) {
            tag.classList.add('winner');
        } else if (!availableNames.includes(name)) {
            tag.classList.add('eliminated');
        }

        participantList.appendChild(tag);
    });
}

// Update status message
function updateStatus(message, highlight = false) {
    status.innerHTML = `<p>${message}</p>`;
    status.classList.toggle('highlight', highlight);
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
    const colors = ['#f39c12', '#e74c3c', '#9b59b6', '#3498db', '#2ecc71', '#1abc9c'];
    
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
function startSpin() {
    if (isSpinning || availableNames.length === 0) return;
    
    isSpinning = true;
    startBtn.disabled = true;
    slotMachine.classList.add('spinning');
    
    const ordinalSuffix = ['st', 'nd', 'rd'][currentWinnerIndex] || 'th';
    updateStatus(`🎰 Spinning for the ${currentWinnerIndex + 1}${ordinalSuffix} winner...`, true);
    
    // Shuffle names for display
    let displayNames = shuffleArray(availableNames);
    let displayIndex = 0;
    
    // Fast spinning phase
    const spinDuration = 3000 + Math.random() * 2000; // 3-5 seconds
    const startTime = Date.now();
    
    // Play sound effect (visual feedback instead since we can't use audio easily)
    let speed = 50;
    
    spinInterval = setInterval(() => {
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
        slotNames.innerHTML = `<div class="name-item">${displayNames[displayIndex]}</div>`;
        
        // Check if spin is complete
        if (elapsed >= spinDuration) {
            stopSpin();
        }
    }, speed);
    
    // Ensure spin stops after max duration
    setTimeout(() => {
        if (isSpinning) {
            stopSpin();
        }
    }, spinDuration + 500);
}

// Stop spinning and reveal winner
function stopSpin() {
    clearInterval(spinInterval);
    isSpinning = false;
    slotMachine.classList.remove('spinning');
    
    // Select random winner
    const winnerIndex = Math.floor(Math.random() * availableNames.length);
    const winner = availableNames[winnerIndex];
    
    // Add to winners
    winners.push(winner);
    
    // Remove from available
    availableNames = availableNames.filter(name => name !== winner);
    
    // Update slot display
    slotNames.innerHTML = `<div class="name-item">🎉 ${winner} 🎉</div>`;
    
    // Update winner slot
    const winnerSlot = document.getElementById(`winner${currentWinnerIndex + 1}`);
    winnerSlot.querySelector('.winner-name').textContent = winner;
    winnerSlot.classList.add('revealed');
    winnerSlot.classList.add('celebration');
    
    // Remove celebration class after animation
    setTimeout(() => {
        winnerSlot.classList.remove('celebration');
    }, 500);
    
    // Update participant list
    renderParticipants();
    
    // Create confetti
    createConfetti();
    
    // Increment winner index
    currentWinnerIndex++;
    
    // Update status and button
    const ordinalSuffix = ['st', 'nd', 'rd'][currentWinnerIndex - 1] || 'th';
    
    if (currentWinnerIndex < 3) {
        const nextOrdinal = ['st', 'nd', 'rd'][currentWinnerIndex] || 'th';
        updateStatus(`🎊 ${winner} is the ${currentWinnerIndex}${ordinalSuffix} winner! Click to draw the ${currentWinnerIndex + 1}${nextOrdinal} winner!`, true);
        startBtn.disabled = false;
        startBtn.querySelector('.btn-text').textContent = `🎲 Draw ${currentWinnerIndex + 1}${nextOrdinal} Winner`;
    } else {
        updateStatus(`🏆 All 3 winners have been drawn! Congratulations to all! 🏆`, true);
        startBtn.style.display = 'none';
        resetBtn.style.display = 'inline-block';
        
        // Final celebration
        setTimeout(() => {
            createConfetti();
        }, 1000);
    }
}

// Reset the raffle
async function resetRaffle() {
    // Reload names from CSV in case it was updated
    await loadNamesFromCSV();
    
    winners = [];
    currentWinnerIndex = 0;
    isSpinning = false;
    
    // Reset winner slots
    for (let i = 1; i <= 3; i++) {
        const slot = document.getElementById(`winner${i}`);
        slot.classList.remove('revealed');
        slot.querySelector('.winner-name').textContent = '???';
    }
    
    // Reset slot machine
    slotNames.innerHTML = '<div class="name-item">Click Start to Begin!</div>';
    
    // Reset buttons
    startBtn.style.display = 'inline-block';
    startBtn.disabled = false;
    startBtn.querySelector('.btn-text').textContent = '🎲 Start Draw';
    resetBtn.style.display = 'none';
    
    // Reset participants
    renderParticipants();
    
    // Reset status
    updateStatus('Click "Start Draw" to pick the first winner!');
}

// Event Listeners
startBtn.addEventListener('click', startSpin);
resetBtn.addEventListener('click', resetRaffle);

// Initialize on load
init();
