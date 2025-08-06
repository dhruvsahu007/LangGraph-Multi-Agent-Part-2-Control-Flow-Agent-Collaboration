import * as vscode from 'vscode';
import * as fs from 'fs';
import * as path from 'path';

export interface FileOperationResult {
    success: boolean;
    content?: string;
    error?: string;
    files?: string[];
    metadata?: any;
}

export interface FileSystemTool {
    name: string;
    description: string;
    parameters: any;
    execute: (...args: any[]) => Promise<FileOperationResult>;
}

export class FileSystemToolsManager {
    private tools: Map<string, FileSystemTool> = new Map();

    constructor() {
        this.initializeTools();
    }

    private initializeTools() {
        // Read File Tool
        this.tools.set('readFile', {
            name: 'readFile',
            description: 'Read and analyze the contents of a file',
            parameters: {
                type: 'object',
                properties: {
                    filePath: {
                        type: 'string',
                        description: 'The path to the file to read. Can be absolute or relative to workspace.'
                    }
                },
                required: ['filePath']
            },
            execute: this.readFile.bind(this)
        });

        // Create File Tool
        this.tools.set('createFile', {
            name: 'createFile',
            description: 'Create a new file with specified content',
            parameters: {
                type: 'object',
                properties: {
                    filePath: {
                        type: 'string',
                        description: 'The path where the file should be created'
                    },
                    content: {
                        type: 'string',
                        description: 'The content to write to the file'
                    },
                    overwrite: {
                        type: 'boolean',
                        description: 'Whether to overwrite if file exists',
                        default: false
                    }
                },
                required: ['filePath', 'content']
            },
            execute: this.createFile.bind(this)
        });

        // List Files Tool
        this.tools.set('listFiles', {
            name: 'listFiles',
            description: 'List files and directories in a specified path',
            parameters: {
                type: 'object',
                properties: {
                    directoryPath: {
                        type: 'string',
                        description: 'The directory path to list. Defaults to workspace root.'
                    },
                    recursive: {
                        type: 'boolean',
                        description: 'Whether to list files recursively',
                        default: false
                    },
                    fileTypes: {
                        type: 'array',
                        items: { type: 'string' },
                        description: 'File extensions to filter by (e.g., [".ts", ".js"])'
                    }
                }
            },
            execute: this.listFiles.bind(this)
        });

        // Update File Tool
        this.tools.set('updateFile', {
            name: 'updateFile',
            description: 'Update content of an existing file',
            parameters: {
                type: 'object',
                properties: {
                    filePath: {
                        type: 'string',
                        description: 'The path to the file to update'
                    },
                    content: {
                        type: 'string',
                        description: 'The new content for the file'
                    },
                    mode: {
                        type: 'string',
                        enum: ['replace', 'append', 'prepend'],
                        description: 'How to update the file',
                        default: 'replace'
                    }
                },
                required: ['filePath', 'content']
            },
            execute: this.updateFile.bind(this)
        });

        // Search Files Tool
        this.tools.set('searchFiles', {
            name: 'searchFiles',
            description: 'Search for text patterns in files',
            parameters: {
                type: 'object',
                properties: {
                    searchTerm: {
                        type: 'string',
                        description: 'The text pattern to search for'
                    },
                    directoryPath: {
                        type: 'string',
                        description: 'Directory to search in. Defaults to workspace root.'
                    },
                    fileTypes: {
                        type: 'array',
                        items: { type: 'string' },
                        description: 'File extensions to search in'
                    },
                    caseSensitive: {
                        type: 'boolean',
                        description: 'Whether search should be case sensitive',
                        default: false
                    }
                },
                required: ['searchTerm']
            },
            execute: this.searchFiles.bind(this)
        });

        // Get Project Structure Tool
        this.tools.set('getProjectStructure', {
            name: 'getProjectStructure',
            description: 'Get a comprehensive overview of the project structure',
            parameters: {
                type: 'object',
                properties: {
                    maxDepth: {
                        type: 'number',
                        description: 'Maximum depth to traverse',
                        default: 3
                    },
                    includeHidden: {
                        type: 'boolean',
                        description: 'Whether to include hidden files and directories',
                        default: false
                    }
                }
            },
            execute: this.getProjectStructure.bind(this)
        });
    }

    public getTool(name: string): FileSystemTool | undefined {
        return this.tools.get(name);
    }

    public getAllTools(): FileSystemTool[] {
        return Array.from(this.tools.values());
    }

    public getToolNames(): string[] {
        return Array.from(this.tools.keys());
    }

    private getWorkspaceRoot(): string {
        const workspaceFolders = vscode.workspace.workspaceFolders;
        if (workspaceFolders && workspaceFolders.length > 0) {
            return workspaceFolders[0].uri.fsPath;
        }
        throw new Error('No workspace folder is open');
    }

