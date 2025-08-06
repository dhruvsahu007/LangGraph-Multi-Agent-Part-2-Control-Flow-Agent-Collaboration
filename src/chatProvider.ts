import * as vscode from 'vscode';
import { LangGraphAgent, BaseMessage, HumanMessage, AIMessage } from './langGraphAgent';

interface WebviewMessage {
    type: string;
    message?: string;
}

export class ChatProvider implements vscode.WebviewViewProvider {
    public static readonly viewType = 'aiAssistant.chatView';
    private _view?: vscode.WebviewView;
    private _agent: LangGraphAgent;
    private _conversationHistory: BaseMessage[] = [];

    constructor(
        private readonly _extensionUri: vscode.Uri,
        agent: LangGraphAgent
    ) {
        this._agent = agent;
    }

    public resolveWebviewView(
        webviewView: vscode.WebviewView,
        context: vscode.WebviewViewResolveContext,
        _token: vscode.CancellationToken,
    ) {
        this._view = webviewView;

        webviewView.webview.options = {
            enableScripts: true,
            localResourceRoots: [this._extensionUri]
        };

        webviewView.webview.html = this._getHtmlForWebview(webviewView.webview);

        // Handle messages from the webview
        webviewView.webview.onDidReceiveMessage(async (data: WebviewMessage) => {
            switch (data.type) {
                case 'sendMessage':
                    if (data.message) {
                        await this._handleUserMessage(data.message);
                    }
                    break;
                case 'requestWelcome':
                    await this._sendWelcomeMessage();
                    break;
                case 'configureApiKey':
                    await this._configureApiKey();
                    break;
            }
        });

        // Send welcome message when view is first created
        this._sendWelcomeMessage();
    }

    public show() {
        if (this._view) {
            this._view.show?.(true);
        } else {
            // Create a new webview panel if view doesn't exist
            const panel = vscode.window.createWebviewPanel(
                'aiAssistantChat',
                'AI Assistant',
                vscode.ViewColumn.Beside,
                {
                    enableScripts: true,
                    localResourceRoots: [this._extensionUri]
                }
            );

            panel.webview.html = this._getHtmlForWebview(panel.webview);

            // Handle messages
            panel.webview.onDidReceiveMessage(async (data: WebviewMessage) => {
                switch (data.type) {
                    case 'sendMessage':
                        if (data.message) {
                            await this._handleUserMessage(data.message, panel.webview);
                        }
                        break;
                    case 'requestWelcome':
                        await this._sendWelcomeMessage(panel.webview);
                        break;
                    case 'configureApiKey':
                        await this._configureApiKey();
                        break;
                }
            });

            // Send welcome message
            this._sendWelcomeMessage(panel.webview);
        }
    }

    private async _handleUserMessage(message: string, webview?: vscode.Webview) {
        const targetWebview = webview || this._view?.webview;
        if (!targetWebview) return;

        // Show typing indicator
        targetWebview.postMessage({
            type: 'showTyping'
        });

        try {
            // Process message with LangGraph agent
            const response = await this._agent.processMessage(message, this._conversationHistory);

            // Update conversation history
            this._conversationHistory.push(new HumanMessage(message));
            this._conversationHistory.push(new AIMessage(response));

            // Keep only last 20 messages to prevent memory issues
            if (this._conversationHistory.length > 20) {
                this._conversationHistory = this._conversationHistory.slice(-20);
            }

            // Send response to webview
            targetWebview.postMessage({
                type: 'botResponse',
                message: response
            });

        } catch (error) {
            console.error('Error processing message:', error);
            targetWebview.postMessage({
                type: 'botResponse',
                message: 'Sorry, I encountered an error while processing your message. Please try again.'
            });
        } finally {
            // Hide typing indicator
            targetWebview.postMessage({
                type: 'hideTyping'
            });
        }
    }

    private async _sendWelcomeMessage(webview?: vscode.Webview) {
        const targetWebview = webview || this._view?.webview;
        if (!targetWebview) return;

        const welcomeMessage = await this._agent.getWelcomeMessage();
        targetWebview.postMessage({
            type: 'botResponse',
            message: welcomeMessage
        });
    }

