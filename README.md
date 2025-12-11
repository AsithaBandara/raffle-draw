# 🎰 Raffle Draw System

A beautiful, animated raffle draw application that randomly selects winners from a dynamic list of participants.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)

## ✨ Features

- **🎬 Animated Slot Machine** - Names spin rapidly and gradually slow down before revealing each winner
- **🏆 Three Winners** - Draws 1st (🥇), 2nd (🥈), and 3rd (🥉) place winners
- **👆 One at a Time** - Each button click reveals one winner for dramatic effect
- **🎊 Confetti Celebration** - Colorful confetti bursts when each winner is announced
- **📋 Live Participant List** - Shows all participants with visual feedback:
  - ✅ Winners highlighted in gold
  - 👥 Remaining participants shown
- **🔄 Reset & Replay** - Reset the draw to run again with fresh selections
- **📁 Dynamic CSV Loading** - Reads participant names from `name-list.csv` on the fly

## 📁 Project Structure

```
raffle-draw/
├── index.html      # Main HTML structure
├── styles.css      # Animated styles & dark theme
├── script.js       # Raffle draw logic
├── name-list.csv   # Participant names (dynamic)
└── README.md       # This file
```

## 🚀 Getting Started

### Prerequisites

A local web server is required to load the CSV file (due to browser security restrictions).

### Running the Application

1. **Navigate to the project folder:**
   ```bash
   cd /path/to/raffle-draw
   ```

2. **Start a local server** (choose one):
   
   Using Python 3:
   ```bash
   python3 -m http.server 8080
   ```
   
   Using Node.js (http-server):
   ```bash
   npx http-server -p 8080
   ```
   
   Using PHP:
   ```bash
   php -S localhost:8080
   ```

3. **Open in browser:**
   ```
   http://localhost:8080
   ```

## 📝 CSV File Format

The `name-list.csv` file should contain one name per line:

```csv
Name
John Smith
Jane Doe
Alex Johnson
...
```

- First line is treated as a header and is skipped
- Each subsequent line should contain one participant name
- Empty lines are automatically ignored
- The file can be updated externally; click **Reset** to reload new names

## 🎮 How to Use

1. **Load the page** - Participants are automatically loaded from `name-list.csv`
2. **Click "🎲 Start Draw"** - Spins and reveals the 1st place winner
3. **Click "🎲 Draw Next"** - Reveals the 2nd place winner
4. **Click again** - Reveals the 3rd and final winner
5. **Click "🔄 Reset"** - Clears all winners and reloads the participant list

## 🎨 Customization

### Changing Animation Speed

In `script.js`, modify the `spinDuration` variable:
```javascript
const spinDuration = 3000; // Duration in milliseconds
```

### Changing Number of Winners

In `script.js`, modify the condition in `startDraw()`:
```javascript
if (winners.length >= 3) { // Change 3 to desired number
```

### Styling

Edit `styles.css` to customize:
- Colors and gradients
- Animation effects
- Font sizes and spacing
- Confetti colors

## 🛠️ Technical Details

- **No dependencies** - Pure HTML, CSS, and JavaScript
- **Responsive design** - Works on desktop and mobile
- **CSS animations** - Smooth slot machine effect using keyframes
- **Fetch API** - Loads CSV file dynamically
- **Fisher-Yates inspired** - Random selection ensures fairness

## 📄 License

This project is open source and available for personal and commercial use.

---

Made with ❤️ for fair and fun raffle draws!
ADAMT