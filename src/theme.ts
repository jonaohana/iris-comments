import { createContext, useContext } from 'react';

/** Colors the host app can pass to restyle the comment components. */
export interface CommentTheme {
  background: string;       // panel background
  surface: string;          // pills, buttons, inactive chips
  border: string;
  text: string;             // primary text
  textMuted: string;        // secondary text / timestamps / actions
  textFaint: string;        // placeholders / empty state
  accent: string;           // active sort, links, send icon, avatar fallback
  inputBackground: string;  // text input fill
  gutter?: number;          // side padding of the thread and the input, to line up with the page around (default 12 and 8)
  touch?: boolean;          // phones: 44px targets, and 16px typed text so iOS Safari doesn't zoom in
}

export const DEFAULT_COMMENT_THEME: CommentTheme = {
  background: '#fff',
  surface: '#f0f0f0',
  border: '#e0e0e0',
  text: '#000',
  textMuted: '#666',
  textFaint: '#999',
  accent: '#007AFF',
  inputBackground: '#f8f8f8',
};

export const CommentThemeContext = createContext<CommentTheme>(DEFAULT_COMMENT_THEME);

export const useCommentTheme = () => useContext(CommentThemeContext);
