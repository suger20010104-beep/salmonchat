-- 연어채팅의 서버 상태. 각 회원/대화/게임/로그 기록은 독립 키로 저장되며,
-- 큰 기록은 여러 part로 나뉩니다. 기존의 다른 DB 테이블은 변경하지 않습니다.
CREATE TABLE IF NOT EXISTS salmon_state_v1 (
  record TEXT NOT NULL,
  part INTEGER NOT NULL CHECK (part >= 0),
  value TEXT NOT NULL,
  PRIMARY KEY (record, part)
) WITHOUT ROWID;
