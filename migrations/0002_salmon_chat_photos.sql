-- 사진 원본 대신 압축한 JPEG의 base64만 별도 행으로 보관합니다.
-- Worker가 시작되면 동일한 CREATE IF NOT EXISTS를 자동 실행합니다.
CREATE TABLE IF NOT EXISTS salmon_chat_photos_v1 (
  id TEXT PRIMARY KEY,
  data TEXT NOT NULL
) WITHOUT ROWID;
