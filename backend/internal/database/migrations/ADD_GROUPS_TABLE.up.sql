-- ✅ Groups Table (Public & Private Groups)
CREATE TABLE groups (
    id INT PRIMARY KEY AUTO_INCREMENT,
    leader_id INT NOT NULL,
    coleader_id INT DEFAULT NULL,
    type ENUM('PUBLIC', 'PRIVATE') NOT NULL DEFAULT 'PUBLIC',
    title VARCHAR(255) NOT NULL,
    description TEXT DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (leader_id) REFERENCES users(id) ON DELETE CASCADE
);