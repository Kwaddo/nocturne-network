-- +migrate Up
CREATE TABLE notifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    from_user_id INTEGER DEFAULT NULL,
    type TEXT CHECK(
        type IN (
            'FOLLOW_REQUEST',
            'FOLLOW_ACCEPTED',
            'COMMENT',
            'REACTION',
            'MESSAGE',
            'GROUP_JOIN_REQUEST',
            'GROUP_JOIN_INVITE',
            'GROUP_JOIN_ACCEPTED',
            'GROUP_JOIN_REJECTED',
            'GROUP_MESSAGE_REACTION'
        )
    ) NOT NULL,
    post_id INTEGER DEFAULT NULL,
    comment_id INTEGER DEFAULT NULL,
    message_id INTEGER DEFAULT NULL,
    group_id INTEGER DEFAULT NULL,
    seen BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
-- +migrate Down
DROP TABLE IF EXISTS `notifications`;