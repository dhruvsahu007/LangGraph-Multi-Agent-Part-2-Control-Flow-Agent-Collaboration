// Example utility functions for testing file operations

export class StringUtils {
    /**
     * Capitalizes the first letter of a string
     */
    static capitalize(str: string): string {
        if (!str) return str;
        return str.charAt(0).toUpperCase() + str.slice(1);
    }

    /**
     * Converts a string to camelCase
     */
    static toCamelCase(str: string): string {
        return str
            .replace(/(?:^\w|[A-Z]|\b\w)/g, (word, index) => {
                return index === 0 ? word.toLowerCase() : word.toUpperCase();
            })
            .replace(/\s+/g, '');
    }

    /**
     * Checks if a string is empty or only whitespace
     */
    static isBlank(str: string): boolean {
        return !str || str.trim().length === 0;
    }
}

export class ArrayUtils {
    /**
     * Removes duplicates from an array
     */
    static unique<T>(array: T[]): T[] {
        return [...new Set(array)];
    }

    /**
     * Chunks an array into smaller arrays of specified size
     */
    static chunk<T>(array: T[], size: number): T[][] {
        const chunks: T[][] = [];
        for (let i = 0; i < array.length; i += size) {
            chunks.push(array.slice(i, i + size));
        }
        return chunks;
    }

    /**
     * Flattens a nested array
     */
    static flatten<T>(array: T[][]): T[] {
        return array.reduce((acc, curr) => acc.concat(curr), []);
    }
}
