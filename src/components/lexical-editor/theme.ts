// src/components/lexical-editor/theme.ts
import type { EditorThemeClasses } from 'lexical';
export const editorTheme: EditorThemeClasses = {
  // Základné štýly
  paragraph: 'mb-2',
  text: {
    bold: 'font-bold',
    italic: 'italic',
    underline: 'underline',
  },
  // KĽÚČOVÁ ZMENA: Pridáme štýly pre zoznamy
  list: {
    ol: 'list-decimal pl-6', // Použijeme 'pl-6' pre lepšie odsadenie
    ul: 'list-disc pl-6',
    listitem: 'mb-1',
    nested: {
      listitem: 'list-none',
    },
  },
  // Tu môžeme pridať ďalšie, napr. pre nadpisy
  heading: {
    h1: 'text-2xl font-bold mb-4', // Zmenšené
    h2: 'text-xl font-semibold mb-3', // Zmenšené
    h3: 'text-lg font-semibold mb-2', // NOVÉ
    h4: 'text-base font-semibold mb-1', // NOVÉ
  },
  code: 'bg-muted p-1 rounded-sm font-mono text-sm',
  codeHighlight: {
    'atrule': 'text-purple-600',
    'attr': 'text-purple-600',
    // ... (ďalšie farby pre syntax highlighting) ...
  },
  link: 'text-primary underline',
  table: 'w-full border-collapse border border-border',
  tableCell: 'border border-border p-2',
  tableHeader: 'bg-muted font-bold',
};