    private async _configureApiKey() {
        const apiKey = await vscode.window.showInputBox({
            prompt: 'Enter your OpenAI API Key',
            password: true,
            placeHolder: 'sk-...'
        });

        if (apiKey) {
            // Store API key securely
            await vscode.workspace.getConfiguration().update('aiAssistant.openaiApiKey', apiKey, vscode.ConfigurationTarget.Global);
            this._agent.setApiKey(apiKey);
            
            vscode.window.showInformationMessage('API Key configured successfully!');
        }
    }

    private _getHtmlForWebview(webview: vscode.Webview) {
        return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>AI Assistant Chat</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif;
            margin: 0;
            padding: 0;
            height: 100vh;
            display: flex;
            flex-direction: column;
            background: var(--vscode-editor-background);
            color: var(--vscode-editor-foreground);
        }

        .chat-header {
            padding: 10px 15px;
            border-bottom: 1px solid var(--vscode-panel-border);
            background: var(--vscode-panel-background);
            display: flex;
            justify-content: space-between;
            align-items: center;
        }

        .chat-title {
            font-weight: 600;
            font-size: 14px;
        }

        .config-btn {
            background: var(--vscode-button-background);
            color: var(--vscode-button-foreground);
            border: none;
            padding: 4px 8px;
            border-radius: 3px;
            font-size: 11px;
            cursor: pointer;
        }

        .config-btn:hover {
            background: var(--vscode-button-hoverBackground);
        }

        .chat-container {
            flex: 1;
            overflow-y: auto;
            padding: 10px;
            display: flex;
            flex-direction: column;
            gap: 10px;
        }

        .message {
            padding: 8px 12px;
            border-radius: 8px;
            max-width: 85%;
            word-wrap: break-word;
        }

        .user-message {
            background: var(--vscode-inputValidation-infoBorder);
            color: var(--vscode-input-foreground);
            align-self: flex-end;
            margin-left: auto;
        }

        .bot-message {
            background: var(--vscode-panel-background);
            border: 1px solid var(--vscode-panel-border);
            align-self: flex-start;
        }

        .bot-message pre {
            background: var(--vscode-textCodeBlock-background);
            padding: 8px;
            border-radius: 4px;
            overflow-x: auto;
            font-family: 'Courier New', monospace;
            font-size: 12px;
        }

        .typing-indicator {
            display: none;
            padding: 8px 12px;
            background: var(--vscode-panel-background);
            border: 1px solid var(--vscode-panel-border);
            border-radius: 8px;
            align-self: flex-start;
            max-width: 85%;
        }

        .typing-dots {
            display: inline-flex;
            gap: 2px;
        }

        .typing-dot {
            width: 6px;
            height: 6px;
            border-radius: 50%;
            background: var(--vscode-editor-foreground);
            animation: typing 1.4s infinite;
        }

        .typing-dot:nth-child(2) { animation-delay: 0.2s; }
        .typing-dot:nth-child(3) { animation-delay: 0.4s; }

        @keyframes typing {
            0%, 60%, 100% { opacity: 0.3; }
            30% { opacity: 1; }
        }

        .input-container {
            padding: 10px;
            border-top: 1px solid var(--vscode-panel-border);
            background: var(--vscode-panel-background);
        }

        .input-wrapper {
            display: flex;
            gap: 8px;
            align-items: flex-end;
        }

        .message-input {
            flex: 1;
            background: var(--vscode-input-background);
            color: var(--vscode-input-foreground);
            border: 1px solid var(--vscode-input-border);
            border-radius: 4px;
            padding: 8px 12px;
            font-size: 13px;
            resize: none;
            min-height: 20px;
            max-height: 100px;
            font-family: inherit;
        }

        .message-input:focus {
            outline: none;
            border-color: var(--vscode-focusBorder);
        }

        .send-button {
            background: var(--vscode-button-background);
            color: var(--vscode-button-foreground);
            border: none;
            border-radius: 4px;
            padding: 8px 16px;
            cursor: pointer;
            font-size: 13px;
            height: fit-content;
        }

        .send-button:hover {
            background: var(--vscode-button-hoverBackground);
        }

        .send-button:disabled {
            opacity: 0.5;
            cursor: not-allowed;
        }

