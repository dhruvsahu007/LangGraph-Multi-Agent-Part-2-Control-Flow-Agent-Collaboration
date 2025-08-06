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

export interface ConversationState {
    messages: BaseMessage[];
    userInput: string;
    response: string;
    context: string;
}

// Simple StateGraph implementation for our use case
class SimpleStateGraph {
    private nodes: Map<string, (state: ConversationState) => Promise<Partial<ConversationState>>> = new Map();
    private edges: Map<string, string> = new Map();
    private entryPoint: string = '';

    addNode(name: string, fn: (state: ConversationState) => Promise<Partial<ConversationState>>) {
        this.nodes.set(name, fn);
    }

    addEdge(from: string, to: string) {
        this.edges.set(from, to);
    }

    setEntryPoint(node: string) {
        this.entryPoint = node;
    }

    async invoke(initialState: ConversationState): Promise<ConversationState> {
        let currentState = { ...initialState };
        let currentNode = this.entryPoint;

        while (currentNode && currentNode !== 'END') {
            const nodeFunction = this.nodes.get(currentNode);
            if (nodeFunction) {
                const updates = await nodeFunction(currentState);
                currentState = { ...currentState, ...updates };
            }
            currentNode = this.edges.get(currentNode) || 'END';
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

    constructor() {
        this.graph = new SimpleStateGraph();
        this.buildGraph();
    }

    public setApiKey(apiKey: string) {
        this.apiKey = apiKey;
        this.llm = new SimpleChatOpenAI({
            openAIApiKey: apiKey,
            modelName: 'gpt-3.5-turbo',
            temperature: 0.7,
            maxTokens: 1000,
        });
    }

    private buildGraph() {
        // Add nodes
        this.graph.addNode('input_processor', this.processInput.bind(this));
        this.graph.addNode('llm_processor', this.processWithLLM.bind(this));
        this.graph.addNode('response_formatter', this.formatResponse.bind(this));

        // Add edges
        this.graph.addEdge('input_processor', 'llm_processor');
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
        };
    }

    private async processWithLLM(state: ConversationState): Promise<Partial<ConversationState>> {
        console.log('Processing with LLM...');
        
        if (!this.llm || !this.apiKey) {
            return {
                response: 'Please configure your OpenAI API key first. Click the ⚙️ button to set it up.',
            };
        }

        try {
            // Create system prompt for code assistance
            const systemPrompt = `You are an intelligent code assistant integrated into VS Code, similar to Cursor IDE's AI assistant. 
            You help developers with:
            - Code explanation and documentation
            - Bug fixing and debugging
            - Code refactoring suggestions
            - Writing new code snippets
            - Answering programming questions
            
            Always provide helpful, accurate, and concise responses. When showing code, use proper formatting with markdown code blocks.
            
            Context: ${state.context}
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
        
        // Format the response for better display
        let formattedResponse = state.response;
        
        // Add some basic formatting
        if (formattedResponse.includes('```')) {
            // Response contains code blocks, keep as is
        } else if (formattedResponse.length > 500) {
            // Long response, add some structure
            formattedResponse = `${formattedResponse}\n\n---\n*Response generated by AI Assistant*`;
        }

        return {
            response: formattedResponse,
        };
    }

    public async processMessage(userInput: string, conversationHistory: BaseMessage[] = []): Promise<string> {
        const initialState: ConversationState = {
            messages: conversationHistory,
            userInput,
            response: '',
            context: '',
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
