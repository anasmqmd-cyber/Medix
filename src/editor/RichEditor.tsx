import { EditorContent, useEditor, type Editor, type JSONContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import TaskItem from '@tiptap/extension-task-item';
import TaskList from '@tiptap/extension-task-list';
import { useRef, useState, type ReactNode } from 'react';
import { useLang } from '../lib/lang';
import type { TopicHit } from '../lib/topics';
import { useKeyboardInset } from '../lib/useKeyboardInset';
import { Direction, WikiLink, wikiSuggestion, type SugState } from './extensions';

const BAR_H = 52;

type Props = {
  initialContent: JSONContent | null;
  placeholder: string;
  autofocus?: boolean;
  resolveTitle: (title: string) => string | null;
  lookup: (query: string) => Promise<TopicHit[]>;
  onChange: (json: JSONContent, text: string) => void;
  toolbarExtra?: ReactNode;
};

// Keep the keyboard open when a toolbar button is tapped.
const keep = (e: { preventDefault: () => void }) => e.preventDefault();

function Btn({ label, active, onRun, children }: { label: string; active?: boolean; onRun: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      className={'fmt' + (active ? ' on' : '')}
      aria-label={label}
      aria-pressed={active ?? false}
      onPointerDown={keep}
      onMouseDown={keep}
      onClick={onRun}
    >
      {children}
    </button>
  );
}

export function RichEditor({ initialContent, placeholder, autofocus, resolveTitle, lookup, onChange, toolbarExtra }: Props) {
  const { t } = useLang();
  const inset = useKeyboardInset();
  const [sug, setSug] = useState<SugState | null>(null);
  const refs = useRef({ resolveTitle, lookup, onChange });
  refs.current = { resolveTitle, lookup, onChange };

  const editor: Editor | null = useEditor(
    {
      autofocus: autofocus ? 'end' : false,
      content: initialContent ?? undefined,
      extensions: [
        StarterKit.configure({ heading: { levels: [2, 3] } }),
        Placeholder.configure({ placeholder }),
        TaskList,
        TaskItem.configure({ nested: true }),
        Direction,
        WikiLink.configure({ resolve: (title: string) => refs.current.resolveTitle(title) }),
        wikiSuggestion({ lookup: (q) => refs.current.lookup(q), setState: setSug }),
      ],
      editorProps: {
        attributes: { class: 'prose', autocapitalize: 'sentences', spellcheck: 'true' },
        scrollMargin: { top: 90, bottom: 140, left: 0, right: 0 },
        scrollThreshold: { top: 90, bottom: 140, left: 0, right: 0 },
      },
      onUpdate: ({ editor: e }) => refs.current.onChange(e.getJSON(), e.getText()),
    },
    [],
  );

  const showSug = sug !== null && sug.query.length <= 50 && !sug.query.includes(']');
  const query = sug?.query.trim() ?? '';
  const exact = sug?.items.some((i) => i.title.toLowerCase() === query.toLowerCase()) ?? false;

  return (
    <>
      <EditorContent editor={editor} className="editor" />

      {showSug && sug && (
        <div className="sug" style={{ bottom: inset + BAR_H }} role="listbox">
          {sug.items.map((hit) => (
            <button key={hit.topicId ?? hit.title} type="button" className="sug-item" onPointerDown={keep} onMouseDown={keep} onClick={() => sug.pick(hit)}>
              {hit.title}
            </button>
          ))}
          {query.length > 0 && !exact && (
            <button type="button" className="sug-item new" onPointerDown={keep} onMouseDown={keep} onClick={() => sug.pick({ title: query, topicId: null })}>
              {t('createLink', { title: query })}
            </button>
          )}
        </div>
      )}

      <div className="kbbar" style={{ bottom: inset }}>
        {toolbarExtra}
        {editor && (
          <>
            <Btn label={t('fmtBold')} active={editor.isActive('bold')} onRun={() => editor.chain().focus().toggleBold().run()}>
              <b>B</b>
            </Btn>
            <Btn label={t('fmtItalic')} active={editor.isActive('italic')} onRun={() => editor.chain().focus().toggleItalic().run()}>
              <i>I</i>
            </Btn>
            <Btn label={t('fmtHeading')} active={editor.isActive('heading', { level: 2 })} onRun={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}>
              H
            </Btn>
            <Btn label={t('fmtBullets')} active={editor.isActive('bulletList')} onRun={() => editor.chain().focus().toggleBulletList().run()}>
              •
            </Btn>
            <Btn label={t('fmtNumbers')} active={editor.isActive('orderedList')} onRun={() => editor.chain().focus().toggleOrderedList().run()}>
              1.
            </Btn>
            <Btn label={t('fmtChecklist')} active={editor.isActive('taskList')} onRun={() => editor.chain().focus().toggleTaskList().run()}>
              ☑
            </Btn>
            <Btn label={t('fmtLink')} onRun={() => editor.chain().focus().insertContent('[[').run()}>
              [[ ]]
            </Btn>
          </>
        )}
      </div>
    </>
  );
}
