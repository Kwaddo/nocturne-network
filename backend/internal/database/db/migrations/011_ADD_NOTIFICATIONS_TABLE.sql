-- +migrate Up
CREATE TABLE notifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    from_user_id INTEGER DEFAULT NULL,
    type TEXT CHECK(
        type IN (
            'FOLLOW_REQUEST',
            'FOLLOW_ACCEPTED',
            'FOLLOW_REJECTED',
            'FOLLOW',
            'COMMENT',
            'REACTION',
            'MESSAGE',
            'GROUP_JOIN_REQUEST',
            'GROUP_JOIN_INVITE',
            'GROUP_REQUEST_ACCEPTED',
            'GROUP_REQUEST_REJECTED',
            'GROUP_INVITE_ACCEPTED',
            'GROUP_INVITE_REJECTED',
            'GROUP_MESSAGE_REACTION',
            'GROUP_EVENT',
            'GROUP_LEAVE'
        )
    ) NOT NULL,
    post_id INTEGER DEFAULT NULL,
    comment_id INTEGER DEFAULT NULL,
    message_id INTEGER DEFAULT NULL,
    group_id INTEGER DEFAULT NULL,
    seen BOOLEAN DEFAULT FALSE,
    accepted BOOLEAN DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
-- +migrate Down
DROP TABLE IF EXISTS `notifications`;