    private resolvePath(filePath: string): string {
        if (path.isAbsolute(filePath)) {
            return filePath;
        }
        return path.join(this.getWorkspaceRoot(), filePath);
    }

    private async readFile(filePath: string): Promise<FileOperationResult> {
        try {
            const resolvedPath = this.resolvePath(filePath);
            
            // Check if file exists
            if (!fs.existsSync(resolvedPath)) {
                return {
                    success: false,
                    error: `File not found: ${filePath}`
                };
            }

            // Check if it's a file (not directory)
            const stat = fs.statSync(resolvedPath);
            if (!stat.isFile()) {
                return {
                    success: false,
                    error: `Path is not a file: ${filePath}`
                };
            }

            const content = fs.readFileSync(resolvedPath, 'utf8');
            const fileExtension = path.extname(resolvedPath);
            const fileSize = stat.size;
            const lastModified = stat.mtime;

            return {
                success: true,
                content: content,
                metadata: {
                    path: resolvedPath,
                    size: fileSize,
                    extension: fileExtension,
                    lastModified: lastModified,
                    lines: content.split('\n').length
                }
            };
        } catch (error) {
            return {
                success: false,
                error: `Error reading file: ${error instanceof Error ? error.message : String(error)}`
            };
        }
    }

    private async createFile(filePath: string, content: string, overwrite: boolean = false): Promise<FileOperationResult> {
        try {
            const resolvedPath = this.resolvePath(filePath);
            
            // Check if file exists and overwrite is false
            if (fs.existsSync(resolvedPath) && !overwrite) {
                return {
                    success: false,
                    error: `File already exists: ${filePath}. Set overwrite to true to replace it.`
                };
            }

            // Create directory if it doesn't exist
            const directory = path.dirname(resolvedPath);
            if (!fs.existsSync(directory)) {
                fs.mkdirSync(directory, { recursive: true });
            }

            fs.writeFileSync(resolvedPath, content, 'utf8');

            return {
                success: true,
                content: `File created successfully at: ${resolvedPath}`,
                metadata: {
                    path: resolvedPath,
                    size: Buffer.byteLength(content, 'utf8'),
                    lines: content.split('\n').length
                }
            };
        } catch (error) {
            return {
                success: false,
                error: `Error creating file: ${error instanceof Error ? error.message : String(error)}`
            };
        }
    }

    private async updateFile(filePath: string, content: string, mode: 'replace' | 'append' | 'prepend' = 'replace'): Promise<FileOperationResult> {
        try {
            const resolvedPath = this.resolvePath(filePath);
            
            // Check if file exists
            if (!fs.existsSync(resolvedPath)) {
                return {
                    success: false,
                    error: `File not found: ${filePath}`
                };
            }

            let finalContent = content;
            
            if (mode === 'append' || mode === 'prepend') {
                const existingContent = fs.readFileSync(resolvedPath, 'utf8');
                finalContent = mode === 'append' 
                    ? existingContent + content 
                    : content + existingContent;
            }

            fs.writeFileSync(resolvedPath, finalContent, 'utf8');

            return {
                success: true,
                content: `File updated successfully: ${resolvedPath}`,
                metadata: {
                    path: resolvedPath,
                    size: Buffer.byteLength(finalContent, 'utf8'),
                    lines: finalContent.split('\n').length,
                    mode: mode
                }
            };
        } catch (error) {
            return {
                success: false,
                error: `Error updating file: ${error instanceof Error ? error.message : String(error)}`
            };
        }
    }

    private async listFiles(directoryPath?: string, recursive: boolean = false, fileTypes?: string[]): Promise<FileOperationResult> {
        try {
            const resolvedPath = directoryPath ? this.resolvePath(directoryPath) : this.getWorkspaceRoot();
            
            if (!fs.existsSync(resolvedPath)) {
                return {
                    success: false,
                    error: `Directory not found: ${directoryPath || 'workspace root'}`
                };
            }

            const stat = fs.statSync(resolvedPath);
            if (!stat.isDirectory()) {
                return {
                    success: false,
                    error: `Path is not a directory: ${directoryPath || 'workspace root'}`
                };
            }

            const files = this.getFilesRecursive(resolvedPath, recursive, fileTypes);
            
            return {
                success: true,
                files: files,
                metadata: {
                    path: resolvedPath,
                    totalFiles: files.length,
                    recursive: recursive,
                    fileTypes: fileTypes
                }
            };
        } catch (error) {
            return {
                success: false,
                error: `Error listing files: ${error instanceof Error ? error.message : String(error)}`
            };
        }
    }

