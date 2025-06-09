-- +migrate Up
CREATE TABLE group_message_reactions (
    id INT PRIMARY KEY,
    message_id INT NOT NULL,
    user_id INT NOT NULL,
    reaction TEXT NOT NULL CHECK (reaction IN ('LIKE', 'LOVE', 'HAHA', 'WOW', 'SAD', 'ANGRY')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (message_id) REFERENCES group_messages(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE (message_id, user_id)
);

-- +migrate Down
DROP TABLE IF EXISTS `group_message_reactions`;