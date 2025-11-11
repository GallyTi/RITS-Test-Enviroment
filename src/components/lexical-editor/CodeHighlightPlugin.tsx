'use client';
import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import { $getNodeByKey, TextNode } from "lexical";
import { useEffect } from "react";
import prism from 'prismjs';
import { $isCodeNode } from "@lexical/code";

export default function CodeHighlightPlugin() {
    const [editor] = useLexicalComposerContext();
    useEffect(() => {
        return editor.registerNodeTransform(TextNode, (node) => {
            const parent = node.getParent();
            if ($isCodeNode(parent)) {
                const element = editor.getElementByKey(parent.getKey());
                if (element) {
                    prism.highlightElement(element);
                }
            }
        });
    }, [editor]);
    return null;
}