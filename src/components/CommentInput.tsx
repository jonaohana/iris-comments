import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CommentInputProps } from '../types';
import { useCommentTheme } from '../theme';

export const CommentInput: React.FC<CommentInputProps> = ({
  onSubmit,
  placeholder = 'Write a comment...',
  autoFocus = false,
  initialValue = '',
  onCancel,
  showCancel = false,
  lockedMessage,
  onLockedPress,
}) => {
  const t = useCommentTheme();
  // A reply or an edit (they can be cancelled) sits inside the thread, which has the padding already.
  const gutter = showCancel || t.gutter === undefined ? null : { paddingHorizontal: t.gutter };
  const [text, setText] = useState(initialValue);
  const pad = t.touch ? (TOUCH - INPUT_LINE_HEIGHT) / 2 : INPUT_VERTICAL_PADDING;
  // Auto-grow: start as a single, vertically centered line (RN-web renders multiline as a 2-row <textarea>).
  const [contentHeight, setContentHeight] = useState(INPUT_LINE_HEIGHT);
  const field = useRef<TextInput>(null);
  // Web: a textarea's content size is never smaller than the box itself, so growing by it runs away to the maximum. Measure it folded up.
  useEffect(() => {
    const el = field.current as unknown as HTMLTextAreaElement | null;
    if (Platform.OS !== 'web' || !el?.style) return;
    const before = el.style.height;
    el.style.height = '0px';
    const inner = el.scrollHeight - pad * 2;
    el.style.height = before;
    setContentHeight(text ? Math.max(INPUT_LINE_HEIGHT, inner) : INPUT_LINE_HEIGHT);
  }, [text, pad]);
  const inputHeight = Math.min(
    INPUT_MAX_HEIGHT,
    Math.max(t.touch ? TOUCH : INPUT_MIN_HEIGHT, contentHeight + pad * 2),
  );

  const handleSubmit = () => {
    const sent = text.trim();
    if (!sent) return;
    setText('');
    Promise.resolve(onSubmit(sent)).then((ok) => { if (ok === false) setText((now) => now || sent); }, () => setText((now) => now || sent));
  };

  const handleCancel = () => {
    setText('');
    onCancel?.();
  };

  if (lockedMessage) {
    return (
      <View style={[styles.container, { borderTopColor: t.border, backgroundColor: t.background }]}>
        <TouchableOpacity
          onPress={onLockedPress}
          disabled={!onLockedPress}
          accessibilityRole="button"
          accessibilityLabel={lockedMessage}
          style={[styles.inputContainer, gutter, styles.locked]}
        >
          <View style={[styles.input, styles.lockedField, t.touch && { height: TOUCH, borderRadius: TOUCH / 2 }, { borderColor: t.border, backgroundColor: t.inputBackground }]}>
            <Ionicons name="lock-closed-outline" size={15} color={t.textMuted} />
            <Text style={[styles.lockedText, { color: t.textMuted }]} numberOfLines={1}>{lockedMessage}</Text>
          </View>
          <View style={[styles.button, t.touch && styles.buttonTouch, { backgroundColor: t.surface, marginLeft: 8 }]}>
            <Ionicons name="send" size={18} color={t.textFaint} />
          </View>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[styles.container, { borderTopColor: t.border, backgroundColor: t.background }]}
    >
      <View style={[styles.inputContainer, gutter]}>
        <TextInput
          style={[styles.input, { height: inputHeight, borderColor: t.border, backgroundColor: t.inputBackground, color: t.text }, t.touch && { fontSize: 16, borderRadius: TOUCH / 2, paddingTop: pad, paddingBottom: pad }]}
          numberOfLines={1}
          ref={field}
          onContentSizeChange={Platform.OS === 'web' ? undefined : (e) => setContentHeight(Math.ceil(e.nativeEvent.contentSize.height))}
          value={text}
          onChangeText={setText}
          placeholder={placeholder}
          placeholderTextColor={t.textFaint}
          multiline
          maxLength={1000}
          autoFocus={autoFocus}
          accessibilityLabel={placeholder ?? 'Write a comment'}
          // Web: Enter sends, Shift+Enter makes a new line (chat convention). Native keeps the send button.
          onKeyPress={Platform.OS === 'web' ? (e: any) => {
            if (e.nativeEvent?.key === 'Enter' && !e.nativeEvent?.shiftKey) { e.preventDefault?.(); handleSubmit(); }
          } : undefined}
        />
        <View style={styles.buttonContainer}>
          {showCancel && (
            <TouchableOpacity
              onPress={handleCancel}
              style={[styles.button, t.touch && styles.buttonTouch, { backgroundColor: t.surface }]}
            >
              <Ionicons name="close" size={20} color={t.textMuted} />
            </TouchableOpacity>
          )}
          <TouchableOpacity
            onPress={handleSubmit}
            disabled={!text.trim()}
            accessibilityRole="button"
            accessibilityLabel="Send comment"
            style={[
              styles.button,
              t.touch && styles.buttonTouch,
              { backgroundColor: t.surface },
              !text.trim() && styles.sendButtonDisabled,
            ]}
          >
            <Ionicons
              name="send"
              size={18}
              color={text.trim() ? t.accent : t.textFaint}
            />
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
};

const INPUT_LINE_HEIGHT = 20;
const INPUT_VERTICAL_PADDING = 8;
const INPUT_MIN_HEIGHT = 36;
/** A finger's size (theme `touch`). */
const TOUCH = 44;
const INPUT_MAX_HEIGHT = 100;

const styles = StyleSheet.create({
  container: {
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    backgroundColor: '#fff',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: 8,
    minHeight: 50,
  },
  input: {
    flex: 1,
    minHeight: INPUT_MIN_HEIGHT,
    maxHeight: INPUT_MAX_HEIGHT,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    paddingHorizontal: 14,
    paddingTop: INPUT_VERTICAL_PADDING,
    paddingBottom: INPUT_VERTICAL_PADDING,
    fontSize: 15,
    lineHeight: INPUT_LINE_HEIGHT,
    textAlignVertical: 'center',
    backgroundColor: '#f8f8f8',
  },
  buttonContainer: {
    flexDirection: 'row',
    marginLeft: 8,
    gap: 4,
  },
  button: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonTouch: {
    width: TOUCH,
    height: TOUCH,
    borderRadius: TOUCH / 2,
  },
  cancelButton: {
    backgroundColor: '#f0f0f0',
  },
  sendButton: {
    backgroundColor: '#f0f0f0',
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
  locked: {
    opacity: 0.65,
  },
  lockedField: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: INPUT_MIN_HEIGHT,
    paddingTop: 0,
    paddingBottom: 0,
  },
  lockedText: {
    flexShrink: 1,
    fontSize: 14,
  },
});
