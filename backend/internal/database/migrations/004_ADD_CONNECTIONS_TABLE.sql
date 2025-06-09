-- +migrate Up
CREATE TABLE connections (
    id INT PRIMARY KEY,
    from_user_id INT NOT NULL,
    to_user_id INT NOT NULL,
    status TEXT CHECK(status IN ('PENDING', 'FOLLOWING', 'BLOCKED')) DEFAULT 'PENDING',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (from_user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (to_user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE (from_user_id, to_user_id)
);

-- +migrate Down
DROP TABLE IF EXISTS `connections`;