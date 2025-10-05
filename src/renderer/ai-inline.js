// ===== AI INLINE EDITING =====
(function() {
	let inlineWidget = null;
	let currentDecoration = null;
	
	// Show inline AI suggestion in editor
	function showInlineSuggestion(range, suggestion, originalText) {
		if (!window.editor) return;
		
		// Remove existing widget
		hideInlineSuggestion();
		
		// Create decoration for the range
		currentDecoration = window.editor.deltaDecorations([], [{
			range: range,
			options: {
				className: 'ai-inline-highlight',
				isWholeLine: false
			}
		}]);
		
		// Create inline widget
		const domNode = document.createElement('div');
		domNode.className = 'ai-inline-widget';
		domNode.innerHTML = `
			<div class="ai-inline-header">
				<span class="ai-inline-label">
					<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
						<path d="M12 2L2 7l10 5 10-5-10-5z"/>
						<path d="M2 17l10 5 10-5"/>
						<path d="M2 12l10 5 10-5"/>
					</svg>
					AI Suggestion
				</span>
				<button class="ai-inline-close" title="Dismiss (Esc)">×</button>
			</div>
			<div class="ai-inline-content">
				<pre><code>${escapeHtml(suggestion)}</code></pre>
			</div>
			<div class="ai-inline-actions">
				<button class="ai-inline-btn ai-inline-reject">
					<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
						<line x1="18" y1="6" x2="6" y2="18"/>
						<line x1="6" y1="6" x2="18" y2="18"/>
					</svg>
					Reject
				</button>
				<button class="ai-inline-btn ai-inline-accept">
					<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
						<polyline points="20 6 9 17 4 12"/>
					</svg>
					Accept (Tab)
				</button>
			</div>
		`;
		
		// Position widget below the selection
		inlineWidget = {
			domNode: domNode,
			getId: () => 'ai.inline.widget',
			getDomNode: () => domNode,
			getPosition: () => ({
				position: { lineNumber: range.endLineNumber, column: 1 },
				preference: [2] // Below
			})
		};
		
		window.editor.addContentWidget(inlineWidget);
		
		// Attach events
		domNode.querySelector('.ai-inline-close').addEventListener('click', hideInlineSuggestion);
		domNode.querySelector('.ai-inline-reject').addEventListener('click', hideInlineSuggestion);
		domNode.querySelector('.ai-inline-accept').addEventListener('click', () => {
			acceptInlineSuggestion(range, suggestion);
		});
		
		// Keyboard shortcuts
		const disposable = window.editor.onKeyDown((e) => {
			if (e.keyCode === 9) { // Tab
				e.preventDefault();
				acceptInlineSuggestion(range, suggestion);
				disposable.dispose();
			} else if (e.keyCode === 9 || e.keyCode === 1) { // Esc
				e.preventDefault();
				hideInlineSuggestion();
				disposable.dispose();
			}
		});
	}
	
	function acceptInlineSuggestion(range, suggestion) {
		if (!window.editor) return;
		
		window.editor.executeEdits('ai-inline', [{
			range: range,
			text: suggestion
		}]);
		
		// Mark as dirty
		if (window.activeTabPath && window.markDirty) {
			window.markDirty(window.activeTabPath, true);
		}
		
		hideInlineSuggestion();
		
		// Show success feedback
		showInlineFeedback('✓ Applied');
	}
	
	function hideInlineSuggestion() {
		if (inlineWidget && window.editor) {
			window.editor.removeContentWidget(inlineWidget);
			inlineWidget = null;
		}
		
		if (currentDecoration && window.editor) {
			window.editor.deltaDecorations(currentDecoration, []);
			currentDecoration = null;
		}
	}
	
	function showInlineFeedback(message) {
		const feedback = document.createElement('div');
		feedback.className = 'ai-inline-feedback';
		feedback.textContent = message;
		document.body.appendChild(feedback);
		
		setTimeout(() => feedback.classList.add('show'), 10);
		setTimeout(() => {
			feedback.classList.remove('show');
			setTimeout(() => feedback.remove(), 300);
		}, 2000);
	}
	
	function escapeHtml(text) {
		const div = document.createElement('div');
		div.textContent = text;
		return div.innerHTML;
	}
	
	// Expose globally
	window.aiInline = {
		show: showInlineSuggestion,
		hide: hideInlineSuggestion
	};
	
	console.log('✨ AI Inline Editing loaded');
})();
