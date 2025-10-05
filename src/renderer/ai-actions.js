// ===== AI CODE ACTIONS MENU =====
(function() {
	let actionsMenu = null;
	
	// Quick AI actions
	const quickActions = [
		{
			id: 'explain',
			label: '💡 Explain Code',
			icon: '💡',
			prompt: 'Explain what this code does in simple terms:'
		},
		{
			id: 'improve',
			label: '⚡ Improve Code',
			icon: '⚡',
			prompt: 'Improve this code for better performance and readability:'
		},
		{
			id: 'fix',
			label: '🐛 Find & Fix Bugs',
			icon: '🐛',
			prompt: 'Find potential bugs in this code and suggest fixes:'
		},
		{
			id: 'refactor',
			label: '🔄 Refactor',
			icon: '🔄',
			prompt: 'Refactor this code following best practices:'
		},
		{
			id: 'document',
			label: '📝 Add Documentation',
			icon: '📝',
			prompt: 'Add comprehensive documentation/comments to this code:'
		},
		{
			id: 'tests',
			label: '🧪 Generate Tests',
			icon: '🧪',
			prompt: 'Generate unit tests for this code:'
		},
		{
			id: 'typescript',
			label: '📘 Convert to TypeScript',
			icon: '📘',
			prompt: 'Convert this JavaScript code to TypeScript with proper types:'
		},
		{
			id: 'simplify',
			label: '🎯 Simplify',
			icon: '🎯',
			prompt: 'Simplify this code while maintaining functionality:'
		}
	];
	
	// Show actions menu at cursor position
	function showActionsMenu(x, y, selectedText) {
		hideActionsMenu();
		
		actionsMenu = document.createElement('div');
		actionsMenu.className = 'ai-actions-menu';
		actionsMenu.style.left = x + 'px';
		actionsMenu.style.top = y + 'px';
		
		const header = document.createElement('div');
		header.className = 'ai-actions-header';
		header.innerHTML = `
			<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
				<path d="M12 2L2 7l10 5 10-5-10-5z"/>
				<path d="M2 17l10 5 10-5"/>
				<path d="M2 12l10 5 10-5"/>
			</svg>
			<span>AI Actions</span>
		`;
		actionsMenu.appendChild(header);
		
		const list = document.createElement('div');
		list.className = 'ai-actions-list';
		
		quickActions.forEach(action => {
			const item = document.createElement('button');
			item.className = 'ai-actions-item';
			item.innerHTML = `
				<span class="ai-actions-icon">${action.icon}</span>
				<span class="ai-actions-label">${action.label.replace(action.icon + ' ', '')}</span>
			`;
			item.addEventListener('click', () => {
				executeAction(action, selectedText);
				hideActionsMenu();
			});
			list.appendChild(item);
		});
		
		actionsMenu.appendChild(list);
		document.body.appendChild(actionsMenu);
		
		// Animate in
		setTimeout(() => actionsMenu.classList.add('show'), 10);
		
		// Close on click outside
		setTimeout(() => {
			document.addEventListener('click', handleClickOutside);
		}, 100);
	}
	
	function handleClickOutside(e) {
		if (actionsMenu && !actionsMenu.contains(e.target)) {
			hideActionsMenu();
		}
	}
	
	function hideActionsMenu() {
		if (actionsMenu) {
			actionsMenu.classList.remove('show');
			setTimeout(() => {
				actionsMenu?.remove();
				actionsMenu = null;
			}, 200);
			document.removeEventListener('click', handleClickOutside);
		}
	}
	
	async function executeAction(action, selectedText) {
		// Open AI chat if not open
		if (!document.getElementById('aiChatPanel') || 
		    document.getElementById('aiChatPanel').classList.contains('hidden')) {
			window.toggleAiChat?.();
		}
		
		// Wait for chat to open
		await new Promise(resolve => setTimeout(resolve, 400));
		
		// Set the prompt in input
		const input = document.getElementById('aiChatInput');
		if (input) {
			input.value = action.prompt;
			input.focus();
			
			// Auto-attach context
			if (window.activeTabPath) {
				setTimeout(() => {
					const attachBtn = document.getElementById('aiAttachContext');
					attachBtn?.click();
				}, 100);
			}
			
			// Auto-send after a moment
			setTimeout(() => {
				const sendBtn = document.getElementById('aiSendMessage');
				sendBtn?.click();
			}, 500);
		}
	}
	
	// Add context menu integration
	function addEditorContextMenu() {
		if (!window.editor) return;
		
		window.editor.addAction({
			id: 'ai.quickActions',
			label: '✨ AI Actions...',
			keybindings: [
				monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.KeyA
			],
			contextMenuGroupId: 'ai',
			contextMenuOrder: 0,
			run: (editor) => {
				const selection = editor.getSelection();
				const model = editor.getModel();
				
				if (selection && model) {
					const selectedText = model.getValueInRange(selection);
					
					if (selectedText) {
						// Get cursor position
						const position = editor.getPosition();
						const coords = editor.getScrolledVisiblePosition(position);
						const editorDom = editor.getDomNode();
						const rect = editorDom.getBoundingClientRect();
						
						showActionsMenu(
							rect.left + (coords?.left || 0),
							rect.top + (coords?.top || 0) + 20,
							selectedText
						);
					}
				}
			}
		});
	}
	
	// Initialize when editor is ready
	if (window.editor) {
		addEditorContextMenu();
	} else {
		// Wait for editor
		const checkEditor = setInterval(() => {
			if (window.editor) {
				clearInterval(checkEditor);
				addEditorContextMenu();
			}
		}, 500);
	}
	
	// Expose globally
	window.aiActions = {
		show: showActionsMenu,
		hide: hideActionsMenu,
		actions: quickActions
	};
	
	console.log('✨ AI Actions Menu loaded (Ctrl+Shift+A)');
})();
