// ===== AI MULTI-FILE CONTEXT =====
(function() {
	let attachedFiles = [];
	
	// Attach current file
	async function attachFile(filePath, content, language, selection = null) {
		// Check if already attached
		const existing = attachedFiles.find(f => f.file === filePath);
		if (existing) {
			existing.content = content;
			existing.selection = selection;
			existing.language = language;
		} else {
			attachedFiles.push({
				file: filePath,
				content: content,
				selection: selection,
				language: language
			});
		}
		
		console.log('[AI Multi-File] 📎 Attached:', filePath, {
			contentLength: content?.length || 0,
			hasSelection: !!selection,
			totalFiles: attachedFiles.length
		});
		
		renderAttachedFiles();
		return attachedFiles.length;
	}
	
	// Remove file
	function removeFile(index) {
		if (index >= 0 && index < attachedFiles.length) {
			const removed = attachedFiles.splice(index, 1)[0];
			console.log('[AI Multi-File] ❌ Removed:', removed.file);
			renderAttachedFiles();
		}
	}
	
	// Clear all
	function clearAll() {
		attachedFiles = [];
		console.log('[AI Multi-File] 🗑️ Cleared all files');
		renderAttachedFiles();
	}
	
	// Get all attached files
	function getAttachedFiles() {
		return [...attachedFiles];
	}
	
	// Render attached files UI
	function renderAttachedFiles() {
		const contextInfo = document.getElementById('aiContextInfo');
		if (!contextInfo) return;
		
		if (attachedFiles.length === 0) {
			contextInfo.classList.remove('visible');
			contextInfo.innerHTML = `
				<span class="ai-context-file"></span>
				<button class="ai-context-clear">×</button>
			`;
			return;
		}
		
		contextInfo.classList.add('visible');
		
		// Build files list
		const filesHtml = attachedFiles.map((file, index) => {
			const fileName = file.file.split('/').pop();
			const lineCount = file.selection 
				? file.selection.split('\n').length 
				: file.content ? file.content.split('\n').length : 0;
			const type = file.selection ? 'selected' : 'full';
			
			return `
				<div class="ai-context-file-chip" data-index="${index}">
					<span class="ai-context-file-icon">📎</span>
					<span class="ai-context-file-name" title="${file.file}">${fileName}</span>
					<span class="ai-context-file-lines">${lineCount}L</span>
					${file.selection ? '<span class="ai-context-file-badge">sel</span>' : ''}
					<button class="ai-context-file-remove" data-index="${index}" title="Remove">×</button>
				</div>
			`;
		}).join('');
		
		contextInfo.innerHTML = `
			<div class="ai-context-files-container">
				${filesHtml}
			</div>
			<button class="ai-context-clear-all" title="Clear all">Clear All</button>
		`;
		
		// Add event listeners
		contextInfo.querySelectorAll('.ai-context-file-remove').forEach(btn => {
			btn.addEventListener('click', (e) => {
				e.stopPropagation();
				const index = parseInt(btn.dataset.index);
				removeFile(index);
			});
		});
		
		const clearAllBtn = contextInfo.querySelector('.ai-context-clear-all');
		if (clearAllBtn) {
			clearAllBtn.addEventListener('click', clearAll);
		}
	}
	
	// Build context string for AI
	function buildContextString() {
		if (attachedFiles.length === 0) return '';
		
		let contextStr = `\n\n=== Attached Files (${attachedFiles.length}) ===\n\n`;
		
		attachedFiles.forEach((file, index) => {
			const fileName = file.file.split('/').pop();
			const content = file.selection || file.content || '';
			const type = file.selection ? 'Selection' : 'Full File';
			
			contextStr += `--- File ${index + 1}: ${fileName} (${type}) ---\n`;
			contextStr += `Path: ${file.file}\n`;
			contextStr += `Language: ${file.language}\n`;
			contextStr += `\n\`\`\`${file.language}\n${content}\n\`\`\`\n\n`;
		});
		
		return contextStr;
	}
	
	// Expose globally
	window.aiMultiFile = {
		attach: attachFile,
		remove: removeFile,
		clear: clearAll,
		getAll: getAttachedFiles,
		buildContext: buildContextString,
		count: () => attachedFiles.length
	};
	
	console.log('✨ AI Multi-File Context loaded');
})();
