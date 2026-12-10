import { Extension, InputRule, Node } from '@tiptap/core';
import { PluginKey } from '@tiptap/pm/state';
import Suggestion, { type SuggestionProps } from '@tiptap/suggestion';
import type { TopicHit } from '../lib/topics';

export type SugState = { query: string; items: TopicHit[]; pick: (hit: TopicHit) => void };

// Every paragraph picks its own direction from its first strong letter, so Arabic and English lines mix naturally.
export const Direction = Extension.create({
  name: 'direction',
  addGlobalAttributes() {
    return [
      {
        types: ['paragraph', 'heading', 'listItem', 'taskItem', 'blockquote'],
        attributes: {
          dir: {
            default: 'auto',
            parseHTML: (el) => el.getAttribute('dir') || 'auto',
            renderHTML: (attrs) => ({ dir: attrs.dir ?? 'auto' }),
          },
        },
      },
    ];
  },
});

// [[Topic title]]: a link to a topic, or a pending link when no topic has that title yet.
export const WikiLink = Node.create<{ resolve: (title: string) => string | null }>({
  name: 'wikiLink',
  group: 'inline',
  inline: true,
  atom: true,
  selectable: true,

  addOptions() {
    return { resolve: () => null };
  },
  addAttributes() {
    return {
      title: { default: '', rendered: false },
      topicId: { default: null, rendered: false },
    };
  },
  parseHTML() {
    return [
      {
        tag: 'span[data-wikilink]',
        getAttrs: (el) => {
          const e = el as HTMLElement;
          return { title: e.getAttribute('data-title') ?? '', topicId: e.getAttribute('data-topic-id') || null };
        },
      },
    ];
  },
  renderHTML({ node }) {
    return [
      'span',
      {
        'data-wikilink': '',
        'data-title': node.attrs.title,
        'data-topic-id': node.attrs.topicId ?? '',
        class: node.attrs.topicId ? 'wikilink' : 'wikilink pending',
      },
      node.attrs.title,
    ];
  },
  renderText({ node }) {
    return `[[${node.attrs.title}]]`;
  },
  addInputRules() {
    const type = this.type;
    const resolve = this.options.resolve;
    return [
      new InputRule({
        find: /\[\[([^[\]]+)\]\]$/,
        handler: ({ state, range, match }) => {
          const title = match[1].trim();
          if (!title) return;
          state.tr.replaceWith(range.from, range.to, type.create({ title, topicId: resolve(title) }));
        },
      }),
    ];
  },
});

const toState = (p: SuggestionProps<TopicHit>): SugState => ({
  query: p.query,
  items: p.items,
  pick: (hit) => p.command(hit),
});

// Typing [[ opens a list of topics above the keyboard.
export function wikiSuggestion(opts: { lookup: (query: string) => Promise<TopicHit[]>; setState: (s: SugState | null) => void }) {
  return Extension.create({
    name: 'wikiSuggestion',
    addProseMirrorPlugins() {
      return [
        Suggestion<TopicHit>({
          editor: this.editor,
          pluginKey: new PluginKey('wikiSuggestion'),
          char: '[[',
          allowSpaces: true,
          allowedPrefixes: null,
          items: ({ query }) => opts.lookup(query),
          command: ({ editor, range, props }) => {
            editor
              .chain()
              .focus()
              .insertContentAt(range, [
                { type: 'wikiLink', attrs: { title: props.title, topicId: props.topicId } },
                { type: 'text', text: ' ' },
              ])
              .run();
          },
          render: () => ({
            onStart: (p) => opts.setState(toState(p)),
            onUpdate: (p) => opts.setState(toState(p)),
            onKeyDown: () => false,
            onExit: () => opts.setState(null),
          }),
        }),
      ];
    },
  });
}
