-- 星球问答数据库初始化脚本
-- 数据库名: planet_qna, 字符集: utf8mb4, 排序规则: utf8mb4_unicode_ci

-- 创建数据库
CREATE DATABASE IF NOT EXISTS planet_qna
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_unicode_ci;

USE planet_qna;

-- 1. 用户表
CREATE TABLE IF NOT EXISTS users (
  id              INT          PRIMARY KEY AUTO_INCREMENT COMMENT '用户唯一ID',
  username        VARCHAR(50)  NOT NULL UNIQUE COMMENT '用户名，唯一',
  email           VARCHAR(100) NOT NULL UNIQUE COMMENT '邮箱',
  password        VARCHAR(255) NOT NULL COMMENT '加密后的密码（bcrypt加密）',
  avatar          VARCHAR(255) NULL DEFAULT NULL COMMENT '头像url',
  is_admin        TINYINT(1)   NOT NULL DEFAULT 0 COMMENT '是否管理员：0=普通用户，1=管理员',
  points          INT          NOT NULL DEFAULT 0 COMMENT '用户积分',
  last_login_date DATE         NULL COMMENT '最后登录日期（用于每日登录积分判断）',
  created_at      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间',
  updated_at      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户表';

-- 2. 标签表
CREATE TABLE IF NOT EXISTS tags (
  id         INT         PRIMARY KEY AUTO_INCREMENT COMMENT '标签唯一ID',
  name       VARCHAR(20) NOT NULL UNIQUE COMMENT '标签名称，唯一',
  color      VARCHAR(7)  NOT NULL DEFAULT '#007AFF' COMMENT '标签色值，默认苹果蓝',
  created_at DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='标签表';

-- 3. 问题表
CREATE TABLE IF NOT EXISTS questions (
  id            INT          PRIMARY KEY AUTO_INCREMENT COMMENT '问题唯一ID',
  title         VARCHAR(100) NOT NULL COMMENT '问题标题',
  content       TEXT         NOT NULL COMMENT '问题内容',
  author_id     INT          NOT NULL COMMENT '提问者ID',
  views         INT          NOT NULL DEFAULT 0 COMMENT '浏览次数',
  answers_count INT          NOT NULL DEFAULT 0 COMMENT '回答数',
  votes         INT          NOT NULL DEFAULT 0 COMMENT '点赞数',
  is_solved     TINYINT(1)   NOT NULL DEFAULT 0 COMMENT '是否已解决：0=未解决，1=已解决',
  created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '发布时间',
  updated_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='问题表';

-- 4. 问题标签关联表
CREATE TABLE IF NOT EXISTS question_tags (
  id          INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键ID',
  question_id INT NOT NULL COMMENT '问题ID',
  tag_id      INT NOT NULL COMMENT '标签ID',
  UNIQUE KEY (question_id, tag_id),
  FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE,
  FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='问题标签关联表';

-- 5. 回答表
CREATE TABLE IF NOT EXISTS answers (
  id          INT        PRIMARY KEY AUTO_INCREMENT COMMENT '回答唯一ID',
  content     TEXT       NOT NULL COMMENT '回答内容',
  question_id INT        NOT NULL COMMENT '问题ID',
  author_id   INT        NOT NULL COMMENT '回答者ID',
  votes       INT        NOT NULL DEFAULT 0 COMMENT '点赞数',
  is_accepted TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否被采纳：0=否，1=是',
  created_at  DATETIME   NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '发布时间',
  updated_at  DATETIME   NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE,
  FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='回答表';

-- 6. 点赞表
CREATE TABLE IF NOT EXISTS votes (
  id          INT                        PRIMARY KEY AUTO_INCREMENT COMMENT '主键ID',
  user_id     INT                        NOT NULL COMMENT '点赞用户ID',
  target_type ENUM('question', 'answer') NOT NULL COMMENT '点赞目标类型：问题/回答',
  target_id   INT                        NOT NULL COMMENT '目标ID',
  created_at  DATETIME                   NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '点赞时间',
  UNIQUE KEY (user_id, target_type, target_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='点赞表';

-- 7. 积分记录表
CREATE TABLE IF NOT EXISTS points_records (
  id             INT         PRIMARY KEY AUTO_INCREMENT COMMENT '主键ID',
  user_id        INT         NOT NULL COMMENT '用户ID',
  points_change  INT         NOT NULL COMMENT '积分变动值（正数增加，负数减少）',
  reason         VARCHAR(50) NOT NULL COMMENT '变动原因',
  created_at     DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '变动时间',
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='积分记录表';

-- 索引
CREATE INDEX idx_questions_author_id ON questions(author_id);
CREATE INDEX idx_answers_question_id ON answers(question_id);
CREATE INDEX idx_answers_author_id ON answers(author_id);
CREATE INDEX idx_votes_user_id ON votes(user_id);
CREATE INDEX idx_question_tags_tag_id ON question_tags(tag_id);
CREATE INDEX idx_points_records_user_id ON points_records(user_id);

-- 初始标签数据
INSERT INTO tags (name, color) VALUES
  ('JavaScript', '#F7DF1E'),
  ('TypeScript', '#3178C6'),
  ('React', '#61DAFB'),
  ('Vue', '#4FC08D'),
  ('Node.js', '#339933'),
  ('MySQL', '#4479A1'),
  ('CSS', '#264DE4'),
  ('HTML', '#E34F26'),
  ('Python', '#3776AB'),
  ('Java', '#ED8B00')
ON DUPLICATE KEY UPDATE name = VALUES(name);
