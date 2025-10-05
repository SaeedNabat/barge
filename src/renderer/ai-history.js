// ===== AI CONVERSATION HISTORY =====
(function() {
	const STORAGE_KEY = 'ai_chat_history';
	const MAX_CONVERSATIONS = 50;
	
	// Save current conversation
	function saveConversation(title = null) {
		const history = getHistory();
		const messages = getChatHistory();
		
		if (messages.length === 0) return null;
		
		const conversation = {
			id: Date.now(),
			title: title || generateTitle(messages),
			messages: messages,
			timestamp: new Date().toISOString(),
			context: {
				file: window.activeTabPath || null,
				workspace: window.currentWorkspaceRoot || null
			}
		};
		
		history.unshift(conversation);
		
		// Limit history size
		if (history.length > MAX_CONVERSATIONS) {
			history.splice(MAX_CONVERSATIONS);
		}
		
		localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
		
		return conversation;
	}
	
	// Load conversation
	function loadConversation(id) {
		const history = getHistory();
		const conversation = history.find(c => c.id === id);
		
		if (!conversation) return false;
		
		// Clear current chat
		if (window.clearAiChat) {
			window.clearAiChat();
		}
		
		// Restore messages
		conversation.messages.forEach(msg => {
			if (window.addAiMessage) {
				window.addAiMessage(msg.role, msg.content);
			}
		});
		
		return true;
	}
	
	// Get all conversations
	function getHistory() {
		try {
			const stored = localStorage.getItem(STORAGE_KEY);
			return stored ? JSON.parse(stored) : [];
		} catch (e) {
			console.error('[AI History] Error loading history:', e);
			return [];
		}
	}
	
	// Delete conversation
	function deleteConversation(id) {
		const history = getHistory();
		const filtered = history.filter(c => c.id !== id);
		localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
	}
	
	// Clear all history
	function clearHistory() {
		localStorage.removeItem(STORAGE_KEY);
	}
	
	// Generate title from messages
	function generateTitle(messages) {
		const firstUserMessage = messages.find(m => m.role === 'user');
		if (firstUserMessage) {
			const text = firstUserMessage.content;
			return text.length > 50 ? text.substring(0, 50) + '...' : text;
		}
		return 'Untitled Conversation';
	}
	
	// Get current chat history
	function getChatHistory() {
		// Try to get from window if exposed
		if (window.aiChatHistory) {
			return window.aiChatHistory;
		}
		return [];
	}
	
	// Show history panel
	function showHistoryPanel() {
		const panel = document.createElement('div');
		panel.className = 'ai-history-panel';
		panel.innerHTML = `
			<div class="ai-history-header">
				<div class="ai-history-title">
					<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
						<circle cx="12" cy="12" r="10"/>
						<polyline points="12 6 12 12 16 14"/>
					</svg>
					<span>Conversation History</span>
				</div>
				<button class="ai-history-close">×</button>
			</div>
			<div class="ai-history-list" id="aiHistoryList"></div>
			<div class="ai-history-footer">
				<button class="ai-history-btn ai-history-clear">Clear All</button>
			</div>
		`;
		
		document.body.appendChild(panel);
		
		// Populate list
		renderHistoryList();
		
		// Events
		panel.querySelector('.ai-history-close').addEventListener('click', () => {
			panel.classList.add('hiding');
			setTimeout(() => panel.remove(), 300);
		});
		
		panel.querySelector('.ai-history-clear').addEventListener('click', () => {
			if (confirm('Clear all conversation history?')) {
				clearHistory();
				renderHistoryList();
			}
		});
		
		// Animate in
		setTimeout(() => panel.classList.add('show'), 10);
	}
	
	function renderHistoryList() {
		const list = document.getElementById('aiHistoryList');
		if (!list) return;
		
		const history = getHistory();
		
		if (history.length === 0) {
			list.innerHTML = `
				<div class="ai-history-empty">
					<svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
						<circle cx="12" cy="12" r="10"/>
						<line x1="12" y1="8" x2="12" y2="12"/>
						<line x1="12" y1="16" x2="12.01" y2="16"/>
					</svg>
					<p>No conversation history yet</p>
				</div>
			`;
			return;
		}
		
		list.innerHTML = history.map(conv => `
			<div class="ai-history-item" data-id="${conv.id}">
				<div class="ai-history-item-header">
					<span class="ai-history-item-title">${escapeHtml(conv.title)}</span>
					<button class="ai-history-item-delete" data-id="${conv.id}" title="Delete">
						<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
							<line x1="18" y1="6" x2="6" y2="18"/>
							<line x1="6" y1="6" x2="18" y2="18"/>
						</svg>
					</button>
				</div>
				<div class="ai-history-item-meta">
					<span>${formatDate(conv.timestamp)}</span>
					<span>${conv.messages.length} messages</span>
					${conv.context.file ? `<span>📄 ${conv.context.file.split('/').pop()}</span>` : ''}
				</div>
			</div>
		`).join('');
		
		// Add click handlers
		list.querySelectorAll('.ai-history-item').forEach(item => {
			item.addEventListener('click', (e) => {
				if (e.target.closest('.ai-history-item-delete')) return;
				const id = parseInt(item.dataset.id);
				loadConversation(id);
				document.querySelector('.ai-history-panel')?.remove();
			});
		});
		
		list.querySelectorAll('.ai-history-item-delete').forEach(btn => {
			btn.addEventListener('click', (e) => {
				e.stopPropagation();
				const id = parseInt(btn.dataset.id);
				if (confirm('Delete this conversation?')) {
					deleteConversation(id);
					renderHistoryList();
				}
			});
		});
	}
	
	function formatDate(isoString) {
		const date = new Date(isoString);
		const now = new Date();
		const diff = now - date;
		
		const minutes = Math.floor(diff / 60000);
		const hours = Math.floor(diff / 3600000);
		const days = Math.floor(diff / 86400000);
		
		if (minutes < 1) return 'Just now';
		if (minutes < 60) return `${minutes}m ago`;
		if (hours < 24) return `${hours}h ago`;
		if (days < 7) return `${days}d ago`;
		
		return date.toLocaleDateString();
	}
	
	function escapeHtml(text) {
		const div = document.createElement('div');
		div.textContent = text;
		return div.innerHTML;
	}
	
	// Auto-save on chat changes
	let autoSaveTimer = null;
	function scheduleAutoSave() {
		clearTimeout(autoSaveTimer);
		autoSaveTimer = setTimeout(() => {
			saveConversation();
		}, 5000); // Auto-save after 5 seconds of inactivity
	}
	
	// Expose globally
	window.aiHistory = {
		save: saveConversation,
		load: loadConversation,
		get: getHistory,
		delete: deleteConversation,
		clear: clearHistory,
		show: showHistoryPanel,
		autoSave: scheduleAutoSave
	};
	
	console.log('✨ AI History loaded');
})();
