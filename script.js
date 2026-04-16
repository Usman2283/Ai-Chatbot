console.log("Chatbot UI Loaded");

// Auto-resize textarea
const textarea = document.getElementById('userInput');
if (textarea) {
    textarea.addEventListener('input', function () {
        this.style.height = 'auto';
        this.style.height = Math.min(this.scrollHeight, 100) + 'px';

        // Update character count
        const charCount = document.getElementById('charCount');
        if (charCount) {
            charCount.textContent = this.value.length;
        }
    });

    // Send message on Enter (Shift+Enter for new line)
    textarea.addEventListener('keypress', function (e) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });
}

// Track if message is being sent
let isSending = false;

async function sendMessage() {
    if (isSending) return;

    const input = document.getElementById("userInput");
    const question = input.value.trim();

    if (!question) {
        showNotification("Please enter a message");
        return;
    }

    // Clear input and reset height
    input.value = "";
    input.style.height = 'auto';
    if (document.getElementById('charCount')) {
        document.getElementById('charCount').textContent = '0';
    }

    // Remove empty state if present
    const chatMessages = document.getElementById("chatMessages");
    const emptyState = chatMessages.querySelector('.empty-state');
    if (emptyState) {
        emptyState.remove();
    }

    // Add user message to chat
    addMessage(question, 'user');

    // Show typing indicator
    showTypingIndicator();

    isSending = true;
    const sendButton = document.getElementById("sendButton");
    if (sendButton) sendButton.disabled = true;

    try {
        const res = await fetch("http://127.0.0.1:8000/ask", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ question: question })
        });

        if (!res.ok) {
            throw new Error(`HTTP error! status: ${res.status}`);
        }

        const data = await res.json();

        // Remove typing indicator
        removeTypingIndicator();

        // Add bot response
        addMessage(data.answer, 'bot');

    } catch (error) {
        console.error("Error:", error);
        removeTypingIndicator();
        addMessage("Sorry, I'm having trouble connecting. Please check if the server is running.", 'bot', true);
    } finally {
        isSending = false;
        if (sendButton) sendButton.disabled = false;
        // Focus back on input
        input.focus();
    }
}

function addMessage(text, sender, isError = false) {
    const chatMessages = document.getElementById("chatMessages");
    const messageDiv = document.createElement("div");
    messageDiv.className = `message ${sender}-message`;

    const avatar = sender === 'user' ? '👤' : '🤖';
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    messageDiv.innerHTML = `
        <div class="message-avatar">${avatar}</div>
        <div class="message-content">
            <div class="message-bubble" style="${isError ? 'background: #fee2e2; color: #dc2626;' : ''}">
                ${escapeHtml(text)}
            </div>
            <div class="message-time">${time}</div>
        </div>
    `;

    chatMessages.appendChild(messageDiv);

    // Scroll to bottom
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function showTypingIndicator() {
    removeTypingIndicator(); // Remove existing if any

    const chatMessages = document.getElementById("chatMessages");
    const typingDiv = document.createElement("div");
    typingDiv.className = "message bot-message";
    typingDiv.id = "typingIndicator";

    typingDiv.innerHTML = `
        <div class="message-avatar">🤖</div>
        <div class="message-content">
            <div class="typing-indicator" style="display: flex;">
                <div class="typing-dots">
                    <span></span>
                    <span></span>
                    <span></span>
                </div>
                <span style="margin-left: 8px; font-size: 12px; color: #64748b;">AI is thinking...</span>
            </div>
        </div>
    `;

    chatMessages.appendChild(typingDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function removeTypingIndicator() {
    const indicator = document.getElementById("typingIndicator");
    if (indicator) {
        indicator.remove();
    }
}

function setQuickQuestion(question) {
    const input = document.getElementById("userInput");
    input.value = question;
    input.focus();

    // Update character count
    const charCount = document.getElementById('charCount');
    if (charCount) {
        charCount.textContent = question.length;
    }

    // Auto-resize
    input.style.height = 'auto';
    input.style.height = Math.min(input.scrollHeight, 100) + 'px';
}

function showNotification(message) {
    // Simple alert for now - can be replaced with toast notification
    alert(message);
}

// Helper function to escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Load any saved messages from localStorage (optional)
function loadSavedMessages() {
    const saved = localStorage.getItem('chatHistory');
    if (saved) {
        const messages = JSON.parse(saved);
        const chatMessages = document.getElementById("chatMessages");

        // Clear empty state if exists
        const emptyState = chatMessages.querySelector('.empty-state');
        if (emptyState && messages.length > 0) {
            emptyState.remove();
        }

        messages.forEach(msg => {
            addMessage(msg.text, msg.sender);
        });
    }
}

// Save messages to localStorage (optional)
function saveMessages() {
    const messages = [];
    document.querySelectorAll('.message').forEach(msg => {
        const sender = msg.classList.contains('user-message') ? 'user' : 'bot';
        const text = msg.querySelector('.message-bubble').textContent;
        messages.push({ text, sender });
    });

    // Keep only last 50 messages
    if (messages.length > 50) {
        messages.splice(0, messages.length - 50);
    }

    localStorage.setItem('chatHistory', JSON.stringify(messages));
}

// Optional: Clear chat history
function clearChat() {
    if (confirm('Clear all messages?')) {
        const chatMessages = document.getElementById("chatMessages");
        chatMessages.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">💬</div>
                <h3>Chat Cleared!</h3>
                <p>Start a new conversation</p>
            </div>
        `;
        localStorage.removeItem('chatHistory');
    }
}

// Add keyboard shortcut (Ctrl+K to focus input)
document.addEventListener('keydown', function (e) {
    if (e.ctrlKey && e.key === 'k') {
        e.preventDefault();
        document.getElementById("userInput").focus();
    }
});