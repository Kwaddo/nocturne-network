-- +migrate Up
CREATE TABLE groups (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    leader_id INTEGER NOT NULL,
    coleader_id INTEGER DEFAULT NULL,
    type TEXT NOT NULL DEFAULT 'PUBLIC' CHECK(type IN ('PUBLIC', 'PRIVATE')),
    title VARCHAR(255) NOT NULL,
    description TEXT DEFAULT NULL,
    avatar_url TEXT DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (leader_id) REFERENCES users(id) ON DELETE CASCADE
);

-- +migrate Down
DROP TABLE IF EXISTS `groups`;