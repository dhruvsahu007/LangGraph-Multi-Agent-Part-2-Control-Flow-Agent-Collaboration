# AI Assistant VS Code Extension - Enhanced with File System Tools

A sophisticated VS Code extension that replicates Cursor IDE's AI assistant functionality with advanced LangGraph orchestration and comprehensive file system operations.

## Features

### Core Capabilities
- 🤖 **Intelligent Chat Interface** - Clean, modern chat UI similar to Cursor IDE
- 🔄 **Advanced LangGraph Agent** - Enhanced state management with conditional flow control
- 💬 **Bi-directional Communication** - Real-time messaging between extension and webview
- 🔧 **Code Assistance** - Help with code explanation, debugging, refactoring, and generation

### New in Version 0.2.0 - File System Integration
- 📁 **File Operations** - Read, create, update, and analyze files within your workspace
- 🌳 **Project Structure Analysis** - Intelligent understanding of your codebase architecture
- 🔍 **Smart File Search** - Search for patterns across your entire project
- 📋 **Directory Listing** - Explore project structure with filtering capabilities
- � **Intelligent Tool Routing** - Automatic detection and execution of file operations
- 🎯 **Context-Aware Responses** - AI responses enriched with file content and project context

## File System Tools

### Available Tools

1. **readFile** - Read and analyze file contents
   ```
   Examples:
   - "Read the README.md file"
   - "Show me the contents of src/extension.ts"
   - "Open package.json"
   ```

2. **createFile** - Generate new files with intelligent content
   ```
   Examples:
   - "Create a new TypeScript file called 'utils.ts'"
   - "Make a README.md file with content 'Hello World'"
   ```

3. **listFiles** - Explore directory contents
   ```
   Examples:
   - "List all files in the src directory"
   - "Show me all TypeScript files recursively"
   - "What files are in the current folder?"
   ```

4. **updateFile** - Modify existing files
   ```
   Examples:
   - "Update the package.json file with new dependencies"
   - "Append some code to the extension.ts file"
   ```

5. **searchFiles** - Find patterns across the project
   ```
   Examples:
   - "Search for 'function' in all TypeScript files"
   - "Find all occurrences of 'vscode' in the project"
   ```

6. **getProjectStructure** - Get comprehensive project overview
   ```
   Examples:
   - "Show me the project structure"
   - "What's the overall organization of this codebase?"
   ```

## LangGraph Workflow

The extension uses an enhanced LangGraph workflow with conditional routing:

```
Input Processing → Tool Classification → [Tool Execution] → LLM Processing → Response Formatting
                                    ↓
                               Direct to LLM (if no tool needed)
```

### Workflow Nodes

1. **Input Processor** - Analyzes user input and sets up conversation context
2. **Tool Classifier** - Determines if file system operations are needed
3. **Tool Executor** - Executes the appropriate file system tool
4. **LLM Processor** - Processes with OpenAI, enriched with tool results
5. **Response Formatter** - Formats the final response with operation status

## Installation & Setup

### Prerequisites
- VS Code 1.74.0 or higher
- OpenAI API key

### Installation Steps

1. Clone the repository:
   ```bash
   git clone https://github.com/dhruvsahu007/LangGraph-Multi-Agent-Part-2-Control-Flow-Agent-Collaboration.git
   cd "LangGraph Multi-Agent – Part 2 Control Flow & Agent Collaboration"
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Compile the extension:
   ```bash
   npm run compile
   ```

4. Open in VS Code and press F5 to run in development mode

5. Configure your OpenAI API key:
   - Open VS Code settings (Ctrl+,)
   - Search for "AI Assistant"
   - Set your OpenAI API key

### Development Setup

1. **Watch mode for development:**
   ```bash
   npm run watch
   ```

2. **Linting:**
   ```bash
   npm run lint
   ```

## Usage

### Opening the Assistant
- **Keyboard shortcut:** `Ctrl+Shift+A` (Windows/Linux) or `Cmd+Shift+A` (Mac)
- **Command Palette:** Search for "AI Assistant: Open Chat"
- **Context Menu:** Right-click in editor and select "Ask AI Assistant"

### Example Interactions

#### Basic Code Help
```
User: How do I create a TypeScript interface?
AI: Here's how you create a TypeScript interface...
```

#### File Operations
```
User: Read the package.json file
AI: ✅ File Operation Successful

Here's the content of your package.json file:
[displays file content with analysis]
```

#### Project Analysis
```
User: Show me the project structure
AI: ✅ File Operation Successful

Here's your project structure:
src/
├── extension.ts
├── langGraphAgent.ts
├── fileSystemTools.ts
└── chatProvider.ts
...
```

#### Code Generation with Context
```
User: Create a new utility function file
AI: ✅ File Operation Successful

