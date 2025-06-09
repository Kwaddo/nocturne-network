-- +migrate Up
CREATE TABLE groups (
    id INT PRIMARY KEY,
    leader_id INT NOT NULL,
    coleader_id INT DEFAULT NULL,
    type TEXT NOT NULL DEFAULT 'PUBLIC' CHECK(type IN ('PUBLIC', 'PRIVATE')),
    title VARCHAR(255) NOT NULL,
    description TEXT DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (leader_id) REFERENCES users(id) ON DELETE CASCADE
);

-- +migrate Down
DROP TABLE IF EXISTS `groups`;