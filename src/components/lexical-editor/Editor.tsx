'use client';

import { LexicalComposer } from '@lexical/react/LexicalComposer';
import { RichTextPlugin } from '@lexical/react/LexicalRichTextPlugin';
import { ContentEditable } from '@lexical/react/LexicalContentEditable';
import { HistoryPlugin } from '@lexical/react/LexicalHistoryPlugin';
import { OnChangePlugin } from '@lexical/react/LexicalOnChangePlugin';
import { ListPlugin } from '@lexical/react/LexicalListPlugin'; // Import je už správny
import { LexicalErrorBoundary } from '@lexical/react/LexicalErrorBoundary';
import { EditorState, LexicalEditor, SerializedEditorState } from 'lexical';

import { editorTheme } from './theme';
import { editorNodes } from './nodes';
import ToolbarPlugin from './ToolbarPlugin';
import { TablePlugin } from '@lexical/react/LexicalTablePlugin';
import CodeHighlightPlugin from './CodeHighlightPlugin';
import { HorizontalRulePlugin } from '@lexical/react/LexicalHorizontalRulePlugin';

import { LinkPlugin } from '@lexical/react/LexicalLinkPlugin';
import { CheckListPlugin } from '@lexical/react/LexicalCheckListPlugin';

interface EditorProps {
  onChange: (editorState: EditorState, editor: LexicalEditor) => void;
  initialState?: SerializedEditorState | string | null;
}

export default function Editor({ onChange, initialState }: EditorProps) {
    const initialConfig = {
        namespace: 'MyEditor',
        theme: editorTheme,
        nodes: editorNodes,
        editorState: initialState ? JSON.stringify(initialState) : undefined,
        onError: (error: Error) => {
        console.error(error);
        },
    };

    return (
        <LexicalComposer initialConfig={initialConfig}>
        <div className="relative border rounded-md">
            <ToolbarPlugin />
            <div className="relative p-2">
                <RichTextPlugin contentEditable={<ContentEditable className="p-2 min-h-[150px] focus:outline-none resize-y" />}
                placeholder={<div className="absolute top-2 left-2 text-muted-foreground pointer-events-none">Enter some text...</div>}
                ErrorBoundary={LexicalErrorBoundary} />
                <HistoryPlugin />
                <OnChangePlugin onChange={onChange} />
                <ListPlugin />
                <LinkPlugin />
                <TablePlugin />
                <HorizontalRulePlugin />
                <CodeHighlightPlugin />
                <CheckListPlugin />
            </div>
        </div>
        </LexicalComposer>
    );
}