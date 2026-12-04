// Google Apps Script 코드 (스프레드시트에 붙여넣기용)
// ─────────────────────────────────────────────────────────────────────────────
// 사용 방법:
//   1. 구글 스프레드시트 > 확장 프로그램 > Apps Script에 붙여넣기
//   2. 코드 전체 교체 후 저장(Ctrl+S)
//   3. [배포] → [배포 관리] → 연필(수정) → [새 버전] → [배포] 클릭 ← 필수!
//   4. 새 배포 URL을 Cloudflare 시크릿 SHEETS_WEBHOOK_URL에 업데이트
// ─────────────────────────────────────────────────────────────────────────────
// 시트 구조:
//   - "무료상담" 시트: 홈/칼럼 페이지 상담신청 폼
//   - "자가진단" 시트: 자가진단 정밀리포트 신청 (Q1~Q10 개별 점수 포함)
// ─────────────────────────────────────────────────────────────────────────────

function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);

    // "sheet" 필드로 저장할 시트를 분기 (없으면 "무료상담" 기본값)
    var sheetName = data.sheet || '무료상담';
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName(sheetName);

    // 시트가 없으면 자동 생성 + 헤더 추가
    if (!sheet) {
      sheet = ss.insertSheet(sheetName);
      if (sheetName === '자가진단') {
        sheet.appendRow([
          '접수일시', '이름', '연락처', '센터명/지역', '총점', '등급',
          'Q1.검색노출', 'Q2.네이버플레이스', 'Q3.리뷰', 'Q4.블로그운영',
          'Q5.블로그최신성', 'Q6.SNS채널', 'Q7.문의창구', 'Q8.온라인광고',
          'Q9.강점노출', 'Q10.문의유입경로', '개선필요항목'
        ]);
      } else {
        sheet.appendRow(['접수일시', '이름', '연락처', '센터명/기관명', '문의내용', '이메일']);
      }
    }

    var now = new Date();
    var timestamp = Utilities.formatDate(now, Session.getScriptTimeZone(), "yyyy-MM-dd HH:mm:ss");

    if (sheetName === '자가진단') {
      // answers 배열에서 Q1~Q10 점수 추출
      var answers = data.answers || [];
      var scores = answers.map(function(a) {
        return (a.score !== undefined && a.score !== null) ? a.score : '';
      });

      // 점수 10점 미만 = 개선 필요 항목 추출
      var weakPoints = answers
        .filter(function(a) { return typeof a.score === 'number' && a.score < 10; })
        .map(function(a) { return a.q + '(' + a.score + '점)'; })
        .join(' / ');

      sheet.appendRow([
        timestamp,          // A: 접수일시
        data.name    || '', // B: 이름
        data.phone   || '', // C: 연락처
        data.company || '', // D: 센터명/지역
        data.score   || '', // E: 총점
        data.grade   || '', // F: 등급
        scores[0] !== undefined ? scores[0] : '', // G: Q1
        scores[1] !== undefined ? scores[1] : '', // H: Q2
        scores[2] !== undefined ? scores[2] : '', // I: Q3
        scores[3] !== undefined ? scores[3] : '', // J: Q4
        scores[4] !== undefined ? scores[4] : '', // K: Q5
        scores[5] !== undefined ? scores[5] : '', // L: Q6
        scores[6] !== undefined ? scores[6] : '', // M: Q7
        scores[7] !== undefined ? scores[7] : '', // N: Q8
        scores[8] !== undefined ? scores[8] : '', // O: Q9
        scores[9] !== undefined ? scores[9] : '', // P: Q10
        weakPoints                                 // Q: 개선필요항목
      ]);

    } else {
      // 무료상담 행 형식
      sheet.appendRow([
        timestamp,
        data.name    || '',
        data.phone   || '',
        data.company || '',
        data.message || '',
        data.email   || ''
      ]);
    }

    return ContentService
      .createTextOutput(JSON.stringify({ success: true }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    // 오류 로그 기록
    Logger.log('doPost error: ' + error.toString());
    Logger.log('raw data: ' + (e && e.postData ? e.postData.contents : 'none'));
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
