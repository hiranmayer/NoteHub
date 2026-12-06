import { useEffect } from 'react'
import { useEditor, useEditorState, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import {
  Bold, Italic, Strikethrough,
  Heading1, Heading2, List, ListOrdered,
  Quote, Undo2, Redo2
} from 'lucide-react'

export default function RichTextEditor({ content, onChange, onSaveShortcut }) {
  const editor = useEditor({
    extensions: [StarterKit],
    content: content || '',
    immediatelyRender: false,
    onUpdate: ({ editor: updatedEditor }) => {
      onChange(updatedEditor.getHTML())
    },
    editorProps: {
      attributes: {
        class: 'tiptap-editor',
        spellcheck: 'true',
        'aria-label': 'Note content editor',
      },
    },
  })

  const editorState = useEditorState({
    editor,
    selector: ({ editor: currentEditor }) => {
      if (!currentEditor) return null
      const text = currentEditor.getText()
      return {
        bold: currentEditor.isActive('bold'),
        italic: currentEditor.isActive('italic'),
        strike: currentEditor.isActive('strike'),
        heading1: currentEditor.isActive('heading', { level: 1 }),
        heading2: currentEditor.isActive('heading', { level: 2 }),
        bulletList: currentEditor.isActive('bulletList'),
        orderedList: currentEditor.isActive('orderedList'),
        blockquote: currentEditor.isActive('blockquote'),
        canUndo: currentEditor.can().undo(),
        canRedo: currentEditor.can().redo(),
        text,
      }
    },
  })

  useEffect(() => {
    if (!editor) return
    if (editor.getHTML() !== (content || '')) {
      editor.commands.setContent(content || '', false)
    }
  }, [editor, content])

  useEffect(() => {
    if (!editor) return

    const handleShortcut = (event) => {
      if (!(event.metaKey || event.ctrlKey)) return

      const key = event.key.toLowerCase()
      if (key === 'b') {
        event.preventDefault()
        editor.chain().focus().toggleBold().run()
      } else if (key === 'i') {
        event.preventDefault()
        editor.chain().focus().toggleItalic().run()
      } else if (key === 's') {
        event.preventDefault()
        onSaveShortcut?.()
      }
    }

    window.addEventListener('keydown', handleShortcut)
    return () => window.removeEventListener('keydown', handleShortcut)
  }, [editor, onSaveShortcut])

  if (!editor) return <div className="editor-loading">Loading editor...</div>

  const wordCount = editorState?.text?.trim()
    ? editorState.text.trim().split(/\s+/).length
    : 0
  const characterCount = editorState?.text?.length || 0

  const tools = [
    {
      icon: Bold,
      label: 'Bold',
      action: () => editor.chain().focus().toggleBold().run(),
      active: Boolean(editorState?.bold),
    },
    {
      icon: Italic,
      label: 'Italic',
      action: () => editor.chain().focus().toggleItalic().run(),
      active: Boolean(editorState?.italic),
    },
    {
      icon: Strikethrough,
      label: 'Strikethrough',
      action: () => editor.chain().focus().toggleStrike().run(),
      active: Boolean(editorState?.strike),
    },
    {
      icon: Heading1,
      label: 'Heading 1',
      action: () => editor.chain().focus().toggleHeading({ level: 1 }).run(),
      active: Boolean(editorState?.heading1),
    },
    {
      icon: Heading2,
      label: 'Heading 2',
      action: () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
      active: Boolean(editorState?.heading2),
    },
    {
      icon: List,
      label: 'Bullet list',
      action: () => editor.chain().focus().toggleBulletList().run(),
      active: Boolean(editorState?.bulletList),
    },
    {
      icon: ListOrdered,
      label: 'Numbered list',
      action: () => editor.chain().focus().toggleOrderedList().run(),
      active: Boolean(editorState?.orderedList),
    },
    {
      icon: Quote,
      label: 'Blockquote',
      action: () => editor.chain().focus().toggleBlockquote().run(),
      active: Boolean(editorState?.blockquote),
    },
  ]

  const preserveSelection = (event) => event.preventDefault()

  return (
    <div className="rich-editor">
      <div className="editor-toolbar" role="toolbar" aria-label="Text formatting">
        {tools.map(({ icon: Icon, label, action, active }) => (
          <button
            key={label}
            type="button"
            title={label}
            aria-label={label}
            aria-pressed={active}
            className={`toolbar-btn ${active ? 'active' : ''}`}
            onMouseDown={preserveSelection}
            onClick={action}
          >
            <Icon size={17} aria-hidden="true" />
          </button>
        ))}

        <div className="toolbar-divider" aria-hidden="true" />

        <button
          type="button"
          title="Undo"
          aria-label="Undo"
          className="toolbar-btn"
          onMouseDown={preserveSelection}
          onClick={() => editor.chain().focus().undo().run()}
          disabled={!editorState?.canUndo}
        >
          <Undo2 size={17} aria-hidden="true" />
        </button>

        <button
          type="button"
          title="Redo"
          aria-label="Redo"
          className="toolbar-btn"
          onMouseDown={preserveSelection}
          onClick={() => editor.chain().focus().redo().run()}
          disabled={!editorState?.canRedo}
        >
          <Redo2 size={17} aria-hidden="true" />
        </button>
      </div>

      <EditorContent editor={editor} />
      <div className="editor-stats" aria-live="polite">
        <span>{wordCount} words</span>
        <span>{characterCount} characters</span>
      </div>
    </div>
  )
}
