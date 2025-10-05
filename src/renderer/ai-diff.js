// ===== AI CODE DIFF & SUGGESTIONS =====
(function() {
	let currentDiff = null;
	let originalContent = null;
	let suggestedContent = null;
	let affectedFilePath = null;
	
	// Extract code blocks from AI response
	function extractCodeBlocks(message) {
		const codeBlockRegex = /```(\w+)?\n([\s\S]*?)```/g;
		const blocks = [];
		let match;
		
		while ((match = codeBlockRegex.exec(message)) !== null) {
			blocks.push({
				language: match[1] || 'text',
				code: match[2].trim()
			});
		}
		
		return blocks;
	}
	
	// Detect if AI response contains code suggestions
	function detectCodeSuggestion(aiResponse, context) {
		const codeBlocks = extractCodeBlocks(aiResponse);
		
		if (codeBlocks.length === 0) return null;
		
		// Check if response indicates a code change/suggestion
		const suggestionKeywords = [
			'here', 'change', 'replace', 'update', 'modify', 'fix',
			'should be', 'try this', 'use this', 'instead',
			'corrected', 'improved', 'optimized', 'refactored'
		];
		
		const lowerResponse = aiResponse.toLowerCase();
		const hasSuggestionKeyword = suggestionKeywords.some(kw => lowerResponse.includes(kw));
		
		if (hasSuggestionKeyword && codeBlocks.length > 0) {
			// Use the first substantial code block as suggestion
			const mainBlock = codeBlocks.find(b => b.code.length > 20) || codeBlocks[0];
			
			return {
				suggested: mainBlock.code,
				language: mainBlock.language,
				filePath: context.file,
				hasContext: !!(context.selection || context.content)
			};
		}
		
		return null;
	}
	
	// Create diff view UI
	function createDiffView(original, suggested, filePath) {
		const diffContainer = document.createElement('div');
		diffContainer.className = 'ai-diff-container';
		diffContainer.innerHTML = `
			<div class="ai-diff-header">
				<div class="ai-diff-title">
					<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
						<path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/>
						<path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
					</svg>
					<span>Code Suggestion</span>
					<span class="ai-diff-file">${filePath ? filePath.split('/').pop() : 'Current File'}</span>
				</div>
				<button class="ai-diff-close" title="Dismiss">×</button>
			</div>
			<div class="ai-diff-content">
				<div class="ai-diff-side ai-diff-original">
					<div class="ai-diff-label">
						<span>Original</span>
						<span class="ai-diff-lines">${original.split('\n').length} lines</span>
					</div>
					<pre><code class="ai-diff-code">${escapeHtml(original)}</code></pre>
				</div>
				<div class="ai-diff-divider">
					<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
						<polyline points="9 18 15 12 9 6"/>
					</svg>
				</div>
				<div class="ai-diff-side ai-diff-suggested">
					<div class="ai-diff-label">
						<span>Suggested</span>
						<span class="ai-diff-lines">${suggested.split('\n').length} lines</span>
					</div>
					<pre><code class="ai-diff-code">${escapeHtml(suggested)}</code></pre>
				</div>
			</div>
			<div class="ai-diff-actions">
				<button class="ai-diff-btn ai-diff-reject">
					<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
						<line x1="18" y1="6" x2="6" y2="18"/>
						<line x1="6" y1="6" x2="18" y2="18"/>
					</svg>
					Reject
				</button>
				<button class="ai-diff-btn ai-diff-accept">
					<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
						<polyline points="20 6 9 17 4 12"/>
					</svg>
					Accept & Apply
				</button>
			</div>
		`;
		
		// Highlight differences
		highlightDifferences(diffContainer, original, suggested);
		
		return diffContainer;
	}
	
	// Highlight line-by-line differences
	function highlightDifferences(container, original, suggested) {
		const originalLines = original.split('\n');
		const suggestedLines = suggested.split('\n');
		
		const originalCode = container.querySelector('.ai-diff-original code');
		const suggestedCode = container.querySelector('.ai-diff-suggested code');
		
		// Simple line-by-line diff
		let originalHtml = '';
		let suggestedHtml = '';
		
		const maxLines = Math.max(originalLines.length, suggestedLines.length);
		
		for (let i = 0; i < maxLines; i++) {
			const origLine = originalLines[i] || '';
			const suggLine = suggestedLines[i] || '';
			
			if (origLine !== suggLine) {
				if (origLine) {
					originalHtml += `<span class="diff-line diff-removed">${escapeHtml(origLine)}\n</span>`;
				}
				if (suggLine) {
					suggestedHtml += `<span class="diff-line diff-added">${escapeHtml(suggLine)}\n</span>`;
				}
			} else {
				originalHtml += `<span class="diff-line">${escapeHtml(origLine)}\n</span>`;
				suggestedHtml += `<span class="diff-line">${escapeHtml(suggLine)}\n</span>`;
			}
		}
		
		originalCode.innerHTML = originalHtml;
		suggestedCode.innerHTML = suggestedHtml;
	}
	
	function escapeHtml(text) {
		const div = document.createElement('div');
		div.textContent = text;
		return div.innerHTML;
	}
	
	// Show diff in AI chat
	function showDiffInChat(original, suggested, filePath) {
		const messagesContainer = document.getElementById('aiChatMessages');
		if (!messagesContainer) return;
		
		// Store current diff
		originalContent = original;
		suggestedContent = suggested;
		affectedFilePath = filePath;
		
		// Create diff view
		const diffView = createDiffView(original, suggested, filePath);
		currentDiff = diffView;
		
		// Add to chat
		messagesContainer.appendChild(diffView);
		messagesContainer.scrollTop = messagesContainer.scrollHeight;
		
		// Attach event listeners
		const closeBtn = diffView.querySelector('.ai-diff-close');
		const rejectBtn = diffView.querySelector('.ai-diff-reject');
		const acceptBtn = diffView.querySelector('.ai-diff-accept');
		
		closeBtn.addEventListener('click', () => dismissDiff());
		rejectBtn.addEventListener('click', () => rejectDiff());
		acceptBtn.addEventListener('click', () => acceptDiff());
	}
	
	// Accept the suggestion
	async function acceptDiff() {
		if (!currentDiff || !suggestedContent) return;
		
		// Apply to editor
		if (window.editor) {
			try {
				const model = window.editor.getModel();
				if (model) {
					// If we have a selection, replace it
					const selection = window.editor.getSelection();
					if (selection && !selection.isEmpty()) {
						window.editor.executeEdits('ai-suggestion', [{
							range: selection,
							text: suggestedContent
						}]);
					} else {
						// Replace entire content
						model.setValue(suggestedContent);
					}
					
					// Mark as dirty
					if (window.activeTabPath) {
						const markDirty = window.markDirty || function() {};
						markDirty(window.activeTabPath, true);
					}
					
					// Show success feedback
					showDiffFeedback('accepted');
				}
			} catch (e) {
				console.error('[AI Diff] Error applying suggestion:', e);
				showDiffFeedback('error');
			}
		}
		
		// Remove diff view
		setTimeout(() => dismissDiff(), 1000);
	}
	
	// Reject the suggestion
	function rejectDiff() {
		if (!currentDiff) return;
		
		showDiffFeedback('rejected');
		setTimeout(() => dismissDiff(), 800);
	}
	
	// Dismiss diff view
	function dismissDiff() {
		if (currentDiff) {
			currentDiff.style.animation = 'diffSlideOut 0.3s ease-out';
			setTimeout(() => {
				currentDiff.remove();
				currentDiff = null;
				originalContent = null;
				suggestedContent = null;
				affectedFilePath = null;
			}, 300);
		}
	}
	
	// Show feedback animation
	function showDiffFeedback(type) {
		if (!currentDiff) return;
		
		const actions = currentDiff.querySelector('.ai-diff-actions');
		const feedback = document.createElement('div');
		feedback.className = `ai-diff-feedback ai-diff-feedback-${type}`;
		
		const messages = {
			accepted: '✓ Applied successfully',
			rejected: '✗ Rejected',
			error: '⚠ Error applying changes'
		};
		
		feedback.textContent = messages[type] || messages.error;
		actions.appendChild(feedback);
		
		setTimeout(() => feedback.remove(), 2000);
	}
	
	// Hook into AI chat to detect and show diffs
	function hookAiChatResponse(originalAddMessage) {
		return function(role, content) {
			// Call original function
			originalAddMessage.call(this, role, content);
			
			// If it's an AI response, check for code suggestions
			if (role === 'ai') {
				const context = getCurrentContext();
				const suggestion = detectCodeSuggestion(content, context);
				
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
							showDiffInChat(original, suggestion.suggested, suggestion.filePath);
						}, 500);
					}
				}
			}
		};
	}
	
	function getCurrentContext() {
		if (window.getCurrentAiContext) {
			return window.getCurrentAiContext();
		}
		return { file: null, selection: null, content: null };
	}
	
	// Expose globally
	window.aiDiff = {
		showDiff: showDiffInChat,
		detectSuggestion: detectCodeSuggestion,
		hookResponse: hookAiChatResponse
	};
	
	console.log('✨ AI Diff & Suggestions loaded');
})();