        /* Markdown-like styling for bot messages */
        .bot-message h1, .bot-message h2, .bot-message h3 {
            margin: 10px 0 5px 0;
            color: var(--vscode-terminal-ansiBlue);
        }

        .bot-message ul, .bot-message ol {
            margin: 8px 0;
            padding-left: 20px;
        }

        .bot-message li {
            margin: 4px 0;
        }

        .bot-message strong {
            color: var(--vscode-terminal-ansiBrightWhite);
        }

        .bot-message code {
            background: var(--vscode-textCodeBlock-background);
            padding: 2px 4px;
            border-radius: 3px;
            font-family: 'Courier New', monospace;
            font-size: 12px;
        }
    </style>
</head>
<body>
    <div class="chat-header">
        <div class="chat-title">🤖 AI Assistant</div>
        <button class="config-btn" onclick="configureApiKey()">⚙️ API Key</button>
    </div>
    
    <div class="chat-container" id="chatContainer">
        <div class="typing-indicator" id="typingIndicator">
            <div class="typing-dots">
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
            </div>
            <span style="margin-left: 8px;">AI is thinking...</span>
        </div>
    </div>
    
    <div class="input-container">
        <div class="input-wrapper">
            <textarea 
                id="messageInput" 
                class="message-input" 
                placeholder="Ask me anything about your code..."
                rows="1"
            ></textarea>
            <button id="sendButton" class="send-button" onclick="sendMessage()">Send</button>
        </div>
    </div>

    <script>
        const vscode = acquireVsCodeApi();
        const chatContainer = document.getElementById('chatContainer');
        const messageInput = document.getElementById('messageInput');
        const sendButton = document.getElementById('sendButton');
        const typingIndicator = document.getElementById('typingIndicator');

        // Auto-resize textarea
        messageInput.addEventListener('input', function() {
            this.style.height = 'auto';
            this.style.height = (this.scrollHeight) + 'px';
        });

        // Handle Enter key
        messageInput.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
            }
        });

        function sendMessage() {
            const message = messageInput.value.trim();
            if (!message) return;

            // Add user message to chat
            addMessage(message, 'user');
            
            // Clear input
            messageInput.value = '';
            messageInput.style.height = 'auto';
            
            // Send to extension
            vscode.postMessage({
                type: 'sendMessage',
                message: message
            });
        }

        function addMessage(content, sender) {
            const messageDiv = document.createElement('div');
            messageDiv.className = \`message \${sender}-message\`;
            
            if (sender === 'bot') {
                // Simple markdown-like formatting
                content = content
                    .replace(/\\*\\*(.*?)\\*\\*/g, '<strong>$1</strong>')
                    .replace(/\\*(.*?)\\*/g, '<em>$1</em>')
                    .replace(/\`(.*?)\`/g, '<code>$1</code>')
                    .replace(/^# (.*$)/gm, '<h1>$1</h1>')
                    .replace(/^## (.*$)/gm, '<h2>$1</h2>')
                    .replace(/^### (.*$)/gm, '<h3>$1</h3>')
                    .replace(/^- (.*$)/gm, '<li>$1</li>')
                    .replace(/(<li>.*<\\/li>)/s, '<ul>$1</ul>')
                    .replace(/\\n/g, '<br>');
            }
            
            messageDiv.innerHTML = content;
            chatContainer.insertBefore(messageDiv, typingIndicator);
            
            // Scroll to bottom
            chatContainer.scrollTop = chatContainer.scrollHeight;
        }

        function configureApiKey() {
            vscode.postMessage({
                type: 'configureApiKey'
            });
        }

        // Handle messages from extension
        window.addEventListener('message', event => {
            const message = event.data;
            
            switch (message.type) {
                case 'botResponse':
                    addMessage(message.message, 'bot');
                    break;
                case 'showTyping':
                    typingIndicator.style.display = 'block';
                    chatContainer.scrollTop = chatContainer.scrollHeight;
                    break;
                case 'hideTyping':
                    typingIndicator.style.display = 'none';
                    break;
            }
        });

        // Request welcome message on load
        vscode.postMessage({
            type: 'requestWelcome'
        });
    </script>
</body>
</html>`;
    }
}
