-- +migrate Up
CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    user_agent TEXT DEFAULT NULL,
    session TEXT DEFAULT NULL,
    session_time TIMESTAMP DEFAULT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    date_of_birth DATE NOT NULL,
    avatar VARCHAR(255) DEFAULT NULL,
    username VARCHAR(100) UNIQUE NOT NULL,
    nickname VARCHAR(100) DEFAULT NULL,
    about_me TEXT DEFAULT NULL,
    gender CHECK(gender IN ('MALE', 'FEMALE')) NOT NULL,
    type TEXT CHECK(type IN ('PUBLIC', 'PRIVATE')) DEFAULT 'PUBLIC',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- +migrate Down
DROP TABLE IF EXISTS `users`;