    private getFilesRecursive(dir: string, recursive: boolean, fileTypes?: string[], depth: number = 0): string[] {
        const files: string[] = [];
        
        try {
            const items = fs.readdirSync(dir);
            
            for (const item of items) {
                // Skip common ignored directories
                if (item.startsWith('.') || item === 'node_modules' || item === 'out' || item === 'dist') {
                    continue;
                }
                
                const fullPath = path.join(dir, item);
                const stat = fs.statSync(fullPath);
                
                if (stat.isDirectory() && recursive && depth < 10) {
                    files.push(`${item}/`);
                    files.push(...this.getFilesRecursive(fullPath, recursive, fileTypes, depth + 1).map(f => `${item}/${f}`));
                } else if (stat.isFile()) {
                    if (!fileTypes || fileTypes.length === 0 || fileTypes.includes(path.extname(item))) {
                        files.push(item);
                    }
                }
            }
        } catch (error) {
            console.error(`Error reading directory ${dir}:`, error);
        }
        
        return files;
    }

    private async searchFiles(searchTerm: string, directoryPath?: string, fileTypes?: string[], caseSensitive: boolean = false): Promise<FileOperationResult> {
        try {
            const resolvedPath = directoryPath ? this.resolvePath(directoryPath) : this.getWorkspaceRoot();
            const results: Array<{ file: string; line: number; content: string; match: string }> = [];
            
            const files = this.getFilesRecursive(resolvedPath, true, fileTypes);
            const searchPattern = caseSensitive ? searchTerm : searchTerm.toLowerCase();
            
            for (const file of files) {
                if (file.endsWith('/')) continue; // Skip directories
                
                try {
                    const fullPath = path.join(resolvedPath, file);
                    const content = fs.readFileSync(fullPath, 'utf8');
                    const lines = content.split('\n');
                    
                    lines.forEach((line, index) => {
                        const searchLine = caseSensitive ? line : line.toLowerCase();
                        if (searchLine.includes(searchPattern)) {
                            results.push({
                                file: file,
                                line: index + 1,
                                content: line.trim(),
                                match: searchTerm
                            });
                        }
                    });
                } catch (error) {
                    // Skip files that can't be read
                    continue;
                }
            }
            
            return {
                success: true,
                content: results.length > 0 ? JSON.stringify(results, null, 2) : 'No matches found',
                metadata: {
                    searchTerm: searchTerm,
                    totalMatches: results.length,
                    filesSearched: files.filter(f => !f.endsWith('/')).length,
                    caseSensitive: caseSensitive
                }
            };
        } catch (error) {
            return {
                success: false,
                error: `Error searching files: ${error instanceof Error ? error.message : String(error)}`
            };
        }
    }

    private async getProjectStructure(maxDepth: number = 3, includeHidden: boolean = false): Promise<FileOperationResult> {
        try {
            const workspaceRoot = this.getWorkspaceRoot();
            const structure = this.buildDirectoryTree(workspaceRoot, maxDepth, includeHidden);
            
            return {
                success: true,
                content: this.formatDirectoryTree(structure),
                metadata: {
                    workspaceRoot: workspaceRoot,
                    maxDepth: maxDepth,
                    includeHidden: includeHidden
                }
            };
        } catch (error) {
            return {
                success: false,
                error: `Error getting project structure: ${error instanceof Error ? error.message : String(error)}`
            };
        }
    }

    private buildDirectoryTree(dir: string, maxDepth: number, includeHidden: boolean, currentDepth: number = 0): any {
        if (currentDepth >= maxDepth) {
            return null;
        }

        const tree: any = {
            name: path.basename(dir),
            type: 'directory',
            children: []
        };

        try {
            const items = fs.readdirSync(dir);
            
            for (const item of items) {
                if (!includeHidden && item.startsWith('.')) continue;
                if (item === 'node_modules' || item === 'out' || item === 'dist') continue;
                
                const fullPath = path.join(dir, item);
                const stat = fs.statSync(fullPath);
                
                if (stat.isDirectory()) {
                    const subtree = this.buildDirectoryTree(fullPath, maxDepth, includeHidden, currentDepth + 1);
                    if (subtree) {
                        tree.children.push(subtree);
                    }
                } else {
                    tree.children.push({
                        name: item,
                        type: 'file',
                        size: stat.size,
                        extension: path.extname(item)
                    });
                }
            }
        } catch (error) {
            console.error(`Error reading directory ${dir}:`, error);
        }

        return tree;
    }

    private formatDirectoryTree(tree: any, indent: string = ''): string {
        if (!tree) return '';
        
        let output = `${indent}${tree.name}${tree.type === 'directory' ? '/' : ''}\n`;
        
        if (tree.children) {
            for (let i = 0; i < tree.children.length; i++) {
                const child = tree.children[i];
                const isLast = i === tree.children.length - 1;
                const childIndent = indent + (isLast ? '└── ' : '├── ');
                const nextIndent = indent + (isLast ? '    ' : '│   ');
                
                output += `${childIndent}${child.name}${child.type === 'directory' ? '/' : ''}\n`;
                
                if (child.children && child.children.length > 0) {
                    output += this.formatDirectoryTree({ children: child.children }, nextIndent);
                }
            }
        }
        
        return output;
    }
}
