import { FileSystemToolsManager, FileOperationResult, FileSystemTool } from './fileSystemTools';

// Simplified Message classes to avoid external dependencies during development
export class BaseMessage {
    content: string;
    constructor(content: string) {
        this.content = content;
    }
    _getType(): string {
        return 'base';
    }
}

export class HumanMessage extends BaseMessage {
    _getType(): string {
        return 'human';
    }
}

export class AIMessage extends BaseMessage {
    _getType(): string {
        return 'ai';
    }
}

export class ToolMessage extends BaseMessage {
    toolName: string;
    toolResult: any;
    
    constructor(toolName: string, result: any) {
        super(`Tool ${toolName} executed with result: ${JSON.stringify(result)}`);
        this.toolName = toolName;
        this.toolResult = result;
    }
    
    _getType(): string {
        return 'tool';
    }
}

export interface ConversationState {
    messages: BaseMessage[];
    userInput: string;
    response: string;
    context: string;
    needsToolCall: boolean;
    requestedTool?: string;
    toolParams?: any;
    toolResult?: FileOperationResult;
    projectContext?: string;
}

// Simple StateGraph implementation for our use case
class SimpleStateGraph {
    private nodes: Map<string, (state: ConversationState) => Promise<Partial<ConversationState>>> = new Map();
    private edges: Map<string, string> = new Map();
    private conditionalEdges: Map<string, (state: ConversationState) => string> = new Map();
    private entryPoint: string = '';

    addNode(name: string, fn: (state: ConversationState) => Promise<Partial<ConversationState>>) {
        this.nodes.set(name, fn);
    }

    addEdge(from: string, to: string) {
        this.edges.set(from, to);
    }

    addConditionalEdge(from: string, condition: (state: ConversationState) => string) {
        this.conditionalEdges.set(from, condition);
    }

    setEntryPoint(node: string) {
        this.entryPoint = node;
    }

    async invoke(initialState: ConversationState): Promise<ConversationState> {
        let currentState = { ...initialState };
        let currentNode = this.entryPoint;

        while (currentNode && currentNode !== 'END') {
            console.log(`Executing node: ${currentNode}`);
            
            const nodeFunction = this.nodes.get(currentNode);
            if (nodeFunction) {
                const updates = await nodeFunction(currentState);
                currentState = { ...currentState, ...updates };
            }

            // Check for conditional edges first
            const conditionalEdge = this.conditionalEdges.get(currentNode);
            if (conditionalEdge) {
                currentNode = conditionalEdge(currentState);
            } else {
                currentNode = this.edges.get(currentNode) || 'END';
            }
        }

        return currentState;
    }
}

// Simple OpenAI API wrapper
class SimpleChatOpenAI {
    private apiKey: string;
    private modelName: string;
    private temperature: number;
    private maxTokens: number;

    constructor(config: { openAIApiKey: string; modelName: string; temperature: number; maxTokens: number }) {
        this.apiKey = config.openAIApiKey;
        this.modelName = config.modelName;
        this.temperature = config.temperature;
        this.maxTokens = config.maxTokens;
    }

    async invoke(messages: BaseMessage[]): Promise<{ content: string }> {
        try {
            const response = await fetch('https://api.openai.com/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.apiKey}`
                },
                body: JSON.stringify({
                    model: this.modelName,
                    messages: messages.map(msg => ({
                        role: msg._getType() === 'human' ? 'user' : 'assistant',
                        content: msg.content
                    })),
                    temperature: this.temperature,
                    max_tokens: this.maxTokens
                })
            });

            if (!response.ok) {
                throw new Error(`OpenAI API error: ${response.statusText}`);
            }

            const data = await response.json();
            return { content: data.choices[0].message.content };
        } catch (error) {
            console.error('OpenAI API error:', error);
            throw error;
        }
    }
}

