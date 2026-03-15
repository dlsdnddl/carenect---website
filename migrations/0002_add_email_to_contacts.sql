-- contacts 테이블에 email 컬럼 추가
ALTER TABLE contacts ADD COLUMN email TEXT;

-- email 인덱스 생성
CREATE INDEX IF NOT EXISTS idx_contacts_email ON contacts(email);
