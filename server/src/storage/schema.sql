CREATE TABLE users (
  user_id VARCHAR(64) PRIMARY KEY,
  open_id VARCHAR(128) UNIQUE,
  nickname VARCHAR(80) NOT NULL,
  avatar VARCHAR(500),
  phone_bound TINYINT(1) NOT NULL DEFAULT 0,
  phone VARCHAR(32),
  points_balance INT NOT NULL DEFAULT 0,
  status VARCHAR(20) NOT NULL DEFAULT 'normal',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE posts (
  post_id VARCHAR(64) PRIMARY KEY,
  post_type VARCHAR(32) NOT NULL DEFAULT 'ride',
  ride_type VARCHAR(32) NOT NULL,
  origin VARCHAR(120) NOT NULL,
  destination VARCHAR(120) NOT NULL,
  departure_time VARCHAR(120) NOT NULL,
  content TEXT NOT NULL,
  images JSON,
  contact_phone VARCHAR(32) NOT NULL,
  contact_wechat VARCHAR(120),
  author_user_id VARCHAR(64) NOT NULL,
  author_nickname VARCHAR(80) NOT NULL,
  author_avatar VARCHAR(500),
  status VARCHAR(20) NOT NULL DEFAULT 'pending',
  reject_reason VARCHAR(500),
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  approved_at DATETIME,
  removed_at DATETIME,
  INDEX idx_posts_status_created_at (status, created_at),
  INDEX idx_posts_author (author_user_id)
);

CREATE TABLE contacts (
  contact_id VARCHAR(64) PRIMARY KEY,
  post_id VARCHAR(64) NOT NULL,
  user_id VARCHAR(64) NOT NULL,
  cost_type VARCHAR(32) NOT NULL,
  points_cost INT NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_contacts_user_created_at (user_id, created_at)
);

CREATE TABLE point_transactions (
  transaction_id VARCHAR(64) PRIMARY KEY,
  user_id VARCHAR(64) NOT NULL,
  amount INT NOT NULL,
  reason VARCHAR(200) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_point_transactions_user_created_at (user_id, created_at)
);

CREATE TABLE reports (
  report_id VARCHAR(64) PRIMARY KEY,
  post_id VARCHAR(64) NOT NULL,
  reporter_user_id VARCHAR(64) NOT NULL,
  reason VARCHAR(32) NOT NULL,
  detail VARCHAR(500),
  status VARCHAR(20) NOT NULL DEFAULT 'pending',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  resolved_at DATETIME,
  INDEX idx_reports_status_created_at (status, created_at)
);
