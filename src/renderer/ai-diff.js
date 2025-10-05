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
	
	// Create diff view UI (git-style unified diff)
	function createDiffView(original, suggested, filePath) {
		const diffContainer = document.createElement('div');
		diffContainer.className = 'ai-diff-container';
		
		// Generate unified diff
		const unifiedDiff = generateUnifiedDiff(original, suggested);
		
		diffContainer.innerHTML = `
			<div class="ai-diff-header">
				<div class="ai-diff-title">
					<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
						<path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/>
						<path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
					</svg>
					<span>Code Changes</span>
					<span class="ai-diff-file">${filePath ? filePath.split('/').pop() : 'Current File'}</span>
				</div>
				<div class="ai-diff-stats">
					<span class="ai-diff-stat-add">+${unifiedDiff.additions}</span>
					<span class="ai-diff-stat-remove">-${unifiedDiff.deletions}</span>
				</div>
				<button class="ai-diff-close" title="Dismiss">×</button>
			</div>
			<div class="ai-diff-unified">
				<div class="ai-diff-file-header">
					<span class="ai-diff-file-path">--- ${filePath || 'original'}</span>
					<span class="ai-diff-file-path">+++ ${filePath || 'modified'}</span>
				</div>
				<pre class="ai-diff-code">${unifiedDiff.html}</pre>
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
					Apply Changes
				</button>
			</div>
		`;
		
		return diffContainer;
	}
	
	// Generate unified diff (git-style)
	function generateUnifiedDiff(original, suggested) {
		const originalLines = original.split('\n');
		const suggestedLines = suggested.split('\n');
		
		let html = '';
		let additions = 0;
		let deletions = 0;
		
		// Simple line-by-line diff
		const maxLines = Math.max(originalLines.length, suggestedLines.length);
		let i = 0;
		
		while (i < maxLines) {
			const origLine = originalLines[i] || '';
			const suggLine = suggestedLines[i] || '';
			
			if (origLine === suggLine) {
				// Unchanged line
				html += `<div class="diff-line diff-context"><span class="diff-marker"> </span><span class="diff-content">${escapeHtml(origLine)}</span></div>\n`;
				i++;
			} else {
				// Changed line - show deletion then addition
				if (i < originalLines.length) {
					html += `<div class="diff-line diff-delete"><span class="diff-marker">-</span><span class="diff-content">${escapeHtml(origLine)}</span></div>\n`;
					deletions++;
				}
				if (i < suggestedLines.length) {
					html += `<div class="diff-line diff-add"><span class="diff-marker">+</span><span class="diff-content">${escapeHtml(suggLine)}</span></div>\n`;
					additions++;
				}
				i++;
			}
		}
		
		return { html, additions, deletions };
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
		
		// Show inline diff in Monaco editor
		showInlineEditorDiff(original, suggested);
	}
	
	// Show inline diff decorations in Monaco editor
	let editorDecorations = [];
	let editorZones = [];
	
	function showInlineEditorDiff(original, suggested) {
		// Get Monaco editor instance
		let editorInstance = window.editor;
		
		if (editorInstance && typeof editorInstance.getModel !== 'function') {
			if (window.monaco && window.monaco.editor) {
				const editors = window.monaco.editor.getEditors();
				if (editors && editors.length > 0) {
					editorInstance = editors[0];
				}
			}
		}
		
		if (!editorInstance || typeof editorInstance.getModel !== 'function') {
			console.log('[AI Diff] No editor available for inline diff');
			return;
		}
		
		const model = editorInstance.getModel();
		if (!model) return;
		
		console.log('[AI Diff] 📍 Showing inline diff in editor');
		
		// Calculate diff
		const originalLines = original.split('\n');
		const suggestedLines = suggested.split('\n');
		const decorations = [];
		
		// Build a simple diff
		const diff = computeSimpleDiff(originalLines, suggestedLines);
		
		// Group additions by line
		const additionsByLine = {};
		diff.forEach(change => {
			if (change.type === 'add') {
				if (!additionsByLine[change.afterLine]) {
					additionsByLine[change.afterLine] = [];
				}
				additionsByLine[change.afterLine].push(change.text);
			}
		});
		
		// Apply decorations and zones
		editorInstance.changeViewZones(function(changeAccessor) {
			// Clear old zones
			editorZones.forEach(zoneId => {
				try {
					changeAccessor.removeZone(zoneId);
				} catch (e) {
					console.log('[AI Diff] Error removing zone:', e);
				}
			});
			editorZones = [];
			
			diff.forEach(change => {
				if (change.type === 'delete') {
					// Mark line for deletion with strikethrough
					decorations.push({
						range: new window.monaco.Range(change.lineNumber, 1, change.lineNumber, 1),
						options: {
							isWholeLine: true,
							className: 'ai-diff-line-delete',
							glyphMarginClassName: 'ai-diff-glyph-delete',
							linesDecorationsClassName: 'ai-diff-line-decoration-delete'
						}
					});
					
					// Add inline decoration to show it's deleted
					decorations.push({
						range: new window.monaco.Range(change.lineNumber, 1, change.lineNumber, model.getLineMaxColumn(change.lineNumber)),
						options: {
							inlineClassName: 'ai-diff-inline-delete'
						}
					});
					
					// Add zone with additions if any
					const additions = additionsByLine[change.lineNumber];
					if (additions && additions.length > 0) {
						const domNode = document.createElement('div');
						domNode.className = 'ai-diff-zone';
						domNode.style.width = '100%';
						
						const linesHtml = additions.map(text => `
							<div class="ai-diff-zone-line">
								<span class="ai-diff-zone-marker">+</span>
								<span class="ai-diff-zone-text">${escapeHtml(text)}</span>
							</div>
						`).join('');
						
						domNode.innerHTML = `
							${linesHtml}
							<div class="ai-diff-zone-actions">
								<button class="ai-diff-zone-btn ai-diff-zone-accept" title="Apply changes" onclick="console.log('BUTTON CLICKED!'); return false;">
									<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
										<polyline points="20 6 9 17 4 12"/>
									</svg>
									Apply
								</button>
								<button class="ai-diff-zone-btn ai-diff-zone-reject" title="Reject changes" onclick="console.log('REJECT CLICKED!'); return false;">
									<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
										<line x1="18" y1="6" x2="6" y2="18"/>
										<line x1="6" y1="6" x2="18" y2="18"/>
									</svg>
									Reject
								</button>
							</div>
						`;
						
						console.log('[AI Diff] 📍 Adding zone after line', change.lineNumber, 'with', additions.length, 'lines');
						
						const zoneId = changeAccessor.addZone({
							afterLineNumber: change.lineNumber,
							heightInPx: additions.length * 24 + 40, // 24px per line + 40px for buttons
							domNode: domNode,
							suppressMouseDown: false
						});
						
						// Attach button handlers immediately
						const acceptBtn = domNode.querySelector('.ai-diff-zone-accept');
						const rejectBtn = domNode.querySelector('.ai-diff-zone-reject');
						
						console.log('[AI Diff] 🔘 Attaching handlers to buttons:', {
							acceptBtn: !!acceptBtn,
							rejectBtn: !!rejectBtn
						});
						
						if (acceptBtn) {
							acceptBtn.onclick = (e) => {
								e.preventDefault();
								e.stopPropagation();
								console.log('[AI Diff] 🟢 Accept clicked in zone!');
								acceptDiff();
							};
							console.log('[AI Diff] ✅ Accept button handler attached');
						}
						
						if (rejectBtn) {
							rejectBtn.onclick = (e) => {
								e.preventDefault();
								e.stopPropagation();
								console.log('[AI Diff] 🔴 Reject clicked in zone!');
								rejectDiff();
							};
							console.log('[AI Diff] ✅ Reject button handler attached');
						}
						
						console.log('[AI Diff] ✅ Zone added with ID:', zoneId);
						editorZones.push(zoneId);
						
						// Remove from map so we don't add it again
						delete additionsByLine[change.lineNumber];
					}
				}
			});
			
			// Add remaining additions (lines that were added without deletion)
			Object.keys(additionsByLine).forEach(afterLine => {
				const additions = additionsByLine[afterLine];
				if (additions && additions.length > 0) {
					const domNode = document.createElement('div');
					domNode.className = 'ai-diff-zone';
					domNode.style.width = '100%';
					
					const linesHtml = additions.map(text => `
						<div class="ai-diff-zone-line">
							<span class="ai-diff-zone-marker">+</span>
							<span class="ai-diff-zone-text">${escapeHtml(text)}</span>
						</div>
					`).join('');
					
					domNode.innerHTML = `
						${linesHtml}
						<div class="ai-diff-zone-actions">
							<button class="ai-diff-zone-btn ai-diff-zone-accept" title="Apply changes" onclick="console.log('BUTTON CLICKED!'); return false;">
								<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
									<polyline points="20 6 9 17 4 12"/>
								</svg>
								Apply
							</button>
							<button class="ai-diff-zone-btn ai-diff-zone-reject" title="Reject changes" onclick="console.log('REJECT CLICKED!'); return false;">
								<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
									<line x1="18" y1="6" x2="6" y2="18"/>
									<line x1="6" y1="6" x2="18" y2="18"/>
								</svg>
								Reject
							</button>
						</div>
					`;
					
					console.log('[AI Diff] 📍 Adding zone after line', afterLine, 'with', additions.length, 'lines');
					
					const zoneId = changeAccessor.addZone({
						afterLineNumber: parseInt(afterLine),
						heightInPx: additions.length * 24 + 40, // 24px per line + 40px for buttons
						domNode: domNode,
						suppressMouseDown: false
					});
					
					// Attach button handlers immediately
					const acceptBtn = domNode.querySelector('.ai-diff-zone-accept');
					const rejectBtn = domNode.querySelector('.ai-diff-zone-reject');
					
					console.log('[AI Diff] 🔘 Attaching handlers to buttons:', {
						acceptBtn: !!acceptBtn,
						rejectBtn: !!rejectBtn
					});
					
					if (acceptBtn) {
						acceptBtn.onclick = (e) => {
							e.preventDefault();
							e.stopPropagation();
							console.log('[AI Diff] 🟢 Accept clicked in zone!');
							acceptDiff();
						};
						console.log('[AI Diff] ✅ Accept button handler attached');
					}
					
					if (rejectBtn) {
						rejectBtn.onclick = (e) => {
							e.preventDefault();
							e.stopPropagation();
							console.log('[AI Diff] 🔴 Reject clicked in zone!');
							rejectDiff();
						};
						console.log('[AI Diff] ✅ Reject button handler attached');
					}
					
					console.log('[AI Diff] ✅ Zone added with ID:', zoneId);
					editorZones.push(zoneId);
				}
			});
		});
		
		// Apply decorations
		editorDecorations = editorInstance.deltaDecorations(editorDecorations, decorations);
		
		console.log('[AI Diff] ✅ Added', decorations.length, 'decorations and', editorZones.length, 'zones');
	}
	
	// Compute simple line-by-line diff
	function computeSimpleDiff(originalLines, suggestedLines) {
		const changes = [];
		const maxLines = Math.max(originalLines.length, suggestedLines.length);
		let lineNumber = 1;
		let addIndex = 0;
		
		for (let i = 0; i < maxLines; i++) {
			const origLine = originalLines[i];
			const suggLine = suggestedLines[i];
			
			if (origLine === suggLine) {
				// No change
				lineNumber++;
			} else {
				// Line changed
				if (origLine !== undefined && suggLine !== undefined) {
					// Modified line - mark as delete and add
					changes.push({
						type: 'delete',
						lineNumber: lineNumber,
						text: origLine
					});
					changes.push({
						type: 'add',
						afterLine: lineNumber,
						text: suggLine,
						index: addIndex++
					});
					lineNumber++;
				} else if (origLine !== undefined) {
					// Line deleted
					changes.push({
						type: 'delete',
						lineNumber: lineNumber,
						text: origLine
					});
					lineNumber++;
				} else if (suggLine !== undefined) {
					// Line added (after previous line)
					changes.push({
						type: 'add',
						afterLine: lineNumber - 1,
						text: suggLine,
						index: addIndex++
					});
				}
			}
		}
		
		return changes;
	}
	
	// Clear inline editor diff
	function clearInlineEditorDiff() {
		let editorInstance = window.editor;
		
		if (editorInstance && typeof editorInstance.getModel !== 'function') {
			if (window.monaco && window.monaco.editor) {
				const editors = window.monaco.editor.getEditors();
				if (editors && editors.length > 0) {
					editorInstance = editors[0];
				}
			}
		}
		
		if (editorInstance && typeof editorInstance.deltaDecorations === 'function') {
			// Clear decorations
			editorInstance.deltaDecorations(editorDecorations, []);
			editorDecorations = [];
			
			// Remove zones
			if (editorZones.length > 0) {
				editorInstance.changeViewZones(function(changeAccessor) {
					editorZones.forEach(zoneId => {
						changeAccessor.removeZone(zoneId);
					});
				});
				editorZones = [];
			}
			
			console.log('[AI Diff] 🧹 Cleared inline diff');
		}
	}
	
	// Accept the suggestion
	async function acceptDiff() {
		if (!currentDiff || !suggestedContent) return;
		
		console.log('[AI Diff] 🔄 Applying suggestion...');
		
		// Get Monaco editor instance
		let editorInstance = window.editor;
		
		// Try to find Monaco editor if window.editor doesn't work
		if (editorInstance && typeof editorInstance.getModel !== 'function') {
			if (window.monaco && window.monaco.editor) {
				const editors = window.monaco.editor.getEditors();
				if (editors && editors.length > 0) {
					editorInstance = editors[0];
					console.log('[AI Diff] 📝 Using Monaco editor from getEditors()');
				}
			}
		}
		
		if (editorInstance && typeof editorInstance.getModel === 'function') {
			try {
				const model = editorInstance.getModel();
				if (model) {
					// Get current selection
					const selection = editorInstance.getSelection();
					
					if (selection && !selection.isEmpty()) {
						// Replace selection
						console.log('[AI Diff] ✏️ Replacing selection');
						editorInstance.executeEdits('ai-suggestion', [{
							range: selection,
							text: suggestedContent
						}]);
					} else {
						// Replace entire content
						console.log('[AI Diff] 📄 Replacing entire content');
						model.setValue(suggestedContent);
					}
					
					// Mark file as dirty
					if (window.activeTabPath) {
						console.log('[AI Diff] 💾 Marking file as dirty:', window.activeTabPath);
						if (window.markDirty) {
							window.markDirty(window.activeTabPath, true);
						}
						// Also try to trigger save indicator
						if (window.updateTabDirtyState) {
							window.updateTabDirtyState(window.activeTabPath, true);
						}
					}
					
					// Show success feedback
					showDiffFeedback('accepted');
					console.log('[AI Diff] ✅ Suggestion applied successfully');
				} else {
					console.error('[AI Diff] ❌ No model found');
					showDiffFeedback('error');
				}
			} catch (e) {
				console.error('[AI Diff] ❌ Error applying suggestion:', e);
				showDiffFeedback('error');
			}
		} else {
			console.error('[AI Diff] ❌ No valid editor instance found');
			console.log('[AI Diff] 🔍 window.editor:', window.editor);
			console.log('[AI Diff] 🔍 window.monaco:', !!window.monaco);
			showDiffFeedback('error');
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
		
		// Clear inline editor diff
		clearInlineEditorDiff();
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
