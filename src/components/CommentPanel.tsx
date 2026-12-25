import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Platform,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CommentPanelProps } from '../types';
import { CommentList } from './CommentList';
import { CommentInput } from './CommentInput';
import { CommentThemeContext, DEFAULT_COMMENT_THEME } from '../theme';

export const CommentPanel: React.FC<CommentPanelProps> = ({
  entityId,
  comments,
  currentUserId,
  currentUserName,
  currentUserAvatar,
  onAddComment,
  onEditComment,
  onDeleteComment,
  onLikeComment,
  onUnlikeComment,
  placeholder = 'Write a comment...',
  title = 'Comments',
  showHeader = true,
  maxNestingLevel = 3,
  enableLikes = true,
  enableEditing = true,
  enableDeleting = true,
  enableReplies = true,
  theme,
  inline = false,
  inlineMaxListHeight = 320,
  lockedMessage,
  onLockedPress,
  defaultSort = 'newest',
  stickToEnd = false,
  emptyTitle = 'No comments yet',
  emptyText = 'Be the first to comment!',
  canModerate = false,
  onReportComment,
}) => {
  const listRef = useRef<ScrollView>(null);
  const atEnd = useRef(true);
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'popular'>(defaultSort);
  const t = { ...DEFAULT_COMMENT_THEME, ...(theme ?? {}) };

  const sortedComments = [...comments].sort((a, b) => {
    switch (sortBy) {
      case 'newest':
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      case 'oldest':
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      case 'popular':
        return b.likes.length - a.likes.length;
      default:
        return 0;
    }
  });

  const handleAddComment = (text: string) => onAddComment(text);

  const handleReply = (text: string, parentId: string) => onAddComment(text, parentId);

  const commentCount = comments.length;

  const sortBtn = (key: 'newest' | 'oldest' | 'popular', label: string) => {
    const active = sortBy === key;
    return (
      <TouchableOpacity
        onPress={() => setSortBy(key)}
        style={[styles.sortButton, { backgroundColor: active ? t.accent : t.surface }]}
      >
        <Text style={[styles.sortButtonText, { color: active ? '#fff' : t.textMuted }]}>{label}</Text>
      </TouchableOpacity>
    );
  };

  return (
    <CommentThemeContext.Provider value={t}>
    <View style={[styles.container, inline ? styles.containerInline : null, { backgroundColor: t.background }]}>
      {showHeader && (
        <View style={[styles.header, { borderBottomColor: t.border }]}>
          <View style={styles.headerLeft}>
            <Ionicons name="chatbubbles" size={20} color={t.accent} />
            <Text style={[styles.title, { color: t.text }]}>{title}</Text>
            <View style={[styles.countBadge, { backgroundColor: t.surface }]}>
              <Text style={[styles.countText, { color: t.textMuted }]}>{commentCount}</Text>
            </View>
          </View>

          {/* Sort Options */}
          <View style={styles.sortContainer}>
            {sortBtn('newest', 'Newest')}
            {sortBtn('popular', 'Popular')}
            {sortBtn('oldest', 'Oldest')}
          </View>
        </View>
      )}

      {/* Comment List */}
      <ScrollView
        style={[styles.scrollView, inline ? { flexGrow: 0, flexShrink: 1, flexBasis: 'auto', maxHeight: inlineMaxListHeight } : null]}
        contentContainerStyle={[styles.scrollContent, inline ? styles.scrollContentInline : null]}
        showsVerticalScrollIndicator={Platform.OS === 'web'}
        nestedScrollEnabled={inline}
        ref={listRef}
        scrollEventThrottle={100}
        onScroll={stickToEnd ? (e) => {
          const { contentOffset, contentSize, layoutMeasurement } = e.nativeEvent;
          atEnd.current = contentSize.height - contentOffset.y - layoutMeasurement.height < 80;
        } : undefined}
        onContentSizeChange={stickToEnd ? () => { if (atEnd.current) listRef.current?.scrollToEnd({ animated: false }); } : undefined}
      >
        {sortedComments.length > 0 ? (
          <CommentList
            comments={sortedComments}
            currentUserId={currentUserId}
            currentUserName={currentUserName}
            currentUserAvatar={currentUserAvatar}
            maxNestingLevel={maxNestingLevel}
            onReply={handleReply}
            onEdit={onEditComment}
            onDelete={onDeleteComment}
            onLike={onLikeComment}
            onUnlike={onUnlikeComment}
            canModerate={canModerate}
            onReport={onReportComment}
            enableLikes={enableLikes}
            enableEditing={enableEditing}
            enableDeleting={enableDeleting}
            enableReplies={enableReplies}
          />
        ) : (
          <View style={[styles.emptyState, inline ? styles.emptyInline : t.touch ? styles.emptyTouch : null]}>
            {t.touch && !inline ? null : <Ionicons name="chatbubbles-outline" size={48} color={t.textFaint} />}
            <Text style={[styles.emptyStateText, { color: t.textFaint }]}>{emptyTitle}</Text>
            <Text style={[styles.emptyStateSubtext, { color: t.textFaint }]}>{emptyText}</Text>
          </View>
        )}
      </ScrollView>

      {/* Comment Input */}
      <CommentInput onSubmit={handleAddComment} placeholder={placeholder} lockedMessage={lockedMessage} onLockedPress={onLockedPress} />
    </View>
    </CommentThemeContext.Provider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  // Not `flex: 0`: on web that means a basis of 0%, which collapses the panel in an auto-height page.
  containerInline: {
    flexGrow: 0,
    flexShrink: 0,
    flexBasis: 'auto',
    alignSelf: 'stretch',
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
    marginLeft: 8,
  },
  countBadge: {
    backgroundColor: '#f0f0f0',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginLeft: 8,
  },
  countText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
  },
  sortContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  sortButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#f0f0f0',
  },
  sortButtonActive: {
    backgroundColor: '#007AFF',
  },
  sortButtonText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#666',
  },
  sortButtonTextActive: {
    color: '#fff',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingVertical: 12,
    flexGrow: 1,
  },
  scrollContentInline: {
    flexGrow: 0,
    paddingVertical: 4,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  // Not `flex: 0` (see containerInline): the picture was cut off.
  emptyInline: {
    flexGrow: 0,
    flexShrink: 0,
    flexBasis: 'auto',
    paddingVertical: 20,
  },
  // Phones: the words fit in a short box too.
  emptyTouch: {
    paddingVertical: 8,
  },
  emptyStateText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#999',
    marginTop: 12,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#ccc',
    marginTop: 4,
  },
});
