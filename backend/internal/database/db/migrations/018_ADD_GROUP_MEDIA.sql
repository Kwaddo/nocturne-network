-- +migrate Up
CREATE TABLE group_media (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    group_id INTEGER NOT NULL,
    post_id INTEGER DEFAULT NULL,
    comment_id INTEGER DEFAULT NULL,
    message_id INTEGER DEFAULT NULL,
    type TEXT CHECK(type IN ('IMAGE', 'VIDEO')) NOT NULL,
    url VARCHAR(255) NOT NULL,
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (group_id) REFERENCES groups(id) ON DELETE CASCADE,
    FOREIGN KEY (post_id) REFERENCES group_posts(id) ON DELETE CASCADE,
    FOREIGN KEY (comment_id) REFERENCES group_comments(id) ON DELETE CASCADE,
    FOREIGN KEY (message_id) REFERENCES group_messages(id) ON DELETE CASCADE,
    PRAGMA foreign_keys = ON
);

-- +migrate Down
DROP TABLE IF EXISTS `group_media`;