export class LangGraphAgent {
    private graph: SimpleStateGraph;
    private llm: SimpleChatOpenAI | null = null;
    private apiKey: string | undefined;
    private fileSystemTools: FileSystemToolsManager;

    constructor() {
        this.graph = new SimpleStateGraph();
        this.fileSystemTools = new FileSystemToolsManager();
        this.buildGraph();
    }

    public setApiKey(apiKey: string) {
        this.apiKey = apiKey;
        this.llm = new SimpleChatOpenAI({
            openAIApiKey: apiKey,
            modelName: 'gpt-3.5-turbo',
            temperature: 0.7,
            maxTokens: 1500,
        });
    }

    private buildGraph() {
        // Add nodes
        this.graph.addNode('input_processor', this.processInput.bind(this));
        this.graph.addNode('tool_classifier', this.classifyToolNeed.bind(this));
        this.graph.addNode('tool_executor', this.executeTool.bind(this));
        this.graph.addNode('llm_processor', this.processWithLLM.bind(this));
        this.graph.addNode('response_formatter', this.formatResponse.bind(this));

        // Set up the flow with conditional routing
        this.graph.addEdge('input_processor', 'tool_classifier');
        
        // Add conditional edge from tool_classifier
        this.graph.addConditionalEdge('tool_classifier', (state: ConversationState) => {
            return state.needsToolCall ? 'tool_executor' : 'llm_processor';
        });

        this.graph.addEdge('tool_executor', 'llm_processor');
        this.graph.addEdge('llm_processor', 'response_formatter');
        this.graph.addEdge('response_formatter', 'END');

        // Set entry point
        this.graph.setEntryPoint('input_processor');
    }

    private async processInput(state: ConversationState): Promise<Partial<ConversationState>> {
        console.log('Processing input:', state.userInput);
        
        // Add user message to conversation history
        const userMessage = new HumanMessage(state.userInput);
        
        return {
            messages: [...state.messages, userMessage],
            context: `User asked: ${state.userInput}`,
            needsToolCall: false,
        };
    }

    private async classifyToolNeed(state: ConversationState): Promise<Partial<ConversationState>> {
        console.log('Classifying tool need...');
        
        const input = state.userInput.toLowerCase();
        
        // File operation keywords
        const fileOperationKeywords = [
            'read file', 'open file', 'show file', 'display file', 'file content',
            'create file', 'new file', 'write file', 'make file',
            'list files', 'show files', 'directory', 'folder contents',
            'update file', 'edit file', 'modify file', 'change file',
            'search', 'find', 'grep', 'look for',
            'project structure', 'file tree', 'workspace', 'overview'
        ];

        const needsTool = fileOperationKeywords.some(keyword => input.includes(keyword));
        
        if (needsTool) {
            // Determine which tool to use
            let toolName = '';
            let toolParams: any = {};

            if (input.includes('read') || input.includes('open') || input.includes('show') || input.includes('display')) {
                toolName = 'readFile';
                toolParams = this.extractFilePathFromInput(state.userInput);
            } else if (input.includes('create') || input.includes('new') || input.includes('make')) {
                toolName = 'createFile';
                toolParams = this.extractCreateFileParams(state.userInput);
            } else if (input.includes('list') || input.includes('directory') || input.includes('folder')) {
                toolName = 'listFiles';
                toolParams = this.extractListParams(state.userInput);
            } else if (input.includes('update') || input.includes('edit') || input.includes('modify')) {
                toolName = 'updateFile';
                toolParams = this.extractUpdateParams(state.userInput);
            } else if (input.includes('search') || input.includes('find') || input.includes('grep')) {
                toolName = 'searchFiles';
                toolParams = this.extractSearchParams(state.userInput);
            } else if (input.includes('structure') || input.includes('tree') || input.includes('overview')) {
                toolName = 'getProjectStructure';
                toolParams = {};
            }

            return {
                needsToolCall: true,
                requestedTool: toolName,
                toolParams: toolParams
            };
        }

        return {
            needsToolCall: false
        };
    }

