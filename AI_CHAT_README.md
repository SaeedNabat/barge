# 🤖 AI Chat Panel

A Cursor/Windsurf-style AI assistant integrated into Barge Editor.

## ✨ Features

### 💬 **Chat Interface**
- Beautiful slide-in panel on the right side
- Real-time conversation with AI
- Markdown-style formatting (code blocks, bold, inline code)
- Typing indicator with animated dots
- Message history preserved during session

### 🎯 **Quick Suggestions**
- 💡 Explain this code
- 🐛 Find bugs
- ⚡ Optimize code
- 📝 Add comments

### 📎 **Context Awareness**
- Attach current file to conversation
- Include code selection in prompts
- Language detection
- File path context

### ⌨️ **Keyboard Shortcuts**
- `Ctrl+L` - Toggle AI chat panel
- `Ctrl+Enter` - Send message
- Auto-resize textarea (up to 200px)

### 🎨 **UI Features**
- Smooth slide-in/out animation
- Glass morphism design
- Dark/Light theme support
- Scrollable message history
- Avatar icons for user/AI
- Syntax highlighted code blocks

## 🔧 Setup

### 1. **Configure API Key**

Currently, you need to set your API key in localStorage:

```javascript
// Open DevTools Console and run:
localStorage.setItem('ai_api_key', 'your-api-key-here');
localStorage.setItem('ai_provider', 'openai'); // or 'anthropic'
localStorage.setItem('ai_model', 'gpt-4'); // or 'gpt-3.5-turbo', 'claude-3-opus', etc.
```

### 2. **Supported Providers**

- **OpenAI** (GPT-4, GPT-3.5-turbo)
- **Anthropic** (Claude) - Coming soon
- **Custom endpoints** - Extensible

### 3. **API Configuration**

The AI chat uses the following settings:
- Temperature: 0.7
- Max tokens: 2000
- System prompt: "You are a helpful coding assistant..."

## 📖 Usage

### **Open AI Chat**
1. Press `Ctrl+L` or
2. Click `View → Toggle AI Chat` in menu

### **Send a Message**
1. Type your question in the input field
2. Press `Ctrl+Enter` or click send button

### **Attach Context**
1. Open a file in the editor
2. Click the 📎 attach button
3. Your message will include file path and language

### **Use Code Selection**
1. Select code in the editor
2. Attach context
3. AI will see your selected code

### **Clear Chat**
Click the trash icon in the header to start fresh

## 🎯 Example Prompts

```
"Explain what this function does"
"Find potential bugs in this code"
"How can I optimize this algorithm?"
"Add JSDoc comments to this function"
"Convert this to TypeScript"
"Write unit tests for this code"
"Refactor this to use async/await"
```

## 🔐 Security

- API keys stored in localStorage (not secure for production)
- CSP allows OpenAI and Anthropic domains
- No data sent to backend (direct API calls)

**⚠️ For production:**
- Implement secure key storage
- Use backend proxy for API calls
- Add rate limiting
- Implement user authentication

## 🎨 Customization

### **Change Position**
Edit `styles.css`:
```css
.ai-chat-panel {
  right: 0; /* Change to left: 0 for left side */
  width: 400px; /* Adjust width */
}
```

### **Change Colors**
Modify gradient colors in `styles.css`:
```css
.ai-chat-panel {
  background: linear-gradient(...); /* Your colors */
}
```

### **Add Custom Suggestions**
Edit `ai-chat.js`:
```javascript
<button class="ai-suggestion" data-prompt="Your prompt">
  🎯 Your Label
</button>
```

## 🚀 Future Enhancements

- [ ] Settings modal for API configuration
- [ ] Multiple AI provider support
- [ ] Chat history persistence
- [ ] Export conversations
- [ ] Code diff suggestions
- [ ] Inline code edits
- [ ] Voice input
- [ ] Multi-file context
- [ ] RAG with codebase
- [ ] Custom system prompts
- [ ] Token usage tracking
- [ ] Cost estimation

## 📝 API Integration

### **OpenAI Example**
```javascript
const response = await fetch('https://api.openai.com/v1/chat/completions', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${apiKey}`
  },
  body: JSON.stringify({
    model: 'gpt-4',
    messages: [...chatHistory, { role: 'user', content: prompt }],
    temperature: 0.7,
    max_tokens: 2000
  })
});
```

### **Custom Provider**
Extend `callAiApi()` function in `ai-chat.js`:
```javascript
if (apiProvider === 'custom') {
  // Your custom API logic
}
```

## 🐛 Troubleshooting

### **"API key not configured"**
Set your API key in localStorage (see Setup section)

### **"API error: 401"**
Invalid API key - check your key is correct

### **"API error: 429"**
Rate limit exceeded - wait and try again

### **Panel not showing**
- Check console for errors
- Ensure `ai-chat.js` is loaded
- Try `Ctrl+L` to toggle

### **No response from AI**
- Check API key is set
- Check internet connection
- Check console for errors
- Verify CSP allows API domain

## 💡 Tips

1. **Be specific** - Clear prompts get better responses
2. **Use context** - Attach files for better understanding
3. **Iterate** - Refine based on AI responses
4. **Copy code** - Use code blocks for easy copying
5. **Clear chat** - Start fresh for new topics

## 📚 Resources

- [OpenAI API Docs](https://platform.openai.com/docs)
- [Anthropic API Docs](https://docs.anthropic.com)
- [Monaco Editor](https://microsoft.github.io/monaco-editor/)

---

**Built with ❤️ for Barge Editor**
