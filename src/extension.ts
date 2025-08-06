import * as vscode from 'vscode';
import { ChatProvider } from './chatProvider';
import { LangGraphAgent } from './langGraphAgent';

export function activate(context: vscode.ExtensionContext) {
    console.log('AI Assistant extension is now active!');

    // Initialize the LangGraph agent
    const agent = new LangGraphAgent();

    // Create and register the chat provider
    const chatProvider = new ChatProvider(context.extensionUri, agent);

    // Register the command to open chat
    const disposable = vscode.commands.registerCommand('aiAssistant.openChat', () => {
        chatProvider.show();
    });

    context.subscriptions.push(disposable);

    // Register the webview provider
    context.subscriptions.push(
        vscode.window.registerWebviewViewProvider(ChatProvider.viewType, chatProvider)
    );

    // Show welcome message
    vscode.window.showInformationMessage('AI Assistant is ready! Press Ctrl+Shift+A to open chat.');
}

export function deactivate() {
    console.log('AI Assistant extension is deactivated');
}
