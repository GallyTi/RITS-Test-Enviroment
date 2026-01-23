'use client';
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import { useCallback, useEffect, useState } from 'react';
import {
  $getSelection, $isRangeSelection, FORMAT_TEXT_COMMAND, FORMAT_ELEMENT_COMMAND,
  SELECTION_CHANGE_COMMAND, CAN_UNDO_COMMAND, CAN_REDO_COMMAND,
  UNDO_COMMAND, REDO_COMMAND, $isRootOrShadowRoot,
  INDENT_CONTENT_COMMAND,
  KEY_DOWN_COMMAND,
  OUTDENT_CONTENT_COMMAND
} from 'lexical';
import { $isLinkNode, TOGGLE_LINK_COMMAND } from '@lexical/link';
import { $isListItemNode, $isListNode, INSERT_ORDERED_LIST_COMMAND, INSERT_UNORDERED_LIST_COMMAND, ListNode, REMOVE_LIST_COMMAND, INSERT_CHECK_LIST_COMMAND} from '@lexical/list';
import { $getNearestNodeOfType, $wrapNodeInElement } from '@lexical/utils';
import { $isHeadingNode, $isQuoteNode, $createHeadingNode, $createQuoteNode, HeadingTagType } from '@lexical/rich-text';
import { $createCodeNode, $isCodeNode } from '@lexical/code';
import { $createParagraphNode } from 'lexical';
import { $patchStyleText, $setBlocksType } from '@lexical/selection';
import {
  Bold, Italic, Underline, List, ListOrdered, Undo, Redo, AlignLeft, AlignCenter, AlignRight, Quote,
  Palette, Link2, Code, Strikethrough, Subscript, Superscript, CheckSquare, Indent, Outdent, Eraser
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { INSERT_HORIZONTAL_RULE_COMMAND } from '@lexical/react/LexicalHorizontalRuleNode';
import { INSERT_TABLE_COMMAND } from '@lexical/table';
import DropDown from './DropDown';

const blockTypeToBlockName = {
    h1: 'Heading 1', h2: 'Heading 2', h3: 'Heading 3', h4: 'Heading 4',
    paragraph: 'Normal', quote: 'Quote', ul: 'Bulleted List', ol: 'Numbered List',
    check: 'Check List',
    code: 'Code Block',
};

export default function ToolbarPlugin() {
    const [editor] = useLexicalComposerContext();
    const [isBold, setIsBold] = useState(false);
    const [isItalic, setIsItalic] = useState(false);
    const [isUnderline, setIsUnderline] = useState(false);
    const [isStrikethrough, setIsStrikethrough] = useState(false);
    const [isSubscript, setIsSubscript] = useState(false);
    const [isSuperscript, setIsSuperscript] = useState(false);
    const [canUndo, setCanUndo] = useState(false);
    const [canRedo, setCanRedo] = useState(false);
    const [isLink, setIsLink] = useState(false);
    const [isCode, setIsCode] = useState(false);
    const [blockType, setBlockType] = useState<keyof typeof blockTypeToBlockName>('paragraph');
    const [fontColor, setFontColor] = useState('#000');

    const updateToolbar = useCallback(() => {
        const selection = $getSelection();
        if ($isRangeSelection(selection)) {
            // Formátovanie textu
            setIsBold(selection.hasFormat('bold'));
            setIsItalic(selection.hasFormat('italic'));
            setIsUnderline(selection.hasFormat('underline'));
            setIsStrikethrough(selection.hasFormat('strikethrough'));
            setIsSubscript(selection.hasFormat('subscript'));
            setIsSuperscript(selection.hasFormat('superscript'));
            setIsCode(selection.hasFormat('code'));
            
            const node = selection.anchor.getNode();
            const parent = node.getParent();
            setIsLink($isLinkNode(parent) || $isLinkNode(node));

            // Typ bloku
            const anchorNode = selection.anchor.getNode();
            const element = anchorNode.getKey() === 'root' ? anchorNode : $findMatchingParent(anchorNode, (e) => { const parent = e.getParent(); return parent !== null && $isRootOrShadowRoot(parent); });
            if (element) {
                if ($isListNode(element)) {
                    const parentList = $getNearestNodeOfType<ListNode>(anchorNode, ListNode);
                    const type = parentList ? parentList.getTag() : element.getTag();
                    // @ts-expect-error: 'check' exists in updated lexical list types but typescript might complain if deps aren't perfect
                    setBlockType(type === 'check' ? 'check' : (type === 'ul' ? 'ul' : 'ol'));
                } else {
                    const type = $isHeadingNode(element) ? element.getTag() : $isQuoteNode(element) ? 'quote' : $isCodeNode(element) ? 'code' : element.getType();
                    if (type in blockTypeToBlockName) {
                        setBlockType(type as keyof typeof blockTypeToBlockName);
                    }
                }
            }
        }
    }, [editor]);

    const insertTable = () => { editor.dispatchCommand(INSERT_TABLE_COMMAND, { columns: '3', rows: '3' }); };
    const insertRule = () => { editor.dispatchCommand(INSERT_HORIZONTAL_RULE_COMMAND, undefined); };

    // Clear formatting helper
    const clearFormatting = useCallback(() => {
        editor.update(() => {
            const selection = $getSelection();
            if ($isRangeSelection(selection)) {
                selection.getNodes().forEach((node) => {
                    if ($isLinkNode(node)) {
                       const parent = node.getParent();
                       // Unwrap link logic simplified for brevity - usually involves reparenting children
                    }
                    // This is a simplification. A robust clear formatting function is complex in Lexical.
                    // For now we just clear basic formats.
                });
                // Clear inline formats
                ['bold', 'italic', 'underline', 'strikethrough', 'subscript', 'superscript', 'code'].forEach(format => {
                     if (selection.hasFormat(format as any)) {
                         editor.dispatchCommand(FORMAT_TEXT_COMMAND, format as any);
                     }
                });
                // Reset style
                $patchStyleText(selection, {});
            }
        });
    }, [editor]);

    useEffect(() => {
        return editor.registerUpdateListener(({ editorState }) => {
        editorState.read(() => { updateToolbar(); });
        });
    }, [updateToolbar, editor]);
    
    useEffect(() => {
        // Tento listener rieši IBA Tab a Shift+Tab
        return editor.registerCommand(
            KEY_DOWN_COMMAND,
            (event) => {
                if (event.key === 'Tab') {
                    const selection = $getSelection();
                    if ($isRangeSelection(selection)) {
                        event.preventDefault();
                        editor.dispatchCommand(
                            event.shiftKey ? OUTDENT_CONTENT_COMMAND : INDENT_CONTENT_COMMAND,
                            undefined
                        );
                        return true;
                    }
                }
                return false;
            },
            1, // Vysoká priorita, aby sa spustil ako prvý
        );
    }, [editor]);
    
    const formatParagraph = () => {
        editor.update(() => {
        const selection = $getSelection();
        if ($isRangeSelection(selection)) {
            $getSelection()?.getNodes().forEach(node => {
                const parent = node.getParent();
                if ($isListNode(parent)) {
                    editor.dispatchCommand(REMOVE_LIST_COMMAND, undefined);
                }
                if ($isHeadingNode(parent) || $isQuoteNode(parent)) {
                    parent.replace($createParagraphNode().append(...parent.getChildren()));
                }
            });
        }
        });
    };

    const formatHeading = (headingSize: HeadingTagType) => {
        editor.update(() => {
        const selection = $getSelection();
        if ($isRangeSelection(selection)) {
            for (const node of selection.getNodes()) {
            const parent = node.getParent();
            if (parent && !$isRootOrShadowRoot(parent)) {
                if (!$isHeadingNode(parent) || parent.getTag() !== headingSize) {
                    parent.replace($createHeadingNode(headingSize).append(...parent.getChildren()));
                }
            }
            }
        }
        });
    };

    const formatQuote = () => {
        editor.update(() => {
        const selection = $getSelection();
        if ($isRangeSelection(selection)) {
            $getSelection()?.getNodes().forEach(node => {
                const parent = node.getParent();
                if (!$isQuoteNode(parent)) {
                    const newQuote = $createQuoteNode().append(...(parent ? parent.getChildren() : [node]));
                    if(parent) parent.replace(newQuote);
                }
            });
        }
        });
    };

    const formatCodeBlock = () => {
        if (blockType !== 'code') {
            editor.update(() => {
                const selection = $getSelection();
                if ($isRangeSelection(selection)) {
                    $setBlocksType(selection, () => $createCodeNode());
                }
            });
        } else {
            formatParagraph();
        }
    };


    const insertLink = useCallback(() => {
        if (!isLink) {
            const url = prompt("Enter the URL:");
            if (url) {
                editor.dispatchCommand(TOGGLE_LINK_COMMAND, url);
            }
        } else {
            editor.dispatchCommand(TOGGLE_LINK_COMMAND, null);
        }
    }, [editor, isLink]);

    const applyStyleText = useCallback((styles: Record<string, string>) => {
        editor.update(() => {
        const selection = $getSelection();
        if ($isRangeSelection(selection)) {
            $patchStyleText(selection, styles);
        }
        });
    }, [editor]);

    return (
        <div className="flex flex-wrap items-center gap-1 p-1 border-b mb-1 bg-muted/50 rounded-t-md">
            {/* Sekcia 1: História a Základné Bloky */}
            <Button size="icon" variant="ghost" disabled={!canUndo} onClick={() => editor.dispatchCommand(UNDO_COMMAND, undefined)} aria-label="Undo">
                <Undo className="h-4 w-4" />
            </Button>
            <Button size="icon" variant="ghost" disabled={!canRedo} onClick={() => editor.dispatchCommand(REDO_COMMAND, undefined)} aria-label="Redo">
                <Redo className="h-4 w-4" />
            </Button>
            <div className="h-6 w-px bg-border mx-1" />

            <Select value={blockType} onValueChange={(value) => {
                if (value === 'paragraph') formatParagraph();
                else if (value === 'h1') formatHeading('h1');
                else if (value === 'h2') formatHeading('h2');
                else if (value === 'h3') formatHeading('h3');
                else if (value === 'h4') formatHeading('h4');
                else if (value === 'quote') formatQuote();
                else if (value === 'ul') editor.dispatchCommand(INSERT_UNORDERED_LIST_COMMAND, undefined);
                else if (value === 'ol') editor.dispatchCommand(INSERT_ORDERED_LIST_COMMAND, undefined);
                else if (value === 'check') editor.dispatchCommand(INSERT_CHECK_LIST_COMMAND, undefined);
                else if (value === 'code') formatCodeBlock();
            }}>
                <SelectTrigger className="w-[120px] h-8">
                    <SelectValue placeholder="Block Type" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="paragraph">Normal</SelectItem>
                    <SelectItem value="h1">Heading 1</SelectItem>
                    <SelectItem value="h2">Heading 2</SelectItem>
                    <SelectItem value="h3">Heading 3</SelectItem>
                    <SelectItem value="h4">Heading 4</SelectItem>
                    <SelectItem value="ul">Bulleted List</SelectItem>
                    <SelectItem value="ol">Numbered List</SelectItem>
                    <SelectItem value="check">Check List</SelectItem>
                    <SelectItem value="quote">Quote</SelectItem>
                    <SelectItem value="code">Code Block</SelectItem>
                </SelectContent>
            </Select>
            <div className="h-6 w-px bg-border mx-1" />

            {/* Sekcia 2: Formátovanie Textu */}
            <Button size="icon" variant={isBold ? 'default' : 'ghost'} onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'bold')} aria-label="Bold"><Bold className="h-4 w-4" /></Button>
            <Button size="icon" variant={isItalic ? 'default' : 'ghost'} onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'italic')} aria-label="Italic"><Italic className="h-4 w-4" /></Button>
            <Button size="icon" variant={isUnderline ? 'default' : 'ghost'} onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'underline')} aria-label="Underline"><Underline className="h-4 w-4" /></Button>
            <Button size="icon" variant={isStrikethrough ? 'default' : 'ghost'} onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'strikethrough')} aria-label="Strikethrough"><Strikethrough className="h-4 w-4" /></Button>
            <Button size="icon" variant={isSubscript ? 'default' : 'ghost'} onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'subscript')} aria-label="Subscript"><Subscript className="h-4 w-4" /></Button>
            <Button size="icon" variant={isSuperscript ? 'default' : 'ghost'} onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'superscript')} aria-label="Superscript"><Superscript className="h-4 w-4" /></Button>
            <Button size="icon" variant="ghost" onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'code')} aria-label="Inline Code"><Code className="h-4 w-4" /></Button>
            <Button size="icon" variant={isLink ? 'default' : 'ghost'} onClick={insertLink} aria-label="Link"><Link2 className="h-4 w-4" /></Button>
            <Button size="icon" variant="ghost" onClick={clearFormatting} aria-label="Clear Formatting"><Eraser className="h-4 w-4" /></Button>
            
            <Popover>
                <PopoverTrigger asChild><Button size="icon" variant="ghost" aria-label="Colors"><Palette className="h-4 w-4" /></Button></PopoverTrigger>
                <PopoverContent className="w-auto p-2">
                    <p className="text-xs mb-1 font-semibold">Color</p>
                    <div className="flex gap-1 flex-wrap w-40">
                        <button className="h-6 w-6 rounded-full bg-black dark:bg-white border" onClick={() => applyStyleText({ color: 'inherit' })} title="Default" />
                        <button className="h-6 w-6 rounded-full bg-gray-500" onClick={() => applyStyleText({ color: 'gray' })} />
                        <button className="h-6 w-6 rounded-full bg-red-500" onClick={() => applyStyleText({ color: 'red' })} />
                        <button className="h-6 w-6 rounded-full bg-orange-500" onClick={() => applyStyleText({ color: 'orange' })} />
                        <button className="h-6 w-6 rounded-full bg-yellow-500" onClick={() => applyStyleText({ color: 'gold' })} />
                        <button className="h-6 w-6 rounded-full bg-green-500" onClick={() => applyStyleText({ color: 'green' })} />
                        <button className="h-6 w-6 rounded-full bg-blue-500" onClick={() => applyStyleText({ color: 'blue' })} />
                        <button className="h-6 w-6 rounded-full bg-purple-500" onClick={() => applyStyleText({ color: 'purple' })} />
                    </div>
                    <p className="text-xs mt-2 mb-1 font-semibold">Background</p>
                    <div className="flex gap-1 flex-wrap w-40">
                        <button className="h-6 w-6 rounded-full bg-transparent border" onClick={() => applyStyleText({ 'background-color': 'transparent' })} title="None" />
                        <button className="h-6 w-6 rounded-full bg-yellow-200" onClick={() => applyStyleText({ 'background-color': '#fef08a' })} />
                        <button className="h-6 w-6 rounded-full bg-red-200" onClick={() => applyStyleText({ 'background-color': '#fecaca' })} />
                        <button className="h-6 w-6 rounded-full bg-green-200" onClick={() => applyStyleText({ 'background-color': '#bbf7d0' })} />
                        <button className="h-6 w-6 rounded-full bg-blue-200" onClick={() => applyStyleText({ 'background-color': '#bfdbfe' })} />
                    </div>
                </PopoverContent>
            </Popover>
            <div className="h-6 w-px bg-border mx-1" />
            
            {/* Sekcia 3: Vkladanie a Zarovnanie */}
            <Button size="icon" variant="ghost" onClick={() => editor.dispatchCommand(OUTDENT_CONTENT_COMMAND, undefined)} aria-label="Outdent"><Outdent className="h-4 w-4" /></Button>
            <Button size="icon" variant="ghost" onClick={() => editor.dispatchCommand(INDENT_CONTENT_COMMAND, undefined)} aria-label="Indent"><Indent className="h-4 w-4" /></Button>
            <Button size="icon" variant="ghost" onClick={() => editor.dispatchCommand(INSERT_CHECK_LIST_COMMAND, undefined)} aria-label="Checklist"><CheckSquare className="h-4 w-4" /></Button>

            <DropDown buttonLabel={<>+ Insert</>}>
              <div className="flex flex-col gap-1 w-40">
                  <Button onClick={insertTable} variant="ghost" className="justify-start">Table</Button>
                  <Button onClick={insertRule} variant="ghost" className="justify-start">Horizontal Rule</Button>
              </div>
            </DropDown>
            <div className="h-6 w-px bg-border mx-1" />

            <Button size="icon" variant="ghost" onClick={() => editor.dispatchCommand(FORMAT_ELEMENT_COMMAND, 'left')} aria-label="Align Left">
                <AlignLeft className="h-4 w-4" />
            </Button>
            <Button size="icon" variant="ghost" onClick={() => editor.dispatchCommand(FORMAT_ELEMENT_COMMAND, 'center')} aria-label="Align Center">
                <AlignCenter className="h-4 w-4" />
            </Button>
            <Button size="icon" variant="ghost" onClick={() => editor.dispatchCommand(FORMAT_ELEMENT_COMMAND, 'right')} aria-label="Align Right">
                <AlignRight className="h-4 w-4" />
            </Button>
        </div>
    );
}

function $findMatchingParent(startingNode: any, findFn: (node: any) => boolean) {
    let curr = startingNode;
    while (curr !== null) {
      if (findFn(curr)) return curr;
      curr = curr.getParent();
    }
    return null;
}
