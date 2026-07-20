// Google Apps Script 코드 (스프레드시트에 붙여넣기용)
// ─────────────────────────────────────────────────────────────────────────────
// 사용 방법:
//   1. 구글 스프레드시트 > 확장 프로그램 > Apps Script에 붙여넣기
//   2. 스프레드시트에 시트 2개 준비:
//      - "무료상담"   : 홈/칼럼 페이지 상담신청 폼 데이터
//      - "자가진단"   : 자가진단 정밀리포트 신청 데이터
//   3. 웹앱으로 배포 후 URL을 wrangler.jsonc > vars > GOOGLE_SHEETS_URL에 설정
// ─────────────────────────────────────────────────────────────────────────────

function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);

    // "sheet" 필드로 저장할 시트를 분기 (없으면 "무료상담" 기본값)
    var sheetName = data.sheet || '무료상담';
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName(sheetName);

    // 시트가 없으면 자동 생성
    if (!sheet) {
      sheet = ss.insertSheet(sheetName);
      // 헤더 행 추가
      if (sheetName === '자가진단') {
        sheet.appendRow(['접수일시', '이름', '연락처', '센터명/지역', '점수', '등급', '문의내용']);
      } else {
        sheet.appendRow(['접수일시', '이름', '연락처', '센터명/기관명', '문의내용', '이메일']);
      }
    }

    var now = new Date();
    var timestamp = Utilities.formatDate(now, Session.getScriptTimeZone(), "yyyy-MM-dd HH:mm:ss");

    if (sheetName === '자가진단') {
      // 자가진단 정밀리포트 행 형식
      sheet.appendRow([
        timestamp,             // A: 접수일시
        data.name || '',       // B: 이름
        data.phone || '',      // C: 연락처
        data.company || '',    // D: 센터명/지역
        data.score || '',      // E: 진단 점수
        data.grade || '',      // F: 등급
        data.message || ''     // G: 요약 메시지
      ]);
    } else {
      // 무료상담 행 형식 (기존 컬럼 순서 유지)
      sheet.appendRow([
        timestamp,             // A: 접수일시
        data.name || '',       // B: 이름
        data.phone || '',      // C: 연락처
        data.company || '',    // D: 센터명/기관명
        data.message || '',    // E: 문의내용
        data.email || ''       // F: 이메일
      ]);
    }

    return ContentService
      .createTextOutput(JSON.stringify({ success: true }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({ success: false, error: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

// GET 요청 처리 (테스트용)
function doGet(e) {
  return ContentService
    .createTextOutput(JSON.stringify({ status: 'Google Apps Script is working!' }))
    .setMimeType(ContentService.MimeType.JSON);
}
