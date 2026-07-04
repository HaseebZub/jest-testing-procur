/**
 * =====================================================
 * TEXT SIMILARITY UTILITY
 * For comparing strings and detecting matches
 * =====================================================
 */

class TextSimilarity {
    /**
     * Calculate similarity between two strings using Levenshtein distance
     * @param {string} str1 - First string
     * @param {string} str2 - Second string
     * @returns {number} Similarity score (0-1)
     */
    static calculateSimilarity(str1, str2) {
        if (!str1 || !str2) return 0;

        // Normalize strings
        const s1 = str1.toLowerCase().trim();
        const s2 = str2.toLowerCase().trim();

        // Exact match
        if (s1 === s2) return 1.0;

        // Calculate Levenshtein distance
        const distance = this.levenshteinDistance(s1, s2);
        const maxLength = Math.max(s1.length, s2.length);

        // Convert distance to similarity (0-1)
        const similarity = 1 - (distance / maxLength);

        return Math.max(0, Math.min(1, similarity));
    }

    /**
     * Levenshtein distance algorithm
     */
    static levenshteinDistance(str1, str2) {
        const matrix = [];

        for (let i = 0; i <= str2.length; i++) {
            matrix[i] = [i];
        }

        for (let j = 0; j <= str1.length; j++) {
            matrix[0][j] = j;
        }

        for (let i = 1; i <= str2.length; i++) {
            for (let j = 1; j <= str1.length; j++) {
                if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
                    matrix[i][j] = matrix[i - 1][j - 1];
                } else {
                    matrix[i][j] = Math.min(
                        matrix[i - 1][j - 1] + 1, // substitution
                        matrix[i][j - 1] + 1,     // insertion
                        matrix[i - 1][j] + 1      // deletion
                    );
                }
            }
        }

        return matrix[str2.length][str1.length];
    }

    /**
     * Check if two strings are similar enough to be considered a match
     * @param {string} str1 
     * @param {string} str2 
     * @param {number} threshold - Minimum similarity (0-1), default 0.85
     * @returns {boolean}
     */
    static isMatch(str1, str2, threshold = 0.85) {
        const similarity = this.calculateSimilarity(str1, str2);
        return similarity >= threshold;
    }

    /**
     * Find best match from array of strings
     * @param {string} target - String to match
     * @param {Array<string>} candidates - Array of candidate strings
     * @param {number} threshold - Minimum similarity threshold
     * @returns {Object|null} { match: string, similarity: number, index: number }
     */
    static findBestMatch(target, candidates, threshold = 0.7) {
        let bestMatch = null;
        let bestSimilarity = 0;
        let bestIndex = -1;

        candidates.forEach((candidate, index) => {
            const similarity = this.calculateSimilarity(target, candidate);
            if (similarity > bestSimilarity && similarity >= threshold) {
                bestSimilarity = similarity;
                bestMatch = candidate;
                bestIndex = index;
            }
        });

        return bestMatch ? { match: bestMatch, similarity: bestSimilarity, index: bestIndex } : null;
    }
}

module.exports = TextSimilarity;
