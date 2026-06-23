// src/components/Blog/MyEditor.jsx
import React from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import './MyEditor.css'; // We will create this file for styling

// A simple toolbar component for the editor
const MenuBar = ({ editor }) => {
    if (!editor) {
        return null;
    }

    return (
        <div className="editor-toolbar">
            <button type="button" onClick={() => editor.chain().focus().toggleBold().run()} className={editor.isActive('bold') ? 'is-active' : ''}>Bold</button>
            <button type="button" onClick={() => editor.chain().focus().toggleItalic().run()} className={editor.isActive('italic') ? 'is-active' : ''}>Italic</button>
            <button type="button" onClick={() => editor.chain().focus().setParagraph().run()} className={editor.isActive('paragraph') ? 'is-active' : ''}>Paragraph</button>
            <button type="button" onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} className={editor.isActive('heading', { level: 1 }) ? 'is-active' : ''}>H1</button>
            <button type="button" onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} className={editor.isActive('heading', { level: 2 }) ? 'is-active' : ''}>H2</button>
            <button type="button" onClick={() => editor.chain().focus().toggleBulletList().run()} className={editor.isActive('bulletList') ? 'is-active' : ''}>Bullet List</button>
        </div>
    );
};


// The `value` and `onChange` props are automatically passed by the Ant Design `Form.Item`
const MyEditor = ({ value, onChange }) => {
    const editor = useEditor({
        extensions: [StarterKit],
        // 1. Set the editor's initial content from the form's value
        content: value,
        // 2. This is the crucial part: When the user types in the editor...
        onUpdate: ({ editor }) => {
            // ...get the latest HTML content...
            const html = editor.getHTML();
            // ...and call the `onChange` function from the Form to update its state.
            // We check for an "empty" editor to pass an empty string instead of `<p></p>`.
            onChange(html === '<p></p>' ? '' : html);
        },
    });

    // 3. This `useEffect` hook handles changes coming from the *form* to the *editor*.
    // This is necessary for when you load data into the form or reset it.
    React.useEffect(() => {
        if (editor) {
            // If the form's value (`value`) is different from the editor's current content...
            if (value !== editor.getHTML()) {
                // ...update the editor's content with the new value.
                // `setContent` will replace the entire document.
                editor.commands.setContent(value || '');
            }
        }
    }, [value, editor]); // Re-run this check only when the form's value or the editor instance changes.


    return (
        <div className="tiptap-editor-container">
            <MenuBar editor={editor} />
            <EditorContent editor={editor} />
        </div>
    );
};

export default MyEditor;