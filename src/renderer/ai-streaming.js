// ===== AI STREAMING RESPONSES =====
(function() {
	let currentStream = null;
	let streamingMessageEl = null;
	
	// Create streaming message element
	function createStreamingMessage() {
		const messagesContainer = document.getElementById('aiChatMessages');
		if (!messagesContainer) return null;
		
		const messageEl = document.createElement('div');
		messageEl.className = 'ai-message ai-message-ai ai-message-streaming';
		
		const avatar = document.createElement('div');
		avatar.className = 'ai-message-avatar';
		avatar.innerHTML = `
			<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
				<path d="M12 2L2 7l10 5 10-5-10-5z"/>
				<path d="M2 17l10 5 10-5"/>
				<path d="M2 12l10 5 10-5"/>
			</svg>
		`;
		
		const contentEl = document.createElement('div');
		contentEl.className = 'ai-message-content';
		contentEl.innerHTML = '<span class="ai-streaming-cursor">▋</span>';
		
		messageEl.appendChild(avatar);
		messageEl.appendChild(contentEl);
		
		messagesContainer.appendChild(messageEl);
		messagesContainer.scrollTop = messagesContainer.scrollHeight;
		
		return { messageEl, contentEl };
	}
	
	// Stream text character by character
	async function streamText(text, contentEl, speed = 20) {
		let currentText = '';
		
		for (let i = 0; i < text.length; i++) {
			currentText += text[i];
			
			// Format and update
			const formatted = formatStreamingContent(currentText);
			contentEl.innerHTML = formatted + '<span class="ai-streaming-cursor">▋</span>';
			
			// Scroll to bottom
			const messagesContainer = document.getElementById('aiChatMessages');
			if (messagesContainer) {
				messagesContainer.scrollTop = messagesContainer.scrollHeight;
			}
			
			// Wait before next character
			await new Promise(resolve => setTimeout(resolve, speed));
			
			// Check if stream was cancelled
			if (!currentStream) break;
		}
		
		// Remove cursor
		contentEl.innerHTML = formatStreamingContent(currentText);
		
		return currentText;
	}
	
	// Format content while streaming
	function formatStreamingContent(content) {
		// Simple markdown-like formatting
		let formatted = content;
		
		// Code blocks
		formatted = formatted.replace(/```(\w+)?\n([\s\S]*?)```/g, (match, lang, code) => {
			return `<pre><code class="language-${lang || 'text'}">${escapeHtml(code)}</code></pre>`;
		});
		
		// Inline code
		formatted = formatted.replace(/`([^`]+)`/g, '<code>$1</code>');
		
		// Bold
		formatted = formatted.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
		
		// Line breaks
		formatted = formatted.replace(/\n/g, '<br>');
		
		return formatted;
	}
	
	function escapeHtml(text) {
		const div = document.createElement('div');
		div.textContent = text;
		return div.innerHTML;
	}
	
	// Start streaming response
	async function startStreaming(text) {
		// Create message element
		const elements = createStreamingMessage();
		if (!elements) return null;
		
		streamingMessageEl = elements.messageEl;
		currentStream = { active: true };
		
		// Stream the text
		const finalText = await streamText(text, elements.contentEl);
		
		// Mark as complete
		streamingMessageEl.classList.remove('ai-message-streaming');
		currentStream = null;
		streamingMessageEl = null;
		
		return finalText;
	}
	
	// Stop streaming
	function stopStreaming() {
		if (currentStream) {
			currentStream.active = false;
			currentStream = null;
		}
		
		if (streamingMessageEl) {
			streamingMessageEl.classList.remove('ai-message-streaming');
			// Remove cursor
			const cursor = streamingMessageEl.querySelector('.ai-streaming-cursor');
			if (cursor) cursor.remove();
		}
	}
	
	// Expose globally
	window.aiStreaming = {
		start: startStreaming,
		stop: stopStreaming,
		isStreaming: () => !!currentStream
	};
	
	console.log('✨ AI Streaming loaded');
})();
