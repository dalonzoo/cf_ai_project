// AI Task Assistant - Frontend Application
// Connects to Cloudflare Workers AI backend

class ChatApp {
    constructor() {
        // Configuration - Update this URL when deploying
        this.API_URL = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
            ? 'http://localhost:8787'  // Local development
            : '';  // Production (same origin)

        this.sessionId = this.getOrCreateSessionId();
        this.isProcessing = false;

        // DOM elements
        this.chatContainer = document.getElementById('chat-container');
        this.messageInput = document.getElementById('message-input');
        this.sendButton = document.getElementById('send-button');
        this.clearButton = document.getElementById('clear-button');
        this.sessionIdDisplay = document.getElementById('session-id');

        this.init();
    }

    init() {
        // Display session ID
        this.sessionIdDisplay.textContent = this.sessionId.substring(0, 8) + '...';

        // Event listeners
        this.sendButton.addEventListener('click', () => this.sendMessage());
        this.clearButton.addEventListener('click', () => this.clearChat());
        
        this.messageInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendMessage();
            }
        });

        // Auto-resize textarea
        this.messageInput.addEventListener('input', () => {
            this.messageInput.style.height = 'auto';
            this.messageInput.style.height = this.messageInput.scrollHeight + 'px';
        });

        // Load conversation history
        this.loadHistory();

        // Health check
        this.checkHealth();
    }

    getOrCreateSessionId() {
        let sessionId = localStorage.getItem('cf_ai_session_id');
        if (!sessionId) {
            sessionId = 'session_' + Date.now() + '_' + Math.random().toString(36).substring(2, 9);
            localStorage.setItem('cf_ai_session_id', sessionId);
        }
        return sessionId;
    }

    async checkHealth() {
        try {
            const response = await fetch(`${this.API_URL}/api/health`);
            const data = await response.json();
            console.log('Health check:', data);
        } catch (error) {
            console.error('Health check failed:', error);
        }
    }

    async loadHistory() {
        try {
            const response = await fetch(`${this.API_URL}/api/session/history?sessionId=${this.sessionId}`);
            const data = await response.json();
            
            if (data.messages && data.messages.length > 0) {
                // Remove welcome message
                const welcome = this.chatContainer.querySelector('.welcome-message');
                if (welcome) welcome.remove();

                // Display historical messages
                data.messages.forEach(msg => {
                    this.addMessage(msg.role, msg.content, false);
                });
            }
        } catch (error) {
            console.error('Failed to load history:', error);
        }
    }

    async sendMessage() {
        const message = this.messageInput.value.trim();
        if (!message || this.isProcessing) return;

        // Remove welcome message on first interaction
        const welcome = this.chatContainer.querySelector('.welcome-message');
        if (welcome) welcome.remove();

        // Add user message to UI
        this.addMessage('user', message);
        this.messageInput.value = '';
        this.messageInput.style.height = 'auto';

        // Show typing indicator
        this.showTypingIndicator();
        this.setProcessing(true);

        try {
            const response = await fetch(`${this.API_URL}/api/chat`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    sessionId: this.sessionId,
                    message: message
                })
            });

            const data = await response.json();

            if (data.error) {
                throw new Error(data.error);
            }

            // Add assistant response
            this.addMessage('assistant', data.response);

        } catch (error) {
            console.error('Error sending message:', error);
            this.addMessage('assistant', '❌ Sorry, I encountered an error. Please try again or check your connection.');
        } finally {
            this.hideTypingIndicator();
            this.setProcessing(false);
        }
    }

    addMessage(role, content, animate = true) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${role}`;
        if (!animate) messageDiv.style.animation = 'none';

        const avatar = document.createElement('div');
        avatar.className = 'message-avatar';
        avatar.textContent = role === 'user' ? '👤' : '🤖';

        const contentDiv = document.createElement('div');
        contentDiv.className = 'message-content';
        contentDiv.textContent = content;

        messageDiv.appendChild(avatar);
        messageDiv.appendChild(contentDiv);

        // Insert before typing indicator if it exists
        const typingIndicator = this.chatContainer.querySelector('.typing-indicator');
        if (typingIndicator) {
            this.chatContainer.insertBefore(messageDiv, typingIndicator);
        } else {
            this.chatContainer.appendChild(messageDiv);
        }

        this.scrollToBottom();
    }

    showTypingIndicator() {
        let indicator = this.chatContainer.querySelector('.typing-indicator');
        if (!indicator) {
            indicator = document.createElement('div');
            indicator.className = 'typing-indicator';
            indicator.innerHTML = '<span></span><span></span><span></span>';
            this.chatContainer.appendChild(indicator);
        }
        indicator.classList.add('active');
        this.scrollToBottom();
    }

    hideTypingIndicator() {
        const indicator = this.chatContainer.querySelector('.typing-indicator');
        if (indicator) {
            indicator.classList.remove('active');
        }
    }

    async clearChat() {
        if (!confirm('Are you sure you want to clear the conversation history?')) {
            return;
        }

        try {
            await fetch(`${this.API_URL}/api/session/clear`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    sessionId: this.sessionId
                })
            });

            // Clear UI
            this.chatContainer.innerHTML = `
                <div class="welcome-message">
                    <h2>Conversation cleared!</h2>
                    <p>Start a new conversation below.</p>
                </div>
            `;

        } catch (error) {
            console.error('Failed to clear chat:', error);
            alert('Failed to clear conversation. Please try again.');
        }
    }

    setProcessing(processing) {
        this.isProcessing = processing;
        this.sendButton.disabled = processing;
        this.messageInput.disabled = processing;
    }

    scrollToBottom() {
        setTimeout(() => {
            this.chatContainer.scrollTop = this.chatContainer.scrollHeight;
        }, 100);
    }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new ChatApp();
});
