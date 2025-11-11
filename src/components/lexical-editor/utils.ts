// src/components/lexical-editor/utils.ts
import { SerializedEditorState } from 'lexical';

// Prázdny, ale platný Lexical stav
const EMPTY_STATE = '{"root":{"children":[{"children":[],"direction":null,"format":"","indent":0,"type":"paragraph","version":1}],"direction":null,"format":"","indent":0,"type":"root","version":1}}';

// Funkcia, ktorá bezpečne spracuje akýkoľvek vstup a vráti platný JSON string
export function getInitialState(content: SerializedEditorState | string | null | undefined): string {
    if (!content) {
        return EMPTY_STATE;
    }
    // Ak je to už JSON objekt, preveď ho na string
    if (typeof content === 'object') {
        return JSON.stringify(content);
    }
    // Ak je to string, skúsime ho použiť. Ak zlyhá, vrátime prázdny stav.
    if (typeof content === 'string') {
        try {
            // Skúsime, či to nie je už platný JSON string
            JSON.parse(content);
            return content;
        } catch (e) {
            // Ak to nie je JSON, je to starý čistý text. Vygenerujeme nový platný JSON.
            const textState = JSON.parse(EMPTY_STATE);
            textState.root.children[0].children.push({
                type: 'text',
                version: 1,
                text: content,
            });
            return JSON.stringify(textState);
        }
    }
    // Fallback pre neznáme prípady
    return EMPTY_STATE;
}