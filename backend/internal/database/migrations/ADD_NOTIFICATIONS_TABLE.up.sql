-- ✅ Notifications Table
CREATE TABLE notifications (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    from_user_id INT DEFAULT NULL,
    type ENUM(
        'FOLLOW_REQUEST',
        'FOLLOW_ACCEPTED',
        'LIKE',
        'COMMENT',
        'REACTION',
        'MESSAGE',
        'GROUP_JOIN_REQUEST',
        'GROUP_MESSAGE_REACTION'
    ) NOT NULL,
    post_id INT DEFAULT NULL,
    comment_id INT DEFAULT NULL,
    message_id INT DEFAULT NULL,
    seen BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);