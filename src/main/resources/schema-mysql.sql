-- ShaktiSafe - MySQL schema (production / cloud)
-- Or let JPA ddl-auto=update create tables automatically

CREATE DATABASE IF NOT EXISTS safety_db;
USE safety_db;

CREATE TABLE IF NOT EXISTS users (
    id       BIGINT       NOT NULL AUTO_INCREMENT,
    name     VARCHAR(100) NOT NULL,
    email    VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    phone    VARCHAR(15),
    PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS emergency_contacts (
    id           BIGINT       NOT NULL AUTO_INCREMENT,
    name         VARCHAR(100) NOT NULL,
    phone        VARCHAR(15),
    email        VARCHAR(150),
    relationship VARCHAR(50),
    user_id      BIGINT,
    PRIMARY KEY (id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS alerts (
    id               BIGINT       NOT NULL AUTO_INCREMENT,
    latitude         DOUBLE,
    longitude        DOUBLE,
    timestamp        DATETIME,
    status           VARCHAR(20)  DEFAULT 'ACTIVE',
    sms_sent_count   INT          DEFAULT 0,
    email_sent_count INT          DEFAULT 0,
    total_contacts   INT          DEFAULT 0,
    resolved_by      VARCHAR(100),
    resolved_at      DATETIME,
    resolution_note  VARCHAR(500),
    user_id          BIGINT,
    PRIMARY KEY (id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS alert_notifications (
    id           BIGINT       NOT NULL AUTO_INCREMENT,
    contact_name VARCHAR(100),
    phone        VARCHAR(15),
    email        VARCHAR(150),
    sms_status   VARCHAR(20),
    email_status VARCHAR(20),
    alert_id     BIGINT       NOT NULL,
    PRIMARY KEY (id),
    FOREIGN KEY (alert_id) REFERENCES alerts(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS site_feedback (
    id         BIGINT        NOT NULL AUTO_INCREMENT,
    name       VARCHAR(100),
    email      VARCHAR(150),
    rating     INT           NOT NULL,
    message    VARCHAR(1000) NOT NULL,
    created_at DATETIME      NOT NULL,
    PRIMARY KEY (id)
);
