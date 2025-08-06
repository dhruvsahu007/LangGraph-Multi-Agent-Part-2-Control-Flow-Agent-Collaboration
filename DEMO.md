# Demo Instructions

## How to Demo the AI Assistant Extension

### Prerequisites
1. VS Code 1.74.0 or higher
2. Node.js installed
3. OpenAI API key

### Setup for Demo

1. **Open the Extension in Development Mode:**
   ```bash
   cd LangGraph-Multi-Agent-Part-1-Architecture-API-Setup
   code .
   ```

2. **Launch Extension:**
   - Press `F5` in VS Code
   - This opens a new "Extension Development Host" window

3. **Open the AI Assistant:**
   - In the new window, press `Ctrl+Shift+A`
   - Or use Command Palette: `Ctrl+Shift+P` → "AI Assistant: Open Chat"

### Demo Flow

#### 1. Welcome Experience
- Extension opens with welcome message
- Shows all available features
- Clean, modern UI similar to Cursor IDE

#### 2. API Key Configuration
- Click the ⚙️ button
- Enter OpenAI API key
- Key is securely stored

#### 3. Basic Conversation
Try these example prompts:

**Code Explanation:**
```
Can you explain what this Python function does?

def fibonacci(n):
    if n <= 1:
        return n
    return fibonacci(n-1) + fibonacci(n-2)
```

**Bug Fixing:**
```
I'm getting a TypeError in my JavaScript code. Can you help?

let numbers = [1, 2, 3, 4];
let doubled = numbers.map(num => num * 2);
console.log(doubled.push(10));
```

**Code Generation:**
```
Write a React component for a simple todo list with add and delete functionality
```

**Refactoring:**
```
How can I improve this code?

function calculateTotal(items) {
    var total = 0;
    for (var i = 0; i < items.length; i++) {
        if (items[i].price) {
            total = total + items[i].price;
        }
    }
    return total;
}
```

#### 4. State Management Demo
- Show conversation history persistence
- Multiple back-and-forth exchanges
- Context awareness in responses

#### 5. LangGraph Architecture Demo
- Explain the state flow: Input → Processing → LLM → Response
- Show how each node processes the conversation state
- Demonstrate error handling

### Key Features to Highlight

✅ **Professional UI/UX**
- VS Code native theming
- Typing indicators
- Markdown formatting
- Clean message bubbles

✅ **LangGraph State Management**
- Custom StateGraph implementation
- Node-based processing
- State persistence
- Context awareness

✅ **Intelligent Responses**
- Code-specific prompting
- Context-aware assistance
- Error handling
- Multiple conversation topics

✅ **VS Code Integration**
- Native extension architecture
- Keyboard shortcuts
- Command palette
- Secure settings storage

✅ **Developer Experience**
- TypeScript implementation
- Modular architecture
- Easy to extend
- Comprehensive documentation

### Demo Script

**Opening (30 seconds):**
"This is an AI Assistant extension for VS Code that mimics Cursor IDE's functionality. It uses LangGraph for intelligent conversation management."

**Setup (1 minute):**
"Let me show you how easy it is to get started. I'll press Ctrl+Shift+A to open the chat interface, configure my API key, and we're ready to go."

**Core Features (3-4 minutes):**
"Now I can ask for help with code explanation, bug fixing, refactoring, and generation. Notice how the assistant maintains context and provides code-specific responses."

**Architecture (1-2 minutes):**
"Behind the scenes, this uses a LangGraph-inspired state management system that processes each message through multiple nodes for intelligent responses."

**Closing (30 seconds):**
"This demonstrates Day 1 objectives complete - we have a functional AI assistant with LangGraph integration, secure API management, and a professional chat interface."

### Troubleshooting for Demo

- **Extension not loading:** Check VS Code version and restart
- **Chat not opening:** Ensure F5 launched correctly, try reloading window
- **API errors:** Verify API key is correct and has credits
- **No responses:** Check Developer Console for errors

### Success Metrics

By the end of the demo, viewers should see:
- ✅ Working chat interface
- ✅ LangGraph state management
- ✅ OpenAI integration
- ✅ Context-aware responses
- ✅ Professional UI/UX
- ✅ VS Code integration
