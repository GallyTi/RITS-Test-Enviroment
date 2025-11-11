// src/components/lexical-editor/Viewer.tsx
'use client';
import { LexicalComposer } from '@lexical/react/LexicalComposer';
import { RichTextPlugin } from '@lexical/react/LexicalRichTextPlugin';
import { ContentEditable } from '@lexical/react/LexicalContentEditable';
import { LexicalErrorBoundary } from '@lexical/react/LexicalErrorBoundary';
import { SerializedEditorState } from 'lexical';

import { editorTheme } from './theme';
import { editorNodes } from './nodes';
import { getInitialState } from './utils';

interface ViewerProps {
  content: SerializedEditorState | string | null | undefined;
}

export default function Viewer({ content }: ViewerProps) {
  const initialConfig = {
    namespace: 'Viewer',
    theme: editorTheme,
    nodes: editorNodes,
    editorState: getInitialState(content),
    editable: false,
    onError: (error: Error) => { console.error(error); },
  };

  return (
    <LexicalComposer initialConfig={initialConfig}>
      <div className="prose dark:prose-invert max-w-none">
        <RichTextPlugin
          contentEditable={<ContentEditable />}
          placeholder={null}
          ErrorBoundary={LexicalErrorBoundary}
        />
      </div>
    </LexicalComposer>
  );
}