// ===== AI CHAT PANEL =====
(function() {
	let aiChatPanel = null;
	let chatHistory = [];
	let isAiResponding = false;
	let attachedFiles = []; // Store multiple attached files
	
	// AI Chat Panel HTML
	function createAiChatPanel() {
		if (aiChatPanel) return;
		
		aiChatPanel = document.createElement('div');
		aiChatPanel.id = 'aiChatPanel';
		aiChatPanel.className = 'ai-chat-panel hidden';
		
		// Restore saved width
		const savedWidth = localStorage.getItem('ai_chat_width') || '420';
		aiChatPanel.style.width = savedWidth + 'px';
		
		aiChatPanel.innerHTML = `
			<div class="ai-chat-resizer"></div>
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
			
			<div class="ai-chat-input-container">
				<div class="ai-context-info" id="aiContextInfo">
					<div class="ai-context-files" id="aiContextFiles"></div>
					<button class="ai-context-add" id="aiContextAdd" title="Add more files">+</button>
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
		attachResizeHandler();
	}
	
	// Handle panel resizing
	function attachResizeHandler() {
		const resizer = document.querySelector('.ai-chat-resizer');
		if (!resizer) return;
		
		let isResizing = false;
		let startX = 0;
		let startWidth = 0;
		
		resizer.addEventListener('mousedown', (e) => {
			isResizing = true;
			startX = e.clientX;
			startWidth = aiChatPanel.offsetWidth;
			document.body.style.cursor = 'ew-resize';
			document.body.style.userSelect = 'none';
			e.preventDefault();
		});
		
		document.addEventListener('mousemove', (e) => {
			if (!isResizing) return;
			
			const diff = startX - e.clientX;
			const newWidth = Math.max(300, Math.min(800, startWidth + diff));
			aiChatPanel.style.width = newWidth + 'px';
		});
		
		document.addEventListener('mouseup', () => {
			if (isResizing) {
				isResizing = false;
				document.body.style.cursor = '';
				document.body.style.userSelect = '';
				
				// Save width
				localStorage.setItem('ai_chat_width', aiChatPanel.offsetWidth);
			}
		});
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
		
		console.log('[AI Chat] 📤 Sending message:', {
			message: message,
			timestamp: new Date().toISOString(),
			messageLength: message.length
		});
		
		// Add user message
		addMessage('user', message);
		input.value = '';
		input.style.height = 'auto';
		
		// Get context (use multi-file if available)
		let context = null;
		if (window.aiMultiFile && window.aiMultiFile.count() > 0) {
			// Use multi-file context
			context = {
				multiFile: true,
				files: window.aiMultiFile.getAll(),
				count: window.aiMultiFile.count()
			};
			console.log('[AI Chat] 📎 Multi-File Context:', {
				fileCount: context.count,
				files: context.files.map(f => f.file)
			});
		} else {
			// Use single file context
			context = await getCurrentContext();
			console.log('[AI Chat] 📎 Single File Context:', {
				file: context.file,
				language: context.language,
				hasSelection: !!context.selection,
				hasContent: !!context.content,
				selectionLength: context.selection?.length || 0,
				contentLength: context.content?.length || 0
			});
		}
		
		// Show typing indicator
		isAiResponding = true;
		addTypingIndicator();
		
		const startTime = Date.now();
		
		try {
			// Call AI API
			const response = await callAiApi(message, context);
			
			const duration = Date.now() - startTime;
			console.log('[AI Chat] 📥 Received response:', {
				responseLength: response.length,
				duration: `${duration}ms`,
				timestamp: new Date().toISOString()
			});
			
			// Remove typing indicator
			removeTypingIndicator();
			
			// Add AI response
			addMessage('ai', response);
		} catch (error) {
			console.error('[AI Chat] ❌ Error:', {
				error: error.message,
				stack: error.stack,
				timestamp: new Date().toISOString()
			});
			removeTypingIndicator();
			addMessage('ai', `Error: ${error.message}. Please check your API settings.`);
		} finally {
			isAiResponding = false;
		}
	}
	
	// Add message to chat
	async function addMessage(role, content) {
		const messagesContainer = document.getElementById('aiChatMessages');
		if (!messagesContainer) return;
		
		// Remove welcome message if exists
		const welcome = document.querySelector('.ai-welcome-message');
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
			const context = await getCurrentContext();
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
	async function getCurrentContext() {
		const context = {
			file: null,
			selection: null,
			language: null,
			content: null
		};
		
		console.log('[AI Chat] 🔍 Getting context - window.editor exists:', !!window.editor);
		console.log('[AI Chat] 🔍 window.activeTabPath:', window.activeTabPath);
		console.log('[AI Chat] 🔍 window.currentFilePath:', window.currentFilePath);
		
		// Get active file path from multiple sources
		if (window.activeTabPath) {
			context.file = window.activeTabPath;
			context.language = guessLanguage(window.activeTabPath);
		} else if (window.currentFilePath) {
			context.file = window.currentFilePath;
			context.language = guessLanguage(window.currentFilePath);
		}
		
		// Get editor selection or full content
		// Try to get the active Monaco editor instance
		let editorInstance = window.editor;
		
		// If window.editor doesn't have getSelection, try to find Monaco editor
		if (editorInstance && typeof editorInstance.getSelection !== 'function') {
			console.log('[AI Chat] 🔍 window.editor exists but not Monaco, trying alternatives...');
			// Try to get from Monaco global
			if (window.monaco && window.monaco.editor) {
				const editors = window.monaco.editor.getEditors();
				if (editors && editors.length > 0) {
					editorInstance = editors[0]; // Get first editor
					console.log('[AI Chat] 🔍 Found Monaco editor from getEditors()');
				}
			}
		}
		
		if (editorInstance && typeof editorInstance.getSelection === 'function') {
			try {
				const selection = editorInstance.getSelection();
				const model = editorInstance.getModel();
				
				console.log('[AI Chat] 🔍 Editor selection:', selection);
				console.log('[AI Chat] 🔍 Editor model exists:', !!model);
				
				if (selection && model) {
					const selectedText = model.getValueInRange(selection);
					console.log('[AI Chat] 🔍 Selected text length:', selectedText?.length || 0);
					console.log('[AI Chat] 🔍 Selected text preview:', selectedText?.substring(0, 100));
					
					if (selectedText && selectedText.trim()) {
						context.selection = selectedText;
						console.log('[AI Chat] ✅ Using selection:', selectedText.length, 'chars');
					} else {
						// If no selection, get full content (limited to first 1000 lines)
						const fullContent = model.getValue();
						console.log('[AI Chat] 🔍 Full content length:', fullContent?.length || 0);
						
						if (fullContent && fullContent.trim()) {
							const lines = fullContent.split('\n').slice(0, 1000);
							context.content = lines.join('\n');
							console.log('[AI Chat] ✅ Using full content:', context.content.length, 'chars,', lines.length, 'lines');
						} else {
							// Model is empty, try to read file directly
							console.log('[AI Chat] 🔍 Model is empty, trying to read file directly...');
							if (context.file && window.bridge && window.bridge.readFile) {
								try {
									const result = await window.bridge.readFile(context.file);
									if (result && result.ok && result.content) {
										const lines = result.content.split('\n').slice(0, 1000);
										context.content = lines.join('\n');
										console.log('[AI Chat] ✅ Read file directly:', context.content.length, 'chars,', lines.length, 'lines');
									}
								} catch (e) {
									console.error('[AI Chat] ❌ Error reading file:', e);
								}
							}
						}
					}
				}
			} catch (e) {
				console.error('[AI Chat] ❌ Error getting editor content:', e);
			}
		} else {
			console.warn('[AI Chat] ⚠️ No valid Monaco editor instance found!');
			console.log('[AI Chat] 🔍 window.editor type:', typeof window.editor);
			console.log('[AI Chat] 🔍 window.monaco exists:', !!window.monaco);
		}
		
		console.log('[AI Chat] 📦 Final context:', {
			file: context.file,
			language: context.language,
			hasSelection: !!context.selection,
			selectionLength: context.selection?.length || 0,
			hasContent: !!context.content,
			contentLength: context.content?.length || 0
		});
		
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
	async function attachCurrentFile() {
		const context = await getCurrentContext();
		
		if (context.file && window.aiMultiFile) {
			const content = context.selection || context.content || '';
			const count = await window.aiMultiFile.attach(
				context.file,
				content,
				context.language,
				context.selection
			);
			
			// Show success feedback
			const input = document.getElementById('aiChatInput');
			input.placeholder = `${count} file(s) attached! Ask about your code...`;
			setTimeout(() => {
				input.placeholder = 'Ask AI anything... (Ctrl+L to focus)';
			}, 3000);
		} else {
			// No file open
			const input = document.getElementById('aiChatInput');
			input.placeholder = 'Please open a file first to attach context';
			setTimeout(() => {
				input.placeholder = 'Ask AI anything... (Ctrl+L to focus)';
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
		const currentKey = localStorage.getItem('ai_api_key') || '';
		const currentProvider = localStorage.getItem('ai_provider') || 'openai';
		const currentModel = localStorage.getItem('ai_model') || 'gpt-4o-mini';
		const currentTemp = localStorage.getItem('ai_temperature') || '0.7';
		const currentMaxTokens = localStorage.getItem('ai_max_tokens') || '2000';
		
		const modal = document.createElement('div');
		modal.className = 'ai-settings-modal';
		modal.innerHTML = `
			<div class="ai-settings-backdrop"></div>
			<div class="ai-settings-card">
				<div class="ai-settings-header">
					<h3>⚙️ AI Settings</h3>
					<button class="ai-settings-close">×</button>
				</div>
				<div class="ai-settings-body">
					<div class="ai-settings-field">
						<label>Provider</label>
						<select id="aiProviderSelect">
							<option value="arvan" ${currentProvider === 'arvan' ? 'selected' : ''}>Arvan Cloud (Iran) 🇮🇷</option>
							<option value="openai" ${currentProvider === 'openai' ? 'selected' : ''}>OpenAI</option>
							<option value="anthropic" ${currentProvider === 'anthropic' ? 'selected' : ''}>Anthropic (Claude)</option>
						</select>
					</div>
					
					<div class="ai-settings-field" id="arvanApiUrlField" style="display: none;">
						<label>Arvan API URL</label>
						<input type="text" id="arvanApiUrl" value="${localStorage.getItem('arvan_api_url') || ''}" placeholder="https://arvancloudai.ir/gateway/models/GPT-4o-mini/YOUR_KEY/v1/chat/completions">
						<small>Your Arvan Cloud AI endpoint URL</small>
					</div>
					
					<div class="ai-settings-field">
						<label>Model</label>
						<select id="aiModelSelect">
							<optgroup label="OpenAI">
								<option value="gpt-4o" ${currentModel === 'gpt-4o' ? 'selected' : ''}>GPT-4o (Latest)</option>
								<option value="gpt-4o-mini" ${currentModel === 'gpt-4o-mini' ? 'selected' : ''}>GPT-4o-mini (Recommended)</option>
								<option value="gpt-4-turbo" ${currentModel === 'gpt-4-turbo' ? 'selected' : ''}>GPT-4 Turbo</option>
								<option value="gpt-4" ${currentModel === 'gpt-4' ? 'selected' : ''}>GPT-4</option>
								<option value="gpt-3.5-turbo" ${currentModel === 'gpt-3.5-turbo' ? 'selected' : ''}>GPT-3.5 Turbo</option>
							</optgroup>
							<optgroup label="Anthropic">
								<option value="claude-3-opus-20240229" ${currentModel === 'claude-3-opus-20240229' ? 'selected' : ''}>Claude 3 Opus</option>
								<option value="claude-3-sonnet-20240229" ${currentModel === 'claude-3-sonnet-20240229' ? 'selected' : ''}>Claude 3 Sonnet</option>
								<option value="claude-3-haiku-20240307" ${currentModel === 'claude-3-haiku-20240307' ? 'selected' : ''}>Claude 3 Haiku</option>
							</optgroup>
						</select>
						<small>GPT-4o-mini is fast and cost-effective</small>
					</div>
					
					<div class="ai-settings-field">
						<label>API Key</label>
						<input type="password" id="aiApiKeyInput" value="${currentKey}" placeholder="sk-...">
						<small>Your API key is stored locally and never sent anywhere except the AI provider</small>
					</div>
					
					<div class="ai-settings-field">
						<label>Temperature (${currentTemp})</label>
						<input type="range" id="aiTempRange" min="0" max="2" step="0.1" value="${currentTemp}">
						<small>Lower = more focused, Higher = more creative</small>
					</div>
					
					<div class="ai-settings-field">
						<label>Max Tokens</label>
						<input type="number" id="aiMaxTokensInput" min="100" max="4000" step="100" value="${currentMaxTokens}">
						<small>Maximum response length</small>
					</div>
				</div>
				<div class="ai-settings-footer">
					<button class="ai-settings-btn ai-settings-cancel">Cancel</button>
					<button class="ai-settings-btn ai-settings-save">Save Settings</button>
				</div>
			</div>
		`;
		
		document.body.appendChild(modal);
		
		// Show/hide Arvan URL field based on provider
		const providerSelect = modal.querySelector('#aiProviderSelect');
		const arvanUrlField = modal.querySelector('#arvanApiUrlField');
		
		function updateProviderFields() {
			if (providerSelect.value === 'arvan') {
				arvanUrlField.style.display = 'block';
			} else {
				arvanUrlField.style.display = 'none';
			}
		}
		
		updateProviderFields();
		providerSelect.addEventListener('change', updateProviderFields);
		
		// Update temperature display
		const tempRange = modal.querySelector('#aiTempRange');
		const tempLabel = modal.querySelector('label[for="aiTempRange"]');
		tempRange.addEventListener('input', () => {
			modal.querySelector('.ai-settings-field label').textContent = `Temperature (${tempRange.value})`;
		});
		
		// Save settings
		modal.querySelector('.ai-settings-save').addEventListener('click', () => {
			const provider = modal.querySelector('#aiProviderSelect').value;
			const model = modal.querySelector('#aiModelSelect').value;
			const apiKey = modal.querySelector('#aiApiKeyInput').value;
			const temp = modal.querySelector('#aiTempRange').value;
			const maxTokens = modal.querySelector('#aiMaxTokensInput').value;
			const arvanUrl = modal.querySelector('#arvanApiUrl')?.value;
			
			// Validate based on provider
			if (provider === 'arvan') {
				if (!arvanUrl) {
					alert('Please enter your Arvan Cloud API URL');
					return;
				}
				if (!apiKey) {
					alert('Please enter your Arvan Cloud API key');
					return;
				}
			} else {
				if (!apiKey) {
					alert('Please enter an API key');
					return;
				}
			}
			
			localStorage.setItem('ai_provider', provider);
			localStorage.setItem('ai_model', model);
			localStorage.setItem('ai_api_key', apiKey || 'not-needed-for-arvan');
			localStorage.setItem('ai_temperature', temp);
			localStorage.setItem('ai_max_tokens', maxTokens);
			
			if (provider === 'arvan' && arvanUrl) {
				localStorage.setItem('arvan_api_url', arvanUrl);
			}
			
			modal.remove();
			
			// Show success message
			const input = document.getElementById('aiChatInput');
			if (input) {
				input.placeholder = `✓ Settings saved! Using ${model}`;
				setTimeout(() => {
					input.placeholder = 'Ask AI anything... (Ctrl+L to focus)';
				}, 3000);
			}
		});
		
		// Cancel
		modal.querySelector('.ai-settings-cancel').addEventListener('click', () => modal.remove());
		modal.querySelector('.ai-settings-close').addEventListener('click', () => modal.remove());
		modal.querySelector('.ai-settings-backdrop').addEventListener('click', () => modal.remove());
	}
	
	// Call AI API (placeholder - integrate with your preferred AI service)
	async function callAiApi(message, context) {
		// Get API settings from localStorage
		const apiKey = localStorage.getItem('ai_api_key');
		const apiProvider = localStorage.getItem('ai_provider') || 'arvan';
		const model = localStorage.getItem('ai_model') || 'gpt-4o-mini';
		const temperature = parseFloat(localStorage.getItem('ai_temperature') || '0.7');
		const maxTokens = parseInt(localStorage.getItem('ai_max_tokens') || '3000');
		
		console.log('[AI Chat] ⚙️ API Settings:', {
			provider: apiProvider,
			model: model,
			temperature: temperature,
			maxTokens: maxTokens,
			hasApiKey: !!apiKey,
			apiKeyLength: apiKey?.length || 0
		});
		
		if (!apiKey) {
			throw new Error('API key not configured. Please click the ⚙️ Settings button to configure.');
		}
		
		// Build prompt with context
		let prompt = message;
		
		// Handle multi-file context
		if (context && context.multiFile && window.aiMultiFile) {
			const multiFileContext = window.aiMultiFile.buildContext();
			prompt = `${message}\n${multiFileContext}`;
			console.log('[AI Chat] 📚 Including multi-file context:', {
				fileCount: context.count,
				totalLength: multiFileContext.length
			});
		}
		// Handle single file context
		else if (context && context.file) {
			prompt = `File: ${context.file}\nLanguage: ${context.language}\n\n${message}`;
			
			if (context.selection) {
				prompt += `\n\nSelected code:\n\`\`\`${context.language}\n${context.selection}\n\`\`\``;
				console.log('[AI Chat] 📋 Including selection:', {
					selectionLength: context.selection.length,
					selectionPreview: context.selection.substring(0, 100) + '...'
				});
			} else if (context.content) {
				// Include file content if no selection
				const contentPreview = context.content.length > 3000 
					? context.content.substring(0, 3000) + '\n... (truncated)'
					: context.content;
				prompt += `\n\nFile content:\n\`\`\`${context.language}\n${contentPreview}\n\`\`\``;
				console.log('[AI Chat] 📄 Including file content:', {
					contentLength: context.content.length,
					truncated: context.content.length > 3000,
					contentPreview: contentPreview.substring(0, 100) + '...'
				});
			}
		}
		
		console.log('[AI Chat] 📝 Final prompt being sent:', {
			promptLength: prompt.length,
			promptPreview: prompt.substring(0, 200) + '...',
			fullPrompt: prompt
		});
		
		// Build messages array
		const messages = [
			{ role: 'system', content: 'You are a helpful coding assistant. Provide clear, concise answers with code examples when relevant.' },
			...chatHistory.map(msg => ({ role: msg.role === 'user' ? 'user' : 'assistant', content: msg.content })),
			{ role: 'user', content: prompt }
		];
		
		console.log('[AI Chat] 💬 Messages array:', {
			messageCount: messages.length,
			lastMessage: messages[messages.length - 1]
		});
		
		// Call Arvan Cloud API
		if (apiProvider === 'arvan') {
			const arvanUrl = localStorage.getItem('arvan_api_url');
			
			if (!arvanUrl) {
				throw new Error('Arvan API URL not configured. Please set it in Settings.');
			}
			
			if (!apiKey) {
				throw new Error('Arvan API key not configured. Please set it in Settings.');
			}
			
			const requestBody = {
				model: model,
				messages: messages,
				max_tokens: maxTokens,
				temperature: temperature
			};
			
			const headers = {
				'Content-Type': 'application/json',
				'Authorization': `apikey ${apiKey}`
			};
			
			console.log('[AI Chat] 🌐 Arvan API Request:', {
				url: arvanUrl.substring(0, 50) + '...', // Don't log full URL
				model: model,
				messagesCount: messages.length,
				maxTokens: maxTokens,
				temperature: temperature,
				headers: {
					'Content-Type': headers['Content-Type'],
					'Authorization': `apikey ${apiKey.substring(0, 10)}...${apiKey.substring(apiKey.length - 4)}`
				},
				hasAuthHeader: true,
				authHeaderValue: `apikey ${apiKey.substring(0, 10)}...${apiKey.substring(apiKey.length - 4)}`,
				requestBody: requestBody
			});
			
			const response = await fetch(arvanUrl, {
				method: 'POST',
				headers: headers,
				body: JSON.stringify(requestBody)
			});
			
			console.log('[AI Chat] 🌐 Arvan API Response Status:', {
				status: response.status,
				statusText: response.statusText,
				ok: response.ok
			});
			
			if (!response.ok) {
				const errorData = await response.json().catch(() => ({}));
				console.error('[AI Chat] ❌ Arvan API Error:', errorData);
				throw new Error(errorData.error?.message || `Arvan API error: ${response.statusText}`);
			}
			
			const data = await response.json();
			console.log('[AI Chat] ✅ Arvan API Response Data:', {
				hasChoices: !!data.choices,
				choicesCount: data.choices?.length || 0,
				firstChoice: data.choices?.[0],
				usage: data.usage,
				fullResponse: data
			});
			
			return data.choices[0].message.content;
		}
		
		// Call OpenAI API
		if (apiProvider === 'openai') {
			const requestBody = {
				model: model,
				messages: messages,
				temperature: temperature,
				max_tokens: maxTokens
			};
			
			const headers = {
				'Content-Type': 'application/json',
				'Authorization': `Bearer ${apiKey}`
			};
			
			console.log('[AI Chat] 🌐 OpenAI API Request:', {
				url: 'https://api.openai.com/v1/chat/completions',
				model: model,
				messagesCount: messages.length,
				maxTokens: maxTokens,
				temperature: temperature,
				headers: {
					'Content-Type': headers['Content-Type'],
					'Authorization': `Bearer ${apiKey.substring(0, 10)}...${apiKey.substring(apiKey.length - 4)}`
				},
				hasAuthHeader: true,
				authHeaderValue: `Bearer ${apiKey.substring(0, 10)}...${apiKey.substring(apiKey.length - 4)}`,
				requestBody: requestBody
			});
			
			const response = await fetch('https://api.openai.com/v1/chat/completions', {
				method: 'POST',
				headers: headers,
				body: JSON.stringify(requestBody)
			});
			
			console.log('[AI Chat] 🌐 OpenAI API Response Status:', {
				status: response.status,
				statusText: response.statusText,
				ok: response.ok
			});
			
			if (!response.ok) {
				const errorData = await response.json().catch(() => ({}));
				console.error('[AI Chat] ❌ OpenAI API Error:', errorData);
				throw new Error(errorData.error?.message || `OpenAI API error: ${response.statusText}`);
			}
			
			const data = await response.json();
			console.log('[AI Chat] ✅ OpenAI API Response Data:', {
				hasChoices: !!data.choices,
				choicesCount: data.choices?.length || 0,
				firstChoice: data.choices?.[0],
				usage: data.usage,
				model: data.model
			});
			
			return data.choices[0].message.content;
		}
		
		// Fallback mock response
		return `I received your message: "${message}"\n\nThis is a mock response. Please click the ⚙️ Settings button to configure your AI API key.`;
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
