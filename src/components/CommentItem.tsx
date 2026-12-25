import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
  Image,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CommentItemProps } from '../types';
import { CommentInput } from './CommentInput';
import { useCommentTheme } from '../theme';

export const CommentItem: React.FC<CommentItemProps> = ({
  comment,
  currentUserId,
  currentUserName,
  currentUserAvatar,
  nestingLevel,
  maxNestingLevel,
  replies,
  onReply,
  onEdit,
  onDelete,
  onLike,
  onUnlike,
  canModerate = false,
  onReport,
  enableLikes,
  enableEditing,
  enableDeleting,
  enableReplies,
}) => {
  const t = useCommentTheme();
  const [showReplyInput, setShowReplyInput] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [showReplies, setShowReplies] = useState(true);

  const isOwner = comment.userId === currentUserId;
  const isLiked = comment.likes.includes(currentUserId);
  const canReply = enableReplies && nestingLevel < maxNestingLevel;

  const handleLikeToggle = () => {
    if (isLiked) {
      onUnlike?.(comment.id);
    } else {
      onLike?.(comment.id);
    }
  };

  const handleReply = async (text: string) => {
    if ((await onReply(text, comment.id)) === false) return false;
    setShowReplyInput(false);
    return true;
  };

  const handleEdit = (text: string) => {
    onEdit?.(comment.id, text);
    setIsEditing(false);
  };

  const handleDelete = () => {
    // `confirm` only exists in browsers.
    if (Platform.OS === 'web') {
      if (window.confirm('Delete this comment?')) onDelete?.(comment.id);
      return;
    }
    Alert.alert('Delete this comment?', undefined, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => onDelete?.(comment.id) },
    ]);
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  const leftMargin = nestingLevel * 30;

  return (
    <View style={[styles.container, { marginLeft: leftMargin }]}>
      <View style={styles.commentContent}>
        {/* Avatar */}
        <View style={styles.avatarContainer}>
          {comment.userAvatar ? (
            <Image source={{ uri: comment.userAvatar }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatar, styles.avatarPlaceholder, { backgroundColor: t.accent }]}>
              <Text style={styles.avatarText}>
                {comment.userName.charAt(0).toUpperCase()}
              </Text>
            </View>
          )}
        </View>

        {/* Main Content */}
        <View style={styles.mainContent}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={[styles.userName, { color: t.text }]}>{comment.userName}</Text>
            <Text style={[styles.timestamp, { color: t.textMuted }]}>
              {formatTimestamp(comment.createdAt)}
              {comment.isEdited && ' (edited)'}
            </Text>
          </View>

          {/* Comment Text or Edit Input */}
          {isEditing ? (
            <CommentInput
              onSubmit={handleEdit}
              onCancel={() => setIsEditing(false)}
              showCancel={true}
              initialValue={comment.text}
              placeholder="Edit comment..."
              autoFocus={true}
            />
          ) : (
            <Text style={[styles.commentText, { color: t.text }]}>{comment.text}</Text>
          )}

          {/* Actions */}
          <View style={[styles.actions, t.touch && styles.actionsTouch]}>
            {enableLikes && (
              <TouchableOpacity
                onPress={handleLikeToggle}
                style={[styles.actionButton, t.touch && styles.actionTouch]}
                accessibilityRole="button"
                accessibilityLabel={isLiked ? 'Unlike' : 'Like'}
              >
                <Ionicons
                  name={isLiked ? 'heart' : 'heart-outline'}
                  size={16}
                  color={isLiked ? '#ff3b30' : t.textMuted}
                />
                {comment.likes.length > 0 && (
                  <Text style={[styles.actionText, { color: t.textMuted }, isLiked && styles.likedText]}>
                    {comment.likes.length}
                  </Text>
                )}
              </TouchableOpacity>
            )}

            {canReply && (
              <TouchableOpacity
                onPress={() => setShowReplyInput(!showReplyInput)}
                style={[styles.actionButton, t.touch && styles.actionTouch]}
              >
                <Ionicons name="chatbubble-outline" size={14} color={t.textMuted} />
                <Text style={[styles.actionText, { color: t.textMuted }]}>Reply</Text>
              </TouchableOpacity>
            )}

            {isOwner && enableEditing && !isEditing && (
              <TouchableOpacity
                onPress={() => setIsEditing(true)}
                style={[styles.actionButton, t.touch && styles.actionTouch]}
              >
                <Ionicons name="create-outline" size={14} color={t.textMuted} />
                <Text style={[styles.actionText, { color: t.textMuted }]}>Edit</Text>
              </TouchableOpacity>
            )}

            {(isOwner || canModerate) && enableDeleting && (
              <TouchableOpacity onPress={handleDelete} style={[styles.actionButton, t.touch && styles.actionTouch]}>
                <Ionicons name="trash-outline" size={14} color="#ff3b30" />
                <Text style={[styles.actionText, styles.deleteText]}>Delete</Text>
              </TouchableOpacity>
            )}

            {!isOwner && onReport && (
              <TouchableOpacity onPress={() => onReport(comment.id)} style={[styles.actionButton, t.touch && styles.actionTouch]} accessibilityRole="button" accessibilityLabel="Report this comment">
                <Ionicons name="flag-outline" size={14} color={t.textMuted} />
              </TouchableOpacity>
            )}
          </View>

          {/* Reply Input */}
          {showReplyInput && (
            <View style={styles.replyInputContainer}>
              <CommentInput
                onSubmit={handleReply}
                onCancel={() => setShowReplyInput(false)}
                showCancel={true}
                placeholder={t.touch ? 'Reply...' : `Reply to ${comment.userName}...`}
                autoFocus={true}
              />
            </View>
          )}

          {/* Show/Hide Replies Toggle */}
          {replies.length > 0 && (
            <TouchableOpacity
              onPress={() => setShowReplies(!showReplies)}
              style={[styles.toggleReplies, t.touch && styles.repliesTouch]}
            >
              <Ionicons
                name={showReplies ? 'chevron-up' : 'chevron-down'}
                size={14}
                color={t.accent}
              />
              <Text style={[styles.toggleRepliesText, { color: t.accent }]}>
                {showReplies ? 'Hide' : 'Show'} {replies.length}{' '}
                {replies.length === 1 ? 'reply' : 'replies'}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Nested Replies */}
      {showReplies &&
        replies.map((reply) => (
          <CommentItem
            key={reply.id}
            comment={reply}
            currentUserId={currentUserId}
            currentUserName={currentUserName}
            currentUserAvatar={currentUserAvatar}
            nestingLevel={nestingLevel + 1}
            maxNestingLevel={maxNestingLevel}
            replies={[]} // Simplified - in real app, filter replies recursively
            onReply={onReply}
            onEdit={onEdit}
            onDelete={onDelete}
            onLike={onLike}
            onUnlike={onUnlike}
            canModerate={canModerate}
            onReport={onReport}
            enableLikes={enableLikes}
            enableEditing={enableEditing}
            enableDeleting={enableDeleting}
            enableReplies={enableReplies}
          />
        ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 8,
  },
  commentContent: {
    flexDirection: 'row',
    paddingVertical: 8,
  },
  avatarContainer: {
    marginRight: 10,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  avatarPlaceholder: {
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  mainContent: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  userName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
    marginRight: 8,
  },
  timestamp: {
    fontSize: 12,
    color: '#666',
  },
  commentText: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
    marginBottom: 6,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginTop: 4,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  actionTouch: {
    minHeight: 44,
    minWidth: 32,
  },
  // The taller targets take the room that was between the words.
  actionsTouch: {
    marginTop: -8,
    marginBottom: -12,
  },
  repliesTouch: {
    minHeight: 44,
    marginBottom: -12,
  },
  actionText: {
    fontSize: 12,
    color: '#666',
  },
  likedText: {
    color: '#ff3b30',
  },
  deleteText: {
    color: '#ff3b30',
  },
  replyInputContainer: {
    marginTop: 8,
  },
  toggleReplies: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 8,
  },
  toggleRepliesText: {
    fontSize: 12,
    color: '#007AFF',
    fontWeight: '500',
  },
});
