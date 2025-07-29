-- +migrate Up
CREATE TABLE connections (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    from_user_id INTEGER NOT NULL,
    to_user_id INTEGER NOT NULL,
    is_close_friend BOOLEAN DEFAULT FALSE,
    status TEXT CHECK(status IN ('PENDING', 'FOLLOWING', 'BLOCKED', 'REJECTED')) DEFAULT 'PENDING',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (from_user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (to_user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE (from_user_id, to_user_id)
    
);

-- +migrate Down
DROP TABLE IF EXISTS `connections`;