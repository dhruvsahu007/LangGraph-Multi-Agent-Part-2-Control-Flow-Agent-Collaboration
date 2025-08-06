# AI Assistant VS Code Extension - Cursor IDE Clone

An intelligent VS Code extension that mimics Cursor IDE's AI assistant functionality using LangGraph for agent orchestration and state management.

## Features

- 🤖 **Intelligent Chat Interface** - Clean, modern chat UI similar to Cursor IDE
- 🔄 **LangGraph Agent Orchestration** - Structured state management and conversation flow
- 💬 **Bi-directional Communication** - Real-time messaging between extension and webview
- 🔧 **Code Assistance** - Help with code explanation, debugging, refactoring, and generation
- 🎨 **VS Code Integration** - Native VS Code theming and seamless integration
- 🔐 **Secure API Key Management** - Safe storage of OpenAI API keys
- 📝 **Conversation History** - Persistent chat history and context awareness

## Day 1 Implementation Status ✅

### ✅ Project Setup
- [x] VS Code extension structure initialized
- [x] TypeScript configuration with proper build tools
- [x] Package.json with all required dependencies

### ✅ Chat Interface
- [x] Webview panel for chat interface
- [x] Bi-directional communication between extension and webview
- [x] Clean UI with message history and input field
- [x] Typing indicators and real-time updates
- [x] Markdown support for formatted responses

### ✅ LangGraph Integration
- [x] Custom StateGraph implementation
- [x] Linear graph structure: Input → Processing → LLM → Response
- [x] State management for conversation flow
- [x] Node-based processing architecture

### ✅ Message Handling
- [x] Message passing between extension and webview
- [x] Error handling and validation
- [x] Conversation context management

### ✅ LLM Integration
- [x] OpenAI API integration
- [x] Secure API key management using VS Code configuration
- [x] Prompt engineering for code-related responses

### ✅ Basic Echo Agent
- [x] Responds to user messages
- [x] Maintains conversation context
- [x] Displays typing indicators
- [x] Welcome message functionality

### ✅ State Management
- [x] Custom StateGraph implementation (LangGraph-inspired)
- [x] Conversation history persistence
- [x] State transitions and updates

## Installation

### Prerequisites
- VS Code 1.74.0 or higher
- Node.js 16.x or higher
- OpenAI API key

### Setup Instructions

1. **Clone the repository:**
   ```bash
   git clone https://github.com/dhruvsahu007/LangGraph-Multi-Agent-Part-1-Architecture-API-Setup.git
   cd LangGraph-Multi-Agent-Part-1-Architecture-API-Setup
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Compile the extension:**
   ```bash
   npm run compile
   ```

4. **Open in VS Code:**
   ```bash
   code .
   ```

5. **Run the extension:**
   - Press `F5` to open a new VS Code window with the extension loaded
   - Or use VS Code's "Run Extension" debug configuration

## Usage

### Opening the Chat Interface

1. **Command Palette:**
   - Press `Ctrl+Shift+P` (Windows/Linux) or `Cmd+Shift+P` (Mac)
   - Type "AI Assistant: Open Chat"
   - Press Enter

2. **Keyboard Shortcut:**
   - Press `Ctrl+Shift+A` (Windows/Linux) or `Cmd+Shift+A` (Mac)

### Configuring OpenAI API Key

1. Click the ⚙️ button in the chat header
2. Enter your OpenAI API key when prompted
3. The key is securely stored in VS Code's configuration

### Chat Features

- **Ask Questions:** Type any coding-related question
- **Code Help:** Get assistance with debugging, refactoring, or writing code
- **Context Awareness:** The assistant remembers your conversation history
- **Markdown Support:** Responses include formatted code blocks and styling

## Architecture

### LangGraph State Management

The extension uses a custom LangGraph-inspired architecture:

```
Input → Input Processor → LLM Processor → Response Formatter → Output
```

**State Flow:**
1. **Input Processor:** Validates and formats user input
2. **LLM Processor:** Sends request to OpenAI with context
3. **Response Formatter:** Formats and enhances the response
4. **State Updates:** Maintains conversation history and context

### Project Structure

```
src/
├── extension.ts        # Main extension entry point
├── chatProvider.ts     # Webview provider and UI logic
└── langGraphAgent.ts   # LangGraph agent and state management
```

## Development

### Building
```bash
npm run compile
```

### Watching for Changes
```bash
npm run watch
```

### VS Code Development
1. Open the project in VS Code
2. Press `F5` to launch extension development host
3. Make changes and reload the window to test

## Configuration

The extension supports the following VS Code settings:

- `aiAssistant.openaiApiKey`: Your OpenAI API key (stored securely)

## Commands

- `aiAssistant.openChat`: Open the AI Assistant chat interface

## Keyboard Shortcuts

- `Ctrl+Shift+A` / `Cmd+Shift+A`: Open chat interface

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## Technical Details

### State Management
- Custom StateGraph implementation
- Message history persistence
- Context-aware conversations

### Security
- API keys stored in VS Code's secure configuration
- No sensitive data in source code
- Secure communication with OpenAI API

### Performance
- Lazy loading of chat interface
- Efficient message handling
- Minimal memory footprint

## Troubleshooting

### Common Issues

1. **Extension not loading:**
   - Ensure VS Code version 1.74.0+
   - Check Developer Console for errors

2. **API key not working:**
   - Verify your OpenAI API key is correct
   - Check your OpenAI account has credits

3. **Chat not responding:**
   - Ensure API key is configured
   - Check internet connection
   - Look for errors in VS Code's Output panel

### Debug Mode
1. Open VS Code Developer Tools: `Help` > `Toggle Developer Tools`
2. Check Console for error messages
3. Enable extension logging in settings

## Future Enhancements

- [ ] Multi-agent orchestration
- [ ] File context integration
- [ ] Advanced code analysis
- [ ] Plugin ecosystem
- [ ] Custom model support

## License

MIT License - see LICENSE file for details

## Support

- Create issues on GitHub
- Check the troubleshooting section
- Review VS Code extension development docs

---

Built with ❤️ for the VS Code community