    private async executeTool(state: ConversationState): Promise<Partial<ConversationState>> {
        console.log('Executing tool:', state.requestedTool);
        
        if (!state.requestedTool) {
            return {
                toolResult: {
                    success: false,
                    error: 'No tool requested'
                }
            };
        }

        const tool = this.fileSystemTools.getTool(state.requestedTool);
        if (!tool) {
            return {
                toolResult: {
                    success: false,
                    error: `Tool not found: ${state.requestedTool}`
                }
            };
        }

        try {
            const result = await tool.execute(...Object.values(state.toolParams || {}));
            const toolMessage = new ToolMessage(state.requestedTool, result);

            return {
                toolResult: result,
                messages: [...state.messages, toolMessage],
                context: `${state.context}\nTool executed: ${state.requestedTool}`
            };
        } catch (error) {
            const errorResult: FileOperationResult = {
                success: false,
                error: `Tool execution failed: ${error instanceof Error ? error.message : String(error)}`
            };

            return {
                toolResult: errorResult
            };
        }
    }

    private async processWithLLM(state: ConversationState): Promise<Partial<ConversationState>> {
        console.log('Processing with LLM...');
        
        if (!this.llm || !this.apiKey) {
            return {
                response: 'Please configure your OpenAI API key first. Click the ⚙️ button to set it up.',
            };
        }

        try {
            // Create enhanced system prompt with file system context
            let systemPrompt = `You are an intelligent code assistant integrated into VS Code, similar to Cursor IDE's AI assistant. 
            You help developers with:
            - Code explanation and documentation
            - Bug fixing and debugging
            - Code refactoring suggestions
            - Writing new code snippets
            - File system operations (reading, creating, modifying files)
            - Project structure analysis
            - Code search and navigation
            
            Always provide helpful, accurate, and concise responses. When showing code, use proper formatting with markdown code blocks.`;

            // Add tool result context if available
            if (state.toolResult) {
                if (state.toolResult.success) {
                    systemPrompt += `\n\nFile Operation Result:
Tool: ${state.requestedTool}
Success: ${state.toolResult.success}
${state.toolResult.content ? `Content:\n${state.toolResult.content}` : ''}
${state.toolResult.files ? `Files: ${state.toolResult.files.join(', ')}` : ''}
${state.toolResult.metadata ? `Metadata: ${JSON.stringify(state.toolResult.metadata)}` : ''}`;
                } else {
                    systemPrompt += `\n\nFile Operation Error:
Tool: ${state.requestedTool}
Error: ${state.toolResult.error}`;
                }
            }

            systemPrompt += `\n\nContext: ${state.context}
Previous conversation: ${state.messages.slice(-5).map(m => `${m._getType()}: ${m.content}`).join('\n')}`;

            const messages = [
                new HumanMessage(systemPrompt),
                new HumanMessage(state.userInput)
            ];

            const response = await this.llm.invoke(messages);
            const aiMessage = new AIMessage(response.content);

            return {
                messages: [...state.messages, aiMessage],
                response: response.content,
            };
        } catch (error) {
            console.error('LLM processing error:', error);
            return {
                response: 'Sorry, I encountered an error while processing your request. Please check your API key and try again.',
            };
        }
    }

    private async formatResponse(state: ConversationState): Promise<Partial<ConversationState>> {
        console.log('Formatting response...');
        
        let formattedResponse = state.response;

        // Add file operation summary if tool was used
        if (state.toolResult && state.requestedTool) {
            if (state.toolResult.success) {
                formattedResponse = `✅ **File Operation Successful**\n\n${formattedResponse}`;
            } else {
                formattedResponse = `❌ **File Operation Failed**: ${state.toolResult.error}\n\n${formattedResponse}`;
            }
        }

        return {
            response: formattedResponse,
        };
    }

