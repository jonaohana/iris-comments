"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.CommentInput = void 0;
const react_1 = __importStar(require("react"));
const react_native_1 = require("react-native");
const vector_icons_1 = require("@expo/vector-icons");
const theme_1 = require("../theme");
const CommentInput = ({ onSubmit, placeholder = 'Write a comment...', autoFocus = false, initialValue = '', onCancel, showCancel = false, lockedMessage, onLockedPress, }) => {
    const t = (0, theme_1.useCommentTheme)();
    const [text, setText] = (0, react_1.useState)(initialValue);
    // Auto-grow: start as a single, vertically centered line (RN-web renders multiline as a 2-row <textarea>).
    const [contentHeight, setContentHeight] = (0, react_1.useState)(INPUT_LINE_HEIGHT);
    const field = (0, react_1.useRef)(null);
    // Web: a textarea's content size is never smaller than the box itself, so growing by it runs away to the maximum. Measure it folded up.
    (0, react_1.useEffect)(() => {
        const el = field.current;
        if (react_native_1.Platform.OS !== 'web' || !el?.style)
            return;
        const before = el.style.height;
        el.style.height = '0px';
        const inner = el.scrollHeight - INPUT_VERTICAL_PADDING * 2;
        el.style.height = before;
        setContentHeight(text ? Math.max(INPUT_LINE_HEIGHT, inner) : INPUT_LINE_HEIGHT);
    }, [text]);
    const inputHeight = Math.min(INPUT_MAX_HEIGHT, Math.max(INPUT_MIN_HEIGHT, contentHeight + INPUT_VERTICAL_PADDING * 2));
    const handleSubmit = () => {
        const sent = text.trim();
        if (!sent)
            return;
        setText('');
        Promise.resolve(onSubmit(sent)).then((ok) => { if (ok === false)
            setText((now) => now || sent); }, () => setText((now) => now || sent));
    };
    const handleCancel = () => {
        setText('');
        onCancel?.();
    };
    if (lockedMessage) {
        return (react_1.default.createElement(react_native_1.View, { style: [styles.container, { borderTopColor: t.border, backgroundColor: t.background }] },
            react_1.default.createElement(react_native_1.TouchableOpacity, { onPress: onLockedPress, disabled: !onLockedPress, accessibilityRole: "button", accessibilityLabel: lockedMessage, style: [styles.inputContainer, styles.locked] },
                react_1.default.createElement(react_native_1.View, { style: [styles.input, styles.lockedField, { borderColor: t.border, backgroundColor: t.inputBackground }] },
                    react_1.default.createElement(vector_icons_1.Ionicons, { name: "lock-closed-outline", size: 15, color: t.textMuted }),
                    react_1.default.createElement(react_native_1.Text, { style: [styles.lockedText, { color: t.textMuted }], numberOfLines: 1 }, lockedMessage)),
                react_1.default.createElement(react_native_1.View, { style: [styles.button, { backgroundColor: t.surface, marginLeft: 8 }] },
                    react_1.default.createElement(vector_icons_1.Ionicons, { name: "send", size: 18, color: t.textFaint })))));
    }
    return (react_1.default.createElement(react_native_1.KeyboardAvoidingView, { behavior: react_native_1.Platform.OS === 'ios' ? 'padding' : 'height', style: [styles.container, { borderTopColor: t.border, backgroundColor: t.background }] },
        react_1.default.createElement(react_native_1.View, { style: styles.inputContainer },
            react_1.default.createElement(react_native_1.TextInput, { style: [styles.input, { height: inputHeight, borderColor: t.border, backgroundColor: t.inputBackground, color: t.text }], numberOfLines: 1, ref: field, onContentSizeChange: react_native_1.Platform.OS === 'web' ? undefined : (e) => setContentHeight(Math.ceil(e.nativeEvent.contentSize.height)), value: text, onChangeText: setText, placeholder: placeholder, placeholderTextColor: t.textFaint, multiline: true, maxLength: 1000, autoFocus: autoFocus, accessibilityLabel: placeholder ?? 'Write a comment', 
                // Web: Enter sends, Shift+Enter makes a new line (chat convention). Native keeps the send button.
                onKeyPress: react_native_1.Platform.OS === 'web' ? (e) => {
                    if (e.nativeEvent?.key === 'Enter' && !e.nativeEvent?.shiftKey) {
                        e.preventDefault?.();
                        handleSubmit();
                    }
                } : undefined }),
            react_1.default.createElement(react_native_1.View, { style: styles.buttonContainer },
                showCancel && (react_1.default.createElement(react_native_1.TouchableOpacity, { onPress: handleCancel, style: [styles.button, { backgroundColor: t.surface }] },
                    react_1.default.createElement(vector_icons_1.Ionicons, { name: "close", size: 20, color: t.textMuted }))),
                react_1.default.createElement(react_native_1.TouchableOpacity, { onPress: handleSubmit, disabled: !text.trim(), accessibilityRole: "button", accessibilityLabel: "Send comment", style: [
                        styles.button,
                        { backgroundColor: t.surface },
                        !text.trim() && styles.sendButtonDisabled,
                    ] },
                    react_1.default.createElement(vector_icons_1.Ionicons, { name: "send", size: 18, color: text.trim() ? t.accent : t.textFaint }))))));
};
exports.CommentInput = CommentInput;
const INPUT_LINE_HEIGHT = 20;
const INPUT_VERTICAL_PADDING = 8;
const INPUT_MIN_HEIGHT = 36;
const INPUT_MAX_HEIGHT = 100;
const styles = react_native_1.StyleSheet.create({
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
