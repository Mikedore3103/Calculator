// ADVANCED CALCULATOR LOGIC

const display = document.getElementById('display');
const historyList = document.getElementById('historyList');
const historyOverlay = document.getElementById('historyOverlay');
const specialPanel = document.getElementById('specialPanel');
const specialToggle = document.getElementById('specialToggle');
let history = [];
let currentTheme = localStorage.getItem('calculatorTheme') || 'dark';

// Initialize theme on load
window.addEventListener('DOMContentLoaded', () => {
    setTheme(currentTheme);
});

// ===== HISTORY POPUP =====

// Toggle history popup
function toggleHistoryPopup() {
    historyOverlay.classList.toggle('active');
}

// Close history popup when clicking outside
function closeHistoryPopup(event) {
    if (event.target === historyOverlay) {
        historyOverlay.classList.remove('active');
    }
}

// ===== SPECIAL FUNCTIONS PANEL =====

// Toggle special functions panel
function toggleSpecialPanel() {
    specialPanel.classList.toggle('hidden');
    specialToggle.classList.toggle('active');
}

// ===== CALCULATOR FUNCTIONS =====

// Append input to display
function appendToDisplay(input) {
    if (display.value === '0' && input !== '.') {
        display.value = input;
    } else {
        display.value += input;
    }
}

// Clear display
function clearDisplay() {
    display.value = '';
}

// Delete last character
function deleteLastChar() {
    display.value = display.value.toString().slice(0, -1);
}

// Toggle sign (positive/negative)
function toggleSign() {
    if (display.value && display.value !== '0') {
        display.value = display.value.startsWith('-') 
            ? display.value.slice(1) 
            : '-' + display.value;
    }
}

// Calculate square root
function calculateSquareRoot() {
    try {
        if (display.value) {
            const num = parseFloat(display. value);
            if (num < 0) {
                display.value = 'Error: Negative number';
            } else {
                display.value = Math.sqrt(num);
            }
        }
    } catch (error) {
        display.value = 'Error';
    }
}

// Safe expression evaluator (replaces unsafe eval)
function evaluateExpression(expr) {
    try {
        // Replace special characters with JavaScript operators
        expr = expr.replace(/÷/g, '/').replace(/×/g, '*').replace(/−/g, '-');
        
        // Validate expression (only allow numbers, operators, parentheses)
        if (!/^[\d+\-*/.()^%\s]*$/.test(expr)) {
            return 'Error: Invalid expression';
        }

        // Handle power operator (^)
        expr = expr.replace(/\^/g, '**');

        // Evaluate using Function constructor (safer than eval)
        const result = Function('"use strict"; return (' + expr + ')')();
        
        // Handle percentage
        if (expr.includes('%')) {
            return result / 100;
        }

        // Round to avoid floating point errors
        return Math.round(result * 100000000) / 100000000;
    } catch (error) {
        return 'Error';
    }
}

// Calculate and show result
function calculate() {
    try {
        if (display.value === '') return;
        
        const expression = display.value;
        const result = evaluateExpression(expression);
        
        // Add to history
        addToHistory(expression, result);
        
        display.value = result;
    } catch (error) {
        display.value = 'Error';
    }
}

// ===== HISTORY MANAGEMENT =====

// Add calculation to history
function addToHistory(expression, result) {
    const item = { expression, result, time: new Date().toLocaleTimeString() };
    history.unshift(item);
    
    // Keep only last 10 calculations
    if (history.length > 10) {
        history.pop();
    }
    
    saveHistory();
    updateHistoryDisplay();
}

// Save history to localStorage
function saveHistory() {
    localStorage.setItem('calculatorHistory', JSON.stringify(history));
}

// Load history from localStorage
function loadHistory() {
    const saved = localStorage.getItem('calculatorHistory');
    if (saved) {
        history = JSON.parse(saved);
        updateHistoryDisplay();
    }
}

// Update history panel display
function updateHistoryDisplay() {
    historyList.innerHTML = '';
    
    if (history.length === 0) {
        historyList.innerHTML = '<div class="history-empty">No history yet</div>';
        return;
    }
    
    history.forEach((item, index) => {
        const historyItem = document.createElement('div');
        historyItem.className = 'history-item';
        historyItem.innerHTML = `
            <div class="history-expression">${item.expression}</div>
            <div class="history-result">= ${item.result}</div>
            <div class="history-time">${item.time}</div>
        `;
        historyItem.onclick = () => {
            display.value = item.result;
            historyOverlay.classList.remove('active');
        };
        historyList.appendChild(historyItem);
    });
}

// Clear history
function clearHistory() {
    history = [];
    saveHistory();
    updateHistoryDisplay();
}

// ===== THEME =====

// Theme toggle
function toggleTheme() {
    currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
    setTheme(currentTheme);
    localStorage.setItem('calculatorTheme', currentTheme);
}

// Set theme
function setTheme(theme) {
    const root = document.documentElement;
    const themeBtn = document.getElementById('themeToggle');
    
    if (theme === 'dark') {
        root.style.setProperty('--bg-primary', 'hsl(0, 0%, 10%)');
        root.style.setProperty('--bg-secondary', 'hsl(0, 0%, 20%)');
        root.style.setProperty('--bg-tertiary', 'hsl(0, 0%, 30%)');
        root.style.setProperty('--text-primary', 'white');
        root.style.setProperty('--text-secondary', 'hsl(0, 0%, 70%)');
        root.style.setProperty('--border-color', 'hsl(0, 0%, 25%)');
        themeBtn.textContent = '☀️';
        themeBtn.title = 'Switch to Light Mode';
    } else {
        root.style.setProperty('--bg-primary', 'hsl(0, 0%, 95%)');
        root.style.setProperty('--bg-secondary', 'hsl(0, 0%, 100%)');
        root.style.setProperty('--bg-tertiary', 'hsl(0, 0%, 85%)');
        root.style.setProperty('--text-primary', 'hsl(0, 0%, 10%)');
        root.style.setProperty('--text-secondary', 'hsl(0, 0%, 40%)');
        root.style.setProperty('--border-color', 'hsl(0, 0%, 80%)');
        themeBtn.textContent = '🌙';
        themeBtn.title = 'Switch to Dark Mode';
    }
}

// ===== KEYBOARD SUPPORT =====

document.addEventListener('keydown', (e) => {
    const key = e.key;
    
    if (/[0-9.]/.test(key)) {
        appendToDisplay(key);
    } else if (key === '+' || key === '-' || key === '*' || key === '/') {
        e.preventDefault();
        appendToDisplay(key);
    } else if (key === 'Enter' || key === '=') {
        e.preventDefault();
        calculate();
    } else if (key === 'Backspace') {
        e.preventDefault();
        deleteLastChar();
    } else if (key.toLowerCase() === 'c') {
        e.preventDefault();
        clearDisplay();
    } else if (key === '%') {
        appendToDisplay('%');
    } else if (key === '^') {
        appendToDisplay('^');
    } else if (key === 'Escape') {
        // Close any open popups
        historyOverlay.classList.remove('active');
        if (!specialPanel.classList.contains('hidden')) {
            specialPanel.classList.add('hidden');
            specialToggle.classList.remove('active');
        }
    }
});

// Load history on page load
loadHistory();
