// ===== AI CHAT PANEL =====
(function() {
	let aiChatPanel = null;
	let chatHistory = [];
	let isAiResponding = false;
	
	// AI Chat Panel HTML
	function createAiChatPanel() {
		if (aiChatPanel) return;
		
		aiChatPanel = document.createElement('div');
		aiChatPanel.id = 'aiChatPanel';
		aiChatPanel.className = 'ai-chat-panel hidden';
		aiChatPanel.innerHTML = `
			<div class="ai-chat-header">
				<div class="ai-chat-title">
					<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
						<path d="M12 2L2 7l10 5 10-5-10-5z"/>
						<path d="M2 17l10 5 10-5"/>
						<path d="M2 12l10 5 10-5"/>
					</svg>
					<span>AI Assistant</span>
				</div>
				<div class="ai-chat-actions">
					<button class="ai-chat-btn" id="aiHistory" title="History">
						<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
							<circle cx="12" cy="12" r="10"/>
							<polyline points="12 6 12 12 16 14"/>
						</svg>
					</button>
					<button class="ai-chat-btn" id="aiClearChat" title="Clear Chat">
						<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
							<path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/>
						</svg>
					</button>
					<button class="ai-chat-btn" id="aiSettings" title="Settings">
						<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
							<circle cx="12" cy="12" r="3"/>
							<path d="M12 1v6m0 6v6M5.64 5.64l4.24 4.24m4.24 4.24l4.24 4.24M1 12h6m6 0h6M5.64 18.36l4.24-4.24m4.24-4.24l4.24-4.24"/>
						</svg>
					</button>
					<button class="ai-chat-btn" id="aiClosePanel" title="Close">
						<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
							<line x1="18" y1="6" x2="6" y2="18"/>
							<line x1="6" y1="6" x2="18" y2="18"/>
						</svg>
					</button>
				</div>
			</div>
			
			<div class="ai-chat-messages" id="aiChatMessages">
				<div class="ai-welcome-message">
					<div class="ai-welcome-icon">
						<svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
							<path d="M12 2L2 7l10 5 10-5-10-5z"/>
							<path d="M2 17l10 5 10-5"/>
							<path d="M2 12l10 5 10-5"/>
						</svg>
					</div>
					<h3>AI Assistant</h3>
					<p>Ask me anything about your code, get suggestions, or request help with debugging.</p>
					<div class="ai-suggestions">
						<button class="ai-suggestion" data-prompt="Explain this code">💡 Explain this code</button>
						<button class="ai-suggestion" data-prompt="Find bugs">🐛 Find bugs</button>
						<button class="ai-suggestion" data-prompt="Optimize code">⚡ Optimize code</button>
						<button class="ai-suggestion" data-prompt="Add comments">📝 Add comments</button>
					</div>
				</div>
			</div>
			
			<div class="ai-chat-input-container">
				<div class="ai-context-info" id="aiContextInfo">
					<span class="ai-context-file"></span>
					<button class="ai-context-clear" title="Clear context">×</button>
				</div>
				<div class="ai-chat-input-wrapper">
					<textarea 
						id="aiChatInput" 
						class="ai-chat-input" 
						placeholder="Ask AI anything... (Ctrl+L to focus)"
						rows="1"
					></textarea>
					<div class="ai-chat-input-actions">
						<button class="ai-attach-btn" id="aiAttachContext" title="Attach current file">
							<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
								<path d="M21.44 11.05l-9.19 9.19a6 6 0 01-8.49-8.49l9.19-9.19a4 4 0 015.66 5.66l-9.2 9.19a2 2 0 01-2.83-2.83l8.49-8.48"/>
							</svg>
						</button>
						<button class="ai-send-btn" id="aiSendMessage" title="Send (Ctrl+Enter)">
							<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
								<line x1="22" y1="2" x2="11" y2="13"/>
								<path d="M22 2L15 22l-4-9-9-4 20-7z"/>
							</svg>
						</button>
					</div>
				</div>
			</div>
		`;
		
		document.body.appendChild(aiChatPanel);
		attachAiChatEvents();
	}
	
	// Attach event listeners
	function attachAiChatEvents() {
		const input = document.getElementById('aiChatInput');
		const sendBtn = document.getElementById('aiSendMessage');
		const closeBtn = document.getElementById('aiClosePanel');
		const clearBtn = document.getElementById('aiClearChat');
		const attachBtn = document.getElementById('aiAttachContext');
		const settingsBtn = document.getElementById('aiSettings');
		const historyBtn = document.getElementById('aiHistory');
		
		// Auto-resize textarea
		input.addEventListener('input', () => {
			input.style.height = 'auto';
			input.style.height = Math.min(input.scrollHeight, 200) + 'px';
		});
		
		// Send message
		sendBtn.addEventListener('click', () => sendMessage());
		input.addEventListener('keydown', (e) => {
			if (e.ctrlKey && e.key === 'Enter') {
				e.preventDefault();
				sendMessage();
			}
		});
		
		// Close panel
		closeBtn.addEventListener('click', () => toggleAiChat());
		
		// Clear chat
		clearBtn.addEventListener('click', () => clearChat());
		
		// Attach context
		attachBtn.addEventListener('click', () => attachCurrentFile());
		
		// Settings
		settingsBtn.addEventListener('click', () => showAiSettings());
		
		// History
		historyBtn.addEventListener('click', () => {
			if (window.aiHistory) {
				window.aiHistory.show();
			}
		});
		
		// Suggestion buttons
		document.querySelectorAll('.ai-suggestion').forEach(btn => {
			btn.addEventListener('click', () => {
				input.value = btn.dataset.prompt;
				sendMessage();
			});
		});
		
		// Context clear
		const contextClear = document.querySelector('.ai-context-clear');
		if (contextClear) {
			contextClear.addEventListener('click', () => clearContext());
		}
	}
	
	// Toggle AI chat panel
	function toggleAiChat() {
		if (!aiChatPanel) createAiChatPanel();
		
		aiChatPanel.classList.toggle('hidden');
		
		if (!aiChatPanel.classList.contains('hidden')) {
			document.getElementById('aiChatInput')?.focus();
		}
	}
	
	// Send message to AI
	async function sendMessage() {
		const input = document.getElementById('aiChatInput');
		const message = input.value.trim();
		
		if (!message || isAiResponding) return;
		
		// Add user message
		addMessage('user', message);
		input.value = '';
		input.style.height = 'auto';
		
		// Get context
		const context = getCurrentContext();
		
		// Show typing indicator
		isAiResponding = true;
		addTypingIndicator();
		
		try {
			// Call AI API
			const response = await callAiApi(message, context);
			
			// Remove typing indicator
			removeTypingIndicator();
			
			// Add AI response
			addMessage('ai', response);
		} catch (error) {
			removeTypingIndicator();
			addMessage('ai', `Error: ${error.message}. Please check your API settings.`);
		} finally {
			isAiResponding = false;
		}
	}
	
	// Add message to chat
	function addMessage(role, content) {
		const messagesContainer = document.getElementById('aiChatMessages');
		
		// Remove welcome message if exists
		const welcome = messagesContainer.querySelector('.ai-welcome-message');
		if (welcome) welcome.remove();
		
		const messageEl = document.createElement('div');
		messageEl.className = `ai-message ai-message-${role}`;
		
		const avatar = document.createElement('div');
		avatar.className = 'ai-message-avatar';
		avatar.innerHTML = role === 'user' 
			? '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>'
			: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>';
		
		const contentEl = document.createElement('div');
		contentEl.className = 'ai-message-content';
		
		// Format code blocks
		const formattedContent = formatMessageContent(content);
		contentEl.innerHTML = formattedContent;
		
		messageEl.appendChild(avatar);
		messageEl.appendChild(contentEl);
		
		messagesContainer.appendChild(messageEl);
		messagesContainer.scrollTop = messagesContainer.scrollHeight;
		
		chatHistory.push({ role, content });
		
		// Check for code suggestions if AI response
		if (role === 'ai' && window.aiDiff) {
			const context = getCurrentContext();
			const suggestion = window.aiDiff.detectSuggestion(content, context);
			
			if (suggestion && suggestion.hasContext) {
				// Determine original content
				let original = '';
				if (context.selection) {
					original = context.selection;
				} else if (context.content) {
					original = context.content;
				}
				
				// Show diff if we have both original and suggested
				if (original && suggestion.suggested) {
					setTimeout(() => {
						window.aiDiff.showDiff(original, suggestion.suggested, suggestion.filePath);
					}, 500);
				}
			}
		}
	}
	
	// Format message content (markdown-like)
	function formatMessageContent(content) {
		// Code blocks
		content = content.replace(/```(\w+)?\n([\s\S]*?)```/g, (match, lang, code) => {
			return `<pre><code class="language-${lang || 'text'}">${escapeHtml(code.trim())}</code></pre>`;
		});
		
		// Inline code
		content = content.replace(/`([^`]+)`/g, '<code>$1</code>');
		
		// Bold
		content = content.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
		
		// Line breaks
		content = content.replace(/\n/g, '<br>');
		
		return content;
	}
	
	function escapeHtml(text) {
		const div = document.createElement('div');
		div.textContent = text;
		return div.innerHTML;
	}
	
	// Typing indicator
	function addTypingIndicator() {
		const messagesContainer = document.getElementById('aiChatMessages');
		const indicator = document.createElement('div');
		indicator.className = 'ai-typing-indicator';
		indicator.id = 'aiTypingIndicator';
		indicator.innerHTML = `
			<div class="ai-message-avatar">
				<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
					<path d="M12 2L2 7l10 5 10-5-10-5z"/>
					<path d="M2 17l10 5 10-5"/>
					<path d="M2 12l10 5 10-5"/>
				</svg>
			</div>
			<div class="ai-typing-dots">
				<span></span><span></span><span></span>
			</div>
		`;
		messagesContainer.appendChild(indicator);
		messagesContainer.scrollTop = messagesContainer.scrollHeight;
	}
	
	function removeTypingIndicator() {
		document.getElementById('aiTypingIndicator')?.remove();
	}
	
	// Get current context (file, selection, etc.)
	function getCurrentContext() {
		const context = {
			file: null,
			selection: null,
			language: null,
			content: null
		};
		
		// Get active file path from multiple sources
		if (window.activeTabPath) {
			context.file = window.activeTabPath;
			context.language = guessLanguage(window.activeTabPath);
		} else if (window.currentFilePath) {
			context.file = window.currentFilePath;
			context.language = guessLanguage(window.currentFilePath);
		}
		
		// Get editor selection or full content
		if (window.editor) {
			try {
				const selection = window.editor.getSelection();
				const model = window.editor.getModel();
				if (selection && model) {
					const selectedText = model.getValueInRange(selection);
					if (selectedText && selectedText.trim()) {
						context.selection = selectedText;
					} else {
						// If no selection, get full content (limited to first 1000 lines)
						const fullContent = model.getValue();
						if (fullContent && fullContent.trim()) {
							const lines = fullContent.split('\n').slice(0, 1000);
							context.content = lines.join('\n');
						}
					}
				}
			} catch (e) {
				console.error('[AI Chat] Error getting editor content:', e);
			}
		}
		
		return context;
	}
	
	function guessLanguage(path) {
		const ext = path.split('.').pop().toLowerCase();
		const langMap = {
			js: 'javascript', ts: 'typescript', py: 'python',
			java: 'java', cpp: 'cpp', c: 'c', cs: 'csharp',
			go: 'go', rs: 'rust', rb: 'ruby', php: 'php',
			html: 'html', css: 'css', json: 'json', md: 'markdown'
		};
		return langMap[ext] || ext;
	}
	
	// Attach current file as context
	function attachCurrentFile() {
		const context = getCurrentContext();
		const contextInfo = document.getElementById('aiContextInfo');
		const contextFile = contextInfo.querySelector('.ai-context-file');
		
		if (context.file) {
			const fileName = context.file.split('/').pop();
			let contextText = `📎 ${fileName}`;
			
			if (context.selection) {
				contextText += ` (${context.selection.split('\n').length} lines selected)`;
			} else if (context.content) {
				const lineCount = context.content.split('\n').length;
				contextText += ` (${lineCount} lines)`;
			}
			
			contextFile.textContent = contextText;
			contextInfo.classList.add('visible');
			
			// Show success feedback
			const input = document.getElementById('aiChatInput');
			input.placeholder = 'Context attached! Ask about your code...';
			setTimeout(() => {
				input.placeholder = 'Ask AI anything... (Ctrl+L to focus)';
			}, 3000);
		} else {
			// No file open
			contextFile.textContent = '⚠️ No file open';
			contextInfo.classList.add('visible');
			
			// Show warning
			const input = document.getElementById('aiChatInput');
			input.placeholder = 'Please open a file first to attach context';
			setTimeout(() => {
				input.placeholder = 'Ask AI anything... (Ctrl+L to focus)';
				contextInfo.classList.remove('visible');
			}, 3000);
		}
	}
	
	function clearContext() {
		const contextInfo = document.getElementById('aiContextInfo');
		contextInfo.classList.remove('visible');
	}
	
	// Clear chat
	function clearChat() {
		chatHistory = [];
		const messagesContainer = document.getElementById('aiChatMessages');
		messagesContainer.innerHTML = `
			<div class="ai-welcome-message">
				<div class="ai-welcome-icon">
					<svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
						<path d="M12 2L2 7l10 5 10-5-10-5z"/>
						<path d="M2 17l10 5 10-5"/>
						<path d="M2 12l10 5 10-5"/>
					</svg>
				</div>
				<h3>AI Assistant</h3>
				<p>Ask me anything about your code, get suggestions, or request help with debugging.</p>
				<div class="ai-suggestions">
					<button class="ai-suggestion" data-prompt="Explain this code">💡 Explain this code</button>
					<button class="ai-suggestion" data-prompt="Find bugs">🐛 Find bugs</button>
					<button class="ai-suggestion" data-prompt="Optimize code">⚡ Optimize code</button>
					<button class="ai-suggestion" data-prompt="Add comments">📝 Add comments</button>
				</div>
			</div>
		`;
		
		// Re-attach suggestion events
		document.querySelectorAll('.ai-suggestion').forEach(btn => {
			btn.addEventListener('click', () => {
				const input = document.getElementById('aiChatInput');
				input.value = btn.dataset.prompt;
				sendMessage();
			});
		});
	}
	
	// AI Settings modal
	function showAiSettings() {
		// TODO: Implement settings modal for API key, model selection, etc.
		alert('AI Settings - Coming soon!\n\nConfigure:\n- API Provider (OpenAI, Anthropic, etc.)\n- API Key\n- Model Selection\n- Temperature\n- Max Tokens');
	}
	
	// Call AI API (placeholder - integrate with your preferred AI service)
	async function callAiApi(message, context) {
		// Get API settings from localStorage
		const apiKey = localStorage.getItem('ai_api_key');
		const apiProvider = localStorage.getItem('ai_provider') || 'openai';
		const model = localStorage.getItem('ai_model') || 'gpt-4';
		
		if (!apiKey) {
			throw new Error('API key not configured. Please set it in AI Settings.');
		}
		
		// Build prompt with context
		let prompt = message;
		if (context.file) {
			prompt = `File: ${context.file}\nLanguage: ${context.language}\n\n${message}`;
			
			if (context.selection) {
				prompt += `\n\nSelected code:\n\`\`\`${context.language}\n${context.selection}\n\`\`\``;
			} else if (context.content) {
				// Include file content if no selection
				const contentPreview = context.content.length > 3000 
					? context.content.substring(0, 3000) + '\n... (truncated)'
					: context.content;
				prompt += `\n\nFile content:\n\`\`\`${context.language}\n${contentPreview}\n\`\`\``;
			}
		}
		
		// Call API (example with OpenAI)
		if (apiProvider === 'openai') {
			const response = await fetch('https://api.openai.com/v1/chat/completions', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
					'Authorization': `Bearer ${apiKey}`
				},
				body: JSON.stringify({
					model: model,
					messages: [
						{ role: 'system', content: 'You are a helpful coding assistant. Provide clear, concise answers with code examples when relevant.' },
						...chatHistory.map(msg => ({ role: msg.role === 'user' ? 'user' : 'assistant', content: msg.content })),
						{ role: 'user', content: prompt }
					],
					temperature: 0.7,
					max_tokens: 2000
				})
			});
			
			if (!response.ok) {
				throw new Error(`API error: ${response.statusText}`);
			}
			
			const data = await response.json();
			return data.choices[0].message.content;
		}
		
		// Fallback mock response
		return `I received your message: "${message}"\n\nThis is a mock response. Please configure your AI API key in settings to get real responses.`;
	}
	
	// Keyboard shortcut to toggle AI chat
	document.addEventListener('keydown', (e) => {
		// Ctrl+L to toggle AI chat
		if (e.ctrlKey && e.key === 'l') {
			e.preventDefault();
			toggleAiChat();
		}
	});
	
	// Expose globally
	window.toggleAiChat = toggleAiChat;
	window.createAiChatPanel = createAiChatPanel;
	window.getCurrentAiContext = getCurrentContext;
	window.aiChatHistory = chatHistory;
	window.clearAiChat = clearChat;
	window.addAiMessage = addMessage;
	
	console.log('✨ AI Chat Panel loaded (Ctrl+L to toggle)');
})();
