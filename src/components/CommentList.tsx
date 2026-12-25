import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Comment } from '../types';
import { useCommentTheme } from '../theme';
import { CommentItem } from './CommentItem';

interface CommentListProps {
  comments: Comment[];
  currentUserId: string;
  currentUserName: string;
  currentUserAvatar?: string;
  maxNestingLevel: number;
  onReply: (text: string, parentId: string) => void | Promise<boolean | void>;
  onEdit?: (commentId: string, text: string) => void;
  onDelete?: (commentId: string) => void;
  onLike?: (commentId: string) => void;
  onUnlike?: (commentId: string) => void;
  canModerate?: boolean;
  onReport?: (commentId: string) => void;
  enableLikes: boolean;
  enableEditing: boolean;
  enableDeleting: boolean;
  enableReplies: boolean;
}

export const CommentList: React.FC<CommentListProps> = ({
  comments,
  currentUserId,
  currentUserName,
  currentUserAvatar,
  maxNestingLevel,
  onReply,
  onEdit,
  onDelete,
  onLike,
  onUnlike,
  canModerate,
  onReport,
  enableLikes,
  enableEditing,
  enableDeleting,
  enableReplies,
}) => {
  // Organize comments into a tree structure
  const organizeComments = (allComments: Comment[]) => {
    const commentMap = new Map<string, Comment>();
    const rootComments: Comment[] = [];
    const replyMap = new Map<string, Comment[]>();

    // First pass: create map of all comments
    allComments.forEach((comment) => {
      commentMap.set(comment.id, comment);
    });

    // Second pass: organize into tree
    allComments.forEach((comment) => {
      if (!comment.parentId) {
        rootComments.push(comment);
      } else {
        const replies = replyMap.get(comment.parentId) || [];
        replies.push(comment);
        replyMap.set(comment.parentId, replies);
      }
    });

    return { rootComments, replyMap };
  };

  const { rootComments, replyMap } = organizeComments(comments);

  const t = useCommentTheme();
  const getRepliesForComment = (commentId: string): Comment[] => {
    return replyMap.get(commentId) || [];
  };

  return (
    <View style={[styles.container, t.gutter === undefined ? null : { paddingHorizontal: t.gutter }]}>
      {rootComments.map((comment) => (
        <CommentItem
          key={comment.id}
          comment={comment}
          currentUserId={currentUserId}
          currentUserName={currentUserName}
          currentUserAvatar={currentUserAvatar}
          nestingLevel={0}
          maxNestingLevel={maxNestingLevel}
          replies={getRepliesForComment(comment.id)}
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
    // flexGrow (basis auto) instead of `flex: 1` (basis 0): inside a ScrollView /
    // an auto-height parent on native, basis 0 collapses the list to 0px.
    flexGrow: 1,
    flexShrink: 1,
    paddingHorizontal: 12,
  },
});