I've created a new utility file at src/utils.ts with common helper functions based on your project structure.
```

## Configuration

### Available Settings

- **aiAssistant.openaiApiKey** - Your OpenAI API key
- **aiAssistant.maxTokens** - Maximum tokens for responses (100-4000, default: 1500)
- **aiAssistant.temperature** - AI creativity level (0.0-1.0, default: 0.7)

### Setting Configuration Location
- **User Settings:** Global configuration
- **Workspace Settings:** Project-specific configuration

## Architecture

### File System Tools Manager
- **Modular Design** - Each tool is independently implemented
- **Error Handling** - Comprehensive error management for file operations
- **Security** - Safe file operations within workspace boundaries
- **Performance** - Optimized for large codebases

### LangGraph Integration
- **State Management** - Maintains conversation and operation context
- **Conditional Routing** - Intelligent flow control based on user intent
- **Tool Orchestration** - Seamless integration between AI and file operations

### VS Code Integration
- **Native APIs** - Uses VS Code's file system APIs
- **Workspace Awareness** - Respects workspace boundaries and settings
- **Theme Integration** - Adapts to user's VS Code theme

## Development

### Project Structure
```
src/
├── extension.ts           # Main extension entry point
├── chatProvider.ts        # Chat UI and webview management
├── langGraphAgent.ts      # Enhanced LangGraph implementation
├── fileSystemTools.ts     # File operation tools
└── [other files]
```

### Key Components

1. **Extension.ts** - Extension lifecycle and command registration
2. **ChatProvider.ts** - Webview management and UI
3. **LangGraphAgent.ts** - AI orchestration and workflow
4. **FileSystemTools.ts** - File system operation implementations

### Adding New Tools

To add a new file system tool:

1. Define the tool in `FileSystemToolsManager.initializeTools()`
2. Implement the execution method
3. Add classification logic in `classifyToolNeed()`
4. Add parameter extraction in the appropriate extract method

## Troubleshooting

### Common Issues

1. **API Key Not Set**
   - Ensure OpenAI API key is configured in settings
   - Check VS Code settings under "AI Assistant"

2. **File Operations Failing**
   - Verify workspace is open
   - Check file permissions
   - Ensure paths are within workspace

3. **Tool Not Triggering**
   - Use specific keywords (read, create, list, etc.)
   - Include file paths in quotes for clarity

### Error Handling

The extension includes comprehensive error handling:
- File system operation errors
- API communication errors
- Tool execution failures
- Network connectivity issues

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes with tests
4. Submit a pull request

### Development Guidelines
- Follow TypeScript best practices
- Add error handling for new features
- Update documentation for new tools
- Test with various VS Code versions

## Day 2 Implementation Status ✅

### ✅ VS Code API Integration
- [x] File operation capabilities using VS Code's built-in APIs
- [x] Workspace-aware file system operations
- [x] Security boundaries and permission handling

### ✅ LangGraph Tool Development
- [x] readFile - Read and analyze current/specified files
- [x] createFile - Generate new files with intelligent content
- [x] listFiles - Retrieve and understand project structure
- [x] updateFile - Modify existing files with different modes
- [x] searchFiles - Find patterns across the project
- [x] getProjectStructure - Comprehensive project overview

### ✅ Agent Enhancement
- [x] Tool calling within LangGraph workflow
- [x] Conditional routing based on user intent
- [x] Enhanced state management with tool results
- [x] Context-aware AI responses with file operation data

### ✅ Error Handling
- [x] Robust error management for file operations
- [x] Graceful degradation when tools fail
- [x] User-friendly error messages
- [x] File system boundary protection

### ✅ Expected Deliverables
- [x] Agent responds to file content queries and analysis requests
- [x] Agent generates new files based on user specifications
- [x] Project awareness with codebase structure understanding
- [x] Contextually appropriate file operations

### ✅ Key Metrics
- [x] Agent successfully reads and interprets file contents
- [x] Creates contextually appropriate new files
- [x] Handles file operation errors gracefully
- [x] Maintains project structure awareness

## License

MIT License - see LICENSE file for details.

## Support

For issues and questions:
- GitHub Issues: [Project Issues](https://github.com/dhruvsahu007/LangGraph-Multi-Agent-Part-2-Control-Flow-Agent-Collaboration/issues)
- Documentation: This README
- VS Code Extension Marketplace: [Extension Page]

## Acknowledgments

- OpenAI for GPT API
- Microsoft for VS Code Extension API
- LangGraph for inspiration on agent architecture
- Cursor IDE for UI/UX inspiration

---

**Note:** This extension requires an active OpenAI API key and internet connection for AI functionality. File operations work locally within your VS Code workspace.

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