    // Parameter extraction methods
    private extractFilePathFromInput(input: string): any {
        // Simple extraction - look for quoted paths or common file patterns
        const quotedPath = input.match(/["']([^"']+)["']/);
        if (quotedPath) {
            return { filePath: quotedPath[1] };
        }

        // Look for file extensions
        const filePattern = input.match(/(\w+\.\w+)/);
        if (filePattern) {
            return { filePath: filePattern[1] };
        }

        // Default - ask user to specify
        return { filePath: '' };
    }

    private extractCreateFileParams(input: string): any {
        const params: any = {};
        
        // Extract file path
        const quotedPath = input.match(/["']([^"']+)["']/);
        if (quotedPath) {
            params.filePath = quotedPath[1];
        }
        
        // Extract content if provided
        const contentMatch = input.match(/with content\s*["']([^"']+)["']/i);
        if (contentMatch) {
            params.content = contentMatch[1];
        } else {
            params.content = '// TODO: Add content\n';
        }

        return params;
    }

    private extractListParams(input: string): any {
        const params: any = {};
        
        // Extract directory path
        const quotedPath = input.match(/["']([^"']+)["']/);
        if (quotedPath) {
            params.directoryPath = quotedPath[1];
        }

        // Check for recursive flag
        if (input.includes('recursive') || input.includes('all')) {
            params.recursive = true;
        }

        // Extract file types
        const extensionMatch = input.match(/\.(ts|js|py|md|json|txt|css|html)/g);
        if (extensionMatch) {
            params.fileTypes = extensionMatch;
        }

        return params;
    }

    private extractUpdateParams(input: string): any {
        const params: any = {};
        
        // Extract file path
        const quotedPath = input.match(/["']([^"']+)["']/);
        if (quotedPath) {
            params.filePath = quotedPath[1];
        }

        // Extract content
        const contentMatch = input.match(/with\s*["']([^"']+)["']/i);
        if (contentMatch) {
            params.content = contentMatch[1];
        }

        // Determine mode
        if (input.includes('append')) {
            params.mode = 'append';
        } else if (input.includes('prepend')) {
            params.mode = 'prepend';
        } else {
            params.mode = 'replace';
        }

        return params;
    }

    private extractSearchParams(input: string): any {
        const params: any = {};
        
        // Extract search term
        const quotedTerm = input.match(/["']([^"']+)["']/);
        if (quotedTerm) {
            params.searchTerm = quotedTerm[1];
        } else {
            // Extract word after search/find
            const termMatch = input.match(/(?:search|find|grep)\s+(\w+)/i);
            if (termMatch) {
                params.searchTerm = termMatch[1];
            }
        }

        // Check for case sensitivity
        if (input.includes('case sensitive')) {
            params.caseSensitive = true;
        }

        return params;
    }

    public async processMessage(userInput: string, conversationHistory: BaseMessage[] = []): Promise<string> {
        const initialState: ConversationState = {
            messages: conversationHistory,
            userInput,
            response: '',
            context: '',
            needsToolCall: false,
        };

        try {
            const result = await this.graph.invoke(initialState);
            return result.response || 'No response generated';
        } catch (error) {
            console.error('Graph processing error:', error);
            return 'Sorry, I encountered an error while processing your message.';
        }
    }

    public async getWelcomeMessage(): Promise<string> {
        return `# Welcome to AI Assistant! 🤖

I'm your intelligent coding companion, similar to Cursor IDE's AI assistant. I can help you with:

- **Code explanation** - Understand complex code snippets
- **Bug fixing** - Debug and fix issues in your code  
- **Refactoring** - Improve code structure and performance
- **Code generation** - Write new functions and components
- **Documentation** - Generate comments and docs
- **Best practices** - Learn coding patterns and conventions

Type your question or describe what you need help with!

*Tip: Use Ctrl+Shift+A to open this chat anytime.*
*Note: Please configure your OpenAI API key using the ⚙️ button to get started.*`;
    }
}
