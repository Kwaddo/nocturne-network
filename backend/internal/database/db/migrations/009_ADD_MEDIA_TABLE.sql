-- +migrate Up
CREATE TABLE media (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    post_id INTEGER DEFAULT NULL,
    comment_id INTEGER DEFAULT NULL,
    message_id INTEGER DEFAULT NULL,
    type TEXT CHECK(type IN ('IMAGE', 'VIDEO')) NOT NULL,
    url VARCHAR(255) NOT NULL,
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
    FOREIGN KEY (comment_id) REFERENCES comments(id) ON DELETE CASCADE,
    FOREIGN KEY (message_id) REFERENCES messages(id) ON DELETE CASCADE,
    PRAGMA foreign_keys = ON
);

-- +migrate Down
DROP TABLE IF EXISTS `media`;