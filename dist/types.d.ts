export interface Comment {
    id: string;
    entityId: string;
    userId: string;
    userName: string;
    userAvatar?: string;
    text: string;
    createdAt: string;
    updatedAt?: string;
    parentId?: string;
    likes: string[];
    isEdited?: boolean;
}
export interface CommentReaction {
    commentId: string;
    userId: string;
    type: 'like' | 'love' | 'laugh' | 'wow' | 'sad' | 'angry';
    createdAt: string;
}
import type { CommentTheme } from './theme';
export interface CommentPanelProps {
    /** Optional color overrides so the host app can match its own theme (e.g. dark mode). */
    theme?: Partial<CommentTheme>;
    entityId: string;
    comments: Comment[];
    currentUserId: string;
    currentUserName: string;
    currentUserAvatar?: string;
    /** Resolve to false when it could not be sent: the text goes back into the box instead of being lost. */
    onAddComment: (text: string, parentId?: string) => void | Promise<boolean | void>;
    onEditComment?: (commentId: string, text: string) => void;
    onDeleteComment?: (commentId: string) => void;
    onLikeComment?: (commentId: string) => void;
    onUnlikeComment?: (commentId: string) => void;
    placeholder?: string;
    title?: string;
    showHeader?: boolean;
    maxNestingLevel?: number;
    enableLikes?: boolean;
    enableEditing?: boolean;
    enableDeleting?: boolean;
    enableReplies?: boolean;
    /**
     * Inline / embedded mode (e.g. a thread expanded inside a feed card): the
     * panel sizes to its content instead of `flex: 1` (which collapses to 0px on
     * native when the parent has no fixed height), the list scrolls once it
     * passes `inlineMaxListHeight`, and the input stays visible below it.
     */
    inline?: boolean;
    inlineMaxListHeight?: number;
    /** Order when the panel opens. Default "newest". Use "oldest" with `stickToEnd` for a running conversation. */
    defaultSort?: 'newest' | 'oldest' | 'popular';
    /** Chat-like: keep the end of the list in view as comments arrive (unless the reader scrolled up). */
    stickToEnd?: boolean;
    /** The empty state's two lines. */
    emptyTitle?: string;
    emptyText?: string;
    /** The viewer runs this place: Delete shows on everyone's comments, not only their own. */
    canModerate?: boolean;
    /** Shows "Report" on other people's comments. */
    onReportComment?: (commentId: string) => void;
    /** Set when the viewer can't write (e.g. signed out): the input is faded and shows this instead. */
    lockedMessage?: string;
    /** Tapping the locked input (usually: go to sign-in). */
    onLockedPress?: () => void;
}
export interface CommentItemProps {
    comment: Comment;
    currentUserId: string;
    currentUserName: string;
    currentUserAvatar?: string;
    nestingLevel: number;
    maxNestingLevel: number;
    replies: Comment[];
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
export interface CommentInputProps {
    /** Resolve to false to get the text back in the box. */
    onSubmit: (text: string) => void | Promise<boolean | void>;
    placeholder?: string;
    autoFocus?: boolean;
    initialValue?: string;
    onCancel?: () => void;
    showCancel?: boolean;
    lockedMessage?: string;
    onLockedPress?: () => void;
}
//# sourceMappingURL=types.d.ts.map