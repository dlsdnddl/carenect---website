import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { basicAuth } from 'hono/basic-auth'
import { serveStatic } from 'hono/cloudflare-workers'

type Bindings = {
  DB: D1Database;
  SHEETS_WEBHOOK_URL?: string; // 구글 Apps Script 웹앱 주소 (Cloudflare secret, 코드/설정에 쓰지 말 것)
  ADMIN_PASSWORD?: string;
}

const app = new Hono<{ Bindings: Bindings }>()

// Enable CORS for API routes
app.use('/api/*', cors())

// 관리자 페이지 보호: /admin/* 은 비밀번호(ADMIN_PASSWORD secret) 필요.
// secret 이 설정되지 않았으면 아무도 들어갈 수 없게 막음.
app.use('/admin/*', async (c, next) => {
  c.header('Cache-Control', 'no-store')
  c.header('X-Robots-Tag', 'noindex, nofollow')
  const password = c.env.ADMIN_PASSWORD
  if (!password) {
    return c.text('관리자 비밀번호가 설정되지 않았습니다.', 503)
  }
  return basicAuth({ username: 'admin', password, realm: 'carenect-admin' })(c, next)
})

// Serve static files
app.use('/static/*', serveStatic({ root: './public' }))

// Analytics scripts (Google Analytics + Naver Analytics)
const getAnalyticsScripts = () => `
  <!-- Google tag (gtag.js) -->
  <script async src="https://www.googletagmanager.com/gtag/js?id=G-S2EJETNPRT"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', 'G-S2EJETNPRT');
  </script>
  
  <!-- Naver Analytics -->
  <script type="text/javascript" src="//wcs.naver.net/wcslog.js"></script>
  <script type="text/javascript">
    if(!wcs_add) var wcs_add = {};
    wcs_add["wa"] = "157eb5f5586a190";
    if(window.wcs) {
      wcs.inflow();
      wcs_do();
    }
  </script>
`

// Naver verification file route
app.get('/navere7b699febaa941daec996d8cc2279576.html', (c) => {
  return c.text('naver-site-verification: navere7b699febaa941daec996d8cc2279576.html', 200, {
    'Content-Type': 'text/html'
  })
})

// Column page route
app.get('/column', (c) => {
  return c.html(`
    <!DOCTYPE html>
    <html lang="ko">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>케어넥 마케팅 전문 칼럼 - 방문요양, 요양원 마케팅 노하우</title>
        <meta name="description" content="케어넥 마케팅의 방문요양 홍보, 요양원 마케팅 전문가가 공유하는 실전 노하우와 성공 사례를 확인하세요.">
        <meta name="keywords" content="방문요양 마케팅 칼럼, 요양원 홍보 노하우, 실버산업 마케팅 전략, 케어넥 마케팅 칼럼, 방문요양 성공사례">
        <meta name="theme-color" content="#3182f6">
        
        <!-- Favicon -->
        <link rel="icon" type="image/png" sizes="32x32" href="/static/favicon-32x32.png">
        <link rel="icon" type="image/png" sizes="16x16" href="/static/favicon-16x16.png">
        <link rel="apple-touch-icon" sizes="180x180" href="/static/apple-touch-icon.png">
        <link rel="manifest" href="/static/site.webmanifest">
        <meta name="msapplication-TileColor" content="#3182f6">
        <meta name="theme-color" content="#3182f6">
        
        ${getAnalyticsScripts()}
        
        <!-- Fonts -->
        <link rel="preconnect" href="https://cdn.jsdelivr.net">
        <link href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css" rel="stylesheet">
        <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
        
        <!-- Styles -->
        <link href="/static/style.css?v=20251028-2" rel="stylesheet">
    </head>
    <body>
        <!-- Header -->
        <header class="header" id="header">
            <div class="header-container">
                <div class="logo-section">
                    <div class="logo" onclick="window.location.href='/'">
                        <i class="fas fa-heartbeat"></i>
                        <span class="logo-text">케어넥 마케팅</span>
                    </div>
                </div>
                <nav class="nav-section">
                    <ul class="nav-menu">
                        <li><a href="/">홈</a></li>
                        <li><a href="/#about">소개</a></li>
                        <li><a href="/#services">서비스</a></li>
                        <li><a href="/#proof">실적</a></li>
                        <li><a href="/#faq">FAQ</a></li>
                        <li><a href="/column">칼럼</a></li>
                        <li><a href="/diagnosis">자가진단</a></li>
                        <li><a href="/#contact">상담신청</a></li>
                    </ul>
                </nav>
                <div class="cta-section">
                    <button class="cta-button" onclick="window.location.href='/#contact'">
                        <i class="fas fa-phone-alt"></i>
                        무료상담
                    </button>
                </div>
                <div class="mobile-menu-toggle">
                    <i class="fas fa-bars"></i>
                </div>
            </div>
        </header>

        <!-- Mobile Menu -->
        <div class="mobile-menu" id="mobile-menu">
            <div class="mobile-menu-content">
                <ul class="mobile-nav-menu">
                    <li><a href="/" onclick="closeMobileMenu()">홈</a></li>
                    <li><a href="/#about" onclick="closeMobileMenu()">소개</a></li>
                    <li><a href="/#services" onclick="closeMobileMenu()">서비스</a></li>
                    <li><a href="/#proof" onclick="closeMobileMenu()">실적</a></li>
                    <li><a href="/#faq" onclick="closeMobileMenu()">FAQ</a></li>
                    <li><a href="/column" onclick="closeMobileMenu()">칼럼</a></li>
                    <li><a href="/diagnosis" onclick="closeMobileMenu()">자가진단</a></li>
                    <li><a href="/#contact" onclick="closeMobileMenu()">상담신청</a></li>
                </ul>
            </div>
        </div>

        <main>
            <!-- Column Hero Section -->
            <section class="column-hero-section">
                <div class="hero-background"></div>
                <div class="hero-content">
                    <div class="container">
                        <h1 class="hero-title animate-on-scroll">
                            실버산업 마케팅<br>
                            <span class="highlight">전문 칼럼</span>
                        </h1>
                        <p class="hero-subtitle animate-on-scroll">
                            실전 경험으로 검증된 마케팅 노하우와<br>
                            업계 트렌드 분석을 제공합니다.
                        </p>
                    </div>
                </div>
            </section>

            <!-- Column List Section -->
            <section class="column-list-section">
                <div class="container">
                    <div class="section-header">
                        <h2 class="section-title animate-on-scroll">실전 마케팅 칼럼</h2>
                        <p class="section-subtitle animate-on-scroll">현장에서 검증된 마케팅 전략과 노하우를 공유합니다</p>
                    </div>
                    
                    <div class="column-grid" id="columnGrid">
                        <!-- 칼럼 ID:31: 요양원 블로그 (원장님 실무 Q&A) -->
                        <article class="column-card animate-on-scroll" data-page="1" onclick="window.location.href='/column/nursing-home-blog-guide'">
                            <div class="column-meta">
                                <span class="column-category">원장님 실무 Q&A</span>
                                <span class="column-date">2027.01.01</span>
                            </div>
                            <h3><a href="/column/nursing-home-blog-guide" style="color:inherit;text-decoration:none;">요양원 블로그 만드는 법, 개설부터 첫 글 10편까지 순서대로 알려드립니다</a></h3>
                            <p class="column-excerpt">
                                꾸미기보다 보호자의 질문에 답하는 글이 먼저입니다. 아이디와 메뉴 정하기부터 첫 글 10편, 어르신 사진 동의, 첫 4주 일정까지 따라 할 수 있게 정리했습니다.
                            </p>
                        </article>

                        <!-- 칼럼 ID:30: 재가복지센터 홍보 (원장님 실무 Q&A) -->
                        <article class="column-card animate-on-scroll" data-page="1" onclick="window.location.href='/column/home-visit-welfare-center-promotion'">
                            <div class="column-meta">
                                <span class="column-category">원장님 실무 Q&A</span>
                                <span class="column-date">2026.12.31</span>
                            </div>
                            <h3><a href="/column/home-visit-welfare-center-promotion" style="color:inherit;text-decoration:none;">재가복지센터 홍보방법, 서비스 이름보다 보호자의 상황을 먼저 말하세요</a></h3>
                            <p class="column-excerpt">
                                서비스를 다 적을수록 기억에는 덜 남습니다. 대표 서비스를 고르는 기준과 상황별 홍보 문구, 보호자의 망설임에 답하는 법까지 정리했습니다.
                            </p>
                        </article>

                        <!-- 칼럼 ID:29: 방문요양센터 간판 (원장님 실무 Q&A) -->
                        <article class="column-card animate-on-scroll" data-page="1" onclick="window.location.href='/column/home-care-signboard-guide'">
                            <div class="column-meta">
                                <span class="column-category">원장님 실무 Q&A</span>
                                <span class="column-date">2026.12.30</span>
                            </div>
                            <h3><a href="/column/home-care-signboard-guide" style="color:inherit;text-decoration:none;">방문요양센터 간판, 무엇을 써야 보호자가 기억할까요?</a></h3>
                            <p class="column-excerpt">
                                간판은 필요한 날 떠오르게 하는 이름표입니다. 꼭 넣을 3가지와 그대로 쓰는 문구, 유리창 활용법, 달기 전에 확인할 신고 기준까지 정리했습니다.
                            </p>
                        </article>

                        <!-- 칼럼 ID:28: 주간보호센터 홍보지 (원장님 실무 Q&A) -->
                        <article class="column-card animate-on-scroll" data-page="1" onclick="window.location.href='/column/day-care-flyer-guide'">
                            <div class="column-meta">
                                <span class="column-category">원장님 실무 Q&A</span>
                                <span class="column-date">2026.12.29</span>
                            </div>
                            <h3><a href="/column/day-care-flyer-guide" style="color:inherit;text-decoration:none;">주간보호센터 홍보지, 보호자가 버리지 않는 한 장 만드는 법</a></h3>
                            <p class="column-excerpt">
                                홍보지를 돌려도 전화가 없다면 넣는 내용부터 바꿔야 합니다. 꼭 넣을 5가지와 그대로 쓰는 앞면·뒷면 문구, 나눠 주는 장소, 인쇄 전 점검표까지 정리했습니다.
                            </p>
                        </article>

                        <!-- 칼럼 ID:27: 요양원 홍보방법 (원장님 실무 Q&A) -->
                        <article class="column-card animate-on-scroll" data-page="1" onclick="window.location.href='/column/nursing-home-promotion-methods'">
                            <div class="column-meta">
                                <span class="column-category">원장님 실무 Q&A</span>
                                <span class="column-date">2026.12.29</span>
                            </div>
                            <h3><a href="/column/nursing-home-promotion-methods" style="color:inherit;text-decoration:none;">요양원 홍보방법, 보호자가 망설이는 이유부터 풀어야 합니다</a></h3>
                            <p class="column-excerpt">
                                문의는 오는데 왜 입소로 이어지지 않을까요? 보호자의 속마음과 비교 기준 6가지, 망설이는 말에 답하는 방법, 바로 쓰는 홍보 문구까지 정리했습니다.
                            </p>
                        </article>

                        <!-- 칼럼 ID:26: 홍보방법 8가지 비교 (원장님 실무 Q&A) -->
                        <article class="column-card animate-on-scroll" data-page="1" onclick="window.location.href='/column/home-care-promotion-methods'">
                            <div class="column-meta">
                                <span class="column-category">원장님 실무 Q&A</span>
                                <span class="column-date">2026.12.23</span>
                            </div>
                            <h3><a href="/column/home-care-promotion-methods" style="color:inherit;text-decoration:none;">방문요양 홍보방법 8가지 비교, 우리 센터에 맞는 것은?</a></h3>
                            <p class="column-excerpt">
                                홍보방법은 많지만 전부 할 필요는 없습니다. 플레이스부터 당근, 전단지, 인스타그램, 입소문까지 비용과 드는 시간으로 비교하고 우리 센터에 맞는 조합을 정리했습니다.
                            </p>
                        </article>

                        <!-- 칼럼 ID:25: 오픈 초기 홍보 순서 (원장님 실무 Q&A) -->
                        <article class="column-card animate-on-scroll" data-page="1" onclick="window.location.href='/column/new-home-care-center-marketing'">
                            <div class="column-meta">
                                <span class="column-category">원장님 실무 Q&A</span>
                                <span class="column-date">2026.12.10</span>
                            </div>
                            <h3><a href="/column/new-home-care-center-marketing" style="color:inherit;text-decoration:none;">방문요양센터 오픈 초기, 홍보는 무엇부터 해야 할까요?</a></h3>
                            <p class="column-excerpt">
                                새로 연 센터는 한꺼번에 다 하다 지치기 쉽습니다. 플레이스 → 블로그·후기 → 광고 순서로, 오픈 전부터 3개월 차까지 시기별로 할 일과 흔한 실수를 정리했습니다.
                            </p>
                        </article>

                        <!-- 칼럼 ID:24: 블로그 직접 vs 대행 (원장님 실무 Q&A) -->
                        <article class="column-card animate-on-scroll" data-page="1" onclick="window.location.href='/column/home-care-blog-diy-vs-agency'">
                            <div class="column-meta">
                                <span class="column-category">원장님 실무 Q&A</span>
                                <span class="column-date">2026.12.09</span>
                            </div>
                            <h3><a href="/column/home-care-blog-diy-vs-agency" style="color:inherit;text-decoration:none;">방문요양 블로그, 직접 써야 할까요? 대행에 맡겨도 될까요?</a></h3>
                            <p class="column-excerpt">
                                직접 쓰면 현장감, 맡기면 꾸준함이 강점입니다. 우리 센터에 맞는 방식을 고르는 질문과 대행 계약 전 꼭 확인할 5가지, 맡겨도 절대 올리면 안 되는 글을 정리했습니다.
                            </p>
                        </article>

                        <!-- 칼럼 ID:23: 화성 4개 구 (지역 마케팅) -->
                        <article class="column-card animate-on-scroll" data-page="1" onclick="window.location.href='/column/hwaseong-home-care-marketing'">
                            <div class="column-meta">
                                <span class="column-category">지역 마케팅</span>
                                <span class="column-date">2026.12.08</span>
                            </div>
                            <h3><a href="/column/hwaseong-home-care-marketing" style="color:inherit;text-decoration:none;">화성 방문요양 홍보, 4개 구로 나뉜 지금 무엇을 바꿔야 할까요?</a></h3>
                            <p class="column-excerpt">
                                화성시가 4개 구로 나뉘면서 보호자의 검색어도 바뀌고 있습니다. 구별 70세 이상 인구를 직접 계산해 보고, 방문요양센터가 홍보 지역을 정하고 새 구 이름을 반영하는 방법을 정리했습니다.
                            </p>
                        </article>

                        <!-- 칼럼 ID:22: 네이버 광고 (원장님 실무 Q&A) -->
                        <article class="column-card animate-on-scroll" data-page="1" onclick="window.location.href='/column/home-care-naver-ads-guide'">
                            <div class="column-meta">
                                <span class="column-category">원장님 실무 Q&A</span>
                                <span class="column-date">2026.12.07</span>
                            </div>
                            <h3><a href="/column/home-care-naver-ads-guide" style="color:inherit;text-decoration:none;">방문요양센터 네이버 광고, 해야 할까요? 얼마로 시작하고 무엇을 조심해야 하나요?</a></h3>
                            <p class="column-excerpt">
                                광고비만 나가고 문의가 없다면 순서와 문구를 먼저 보세요. 파워링크·플레이스 광고 시작법, 광고비가 새는 곳 점검표, 본인부담금 할인처럼 법에 걸리는 문구를 정리했습니다.
                            </p>
                        </article>

                        <!-- 칼럼 ID:21: 요양보호사 구인 공고 (원장님 실무 Q&A) -->
                        <article class="column-card animate-on-scroll" data-page="1" onclick="window.location.href='/column/home-care-caregiver-job-posting'">
                            <div class="column-meta">
                                <span class="column-category">원장님 실무 Q&A</span>
                                <span class="column-date">2026.12.06</span>
                            </div>
                            <h3><a href="/column/home-care-caregiver-job-posting" style="color:inherit;text-decoration:none;">방문요양 요양보호사 구인, 공고를 어떻게 써야 지원자가 연락할까요?</a></h3>
                            <p class="column-excerpt">
                                공고를 올려도 연락이 없다면 시급보다 문장이 문제일 수 있습니다. 요양보호사가 먼저 보는 네 가지, 고친 공고 예시, 2027년 최저임금 반영과 피해야 할 표현을 정리했습니다.
                            </p>
                        </article>

                        <!-- 칼럼 ID:20: 2027 장기요양 변화 (원장님 실무 Q&A) - 최종 고시 후 갱신 필요 -->
                        <article class="column-card animate-on-scroll" data-page="1" onclick="window.location.href='/column/long-term-care-changes-2027'">
                            <div class="column-meta">
                                <span class="column-category">원장님 실무 Q&A</span>
                                <span class="column-date">2026.12.06</span>
                            </div>
                            <h3><a href="/column/long-term-care-changes-2027" style="color:inherit;text-decoration:none;">2027년 장기요양, 방문요양센터는 무엇이 바뀌고 무엇을 준비해야 하나요?</a></h3>
                            <p class="column-excerpt">
                                1·2등급 재가 한도가 30만 원 넘게 오르고, 종일방문요양 수가와 유급휴일 가산도 바뀝니다. 보건복지부 발표를 바탕으로 방문요양센터가 1월 전에 챙길 체크리스트를 정리했습니다.
                            </p>
                        </article>

                        <!-- 칼럼 ID:19: 블로그 주제 (원장님 실무 Q&A) -->
                        <article class="column-card animate-on-scroll" data-page="1" onclick="window.location.href='/column/home-care-blog-topic-guide'">
                            <div class="column-meta">
                                <span class="column-category">원장님 실무 Q&A</span>
                                <span class="column-date">2026.12.04</span>
                            </div>
                            <h3><a href="/column/home-care-blog-topic-guide" style="color:inherit;text-decoration:none;">방문요양 블로그, 무슨 주제로 써야 보호자가 찾아올까요?</a></h3>
                            <p class="column-excerpt">
                                블로그를 시작했는데 쓸 게 없다면, 보호자의 질문에서 시작하세요. 등급 신청 전부터 요양원 고민까지 4단계별 주제 24가지와 한 편을 쓰는 순서를 정리했습니다.
                            </p>
                        </article>

                        <!-- 칼럼 ID:18: 네이버 플레이스 관리 (원장님 실무 Q&A) -->
                        <article class="column-card animate-on-scroll" data-page="1" onclick="window.location.href='/column/home-care-naver-place-guide'">
                            <div class="column-meta">
                                <span class="column-category">원장님 실무 Q&A</span>
                                <span class="column-date">2026.12.04</span>
                            </div>
                            <h3><a href="/column/home-care-naver-place-guide" style="color:inherit;text-decoration:none;">방문요양센터 네이버 플레이스, 무엇부터 해야 상담 전화가 올까요?</a></h3>
                            <p class="column-excerpt">
                                플레이스 등록은 했는데 전화가 안 온다면, 보호자가 비교할 때 보는 5가지가 비어 있을 가능성이 큽니다. 기본 정보부터 리뷰 답글까지, 이번 주에 바로 고칠 수 있는 순서를 정리했습니다.
                            </p>
                        </article>

                        <!-- 새 칼럼 ID:17: 방문요양 마케팅 흐름 변화 2026 -->
                        <article class="column-card animate-on-scroll" data-page="1" onclick="window.location.href='/column/home-care-marketing-trend-2026'">
                            <div class="column-meta">
                                <span class="column-category">마케팅 전략</span>
                                <span class="column-date">2026.05.26</span>
                            </div>
                            <h3><a href="/column/home-care-marketing-trend-2026" style="color:inherit;text-decoration:none;">방문요양 마케팅, 이제는 이렇게 흐름이 바뀌었습니다. 놓치면 뒤처집니다.</a></h3>
                            <p class="column-excerpt">
                                2026년 네이버 검색은 키워드 반복이 아닌 AI 신뢰도 평가로 바뀌었습니다. "잘하는 곳", "믿을만한 곳" 검색에서 선택받는 센터의 조건, 14년 경력 전문가가 현장에서 느끼는 변화를 솔직하게 전합니다.
                            </p>
                            <div class="column-stats">
                                <span><i class="fas fa-eye"></i> 312</span>
                                <span><i class="fas fa-heart"></i> 47</span>
                            </div>
                        </article>

                        <!-- 새 칼럼: 전주방문요양 홍보, 온라인 안 하면 수급자를 뺏깁니다 -->
                        <article class="column-card animate-on-scroll" data-page="1" onclick="window.location.href='/column/jeonju-home-care-online-marketing'">
                            <div class="column-meta">
                                <span class="column-category">지역 마케팅</span>
                                <span class="column-date">2026.04.10</span>
                            </div>
                            <h3><a href="/column/jeonju-home-care-online-marketing" style="color:inherit;text-decoration:none;">전주방문요양 홍보, 온라인마케팅 안 하시면 수급자가 경쟁 센터로 넘어갑니다</a></h3>
                            <p class="column-excerpt">
                                입소문만으로 운영하시는 전주방문요양센터 원장님께 드리는 현실적인 조언. 보호자들은 이미 네이버로 센터를 비교하고 있습니다. 온라인 홍보를 시작하지 않은 오늘이, 경쟁 센터에게 유리한 시간이 되고 있습니다.
                            </p>
                            <div class="column-stats">
                                <span><i class="fas fa-eye"></i> 1,500</span>
                                <span><i class="fas fa-heart"></i> 116</span>
                            </div>
                        </article>

                        <!-- 새 칼럼: 방문요양센터 마케팅, 왜 어떤 센터는 문의가 넘치고 어떤 센터는 조용할까? -->
                        <article class="column-card animate-on-scroll" data-page="1" onclick="window.location.href='/column/why-some-centers-get-inquiries'">
                            <div class="column-meta">
                                <span class="column-category">마케팅 전략</span>
                                <span class="column-date">2026.03.15</span>
                            </div>
                            <h3><a href="/column/why-some-centers-get-inquiries" style="color:inherit;text-decoration:none;">방문요양센터 마케팅, 왜 어떤 센터는 문의가 넘치고 어떤 센터는 조용할까?</a></h3>
                            <p class="column-excerpt">
                                서비스 품질은 비슷한데 왜 어떤 센터는 전화가 끊이지 않고, 어떤 센터는 조용할까요? 보호자가 센터를 선택하는 4단계 과정과 방문요양 마케팅이 필수인 진짜 이유를 14년 경력 전문가가 솔직하게 분석합니다.
                            </p>
                            <div class="column-stats">
                                <span><i class="fas fa-eye"></i> 969</span>
                                <span><i class="fas fa-heart"></i> 101</span>
                            </div>
                        </article>

                        <!-- 새 칼럼: 방문요양 홍보, 소개만 기다리다간 뒤처집니다 -->
                        <article class="column-card animate-on-scroll" data-page="1" onclick="window.location.href='/column/home-care-online-marketing-guide'">
                            <div class="column-meta">
                                <span class="column-category">온라인 마케팅</span>
                                <span class="column-date">2026.02.28</span>
                            </div>
                            <h3><a href="/column/home-care-online-marketing-guide" style="color:inherit;text-decoration:none;">방문요양센터 홍보, 소개만 기다리다간 뒤처집니다</a></h3>
                            <p class="column-excerpt">
                                40~60대 보호자는 이미 네이버로 센터를 고릅니다. 블로그가 쌓는 '신뢰'와 플레이스가 만드는 '첫인상', 두 채널이 맞물려야 수급자가 늘어나는 구조가 됩니다. 지금 시작하지 않으면 3개월 뒤가 달라집니다.
                            </p>
                            <div class="column-stats">
                                <span><i class="fas fa-eye"></i> 48</span>
                                <span><i class="fas fa-heart"></i> 5</span>
                            </div>
                        </article>

                        <!-- 새 칼럼: 용인방문요양 홍보 - 블로그 마케팅의 비밀 -->
                        <article class="column-card animate-on-scroll" data-page="1" onclick="window.location.href='/column/yongin-blog-marketing-secret'">
                            <div class="column-meta">
                                <span class="column-category">지역 마케팅</span>
                                <span class="column-date">2026.01.21</span>
                            </div>
                            <h3><a href="/column/yongin-blog-marketing-secret" style="color:inherit;text-decoration:none;">용인방문요양 홍보, 미루면 경쟁센터에 수급자 뺏기는 이유</a></h3>
                            <p class="column-excerpt">
                                블로그+네이버 플레이스 마케팅으로 반년 만에 수급자 70명 이상 유치, 2호점 오픈까지. 방문요양센터 온라인 홍보 성공 사례를 공개합니다.
                            </p>
                            <div class="column-stats">
                                <span><i class="fas fa-eye"></i> 156</span>
                                <span><i class="fas fa-heart"></i> 12</span>
                            </div>
                        </article>

                        <!-- 칼럼: 방문요양 홍보, 전단지 1,000장보다 효과적인 '이것'의 비밀 -->
                        <article class="column-card animate-on-scroll" data-page="1" onclick="window.location.href='/column/flyer-vs-online-marketing'">
                            <div class="column-meta">
                                <span class="column-category">온라인 마케팅</span>
                                <span class="column-date">2026.01.09</span>
                            </div>
                            <h3><a href="/column/flyer-vs-online-marketing" style="color:inherit;text-decoration:none;">방문요양 홍보, 전단지 1,000장보다 효과적인 '이것'의 비밀</a></h3>
                            <p class="column-excerpt">
                                "전단지 1,000장 뿌려도 전화 한 통 없어요." 60대 어르신의 스마트폰 사용률 95%, 4060 자녀 세대의 온라인 검색이 의사결정을 좌우합니다. 전단지를 넘어선 진짜 효과적인 마케팅 비밀을 공개합니다.
                            </p>
                            <div class="column-stats">
                                <span><i class="fas fa-eye"></i> 387</span>
                                <span><i class="fas fa-heart"></i> 24</span>
                            </div>
                        </article>

                        <article class="column-card animate-on-scroll" data-page="1" onclick="window.location.href='/column/suwon-home-care-marketing'">
                            <div class="column-meta">
                                <span class="column-category">지역 마케팅</span>
                                <span class="column-date">2025.11.15</span>
                            </div>
                            <h3><a href="/column/suwon-home-care-marketing" style="color:inherit;text-decoration:none;">수원 방문요양 마케팅, 광고비만 날리고 계신가요?</a></h3>
                            <p class="column-excerpt">
                                "같은 수원인데 왜 저 센터만 대기자가 줄을 설까?" 수원 4개 구별 맞춤 전략으로 월 문의 12건 달성한 실제 사례. 지역 특성을 모르면 마케팅 비용만 낭비됩니다.
                            </p>
                            <div class="column-stats">
                                <span><i class="fas fa-eye"></i> 124</span>
                                <span><i class="fas fa-heart"></i> 8</span>
                            </div>
                        </article>

                        <article class="column-card animate-on-scroll" data-page="1" onclick="window.location.href='/column/home-care-conversion-strategy'">
                            <div class="column-meta">
                                <span class="column-category">전환율 최적화</span>
                                <span class="column-date">2025.11.12</span>
                            </div>
                            <h3><a href="/column/home-care-conversion-strategy" style="color:inherit;text-decoration:none;">방문요양 전환율이 안 오르는 진짜 이유 5가지 (필독)</a></h3>
                            <p class="column-excerpt">
                                "상담은 많은데 계약은 왜 안 될까요?" 방문요양은 신뢰 산업입니다. 검색부터 계약까지 5단계 고객 여정에서 놓치는 5가지 핵심 이탈 지점과 전환율을 3배 높이는 실전 설계 전략을 공개합니다.
                            </p>
                            <div class="column-stats">
                                <span><i class="fas fa-eye"></i> 89</span>
                                <span><i class="fas fa-heart"></i> 6</span>
                            </div>
                        </article>

                        <article class="column-card animate-on-scroll" data-page="1" onclick="window.location.href='/column/day-care-branding-strategy'">
                            <div class="column-meta">
                                <span class="column-category">브랜딩 전략</span>
                                <span class="column-date">2025.11.08</span>
                            </div>
                            <h3><a href="/column/day-care-branding-strategy" style="color:inherit;text-decoration:none;">주간보호센터 홍보 이렇게 하세요, 3개월 만에 인지도 2배 오른 비결</a></h3>
                            <p class="column-excerpt">
                                "시설과 프로그램은 자신 있는데 어떻게 알려야 할지 막막합니다." 보호자의 불안을 해소하고 신뢰를 구축하는 브랜딩 전략으로 3개월 만에 인지도 2배 증가를 달성한 실전 노하우를 공개합니다.
                            </p>
                            <div class="column-stats">
                                <span><i class="fas fa-eye"></i> 127</span>
                                <span><i class="fas fa-heart"></i> 9</span>
                            </div>
                        </article>

                        <article class="column-card animate-on-scroll" data-page="1" onclick="window.location.href='/column/day-care-online-strategy'">
                            <div class="column-meta">
                                <span class="column-category">온라인 홍보</span>
                                <span class="column-date">2025.11.04</span>
                            </div>
                            <h3><a href="/column/day-care-online-strategy" style="color:inherit;text-decoration:none;">주간보호센터 홍보, 2주 만에 문의 3배 늘린 진짜 온라인 전략</a></h3>
                            <p class="column-excerpt">
                                "전단지도 돌리고, 블로그도 만들어봤는데 왜 문의가 안 올까요?" 많은 주간보호센터가 겪는 고민을 해결하는 실전 온라인 전략 3가지를 공개합니다. 2주 만에 문의 3배 증가를 만든 검증된 방법입니다.
                            </p>
                            <div class="column-stats">
                                <span><i class="fas fa-eye"></i> 234</span>
                                <span><i class="fas fa-heart"></i> 18</span>
                            </div>
                        </article>

                        <article class="column-card animate-on-scroll" data-page="1" onclick="window.location.href='/column/home-care-promotion-strategy'">
                            <div class="column-meta">
                                <span class="column-category">온라인 홍보</span>
                                <span class="column-date">2025.10.28</span>
                            </div>
                            <h3><a href="/column/home-care-promotion-strategy" style="color:inherit;text-decoration:none;">방문요양 수급자 모집방법, 해도 되는 것과 하면 안 되는 것</a></h3>
                            <p class="column-excerpt">
                                수급자는 어떤 길로 센터를 찾아올까요? 한 달 동안 일주일에 하나씩 해 볼 모집방법과, 소개비·본인부담금 할인처럼 절대 하면 안 되는 방법을 나누어 정리했습니다.
                            </p>
                            <div class="column-stats">
                                <span><i class="fas fa-eye"></i> 856</span>
                                <span><i class="fas fa-heart"></i> 67</span>
                            </div>
                        </article>

                        <article class="column-card animate-on-scroll" data-page="1" onclick="window.location.href='/column/seo-marketing-strategy'">
                            <div class="column-meta">
                                <span class="column-category">SEO 마케팅</span>
                                <span class="column-date">2025.10.15</span>
                            </div>
                            <h3><a href="/column/seo-marketing-strategy" style="color:inherit;text-decoration:none;">방문요양 키워드로 네이버 상위노출 달성하는 5단계 전략</a></h3>
                            <p class="column-excerpt">
                                실제 50여 개 센터에서 검증된 5단계 키워드 전략으로 '지역명 + 방문요양' 검색에서 네이버 상위노출을 달성한 구체적인 방법론을 단계별로 공개합니다.
                            </p>
                            <div class="column-stats">
                                <span><i class="fas fa-eye"></i> 1,254</span>
                                <span><i class="fas fa-heart"></i> 89</span>
                            </div>
                        </article>

                        <article class="column-card animate-on-scroll" data-page="1" onclick="window.location.href='/column/youtube-shorts-strategy'">
                            <div class="column-meta">
                                <span class="column-category">유튜브 마케팅</span>
                                <span class="column-date">2025.10.12</span>
                            </div>
                            <h3><a href="/column/youtube-shorts-strategy" style="color:inherit;text-decoration:none;">요양원 홍보 영상, 유튜브 쇼츠로 어떻게 만들까요? 바로 찍는 대본 5가지</a></h3>
                            <p class="column-excerpt">
                                비싼 장비 없이 스마트폰으로 시작하는 요양원 홍보 영상 만들기. 바로 찍을 수 있는 30초 대본 5가지와 촬영 점검표, 어르신 촬영 동의, 효과 확인법까지 정리했습니다.
                            </p>
                            <div class="column-stats">
                                <span><i class="fas fa-eye"></i> 2,156</span>
                                <span><i class="fas fa-heart"></i> 147</span>
                            </div>
                        </article>

                        <article class="column-card animate-on-scroll" data-page="2" onclick="window.location.href='/column/sns-branding-strategy'">
                            <div class="column-meta">
                                <span class="column-category">SNS 마케팅</span>
                                <span class="column-date">2025.10.08</span>
                            </div>
                            <h3><a href="/column/sns-branding-strategy" style="color:inherit;text-decoration:none;">방문요양 인스타그램 홍보, 무엇을 올려야 할까요? 게시물 아이디어 16가지</a></h3>
                            <p class="column-excerpt">
                                센터 인스타그램에 무엇을 올릴지 막막하셨나요? 프로필 점검표와 바로 쓰는 게시물 아이디어 16가지, 글쓰기 예시, 어르신 사진 동의, 스레드 활용법까지 정리했습니다.
                            </p>
                            <div class="column-stats">
                                <span><i class="fas fa-eye"></i> 1,876</span>
                                <span><i class="fas fa-heart"></i> 125</span>
                            </div>
                        </article>

                        <article class="column-card animate-on-scroll" data-page="2" onclick="window.location.href='/column/2026-industry-trends'">
                            <div class="column-meta">
                                <span class="column-category">업계 트렌드</span>
                                <span class="column-date">2025.10.05</span>
                            </div>
                            <h3><a href="/column/2026-industry-trends" style="color:inherit;text-decoration:none;">2026년 실버산업 마케팅 트렌드</a></h3>
                            <p class="column-excerpt">
                                2026년 실버산업 마케팅의 대세와 주요 트렌드를 예측하고, 앞으로 주목해야 할 마케팅 채널과 전략 방향을 데이터와 전문가 인사이트로 분석합니다.
                            </p>
                            <div class="column-stats">
                                <span><i class="fas fa-eye"></i> 3,245</span>
                                <span><i class="fas fa-heart"></i> 198</span>
                            </div>
                        </article>

                        <article class="column-card animate-on-scroll" data-page="2" onclick="window.location.href='/column/three-sectors-comparison'">
                            <div class="column-meta">
                                <span class="column-category">마케팅 전략</span>
                                <span class="column-date">2025.09.28</span>
                            </div>
                            <h3><a href="/column/three-sectors-comparison" style="color:inherit;text-decoration:none;">요양보호사교육원 vs 방문요양 vs 요양원</a></h3>
                            <p class="column-excerpt">
                                요양보호사교육원, 방문요양, 요양원의 특성과 차이점을 분석하고, 각 서비스별 최적화된 마케팅 전략과 고객 유치 방법을 비교 분석합니다.
                            </p>
                            <div class="column-stats">
                                <span><i class="fas fa-eye"></i> 2,687</span>
                                <span><i class="fas fa-heart"></i> 156</span>
                            </div>
                        </article>

                        <article class="column-card animate-on-scroll" data-page="2" onclick="window.location.href='/column/small-city-success-case'">
                            <div class="column-meta">
                                <span class="column-category">케이스 스터디</span>
                                <span class="column-date">2025.07.20</span>
                            </div>
                            <h3><a href="/column/small-city-success-case" style="color:inherit;text-decoration:none;">지방 소도시 요양원이 6개월 만에 대기자 명단을 만든 비결</a></h3>
                            <p class="column-excerpt">
                                경쟁이 치열한 수도권이 아닌 지방 소도시 요양원이 단 6개월 만에 대기자 명단을 만들어낸 놀라운 비결과 전략을 실제 사례로 자세히 공개합니다.
                            </p>
                            <div class="column-stats">
                                <span><i class="fas fa-eye"></i> 4,123</span>
                                <span><i class="fas fa-heart"></i> 267</span>
                            </div>
                        </article>
                    </div>

                    <!-- Pagination -->
                    <div class="pagination" id="pagination">
                        <button class="pagination-btn" id="prevBtn" onclick="changePage(-1)" disabled>
                            <i class="fas fa-chevron-left"></i> 이전
                        </button>
                        <div class="pagination-numbers" id="paginationNumbers">
                            <button class="pagination-num active" data-page="1" onclick="goToPage(1)">1</button>
                            <button class="pagination-num" data-page="2" onclick="goToPage(2)">2</button>
                        </div>
                        <button class="pagination-btn" id="nextBtn" onclick="changePage(1)">
                            다음 <i class="fas fa-chevron-right"></i>
                        </button>
                    </div>

                </div>
            </section>

            <!-- CTA Section -->
            <section class="column-cta-section">
                <div class="container">
                    <div class="cta-content animate-on-scroll">
                        <h2>더 자세한 마케팅 전략이 궁금하신가요?</h2>
                        <p>1:1 맞춤 컨설팅으로 귀하의 센터에 최적화된 마케팅 전략을 제안해 드립니다.</p>
                        <button class="primary-button" onclick="window.location.href='/#contact'">
                            <i class="fas fa-calendar-alt"></i>
                            무료 상담 신청하기
                        </button>
                    </div>
                </div>
            </section>
        </main>

        <!-- Footer -->
        <footer class="footer">
            <div class="container">
                <div class="footer-content">
                    <div class="footer-info">
                        <div class="footer-logo">
                            <i class="fas fa-heartbeat"></i>
                            <span>케어넥 마케팅</span>
                        </div>
                        <p>실버산업 전문 마케팅으로 더 많은 고객과 만나보세요.</p>
                    </div>
                    <div class="footer-contact">
                        <h4>연락처</h4>
                        <p><i class="fas fa-envelope"></i> join@carenect.kr</p>
                    </div>
                </div>
                <div class="footer-bottom">
                    <div class="footer-company-info">
                        <p class="copyright">&copy; 2026 케어넥 마케팅. All Rights Reserved.</p>
                        <br>
                        <p class="company-details">
                            운영사: 블랙라운드 | 서비스 브랜드: 케어넥 마케팅<br>
                            대표: 조인웅 | 사업자등록번호: 713-16-00878 | 통신판매업 신고: 제2019-용인기흥-0886호<br>
                            주소: 경기도 용인시 기흥구 예현로 15
                        </p>
                    </div>
                </div>
            </div>
        </footer>

        <!-- Scroll to Top Button -->
        <button class="scroll-to-top" id="scrollToTop" onclick="scrollToTop()">
            <i class="fas fa-chevron-up"></i>
        </button>

        <!-- Scripts -->
        <script src="/static/app.js?v=20261206"></script>
        
        <!-- Pagination Script -->
        <script>
        // Pagination configuration
        const ITEMS_PER_PAGE = 9;
        let currentPage = 1;
        
        document.addEventListener('DOMContentLoaded', function() {
            initPagination();
        });
        
        function initPagination() {
            const cards = document.querySelectorAll('.column-card');
            const totalPages = Math.ceil(cards.length / ITEMS_PER_PAGE);
            
            // Assign page numbers to cards
            cards.forEach((card, index) => {
                const pageNum = Math.floor(index / ITEMS_PER_PAGE) + 1;
                card.setAttribute('data-page', pageNum);
            });
            
            // Generate pagination numbers
            updatePaginationNumbers(totalPages);
            
            // Show first page
            showPage(1);
        }
        
        function updatePaginationNumbers(totalPages) {
            const paginationNumbers = document.getElementById('paginationNumbers');
            if (!paginationNumbers) return;
            
            paginationNumbers.innerHTML = '';
            for (let i = 1; i <= totalPages; i++) {
                const btn = document.createElement('button');
                btn.className = 'pagination-num' + (i === 1 ? ' active' : '');
                btn.setAttribute('data-page', i);
                btn.textContent = i;
                btn.onclick = () => goToPage(i);
                paginationNumbers.appendChild(btn);
            }
        }
        
        function showPage(page) {
            const cards = document.querySelectorAll('.column-card');
            const totalPages = Math.ceil(cards.length / ITEMS_PER_PAGE);
            
            cards.forEach(card => {
                const cardPage = parseInt(card.getAttribute('data-page'));
                if (cardPage === page) {
                    card.classList.remove('hidden');
                    card.style.display = '';
                } else {
                    card.classList.add('hidden');
                    card.style.display = 'none';
                }
            });
            
            // Update pagination buttons
            const pageButtons = document.querySelectorAll('.pagination-num');
            pageButtons.forEach(btn => {
                if (parseInt(btn.getAttribute('data-page')) === page) {
                    btn.classList.add('active');
                } else {
                    btn.classList.remove('active');
                }
            });
            
            // Update prev/next buttons
            const prevBtn = document.getElementById('prevBtn');
            const nextBtn = document.getElementById('nextBtn');
            if (prevBtn) prevBtn.disabled = page <= 1;
            if (nextBtn) nextBtn.disabled = page >= totalPages;
            
            currentPage = page;
            
            // Scroll to top of column section
            const columnSection = document.querySelector('.column-list-section');
            if (columnSection) {
                columnSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        }
        
        function goToPage(page) {
            showPage(page);
        }
        
        function changePage(direction) {
            const cards = document.querySelectorAll('.column-card');
            const totalPages = Math.ceil(cards.length / ITEMS_PER_PAGE);
            const newPage = currentPage + direction;
            
            if (newPage >= 1 && newPage <= totalPages) {
                showPage(newPage);
            }
        }
        </script>
    </body>
    </html>
  `)
})

// ─── 자가진단 페이지 ───────────────────────────────────────────────────────────
app.get('/diagnosis', (c) => {
  return c.html(`<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>우리 센터 온라인 마케팅 자가진단 | 케어넥 마케팅</title>
  <meta name="description" content="10개 질문에 체크만 하면 우리 센터의 온라인 경쟁력 점수가 나옵니다. 별도 가입 없이 1분 안에 무료로 진단하세요.">
  <meta name="keywords" content="방문요양 마케팅 자가진단, 방문요양 온라인 경쟁력, 방문요양센터 마케팅 점수, 케어넥 마케팅">
  <meta name="robots" content="index, follow">
  <link rel="canonical" href="https://carenect.kr/diagnosis">

  <!-- Favicon -->
  <link rel="icon" type="image/png" sizes="32x32" href="/static/favicon-32x32.png">
  <link rel="apple-touch-icon" sizes="180x180" href="/static/apple-touch-icon.png">
  <meta name="theme-color" content="#3182f6">

  <!-- OG -->
  <meta property="og:type" content="website">
  <meta property="og:url" content="https://carenect.kr/diagnosis">
  <meta property="og:title" content="우리 센터 온라인 마케팅 자가진단 | 케어넥 마케팅">
  <meta property="og:description" content="10개 질문으로 우리 센터 온라인 경쟁력 점수를 즉시 확인하세요.">

  ${getAnalyticsScripts()}

  <!-- Fonts & Icons -->
  <link rel="preconnect" href="https://cdn.jsdelivr.net">
  <link href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css" rel="stylesheet">
  <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">

  <style>
    /* ── Reset & Base ── */
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    html { scroll-behavior: smooth; }
    body {
      font-family: 'Pretendard', -apple-system, BlinkMacSystemFont, sans-serif;
      background: #f0f4ff;
      color: #1a202c;
      min-height: 100vh;
    }

    /* ── Header ── */
    .diag-header {
      background: #fff;
      border-bottom: 1px solid #e5e7eb;
      padding: 14px 20px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      position: sticky;
      top: 0;
      z-index: 100;
    }
    .diag-logo {
      display: flex;
      align-items: center;
      gap: 8px;
      font-weight: 700;
      font-size: 1rem;
      color: #3182f6;
      text-decoration: none;
      cursor: pointer;
    }
    .diag-logo i { font-size: 1.1rem; }
    .diag-logo span { color: #1a202c; }

    /* ── Progress Bar ── */
    .progress-wrap {
      background: #fff;
      padding: 10px 20px 0;
      display: none;
    }
    .progress-wrap.visible { display: block; }
    .progress-label {
      font-size: 0.78rem;
      color: #6b7280;
      margin-bottom: 6px;
      display: flex;
      justify-content: space-between;
    }
    .progress-bar-bg {
      height: 6px;
      background: #e5e7eb;
      border-radius: 99px;
      overflow: hidden;
    }
    .progress-bar-fill {
      height: 100%;
      background: linear-gradient(90deg, #3182f6, #60a5fa);
      border-radius: 99px;
      transition: width 0.4s ease;
    }

    /* ── Screens ── */
    .screen { display: none; }
    .screen.active { display: block; }

    /* ── Intro Screen ── */
    .intro-wrap {
      max-width: 480px;
      margin: 0 auto;
      padding: 36px 20px 60px;
      text-align: center;
    }
    .intro-badge {
      display: inline-block;
      background: #eff6ff;
      color: #3182f6;
      font-size: 0.8rem;
      font-weight: 600;
      padding: 5px 14px;
      border-radius: 99px;
      margin-bottom: 22px;
      border: 1px solid #bfdbfe;
    }
    .intro-title {
      font-size: 1.7rem;
      font-weight: 800;
      line-height: 1.35;
      color: #111827;
      margin-bottom: 16px;
      word-break: keep-all;
    }
    .intro-title .highlight { color: #3182f6; }
    .intro-subtitle {
      font-size: 1rem;
      color: #4b5563;
      line-height: 1.75;
      margin-bottom: 32px;
      word-break: keep-all;
    }
    .intro-features {
      display: flex;
      flex-direction: column;
      gap: 12px;
      margin-bottom: 36px;
      text-align: left;
    }
    .intro-feature-item {
      display: flex;
      align-items: center;
      gap: 12px;
      background: #fff;
      border: 1px solid #e5e7eb;
      border-radius: 12px;
      padding: 14px 16px;
      font-size: 0.95rem;
      color: #374151;
    }
    .intro-feature-item .icon {
      width: 36px;
      height: 36px;
      background: #eff6ff;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #3182f6;
      font-size: 0.9rem;
      flex-shrink: 0;
    }
    .btn-start {
      display: block;
      width: 100%;
      max-width: 360px;
      margin: 0 auto;
      background: linear-gradient(135deg, #3182f6, #2563eb);
      color: #fff;
      font-size: 1.1rem;
      font-weight: 700;
      padding: 18px 20px;
      border-radius: 14px;
      border: none;
      cursor: pointer;
      box-shadow: 0 4px 20px rgba(49,130,246,0.35);
      transition: transform 0.2s, box-shadow 0.2s;
    }
    .btn-start:active { transform: scale(0.98); }
    .intro-note {
      margin-top: 14px;
      font-size: 0.82rem;
      color: #9ca3af;
    }
    .intro-note i { margin-right: 4px; }

    /* ── Question Screen ── */
    .q-wrap {
      max-width: 480px;
      margin: 0 auto;
      padding: 28px 20px 80px;
    }
    .q-num {
      font-size: 0.82rem;
      font-weight: 600;
      color: #3182f6;
      margin-bottom: 10px;
      letter-spacing: 0.05em;
    }
    .q-text {
      font-size: 1.18rem;
      font-weight: 700;
      color: #111827;
      line-height: 1.55;
      margin-bottom: 28px;
      word-break: keep-all;
    }
    .options-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .option-btn {
      display: flex;
      align-items: center;
      gap: 14px;
      background: #fff;
      border: 2px solid #e5e7eb;
      border-radius: 14px;
      padding: 18px 20px;
      cursor: pointer;
      transition: border-color 0.2s, background 0.2s, transform 0.15s;
      text-align: left;
      font-family: inherit;
      font-size: 1rem;
      color: #374151;
      line-height: 1.5;
      word-break: keep-all;
    }
    .option-btn:active { transform: scale(0.99); }
    .option-btn.selected {
      border-color: #3182f6;
      background: #eff6ff;
      color: #1d4ed8;
      font-weight: 600;
    }
    .option-dot {
      width: 22px;
      height: 22px;
      border-radius: 50%;
      border: 2px solid #d1d5db;
      flex-shrink: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: border-color 0.2s, background 0.2s;
    }
    .option-btn.selected .option-dot {
      border-color: #3182f6;
      background: #3182f6;
    }
    .option-dot-inner {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #fff;
      opacity: 0;
      transition: opacity 0.2s;
    }
    .option-btn.selected .option-dot-inner { opacity: 1; }

    /* prev/next btn footer */
    .q-footer {
      position: fixed;
      bottom: 0;
      left: 0;
      right: 0;
      background: #fff;
      padding: 14px 20px;
      border-top: 1px solid #e5e7eb;
      display: none;
      z-index: 50;
    }
    .q-footer.visible { display: flex; }
    .q-footer-inner {
      display: flex;
      gap: 10px;
      width: 100%;
      max-width: 480px;
      margin: 0 auto;
    }
    .btn-prev {
      flex: 0 0 auto;
      width: 52px;
      background: #f3f4f6;
      color: #374151;
      font-size: 1.1rem;
      font-weight: 700;
      padding: 14px;
      border-radius: 12px;
      border: none;
      cursor: pointer;
      transition: background 0.15s, transform 0.15s;
    }
    .btn-prev:active { transform: scale(0.97); background: #e5e7eb; }
    .btn-next {
      flex: 1;
      background: linear-gradient(135deg, #3182f6, #2563eb);
      color: #fff;
      font-size: 1.05rem;
      font-weight: 700;
      padding: 16px;
      border-radius: 12px;
      border: none;
      cursor: pointer;
      transition: transform 0.15s;
    }
    .btn-next:disabled {
      background: #d1d5db;
      cursor: not-allowed;
      box-shadow: none;
    }
    .btn-next:active:not(:disabled) { transform: scale(0.98); }

    /* ── Result Screen ── */
    .result-wrap {
      max-width: 480px;
      margin: 0 auto;
      padding: 28px 20px 80px;
    }

    /* Score gauge */
    .score-card {
      background: #fff;
      border-radius: 20px;
      padding: 32px 24px 28px;
      text-align: center;
      box-shadow: 0 4px 20px rgba(0,0,0,0.07);
      margin-bottom: 20px;
    }
    .score-grade-badge {
      display: inline-block;
      font-size: 0.85rem;
      font-weight: 700;
      padding: 5px 16px;
      border-radius: 99px;
      margin-bottom: 16px;
    }
    .gauge-container {
      position: relative;
      width: 200px;
      height: 110px;
      margin: 0 auto 20px;
      overflow: hidden;
    }
    .gauge-svg { width: 200px; height: 110px; }
    .gauge-bg { fill: none; stroke: #e5e7eb; stroke-width: 18; stroke-linecap: round; }
    .gauge-fill { fill: none; stroke-width: 18; stroke-linecap: round; transition: stroke-dashoffset 1.2s cubic-bezier(.4,0,.2,1); }
    .gauge-score-text {
      position: absolute;
      bottom: 4px;
      left: 50%;
      transform: translateX(-50%);
      text-align: center;
    }
    .gauge-score-num {
      font-size: 2.6rem;
      font-weight: 800;
      line-height: 1;
    }
    .gauge-score-label { font-size: 0.78rem; color: #6b7280; margin-top: 2px; }
    .score-headline {
      font-size: 1.25rem;
      font-weight: 800;
      color: #111827;
      margin-bottom: 12px;
      word-break: keep-all;
    }
    .score-desc {
      font-size: 0.95rem;
      color: #4b5563;
      line-height: 1.75;
      word-break: keep-all;
      text-align: left;
    }

    /* Feedback section */
    .feedback-section {
      background: #fff;
      border-radius: 20px;
      padding: 24px 20px;
      margin-bottom: 20px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.07);
    }
    .feedback-title {
      font-size: 1rem;
      font-weight: 700;
      color: #111827;
      margin-bottom: 16px;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .feedback-title i { color: #f59e0b; }
    .feedback-card {
      background: #fefce8;
      border: 1px solid #fde68a;
      border-radius: 12px;
      padding: 14px 16px;
      margin-bottom: 10px;
    }
    .feedback-card:last-child { margin-bottom: 0; }
    .feedback-card-q {
      font-size: 0.78rem;
      font-weight: 700;
      color: #92400e;
      margin-bottom: 6px;
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .feedback-card-q .score-dot {
      width: 20px; height: 20px;
      border-radius: 50%;
      background: #f59e0b;
      color: #fff;
      font-size: 0.7rem;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .feedback-card-q .score-dot.zero { background: #ef4444; }
    .feedback-card-text {
      font-size: 0.88rem;
      color: #374151;
      line-height: 1.65;
      word-break: keep-all;
    }
    .feedback-more {
      margin-top: 12px;
      font-size: 0.84rem;
      color: #6b7280;
      text-align: center;
      padding: 10px;
      background: #f9fafb;
      border-radius: 8px;
    }
    .feedback-more i { color: #3182f6; margin-right: 4px; }

    /* Lead form section */
    .lead-section {
      background: linear-gradient(135deg, #1e3a8a 0%, #1d4ed8 100%);
      border-radius: 20px;
      padding: 28px 20px;
      margin-bottom: 20px;
      box-shadow: 0 4px 20px rgba(29,78,216,0.3);
    }
    .lead-section h3 {
      font-size: 1.05rem;
      font-weight: 800;
      color: #fff;
      margin-bottom: 8px;
      word-break: keep-all;
    }
    .lead-section p {
      font-size: 0.88rem;
      color: #bfdbfe;
      line-height: 1.65;
      margin-bottom: 20px;
      word-break: keep-all;
    }
    .lead-form { display: flex; flex-direction: column; gap: 10px; }
    .lead-input {
      width: 100%;
      padding: 14px 16px;
      border-radius: 10px;
      border: none;
      font-size: 1rem;
      font-family: inherit;
      background: rgba(255,255,255,0.95);
      color: #111827;
      outline: none;
    }
    .lead-input::placeholder { color: #9ca3af; }
    .btn-lead {
      width: 100%;
      background: #fff;
      color: #1d4ed8;
      font-size: 1rem;
      font-weight: 700;
      padding: 16px;
      border-radius: 10px;
      border: none;
      cursor: pointer;
      margin-top: 4px;
      transition: transform 0.15s;
    }
    .btn-lead:active { transform: scale(0.98); }
    .lead-note {
      font-size: 0.78rem;
      color: #93c5fd;
      text-align: center;
      margin-top: 10px;
    }

    /* Lead success */
    .lead-success {
      display: none;
      text-align: center;
      padding: 12px 0 4px;
    }
    .lead-success i { font-size: 2.2rem; color: #4ade80; margin-bottom: 10px; }
    .lead-success p { color: #bfdbfe; font-size: 0.95rem; line-height: 1.6; }

    /* CTA section */
    .cta-section {
      background: #fff;
      border-radius: 20px;
      padding: 24px 20px;
      margin-bottom: 20px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.07);
      text-align: center;
    }
    .cta-section h3 {
      font-size: 1rem;
      font-weight: 700;
      color: #111827;
      margin-bottom: 8px;
      word-break: keep-all;
    }
    .cta-section p {
      font-size: 0.88rem;
      color: #6b7280;
      margin-bottom: 18px;
      line-height: 1.6;
      word-break: keep-all;
    }
    .btn-consult {
      display: block;
      width: 100%;
      background: linear-gradient(135deg, #3182f6, #2563eb);
      color: #fff;
      font-size: 1rem;
      font-weight: 700;
      padding: 16px;
      border-radius: 12px;
      border: none;
      cursor: pointer;
      text-decoration: none;
      transition: transform 0.15s;
    }
    .btn-consult:active { transform: scale(0.98); }
    .btn-retry {
      display: block;
      width: 100%;
      background: transparent;
      border: 2px solid #e5e7eb;
      color: #6b7280;
      font-size: 0.9rem;
      font-weight: 600;
      padding: 14px;
      border-radius: 12px;
      cursor: pointer;
      margin-top: 10px;
      font-family: inherit;
    }

    /* Grade colours */
    .grade-green  { color: #16a34a; }
    .grade-yellow { color: #d97706; }
    .grade-orange { color: #ea580c; }
    .grade-red    { color: #dc2626; }
    .badge-green  { background: #dcfce7; color: #166534; }
    .badge-yellow { background: #fef9c3; color: #854d0e; }
    .badge-orange { background: #ffedd5; color: #9a3412; }
    .badge-red    { background: #fee2e2; color: #991b1b; }
    .gauge-green  { stroke: #22c55e; }
    .gauge-yellow { stroke: #f59e0b; }
    .gauge-orange { stroke: #f97316; }
    .gauge-red    { stroke: #ef4444; }

    /* Desktop adjustments */
    @media (min-width: 640px) {
      .intro-title { font-size: 2rem; }
      .q-text { font-size: 1.28rem; }
      .q-footer { padding: 16px 24px; }
      .btn-prev { width: 58px; padding: 16px; }
      .btn-next { font-size: 1.1rem; padding: 18px; }
    }
  </style>
</head>
<body>

<!-- ── Header ── -->
<header class="diag-header">
  <a class="diag-logo" href="/">
    <i class="fas fa-heartbeat"></i>
    <span>케어넥 마케팅</span>
  </a>
  <a href="/#contact" style="font-size:0.82rem;color:#3182f6;font-weight:600;text-decoration:none;">
    <i class="fas fa-phone-alt" style="margin-right:4px;"></i>무료상담
  </a>
</header>

<!-- ── Progress bar (hidden on intro) ── -->
<div class="progress-wrap" id="progressWrap">
  <div class="progress-label">
    <span id="progressText">1 / 10</span>
    <span id="progressPct">10%</span>
  </div>
  <div class="progress-bar-bg">
    <div class="progress-bar-fill" id="progressFill" style="width:10%"></div>
  </div>
</div>

<!-- ═══════════════════════════════════════════════════
     SCREEN 0: INTRO
════════════════════════════════════════════════════ -->
<div class="screen active" id="screen-intro">
  <div class="intro-wrap">
    <div class="intro-badge"><i class="fas fa-stethoscope"></i> 무료 온라인 경쟁력 진단</div>
    <h1 class="intro-title">
      우리 센터<br>
      온라인 마케팅<br>
      <span class="highlight">자가진단</span>
    </h1>
    <p class="intro-subtitle">
      10개 질문에 체크만 하면,<br>
      우리 센터의 온라인 경쟁력 점수가 나옵니다.<br>
      <strong>약 1분 소요</strong>
    </p>

    <div class="intro-features">
      <div class="intro-feature-item">
        <div class="icon"><i class="fas fa-check"></i></div>
        <span>별도 가입 없이 바로 진행</span>
      </div>
      <div class="intro-feature-item">
        <div class="icon"><i class="fas fa-bolt"></i></div>
        <span>결과는 즉시 확인 가능</span>
      </div>
      <div class="intro-feature-item">
        <div class="icon"><i class="fas fa-chart-bar"></i></div>
        <span>점수 + 개선 포인트 자동 분석</span>
      </div>
    </div>

    <button class="btn-start" id="btnStart">
      <i class="fas fa-play-circle" style="margin-right:8px;"></i>무료로 진단 시작하기
    </button>
    <p class="intro-note">
      <i class="fas fa-lock"></i>연락처 입력 없이 끝까지 무료로 확인됩니다
    </p>
  </div>
</div>

<!-- ═══════════════════════════════════════════════════
     SCREEN 1~10: QUESTIONS (동적 생성)
════════════════════════════════════════════════════ -->
<div class="screen" id="screen-question">
  <div class="q-wrap">
    <div class="q-num" id="qNum">Q1 / 10</div>
    <div class="q-text" id="qText"></div>
    <div class="options-list" id="optionsList"></div>
  </div>
</div>

<!-- 이전/다음 버튼 (고정 하단) -->
<div class="q-footer" id="qFooter">
  <div class="q-footer-inner">
    <button class="btn-prev" id="btnPrev" title="이전 문항">←</button>
    <button class="btn-next" id="btnNext" disabled>다음 →</button>
  </div>
</div>

<!-- ═══════════════════════════════════════════════════
     SCREEN 2: RESULT
════════════════════════════════════════════════════ -->
<div class="screen" id="screen-result">
  <div class="result-wrap">

    <!-- Score gauge card -->
    <div class="score-card">
      <div class="score-grade-badge" id="gradeBadge"></div>

      <div class="gauge-container">
        <svg class="gauge-svg" viewBox="0 0 200 110">
          <!-- 반원 배경 -->
          <path class="gauge-bg"
            d="M 20 100 A 80 80 0 0 1 180 100"
            style="stroke-dasharray:251.2; stroke-dashoffset:0;" />
          <!-- 반원 채움 -->
          <path class="gauge-fill" id="gaugeFill"
            d="M 20 100 A 80 80 0 0 1 180 100"
            style="stroke-dasharray:251.2; stroke-dashoffset:251.2;" />
        </svg>
        <div class="gauge-score-text">
          <div class="gauge-score-num" id="gaugeNum">0</div>
          <div class="gauge-score-label">/ 100점</div>
        </div>
      </div>

      <div class="score-headline" id="scoreHeadline"></div>
      <div class="score-desc" id="scoreDesc"></div>
    </div>

    <!-- Feedback section -->
    <div class="feedback-section" id="feedbackSection">
      <div class="feedback-title">
        <i class="fas fa-exclamation-triangle"></i>
        <span>개선이 필요한 부분</span>
      </div>
      <div id="feedbackList"></div>
      <div class="feedback-more" id="feedbackMore" style="display:none;">
        <i class="fas fa-file-alt"></i>
        <span id="feedbackMoreText"></span>
      </div>
    </div>

    <!-- Lead form -->
    <div class="lead-section" id="leadSection">
      <h3>📞 점수만으론 부족합니다,<br>직접 봐드리겠습니다</h3>
      <p>자동 리포트가 아닙니다.<br>
      연락처를 남겨주시면 <strong style="color:#fff;">전화 10분</strong>으로<br>
      대표님 지역 경쟁 현황을 직접 분석해드립니다.</p>

      <!-- 제공 내용 리스트 -->
      <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:20px;">
        <div style="display:flex;align-items:center;gap:10px;font-size:0.88rem;color:#bfdbfe;">
          <div style="width:22px;height:22px;background:rgba(255,255,255,0.15);border-radius:50%;display:flex;align-items:center;justify-content:center;flex-shrink:0;font-size:0.72rem;">①</div>
          <span>우리 지역 경쟁 센터 <strong style="color:#fff;">검색 현황 직접 확인</strong></span>
        </div>
        <div style="display:flex;align-items:center;gap:10px;font-size:0.88rem;color:#bfdbfe;">
          <div style="width:22px;height:22px;background:rgba(255,255,255,0.15);border-radius:50%;display:flex;align-items:center;justify-content:center;flex-shrink:0;font-size:0.72rem;">②</div>
          <span>지금 당장 고쳐야 할 <strong style="color:#fff;">1순위 항목</strong> 짚어드림</span>
        </div>
        <div style="display:flex;align-items:center;gap:10px;font-size:0.88rem;color:#bfdbfe;">
          <div style="width:22px;height:22px;background:rgba(255,255,255,0.15);border-radius:50%;display:flex;align-items:center;justify-content:center;flex-shrink:0;font-size:0.72rem;">③</div>
          <span>개선 시 <strong style="color:#fff;">예상 변화</strong> 솔직하게 설명</span>
        </div>
      </div>

      <div id="leadFormWrap">
        <div class="lead-form">
          <input class="lead-input" type="text" id="leadName" placeholder="성함">
          <input class="lead-input" type="tel"  id="leadPhone" placeholder="연락처 (010-0000-0000)">
          <input class="lead-input" type="text" id="leadCenter" placeholder="센터명 / 지역 (예: 행복케어 / 노원구)">
          <button class="btn-lead" id="btnLead">
            <i class="fas fa-phone-alt" style="margin-right:6px;"></i>무료로 직접 분석 받기
          </button>
          <p id="leadError" style="display:none;margin:10px 0 0;color:#fecaca;font-size:0.88rem;line-height:1.6;"></p>
        </div>
        <p class="lead-note">
          <i class="fas fa-shield-alt" style="margin-right:4px;"></i>
          가입 없이 · 비용 없이 · 영업 압박 없이
        </p>
      </div>

      <div class="lead-success" id="leadSuccess">
        <i class="fas fa-check-circle"></i>
        <p>접수되었습니다! 😊<br>
        <strong style="color:#fff;font-size:1rem;">곧 직접 전화드리겠습니다.</strong><br>
        <span style="font-size:0.85rem;color:#93c5fd;">대표님 지역을 실제로 검색해보고 연락드립니다.</span></p>
      </div>
    </div>

    <!-- Final CTA -->
    <div class="cta-section">
      <div id="ctaLeadPrompt">
        <h3>📋 직접 분석을 받아 보시겠어요?</h3>
        <p>위 신청란에 성함과 연락처만 남겨 주시면<br>
        대표님 지역을 직접 검색해 보고 연락드립니다.</p>
        <a href="#leadSection" class="btn-consult" onclick="event.preventDefault();document.getElementById('leadSection').scrollIntoView({behavior:'smooth',block:'start'});">신청란으로 이동하기 →</a>
      </div>
      <button class="btn-retry" id="btnRetry">
        <i class="fas fa-redo" style="margin-right:6px;"></i>다시 진단하기
      </button>
    </div>

  </div>
</div>

<!-- ═══════════════════════════════════════════════════
     JAVASCRIPT
════════════════════════════════════════════════════ -->
<script>
// ── 질문 데이터 ────────────────────────────────────────────────────────────
const QUESTIONS = [
  {
    q: "네이버에서 '우리 지역명 + 방문요양'(예: 노원구 방문요양)을 검색했을 때, 우리 센터가 첫 페이지에 보이시나요?",
    options: [
      { label: "네, 상단에 잘 보입니다", score: 10 },
      { label: "첫 페이지 아래쪽에 겨우 보입니다", score: 5 },
      { label: "안 보이거나 확인해본 적 없습니다", score: 0 }
    ],
    feedback: {
      0: "보호자가 '지역명+방문요양'으로 검색했을 때 우리 센터가 안 보인다면, 아무리 서비스가 좋아도 선택지에 오르지 못합니다. 지금 이 키워드는 경쟁 센터가 가져가고 있을 가능성이 높습니다.",
      5: "검색에 노출은 되지만 아래쪽에 있으면 클릭으로 이어지기 어렵습니다. 대부분의 보호자는 상위 3~5개 안에서 결정합니다."
    },
    label: "검색 노출"
  },
  {
    q: "네이버 플레이스(지도)에 우리 센터가 등록되어 있고, 정보가 최신 상태인가요?",
    options: [
      { label: "등록되어 있고 사진·정보도 최신입니다", score: 10 },
      { label: "등록은 되어 있으나 오래되고 부실합니다", score: 5 },
      { label: "등록 안 했거나 모르겠습니다", score: 0 }
    ],
    feedback: {
      0: "네이버 플레이스는 지역 기반 검색에서 가장 먼저 노출되는 영역입니다. 여기에 등록되어 있지 않으면, 지도·검색 결과에서 우리 센터가 통째로 빠져 있는 셈입니다.",
      5: "플레이스 정보가 오래되면 보호자에게 '운영을 안 하나?'라는 인상을 줄 수 있습니다. 사진과 정보만 최신화해도 신뢰도가 올라갑니다."
    },
    label: "네이버 플레이스"
  },
  {
    q: "네이버 플레이스에 방문자 리뷰(또는 블로그 리뷰)가 몇 개 정도 있나요?",
    options: [
      { label: "10개 이상", score: 10 },
      { label: "1~9개", score: 5 },
      { label: "거의 없음 / 0개", score: 0 }
    ],
    feedback: {
      0: "요양 서비스는 '믿고 맡길 수 있는가'가 핵심입니다. 리뷰가 없으면 보호자는 판단할 근거가 없어 불안해합니다. 리뷰는 온라인상의 입소문입니다.",
      5: "리뷰가 조금 있지만 아직 신뢰를 주기엔 부족합니다. 리뷰 개수가 일정 수준을 넘으면 문의 전환율이 눈에 띄게 올라갑니다."
    },
    label: "리뷰"
  },
  {
    q: "우리 센터 이름으로 운영 중인 블로그가 있나요?",
    options: [
      { label: "네, 꾸준히 운영 중입니다", score: 10 },
      { label: "만들어뒀지만 방치 상태입니다", score: 3 },
      { label: "없습니다", score: 0 }
    ],
    feedback: {
      0: "블로그는 우리 센터의 전문성과 진정성을 보여주는 가장 강력한 공간입니다. 없다면, 보호자가 우리 센터를 깊이 알아볼 창구 자체가 없는 상태입니다.",
      3: "블로그를 만들어두고 방치하면 오히려 역효과입니다. 마지막 글이 오래된 블로그는 '운영이 중단된 센터'처럼 보일 수 있습니다."
    },
    label: "블로그 운영"
  },
  {
    q: "블로그에 마지막으로 글을 올린 게 언제인가요?",
    options: [
      { label: "최근 2주 이내", score: 10 },
      { label: "1~3개월 전", score: 5 },
      { label: "3개월 이상 / 블로그 없음", score: 0 }
    ],
    feedback: {
      0: "블로그가 3개월 이상 멈춰 있으면, 네이버는 '활동이 없는 곳'으로 판단해 노출을 줄입니다. 꾸준함이 곧 검색 순위입니다.",
      5: "업데이트 주기가 다소 깁니다. 보호자와 검색엔진 모두 '최근에도 활발히 운영 중'이라는 신호를 좋아합니다."
    },
    label: "블로그 최신성"
  },
  {
    q: "인스타그램, 유튜브(쇼츠), 스레드 등 SNS 채널을 운영하고 계신가요?",
    options: [
      { label: "하나 이상 꾸준히 운영 중", score: 10 },
      { label: "계정만 있고 방치 상태", score: 3 },
      { label: "없습니다", score: 0 }
    ],
    feedback: {
      0: "요즘 보호자, 특히 40~50대 자녀 세대는 인스타그램·유튜브에서도 센터를 찾아봅니다. SNS가 없다면 이 세대와 만날 접점을 놓치고 있는 것입니다.",
      3: "계정만 있고 관리가 안 되면 없는 것과 비슷합니다. 마지막 게시물이 오래돼 있으면 오히려 부정적인 인상을 줄 수 있습니다."
    },
    label: "SNS 채널"
  },
  {
    q: "보호자가 온라인으로 문의할 수 있는 창구(카톡 채널, 전화 연결 버튼, 문의 폼 등)가 마련되어 있나요?",
    options: [
      { label: "여러 창구가 잘 갖춰져 있습니다", score: 10 },
      { label: "전화번호 정도만 있습니다", score: 5 },
      { label: "딱히 없습니다", score: 0 }
    ],
    feedback: {
      0: "관심이 생긴 보호자가 '어떻게 문의하지?'에서 막히면 그대로 이탈합니다. 마음먹은 순간 바로 연결될 창구가 있어야 문의가 실제 상담으로 이어집니다.",
      5: "전화만 가능하면, 전화가 부담스러운 보호자를 놓칩니다. 카톡 채널 등 비대면 창구를 더하면 문의 문턱이 크게 낮아집니다."
    },
    label: "문의 창구"
  },
  {
    q: "온라인 광고(네이버 파워링크, 당근, 인스타 광고 등)를 집행해본 적 있나요?",
    options: [
      { label: "현재 진행 중이거나 자주 합니다", score: 10 },
      { label: "예전에 잠깐 해봤습니다", score: 5 },
      { label: "해본 적 없습니다", score: 0 }
    ],
    feedback: {
      0: "자연 노출만으로는 한계가 있습니다. 특히 경쟁이 치열한 지역일수록, 정확히 필요한 순간의 보호자에게 도달하는 광고가 상담 문의를 빠르게 늘려줍니다.",
      5: "광고는 한 번의 시도보다 데이터를 쌓아 최적화할수록 효율이 올라갑니다. 잠깐 해보고 멈추면 효과를 판단하기 어렵습니다."
    },
    label: "온라인 광고"
  },
  {
    q: "우리 센터의 강점(예: 특정 질환 케어, 남자 요양보호사 보유 등)이 온라인에 명확히 정리되어 있나요?",
    options: [
      { label: "네, 검색하면 강점이 잘 드러납니다", score: 10 },
      { label: "정보는 있으나 강점이 안 드러납니다", score: 5 },
      { label: "온라인에 정보 자체가 거의 없습니다", score: 0 }
    ],
    feedback: {
      0: "아무리 좋은 강점이 있어도 온라인에 드러나지 않으면 보호자는 알 수 없습니다. '어느 센터나 비슷하다'는 인상 속에 묻히게 됩니다.",
      5: "정보는 있지만 우리 센터만의 차별점이 부각되지 않고 있습니다. 강점을 명확히 내세우면 '이 센터여야 하는 이유'가 생깁니다."
    },
    label: "강점 노출"
  },
  {
    q: "현재 신규 상담 문의가 어느 경로로 가장 많이 들어오나요?",
    options: [
      { label: "온라인 검색·SNS를 보고 문의", score: 10 },
      { label: "소개·입소문 위주", score: 5 },
      { label: "신규 문의가 거의 없습니다", score: 0 }
    ],
    feedback: {
      0: "신규 문의가 거의 없다는 것은 온라인상에서 우리 센터가 보호자에게 '발견되지 않고 있다'는 가장 직접적인 신호입니다. 발견되기만 해도 문의는 늘어납니다.",
      5: "입소문은 소중한 자산이지만, 그것만으로는 성장에 한계가 있습니다. 온라인 유입이 더해지면, 입소문이 닿지 않는 새로운 보호자층까지 확보할 수 있습니다."
    },
    label: "문의 유입 경로"
  }
];

// ── 등급 정의 ──────────────────────────────────────────────────────────────
const GRADES = [
  {
    min: 80, max: 100,
    emoji: "🟢", name: "지역 상위권 센터",
    headline: "온라인 경쟁력, 지역 상위권입니다.",
    desc: "대표님 센터는 온라인에서 이미 잘 자리 잡고 있습니다. 대부분의 센터가 놓치는 부분까지 챙기고 계시네요. 다만 상위권일수록 경쟁 센터도 곧 따라오기 마련입니다. 지금의 우위를 '유지·확대'하는 전략이 필요한 단계입니다. 잘하고 계신 만큼, 작은 최적화로도 상담 전환율을 더 끌어올릴 수 있습니다.",
    colorClass: "grade-green", badgeClass: "badge-green", gaugeClass: "gauge-green"
  },
  {
    min: 55, max: 79,
    emoji: "🟡", name: "성장 잠재력 구간",
    headline: "기본기는 있지만, 새는 곳이 있습니다.",
    desc: "대표님 센터는 온라인 마케팅의 기본은 갖추고 있습니다. 하지만 몇 가지 구멍 때문에 들어올 수 있는 상담 문의를 놓치고 있을 가능성이 큽니다. 특히 꾸준함(블로그·SNS 업데이트)과 노출(검색 상위 진입)에서 조금만 보완하면, 지금보다 눈에 띄게 문의가 늘어날 수 있는 위치입니다.",
    colorClass: "grade-yellow", badgeClass: "badge-yellow", gaugeClass: "gauge-yellow"
  },
  {
    min: 30, max: 54,
    emoji: "🟠", name: "기회 손실 구간",
    headline: "지금 이 순간에도, 문의가 경쟁 센터로 가고 있습니다.",
    desc: "보호자들은 요양 서비스를 찾을 때 대부분 먼저 온라인으로 검색합니다. 그런데 지금 상태로는 검색해도 우리 센터가 잘 보이지 않을 가능성이 높습니다. 즉, 우리 지역의 보호자들이 우리 센터 대신 온라인에서 잘 보이는 경쟁 센터로 향하고 있다는 뜻입니다. 다행히 이 구간은 조금만 손봐도 성과가 가장 빠르게 나타나는 구간이기도 합니다.",
    colorClass: "grade-orange", badgeClass: "badge-orange", gaugeClass: "gauge-orange"
  },
  {
    min: 0, max: 29,
    emoji: "🔴", name: "방치 상태",
    headline: "온라인상에서, 우리 센터는 아직 '없는 것'과 같습니다.",
    desc: "지금은 보호자가 온라인에서 우리 센터를 찾기가 매우 어려운 상태입니다. 안타깝지만 실력 있는 센터인데도 '검색되지 않아서' 문의를 못 받는 경우가 정말 많습니다. 반대로 말하면, 지금부터 제대로 시작하면 가장 극적인 변화를 만들 수 있다는 뜻이기도 합니다. 첫 단추만 잘 끼우면 됩니다.",
    colorClass: "grade-red", badgeClass: "badge-red", gaugeClass: "gauge-red"
  }
];

// ── 상태 변수 ──────────────────────────────────────────────────────────────
let currentQ = 0;
let answers = new Array(10).fill(null); // 각 질문에 선택된 score

// ── 화면 전환 ──────────────────────────────────────────────────────────────
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById('screen-' + id).classList.add('active');
  window.scrollTo(0, 0);
}

// ── 진행바 업데이트 ────────────────────────────────────────────────────────
function updateProgress(qIdx) {
  const pct = Math.round(((qIdx + 1) / 10) * 100);
  document.getElementById('progressText').textContent = (qIdx + 1) + ' / 10';
  document.getElementById('progressPct').textContent = pct + '%';
  document.getElementById('progressFill').style.width = pct + '%';
}

// ── 질문 렌더링 ────────────────────────────────────────────────────────────
function renderQuestion(idx) {
  const qd = QUESTIONS[idx];
  document.getElementById('qNum').textContent = 'Q' + (idx + 1) + ' / 10  ·  ' + qd.label;
  document.getElementById('qText').textContent = qd.q;

  const list = document.getElementById('optionsList');
  list.innerHTML = '';
  qd.options.forEach((opt, i) => {
    const btn = document.createElement('button');
    btn.className = 'option-btn' + (answers[idx] === opt.score ? ' selected' : '');
    btn.innerHTML =
      '<div class="option-dot"><div class="option-dot-inner"></div></div>' +
      '<span>' + opt.label + '</span>';
    btn.addEventListener('click', () => selectOption(idx, opt.score, btn));
    list.appendChild(btn);
  });

  // 항상 하단 푸터 표시 (이전 버튼 때문에 항상 보임)
  document.getElementById('qFooter').classList.add('visible');
  // 이미 답한 경우 Next 버튼 활성화, 아직 안 답한 경우 비활성화
  document.getElementById('btnNext').disabled = (answers[idx] === null);
  updateProgress(idx);

  // 이전 버튼: 첫 문항(Q1)이면 숨기기
  document.getElementById('btnPrev').style.visibility = idx === 0 ? 'hidden' : 'visible';

  // 마지막 질문이면 버튼 텍스트 변경
  document.getElementById('btnNext').textContent =
    idx === 9 ? '결과 보기 →' : '다음 →';
}

// ── 옵션 선택 ──────────────────────────────────────────────────────────────
function selectOption(qIdx, score, clickedBtn) {
  answers[qIdx] = score;
  // UI 업데이트
  document.querySelectorAll('#optionsList .option-btn').forEach(b => b.classList.remove('selected'));
  clickedBtn.classList.add('selected');
  // 다음 버튼 활성화 (자동 진행 없음 — 사용자가 직접 버튼 클릭)
  document.getElementById('qFooter').classList.add('visible');
  document.getElementById('btnNext').disabled = false;
}

// ── 다음 질문 / 결과 ───────────────────────────────────────────────────────
function goNext() {
  if (answers[currentQ] === null) return;
  if (currentQ < 9) {
    currentQ++;
    renderQuestion(currentQ);
    window.scrollTo(0, 0);
  } else {
    showResult();
  }
}

// ── 결과 화면 ──────────────────────────────────────────────────────────────
function showResult() {
  const total = answers.reduce((s, v) => s + (v ?? 0), 0);
  const grade = GRADES.find(g => total >= g.min && total <= g.max) || GRADES[3];

  // 등급 배지
  const badge = document.getElementById('gradeBadge');
  badge.textContent = grade.emoji + ' ' + grade.name;
  badge.className = 'score-grade-badge ' + grade.badgeClass;

  // 점수 숫자 (카운트업)
  const numEl = document.getElementById('gaugeNum');
  numEl.className = 'gauge-score-num ' + grade.colorClass;
  let count = 0;
  const timer = setInterval(() => {
    count = Math.min(count + 2, total);
    numEl.textContent = count;
    if (count >= total) clearInterval(timer);
  }, 20);

  // 게이지 호 채우기 (반원 = 251.2px 둘레)
  const fill = document.getElementById('gaugeFill');
  fill.className = 'gauge-fill ' + grade.gaugeClass;
  requestAnimationFrame(() => {
    const offset = 251.2 * (1 - total / 100);
    fill.style.strokeDashoffset = offset;
  });

  // 헤드라인·설명
  document.getElementById('scoreHeadline').textContent = grade.headline;
  document.getElementById('scoreDesc').textContent = grade.desc;

  // 피드백 생성
  renderFeedback();

  document.getElementById('qFooter').classList.remove('visible');
  document.getElementById('progressWrap').classList.remove('visible');
  showScreen('result');
}

// ── 피드백 렌더링 (최대 4~5개, 0점 우선) ─────────────────────────────────
function renderFeedback() {
  // 피드백이 있는 항목 수집 (점수 오름차순)
  const items = [];
  answers.forEach((score, i) => {
    if (score !== null && score < 10) {
      const fb = QUESTIONS[i].feedback[score];
      if (fb) items.push({ score, label: QUESTIONS[i].label, text: fb, qIdx: i });
    }
  });
  // 점수 낮은 순 정렬
  items.sort((a, b) => a.score - b.score);

  const list = document.getElementById('feedbackList');
  list.innerHTML = '';

  if (items.length === 0) {
    list.innerHTML = '<p style="color:#6b7280;font-size:0.9rem;text-align:center;padding:16px 0;">모든 항목이 우수합니다! 현재 수준을 유지해 주세요. 👍</p>';
    document.getElementById('feedbackSection').style.display = 'none';
    return;
  }

  // 전체 항목 표시 (숨기지 않음)
  items.forEach(item => {
    const card = document.createElement('div');
    card.className = 'feedback-card';
    const isZero = item.score === 0;
    card.innerHTML =
      '<div class="feedback-card-q">' +
        '<div class="score-dot' + (isZero ? ' zero' : '') + '">' + item.score + '</div>' +
        '<span>Q. ' + item.label + '</span>' +
      '</div>' +
      '<div class="feedback-card-text">' + item.text + '</div>';
    list.appendChild(card);
  });

  // 하단 "정밀 리포트" 유도 문구 숨김
  document.getElementById('feedbackMore').style.display = 'none';
}

// ── 이전 질문 ──────────────────────────────────────────────────────────────
function goPrev() {
  if (currentQ > 0) {
    currentQ--;
    renderQuestion(currentQ);
    window.scrollTo(0, 0);
  }
}

// ── 이벤트 바인딩 ──────────────────────────────────────────────────────────
document.getElementById('btnStart').addEventListener('click', () => {
  document.getElementById('progressWrap').classList.add('visible');
  showScreen('question');
  renderQuestion(0);
});

document.getElementById('btnNext').addEventListener('click', goNext);
document.getElementById('btnPrev').addEventListener('click', goPrev);

document.getElementById('btnRetry').addEventListener('click', () => {
  currentQ = 0;
  answers = new Array(10).fill(null);
  document.getElementById('progressWrap').classList.add('visible');
  showScreen('question');
  renderQuestion(0);
  // 리포트 폼 초기화
  document.getElementById('leadFormWrap').style.display = 'block';
  document.getElementById('leadSuccess').style.display = 'none';
  document.getElementById('leadError').style.display = 'none';
  document.getElementById('ctaLeadPrompt').style.display = 'block';
  ['leadName','leadPhone','leadCenter'].forEach(id => {
    document.getElementById(id).value = '';
  });
});

// ── 리드 폼 제출 ───────────────────────────────────────────────────────────
document.getElementById('btnLead').addEventListener('click', async () => {
  const name   = document.getElementById('leadName').value.trim();
  const phone  = document.getElementById('leadPhone').value.trim();
  const center = document.getElementById('leadCenter').value.trim();

  if (!name || !phone) {
    alert('성함과 연락처는 필수입니다.');
    return;
  }

  const btn = document.getElementById('btnLead');
  const btnHtml = btn.innerHTML;
  const errEl = document.getElementById('leadError');
  errEl.style.display = 'none';
  btn.textContent = '전송 중...';
  btn.disabled = true;

  const total = answers.reduce((s, v) => s + (v ?? 0), 0);
  const grade = GRADES.find(g => total >= g.min && total <= g.max) || GRADES[3];

  let saved = false;
  try {
    const res = await fetch('/api/diagnosis-lead', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name,
        phone,
        center,
        score: total,
        grade: grade.name,
        answers: answers.map((s, i) => ({ q: QUESTIONS[i].label, score: s }))
      })
    });
    const data = await res.json().catch(() => null);
    saved = res.ok && !!(data && data.success);
  } catch(e) { saved = false; }

  // 저장이 확인되지 않으면 완료 화면·전환 기록 없이 다시 시도하게 함 (입력값은 그대로 둠)
  if (!saved) {
    btn.innerHTML = btnHtml;
    btn.disabled = false;
    errEl.textContent = '전송에 실패했습니다. 잠시 후 다시 눌러 주세요. 입력하신 내용은 그대로 남아 있습니다.';
    errEl.style.display = 'block';
    return;
  }

  // GA4 전환: 자가진단 리드 제출 (개인정보는 보내지 않음)
  if (typeof gtag === 'function') {
    gtag('event', 'generate_lead', { form_name: 'diagnosis', score: total, grade: grade.name });
  }

  btn.innerHTML = btnHtml;
  btn.disabled = false;
  document.getElementById('leadFormWrap').style.display = 'none';
  document.getElementById('leadSuccess').style.display = 'block';
  document.getElementById('ctaLeadPrompt').style.display = 'none';
});
</script>
</body>
</html>`)
})

// Sitemap.xml route
// 칼럼 목록 (사이트맵·관련 칼럼·공유 이미지가 모두 이 목록을 씀)
// 새 칼럼을 추가하면 여기에 한 줄 추가. 공유 이미지는 scripts/make_og_images.py 로 생성.
// (public/sitemap.xml 은 두지 않음. 그 파일이 있으면 사이트맵 라우트 대신 정적 파일이 서빙됨)
type ColumnInfo = { slug: string; date: string; updated?: string; category: string; title: string }
const COLUMNS: ColumnInfo[] = [
  { slug: 'nursing-home-blog-guide', date: '2027-01-01', category: '원장님 실무 Q&A', title: '요양원 블로그 만드는 법, 개설부터 첫 글 10편까지 순서대로 알려드립니다' },
  { slug: 'home-visit-welfare-center-promotion', date: '2026-12-31', category: '원장님 실무 Q&A', title: '재가복지센터 홍보방법, 서비스 이름보다 보호자의 상황을 먼저 말하세요' },
  { slug: 'home-care-signboard-guide', date: '2026-12-30', category: '원장님 실무 Q&A', title: '방문요양센터 간판, 무엇을 써야 보호자가 기억할까요?' },
  { slug: 'day-care-flyer-guide', date: '2026-12-29', category: '원장님 실무 Q&A', title: '주간보호센터 홍보지, 보호자가 버리지 않는 한 장 만드는 법' },
  { slug: 'nursing-home-promotion-methods', date: '2026-12-29', category: '원장님 실무 Q&A', title: '요양원 홍보방법, 보호자가 망설이는 이유부터 풀어야 합니다' },
  { slug: 'home-care-promotion-methods', date: '2026-12-23', category: '원장님 실무 Q&A', title: '방문요양 홍보방법 8가지 비교, 우리 센터에 맞는 것은?' },
  { slug: 'new-home-care-center-marketing', date: '2026-12-10', category: '원장님 실무 Q&A', title: '방문요양센터 오픈 초기, 홍보는 무엇부터 해야 할까요?' },
  { slug: 'home-care-blog-diy-vs-agency', date: '2026-12-09', category: '원장님 실무 Q&A', title: '방문요양 블로그, 직접 써야 할까요? 대행에 맡겨도 될까요?' },
  { slug: 'hwaseong-home-care-marketing', date: '2026-12-08', category: '지역 마케팅', title: '화성 방문요양 홍보, 4개 구로 나뉜 지금 무엇을 바꿔야 할까요?' },
  { slug: 'home-care-naver-ads-guide', date: '2026-12-07', category: '원장님 실무 Q&A', title: '방문요양센터 네이버 광고, 해야 할까요? 얼마로 시작하고 무엇을 조심해야 하나요?' },
  { slug: 'home-care-caregiver-job-posting', date: '2026-12-06', category: '원장님 실무 Q&A', title: '방문요양 요양보호사 구인, 공고를 어떻게 써야 지원자가 연락할까요?' },
  { slug: 'long-term-care-changes-2027', date: '2026-12-06', category: '원장님 실무 Q&A', title: '2027년 장기요양, 방문요양센터는 무엇이 바뀌고 무엇을 준비해야 하나요?' },
  { slug: 'home-care-blog-topic-guide', date: '2026-12-04', category: '원장님 실무 Q&A', title: '방문요양 블로그, 무슨 주제로 써야 보호자가 찾아올까요?' },
  { slug: 'home-care-naver-place-guide', date: '2026-12-04', category: '원장님 실무 Q&A', title: '방문요양센터 네이버 플레이스, 무엇부터 해야 상담 전화가 올까요?' },
  { slug: 'home-care-marketing-trend-2026', date: '2026-05-26', category: '마케팅 전략', title: '방문요양 마케팅, 이제는 이렇게 흐름이 바뀌었습니다. 놓치면 뒤처집니다.' },
  { slug: 'jeonju-home-care-online-marketing', date: '2026-04-10', category: '지역 마케팅', title: '전주방문요양 홍보, 온라인마케팅 안 하시면 수급자가 경쟁 센터로 넘어갑니다' },
  { slug: 'why-some-centers-get-inquiries', date: '2026-03-15', category: '마케팅 전략', title: '방문요양센터 마케팅, 왜 어떤 센터는 문의가 넘치고 어떤 센터는 조용할까?' },
  { slug: 'home-care-online-marketing-guide', date: '2026-02-28', category: '온라인 마케팅', title: '방문요양센터 홍보, 소개만 기다리다간 뒤처집니다 — 보호자가 먼저 연락하게 만드는 온라인 전략' },
  { slug: 'yongin-blog-marketing-secret', date: '2026-01-21', category: '지역 마케팅', title: '용인방문요양 홍보, 미루면 경쟁센터에 수급자 뺏기는 이유' },
  { slug: 'flyer-vs-online-marketing', date: '2026-01-09', category: '온라인 마케팅', title: "방문요양 홍보, 전단지 1,000장보다 효과적인 '이것'의 비밀" },
  { slug: 'suwon-home-care-marketing', date: '2025-11-15', category: '지역 마케팅', title: '수원 방문요양 마케팅, 광고비만 날리고 계신가요?' },
  { slug: 'home-care-conversion-strategy', date: '2025-11-12', category: '전환율 최적화', title: '방문요양 전환율이 안 오르는 진짜 이유 5가지 (필독)' },
  { slug: 'day-care-branding-strategy', date: '2025-11-08', category: '브랜딩 전략', title: '주간보호센터 홍보 이렇게 하세요, 3개월 만에 인지도 2배 오른 비결' },
  { slug: 'day-care-online-strategy', date: '2025-11-04', category: '온라인 홍보', title: '주간보호센터 홍보, 2주 만에 문의 3배 늘린 진짜 온라인 전략' },
  { slug: 'home-care-promotion-strategy', date: '2025-10-28', updated: '2026-12-24', category: '온라인 홍보', title: '방문요양 수급자 모집방법, 해도 되는 것과 하면 안 되는 것' },
  { slug: 'seo-marketing-strategy', date: '2025-10-15', category: 'SEO 마케팅', title: '방문요양 키워드로 네이버 상위노출 달성하는 5단계 전략' },
  { slug: 'youtube-shorts-strategy', date: '2025-10-12', updated: '2026-12-24', category: '유튜브 마케팅', title: '요양원 홍보 영상, 유튜브 쇼츠로 어떻게 만들까요? 바로 찍는 대본 5가지' },
  { slug: 'sns-branding-strategy', date: '2025-10-08', updated: '2026-12-24', category: 'SNS 마케팅', title: '방문요양 인스타그램 홍보, 무엇을 올려야 할까요? 게시물 아이디어 16가지' },
  { slug: '2026-industry-trends', date: '2025-10-05', category: '업계 트렌드', title: '2026년 실버산업 마케팅 트렌드' },
  { slug: 'three-sectors-comparison', date: '2025-09-28', category: '마케팅 전략', title: '요양보호사교육원 vs 방문요양 vs 요양원' },
  { slug: 'small-city-success-case', date: '2025-07-20', category: '케이스 스터디', title: '지방 소도시 요양원이 6개월 만에 대기자 명단을 만든 비결' },
]

app.get('/sitemap.xml', (c) => {
  const today = new Date().toISOString().split('T')[0]
  const latestColumn = COLUMNS.map((col) => col.updated || col.date).sort().reverse()[0]
  const url = (loc: string, lastmod: string, changefreq: string, priority: string) => `
    <url>
        <loc>https://carenect.kr${loc}</loc>
        <lastmod>${lastmod}</lastmod>
        <changefreq>${changefreq}</changefreq>
        <priority>${priority}</priority>
    </url>`
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">` +
    url('/', today, 'weekly', '1.0') +
    url('/column', latestColumn, 'weekly', '0.8') +
    url('/diagnosis', '2026-07-20', 'monthly', '0.9') +
    COLUMNS.map((col) => url(`/column/${col.slug}`, col.updated || col.date, 'monthly', '0.9')).join('') + `
</urlset>`

  return c.text(sitemap, 200, {
    'Content-Type': 'application/xml'
  })
})

// Robots.txt route
app.get('/robots.txt', (c) => {
  const robots = `User-agent: *
Allow: /

# Sitemap
Sitemap: https://carenect.kr/sitemap.xml

# 주요 페이지 크롤링 허용
Allow: /column
Allow: /static/

# 불필요한 페이지 크롤링 방지
Disallow: /api/
Disallow: /_worker.js
Disallow: /_routes.json

# 검색엔진별 특별 설정
User-agent: Googlebot
Allow: /

User-agent: Yeti
Allow: /

User-agent: NaverBot
Allow: /`

  return c.text(robots, 200, {
    'Content-Type': 'text/plain'
  })
})

// API route for contact form
app.post('/api/contact', async (c) => {
  try {
    const body = await c.req.json()
    const { name, phone, email, company, message } = body

    // 필수 필드 검증
    if (!name || !phone || !email) {
      return c.json({ 
        success: false, 
        message: '성함, 연락처, 이메일은 필수 입력 항목입니다.' 
      }, 400)
    }

    // D1 데이터베이스에 저장
    const { env } = c;
    if (env.DB) {
      // contacts 테이블에 데이터 삽입
      const result = await env.DB.prepare(`
        INSERT INTO contacts (name, phone, email, company, message) 
        VALUES (?, ?, ?, ?, ?)
      `).bind(name, phone, email || null, company || null, message || null).run();
      
      console.log('Contact saved to D1:', { id: result.meta.last_row_id, name, phone, email, company, message })
    } else {
      // 로컬 개발환경에서는 콘솔에만 출력
      console.log('Contact form submission (local):', { name, phone, email, company, message })
    }

    // 구글 스프레드시트에도 저장 시도
    try {
      await saveToGoogleSheets({ name, phone, email, company, message }, env.SHEETS_WEBHOOK_URL);
    } catch (error) {
      console.log('Google Sheets save failed:', error);
      // 구글 스프레드시트 저장 실패해도 D1 저장은 성공으로 처리
    }
    
    return c.json({ 
      success: true, 
      message: '상담 신청이 접수되었습니다. 곧 연락드리겠습니다.' 
    })
  } catch (error) {
    console.error('Contact form error:', error);
    return c.json({ 
      success: false, 
      message: '오류가 발생했습니다. 다시 시도해주세요.' 
    }, 500)
  }
})

// ─── 자가진단 정밀리포트 신청 API (무료상담과 별도 시트에 저장) ─────────────
app.post('/api/diagnosis-lead', async (c) => {
  try {
    const body = await c.req.json()
    const { name, phone, center, score, grade, answers: answerData } = body

    if (!name || !phone) {
      return c.json({ success: false, message: '성함과 연락처는 필수입니다.' }, 400)
    }

    const { env } = c;

    // D1에 저장 (diagnosis_leads 테이블)
    if (env.DB) {
      await env.DB.prepare(`
        CREATE TABLE IF NOT EXISTS diagnosis_leads (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          phone TEXT NOT NULL,
          center TEXT,
          score INTEGER,
          grade TEXT,
          answers TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `).run();

      await env.DB.prepare(`
        INSERT INTO diagnosis_leads (name, phone, center, score, grade, answers)
        VALUES (?, ?, ?, ?, ?, ?)
      `).bind(
        name, phone,
        center || null,
        score ?? null,
        grade || null,
        answerData ? JSON.stringify(answerData) : null
      ).run();
    }

    // 구글 스프레드시트 '자가진단' 시트에 저장 (문항별 점수 포함)
    try {
      if (env.SHEETS_WEBHOOK_URL) {
        await fetch(env.SHEETS_WEBHOOK_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sheet: '자가진단',
            name,
            phone,
            company: center || '',
            score: score ?? '',
            grade: grade || '',
            message: '[자가진단 정밀리포트] ' + score + '점 / ' + grade,
            answers: answerData || []   // ← 문항별 점수 배열 추가
          })
        });
      }
    } catch (e) {
      console.log('Diagnosis Google Sheets save failed:', e);
    }

    return c.json({ success: true, message: '접수되었습니다!' })
  } catch (error) {
    console.error('Diagnosis lead error:', error);
    return c.json({ success: false, message: '오류가 발생했습니다.' }, 500)
  }
})

// 관리자 페이지 - 상담신청 데이터 조회
// 관리자 화면에 값을 넣을 때 HTML로 해석되지 않게 바꿈 (폼에 입력된 값이 그대로 실행되는 것 방지)
const escHtml = (v: unknown) => String(v ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch] as string))

app.get('/admin/contacts', async (c) => {
  try {
    const { env } = c;
    let contacts = [];
    let diagnosisLeads: any[] = [];
    
    if (env.DB) {
      // D1 데이터베이스에서 상담신청 데이터 조회
      const result = await env.DB.prepare(`
        SELECT id, name, phone, email, company, message, created_at 
        FROM contacts 
        ORDER BY created_at DESC 
        LIMIT 100
      `).all();
      
      contacts = result.results || [];

      // 자가진단 신청 (구글 시트 전송이 실패해도 여기서 확인 가능)
      try {
        const dl = await env.DB.prepare(`
          SELECT id, name, phone, center, score, grade, created_at
          FROM diagnosis_leads
          ORDER BY created_at DESC
          LIMIT 100
        `).all();
        diagnosisLeads = dl.results || [];
      } catch (e) {
        // 아직 자가진단 신청이 한 번도 없으면 테이블이 없을 수 있음
        diagnosisLeads = [];
      }
    }

    return c.html(`
      <!DOCTYPE html>
      <html lang="ko">
      <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>관리자 페이지 - 상담신청 현황</title>
          <link href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css" rel="stylesheet">
          <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { font-family: 'Pretendard', sans-serif; background: #f8fafc; }
            .container { max-width: 1200px; margin: 0 auto; padding: 20px; }
            .header { background: white; padding: 20px; border-radius: 12px; margin-bottom: 20px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
            .header h1 { color: #1a202c; font-size: 24px; margin-bottom: 8px; }
            .header p { color: #6b7280; }
            .stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin-bottom: 20px; }
            .stat-card { background: white; padding: 20px; border-radius: 12px; text-align: center; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
            .stat-number { font-size: 2em; font-weight: 700; color: #3182f6; }
            .stat-label { color: #6b7280; margin-top: 8px; }
            .table-container { background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
            .table { width: 100%; border-collapse: collapse; }
            .table th { background: #f8fafc; padding: 15px; text-align: left; font-weight: 600; color: #374151; border-bottom: 1px solid #e5e7eb; }
            .table td { padding: 15px; border-bottom: 1px solid #e5e7eb; }
            .table tr:hover { background: #f8fafc; }
            .empty-state { text-align: center; padding: 60px 20px; color: #6b7280; }
            .empty-state i { font-size: 48px; margin-bottom: 16px; }
            .refresh-btn { background: #3182f6; color: white; border: none; padding: 10px 20px; border-radius: 8px; cursor: pointer; margin-bottom: 20px; }
            .refresh-btn:hover { background: #2563eb; }
            @media (max-width: 768px) {
              .table-container { overflow-x: auto; }
              .table { min-width: 600px; }
            }
          </style>
      </head>
      <body>
          <div class="container">
              <div class="header">
                  <h1><i class="fas fa-users-cog"></i> 상담신청 관리</h1>
                  <p>케어넥 마케팅 웹사이트에서 접수된 상담신청을 관리할 수 있습니다.</p>
              </div>

              <div class="stats">
                  <div class="stat-card">
                      <div class="stat-number">${contacts.length}</div>
                      <div class="stat-label">총 상담신청 수</div>
                  </div>
                  <div class="stat-card">
                      <div class="stat-number">${contacts.filter(c => {
                        const today = new Date();
                        const koreanToday = new Date(today.toLocaleString('en-US', { timeZone: 'Asia/Seoul' }));
                        const contactDate = new Date(c.created_at);
                        const koreanContactDate = new Date(contactDate.toLocaleString('en-US', { timeZone: 'Asia/Seoul' }));
                        return koreanContactDate.toDateString() === koreanToday.toDateString();
                      }).length}</div>
                      <div class="stat-label">오늘 신청 수</div>
                  </div>
                  <div class="stat-card">
                      <div class="stat-number">${contacts.filter(c => c.company).length}</div>
                      <div class="stat-label">기업 상담신청</div>
                  </div>
                  <div class="stat-card">
                      <div class="stat-number">${diagnosisLeads.length}</div>
                      <div class="stat-label">자가진단 신청 수</div>
                  </div>
              </div>

              <div style="display: flex; gap: 10px; margin-bottom: 20px;">
                  <button class="refresh-btn" onclick="location.reload()">
                      <i class="fas fa-sync-alt"></i> 새로고침
                  </button>
                  <button class="refresh-btn" onclick="addTestData()" style="background: #10b981;">
                      <i class="fas fa-plus"></i> 테스트 데이터 추가
                  </button>
              </div>

              <div class="table-container">
                  ${contacts.length > 0 ? `
                  <table class="table">
                      <thead>
                          <tr>
                              <th>번호</th>
                              <th>이름</th>
                              <th>전화번호</th>
                              <th>이메일</th>
                              <th>회사명</th>
                              <th>메시지</th>
                              <th>신청일시</th>
                          </tr>
                      </thead>
                      <tbody>
                          ${contacts.map((contact, index) => `
                          <tr>
                              <td>${escHtml(contact.id)}</td>
                              <td><strong>${escHtml(contact.name)}</strong></td>
                              <td><a href="tel:${escHtml(contact.phone)}" style="color: #3182f6;">${escHtml(contact.phone)}</a></td>
                              <td><a href="mailto:${escHtml(contact.email)}" style="color: #3182f6;">${escHtml(contact.email || '-')}</a></td>
                              <td>${escHtml(contact.company || '-')}</td>
                              <td style="max-width: 300px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${escHtml(contact.message)}">${escHtml(contact.message || '-')}</td>
                              <td>${new Date(contact.created_at).toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' })}</td>
                          </tr>
                          `).join('')}
                      </tbody>
                  </table>
                  ` : `
                  <div class="empty-state">
                      <i class="fas fa-inbox"></i>
                      <h3>상담신청이 없습니다</h3>
                      <p>아직 접수된 상담신청이 없습니다. 마케팅을 통해 고객을 유치해보세요!</p>
                  </div>
                  `}
              </div>

              <div class="header" style="margin-top: 32px;">
                  <h1><i class="fas fa-clipboard-check"></i> 자가진단 신청</h1>
                  <p>자가진단 페이지(/diagnosis)에서 접수된 신청입니다. 구글 시트 '자가진단' 탭에 빠진 건이 있으면 여기서 확인하세요.</p>
              </div>

              <div class="table-container">
                  ${diagnosisLeads.length > 0 ? `
                  <table class="table">
                      <thead>
                          <tr>
                              <th>번호</th>
                              <th>이름</th>
                              <th>전화번호</th>
                              <th>센터명 / 지역</th>
                              <th>점수</th>
                              <th>등급</th>
                              <th>신청일시</th>
                          </tr>
                      </thead>
                      <tbody>
                          ${diagnosisLeads.map((lead) => `
                          <tr>
                              <td>${escHtml(lead.id)}</td>
                              <td><strong>${escHtml(lead.name)}</strong></td>
                              <td><a href="tel:${escHtml(lead.phone)}" style="color: #3182f6;">${escHtml(lead.phone)}</a></td>
                              <td>${escHtml(lead.center || '-')}</td>
                              <td>${lead.score == null ? '-' : escHtml(lead.score)}</td>
                              <td>${escHtml(lead.grade || '-')}</td>
                              <td>${new Date(String(lead.created_at).replace(' ', 'T') + 'Z').toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' })}</td>
                          </tr>
                          `).join('')}
                      </tbody>
                  </table>
                  ` : `
                  <div class="empty-state">
                      <i class="fas fa-inbox"></i>
                      <h3>자가진단 신청이 없습니다</h3>
                  </div>
                  `}
              </div>
          </div>

          <script>
            // 5분마다 자동 새로고침
            setInterval(() => {
                location.reload();
            }, 300000);

            // 테스트 데이터 추가 함수
            async function addTestData() {
                const testData = {
                    name: '김테스트',
                    phone: '010-1234-5678',
                    company: '테스트 회사',
                    message: '관리자 페이지에서 테스트 데이터를 추가했습니다.'
                };

                try {
                    const response = await fetch('/api/contact', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify(testData)
                    });

                    const result = await response.json();
                    if (result.success) {
                        alert('테스트 데이터가 추가되었습니다!');
                        setTimeout(() => location.reload(), 1000);
                    } else {
                        alert('오류: ' + result.message);
                    }
                } catch (error) {
                    alert('테스트 데이터 추가 중 오류가 발생했습니다.');
                }
            }
          </script>
      </body>
      </html>
    `);
  } catch (error) {
    console.error('Admin page error:', error);
    return c.html(`
      <h1>오류 발생</h1>
      <p>데이터를 불러오는 중 오류가 발생했습니다.</p>
      <p>Cloudflare D1 데이터베이스가 설정되었는지 확인해주세요.</p>
    `);
  }
})

// 구글 스프레드시트 저장 함수
async function saveToGoogleSheets(
  data: { name: string, phone: string, email?: string, company?: string, message?: string },
  googleSheetsUrl?: string
) {
  try {
    if (!googleSheetsUrl) {
      console.log('Google Sheets URL not configured, skipping...');
      return;
    }

    // 구글 앱스 스크립트 웹앱으로 데이터 전송
    const response = await fetch(googleSheetsUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: data.name,
        phone: data.phone,
        email: data.email || '',
        company: data.company || '',
        message: data.message || '',
        timestamp: new Date().toISOString()
      })
    });

    if (response.ok) {
      console.log('Successfully saved to Google Sheets:', data);
    } else {
      console.error('Failed to save to Google Sheets:', response.status, response.statusText);
    }
  } catch (error) {
    console.error('Error saving to Google Sheets:', error);
  }
}

// Individual Column Pages with SEO optimization
app.get('/column/nursing-home-blog-guide', (c) => {
  return c.html(getColumnPageHTML({
    slug: 'nursing-home-blog-guide',
    id: 31,
    title: '요양원 블로그 만드는 법, 개설부터 첫 글 10편까지 순서대로 알려드립니다',
    description: '요양원 블로그 만드는 법을 아이디와 이름 정하기, 메뉴 5개, 첫 글 10편의 제목과 내용, 글쓰기 틀, 어르신 사진 동의, 첫 4주 일정까지 순서대로 정리했습니다.',
    category: '원장님 실무 Q&A',
    date: '2027.01.01',
    keywords: ['요양원 블로그 만드는 법', '요양원 블로그', '요양원 블로그 글쓰기', '요양원 블로그 주제', '요양원 홍보', '요양원 마케팅', '요양원 네이버 블로그', '케어넥 마케팅'],
    content: `
<p style="font-size:1.1rem; color:#374151; line-height:1.9; margin-bottom:24px;">
  <strong>"블로그를 만들라는데, 어디서부터 손대야 할지 모르겠어요."</strong><br>
  <strong>"만들어는 놨는데 행사 사진 몇 장 올리고 멈췄어요."</strong><br>
  <strong>"첫 글에 뭘 써야 하나요? 인사말만 쓰면 되나요?"</strong>
</p>
<p>원장님, 솔직하게 말씀드리겠습니다. 블로그를 만드는 일 자체는 어렵지 않습니다. 막히는 곳은 그다음입니다. <strong>무엇을 적어야 할지 정하지 않고 만들면 인사말과 행사 사진만 남습니다.</strong> 이 글에서는 만들기 전 준비부터 이름, 메뉴, 첫 글 10편, 공개 후 4주까지 순서대로 정리했습니다. 위에서부터 하나씩 따라 하시면 됩니다.</p>
<div style="background:#f0fdf4;border-left:4px solid #22c55e;padding:22px 26px;border-radius:12px;margin:28px 0;">
  <p style="font-weight:700;color:#15803d;margin:0 0 10px;">한 줄 답</p>
  <p style="margin:0;color:#14532d;line-height:1.9;">요양원 블로그는 <strong>요양원 명의로 쓸 아이디를 정하고 → 지역이 들어간 이름을 짓고 → 메뉴 5개를 나눈 뒤 → 보호자가 입소 전에 묻는 질문 10가지에 답하는 글</strong>을 채우면 됩니다. 꾸미기는 맨 나중입니다.</p>
</div>

<!-- 케어넥 강점 박스 -->
<div style="background:linear-gradient(135deg,#eff6ff,#dbeafe);border-left:4px solid #3b82f6;padding:24px 28px;border-radius:12px;margin:32px 0;">
  <p style="font-weight:700;color:#1d4ed8;margin-bottom:12px;">🏆 케어넥 마케팅이 방문요양 홍보에 강한 이유</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:2;">
    <li>✔ <strong>요양보호사 교육원 직접 운영</strong> → 업계 현장을 아는 마케터</li>
    <li>✔ <strong>마케팅 14년 실전 경력</strong> → 검증된 노하우</li>
    <li>✔ <strong>실증 성과</strong>: 오픈 6개월 만에 수급자 70명 돌파, 2호점 확장 실적</li>
  </ul>
</div>
<hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">
<h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">1. 만들기 전에 무엇을 정해야 하나요?</h2>
<p>바로 가입부터 하지 마시고, 종이 한 장에 아래 네 가지를 먼저 적어 보세요. 나중에 바꾸기 번거로운 것들입니다.</p>
<div style="margin:24px 0;">
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">① 어떤 아이디로 만들까요?</p>
  <p style="margin:0;color:#374151;line-height:1.9;"><strong>직원 개인 아이디로 만들지 마세요.</strong> 그 직원이 그만두면 글을 고치거나 지우기 어려워집니다. 요양원이 계속 관리할 수 있는 아이디를 쓰고, 비밀번호와 본인 확인용 연락처는 원장님이 관리하세요. 네이버는 개인 아이디와 단체 아이디의 가입 조건이 다르므로 가입 화면에서 우리 요양원에 맞는 쪽을 확인하세요.</p>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">② 누가 쓰고, 누가 확인할까요?</p>
  <p style="margin:0;color:#374151;line-height:1.9;">쓰는 사람과 확인하는 사람을 나누세요. 사회복지사가 쓴다면 원장님은 <strong>비용, 사진, 어르신 정보</strong> 세 가지만 확인하고 올립니다. 모두가 쓰기로 하면 아무도 쓰지 않게 되기 쉽습니다.</p>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">③ 댓글과 문의는 누가 답할까요?</p>
  <p style="margin:0;color:#374151;line-height:1.9;">답하는 사람 한 명과 시간을 정합니다. 예를 들면 "평일 오전 10시에 한 번 확인"입니다. 비용이나 어르신 상태처럼 개인적인 내용은 댓글로 길게 답하지 말고 전화로 안내하세요.</p>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">④ 미리 모아 둘 자료</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:2.1;color:#374151;"><li>☐ 건물 입구, 생활실, 거실, 식당, 욕실, 화장실 사진 (사람이 나오지 않게)</li><li>☐ 본인부담금과 따로 내는 비용을 적은 표</li><li>☐ 면회 시간과 예약 방법</li><li>☐ 최근 한 주 식단표</li><li>☐ 하루 일과표</li><li>☐ 입소할 때 필요한 서류와 준비물 목록</li></ul>
</div>
</div>
<p>직접 쓸지, 대행에 맡길지 아직 정하지 못하셨다면 <a href="/column/home-care-blog-diy-vs-agency" style="color:#2563eb;font-weight:600;">블로그 직접 운영과 대행 비교</a>를 먼저 읽어 보세요. 방문요양센터를 예로 든 글이지만 고르는 기준은 요양원도 비슷합니다.</p>
<hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">
<h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">2. 블로그 이름과 소개글은 어떻게 쓰나요?</h2>
<p>보호자가 이름만 보고 <strong>"어느 동네의 무엇을 하는 곳"</strong>인지 알 수 있으면 됩니다. 멋진 말보다 분명한 말이 낫습니다.</p>
<div style="margin:24px 0;">
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">🏷️ 블로그 이름</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:1.9;color:#374151;"><li style="margin-bottom:6px;"><strong>😐 아쉬운 예</strong><br>"사랑과 정성이 가득한 행복 이야기"<br>요양원인지, 어디에 있는지 알 수 없습니다.</li><li style="margin-bottom:6px;"><strong>😊 좋은 예</strong><br>"○○시 ○○동 ○○요양원"<br>간판, 네이버 플레이스와 <strong>똑같은 이름</strong>을 쓰세요. 다르면 같은 곳인지 헷갈립니다.</li></ul>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">🔗 블로그 주소</p>
  <p style="margin:0;color:#374151;line-height:1.9;">요양원 이름을 영어로 짧게 적는 정도가 좋습니다. 직원 이름, 생년월일, 전화번호는 넣지 마세요. 주소는 나중에 마음대로 바꾸기 어려울 수 있으니 <strong>전화로 불러 줄 수 있을 만큼 쉬운지</strong> 확인하고 정하세요.</p>
</div>
<div style="border:1px solid #bbf7d0;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#f0fdf4;">
  <p style="font-weight:700;color:#15803d;margin:0 0 8px;">👋 소개글 틀 (빈칸만 채우세요)</p>
  <p style="margin:0;color:#374151;line-height:1.9;">"<strong>[지역]</strong>에 있는 <strong>[요양원 이름]</strong>입니다. 어르신 <strong>[정원]</strong>분이 생활하십니다. 입소 비용, 면회, 하루 생활을 이 블로그에 정리해 두었습니다. 궁금한 점은 <strong>[전화번호]</strong>로 <strong>[상담 시간]</strong>에 전화 주세요. 방문 상담은 미리 약속하고 오시면 됩니다."</p>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">🖼️ 대표 사진</p>
  <p style="margin:0;color:#374151;line-height:1.9;">로고보다 <strong>낮에 찍은 건물 입구 사진</strong>이 좋습니다. 처음 찾아오는 보호자가 "여기가 맞구나" 하고 알아볼 수 있습니다.</p>
</div>
</div>
<hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">
<h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">3. 메뉴는 어떻게 나누면 좋을까요?</h2>
<p>메뉴는 <strong>5개면 충분합니다.</strong> 너무 잘게 나누면 빈 메뉴가 생기고, 빈 메뉴는 관리하지 않는 곳처럼 보일 수 있습니다.</p>
<div style="margin:24px 0;">
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">① 입소와 비용</p>
  <p style="margin:0;color:#374151;line-height:1.9;">입소 절차, 준비물, 본인부담금, 따로 내는 비용</p>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">② 하루 생활</p>
  <p style="margin:0;color:#374151;line-height:1.9;">하루 일과, 프로그램, 적응 기간</p>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">③ 식사</p>
  <p style="margin:0;color:#374151;line-height:1.9;">식단, 잘 못 씹으시는 분의 식사, 식사 도움</p>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">④ 건강과 안전</p>
  <p style="margin:0;color:#374151;line-height:1.9;">밤 돌봄, 넘어짐 예방, 아프실 때 연락 방법</p>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">⑤ 면회와 소식</p>
  <p style="margin:0;color:#374151;line-height:1.9;">면회 시간, 찾아오는 길, 행사, 공지</p>
</div>
</div>
<p><strong>순서도 중요합니다.</strong> 보호자가 가장 먼저 찾을 만한 "입소와 비용"을 맨 위에, 행사 소식은 맨 아래에 두세요. 이미 만든 블로그가 있다면 메뉴 순서부터 바꿔 보세요.</p>
<hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">
<h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">4. 보호자는 블로그에서 무엇을 확인하고 싶을까요?</h2>
<p>글을 쓰기 전에 읽는 분의 마음을 먼저 떠올려 보세요. 부모님을 맡기는 결정 앞에서는 이런 마음이 들 수 있습니다.</p>
<div style="margin:24px 0;">
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">😔 "내가 부모님을 버리는 걸까"</p>
  <p style="margin:0;color:#374151;line-height:1.9;">죄책감입니다. 시설 자랑을 읽어도 이 마음은 풀리지 않습니다. <strong>입소한 뒤에도 가족이 할 수 있는 일</strong>, 곧 면회와 전화, 소식 전하기를 보여 주세요.</p>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">😨 "내가 안 볼 때 무슨 일이 생기면 어떡하지"</p>
  <p style="margin:0;color:#374151;line-height:1.9;">불안입니다. 낮 프로그램 사진보다 <strong>밤에는 누가 있는지, 넘어지시면 어떻게 하는지</strong>가 더 궁금합니다.</p>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">👀 "형제들이 왜 여기로 정했냐고 물으면"</p>
  <p style="margin:0;color:#374151;line-height:1.9;">가족을 설득할 근거가 필요합니다. 비용과 면회 규칙이 글로 정리되어 있으면 <strong>그대로 가족 대화방에 보낼 수 있습니다.</strong></p>
</div>
</div>
<p>그리고 두세 곳을 나란히 놓고 견주어 봅니다. 아래 여섯 가지가 블로그에 있는지 확인해 보세요.</p>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">🔎 보호자가 비교할 만한 6가지</p>
  <ul style="padding-left:18px;margin:0;line-height:2;color:#374151;"><li><strong>사람</strong>: 누가 돌보는지, 자주 바뀌지는 않는지</li><li><strong>식사</strong>: 무엇을 드시는지, 못 씹으시면 어떻게 하는지</li><li><strong>밤 시간</strong>: 밤에 누가 몇 번 살피는지</li><li><strong>냄새와 청결</strong>: 환기, 청소, 기저귀 교체를 어떻게 하는지</li><li><strong>비용</strong>: 본인부담금 말고 더 내는 돈이 있는지</li><li><strong>거리</strong>: 면회하러 자주 갈 수 있는 곳인지</li></ul>
</div>
<p>냄새는 사진으로 보여 드릴 수 없습니다. <strong>"환기와 청소를 언제, 어떻게 하는지"를 적고 "직접 오셔서 확인해 보세요"</strong>라고 쓰는 편이 솔직합니다. 보호자의 마음은 <a href="/column/nursing-home-promotion-methods" style="color:#2563eb;font-weight:600;">요양원 홍보방법</a>에서 더 자세히 다뤘습니다.</p>
<hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">
<h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">5. 첫 글 10편은 무엇을 쓰면 될까요?</h2>
<p>이 글에서 가장 중요한 부분입니다. 인사말은 소개글로 충분하니, 첫 글부터 <strong>보호자의 질문에 바로 답하세요.</strong> 위에서부터 순서대로 쓰시면 됩니다.</p>
<div style="margin:24px 0;">
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">1편. 입소 비용</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:1.9;color:#374151;"><li style="margin-bottom:6px;"><strong>제목 예시</strong><br>○○요양원 한 달 비용, 본인부담금 말고 더 내는 돈이 있나요?</li><li style="margin-bottom:6px;"><strong>꼭 넣을 내용</strong><br>등급별 본인부담금, 식사재료비, 1·2인실 추가 비용, 이·미용비를 따로 적기. 기준 날짜 꼭 넣기</li><li style="margin-bottom:6px;"><strong>필요한 사진</strong><br>비용표</li></ul>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">2편. 입소 절차</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:1.9;color:#374151;"><li style="margin-bottom:6px;"><strong>제목 예시</strong><br>요양원 입소, 상담부터 입소하는 날까지 무엇을 준비하나요?</li><li style="margin-bottom:6px;"><strong>꼭 넣을 내용</strong><br>전화 → 방문 상담 → 서류 → 계약 → 입소 순서, 장기요양등급과 시설급여를 이용할 수 있는지 확인하는 방법</li><li style="margin-bottom:6px;"><strong>필요한 사진</strong><br>상담실, 서류 목록</li></ul>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">3편. 면회</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:1.9;color:#374151;"><li style="margin-bottom:6px;"><strong>제목 예시</strong><br>○○요양원 면회, 언제 어떻게 하면 되나요?</li><li style="margin-bottom:6px;"><strong>꼭 넣을 내용</strong><br>요일과 시간, 예약 방법, 가져와도 되는 음식, 면회가 제한되는 때</li><li style="margin-bottom:6px;"><strong>필요한 사진</strong><br>면회 공간</li></ul>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">4편. 하루 일과</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:1.9;color:#374151;"><li style="margin-bottom:6px;"><strong>제목 예시</strong><br>어머니는 요양원에서 하루를 어떻게 보내실까요?</li><li style="margin-bottom:6px;"><strong>꼭 넣을 내용</strong><br>일어나서 주무실 때까지 시간 순서대로</li><li style="margin-bottom:6px;"><strong>필요한 사진</strong><br>거실, 프로그램실</li></ul>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">5편. 식사</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:1.9;color:#374151;"><li style="margin-bottom:6px;"><strong>제목 예시</strong><br>잘 못 씹으시는 아버지, 식사는 어떻게 하시나요?</li><li style="margin-bottom:6px;"><strong>꼭 넣을 내용</strong><br>한 주 식단, 잘게 썰거나 갈아 드리는 방법, 식사를 돕는 방법</li><li style="margin-bottom:6px;"><strong>필요한 사진</strong><br>그날 나온 음식</li></ul>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">6편. 밤 돌봄</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:1.9;color:#374151;"><li style="margin-bottom:6px;"><strong>제목 예시</strong><br>밤에는 누가 부모님을 살펴 드리나요?</li><li style="margin-bottom:6px;"><strong>꼭 넣을 내용</strong><br>밤에 근무하는 인원, 살피는 시간, 급할 때 연락하는 순서</li><li style="margin-bottom:6px;"><strong>필요한 사진</strong><br>복도, 호출 벨</li></ul>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">7편. 넘어짐 예방</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:1.9;color:#374151;"><li style="margin-bottom:6px;"><strong>제목 예시</strong><br>요양원에서 넘어지시면 어떻게 하나요?</li><li style="margin-bottom:6px;"><strong>꼭 넣을 내용</strong><br>예방하는 방법, 일이 생겼을 때 확인하고 가족에게 알리는 순서</li><li style="margin-bottom:6px;"><strong>필요한 사진</strong><br>손잡이, 미끄럼 방지 바닥</li></ul>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">8편. 적응 기간</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:1.9;color:#374151;"><li style="margin-bottom:6px;"><strong>제목 예시</strong><br>집에 가고 싶다고 하시면 어떻게 도와드리나요?</li><li style="margin-bottom:6px;"><strong>꼭 넣을 내용</strong><br>첫날과 첫 주에 하는 일, 가족이 도울 수 있는 일</li><li style="margin-bottom:6px;"><strong>필요한 사진</strong><br>생활실</li></ul>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">9편. 직원 소개</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:1.9;color:#374151;"><li style="margin-bottom:6px;"><strong>제목 예시</strong><br>우리 부모님은 누가 돌봐 드리나요?</li><li style="margin-bottom:6px;"><strong>꼭 넣을 내용</strong><br>맡은 일별 소개, 교대 방법, 가족과 연락하는 담당자</li><li style="margin-bottom:6px;"><strong>필요한 사진</strong><br>직원 사진 (본인 동의)</li></ul>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">10편. 방문 상담</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:1.9;color:#374151;"><li style="margin-bottom:6px;"><strong>제목 예시</strong><br>요양원을 보러 갈 때 무엇을 확인해야 하나요?</li><li style="margin-bottom:6px;"><strong>꼭 넣을 내용</strong><br>식사, 냄새, 밤 인력, 비용을 묻는 질문 목록과 찾아오는 길</li><li style="margin-bottom:6px;"><strong>필요한 사진</strong><br>입구, 주차장</li></ul>
</div>
</div>
<div style="border:1px solid #bbf7d0;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#f0fdf4;">
  <p style="font-weight:700;color:#15803d;margin:0 0 8px;">💡 7편 "넘어짐"은 쓰기 꺼려지실 수 있습니다</p>
  <p style="margin:0;color:#374151;line-height:1.9;">"사고가 난 적 없습니다", "절대 넘어지지 않습니다"라고 쓰면 안 됩니다. 지키지 못할 약속이기 때문입니다. <strong>"완전히 막을 수는 없습니다. 그래서 이렇게 줄이고, 생기면 이렇게 알려 드립니다"</strong>가 훨씬 믿음을 줍니다.</p>
</div>
<p>10편을 다 쓰고 나면 상담 전화에서 나온 질문을 그대로 제목으로 쓰세요. 소재를 더 찾으신다면 <a href="/column/home-care-blog-topic-guide" style="color:#2563eb;font-weight:600;">방문요양 블로그 주제 24가지</a>도 참고가 됩니다.</p>
<hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">
<h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">6. 글 한 편은 어떻게 쓰나요?</h2>
<p>매번 새로 고민하지 말고 같은 틀에 채워 넣으세요. <strong>다섯 칸이면 한 편이 됩니다.</strong></p>
<div style="margin:24px 0;">
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">📝 한 편의 틀</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:1.9;color:#374151;"><li style="margin-bottom:6px;"><strong>① 제목</strong><br>보호자가 묻는 말 그대로 한 문장</li><li style="margin-bottom:6px;"><strong>② 첫 문단</strong><br>결론부터 두세 문장. 여기만 읽어도 답을 알 수 있게</li><li style="margin-bottom:6px;"><strong>③ 사진</strong><br>글 내용과 맞는 사진 3~5장</li><li style="margin-bottom:6px;"><strong>④ 설명</strong><br>소제목 3개 정도로 나누고, 한 문단은 서너 줄</li><li style="margin-bottom:6px;"><strong>⑤ 마지막 줄</strong><br>전화번호, 상담 시간, 방문 예약 방법</li></ul>
</div>
<div style="border:1px solid #bbf7d0;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#f0fdf4;">
  <p style="font-weight:700;color:#15803d;margin:0 0 8px;">✅ 완성 예시: 면회 안내 글</p>
  <p style="margin:0;color:#374151;line-height:1.9;"><strong>제목: ○○요양원 면회, 언제 어떻게 하면 되나요?</strong><br><br>○○요양원은 <strong>[요일]</strong> <strong>[시간]</strong>에 면회하실 수 있습니다. 오시기 <strong>[하루 전]</strong>까지 전화로 시간을 잡아 주시면 어르신이 미리 준비하고 기다리실 수 있습니다.<br><br><strong>어디서 만나나요?</strong><br>1층 면회실에서 만나십니다. 거동이 힘드신 어르신은 생활실에서 뵐 수 있도록 미리 상의해 드립니다.<br><br><strong>음식을 가져와도 되나요?</strong><br>가져오셔도 됩니다. 다만 어르신마다 삼키는 힘이 달라 떡이나 견과류는 위험할 수 있습니다. 드리기 전에 직원에게 먼저 보여 주세요.<br><br><strong>면회를 못 하는 날도 있나요?</strong><br>독감처럼 옮기 쉬운 병이 돌 때는 면회를 줄일 수 있습니다. 그럴 때는 전화로 먼저 알려 드립니다.<br><br>면회 예약: <strong>[전화번호]</strong>, <strong>[상담 시간]</strong><br>이 글은 <strong>[연도, 월]</strong> 기준입니다.</p>
</div>
</div>
<p>예시의 내용은 꼭 <strong>우리 요양원의 실제 규칙</strong>으로 바꿔 쓰세요. 마지막의 "몇 년 몇 월 기준"도 빼지 마세요. 비용과 면회 규칙은 바뀌기 때문에 날짜가 없으면 오해가 생깁니다.</p>
<hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">
<h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">7. 망설이는 보호자의 마음에는 어떻게 답하나요?</h2>
<p>정보를 다 읽고도 전화하지 못하는 분이 있습니다. 관련된 글의 끝에 아래와 같은 답을 한 문단씩 넣어 보세요.</p>
<div style="margin:24px 0;">
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">💬 "부모님을 버리는 것 같아요"</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:1.9;color:#374151;"><li style="margin-bottom:6px;"><strong>넣을 글</strong><br>2편 입소 절차, 3편 면회</li><li style="margin-bottom:6px;"><strong>이렇게 쓰세요</strong><br>"돌봄을 그만두는 것이 아니라 나누는 일입니다. 몸을 돌보는 일은 저희가 맡고, 가족은 찾아와 손을 잡아 드리는 시간을 가지실 수 있습니다."</li></ul>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">💬 "적응을 못 하시면 어떡하죠?"</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:1.9;color:#374151;"><li style="margin-bottom:6px;"><strong>넣을 글</strong><br>8편 적응 기간</li><li style="margin-bottom:6px;"><strong>이렇게 쓰세요</strong><br>"적응하는 데 걸리는 시간은 어르신마다 다릅니다. 첫 주에는 어떻게 지내시는지 가족께 먼저 알려 드립니다."</li><li style="margin-bottom:6px;"><strong>조심할 점</strong><br>"일주일이면 적응하십니다"처럼 기간을 약속하지 마세요. 실제로 알려 드릴 수 있을 때만 쓰세요.</li></ul>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">💬 "사진만 좋은 것 아닌가요?"</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:1.9;color:#374151;"><li style="margin-bottom:6px;"><strong>넣을 글</strong><br>10편 방문 상담</li><li style="margin-bottom:6px;"><strong>이렇게 쓰세요</strong><br>"사진으로는 냄새와 분위기를 알 수 없습니다. 직접 오셔서 식사 시간과 생활실을 살펴보세요."</li></ul>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">💬 "나중에 돈을 더 내라고 하지 않을까요?"</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:1.9;color:#374151;"><li style="margin-bottom:6px;"><strong>넣을 글</strong><br>1편 입소 비용</li><li style="margin-bottom:6px;"><strong>이렇게 쓰세요</strong><br>"매달 내시는 돈과 이용하실 때만 내시는 돈을 나누어 적었습니다. 금액이 바뀌면 미리 알려 드립니다."</li></ul>
</div>
</div>
<hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">
<h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">8. 사진과 문구에서 무엇을 조심해야 하나요?</h2>
<p>요양원 블로그에서 가장 조심할 것은 <strong>어르신 사진</strong>입니다. 얼굴을 알아볼 수 있는 사진은 개인정보 보호법에서 말하는 개인정보입니다.</p>
<div style="margin:24px 0;">
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">📷 어르신 사진, 올리기 전에</p>
  <ul style="padding-left:18px;margin:0;line-height:2;color:#374151;"><li><strong>입소 서류의 동의와 따로 받으세요.</strong> 홍보에 쓰려는 동의는 다른 동의와 구분해서 받아야 합니다</li><li>동의서에는 <strong>어디에 쓰는지, 어떤 사진인지, 언제까지 올려 두는지, 거절해도 된다는 것</strong>을 적습니다. 거절하면 불이익이 있는지도 함께 알려야 합니다</li><li><strong>그만 올려 달라고 하시면 바로 내리세요.</strong> 동의는 언제든 거둘 수 있습니다</li><li>어르신이 스스로 판단하기 어려우시다면 가족의 동의만으로 충분한지 단정하기 어렵습니다. <strong>얼굴이 나오지 않는 사진</strong>을 쓰는 편이 안전합니다</li></ul>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">🔍 사진 구석에 이런 것이 보이지 않나요?</p>
  <ul style="padding-left:18px;margin:0;line-height:2;color:#374151;"><li>침대나 옷에 붙은 <strong>이름표</strong></li><li>벽에 걸린 <strong>약 봉투, 식사 제한표, 건강 기록</strong></li><li>다른 어르신의 얼굴이나 면회 온 가족의 얼굴</li><li>컴퓨터 화면과 전화번호 메모</li></ul>
</div>
<p>병이나 몸 상태를 알 수 있는 내용은 더 조심해야 합니다. 건강 정보는 <strong>민감정보</strong>여서 따로 동의를 받아야 합니다. "치매가 있으신 김○○ 어르신"처럼 사진과 병 이름을 함께 적지 마세요.</p>
<div style="border:1px solid #fecaca;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#fef2f2;">
  <p style="font-weight:700;color:#b91c1c;margin:0 0 8px;">🚫 이런 것은 올리지 마세요</p>
  <ul style="padding-left:18px;margin:0;line-height:2;color:#374151;"><li><strong>CCTV 화면</strong>: 어르신의 안전과 시설의 보안을 위해 찍는 영상이라 홍보 같은 다른 목적으로 쓸 수 없습니다</li><li><strong>"본인부담금 할인, 면제"</strong>: 법에서 정한 감경이 아닌데 깎아 준다고 쓰면 노인장기요양보험법 제35조에 어긋날 수 있습니다</li><li><strong>"소개하시면 상품권 드립니다"</strong>: 돈이나 물건을 주고 어르신을 소개받는 것도 같은 조항이 금지합니다</li><li><strong>"사고 0건", "최고의 요양원", "치매가 좋아집니다"</strong>: 근거를 보여 줄 수 없거나 약속할 수 없는 말</li><li><strong>가짜 후기</strong>: 직원이 보호자인 척 쓴 글은 보호자를 속이는 일입니다</li></ul>
</div>
</div>
<hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">
<h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">9. 공개한 뒤에는 어떻게 운영하나요?</h2>
<p>처음부터 매일 쓰려고 하면 금방 지칩니다. <strong>미리 3편을 써 두고 공개한 뒤, 일주일에 두 편씩</strong> 채우는 일정입니다.</p>
<div style="margin:24px 0;">
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">🗓️ 첫 4주 일정</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:1.9;color:#374151;"><li style="margin-bottom:6px;"><strong>공개 전</strong><br>이름, 소개글, 메뉴를 정하고 1편 비용, 2편 입소 절차, 3편 면회를 씁니다.</li><li style="margin-bottom:6px;"><strong>1주 차</strong><br>공개합니다. 4편 하루 일과, 5편 식사를 올립니다.</li><li style="margin-bottom:6px;"><strong>2주 차</strong><br>6편 밤 돌봄, 7편 넘어짐 예방을 올립니다.</li><li style="margin-bottom:6px;"><strong>3주 차</strong><br>8편 적응 기간, 9편 직원 소개를 올립니다.</li><li style="margin-bottom:6px;"><strong>4주 차</strong><br>10편 방문 상담을 올리고, 지금까지 쓴 글의 전화번호와 금액을 다시 확인합니다.</li></ul>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">🔗 네이버 플레이스와 이어 주세요</p>
  <p style="margin:0;color:#374151;line-height:1.9;">플레이스를 본 보호자가 블로그로 넘어올 수 있게 블로그 주소를 연결하세요. 글 끝에는 찾아오는 길과 전화번호를 넣습니다. 플레이스를 정리하는 순서는 <a href="/column/home-care-naver-place-guide" style="color:#2563eb;font-weight:600;">네이버 플레이스 가이드</a>에 있습니다.</p>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">📞 전화 오면 한 가지만 물어보세요</p>
  <p style="margin:0;color:#374151;line-height:1.9;">"저희를 어떻게 알고 전화 주셨어요?" 블로그라고 하시면 <strong>어떤 글을 보셨는지</strong>까지 적어 두세요. 다음에 무엇을 쓸지 알려 주는 가장 좋은 자료입니다.</p>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">🔄 오래된 글부터 고치세요</p>
  <p style="margin:0;color:#374151;line-height:1.9;">해가 바뀌면 비용이 달라질 수 있습니다. 새 글을 쓰기 전에 <strong>1편 비용과 3편 면회</strong>를 먼저 고치세요. 작년 금액이 남아 있으면 상담할 때 "블로그와 다른데요?"라는 말을 듣게 됩니다.</p>
</div>
</div>
<p>블로그를 시작했다고 바로 문의가 오는 것은 아닙니다. 언제부터 늘어난다고 약속드릴 수도 없습니다. 다만 잘 써 둔 글은 <strong>상담 전화를 받은 뒤에도 쓸모가 있습니다.</strong> "면회 안내는 이 글을 보시면 됩니다" 하고 보내 드릴 수 있기 때문입니다. 글이 쌓이면 <a href="/column/youtube-shorts-strategy" style="color:#2563eb;font-weight:600;">요양원 홍보 영상 대본 5가지</a>로 짧은 영상도 만들어 보세요.</p>
<hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">
<h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">마무리: 예쁜 블로그보다 답이 있는 블로그가 먼저입니다</h2>
<p>보호자는 글솜씨를 보러 오지 않습니다. 부모님이 어떻게 지내실지 알고 싶어서 옵니다. 공개하기 전에 아래를 하나씩 확인해 보세요.</p>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">📋 요양원 블로그 공개 전 점검표</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:2.1;color:#374151;"><li>☐ 직원 개인 아이디가 아닌 <strong>요양원이 관리하는 아이디</strong>인가요?</li><li>☐ 블로그 이름이 간판, 플레이스와 <strong>똑같은가요?</strong></li><li>☐ 소개글에 <strong>지역, 전화번호, 상담 시간</strong>이 있나요?</li><li>☐ 빈 메뉴가 <strong>없나요?</strong></li><li>☐ <strong>비용, 입소 절차, 면회</strong> 글 3편이 준비되었나요?</li><li>☐ 금액과 규칙에 <strong>기준 날짜</strong>를 적었나요?</li><li>☐ 사진에 <strong>이름표나 건강 기록</strong>이 보이지 않나요?</li><li>☐ 어르신 사진은 <strong>홍보용 동의를 따로</strong> 받았나요?</li></ul>
</div>
<p>보호자가 우리 요양원을 검색했을 때 무엇이 보이는지 궁금하시다면 <a href="/diagnosis" style="color:#2563eb;font-weight:600;">3분 온라인 자가진단</a>으로 확인해 보세요.</p>
<!-- 최종 CTA -->
<div style="background:#ffffff;border:2px solid #2563eb;padding:32px;border-radius:14px;margin:40px 0;text-align:center;color:#1e3a8a;">
  <p style="font-size:1.2rem;font-weight:700;margin-bottom:10px;">우리 요양원 블로그, 무엇부터 채울지 함께 정리해 드립니다</p>
  <p style="color:#374151;margin-bottom:24px;">보호자가 궁금해하는 답이 블로그에 제대로 담겼는지<br>솔직하게 말씀드리겠습니다.</p>
  <a href="/#contact" style="display:inline-block;background:linear-gradient(135deg,#3182f6,#2563eb);color:#fff;padding:16px 40px;border-radius:10px;font-weight:700;text-decoration:none;font-size:1.05rem;">📋 무료 상담 신청하기 →</a>
  <p style="font-size:0.85rem;color:#6b7280;margin-top:16px;">신청하신다고 꼭 진행하셔야 하는 건 아닙니다. 궁금한 점만 물어보셔도 됩니다.</p>
</div>

<p style="font-size:0.85rem;color:#6b7280;line-height:1.8;">참고: 개인정보 보호법 제2조·제15조·제22조·제23조·제37조(2026년 9월 11일 시행), 노인장기요양보험법 제33조의2·제35조, 같은 법 시행규칙 제14조. 2027년 1월 확인 기준이며 네이버 블로그의 화면과 가입 조건은 바뀔 수 있습니다. 어르신 사진 동의는 상황에 따라 판단이 달라질 수 있으니 애매하면 전문가에게 확인하세요. 보호자의 속마음과 글 예시는 이해를 돕기 위한 것입니다.</p>
    `
  }))
})

app.get('/column/home-visit-welfare-center-promotion', (c) => {
  return c.html(getColumnPageHTML({
    slug: 'home-visit-welfare-center-promotion',
    id: 30,
    title: '재가복지센터 홍보방법, 서비스 이름보다 보호자의 상황을 먼저 말하세요',
    description: '재가복지센터 홍보는 대표 서비스 하나로 기억시키고, 방문목욕·복지용구·방문간호는 보호자의 상황에 맞춰 알리세요. 상황별 홍보 문구 5가지와 망설임에 답하는 법, 조심할 표현까지 정리했습니다.',
    category: '원장님 실무 Q&A',
    date: '2026.12.31',
    keywords: ['재가복지센터 홍보방법', '재가복지센터 홍보', '재가센터 홍보', '재가복지센터 하는일', '방문목욕 홍보', '복지용구 홍보', '재가복지센터 마케팅', '케어넥 마케팅'],
    content: `
<p style="font-size:1.1rem; color:#374151; line-height:1.9; margin-bottom:24px;">
  <strong>"방문목욕도 하는데 아무도 몰라요."</strong><br>
  <strong>"간판을 보고 복지관이냐고 물어보세요."</strong><br>
  <strong>"서비스는 여러 개인데 뭘 앞세워야 할지 모르겠어요."</strong>
</p>
<p>원장님, 솔직하게 말씀드리겠습니다. 재가복지센터 홍보가 어려운 이유는 서비스가 부족해서가 아닙니다. <strong>하는 일이 많은데 그것을 모두 똑같은 크기로 말하기 때문</strong>입니다. 보호자는 "방문목욕"이라는 이름을 몰라도 "아버지 목욕시키다 넘어질 뻔했다"는 일은 또렷이 기억합니다. 이 글에서는 우리 센터의 여러 서비스를 보호자의 상황으로 바꿔 말하는 방법과, 그대로 쓸 수 있는 문구를 정리했습니다.</p>
<div style="background:#f0fdf4;border-left:4px solid #22c55e;padding:22px 26px;border-radius:12px;margin:28px 0;">
  <p style="font-weight:700;color:#15803d;margin:0 0 10px;">한 줄 답</p>
  <p style="margin:0;color:#14532d;line-height:1.9;">재가복지센터 홍보는 <strong>대표 서비스 하나로 기억시키고, 나머지는 보호자의 상황에 맞춰</strong> 알리는 것이 좋습니다. "방문목욕 합니다"보다 "혼자 목욕시키기 힘드시죠?"가 먼저입니다.</p>
</div>

<!-- 케어넥 강점 박스 -->
<div style="background:linear-gradient(135deg,#eff6ff,#dbeafe);border-left:4px solid #3b82f6;padding:24px 28px;border-radius:12px;margin:32px 0;">
  <p style="font-weight:700;color:#1d4ed8;margin-bottom:12px;">🏆 케어넥 마케팅이 방문요양 홍보에 강한 이유</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:2;">
    <li>✔ <strong>요양보호사 교육원 직접 운영</strong> → 업계 현장을 아는 마케터</li>
    <li>✔ <strong>마케팅 14년 실전 경력</strong> → 검증된 노하우</li>
    <li>✔ <strong>실증 성과</strong>: 오픈 6개월 만에 수급자 70명 돌파, 2호점 확장 실적</li>
  </ul>
</div>
<hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">
<h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">1. 보호자는 왜 재가복지센터를 그냥 지나칠까요?</h2>
<p>"재가"는 집에서 돌봄을 받는다는 뜻이지만, 평소에 쓰는 말은 아닙니다. 네이버와 구글 검색창에 "재가복지센터"를 넣으면 <strong>"재가복지센터란", "재가복지센터 하는일"</strong>이 함께 뜹니다. 이름만 보고는 무엇을 하는 곳인지 몰라 찾아보는 분들이 있다는 뜻으로 볼 수 있습니다.</p>
<div style="margin:24px 0;">
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">😐 이렇게 알리고 있다면</p>
  <p style="margin:0;color:#374151;line-height:1.9;">"방문요양·방문목욕·방문간호·복지용구·주야간보호 ○○재가복지센터"<br>모두 맞는 말이지만, 보호자는 <strong>이 가운데 무엇이 우리 부모님께 필요한지</strong> 알 수 없습니다.</p>
</div>
<div style="border:1px solid #bbf7d0;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#f0fdf4;">
  <p style="font-weight:700;color:#15803d;margin:0 0 8px;">😊 이렇게 바꿔 보세요</p>
  <p style="margin:0;color:#374151;line-height:1.9;">"혼자 계신 부모님, 집으로 찾아가 돌봐 드립니다. 목욕이 힘드실 때도 말씀하세요. ○○재가복지센터"<br>하는 일이 먼저 보이고, 다른 서비스도 있다는 것이 자연스럽게 전해집니다.</p>
</div>
</div>
<p>실제로 많이 쓰는 서비스도 고르지 않습니다. 보건복지부의 2025년 장기요양실태조사에서 재가급여를 받는 분들이 이용한 서비스는 <strong>방문요양 78.1%, 주·야간보호 21.5%, 방문목욕 19.6%, 방문간호 3.8%</strong> 순이었습니다. 방문요양에 비해 다른 서비스는 이용하는 분이 적습니다. 그 이유가 몰라서인지는 이 조사만으로 알 수 없지만, 필요한 분께 먼저 알려 드릴 자리는 남아 있다고 볼 수 있습니다.</p>
<hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">
<h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">2. 전화하기 전, 보호자의 속마음은 어떨까요?</h2>
<p>돌봄 서비스는 물건을 고르는 일과 다릅니다. 필요하다는 것을 알면서도 미안함과 걱정이 먼저 올라옵니다.</p>
<div style="margin:24px 0;">
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">😔 "내가 못 해서 남에게 맡기는 것 같아"</p>
  <p style="margin:0;color:#374151;line-height:1.9;">서비스를 자랑하는 말보다 <strong>"혼자 다 하지 않으셔도 됩니다"</strong>라는 말이 먼저 닿습니다. 잘못이 아니라 나누는 일이라고 말해 주세요.</p>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">🛁 "엄마가 남 앞에서 옷 벗는 걸 싫어하실 텐데"</p>
  <p style="margin:0;color:#374151;line-height:1.9;">목욕은 부모님의 부끄러움이 걸린 일입니다. "깨끗하게 씻겨 드립니다"보다 <strong>"부끄럽지 않으시도록 살피겠습니다"</strong>가 마음을 움직입니다.</p>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">😮‍💨 "여기저기 전화하기 지친다"</p>
  <p style="margin:0;color:#374151;line-height:1.9;">요양보호사는 이 센터, 침대는 저 가게, 목욕은 또 다른 곳. 알아볼 곳이 늘수록 미루게 됩니다. <strong>한 번 전화로 무엇부터 할지 정리해 준다</strong>는 것이 재가복지센터만의 강점이 될 수 있습니다.</p>
</div>
</div>
<hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">
<h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">3. 서비스 이름을 보호자의 상황으로 어떻게 바꾸나요?</h2>
<p>이 글에서 가장 중요한 부분입니다. 하고 계신 서비스만 골라 쓰세요. <strong>상황을 먼저, 서비스 이름은 뒤에</strong> 둡니다.</p>
<div style="margin:24px 0;">
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">🍚 식사와 집안일이 걱정될 때</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:1.9;color:#374151;"><li style="margin-bottom:6px;"><strong>보호자의 상황</strong><br>혼자 계신 어머니가 끼니를 거르십니다. 냉장고에 상한 반찬이 그대로 있습니다.</li><li style="margin-bottom:6px;"><strong>연결할 서비스</strong><br>방문요양</li><li style="margin-bottom:6px;"><strong>홍보 문구</strong><br>"어머니가 오늘 점심은 드셨을까 걱정되시죠? 요양보호사가 집으로 찾아가 식사와 일상을 돕습니다."</li></ul>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">🛁 목욕시키다 넘어지실까 겁날 때</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:1.9;color:#374151;"><li style="margin-bottom:6px;"><strong>보호자의 상황</strong><br>욕실 바닥은 미끄럽고, 혼자 부축하기에는 힘이 부칩니다.</li><li style="margin-bottom:6px;"><strong>연결할 서비스</strong><br>방문목욕</li><li style="margin-bottom:6px;"><strong>홍보 문구</strong><br>"혼자 목욕시키기 힘드시죠? 요양보호사 두 분이 함께 찾아가 안전하게 도와드립니다."</li></ul>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">🛏️ 일어나고 걷기 힘들어하실 때</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:1.9;color:#374151;"><li style="margin-bottom:6px;"><strong>보호자의 상황</strong><br>침대에서 일어나다 주저앉으시고, 화장실 가는 길이 불안합니다.</li><li style="margin-bottom:6px;"><strong>연결할 서비스</strong><br>복지용구</li><li style="margin-bottom:6px;"><strong>홍보 문구</strong><br>"밤에 화장실 가시는 길이 걱정되시나요? 전동침대, 안전손잡이처럼 집에 필요한 용구를 함께 찾아 드립니다."</li></ul>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">☀️ 낮에 혼자 계시는 게 불안할 때</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:1.9;color:#374151;"><li style="margin-bottom:6px;"><strong>보호자의 상황</strong><br>출근하고 나면 전화를 안 받으실까 하루 종일 마음이 쓰입니다.</li><li style="margin-bottom:6px;"><strong>연결할 서비스</strong><br>주·야간보호</li><li style="margin-bottom:6px;"><strong>홍보 문구</strong><br>"일하시는 낮 동안 부모님을 모시고 있다가 댁까지 모셔다드립니다."</li></ul>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">🩹 상처나 약이 걱정될 때</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:1.9;color:#374151;"><li style="margin-bottom:6px;"><strong>보호자의 상황</strong><br>퇴원은 하셨는데 욕창 관리와 약 챙기기를 가족이 하기 어렵습니다.</li><li style="margin-bottom:6px;"><strong>연결할 서비스</strong><br>방문간호</li><li style="margin-bottom:6px;"><strong>홍보 문구</strong><br>"퇴원하고 나서가 더 막막하시죠? 의사의 지시서에 따라 간호사 등이 집으로 찾아갑니다."</li></ul>
</div>
</div>
<p>방문간호는 의사, 한의사, 치과의사의 <strong>방문간호지시서</strong>가 있어야 합니다. "전화하면 바로 간호사가 갑니다"처럼 쓰면 오해를 줄 수 있으니 절차가 있다는 것도 함께 알려 주세요.</p>
<hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">
<h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">4. 대표 서비스 하나는 어떻게 고르나요?</h2>
<p>대표 서비스는 가장 자랑하고 싶은 것이 아니라 <strong>전화가 왔을 때 바로 시작할 수 있는 것</strong>으로 고르세요. 아래 세 가지를 차례로 따져 보시면 됩니다.</p>
<div style="margin:24px 0;">
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">① 문의가 많은가요?</p>
  <p style="margin:0;color:#374151;line-height:1.9;">지난 석 달 동안 온 전화를 적어 보세요. 보호자가 처음에 무엇을 물었는지가 답입니다. 기록이 없다면 오늘부터 적으시면 됩니다.</p>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">② 지금 바로 해 드릴 수 있나요?</p>
  <p style="margin:0;color:#374151;line-height:1.9;">방문목욕은 <strong>요양보호사 두 명 이상</strong>이 함께해야 합니다. 사람이 없는데 앞세우면 "지금은 어렵습니다"라는 답만 하게 되고, 그 보호자는 다시 전화하지 않을 수 있습니다.</p>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">③ 우리 동네에 하는 곳이 적은가요?</p>
  <p style="margin:0;color:#374151;line-height:1.9;">국민건강보험공단 장기요양보험 누리집의 장기요양기관 찾기에서 우리 동네를 골라 서비스별로 살펴보세요. 방문요양은 많은데 방문목욕은 드물다면, 그것이 기억에 남을 자리일 수 있습니다.</p>
</div>
</div>
<p>세 가지가 엇갈린다면 ②를 먼저 보세요. 정하기 어려우면 <strong>방문요양을 대표로, 가장 자신 있는 서비스 하나를 두 번째로</strong> 두는 것이 무난합니다.</p>
<hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">
<h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">5. 보호자는 재가복지센터를 무엇으로 비교할까요?</h2>
<p>보호자가 두세 곳에 전화했다면 아래를 견주어 볼 가능성이 큽니다. 묻기 전에 먼저 보여 주세요.</p>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">🔎 미리 보여 줄 5가지</p>
  <ul style="padding-left:18px;margin:0;line-height:2;color:#374151;"><li><strong>실제로 하는 서비스</strong>: 이름만 걸어 둔 것이 아니라 지금 이용할 수 있는 것</li><li><strong>담당자</strong>: 서비스가 여러 개여도 연락할 사람은 한 명인지</li><li><strong>비용 설명</strong>: 본인부담금이 얼마쯤인지 쉽게 알려 주는지</li><li><strong>사람이 바뀔 때</strong>: 요양보호사가 쉬거나 그만두면 어떻게 하는지</li><li><strong>찾아가는 동네</strong>: 우리 집까지 오는지</li></ul>
</div>
<p>이 가운데 "담당자가 한 명"은 여러 서비스를 하는 센터가 특히 내세우기 좋은 점입니다. 실제로 그렇게 하고 계신다면 <strong>"방문요양도 목욕도 담당자 한 분께 말씀하시면 됩니다"</strong>라고 꼭 적어 두세요.</p>
<hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">
<h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">6. 망설이는 보호자에게 뭐라고 답하면 될까요?</h2>
<p>같은 실태조사에서 등급을 받고도 서비스를 이용하지 않은 비율은 21%였습니다. 이유로는 <strong>"다른 사람의 도움을 받는 것이 꺼려져서"가 39.6%</strong>로 가장 많았고, 경제적 부담은 10.6%였습니다. 값보다 마음의 벽을 먼저 풀어야 한다는 뜻으로 읽을 수 있습니다.</p>
<div style="margin:24px 0;">
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">💬 "부모님이 남이 집에 오는 걸 싫어하세요"</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:1.9;color:#374151;"><li style="margin-bottom:6px;"><strong>속뜻</strong><br>부모님이 화내실까 봐, 억지로 하는 것 같아 미안합니다.</li><li style="margin-bottom:6px;"><strong>이렇게 답하세요</strong><br>"처음에는 많이들 그러세요. 부모님이 가장 불편해하시는 일 하나부터 짧게 시작해 보시면 어떨까요?"</li></ul>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">💬 "목욕은 부끄러워하실 것 같아요"</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:1.9;color:#374151;"><li style="margin-bottom:6px;"><strong>속뜻</strong><br>부모님의 자존심이 다칠까 걱정됩니다.</li><li style="margin-bottom:6px;"><strong>이렇게 답하세요</strong><br>"그 마음 잘 압니다. 가능하면 같은 성별의 요양보호사로 맞추고, 몸을 가려 드리면서 도와드립니다."</li><li style="margin-bottom:6px;"><strong>알아 두실 점</strong><br>정부 고시도 수급자의 수치심을 고려해 동성 요양보호사를 배정하는 등 노력하도록 정하고 있습니다. 배정이 어려운 날이 있다면 미리 솔직하게 말씀하세요.</li></ul>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">💬 "여러 개 쓰면 비싸지 않나요?"</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:1.9;color:#374151;"><li style="margin-bottom:6px;"><strong>속뜻</strong><br>얼마가 나올지 몰라 겁이 납니다.</li><li style="margin-bottom:6px;"><strong>이렇게 답하세요</strong><br>"등급마다 한 달에 쓸 수 있는 금액이 정해져 있습니다. 그 안에서 어떻게 나눠 쓸지, 본인부담금이 얼마쯤일지 계산해 드릴게요."</li><li style="margin-bottom:6px;"><strong>알아 두실 점</strong><br>복지용구는 재가급여 월 한도액에 들어가지 않고 따로 계산합니다. 한도액을 넘는 비용은 보호자가 모두 부담하므로 꼭 먼저 알려 주세요.</li></ul>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">💬 "방문요양과 방문목욕을 같이 받을 수 있나요?"</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:1.9;color:#374151;"><li style="margin-bottom:6px;"><strong>속뜻</strong><br>하나를 쓰면 다른 하나는 못 쓰는 줄 압니다.</li><li style="margin-bottom:6px;"><strong>이렇게 답하세요</strong><br>"네, 둘 다 받으실 수 있습니다. 다만 같은 시간에 겹쳐서 받으실 수는 없어서 시간을 나눠 잡아 드립니다."</li><li style="margin-bottom:6px;"><strong>알아 두실 점</strong><br>방문목욕 비용은 주 1회까지 인정됩니다. 변실금, 요실금 등으로 피부 관리가 꼭 필요한 경우에는 예외가 있습니다.</li></ul>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">💬 "지금 다른 센터를 쓰는데 목욕만 돼요?"</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:1.9;color:#374151;"><li style="margin-bottom:6px;"><strong>속뜻</strong><br>지금 센터를 바꾸고 싶지는 않습니다.</li><li style="margin-bottom:6px;"><strong>이렇게 답하세요</strong><br>"지금 이용하시는 서비스와 남은 한도액을 먼저 확인해야 합니다. 확인하고 가능한지 바로 알려 드릴게요."</li><li style="margin-bottom:6px;"><strong>알아 두실 점</strong><br>이용 중인 서비스에 따라 한도액 계산이 달라질 수 있습니다. 그 자리에서 "됩니다"라고 하지 마시고 국민건강보험공단에 확인한 뒤 답하세요.</li></ul>
</div>
</div>
<hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">
<h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">7. 여러 서비스를 어디에 어떻게 나눠 알릴까요?</h2>
<p>모든 곳에 모든 서비스를 적을 필요는 없습니다. <strong>자리마다 할 일을 나누면</strong> 각각이 짧고 분명해집니다.</p>
<div style="margin:24px 0;">
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">🪧 간판</p>
  <p style="margin:0;color:#374151;line-height:1.9;">대표 서비스 하나만 크게. 나머지는 유리창으로 보냅니다. 문구는 <a href="/column/home-care-signboard-guide" style="color:#2563eb;font-weight:600;">방문요양센터 간판 글</a>에 있습니다.</p>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">📍 네이버 플레이스</p>
  <p style="margin:0;color:#374151;line-height:1.9;">소개 글 첫 줄에는 대표 서비스를 쓰고, 그 아래에 하는 서비스를 하나씩 한 줄 설명과 함께 적습니다. 자세한 순서는 <a href="/column/home-care-naver-place-guide" style="color:#2563eb;font-weight:600;">네이버 플레이스 가이드</a>를 보세요.</p>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">✍️ 블로그</p>
  <p style="margin:0;color:#374151;line-height:1.9;"><strong>상황 하나에 글 하나</strong>입니다. "우리 센터 서비스 총정리"보다 "아버지가 목욕을 싫어하실 때"가 그 고민을 하는 분께 닿습니다. <a href="/column/home-care-blog-topic-guide" style="color:#2563eb;font-weight:600;">블로그 주제 24가지</a>에서 골라 보세요.</p>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">📄 홍보지</p>
  <p style="margin:0;color:#374151;line-height:1.9;">위의 다섯 가지 상황을 적고 <strong>"부모님께 해당하는 것에 표시해 보세요"</strong>라고 하면 보호자가 스스로 필요한 것을 찾습니다. 만드는 법은 <a href="/column/day-care-flyer-guide" style="color:#2563eb;font-weight:600;">홍보지 글</a>을 참고하세요.</p>
</div>
<div style="border:1px solid #bbf7d0;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#f0fdf4;">
  <p style="font-weight:700;color:#15803d;margin:0 0 8px;">👨‍👩‍👧 지금 이용 중인 보호자</p>
  <p style="margin:0;color:#374151;line-height:1.9;">가장 놓치기 쉬운 자리입니다. 방문요양을 쓰는 분도 우리가 목욕이나 복지용구를 한다는 것을 모를 수 있습니다. 어르신 상태가 달라졌을 때 <strong>"요즘 일어나시기 힘들어 보이는데, 안전손잡이를 알아봐 드릴까요?"</strong>처럼 필요한 것 하나만 말씀드리세요. 필요하지 않은 것까지 권하면 믿음을 잃습니다.</p>
</div>
</div>
<p>어떤 방법부터 시작할지 고민되신다면 <a href="/column/home-care-promotion-methods" style="color:#2563eb;font-weight:600;">방문요양 홍보방법 8가지 비교</a>를 먼저 보세요.</p>
<hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">
<h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">8. 홍보할 때 무엇을 조심해야 하나요?</h2>
<div style="border:1px solid #fecaca;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#fef2f2;">
  <p style="font-weight:700;color:#b91c1c;margin:0 0 8px;">🚫 이런 말은 쓰지 마세요</p>
  <ul style="padding-left:18px;margin:0;line-height:2;color:#374151;"><li><strong>지정받지 않은 서비스</strong>: "준비 중"인 서비스를 이미 하는 것처럼 적는 것</li><li><strong>"본인부담금 할인, 0원"</strong>: 노인장기요양보험법 제35조가 금지하는 행위가 될 수 있습니다</li><li><strong>"소개해 주시면 사례합니다"</strong>: 돈이나 물건을 주고 수급자를 소개받는 것도 같은 조항이 금지합니다</li><li><strong>"통합재가서비스 합니다"</strong>: 아래 설명을 꼭 확인하세요</li></ul>
</div>
<p>"통합재가서비스"는 여러 서비스를 한다는 뜻으로 편하게 쓰는 말이 아닙니다. 법에서 정한 서비스 이름입니다. <strong>방문요양과 방문간호를 함께 제공하는 가정방문형</strong>, <strong>방문요양과 주·야간보호를 함께 제공하는 주야간보호형</strong>이 있고, 정해진 인력과 시설 기준을 지켜야 합니다. 여기에 해당하지 않는다면 "여러 재가 서비스를 한 곳에서 상담해 드립니다"라고 쓰세요.</p>
<p>해도 되는 홍보와 하면 안 되는 홍보는 <a href="/column/home-care-promotion-strategy" style="color:#2563eb;font-weight:600;">방문요양 수급자 모집방법</a>에 더 자세히 정리했습니다.</p>
<hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">
<h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">마무리: 많이 말하기보다 하나를 먼저 기억시키세요</h2>
<p>같은 조사에서 장기요양기관이 꼽은 운영의 어려움은 <strong>이용자 모집이 74.1%</strong>로 가장 많았습니다. 우리 센터만의 고민이 아닙니다. 오늘은 아래에서 표시하지 못한 것 하나만 고쳐 보세요.</p>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">📋 재가복지센터 홍보 점검표</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:2.1;color:#374151;"><li>☐ 대표 서비스를 <strong>하나로</strong> 정했나요?</li><li>☐ 이름 옆에 <strong>무엇을 하는 곳인지</strong> 쉬운 말로 적었나요?</li><li>☐ 서비스마다 <strong>보호자의 상황</strong>으로 바꾼 문구가 있나요?</li><li>☐ 적어 둔 서비스를 <strong>지금 바로</strong> 해 드릴 수 있나요?</li><li>☐ "남이 오는 게 싫다"는 말에 답할 준비가 되었나요?</li><li>☐ 지금 이용 중인 보호자도 우리 서비스를 <strong>모두 알고 있나요?</strong></li><li>☐ 지정받지 않은 서비스나 할인 문구가 <strong>없나요?</strong></li></ul>
</div>
<p>보호자가 우리 센터를 검색했을 때 어떤 서비스가 보이는지 궁금하시다면 <a href="/diagnosis" style="color:#2563eb;font-weight:600;">3분 온라인 자가진단</a>으로 확인해 보세요.</p>
<!-- 최종 CTA -->
<div style="background:#ffffff;border:2px solid #2563eb;padding:32px;border-radius:14px;margin:40px 0;text-align:center;color:#1e3a8a;">
  <p style="font-size:1.2rem;font-weight:700;margin-bottom:10px;">우리 센터는 무엇을 앞세워야 할지 함께 정리해 드립니다</p>
  <p style="color:#374151;margin-bottom:24px;">하고 계신 서비스가 보호자에게 제대로 보이는지<br>솔직하게 말씀드리겠습니다.</p>
  <a href="/#contact" style="display:inline-block;background:linear-gradient(135deg,#3182f6,#2563eb);color:#fff;padding:16px 40px;border-radius:10px;font-weight:700;text-decoration:none;font-size:1.05rem;">📋 무료 상담 신청하기 →</a>
  <p style="font-size:0.85rem;color:#6b7280;margin-top:16px;">신청하신다고 꼭 진행하셔야 하는 건 아닙니다. 궁금한 점만 물어보셔도 됩니다.</p>
</div>

<p style="font-size:0.85rem;color:#6b7280;line-height:1.8;">참고: 보건복지부 「2025년 장기요양실태조사」 결과 발표(2026년 8월), 노인장기요양보험법 제23조·제31조·제35조·제40조, 같은 법 시행규칙 제17조·제19조의2·제22조, 「장기요양급여 제공기준 및 급여비용 산정방법 등에 관한 고시」 제13조·제14조·제24조·제26조. 2026년 12월 확인 기준이며 고시는 바뀔 수 있습니다. 보호자의 속마음과 상황, 홍보 문구는 이해를 돕기 위한 예시입니다.</p>
    `
  }))
})

app.get('/column/home-care-signboard-guide', (c) => {
  return c.html(getColumnPageHTML({
    slug: 'home-care-signboard-guide',
    id: 29,
    title: '방문요양센터 간판, 무엇을 써야 보호자가 기억할까요?',
    description: '방문요양센터 간판에는 하는 일, 센터 이름, 전화번호 세 가지면 충분합니다. 재가복지센터·주간보호센터·요양원 간판 문구 예시와 유리창 썬팅 활용법, 5㎡·4층 이상 신고 기준까지 정리했습니다.',
    category: '원장님 실무 Q&A',
    date: '2026.12.30',
    keywords: ['방문요양센터 간판', '방문요양 간판', '재가복지센터 간판', '주간보호센터 간판', '요양원 간판', '재가복지센터 썬팅', '방문요양 홍보', '케어넥 마케팅'],
    content: `
<p style="font-size:1.1rem; color:#374151; line-height:1.9; margin-bottom:24px;">
  <strong>"간판 보고 전화 오는 분이 있기는 한가요?"</strong><br>
  <strong>"사무실이 3층인데 간판이 꼭 필요할까요?"</strong><br>
  <strong>"방문요양, 방문목욕, 복지용구까지 하는데 다 써야 하나요?"</strong>
</p>
<p>원장님, 솔직하게 말씀드리겠습니다. 방문요양센터 간판을 보고 그 자리에서 바로 전화하는 보호자는 많지 않을 것입니다. 방문요양은 보호자가 센터로 찾아오는 일이 아니라, 요양보호사가 어르신 댁으로 가는 일이기 때문입니다. 그래도 간판은 필요합니다. 날마다 그 앞을 지나는 이웃이 <strong>부모님 돌봄이 필요해진 날 떠올릴 이름</strong>이 되기 때문입니다. 이 글에서는 간판에 무엇을 쓰고 무엇을 뺄지, 그대로 쓸 수 있는 문구와 달기 전에 확인할 규정까지 정리했습니다.</p>
<div style="background:#f0fdf4;border-left:4px solid #22c55e;padding:22px 26px;border-radius:12px;margin:28px 0;">
  <p style="font-weight:700;color:#15803d;margin:0 0 10px;">한 줄 답</p>
  <p style="margin:0;color:#14532d;line-height:1.9;">방문요양센터 간판에는 <strong>하는 일("방문요양"), 센터 이름, 전화번호</strong> 세 가지만 크게 쓰세요. 간판은 필요한 날 떠오르게 하는 이름표입니다. 자세한 설명은 유리창과 네이버 플레이스가 맡으면 됩니다.</p>
</div>

<!-- 케어넥 강점 박스 -->
<div style="background:linear-gradient(135deg,#eff6ff,#dbeafe);border-left:4px solid #3b82f6;padding:24px 28px;border-radius:12px;margin:32px 0;">
  <p style="font-weight:700;color:#1d4ed8;margin-bottom:12px;">🏆 케어넥 마케팅이 방문요양 홍보에 강한 이유</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:2;">
    <li>✔ <strong>요양보호사 교육원 직접 운영</strong> → 업계 현장을 아는 마케터</li>
    <li>✔ <strong>마케팅 14년 실전 경력</strong> → 검증된 노하우</li>
    <li>✔ <strong>실증 성과</strong>: 오픈 6개월 만에 수급자 70명 돌파, 2호점 확장 실적</li>
  </ul>
</div>
<hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">
<h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">1. 보호자는 간판에서 무엇을 볼까요?</h2>
<p>같은 간판도 보는 사람의 상황에 따라 다르게 보입니다. 부모님이 건강하실 때는 그냥 지나칩니다. 편찮으신 뒤에는 늘 다니던 길의 간판이 갑자기 눈에 들어옵니다. 그때 보호자의 마음은 이렇습니다.</p>
<div style="margin:24px 0;">
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">🤔 "여기는 뭐 하는 곳이지?"</p>
  <p style="margin:0;color:#374151;line-height:1.9;">"재가", "복지센터"는 원장님께는 익숙해도 보호자에게는 낯선 말일 수 있습니다. <strong>집으로 와서 돌봐 주는 곳</strong>이라는 것이 바로 보여야 합니다.</p>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">🔍 "믿어도 되는 곳일까?"</p>
  <p style="margin:0;color:#374151;line-height:1.9;">색이 바랜 글씨, 불이 반만 들어오는 간판, 지금은 안 쓰는 전화번호는 "아직 하는 곳인가?" 하는 의심을 만듭니다. 화려함보다 <strong>관리되고 있다는 느낌</strong>이 먼저입니다.</p>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">🏠 "우리 집까지 와 줄까?"</p>
  <p style="margin:0;color:#374151;line-height:1.9;">간판이 동네에 있으면 가까운 곳이라는 안심이 됩니다. 유리창에 돌봄을 나가는 동네 이름을 적어 두면 그 안심이 더 분명해집니다.</p>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">📱 "일단 검색해 보자"</p>
  <p style="margin:0;color:#374151;line-height:1.9;">부모님을 맡길 곳을 간판만 보고 정하기는 어렵습니다. 이름을 기억했다가 휴대폰으로 찾아보고 다른 센터와 비교합니다. 그래서 간판은 <strong>기억하기 쉽고 검색하기 쉬워야</strong> 합니다.</p>
</div>
</div>
<hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">
<h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">2. 간판에 꼭 넣을 것과 뺄 것은 무엇인가요?</h2>
<p>길을 걷거나 차를 타고 지나가며 보는 것이 간판입니다. 글자가 많아질수록 글씨는 작아지고, 결국 아무것도 읽히지 않습니다.</p>
<div style="margin:24px 0;">
<div style="border:1px solid #bbf7d0;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#f0fdf4;">
  <p style="font-weight:700;color:#15803d;margin:0 0 8px;">✅ 크게 넣을 3가지</p>
  <ul style="padding-left:18px;margin:0;line-height:2;color:#374151;"><li><strong>하는 일</strong>: "방문요양", "주간보호", "요양원"</li><li><strong>센터 이름</strong>: 장기요양기관으로 지정받은 이름 그대로</li><li><strong>전화번호</strong>: 실제로 바로 받는 번호 하나</li></ul>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">🗑️ 빼거나 유리창으로 옮길 것</p>
  <ul style="padding-left:18px;margin:0;line-height:2;color:#374151;"><li>방문목욕, 방문간호, 복지용구까지 모두 늘어놓은 목록</li><li>"사랑과 정성으로 모시겠습니다" 같은 인사말</li><li>뜻을 바로 알기 어려운 영어 이름과 줄임말</li><li>휴대폰 번호, 팩스 번호까지 여러 개 적은 연락처</li></ul>
</div>
</div>
<p>센터 이름이 "○○재가복지센터"라면 이름만 크게 쓰지 마세요. 옆이나 위에 <strong>"방문요양"</strong>을 함께 써야 처음 보는 분도 무엇을 하는 곳인지 압니다. 여러 서비스를 하신다면 가장 많이 찾는 것 하나를 크게 쓰고, 나머지는 유리창에 적으세요.</p>
<hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">
<h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">3. 그대로 쓸 수 있는 간판 문구가 있나요?</h2>
<p>우리 센터에 맞는 것을 골라 빈칸만 바꾸세요. 첫 줄을 가장 크게 씁니다. 단, <strong>실제로 지정받아 하고 있는 서비스만</strong> 써야 합니다.</p>
<div style="margin:24px 0;">
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">🏡 방문요양센터 간판</p>
  <p style="margin:0;color:#374151;line-height:1.9;"><strong>방문요양 ○○센터</strong><br>집으로 찾아가는 어르신 돌봄<br>○○○-○○○○</p>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">🤝 재가복지센터 간판</p>
  <p style="margin:0;color:#374151;line-height:1.9;"><strong>방문요양 · 방문목욕</strong><br>○○재가복지센터<br>○○○-○○○○</p>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">☀️ 주간보호센터 간판</p>
  <p style="margin:0;color:#374151;line-height:1.9;"><strong>○○주간보호센터</strong><br>아침에 모시러 가고 저녁에 모셔다드립니다<br>○○○-○○○○</p>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">🌿 요양원 간판</p>
  <p style="margin:0;color:#374151;line-height:1.9;"><strong>○○요양원</strong><br>상담과 방문은 전화 주세요<br>○○○-○○○○</p>
</div>
</div>
<p>이미 달아 둔 간판을 고친다면 이렇게 바꿔 볼 수 있습니다.</p>
<div style="margin:24px 0;">
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">하는 일이 안 보이는 간판</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:1.9;color:#374151;"><li style="margin-bottom:6px;"><strong>😐 고치기 전</strong><br>"○○재가노인복지센터"</li><li style="margin-bottom:6px;"><strong>😊 고친 뒤</strong><br>"방문요양 ○○재가노인복지센터"</li></ul>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">글자가 너무 많은 간판</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:1.9;color:#374151;"><li style="margin-bottom:6px;"><strong>😐 고치기 전</strong><br>"방문요양·방문목욕·방문간호·복지용구·가족요양·등급신청 상담"</li><li style="margin-bottom:6px;"><strong>😊 고친 뒤</strong><br>간판에는 "방문요양 ○○센터"만, 나머지는 유리창에</li></ul>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">마음만 적힌 간판</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:1.9;color:#374151;"><li style="margin-bottom:6px;"><strong>😐 고치기 전</strong><br>"내 부모처럼 정성을 다하는 ○○"</li><li style="margin-bottom:6px;"><strong>😊 고친 뒤</strong><br>"집으로 찾아가는 어르신 돌봄, ○○"</li></ul>
</div>
</div>
<p>색은 두세 가지 안에서 고르고, 바탕과 글씨의 밝기 차이를 크게 두세요. 시안을 받으면 화면으로만 보지 말고 <strong>종이에 뽑아 벽에 붙인 뒤 멀리서</strong> 읽어 보세요. 부모님 연배의 어른께 보여 드리고 "여기 뭐 하는 곳 같으세요?"라고 물어보는 것이 가장 좋은 점검입니다.</p>
<hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">
<h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">4. 보호자가 망설이는 이유, 유리창에서 먼저 답할 수 있나요?</h2>
<p>간판이 이름을 알린다면, 유리창은 가까이 온 분의 걱정을 덜어 주는 자리입니다. 창문 썬팅에 서비스 이름만 채우지 말고 아래 답 가운데 한두 개를 넣어 보세요.</p>
<div style="margin:24px 0;">
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">💬 "비용이 비싸겠지"</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:1.9;color:#374151;"><li style="margin-bottom:6px;"><strong>속뜻</strong><br>얼마인지 몰라서 묻기가 겁납니다.</li><li style="margin-bottom:6px;"><strong>유리창에 넣을 한 줄</strong><br>"장기요양등급이 있으면 본인부담은 일반적으로 급여비용의 15%입니다. 예상 금액을 계산해 드립니다."</li></ul>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">💬 "아직 등급이 없는데"</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:1.9;color:#374151;"><li style="margin-bottom:6px;"><strong>속뜻</strong><br>물어봐도 소용없을 것 같습니다.</li><li style="margin-bottom:6px;"><strong>유리창에 넣을 한 줄</strong><br>"등급이 없어도 괜찮습니다. 국민건강보험공단에 신청하는 방법부터 알려 드립니다."</li></ul>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">💬 "들어가면 바로 계약하라고 할까 봐"</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:1.9;color:#374151;"><li style="margin-bottom:6px;"><strong>속뜻</strong><br>문을 여는 것 자체가 부담스럽습니다.</li><li style="margin-bottom:6px;"><strong>유리창에 넣을 한 줄</strong><br>"궁금한 것만 물어보셔도 됩니다. 전화로 먼저 상담하세요."</li></ul>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">💬 "낯선 사람이 집에 오는 게 불안해"</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:1.9;color:#374151;"><li style="margin-bottom:6px;"><strong>속뜻</strong><br>누가 오는지 모르는 것이 가장 걱정됩니다.</li><li style="margin-bottom:6px;"><strong>유리창에 넣을 한 줄</strong><br>"첫날은 센터 담당자가 요양보호사와 함께 찾아뵙니다." (실제로 그렇게 하실 때만)</li></ul>
</div>
</div>
<p>유리창을 글씨로 모두 덮지는 마세요. 안이 조금 보여야 "사람이 있는 곳이구나" 하고 안심할 수 있습니다. 사무실을 비우는 시간이 많다면 문에 <strong>"지금 어르신 댁에 나가 있습니다. 전화 주시면 바로 받겠습니다"</strong>라는 안내와 번호를 붙여 두세요.</p>
<hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">
<h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">5. 사무실이 2층 이상이어도 간판이 필요한가요?</h2>
<p>1층이 아니어도 괜찮습니다. 방문요양은 지나가는 손님을 바로 받는 가게가 아니니까요. 대신 <strong>찾아온 분이 헤매지 않게</strong> 하는 데 힘을 쓰세요.</p>
<div style="margin:24px 0;">
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">🏢 위층 사무실에서 챙길 곳</p>
  <ul style="padding-left:18px;margin:0;line-height:2;color:#374151;"><li><strong>건물 입구 안내판</strong>: 층수와 "방문요양"을 함께 적기</li><li><strong>창문 글씨</strong>: 길 건너에서도 읽히게 짧고 크게</li><li><strong>계단과 엘리베이터 앞</strong>: "○○센터 3층" 화살표</li><li><strong>사무실 문</strong>: 센터 이름과 전화번호</li></ul>
</div>
<div style="border:1px solid #bbf7d0;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#f0fdf4;">
  <p style="font-weight:700;color:#15803d;margin:0 0 8px;">💰 간판에 돈을 더 써도 좋은 경우</p>
  <ul style="padding-left:18px;margin:0;line-height:2;color:#374151;"><li>사무실이 1층이고 동네 주민이 많이 걸어 다니는 길일 때</li><li>주간보호센터나 요양원처럼 보호자가 직접 둘러보러 오는 곳일 때</li><li>지금 간판이 낡았거나 전화번호가 틀릴 때</li></ul>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">📱 온라인을 먼저 챙길 경우</p>
  <ul style="padding-left:18px;margin:0;line-height:2;color:#374151;"><li>사무실이 위층이나 골목 안쪽에 있을 때</li><li>센터 이름을 검색해도 정보가 나오지 않을 때</li><li>홍보에 쓸 돈이 많지 않을 때</li></ul>
</div>
</div>
<p>오픈 준비 중이라 어디에 먼저 돈을 쓸지 고민되신다면 <a href="/column/new-home-care-center-marketing" style="color:#2563eb;font-weight:600;">오픈 초기 홍보 순서</a>를, 여러 방법을 비교하고 싶으시다면 <a href="/column/home-care-promotion-methods" style="color:#2563eb;font-weight:600;">방문요양 홍보방법 8가지 비교</a>를 함께 보세요.</p>
<hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">
<h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">6. 간판을 본 분이 검색하면 무엇이 보여야 하나요?</h2>
<p>간판을 기억한 보호자가 이름을 검색했는데 아무것도 나오지 않거나 다른 센터가 나오면, 간판이 만든 기회는 거기서 끝납니다.</p>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">간판과 똑같이 맞출 것</p>
  <ul style="padding-left:18px;margin:0;line-height:2;color:#374151;"><li><strong>센터 이름</strong>: 간판, 네이버 플레이스, 지정받은 이름을 띄어쓰기까지 같게</li><li><strong>전화번호</strong>: 간판과 플레이스에 같은 번호</li><li><strong>사진</strong>: 간판이 보이는 건물 사진을 플레이스에 올려 찾아오는 길 돕기</li><li><strong>층수</strong>: 주소에 몇 층인지까지 적기</li></ul>
</div>
<p>플레이스를 아직 정리하지 못하셨다면 <a href="/column/home-care-naver-place-guide" style="color:#2563eb;font-weight:600;">네이버 플레이스 가이드</a>부터 보세요. 간판을 바꾸면 플레이스 사진도 새 간판으로 바꿔야 합니다.</p>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">📊 이름을 바꿀까 고민 중이라면</p>
  <p style="margin:0;color:#374151;line-height:1.9;">장기요양 입소시설 4,846곳의 자료를 분석한 2016년 연구에서는, 이름을 바꾼 기관의 정원충족률이 바꾸지 않은 기관보다 1년 사이 약 5~6%p 낮아졌습니다. 2014~2015년 <strong>입소시설</strong> 자료라서 방문요양센터에 그대로 적용할 수는 없습니다. 그래도 간판을 새로 단다는 이유만으로 이미 알려진 이름까지 바꾸는 일은 신중하게 정하세요.</p>
</div>
<hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">
<h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">7. 간판을 달기 전에 확인할 규정은 무엇인가요?</h2>
<p>간판은 내 사무실 벽에 달더라도 마음대로 달 수 있는 것이 아닙니다. 옥외광고물법에 따라 도시지역 등에서는 크기와 위치에 따라 신고나 허가가 필요합니다.</p>
<div style="margin:24px 0;">
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">📝 신고해야 하는 간판</p>
  <ul style="padding-left:18px;margin:0;line-height:2;color:#374151;"><li>벽면 간판 가운데 <strong>면적이 5㎡ 이상</strong>인 것 (건물 출입구 양옆에 세로로 다는 것은 제외)</li><li>벽면 간판 가운데 <strong>건물 4층 이상</strong>에 다는 것</li><li>돌출간판 가운데 윗부분 높이가 땅에서 5m 미만이거나 한 면이 1㎡ 미만인 것</li></ul>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">🏛️ 허가받아야 하는 간판</p>
  <ul style="padding-left:18px;margin:0;line-height:2;color:#374151;"><li>벽면 간판 가운데 <strong>한 변의 길이가 10m 이상</strong>인 것</li><li>위의 신고 대상보다 높고 큰 돌출간판</li></ul>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">🔢 간판 개수와 유리창 글씨</p>
  <p style="margin:0;color:#374151;line-height:1.9;">한 업소에 달 수 있는 간판은 <strong>3개 이내</strong>에서 시·도 조례로 정합니다. 굽은 길에 접하거나 건물 앞뒤로 도로가 있으면 4개 이내입니다. 유리창에 붙이는 글씨도 옥외광고물에 들어가므로 크기와 위치를 함께 확인하세요.</p>
</div>
<div style="border:1px solid #fecaca;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#fef2f2;">
  <p style="font-weight:700;color:#b91c1c;margin:0 0 8px;">❌ 확인하지 않고 달면</p>
  <p style="margin:0;color:#374151;line-height:1.9;">신고 대상을 신고 없이 달면 <strong>500만 원 이하의 벌금</strong>, 허가 대상을 허가 없이 달면 <strong>1년 이하의 징역 또는 1천만 원 이하의 벌금</strong>에 처할 수 있습니다. 간판을 떼라는 명령을 받을 수도 있습니다.</p>
</div>
</div>
<p>크기, 색, 위치는 지역 조례에 따라 더 까다로울 수 있습니다. 계약하기 전에 <strong>시·군·구청 광고물 담당 부서</strong>에 주소와 간판 크기를 알려 주고 물어보세요. 건물 주인의 허락도 먼저 받으셔야 합니다. 장기요양기관으로서 간판에 따로 지켜야 할 것이 있는지는 지정을 맡은 시·군·구청 장기요양 담당자에게 함께 확인하세요.</p>
<div style="border:1px solid #fecaca;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#fef2f2;">
  <p style="font-weight:700;color:#b91c1c;margin:0 0 8px;">🚫 간판과 유리창에 쓰지 마세요</p>
  <ul style="padding-left:18px;margin:0;line-height:2;color:#374151;"><li>"본인부담금 할인", "본인부담금 0원"</li><li>"지역 1위", "최고"처럼 근거를 보여 줄 수 없는 말</li><li>"국가가 운영하는 센터"처럼 오해를 부르는 말</li><li>지정받지 않은 서비스 이름</li></ul>
</div>
<p>본인부담금을 깎아 준다고 광고하는 것은 <strong>노인장기요양보험법 제35조가 금지하는 행위</strong>가 될 수 있습니다. 어떤 표현이 괜찮고 어떤 표현이 안 되는지는 <a href="/column/home-care-promotion-strategy" style="color:#2563eb;font-weight:600;">방문요양 수급자 모집방법</a>에 자세히 정리했습니다.</p>
<hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">
<h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">마무리: 멋진 간판보다 기억되는 간판이 낫습니다</h2>
<p>간판 업체에 맡기기 전에 이것만 확인해 보세요.</p>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">📋 간판 맡기기 전 점검표</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:2.1;color:#374151;"><li>☐ <strong>"방문요양"</strong>처럼 하는 일이 크게 보이나요?</li><li>☐ 센터 이름이 <strong>지정받은 이름, 플레이스와 같나요?</strong></li><li>☐ 전화번호가 하나이고, <strong>직접 걸어 봤나요?</strong></li><li>☐ 길 건너에서도 첫 줄이 읽히나요?</li><li>☐ 처음 보는 어른이 <strong>무엇을 하는 곳인지</strong> 맞히나요?</li><li>☐ 유리창에 보호자의 걱정에 답하는 말이 한두 줄 있나요?</li><li>☐ 할인이나 1위처럼 <strong>문제 될 말이 없나요?</strong></li><li>☐ 건물 주인과 시·군·구청에 <strong>확인했나요?</strong></li></ul>
</div>
<p>간판을 새로 달았다면 전화 주신 분께 "저희를 어떻게 알게 되셨어요?"라고 꼭 여쭤보세요. 간판이라고 답하는 분이 얼마나 되는지 적어 두면 다음에 어디에 돈을 쓸지 판단할 수 있습니다. 간판과 함께 나눠 줄 홍보물을 만드신다면 <a href="/column/day-care-flyer-guide" style="color:#2563eb;font-weight:600;">홍보지 만드는 법</a>도 참고하세요. 간판을 본 보호자가 검색했을 때 우리 센터가 어떻게 보이는지 궁금하시다면 <a href="/diagnosis" style="color:#2563eb;font-weight:600;">3분 온라인 자가진단</a>으로 확인해 보세요.</p>
<!-- 최종 CTA -->
<div style="background:#ffffff;border:2px solid #2563eb;padding:32px;border-radius:14px;margin:40px 0;text-align:center;color:#1e3a8a;">
  <p style="font-size:1.2rem;font-weight:700;margin-bottom:10px;">간판을 맡기기 전에 한번 보여 주세요</p>
  <p style="color:#374151;margin-bottom:24px;">간판 문구와 검색했을 때 보이는 정보가 잘 이어지는지<br>솔직하게 말씀드리겠습니다.</p>
  <a href="/#contact" style="display:inline-block;background:linear-gradient(135deg,#3182f6,#2563eb);color:#fff;padding:16px 40px;border-radius:10px;font-weight:700;text-decoration:none;font-size:1.05rem;">📋 무료 상담 신청하기 →</a>
  <p style="font-size:0.85rem;color:#6b7280;margin-top:16px;">신청하신다고 꼭 진행하셔야 하는 건 아닙니다. 궁금한 점만 물어보셔도 됩니다.</p>
</div>

<p style="font-size:0.85rem;color:#6b7280;line-height:1.8;">참고: 옥외광고물 등의 관리와 옥외광고산업 진흥에 관한 법률 제3조·제10조·제18조, 같은 법 시행령 제3조·제4조·제5조·제12조, 법제처 생활법령 "옥외광고물 설치하기", 노인장기요양보험법 제35조·제40조, 유재언(2016) "장기요양기관의 상호명에 따른 정원충족률의 차이와 변동" 보건사회연구 36(4). 2026년 12월 확인 기준입니다. 보호자의 속마음과 간판 문구는 이해를 돕기 위한 예시입니다.</p>
    `
  }))
})

app.get('/column/day-care-flyer-guide', (c) => {
  return c.html(getColumnPageHTML({
    slug: 'day-care-flyer-guide',
    id: 28,
    title: '주간보호센터 홍보지, 보호자가 버리지 않는 한 장 만드는 법',
    description: '주간보호센터 홍보지(전단지)에 무엇을 넣어야 보호자가 전화할까요? 꼭 넣을 5가지, 그대로 쓰는 앞면·뒷면 문구, 망설이는 이유에 미리 답하는 법, 나눠 주는 장소와 넣으면 안 되는 문구까지 정리했습니다.',
    category: '원장님 실무 Q&A',
    date: '2026.12.29',
    keywords: ['주간보호센터 홍보지', '주간보호센터 전단지', '주간보호센터 홍보물', '주간보호센터 홍보', '주간보호센터 홍보 방법', '주간보호센터 리플렛', '주간보호센터 마케팅', '케어넥 마케팅'],
    content: `
<p style="font-size:1.1rem; color:#374151; line-height:1.9; margin-bottom:24px;">
  <strong>"홍보지를 천 장이나 돌렸는데 전화가 한 통도 없어요."</strong><br>
  <strong>"인쇄소에서 넣을 내용을 달라는데 무엇을 써야 할지 모르겠어요."</strong><br>
  <strong>"옆 센터 홍보지랑 우리 홍보지가 이름만 다르고 똑같아 보여요."</strong>
</p>
<p>원장님, 솔직하게 말씀드리겠습니다. 주간보호센터 홍보지(전단지) 한 장을 보고 바로 등록하는 보호자는 드뭅니다. 부모님을 모실 곳을 종이 한 장으로 정하기는 어렵기 때문입니다. 그래서 홍보지의 목표를 바꿔야 합니다. 등록이 아니라 <strong>"한번 전화해 볼까, 검색해 볼까" 하는 마음</strong>을 만드는 것입니다. 이 글에서는 보호자가 버리지 않는 홍보지에 무엇을 넣는지, 그대로 쓸 수 있는 앞면과 뒷면 문구까지 드리겠습니다.</p>
<div style="background:#f0fdf4;border-left:4px solid #22c55e;padding:22px 26px;border-radius:12px;margin:28px 0;">
  <p style="font-weight:700;color:#15803d;margin:0 0 10px;">한 줄 답</p>
  <p style="margin:0;color:#14532d;line-height:1.9;">주간보호센터 홍보지는 <strong>앞면에 보호자의 걱정 하나, 뒷면에 확인할 수 있는 사실</strong>을 넣으세요. 차로 모시러 가는 동네, 하루 일과, 식사, 비용 안내, 전화번호 다섯 가지면 충분합니다.</p>
</div>

<!-- 케어넥 강점 박스 -->
<div style="background:linear-gradient(135deg,#eff6ff,#dbeafe);border-left:4px solid #3b82f6;padding:24px 28px;border-radius:12px;margin:32px 0;">
  <p style="font-weight:700;color:#1d4ed8;margin-bottom:12px;">🏆 케어넥 마케팅이 방문요양 홍보에 강한 이유</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:2;">
    <li>✔ <strong>요양보호사 교육원 직접 운영</strong> → 업계 현장을 아는 마케터</li>
    <li>✔ <strong>마케팅 14년 실전 경력</strong> → 검증된 노하우</li>
    <li>✔ <strong>실증 성과</strong>: 오픈 6개월 만에 수급자 70명 돌파, 2호점 확장 실적</li>
  </ul>
</div>
<hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">
<h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">1. 홍보지를 받은 보호자는 무슨 생각을 하나요?</h2>
<p>홍보지를 버릴지 가방에 넣을지는 짧은 순간에 정해집니다. 그때 보호자의 마음에 걸려 있는 걱정이 적혀 있어야 손이 멈춥니다.</p>
<div style="margin:24px 0;">
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">💔 미안한 마음</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:1.9;color:#374151;"><li style="margin-bottom:6px;"><strong>속마음</strong><br>"낮 동안 부모님을 맡긴다는 게 미안하다."</li><li style="margin-bottom:6px;"><strong>홍보지가 할 말</strong><br>집에 혼자 계시는 것보다 나은 하루가 있다는 것을 <strong>일과표</strong>로 보여 줍니다.</li></ul>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">😟 어울리지 못하실까 하는 걱정</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:1.9;color:#374151;"><li style="margin-bottom:6px;"><strong>속마음</strong><br>"거기 가셔서 혼자 앉아만 계시면 어떡하지?"</li><li style="margin-bottom:6px;"><strong>홍보지가 할 말</strong><br>처음 오신 날 누가 옆에서 어떻게 돕는지 알려 줍니다.</li></ul>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">🚗 안전에 대한 걱정</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:1.9;color:#374151;"><li style="margin-bottom:6px;"><strong>속마음</strong><br>"오가는 길은 괜찮을까? 넘어지시면?"</li><li style="margin-bottom:6px;"><strong>홍보지가 할 말</strong><br>집 앞까지 모시러 가는지, 차에 누가 함께 타는지 적습니다.</li></ul>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">👵 어르신이 직접 받았을 때</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:1.9;color:#374151;"><li style="margin-bottom:6px;"><strong>속마음</strong><br>"나는 아직 그런 데 갈 나이가 아니야."</li><li style="margin-bottom:6px;"><strong>홍보지가 할 말</strong><br>돌봄보다 점심, 노래, 운동처럼 <strong>가면 무엇을 하는지</strong>를 먼저 보여 줍니다.</li></ul>
</div>
</div>
<hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">
<h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">2. 주간보호센터 홍보지에는 무엇을 넣어야 하나요?</h2>
<p>넣을 것이 많을수록 읽히지 않습니다. 보호자가 센터를 비교할 때 꼭 필요한 것만 남기세요.</p>
<div style="margin:24px 0;">
<div style="border:1px solid #bbf7d0;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#f0fdf4;">
  <p style="font-weight:700;color:#15803d;margin:0 0 8px;">✅ 꼭 넣을 5가지</p>
  <ul style="padding-left:18px;margin:0;line-height:2;color:#374151;"><li><strong>모시러 가는 동네와 시간</strong>: "○○동, ○○동까지 모시러 갑니다"</li><li><strong>하루 일과</strong>: 오시는 시간부터 댁에 가시는 시간까지</li><li><strong>식사</strong>: 씹기 불편한 분께는 어떻게 드리는지</li><li><strong>비용 안내</strong>: 본인부담금과 식사재료비처럼 따로 내는 비용이 있다는 점</li><li><strong>전화번호와 센터 이름</strong>: 가장 크게, 앞뒷면 모두</li></ul>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">🗑️ 빼도 되는 것</p>
  <ul style="padding-left:18px;margin:0;line-height:2;color:#374151;"><li>원장 인사말과 긴 연혁</li><li>"최신 시설", "쾌적한 환경"처럼 어느 센터나 쓰는 말</li><li>작은 사진 여러 장. 잘 나온 사진 <strong>한두 장을 크게</strong> 넣는 편이 낫습니다.</li><li>프로그램 이름만 길게 늘어놓은 목록</li></ul>
</div>
</div>
<p>비용은 금액을 크게 적기보다 <strong>"장기요양등급이 있으면 본인부담은 일반적으로 급여비용의 15%이고, 식사재료비 등은 따로 냅니다. 등급과 이용 시간에 따라 달라 전화 주시면 계산해 드립니다"</strong>라고 안내하는 편이 정확합니다. 급여비용은 해마다 바뀔 수 있어, 금액을 인쇄하면 남은 홍보지를 못 쓰게 될 수도 있습니다.</p>
<hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">
<h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">3. 앞면과 뒷면, 그대로 쓸 수 있는 문구가 있나요?</h2>
<p>앞면은 <strong>걱정 하나</strong>에만 답합니다. 아래 다섯 가지 중 우리 센터가 가장 잘하는 것 하나를 고르세요.</p>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">📄 앞면 큰 제목 예시 5가지</p>
  <ul style="padding-left:18px;margin:0;line-height:2;color:#374151;"><li>"출근하신 뒤, 부모님은 점심을 어떻게 드시나요?"</li><li>"아침에 모시러 가고, 저녁에 댁까지 모셔다드립니다"</li><li>"하루 종일 텔레비전만 보시는 부모님이 걱정되신다면"</li><li>"낯가리시는 어르신도 첫날은 짝꿍 선생님과 함께합니다"</li><li>"○○동 어르신들이 낮 시간을 함께 보내는 곳"</li></ul>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">📄 뒷면 구성 (빈칸만 채우세요)</p>
  <p style="margin:0;color:#374151;line-height:2;"><strong>○○주간보호센터의 하루</strong><br>
  오전 ○시 · 댁 앞으로 모시러 갑니다 (○○동, ○○동)<br>
  오전 ○시 · 건강 확인과 가벼운 체조<br>
  낮 ○시 · 점심 식사 (씹기 불편하신 분은 따로 준비)<br>
  오후 ○시 · 오늘의 활동 (○요일은 ○○)<br>
  오후 ○시 · 댁까지 모셔다드립니다<br><br>
  <strong>하루 둘러보고 결정하셔도 됩니다</strong><br>
  상담 ○○○-○○○○ · 담당 ○○○<br>
  네이버에서 "○○주간보호센터"를 검색해 보세요</p>
</div>
<p>흔한 문구는 이렇게 고쳐 보세요. 단, <strong>실제로 하고 있는 내용만</strong> 써야 합니다.</p>
<div style="margin:24px 0;">
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">프로그램</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:1.9;color:#374151;"><li style="margin-bottom:6px;"><strong>😐 고치기 전</strong><br>"다양한 인지 프로그램 운영"</li><li style="margin-bottom:6px;"><strong>😊 고친 뒤</strong><br>"화요일은 노래, 목요일은 화분 가꾸기를 합니다"</li></ul>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">돌봄</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:1.9;color:#374151;"><li style="margin-bottom:6px;"><strong>😐 고치기 전</strong><br>"내 부모님처럼 모십니다"</li><li style="margin-bottom:6px;"><strong>😊 고친 뒤</strong><br>"오늘 무엇을 드시고 어떻게 지내셨는지 저녁에 알려 드립니다"</li></ul>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">차량</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:1.9;color:#374151;"><li style="margin-bottom:6px;"><strong>😐 고치기 전</strong><br>"송영 서비스 제공"</li><li style="margin-bottom:6px;"><strong>😊 고친 뒤</strong><br>"집 앞까지 모시러 갑니다. 걷기 불편하시면 문 앞에서 부축해 드립니다"</li></ul>
</div>
</div>
<p>"송영"은 원장님께는 익숙해도 보호자에게는 낯선 말입니다. <strong>"모시러 가고 모셔다드립니다"</strong>처럼 풀어 쓰세요.</p>
<hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">
<h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">4. 망설이는 이유에 홍보지로 미리 답할 수 있나요?</h2>
<p>보호자가 전화를 미루는 이유는 대개 비슷합니다. 뒷면 한쪽에 <strong>"이런 걱정, 많이 하십니다"</strong>라는 칸을 만들고 짧게 답해 두세요. 두세 개만 고르면 됩니다.</p>
<div style="margin:24px 0;">
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">💬 "우리 어머니는 낯을 많이 가리세요"</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:1.9;color:#374151;"><li style="margin-bottom:6px;"><strong>속뜻</strong><br>적응하지 못하실까 걱정됩니다.</li><li style="margin-bottom:6px;"><strong>홍보지에 넣을 한 줄</strong><br>"첫날은 짧게 계셔도 됩니다. 익숙한 선생님 한 분이 옆에서 돕습니다."</li></ul>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">💬 "아버지가 안 가신다고 하세요"</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:1.9;color:#374151;"><li style="margin-bottom:6px;"><strong>속뜻</strong><br>억지로 보내는 사람이 되고 싶지 않습니다.</li><li style="margin-bottom:6px;"><strong>홍보지에 넣을 한 줄</strong><br>"결정하지 마시고 점심 한 끼 드시는 모습만 구경하러 오세요."</li></ul>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">💬 "비용이 부담돼요"</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:1.9;color:#374151;"><li style="margin-bottom:6px;"><strong>속뜻</strong><br>한 달에 얼마인지 몰라 전화하기가 겁납니다.</li><li style="margin-bottom:6px;"><strong>홍보지에 넣을 한 줄</strong><br>"등급과 이용 요일을 알려 주시면 한 달 예상 금액을 먼저 계산해 드립니다."</li></ul>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">💬 "아직 등급이 없는데요"</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:1.9;color:#374151;"><li style="margin-bottom:6px;"><strong>속뜻</strong><br>전화해도 소용없을 것 같습니다.</li><li style="margin-bottom:6px;"><strong>홍보지에 넣을 한 줄</strong><br>"등급이 없어도 괜찮습니다. 국민건강보험공단에 신청하는 방법부터 알려 드립니다."</li></ul>
</div>
</div>
<hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">
<h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">5. 주간보호센터 전단지, 어디에 두고 어떻게 나눠 줘야 하나요?</h2>
<p>많이 뿌리는 것보다 <strong>부모님 돌봄을 고민하는 순간에 만나는 것</strong>이 중요합니다. 모시러 갈 수 있는 동네 안에서만 나눠 주세요. 먼 동네에서 전화가 와도 모실 수 없습니다.</p>
<div style="margin:24px 0;">
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">🏥 병원·약국</p>
  <p style="margin:0;color:#374151;line-height:1.9;">어르신을 모시고 온 자녀가 기다리는 곳입니다. "출근하신 뒤 부모님 점심은?"처럼 <strong>자녀에게 말하는 앞면</strong>이 어울립니다.</p>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">🏘️ 경로당·복지관</p>
  <p style="margin:0;color:#374151;line-height:1.9;">어르신이 직접 보시는 곳입니다. 글자를 더 크게 하고 식사와 활동 사진을 앞에 둡니다. 두고만 오지 말고 인사를 드리세요.</p>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">🏛️ 주민센터</p>
  <p style="margin:0;color:#374151;line-height:1.9;">등급 신청이나 복지 상담을 하러 온 가족이 봅니다. 등급 신청 방법을 함께 적은 안내문이 좋습니다. 안내문을 둘 수 있는지 담당자에게 먼저 물어보세요.</p>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">🏢 아파트</p>
  <p style="margin:0;color:#374151;line-height:1.9;">게시판이나 우편함을 쓰기 전에 <strong>관리사무소에 먼저 물어보세요.</strong> 가능한 방법과 비용은 단지마다 다를 수 있습니다.</p>
</div>
</div>
<div style="border:1px solid #bbf7d0;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#f0fdf4;">
  <p style="font-weight:700;color:#15803d;margin:0 0 8px;">🙋 허락받을 때 이렇게 말해 보세요</p>
  <p style="margin:0;color:#374151;line-height:1.9;">"안녕하세요, ○○동 ○○주간보호센터 ○○○입니다. 부모님 돌봄으로 고민하시는 분께 도움이 될 등급 신청 안내문을 만들었습니다. 몇 장 두어도 괜찮을까요? 필요 없으시면 다음에 와서 치우겠습니다."</p>
</div>
<p><strong>전봇대와 가로수에는 붙이면 안 됩니다.</strong> 옥외광고물법에서 광고물 표시를 금지하는 곳입니다. 거리에 붙이거나 현수막을 걸고 싶다면 시·군·구청 광고물 담당 부서에 먼저 확인하세요.</p>
<hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">
<h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">6. 홍보지를 본 분이 검색하면 무엇이 보여야 하나요?</h2>
<p>홍보지를 받은 보호자는 전화하기 전에 센터 이름을 검색해 볼 수 있습니다. 그때 아무것도 나오지 않으면 홍보지가 만든 관심도 거기서 끝납니다. <strong>홍보지는 검색으로 이어질 때 힘이 납니다.</strong></p>
<div style="margin:24px 0;">
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">인쇄하기 전에 맞춰 둘 것</p>
  <ul style="padding-left:18px;margin:0;line-height:2;color:#374151;"><li>네이버에서 센터 이름을 검색했을 때 전화번호와 주소가 홍보지와 같은지</li><li>네이버 플레이스에 모시러 가는 동네와 하루 일과가 적혀 있는지</li><li>홍보지 앞면의 말과 블로그 첫 글의 말이 같은지</li><li>QR코드는 <strong>전화번호와 위치가 바로 보이는 곳</strong>으로 연결되는지</li></ul>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">어디에 둔 홍보지가 효과 있었는지 아는 법</p>
  <p style="margin:0;color:#374151;line-height:1.9;">장소마다 홍보지 구석에 <strong>작은 표시</strong>를 다르게 넣으세요. 병원용은 A, 경로당용은 B처럼 적습니다. 전화가 오면 "홍보지를 어디서 보셨어요?"라고 여쭤보고 적어 두면 다음에 어디에 더 둘지 알 수 있습니다.</p>
</div>
</div>
<p>플레이스를 처음 정리하신다면 <a href="/column/home-care-naver-place-guide" style="color:#2563eb;font-weight:600;">네이버 플레이스 가이드</a>를 참고하세요. 방문요양 기준으로 썼지만 기본은 같습니다. 센터 전체의 홍보 방향은 <a href="/column/day-care-branding-strategy" style="color:#2563eb;font-weight:600;">주간보호센터 홍보 이렇게 하세요</a>에서 이어 보실 수 있습니다.</p>
<hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">
<h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">7. 홍보지에 넣으면 안 되는 문구는 무엇인가요?</h2>
<div style="border:1px solid #fecaca;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#fef2f2;">
  <p style="font-weight:700;color:#b91c1c;margin:0 0 8px;">❌ 인쇄하기 전에 꼭 지우세요</p>
  <ul style="padding-left:18px;margin:0;line-height:2;color:#374151;"><li>"본인부담금 할인", "본인부담금 0원"</li><li>"등록하시면 선물을 드립니다", "소개하면 상품권"</li><li>"치매 예방 보장", "다니면 좋아집니다"</li><li>"지역 1위"처럼 근거를 보여 줄 수 없는 말</li><li>동의받지 않은 어르신의 얼굴 사진과 이름</li></ul>
</div>
<p>앞의 두 가지는 <strong>노인장기요양보험법 제35조가 금지하는 행위</strong>가 될 수 있고, 어기면 2년 이하의 징역 또는 2천만 원 이하의 벌금에 처할 수 있습니다. 기초생활수급자처럼 법에 따라 본인부담금이 없거나 줄어드는 분도 있지만, 그것은 센터가 주는 혜택이 아닙니다. 한 번 인쇄해 나눠 준 홍보지는 되돌리기 어려우니 꼭 확인하세요.</p>
<hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">
<h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">마무리: 많이 뿌린 홍보지보다 버리지 않는 한 장이 낫습니다</h2>
<p>인쇄소에 넘기기 전에 이것만 확인해 보세요.</p>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">📋 인쇄 전 점검표</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:2.1;color:#374151;"><li>☐ 앞면이 보호자의 <strong>걱정 하나</strong>에 답하나요?</li><li>☐ <strong>모시러 가는 동네</strong>가 적혀 있나요?</li><li>☐ 하루 일과와 식사를 <strong>구체적으로</strong> 썼나요?</li><li>☐ 전화번호가 앞뒷면에 크게 있고, <strong>직접 걸어 봤나요?</strong></li><li>☐ 망설이는 이유 두세 가지에 미리 답했나요?</li><li>☐ 검색했을 때 나오는 정보와 <strong>내용이 같나요?</strong></li><li>☐ 할인, 선물, 효과를 장담하는 말이 <strong>없나요?</strong></li><li>☐ 부모님 연배의 어른이 <strong>안경 없이도</strong> 큰 제목을 읽을 수 있나요?</li></ul>
</div>
<p>처음부터 많이 찍지 마세요. 적은 수량으로 먼저 돌려 보고, 전화 주신 분의 말을 들어 고친 뒤 더 찍는 편이 안전합니다. 홍보지를 본 보호자가 검색했을 때 우리 센터가 어떻게 보이는지 궁금하시다면 <a href="/diagnosis" style="color:#2563eb;font-weight:600;">3분 온라인 자가진단</a>으로 확인해 보세요.</p>
<!-- 최종 CTA -->
<div style="background:#ffffff;border:2px solid #2563eb;padding:32px;border-radius:14px;margin:40px 0;text-align:center;color:#1e3a8a;">
  <p style="font-size:1.2rem;font-weight:700;margin-bottom:10px;">인쇄하기 전에 한번 보여 주세요</p>
  <p style="color:#374151;margin-bottom:24px;">홍보지 문구와 검색했을 때 보이는 정보가 잘 이어지는지<br>솔직하게 말씀드리겠습니다.</p>
  <a href="/#contact" style="display:inline-block;background:linear-gradient(135deg,#3182f6,#2563eb);color:#fff;padding:16px 40px;border-radius:10px;font-weight:700;text-decoration:none;font-size:1.05rem;">📋 무료 상담 신청하기 →</a>
  <p style="font-size:0.85rem;color:#6b7280;margin-top:16px;">신청하신다고 꼭 진행하셔야 하는 건 아닙니다. 궁금한 점만 물어보셔도 됩니다.</p>
</div>

<p style="font-size:0.85rem;color:#6b7280;line-height:1.8;">참고: 노인장기요양보험법 제35조·제40조·제67조, 같은 법 시행령(재가급여 본인부담 15%), 시행규칙 제14조(비급여 항목), 법제처 생활법령 "광고물 등의 표시·설치가 금지되는 지역, 장소 및 물건". 2026년 12월 확인 기준입니다. 보호자의 속마음과 문구는 이해를 돕기 위한 예시입니다.</p>
    `
  }))
})

app.get('/column/nursing-home-promotion-methods', (c) => {
  return c.html(getColumnPageHTML({
    slug: 'nursing-home-promotion-methods',
    id: 27,
    title: '요양원 홍보방법, 보호자가 망설이는 이유부터 풀어야 합니다',
    description: '요양원 홍보방법을 보호자의 마음에서 풀었습니다. 보호자의 5가지 속마음, 요양원을 비교하는 6가지 기준, 망설이는 말에 답하는 방법, 바로 쓰는 요양원 홍보 문구, 방문 상담으로 잇는 순서까지 정리했습니다.',
    category: '원장님 실무 Q&A',
    date: '2026.12.29',
    keywords: ['요양원 홍보방법', '요양원 홍보', '요양원 홍보 문구', '요양원 마케팅', '요양원 선택 기준', '요양원 입소 상담', '요양원 비용', '케어넥 마케팅'],
    content: `
<p style="font-size:1.1rem; color:#374151; line-height:1.9; margin-bottom:24px;">
  <strong>"문의는 오는데 둘러보고 가신 뒤에는 연락이 없어요."</strong><br>
  <strong>"시설도 좋고 직원들도 열심인데, 왜 빈자리가 안 찰까요?"</strong><br>
  <strong>"보호자가 비싸다고 하시면 뭐라고 말씀드려야 할지 모르겠어요."</strong>
</p>
<p>원장님, 솔직하게 말씀드리겠습니다. 요양원 홍보가 어려운 이유는 알릴 곳이 부족해서만은 아닙니다. 보호자는 요양원을 알게 된 뒤에도 <strong>한참을 망설입니다.</strong> 부모님을 모실 곳을 정하는 일이라 미안함과 걱정이 함께 오기 때문입니다. 그 마음에 답하지 않으면 홍보를 늘려도 문의에서 멈춥니다. 이 글에서는 보호자의 속마음, 비교하는 기준, 망설이는 이유를 차례로 풀고, 그대로 쓸 수 있는 문구와 답변까지 드리겠습니다.</p>
<div style="background:#f0fdf4;border-left:4px solid #22c55e;padding:22px 26px;border-radius:12px;margin:28px 0;">
  <p style="font-weight:700;color:#15803d;margin:0 0 10px;">한 줄 답</p>
  <p style="margin:0;color:#14532d;line-height:1.9;">요양원 홍보방법의 핵심은 <strong>자랑을 늘리는 것이 아니라 걱정을 덜어 주는 것</strong>입니다. 보호자가 비교하는 6가지에 증거로 답하고, 홍보의 목표를 조회수가 아닌 <strong>방문 상담 약속</strong>으로 잡으세요.</p>
</div>

<!-- 케어넥 강점 박스 -->
<div style="background:linear-gradient(135deg,#eff6ff,#dbeafe);border-left:4px solid #3b82f6;padding:24px 28px;border-radius:12px;margin:32px 0;">
  <p style="font-weight:700;color:#1d4ed8;margin-bottom:12px;">🏆 케어넥 마케팅이 방문요양 홍보에 강한 이유</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:2;">
    <li>✔ <strong>요양보호사 교육원 직접 운영</strong> → 업계 현장을 아는 마케터</li>
    <li>✔ <strong>마케팅 14년 실전 경력</strong> → 검증된 노하우</li>
    <li>✔ <strong>실증 성과</strong>: 오픈 6개월 만에 수급자 70명 돌파, 2호점 확장 실적</li>
  </ul>
</div>
<hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">
<h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">1. 보호자의 마음속에서는 무슨 일이 일어나나요?</h2>
<p>보호자는 시설을 비교하기 전에 먼저 마음과 싸웁니다. 요양원을 알아볼 때 움직이는 <strong>다섯 가지 본능</strong>을 알면, 홍보에서 무엇을 먼저 말해야 할지 보입니다.</p>
<div style="margin:24px 0;">
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">💔 죄책감을 덜고 싶은 마음</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:1.9;color:#374151;"><li style="margin-bottom:6px;"><strong>속마음</strong><br>"내가 부모님을 버리는 건 아닐까?"</li><li style="margin-bottom:6px;"><strong>보여 줄 것</strong><br>입소한 뒤에도 가족이 함께하는 방법입니다. 면회 방법, 소식을 전하는 방법, 가족이 함께하는 날을 알려 주세요.</li></ul>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">🛡️ 위험을 피하고 싶은 마음</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:1.9;color:#374151;"><li style="margin-bottom:6px;"><strong>속마음</strong><br>"다치시거나 방치되면 어떡하지?"</li><li style="margin-bottom:6px;"><strong>보여 줄 것</strong><br>밤에는 누가 돌보는지, 넘어지지 않게 무엇을 하는지, 응급 상황에는 어떤 순서로 움직이는지입니다.</li></ul>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">🔎 후회하고 싶지 않은 마음</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:1.9;color:#374151;"><li style="margin-bottom:6px;"><strong>속마음</strong><br>"잘못 고르면 다 내 책임이야."</li><li style="margin-bottom:6px;"><strong>보여 줄 것</strong><br>보호자가 직접 확인할 수 있는 정보입니다. 평가 결과, 비용표, 식단표가 "믿어 주세요"라는 말보다 힘이 셉니다.</li></ul>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">👨‍👩‍👧 가족에게 인정받고 싶은 마음</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:1.9;color:#374151;"><li style="margin-bottom:6px;"><strong>속마음</strong><br>"형제들이 뭐라고 하지 않을까?"</li><li style="margin-bottom:6px;"><strong>보여 줄 것</strong><br>형제자매에게 그대로 전달할 수 있는 한 장짜리 안내입니다. 결정하는 사람의 짐을 덜어 줍니다.</li></ul>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">🌿 이제는 쉬고 싶은 마음</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:1.9;color:#374151;"><li style="margin-bottom:6px;"><strong>속마음</strong><br>"힘들다고 말하면 나쁜 자식 같아."</li><li style="margin-bottom:6px;"><strong>보여 줄 것</strong><br>"그동안 많이 힘드셨지요?"라는 말입니다. 알아주는 한마디가 있어야 다음 이야기를 꺼냅니다.</li></ul>
</div>
</div>
<p>다만 이 마음을 <strong>이용하면 안 됩니다.</strong> "집에서 모시다 큰일 납니다"처럼 불안을 키우거나 "오늘 안 하시면 자리가 없습니다"라고 재촉하는 홍보는 당장 전화를 받을 수는 있어도 믿음을 잃습니다.</p>
<hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">
<h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">2. 보호자는 무엇을 가장 고민하고 비교하나요?</h2>
<p>보호자가 "요양원 선택 기준"을 검색하며 견주어 보는 것은 크게 여섯 가지입니다. 항목마다 <strong>질문, 넣을 답, 보여 줄 증거</strong>를 준비하세요.</p>
<div style="margin:24px 0;">
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">1) 비용</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:1.9;color:#374151;"><li style="margin-bottom:6px;"><strong>보호자의 질문</strong><br>"한 달에 모두 얼마가 드나요?"</li><li style="margin-bottom:6px;"><strong>홍보에 넣을 답</strong><br>본인부담금과 따로 내는 비용을 <strong>합친 예상 금액</strong>을 알려 줍니다. 시설급여의 본인부담은 일반적으로 급여비용의 20%이고, 식사재료비, 이·미용비, 원해서 쓰는 1~2인실 추가 비용은 별도입니다.</li><li style="margin-bottom:6px;"><strong>보여 줄 증거</strong><br>등급별 한 달 예상 비용표</li></ul>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">2) 집과의 거리</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:1.9;color:#374151;"><li style="margin-bottom:6px;"><strong>보호자의 질문</strong><br>"자주 찾아뵐 수 있을까요?"</li><li style="margin-bottom:6px;"><strong>홍보에 넣을 답</strong><br>가까운 동네에서 오는 시간, 주차, 버스 정류장을 알려 줍니다.</li><li style="margin-bottom:6px;"><strong>보여 줄 증거</strong><br>찾아오는 길 사진과 약도</li></ul>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">3) 직원과 돌봄</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:1.9;color:#374151;"><li style="margin-bottom:6px;"><strong>보호자의 질문</strong><br>"누가, 어떻게 돌봐 주나요?"</li><li style="margin-bottom:6px;"><strong>홍보에 넣을 답</strong><br>낮과 밤의 근무 방식, 간호 인력, 어르신을 대하는 원칙을 설명합니다.</li><li style="margin-bottom:6px;"><strong>보여 줄 증거</strong><br>직원 소개와 하루 일과표</li></ul>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">4) 냄새와 청결</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:1.9;color:#374151;"><li style="margin-bottom:6px;"><strong>보호자의 질문</strong><br>"가 보면 냄새가 나지 않을까요?"</li><li style="margin-bottom:6px;"><strong>홍보에 넣을 답</strong><br>청소와 환기, 기저귀 교체, 목욕을 언제 어떻게 하는지 알려 줍니다.</li><li style="margin-bottom:6px;"><strong>보여 줄 증거</strong><br>꾸미지 않은 화장실과 침실 사진, 직접 방문</li></ul>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">5) 식사</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:1.9;color:#374151;"><li style="margin-bottom:6px;"><strong>보호자의 질문</strong><br>"씹기 힘드신데 드실 수 있을까요?"</li><li style="margin-bottom:6px;"><strong>홍보에 넣을 답</strong><br>죽이나 잘게 다진 식사처럼 어르신 상태에 맞춰 드리는 방법을 알려 줍니다.</li><li style="margin-bottom:6px;"><strong>보여 줄 증거</strong><br>이번 주 식단표와 실제 식사 사진</li></ul>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">6) 면회와 연락</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:1.9;color:#374151;"><li style="margin-bottom:6px;"><strong>보호자의 질문</strong><br>"잘 지내시는지 어떻게 알 수 있나요?"</li><li style="margin-bottom:6px;"><strong>홍보에 넣을 답</strong><br>면회 시간과 예약 방법, 소식을 전하는 횟수와 방법을 정해서 알려 줍니다.</li><li style="margin-bottom:6px;"><strong>보여 줄 증거</strong><br>실제로 보내는 소식의 예시 (어르신 정보는 가리고)</li></ul>
</div>
</div>
<p>여섯 가지를 모두 1등으로 만들 필요는 없습니다. 비용이 조금 높다면 이유를 설명하고, 위치가 멀다면 소식을 더 자주 전하면 됩니다. <strong>약한 부분을 숨기지 않고 먼저 말하는 요양원</strong>이 오히려 믿음을 줍니다.</p>
<hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">
<h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">3. 망설이는 이유, 어떻게 풀어 드려야 하나요?</h2>
<p>보호자가 망설이는 말에는 <strong>속뜻</strong>이 있습니다. 이기려고 답하지 말고, <strong>공감 → 사실 → 다음 한 걸음</strong> 순서로 답해 보세요.</p>
<div style="margin:24px 0;">
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">💬 "아직은 집에서 모실 수 있을 것 같아요"</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:1.9;color:#374151;"><li style="margin-bottom:6px;"><strong>속뜻</strong><br>미안함이 크고, 지금이 맞는 때인지 모르겠다는 뜻입니다.</li><li style="margin-bottom:6px;"><strong>이렇게 답해 보세요</strong><br>"집에서 모실 수 있으면 그것도 좋은 방법입니다. 방문요양이나 주간보호를 먼저 이용하셔도 됩니다. 밤에 자주 깨시거나 혼자 계실 때 위험한 일이 있었다면 그때 다시 상의해 보세요."</li></ul>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">💬 "부모님이 절대 안 가신대요"</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:1.9;color:#374151;"><li style="margin-bottom:6px;"><strong>속뜻</strong><br>부모님을 억지로 보내는 사람이 되고 싶지 않다는 뜻입니다.</li><li style="margin-bottom:6px;"><strong>이렇게 답해 보세요</strong><br>"싫다고 하시는 게 당연합니다. 결정하지 마시고 어르신과 함께 한번 구경만 오셔도 됩니다. 무엇이 가장 걱정되시는지 직접 여쭤보고 싶습니다."</li></ul>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">💬 "생각보다 비싸네요"</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:1.9;color:#374151;"><li style="margin-bottom:6px;"><strong>속뜻</strong><br>무엇에 쓰이는 돈인지 모르거나, 매달 감당할 수 있을지 걱정된다는 뜻입니다.</li><li style="margin-bottom:6px;"><strong>이렇게 답해 보세요</strong><br>"부담되실 수 있습니다. 금액을 항목별로 나눠 보여 드릴게요. 본인부담금을 줄여 주는 감경 대상이신지도 공단에 확인해 보시면 좋겠습니다."</li></ul>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">💬 "뉴스를 보면 불안해요"</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:1.9;color:#374151;"><li style="margin-bottom:6px;"><strong>속뜻</strong><br>우리 부모님도 그런 일을 겪을까 무섭다는 뜻입니다.</li><li style="margin-bottom:6px;"><strong>이렇게 답해 보세요</strong><br>"걱정하시는 게 당연합니다. 저희 CCTV가 어디에 있는지, 보호자가 영상을 확인하려면 어떻게 하는지 보여 드리겠습니다. 공단 홈페이지에서 평가 결과도 직접 찾아보세요."</li></ul>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">💬 "형제들과 상의해 볼게요"</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:1.9;color:#374151;"><li style="margin-bottom:6px;"><strong>속뜻</strong><br>혼자 결정했다가 원망을 듣고 싶지 않다는 뜻입니다.</li><li style="margin-bottom:6px;"><strong>이렇게 답해 보세요</strong><br>"함께 정하시는 게 좋습니다. 가족분들이 같이 보실 수 있게 비용과 시설 안내를 한 장으로 보내 드릴까요?"</li></ul>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">💬 "다른 곳도 더 보고 올게요"</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:1.9;color:#374151;"><li style="margin-bottom:6px;"><strong>속뜻</strong><br>비교할 기준이 아직 없다는 뜻입니다.</li><li style="margin-bottom:6px;"><strong>이렇게 답해 보세요</strong><br>"꼭 두세 곳은 보시길 권합니다. 어디를 가시든 확인하면 좋은 점을 정리해 드릴게요. 보시고 궁금한 점이 있으면 편하게 연락 주세요."</li></ul>
</div>
</div>
<p>답변은 <strong>실제로 하고 있는 것만</strong> 말해야 합니다. 요양원은 법에 정한 예외가 아니면 CCTV를 설치해야 하고, 보호자는 어르신의 안전을 확인하려는 목적으로 정해진 절차에 따라 영상을 보여 달라고 할 수 있습니다. 상담하는 직원 모두가 이 절차를 같은 말로 설명할 수 있게 준비해 두세요.</p>
<hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">
<h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">4. 바로 쓰는 요양원 홍보 문구는 어떻게 만드나요?</h2>
<p>좋은 문구는 위의 고민 하나에 <strong>확인할 수 있는 사실</strong>로 답합니다. 빈칸은 우리 요양원의 실제 내용으로 채우세요.</p>
<div style="margin:24px 0;">
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">돌봄</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:1.9;color:#374151;"><li style="margin-bottom:6px;"><strong>😐 고치기 전</strong><br>"가족처럼 정성껏 모십니다"</li><li style="margin-bottom:6px;"><strong>😊 고친 뒤</strong><br>"밤에도 직원 ○명이 어르신 곁을 지킵니다"</li></ul>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">식사</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:1.9;color:#374151;"><li style="margin-bottom:6px;"><strong>😐 고치기 전</strong><br>"맛있고 건강한 식사 제공"</li><li style="margin-bottom:6px;"><strong>😊 고친 뒤</strong><br>"씹기 힘드신 분께는 반찬을 따로 다져 드립니다. 이번 주 식단표를 확인해 보세요"</li></ul>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">소식</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:1.9;color:#374151;"><li style="margin-bottom:6px;"><strong>😐 고치기 전</strong><br>"보호자와 소통하는 요양원"</li><li style="margin-bottom:6px;"><strong>😊 고친 뒤</strong><br>"매주 ○요일, 어르신이 지내시는 모습을 문자로 알려 드립니다"</li></ul>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">비용</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:1.9;color:#374151;"><li style="margin-bottom:6px;"><strong>😐 고치기 전</strong><br>"합리적인 비용"</li><li style="margin-bottom:6px;"><strong>😊 고친 뒤</strong><br>"한 달에 내실 금액을 등급별로 미리 알려 드립니다"</li></ul>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">방문</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:1.9;color:#374151;"><li style="margin-bottom:6px;"><strong>😐 고치기 전</strong><br>"언제든 문의 주세요"</li><li style="margin-bottom:6px;"><strong>😊 고친 뒤</strong><br>"결정하지 않으셔도 됩니다. 20분만 둘러보고 가세요"</li></ul>
</div>
</div>
<div style="border:1px solid #fecaca;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#fef2f2;">
  <p style="font-weight:700;color:#b91c1c;margin:0 0 8px;">❌ 쓰면 안 되는 문구</p>
  <ul style="padding-left:18px;margin:0;line-height:2;color:#374151;"><li>"본인부담금을 깎아 드립니다", "면제해 드립니다"</li><li>"입소하시면 선물이나 상품권을 드립니다"</li><li>"치매가 좋아집니다", "사고가 절대 없습니다"</li><li>"지역 1위", "최고의 요양원"처럼 근거를 보여 줄 수 없는 말</li></ul>
</div>
<p>앞의 두 가지는 말이 지나친 정도가 아니라 <strong>노인장기요양보험법 제35조가 금지하는 행위</strong>가 될 수 있습니다. 자세한 내용은 <a href="/column/home-care-promotion-strategy" style="color:#2563eb;font-weight:600;">해도 되는 모집과 하면 안 되는 모집</a>에 정리해 두었습니다.</p>
<hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">
<h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">5. 이 답들을 어디에 올려야 하나요?</h2>
<p>같은 답이라도 보호자가 <strong>어느 단계에 있는지</strong>에 따라 보여 줄 곳이 다릅니다.</p>
<div style="margin:24px 0;">
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">📍 네이버 플레이스: 처음 찾는 분께</p>
  <p style="margin:0;color:#374151;line-height:1.9;">전화번호, 면회 시간, 주차, 실제 시설 사진을 넣습니다. 정리하는 순서는 <a href="/column/home-care-naver-place-guide" style="color:#2563eb;font-weight:600;">플레이스 가이드</a>를 참고하세요. 방문요양 기준으로 썼지만 기본은 같습니다.</p>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">📝 블로그: 고민하며 비교하는 분께</p>
  <p style="margin:0;color:#374151;line-height:1.9;">"요양원 비용", "부모님이 요양원을 싫어하실 때"처럼 질문 하나에 글 하나로 답합니다. 위의 여섯 가지 비교 항목이 그대로 글감이 됩니다.</p>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">🎬 짧은 영상: 직접 보고 싶은 분께</p>
  <p style="margin:0;color:#374151;line-height:1.9;">현관부터 침실, 화장실, 식당까지 걸어가며 보여 줍니다. 말할 내용은 <a href="/column/youtube-shorts-strategy" style="color:#2563eb;font-weight:600;">요양원 홍보 영상 대본 5가지</a>에서 골라 쓰세요.</p>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">📄 한 장 안내: 가족과 상의하는 분께</p>
  <p style="margin:0;color:#374151;line-height:1.9;">비용, 면회, 위치, 평가 결과를 한 장에 담아 문자로 보냅니다. 형제들이 함께 보는 자료입니다.</p>
</div>
</div>
<hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">
<h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">6. 문의를 방문 상담으로 이으려면 어떻게 하나요?</h2>
<p>보호자가 직접 와서 보면 글과 사진으로 풀리지 않던 걱정이 많이 풀립니다. 전화에서는 <strong>계약이 아니라 방문 날짜</strong>를 정하는 데 집중하세요.</p>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">📋 방문하신 날 보여 드릴 순서</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:2.1;color:#374151;">
    <li>☐ 먼저 앉아서 <strong>어르신 이야기</strong>를 듣습니다. 시설 자랑은 그다음입니다.</li>
    <li>☐ 가장 걱정된다고 하신 곳부터 보여 드립니다.</li>
    <li>☐ 화장실, 침실, 식당을 숨김없이 보여 드립니다.</li>
    <li>☐ 다른 어르신의 얼굴과 사생활이 드러나지 않게 살핍니다.</li>
    <li>☐ 비용을 종이에 적어 항목별로 설명합니다.</li>
    <li>☐ 장기요양등급과 시설 입소가 가능한지 함께 확인합니다.</li>
    <li>☐ 그 자리에서 결정을 재촉하지 않습니다.</li>
  </ul>
</div>
<div style="border:1px solid #bbf7d0;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#f0fdf4;">
  <p style="font-weight:700;color:#15803d;margin:0 0 8px;">📱 다녀가신 다음 날 보내는 문자</p>
  <p style="margin:0;color:#374151;line-height:1.9;">"어제 와 주셔서 감사합니다. ○○요양원 ○○○입니다. 어머님이 밤에 자주 깨신다고 하셔서 야간 돌봄 내용을 따로 적어 보냅니다. 가족분들과 천천히 상의하시고, 궁금한 점은 편하게 물어보세요."</p>
</div>
<p>보호자가 <strong>걱정했던 것 하나</strong>를 기억해 답하는 문자가, 모두에게 똑같이 보내는 안내보다 마음에 남습니다. 답이 없으면 한 번 더 안부를 여쭙고, 그 뒤에는 기다려 주세요.</p>
<p>그리고 문의 수, 방문 수, 입소 수를 매달 적어 보세요. 문의는 많은데 방문이 적으면 전화 안내를, 방문은 많은데 입소가 적으면 <strong>비용 설명이나 시설에서 받은 인상</strong>을 먼저 살펴야 합니다.</p>
<hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">
<h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">마무리: 잘 알리는 요양원보다 걱정을 덜어 주는 요양원이 선택받습니다</h2>
<p>오늘 말씀드린 핵심을 정리하면 이렇습니다.</p>
<ul style="padding-left:20px;line-height:2.4;margin:20px 0;"><li>✅ 보호자의 <strong>죄책감, 불안, 후회에 대한 두려움</strong>을 먼저 알아줍니다.</li><li>✅ 비용, 거리, 돌봄, 청결, 식사, 면회 <strong>6가지에 증거로</strong> 답합니다.</li><li>✅ 망설이는 말에는 <strong>공감 → 사실 → 다음 한 걸음</strong> 순서로 답합니다.</li><li>✅ 홍보 문구는 자랑 대신 <strong>확인할 수 있는 사실</strong>로 씁니다.</li><li>✅ 홍보의 목표는 조회수가 아니라 <strong>방문 상담 약속</strong>입니다.</li><li>✅ 불안을 키우거나 <strong>결정을 재촉하지 않습니다.</strong></li></ul>
<p>보호자가 검색했을 때 우리 요양원이 어떻게 보이는지 궁금하시다면 <a href="/diagnosis" style="color:#2563eb;font-weight:600;">3분 온라인 자가진단</a>으로 먼저 확인해 보세요.</p>
<!-- 최종 CTA -->
<div style="background:#ffffff;border:2px solid #2563eb;padding:32px;border-radius:14px;margin:40px 0;text-align:center;color:#1e3a8a;">
  <p style="font-size:1.2rem;font-weight:700;margin-bottom:10px;">보호자가 우리 요양원 앞에서 망설이는 이유, 함께 찾아 드립니다</p>
  <p style="color:#374151;margin-bottom:24px;">지금 쓰고 계신 홍보 문구와 온라인 정보를 보고<br>먼저 고칠 부분을 솔직하게 말씀드리겠습니다.</p>
  <a href="/#contact" style="display:inline-block;background:linear-gradient(135deg,#3182f6,#2563eb);color:#fff;padding:16px 40px;border-radius:10px;font-weight:700;text-decoration:none;font-size:1.05rem;">📋 무료 상담 신청하기 →</a>
  <p style="font-size:0.85rem;color:#6b7280;margin-top:16px;">신청하신다고 꼭 진행하셔야 하는 건 아닙니다. 궁금한 점만 물어보셔도 됩니다.</p>
</div>

<p style="font-size:0.85rem;color:#6b7280;line-height:1.8;">참고: 노인장기요양보험법 제33조의2·제33조의3(CCTV 설치와 영상 열람), 제35조, 제40조, 제54조(평가 결과 공표), 같은 법 시행령(시설급여 본인부담 20%), 시행규칙 제14조(비급여 항목). 2026년 12월 확인 기준입니다. 보호자의 속마음과 답변은 이해를 돕기 위한 예시입니다.</p>
    `
  }))
})

app.get('/column/home-care-promotion-methods', (c) => {
  return c.html(getColumnPageHTML({
    slug: 'home-care-promotion-methods',
    id: 26,
    title: '방문요양 홍보방법 8가지 비교, 우리 센터에 맞는 것은?',
    description: '방문요양 홍보방법 8가지를 비용, 드는 시간, 맞는 센터로 비교했습니다. 네이버 플레이스·블로그·검색광고·당근·전단지·기관 방문·인스타그램·입소문 중 우리 센터에 맞는 조합과 법으로 금지된 홍보방법까지 정리했습니다.',
    category: '원장님 실무 Q&A',
    date: '2026.12.23',
    keywords: ['방문요양 홍보방법', '방문요양 홍보', '방문요양 마케팅', '방문요양센터 홍보', '방문요양 수급자 모집', '방문요양 전단지', '방문요양 당근', '방문요양 인스타그램', '케어넥 마케팅'],
    content: `
<p style="font-size:1.1rem; color:#374151; line-height:1.9; margin-bottom:24px;">
  <strong>"홍보방법은 많다는데, 우리 센터에는 뭐가 맞을까요?"</strong><br>
  <strong>"전단지도 돌려 봤는데 연락이 거의 없어요."</strong><br>
  <strong>"요즘은 인스타그램도 해야 한다던데, 꼭 해야 하나요?"</strong>
</p>
<p>원장님, 방문요양 홍보방법을 찾아보면 할 일이 끝없이 나옵니다. 솔직하게 말씀드리겠습니다. <strong>전부 하실 필요는 없습니다.</strong> 방법마다 비용과 드는 시간, 잘 맞는 센터가 다르기 때문입니다. 이 글에서는 대표적인 홍보방법 8가지를 같은 기준으로 비교하고, 우리 센터에 맞는 조합을 고르는 법까지 정리해 드리겠습니다.</p>
<div style="background:#f0fdf4;border-left:4px solid #22c55e;padding:22px 26px;border-radius:12px;margin:28px 0;">
  <p style="font-weight:700;color:#15803d;margin:0 0 10px;">한 줄 답</p>
  <p style="margin:0;color:#14532d;line-height:1.9;">방문요양 홍보는 <strong>네이버 플레이스를 기본</strong>으로 갖추고, 센터의 예산과 시간에 맞는 방법을 <strong>한두 가지만 더하는 것</strong>이 좋습니다. 어떤 방법으로 센터를 알게 되든, 보호자는 전화하기 전에 센터 이름을 검색해 볼 수 있기 때문입니다.</p>
</div>

<!-- 케어넥 강점 박스 -->
<div style="background:linear-gradient(135deg,#eff6ff,#dbeafe);border-left:4px solid #3b82f6;padding:24px 28px;border-radius:12px;margin:32px 0;">
  <p style="font-weight:700;color:#1d4ed8;margin-bottom:12px;">🏆 케어넥 마케팅이 방문요양 홍보에 강한 이유</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:2;">
    <li>✔ <strong>요양보호사 교육원 직접 운영</strong> → 업계 현장을 아는 마케터</li>
    <li>✔ <strong>마케팅 14년 실전 경력</strong> → 검증된 노하우</li>
    <li>✔ <strong>실증 성과</strong>: 오픈 6개월 만에 수급자 70명 돌파, 2호점 확장 실적</li>
  </ul>
</div>
<hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">
<h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">1. 방문요양 홍보방법에는 무엇이 있나요?</h2>
<p>방문요양 홍보방법은 크게 세 가지로 나뉩니다. <strong>검색해서 찾아오게 하는 방법, 동네에 알리는 방법, 믿음을 쌓는 방법</strong>입니다.</p>
<h3 style="font-size:1.15rem;font-weight:700;color:#1e3a8a;margin:32px 0 14px;">🔍 검색해서 찾아오게 하는 방법</h3>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">① 네이버 플레이스</p>
  <ul style="list-style:none;padding:0;margin:0 0 10px;line-height:1.9;color:#374151;">
    <li><strong>비용</strong>: 무료로 등록</li>
    <li><strong>드는 시간</strong>: 처음 정리할 때 집중, 이후 가끔 관리</li>
    <li><strong>맞는 센터</strong>: 모든 센터</li>
  </ul>
  <p style="margin:0;color:#374151;line-height:1.9;">지도와 검색 결과에 센터의 전화번호, 위치, 사진을 보여 주는 곳입니다. 다른 홍보를 보고 온 보호자도 확인할 수 있으니 가장 먼저 갖춥니다. <a href="/column/home-care-naver-place-guide" style="color:#2563eb;font-weight:600;">네이버 플레이스 가이드 보기</a></p>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">② 블로그</p>
  <ul style="list-style:none;padding:0;margin:0 0 10px;line-height:1.9;color:#374151;">
    <li><strong>비용</strong>: 직접 쓰면 무료, 맡기면 대행비</li>
    <li><strong>드는 시간</strong>: 꾸준히 필요</li>
    <li><strong>맞는 센터</strong>: 보호자에게 설명할 이야기가 많은 센터</li>
  </ul>
  <p style="margin:0;color:#374151;line-height:1.9;">등급 신청이나 비용처럼 보호자가 궁금해하는 질문에 미리 답하는 방법입니다. 바로 결과가 나오기보다 글이 쌓이면서 힘이 생깁니다. <a href="/column/home-care-blog-topic-guide" style="color:#2563eb;font-weight:600;">블로그 주제 가이드 보기</a></p>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">③ 네이버 검색광고</p>
  <ul style="list-style:none;padding:0;margin:0 0 10px;line-height:1.9;color:#374151;">
    <li><strong>비용</strong>: 예산에 따라 다름</li>
    <li><strong>드는 시간</strong>: 시작할 때 설정, 이후 꾸준히 점검</li>
    <li><strong>맞는 센터</strong>: 플레이스를 정리했고 문의가 급한 센터</li>
  </ul>
  <p style="margin:0;color:#374151;line-height:1.9;">지금 센터를 찾고 있는 보호자에게 보일 수 있습니다. 대신 광고를 멈추면 노출도 함께 멈춥니다. <a href="/column/home-care-naver-ads-guide" style="color:#2563eb;font-weight:600;">네이버 광고 가이드 보기</a></p>
</div>
<h3 style="font-size:1.15rem;font-weight:700;color:#1e3a8a;margin:32px 0 14px;">🏘️ 동네에 알리는 방법</h3>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">④ 당근</p>
  <ul style="list-style:none;padding:0;margin:0 0 10px;line-height:1.9;color:#374151;">
    <li><strong>비용</strong>: 비즈프로필은 무료, 광고는 예산에 따라 다름</li>
    <li><strong>드는 시간</strong>: 소식을 올릴 시간 조금씩</li>
    <li><strong>맞는 센터</strong>: 서비스 지역이 뚜렷한 센터</li>
  </ul>
  <p style="margin:0;color:#374151;line-height:1.9;">동네 이웃에게 센터 소식을 전하기 좋습니다. 검색해서 찾아온 사람보다 당장 필요하지 않은 이웃이 많을 수 있으니, 이름을 알리는 용도로 생각하시면 좋습니다.</p>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">⑤ 전단지·현수막</p>
  <ul style="list-style:none;padding:0;margin:0 0 10px;line-height:1.9;color:#374151;">
    <li><strong>비용</strong>: 제작비와 배포비</li>
    <li><strong>드는 시간</strong>: 한 번에 몰아서</li>
    <li><strong>맞는 센터</strong>: 특정 아파트나 동네를 집중해서 알리려는 센터</li>
  </ul>
  <p style="margin:0;color:#374151;line-height:1.9;">온라인을 잘 쓰지 않는 어르신께도 닿을 수 있습니다. 현수막은 관할 지자체에 신고한 뒤 지정된 게시 시설에 걸어야 하니, 걸기 전에 구청이나 시청에 절차를 확인하세요. <a href="/column/flyer-vs-online-marketing" style="color:#2563eb;font-weight:600;">전단지와 온라인 홍보 비교 보기</a></p>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">⑥ 지역 기관 방문</p>
  <ul style="list-style:none;padding:0;margin:0 0 10px;line-height:1.9;color:#374151;">
    <li><strong>비용</strong>: 인쇄물 비용 정도</li>
    <li><strong>드는 시간</strong>: 원장님이 직접 뛰는 시간이 많이 필요</li>
    <li><strong>맞는 센터</strong>: 사람 만나는 일이 편한 원장님</li>
  </ul>
  <p style="margin:0;color:#374151;line-height:1.9;">복지관, 경로당, 병원처럼 어르신과 보호자가 오가는 곳에 센터를 소개하는 방법입니다. 방문 전에 연락해 안내물을 두어도 되는지 먼저 여쭤보세요. 한 번보다 꾸준히 인사드리는 것이 중요합니다.</p>
</div>
<h3 style="font-size:1.15rem;font-weight:700;color:#1e3a8a;margin:32px 0 14px;">🤝 믿음을 쌓는 방법</h3>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">⑦ 인스타그램·유튜브</p>
  <ul style="list-style:none;padding:0;margin:0 0 10px;line-height:1.9;color:#374151;">
    <li><strong>비용</strong>: 직접 하면 무료, 맡기면 제작비</li>
    <li><strong>드는 시간</strong>: 사진·영상 만들 시간이 꾸준히 필요</li>
    <li><strong>맞는 센터</strong>: 촬영과 편집을 맡을 사람이 있는 센터</li>
  </ul>
  <p style="margin:0;color:#374151;line-height:1.9;">센터 분위기와 직원들의 모습을 보여 주기 좋습니다. 자세한 판단 기준은 바로 아래 2번에서 설명해 드립니다.</p>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">⑧ 이용자 가족의 추천(입소문)</p>
  <ul style="list-style:none;padding:0;margin:0 0 10px;line-height:1.9;color:#374151;">
    <li><strong>비용</strong>: 무료</li>
    <li><strong>드는 시간</strong>: 평소 서비스에 들이는 정성</li>
    <li><strong>맞는 센터</strong>: 이미 이용자가 있는 센터</li>
  </ul>
  <p style="margin:0;color:#374151;line-height:1.9;">가족이 먼저 겪어 보고 권하는 만큼 믿음이 큽니다. 다만 언제 올지 계획하기 어려워, 이것 하나에만 기대면 새 문의가 들쑥날쑥할 수 있습니다.</p>
</div>
<hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">
<h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">2. 인스타그램이나 유튜브도 꼭 해야 하나요?</h2>
<p><strong>꼭 해야 하는 것은 아닙니다.</strong> 부모님을 돌볼 사람이 급하게 필요한 보호자는 인스타그램을 둘러보기보다 "○○동 방문요양"을 검색할 가능성이 높습니다. 그래서 SNS는 새 문의를 바로 만드는 곳보다는, <strong>센터를 알게 된 보호자에게 분위기와 믿음을 보여 주는 곳</strong>으로 보시는 게 좋습니다.</p>
<div style="margin:24px 0;"><div style="border:1px solid #bbf7d0;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#f0fdf4;">
  <p style="font-weight:700;color:#15803d;margin:0 0 8px;">👍 이런 센터라면 해 볼 만합니다</p>
  <ul style="padding-left:18px;margin:0;line-height:2;color:#374151;"><li>플레이스와 블로그가 이미 정리돼 있다.</li><li>사진이나 짧은 영상을 꾸준히 만들 사람이 있다.</li><li>직원 교육, 센터 행사처럼 보여 줄 장면이 자주 있다.</li></ul>
</div>
<div style="border:1px solid #fde68a;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#fffbeb;">
  <p style="font-weight:700;color:#b45309;margin:0 0 8px;">✋ 이런 센터라면 나중에 하셔도 됩니다</p>
  <ul style="padding-left:18px;margin:0;line-height:2;color:#374151;"><li>플레이스에 사진이나 소개 글이 아직 비어 있다.</li><li>원장님 혼자 모든 홍보를 맡고 있다.</li><li>이번 달 안에 새 문의가 꼭 필요하다.</li></ul>
</div>
</div>
<p>시작하신다면 어르신의 얼굴이나 이름, 집을 알아볼 수 있는 사진은 <strong>반드시 동의를 받고</strong> 올려야 합니다. 운영 방법은 <a href="/column/sns-branding-strategy" style="color:#2563eb;font-weight:600;">방문요양 인스타그램 게시물 아이디어 16가지</a>와 <a href="/column/youtube-shorts-strategy" style="color:#2563eb;font-weight:600;">바로 찍는 쇼츠 대본 5가지</a>에서 더 보실 수 있습니다.</p>
<hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">
<h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">3. 우리 센터에는 어떤 홍보방법 조합이 맞을까요?</h2>
<p>가장 가까운 상황 하나를 골라 보세요. 어느 경우든 <strong>플레이스는 기본</strong>입니다.</p>
<div style="margin:24px 0;"><div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">💰 홍보 예산이 거의 없다면</p>
  <p style="margin:0;color:#374151;line-height:1.9;"><strong>플레이스 + 블로그 직접 쓰기 + 지역 기관 방문</strong><br>돈 대신 시간을 쓰는 조합입니다. 당근 비즈프로필도 무료로 함께 만들어 둘 수 있습니다.</p>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">⏰ 홍보할 시간이 없다면</p>
  <p style="margin:0;color:#374151;line-height:1.9;"><strong>플레이스 + 블로그 대행</strong><br>글쓰기를 맡기고, 원장님은 사진과 현장 이야기만 건네는 조합입니다. 맡기기 전에 <a href="/column/home-care-blog-diy-vs-agency" style="color:#2563eb;font-weight:600;">대행 계약 전 꼭 물어볼 질문</a>을 확인하세요.</p>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">📞 당장 문의가 급하다면</p>
  <p style="margin:0;color:#374151;line-height:1.9;"><strong>플레이스 + 네이버 검색광고</strong><br>지금 찾고 있는 보호자에게 먼저 보이는 조합입니다. 한 달에 쓸 금액을 먼저 정해 두고, 실제로 서비스할 수 있는 동네에만 광고하세요.</p>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">🌱 이제 막 문을 연 센터라면</p>
  <p style="margin:0;color:#374151;line-height:1.9;">조합보다 <strong>순서</strong>가 먼저입니다. <a href="/column/new-home-care-center-marketing" style="color:#2563eb;font-weight:600;">오픈 초기 홍보 순서</a>에서 시기별로 할 일을 확인하세요.</p>
</div>
</div>
<hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">
<h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">4. 홍보 효과가 있는지는 어떻게 확인하나요?</h2>
<p>가장 쉬운 방법은 문의 전화를 받을 때 <strong>"저희 센터를 어디서 보셨어요?"</strong>라고 여쭤보는 것입니다. 그 답을 한곳에 적어 두면, 다음 달에 무엇을 계속하고 무엇을 멈출지 보입니다.</p>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">📋 문의가 올 때마다 적어 둘 4가지</p>
  <ul style="padding-left:18px;margin:0;line-height:2;color:#374151;"><li><strong>날짜</strong></li><li><strong>알게 된 곳</strong>: 네이버 검색, 블로그, 당근, 전단지, 가족 추천 등</li><li><strong>사는 동네</strong></li><li><strong>결과</strong>: 상담만, 방문 약속, 계약</li></ul>
</div>
<p>문의 수만 보지 말고 <strong>계약까지 이어진 곳</strong>을 함께 보세요. 전화는 많이 오는데 계약이 없는 방법보다, 전화가 적어도 계약으로 이어지는 방법이 우리 센터에 맞는 방법입니다. 다만 블로그처럼 쌓이는 데 시간이 걸리는 방법은 한 달 만에 판단하지 않는 것이 좋습니다.</p>
<hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">
<h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">5. 하면 안 되는 방문요양 홍보방법은 무엇인가요?</h2>
<p>급한 마음에 아래 방법을 쓰면 센터 지정이 취소될 수도 있습니다. <strong>노인장기요양보험법 제35조</strong>가 금지하는 내용입니다.</p>
<div style="margin:24px 0;"><div style="border:1px solid #fecaca;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#fef2f2;">
  <p style="font-weight:700;color:#b91c1c;margin:0 0 8px;">❌ 본인부담금을 깎아 주거나 받지 않겠다는 홍보</p>
  <p style="margin:0;color:#374151;line-height:1.9;">법에서 정한 감경 대상이 아닌데도 센터가 영리를 목적으로 본인부담금을 면제하거나 깎아 주는 것은 금지됩니다.</p>
</div>
<div style="border:1px solid #fecaca;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#fef2f2;">
  <p style="font-weight:700;color:#b91c1c;margin:0 0 8px;">❌ 상품권이나 선물로 수급자를 모으는 홍보</p>
  <p style="margin:0;color:#374151;line-height:1.9;">금전이나 물품, 그 밖의 이익을 주거나 약속하면서 수급자를 소개·알선·유인하는 행위는 금지됩니다.</p>
</div>
<div style="border:1px solid #fecaca;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#fef2f2;">
  <p style="font-weight:700;color:#b91c1c;margin:0 0 8px;">❌ 소개비를 주고 수급자를 넘겨받는 것</p>
  <p style="margin:0;color:#374151;line-height:1.9;">가족이 만족해서 스스로 권하는 입소문은 괜찮지만, <strong>대가를 주고받는 소개</strong>는 다릅니다. "한 분 소개하면 얼마" 같은 제안은 하지도, 받지도 마세요.</p>
</div>
</div>
<p>이를 어기면 2년 이하의 징역 또는 2천만 원 이하의 벌금에 처할 수 있고, 지정 취소나 업무정지로 이어질 수도 있습니다. 광고 문구 예시는 <a href="/column/home-care-naver-ads-guide" style="color:#2563eb;font-weight:600;">네이버 광고 가이드</a>에 정리해 두었습니다.</p>
<hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">
<h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">마무리: 많이 하는 센터보다 맞는 방법을 꾸준히 하는 센터가 남습니다</h2>
<p>오늘 말씀드린 핵심을 정리하면 이렇습니다.</p>
<ul style="padding-left:20px;line-height:2.4;margin:20px 0;"><li>✅ 방문요양 홍보방법은 <strong>검색, 동네, 믿음</strong> 세 갈래로 나뉩니다.</li><li>✅ <strong>네이버 플레이스</strong>는 어떤 센터든 기본으로 갖춥니다.</li><li>✅ 예산, 시간, 급한 정도에 따라 <strong>한두 가지만 더합니다.</strong></li><li>✅ 인스타그램·유튜브는 <strong>꾸준히 만들 사람이 있을 때</strong> 시작합니다.</li><li>✅ 문의마다 <strong>"어디서 보셨어요?"</strong>를 물어 기록합니다.</li><li>✅ 본인부담금 할인, 선물, 소개비로 <strong>수급자를 모으지 않습니다.</strong></li></ul>
<p>방문요양 마케팅의 시작은 새로운 방법을 찾는 것이 아니라, 지금 우리 센터에 빠진 것을 아는 것입니다. 무엇부터 채워야 할지 궁금하시다면 <a href="/diagnosis" style="color:#2563eb;font-weight:600;">3분 온라인 자가진단</a>으로 먼저 확인해 보세요.</p>
<!-- 최종 CTA -->
<div style="background:#ffffff;border:2px solid #2563eb;padding:32px;border-radius:14px;margin:40px 0;text-align:center;color:#1e3a8a;">
  <p style="font-size:1.2rem;font-weight:700;margin-bottom:10px;">우리 센터에 맞는 홍보방법, 함께 골라 드립니다</p>
  <p style="color:#374151;margin-bottom:24px;">예산과 상황을 듣고, 하지 않아도 될 것까지<br>솔직하게 말씀드리겠습니다.</p>
  <a href="/#contact" style="display:inline-block;background:linear-gradient(135deg,#3182f6,#2563eb);color:#fff;padding:16px 40px;border-radius:10px;font-weight:700;text-decoration:none;font-size:1.05rem;">📋 무료 상담 신청하기 →</a>
  <p style="font-size:0.85rem;color:#6b7280;margin-top:16px;">신청하신다고 꼭 진행하셔야 하는 건 아닙니다. 궁금한 점만 물어보셔도 됩니다.</p>
</div>

<p style="text-align:center;color:#6b7280;margin-top:16px;">우리 동네 어르신과 센터를 잇는 일, 케어넥 마케팅이 함께하겠습니다. 💙</p>
    `
  }))
})

app.get('/column/new-home-care-center-marketing', (c) => {
  return c.html(getColumnPageHTML({
    slug: 'new-home-care-center-marketing',
    id: 25,
    title: '방문요양센터 오픈 초기, 홍보는 무엇부터 해야 할까요?',
    description: '새로 문을 연 방문요양센터를 위해 오픈 전 준비, 첫 달, 2~3개월 차, 광고 시작 시기까지 홍보 순서를 정리했습니다. 네이버 플레이스·블로그·후기·광고를 어떤 순서로 쌓아야 하는지와 오픈 초기에 흔히 하는 실수도 함께 담았습니다.',
    category: '원장님 실무 Q&A',
    date: '2026.12.10',
    keywords: ['방문요양센터 오픈', '방문요양센터 창업 홍보', '방문요양 개업 홍보', '신규 방문요양센터 마케팅', '방문요양센터 홍보 순서', '방문요양 수급자 모집', '케어넥 마케팅'],
    content: `
      <p style="font-size:1.1rem; color:#374151; line-height:1.9; margin-bottom:24px;">
        <strong>"센터 지정은 받았는데, 수급자가 아직 한 명도 없어요."</strong><br>
        <strong>"플레이스, 블로그, 광고… 다 해야 한다는데 뭐부터 하죠?"</strong><br>
        <strong>"처음엔 지인 소개만으로 버틸 수 있을까요?"</strong>
      </p>

      <p>원장님, 방문요양센터를 새로 여셨다면 지금이 가장 막막한 시기일 겁니다. 서류와 인력 준비에 몇 달을 쏟았는데, 막상 문을 열면 전화가 오지 않습니다. 그래서 이것저것 한꺼번에 시작했다가 몇 달 뒤 모두 멈추는 경우가 많습니다. 솔직하게 말씀드리겠습니다. 오픈 초기 홍보는 <strong>많이 하는 것보다 순서대로 하는 것</strong>이 중요합니다.</p>

      <div style="background:#f0fdf4;border-left:4px solid #22c55e;padding:22px 26px;border-radius:12px;margin:28px 0;">
        <p style="font-weight:700;color:#15803d;margin:0 0 10px;">한 줄 답</p>
        <p style="margin:0;color:#14532d;line-height:1.9;">처음부터 한꺼번에 다 하면 지칩니다. <strong>보이는 곳(플레이스) → 믿을 근거(블로그·후기) → 알리는 곳(광고)</strong> 순서로 하나씩 쌓아 가세요.</p>
      </div>

      <!-- 케어넥 강점 박스 -->
      <div style="background:linear-gradient(135deg,#eff6ff,#dbeafe);border-left:4px solid #3b82f6;padding:24px 28px;border-radius:12px;margin:32px 0;">
        <p style="font-weight:700;color:#1d4ed8;margin-bottom:12px;">🏆 케어넥 마케팅이 방문요양 홍보에 강한 이유</p>
        <ul style="list-style:none;padding:0;margin:0;line-height:2;">
          <li>✔ <strong>요양보호사 교육원 직접 운영</strong> → 업계 현장을 아는 마케터</li>
          <li>✔ <strong>마케팅 14년 실전 경력</strong> → 검증된 노하우</li>
          <li>✔ <strong>실증 성과</strong>: 오픈 6개월 만에 수급자 70명 돌파, 2호점 확장 실적</li>
        </ul>
      </div>

      <hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">

      <h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">1. 오픈 전에는 무엇을 준비해 둬야 하나요?</h2>

      <p>홍보는 문을 연 뒤에 시작하지만, <strong>홍보에 쓸 재료</strong>는 미리 준비해 둘수록 좋습니다. 오픈하고 나면 정신이 없어 챙기기 어렵기 때문입니다.</p>

      <div style="border:1px solid #e5e7eb;border-radius:12px;padding:20px 24px;margin:24px 0;background:#ffffff;">
        <ul style="list-style:none;padding:0;margin:0;line-height:2.2;color:#374151;">
          <li>☐ <strong>센터 이름</strong>: 부르기 쉽고, 검색했을 때 다른 곳과 헷갈리지 않는지 확인합니다.</li>
          <li>☐ <strong>상담 전화번호와 상담 가능 시간</strong>: 모든 홍보에 똑같이 적을 번호 하나를 정합니다.</li>
          <li>☐ <strong>사진</strong>: 센터 외관, 상담실, 원장님과 직원 사진을 밝은 날 미리 찍어 둡니다.</li>
          <li>☐ <strong>서비스 지역</strong>: 요양보호사를 구할 수 있고 센터가 관리할 수 있는 동네를 정합니다.</li>
          <li>☐ <strong>센터 소개 한 문단</strong>: "왜 이 센터를 열었는지" 원장님의 말로 적어 둡니다.</li>
        </ul>
      </div>

      <div style="background:#fffbeb;border-left:4px solid #f59e0b;padding:20px 24px;border-radius:12px;margin:28px 0;">
        <p style="font-weight:700;color:#b45309;margin:0 0 8px;">지정 전에는 "준비"까지만</p>
        <p style="margin:0;color:#78350f;line-height:1.9;">장기요양급여는 장기요양기관으로 <strong>지정을 받은 뒤에</strong> 제공할 수 있습니다. 그래서 보호자에게 이용을 권하는 홍보는 <strong>지정을 받은 뒤에</strong> 시작하는 것이 안전합니다. 지정 전에는 이름, 사진, 소개 글 같은 재료만 준비해 두세요. 자세한 기준이 궁금하시면 관할 시·군·구청에 확인하시는 것이 가장 정확합니다.</p>
      </div>

      <hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">

      <h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">2. 오픈 첫 달에는 무엇부터 해야 하나요?</h2>

      <p>첫 달의 목표는 단 하나입니다. <strong>보호자가 센터 이름을 검색했을 때, 믿을 만한 정보가 나오게 하는 것</strong>입니다. 소개를 받은 보호자도 전화하기 전에 한 번은 검색해 봅니다.</p>

      <div style="margin:24px 0;">
        <div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
          <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">① 네이버 플레이스 등록·정리</p>
          <p style="margin:0;color:#374151;line-height:1.9;">가장 먼저 할 일입니다. 센터 이름, 전화번호, 서비스 지역, 사진, 소개 글을 빠짐없이 채웁니다. 무엇을 어떻게 채우는지는 <a href="/column/home-care-naver-place-guide" style="color:#2563eb;font-weight:600;">방문요양센터 네이버 플레이스 가이드</a>에 정리해 두었습니다.</p>
        </div>
        <div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
          <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">② 아는 사람에게 먼저 알리기</p>
          <p style="margin:0;color:#374151;line-height:1.9;">지인, 이전 직장 동료, 지역 모임처럼 원장님을 이미 아는 분들께 오픈 소식을 알립니다. 이때 <strong>플레이스 링크를 함께</strong> 보내면, 받은 분이 다른 사람에게 전달하기도 쉽습니다.</p>
        </div>
        <div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
          <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">③ 요양보호사 구인 시작</p>
          <p style="margin:0;color:#374151;line-height:1.9;">수급자 문의가 왔는데 보낼 요양보호사가 없으면 기회를 놓칩니다. 수급자 홍보와 <strong>동시에</strong> 구인을 시작하세요. 공고 쓰는 법은 <a href="/column/home-care-caregiver-job-posting" style="color:#2563eb;font-weight:600;">방문요양 요양보호사 구인 공고 가이드</a>를 참고하세요.</p>
        </div>
      </div>

      <hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">

      <h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">3. 2~3개월 차에는 무엇을 더해야 하나요?</h2>

      <p>플레이스가 자리를 잡았다면, 이제 <strong>"이 센터를 믿어도 되겠다"는 근거</strong>를 쌓을 차례입니다.</p>

      <div style="margin:24px 0;">
        <div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
          <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">① 블로그 시작하기</p>
          <p style="margin:0;color:#374151;line-height:1.9;">보호자가 자주 묻는 질문에 답하는 글부터 씁니다. 주제는 <a href="/column/home-care-blog-topic-guide" style="color:#2563eb;font-weight:600;">방문요양 블로그 주제 가이드</a>에, 직접 쓸지 맡길지는 <a href="/column/home-care-blog-diy-vs-agency" style="color:#2563eb;font-weight:600;">블로그 직접 vs 대행</a>에 정리해 두었습니다. 처음에는 <strong>많이보다 꾸준히</strong>가 중요합니다.</p>
        </div>
        <div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
          <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">② 첫 이용 가정의 후기 받기</p>
          <p style="margin:0;color:#374151;line-height:1.9;">서비스가 안정된 가정에 "도움이 되셨다면 짧게 후기를 남겨 주실 수 있을까요?"라고 정중히 부탁드립니다. 오픈 초기의 후기 몇 개는 다음 보호자에게 큰 안심이 됩니다.</p>
        </div>
      </div>

      <div style="background:#fef2f2;border-left:4px solid #ef4444;padding:20px 24px;border-radius:12px;margin:28px 0;">
        <p style="font-weight:700;color:#b91c1c;margin:0 0 8px;">후기를 늘릴 때 하면 안 되는 것</p>
        <p style="margin:0;color:#7f1d1d;line-height:1.9;">후기를 써 주는 대가로 선물이나 본인부담금 혜택을 약속하지 마세요. 금품으로 수급자를 끌어들이는 일은 노인장기요양보험법에서 금지하고 있습니다. 직원이나 지인이 이용자인 척 후기를 쓰는 것도 보호자를 속이는 일입니다.</p>
      </div>

      <hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">

      <h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">4. 광고는 언제 시작하는 게 좋을까요?</h2>

      <p>광고는 <strong>플레이스와 블로그로 "믿을 근거"가 쌓인 뒤</strong>에 시작하는 것을 권합니다. 광고를 보고 들어온 보호자가 텅 빈 플레이스와 글 하나 없는 블로그를 보면, 광고비는 나가고 전화는 오지 않기 때문입니다.</p>

      <div style="margin:24px 0;">
        <div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#f9fafb;">
          <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">광고를 시작하기 전 확인</p>
          <ul style="padding-left:18px;margin:0;line-height:2;color:#374151;">
            <li>플레이스에 사진, 소개, 서비스 지역이 모두 채워져 있나요?</li>
            <li>보호자가 궁금해할 만한 블로그 글이 몇 편이라도 있나요?</li>
            <li>문의가 오면 바로 보낼 수 있는 요양보호사가 있나요?</li>
            <li>한 달 광고비 상한을 정해 두셨나요?</li>
          </ul>
        </div>
      </div>

      <p>광고를 시작할 때는 작은 금액으로, 센터가 실제로 서비스할 수 있는 동네에만 노출하는 것부터 시작하세요. 특히 <strong>"본인부담금 할인·면제" 같은 문구는 법 위반</strong>이니 절대 쓰지 않습니다. 자세한 내용은 <a href="/column/home-care-naver-ads-guide" style="color:#2563eb;font-weight:600;">방문요양센터 네이버 광고 가이드</a>를 참고하세요.</p>

      <hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">

      <h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">5. 오픈 초기에 흔히 하는 실수는 무엇인가요?</h2>

      <div style="margin:24px 0;">
        <div style="border:1px solid #fecaca;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#fef2f2;">
          <p style="font-weight:700;color:#b91c1c;margin:0 0 8px;">❌ 전단지에만 기대기</p>
          <p style="margin:0;color:#374151;line-height:1.9;">전단지를 본 보호자도 결국 센터 이름을 검색합니다. 검색해서 아무것도 나오지 않으면 전단지는 거기서 끝납니다. 전단지를 쓰더라도 <strong>검색하면 나오는 상태</strong>를 먼저 만들어 두세요.</p>
        </div>
        <div style="border:1px solid #fecaca;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#fef2f2;">
          <p style="font-weight:700;color:#b91c1c;margin:0 0 8px;">❌ 모든 채널을 한꺼번에 시작하기</p>
          <p style="margin:0;color:#374151;line-height:1.9;">플레이스, 블로그, 인스타그램, 유튜브, 광고를 한 달 안에 모두 시작하면 대부분 몇 달 안에 멈춥니다. 멈춘 채널은 오히려 "운영이 안 되는 센터"처럼 보일 수 있습니다.</p>
        </div>
        <div style="border:1px solid #fecaca;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#fef2f2;">
          <p style="font-weight:700;color:#b91c1c;margin:0 0 8px;">❌ 홍보와 구인을 따로 생각하기</p>
          <p style="margin:0;color:#374151;line-height:1.9;">홍보가 잘돼 문의가 와도, 보낼 요양보호사가 없으면 소용이 없습니다. 오픈 초기에는 <strong>수급자 홍보와 요양보호사 구인이 한 세트</strong>입니다.</p>
        </div>
      </div>

      <hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">

      <h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">마무리: 오픈 초기 홍보는 순서가 전부입니다</h2>

      <p>시기별로 할 일을 정리하면 이렇습니다.</p>

      <ul style="padding-left:20px;line-height:2.4;margin:20px 0;">
        <li>✅ <strong>오픈 전</strong>: 이름, 전화번호, 사진, 서비스 지역, 소개 글을 준비합니다. 이용 권유 홍보는 지정 뒤에 합니다.</li>
        <li>✅ <strong>첫 달</strong>: 네이버 플레이스를 채우고, 아는 분들께 알리고, 요양보호사 구인을 시작합니다.</li>
        <li>✅ <strong>2~3개월 차</strong>: 블로그를 꾸준히 쓰고, 첫 이용 가정의 후기를 정중히 부탁드립니다.</li>
        <li>✅ <strong>그 다음</strong>: 믿을 근거가 쌓이면 작은 금액으로 광고를 시작합니다.</li>
        <li>✅ 본인부담금 혜택이나 선물로 후기·이용을 끌어들이지 않습니다.</li>
      </ul>

      <p>오픈 초기의 몇 달은 길게 느껴지지만, 이때 차근차근 쌓아 둔 플레이스와 글은 오랫동안 센터를 대신해 일합니다.</p>

      <p>우리 센터의 온라인 준비가 지금 어디까지 돼 있는지 궁금하시다면, <a href="/diagnosis" style="color:#2563eb;font-weight:600;">3분 온라인 자가진단</a>으로 먼저 확인해 보세요.</p>

      <!-- 최종 CTA -->
      <div style="background:#ffffff;border:2px solid #2563eb;padding:32px;border-radius:14px;margin:40px 0;text-align:center;color:#1e3a8a;">
        <p style="font-size:1.2rem;font-weight:700;margin-bottom:10px;">새로 연 센터, 무엇부터 할지 함께 정해 드립니다</p>
        <p style="color:#374151;margin-bottom:24px;">우리 센터 상황에 맞는 순서를<br>솔직하게 말씀드리겠습니다.</p>
        <a href="/#contact" style="display:inline-block;background:linear-gradient(135deg,#3182f6,#2563eb);color:#fff;padding:16px 40px;border-radius:10px;font-weight:700;text-decoration:none;font-size:1.05rem;">📋 무료 상담 신청하기 →</a>
        <p style="font-size:0.85rem;color:#6b7280;margin-top:16px;">신청하신다고 꼭 진행하셔야 하는 건 아닙니다. 궁금한 점만 물어보셔도 됩니다.</p>
      </div>

      <p style="text-align:center;color:#6b7280;margin-top:16px;">새로 문을 연 센터의 첫걸음, 케어넥 마케팅이 함께하겠습니다. 💙</p>
    `
  }))
})

app.get('/column/home-care-blog-diy-vs-agency', (c) => {
  return c.html(getColumnPageHTML({
    slug: 'home-care-blog-diy-vs-agency',
    id: 24,
    title: '방문요양 블로그, 직접 써야 할까요? 대행에 맡겨도 될까요?',
    description: '방문요양센터 블로그를 직접 쓸지 대행에 맡길지 고민되는 원장님을 위해 장단점, 우리 센터에 맞는 방식 고르는 법, 대행 계약 전 꼭 물어볼 5가지 질문, 맡겨도 올리면 안 되는 글을 정리했습니다.',
    category: '원장님 실무 Q&A',
    date: '2026.12.09',
    keywords: ['방문요양 블로그', '방문요양 블로그 대행', '방문요양센터 블로그', '블로그 직접 운영', '블로그 대행 주의사항', '요양센터 블로그 마케팅', '블로그 대행 계약', '케어넥 마케팅'],
    content: `
      <p style="font-size:1.1rem; color:#374151; line-height:1.9; margin-bottom:24px;">
        <strong>"블로그가 중요하다는 건 아는데, 직접 쓸 시간이 없어요."</strong><br>
        <strong>"대행사에서 한 달에 몇십만 원이면 다 해 준다는데, 믿어도 될까요?"</strong><br>
        <strong>"맡겼다가 글만 쌓이고 전화는 안 오면 어떡하죠?"</strong>
      </p>

      <p>원장님, 블로그를 시작하려고 마음먹으면 곧바로 이 고민에 부딪힙니다. <strong>직접 쓸 것인가, 맡길 것인가.</strong> 솔직하게 말씀드리겠습니다. 케어넥도 블로그 마케팅을 대신해 드리는 회사입니다. 그래서 이 글에서는 "무조건 맡기세요"라고 하지 않겠습니다. <strong>직접 쓰는 게 맞는 센터와 맡기는 게 맞는 센터를 나눠서</strong>, 어느 쪽을 고르든 손해 보지 않는 기준을 정리해 드리겠습니다.</p>

      <div style="background:#f0fdf4;border-left:4px solid #22c55e;padding:22px 26px;border-radius:12px;margin:28px 0;">
        <p style="font-weight:700;color:#15803d;margin:0 0 10px;">한 줄 답</p>
        <p style="margin:0;color:#14532d;line-height:1.9;"><strong>현장 이야기는 센터에서 나와야 하고</strong>, 꾸준한 발행과 검색에 맞춘 구성은 대행이 도울 수 있습니다. 누가 쓰든 <strong>센터의 실제 경험이 빠진 글은 전화로 이어지기 어렵습니다.</strong></p>
      </div>

      <!-- 케어넥 강점 박스 -->
      <div style="background:linear-gradient(135deg,#eff6ff,#dbeafe);border-left:4px solid #3b82f6;padding:24px 28px;border-radius:12px;margin:32px 0;">
        <p style="font-weight:700;color:#1d4ed8;margin-bottom:12px;">🏆 케어넥 마케팅이 방문요양 홍보에 강한 이유</p>
        <ul style="list-style:none;padding:0;margin:0;line-height:2;">
          <li>✔ <strong>요양보호사 교육원 직접 운영</strong> → 업계 현장을 아는 마케터</li>
          <li>✔ <strong>마케팅 14년 실전 경력</strong> → 검증된 노하우</li>
          <li>✔ <strong>실증 성과</strong>: 오픈 6개월 만에 수급자 70명 돌파, 2호점 확장 실적</li>
        </ul>
      </div>

      <hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">

      <h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">1. 블로그를 직접 쓰면 무엇이 좋고, 무엇이 힘든가요?</h2>

      <p>직접 쓰는 블로그의 가장 큰 힘은 <strong>진짜 현장</strong>입니다. 보호자는 "이 센터가 우리 어머니를 어떻게 돌볼까"를 알고 싶어 합니다. 그 답은 원장님과 직원분들이 가장 잘 알고 있습니다.</p>

      <div style="margin:24px 0;">
        <div style="border:1px solid #bbf7d0;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#f0fdf4;">
          <p style="font-weight:700;color:#15803d;margin:0 0 8px;">👍 직접 쓰면 좋은 점</p>
          <ul style="padding-left:18px;margin:0;line-height:2;color:#374151;">
            <li><strong>현장감</strong>: 상담 때 자주 받는 질문, 센터 분위기, 직원 이야기를 그대로 담을 수 있습니다.</li>
            <li><strong>비용</strong>: 원장님 시간 외에 따로 드는 돈이 없습니다.</li>
            <li><strong>우리 센터만의 글</strong>: 다른 센터 블로그와 겹치지 않는 내용이 자연스럽게 나옵니다.</li>
          </ul>
        </div>
        <div style="border:1px solid #fecaca;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#fef2f2;">
          <p style="font-weight:700;color:#b91c1c;margin:0 0 8px;">😓 직접 쓸 때 힘든 점</p>
          <ul style="padding-left:18px;margin:0;line-height:2;color:#374151;">
            <li><strong>시간</strong>: 수급자 관리, 요양보호사 일정, 공단 서류 사이에서 글 쓸 시간을 내기 어렵습니다.</li>
            <li><strong>꾸준함</strong>: 처음 몇 편은 쓰지만, 바쁜 달이 오면 몇 달씩 멈추기 쉽습니다.</li>
            <li><strong>검색에 맞춘 구성</strong>: 보호자가 실제로 검색하는 말로 제목을 짓고 글을 구성하는 일은 익숙해지기까지 시간이 걸립니다.</li>
          </ul>
        </div>
      </div>

      <p>무엇을 써야 할지부터 막막하시다면 <a href="/column/home-care-blog-topic-guide" style="color:#2563eb;font-weight:600;">방문요양 블로그, 무슨 주제로 써야 보호자가 찾아올까요?</a>에 바로 쓸 수 있는 주제를 정리해 두었습니다.</p>

      <hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">

      <h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">2. 대행을 맡기면 무엇이 좋고, 무엇을 조심해야 하나요?</h2>

      <p>대행의 장점은 <strong>원장님이 바빠도 블로그가 멈추지 않는다</strong>는 것입니다. 다만 맡기는 방식에 따라 결과가 크게 달라집니다.</p>

      <div style="margin:24px 0;">
        <div style="border:1px solid #bbf7d0;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#f0fdf4;">
          <p style="font-weight:700;color:#15803d;margin:0 0 8px;">👍 맡기면 좋은 점</p>
          <ul style="padding-left:18px;margin:0;line-height:2;color:#374151;">
            <li><strong>발행 주기 유지</strong>: 정해진 일정대로 글이 올라갑니다.</li>
            <li><strong>키워드·제목 설계</strong>: 보호자가 검색하는 말에 맞춰 제목과 구성을 잡아 줍니다.</li>
            <li><strong>원장님 시간 확보</strong>: 글쓰기 대신 상담과 운영에 집중할 수 있습니다.</li>
          </ul>
        </div>
        <div style="border:1px solid #fecaca;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#fef2f2;">
          <p style="font-weight:700;color:#b91c1c;margin:0 0 8px;">⚠️ 맡길 때 조심할 점</p>
          <ul style="padding-left:18px;margin:0;line-height:2;color:#374151;">
            <li><strong>어느 센터에나 붙일 수 있는 글</strong>: 센터 이름만 바꾸면 다른 센터 글이 되는 내용은 보호자의 마음을 움직이기 어렵습니다.</li>
            <li><strong>사진·경험이 없는 글</strong>: 인터넷에서 가져온 듯한 이미지와 일반론만 있는 글은 "이 센터만의 이유"를 보여 주지 못합니다.</li>
            <li><strong>계정 명의와 관리</strong>: 블로그를 누구 이름으로 만들었는지, 비밀번호를 누가 갖고 있는지 모르는 채로 맡기면 나중에 곤란해질 수 있습니다.</li>
          </ul>
        </div>
      </div>

      <p>대행을 맡겨도 <strong>소재는 센터에서 나와야 합니다.</strong> 이번 달 상담에서 자주 받은 질문, 새로 시작한 서비스, 직원 교육 모습 같은 재료를 센터가 건네줄 때 대행의 결과물도 살아납니다.</p>

      <hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">

      <h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">3. 우리 센터는 어느 쪽이 맞을까요?</h2>

      <p>아래 질문에 "예"가 몇 개인지 세어 보세요.</p>

      <div style="border:1px solid #e5e7eb;border-radius:12px;padding:20px 24px;margin:24px 0;background:#ffffff;">
        <ul style="list-style:none;padding:0;margin:0;line-height:2.2;color:#374151;">
          <li>☐ 원장님이나 직원 중 <strong>일주일에 한 번, 30분</strong> 정도 글에 쓸 시간을 낼 수 있다.</li>
          <li>☐ 글쓰기가 크게 부담스럽지 않다.</li>
          <li>☐ 센터 활동 <strong>사진을 꾸준히 찍어 둘 사람</strong>이 있다.</li>
          <li>☐ 블로그 효과가 몇 달 뒤에 나타나도 기다릴 수 있다.</li>
          <li>☐ 마케팅에 따로 쓸 예산이 지금은 거의 없다.</li>
        </ul>
      </div>

      <div style="margin:24px 0;">
        <div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#f9fafb;">
          <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">"예"가 4~5개 → ① 직접 운영</p>
          <p style="margin:0;color:#374151;line-height:1.9;">충분히 직접 하실 수 있습니다. 주제 목록과 글 구성 틀만 먼저 정해 두면 훨씬 수월해집니다.</p>
        </div>
        <div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#f9fafb;">
          <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">"예"가 2~3개 → ② 혼합 운영</p>
          <p style="margin:0;color:#374151;line-height:1.9;">센터는 사진과 현장 이야기를 모으고, 정리·발행은 맡기는 방식이 잘 맞습니다. 직접 쓰는 글과 맡기는 글을 번갈아 올려도 됩니다.</p>
        </div>
        <div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#f9fafb;">
          <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">"예"가 0~1개 → ③ 대행</p>
          <p style="margin:0;color:#374151;line-height:1.9;">무리해서 직접 하다 멈추는 것보다 맡기는 편이 낫습니다. 다만 다음 4번의 질문은 꼭 확인하고 맡기세요.</p>
        </div>
      </div>

      <p>어느 쪽이든 정답은 하나가 아닙니다. 중요한 것은 <strong>몇 달 뒤에도 블로그가 멈추지 않고 이어지는 방식</strong>을 고르는 것입니다.</p>

      <hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">

      <h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">4. 대행사와 계약하기 전에 꼭 물어봐야 할 질문은 무엇인가요?</h2>

      <p>아래 다섯 가지는 어느 대행사와 이야기하든 물어보세요. <strong>케어넥에도 똑같이 물어보셔도 됩니다.</strong></p>

      <div style="margin:24px 0;">
        <div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
          <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">① 블로그 계정은 누구 명의인가요?</p>
          <p style="margin:0;color:#374151;line-height:1.9;">센터 블로그는 <strong>센터의 자산</strong>입니다. 센터 명의로 만들고, 로그인 정보는 원장님도 갖고 계신 것이 안전합니다.</p>
        </div>
        <div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
          <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">② 글 한 편은 어떤 과정으로 만들어지나요?</p>
          <p style="margin:0;color:#374151;line-height:1.9;">주제를 누가 정하는지, 발행 전에 원장님이 확인할 수 있는지 물어보세요. <strong>원장님이 읽어 보지 않은 글이 센터 이름으로 올라가는 일</strong>은 없어야 합니다.</p>
        </div>
        <div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
          <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">③ 센터에서는 무엇을 준비해 드리면 되나요?</p>
          <p style="margin:0;color:#374151;line-height:1.9;">"아무것도 안 주셔도 됩니다"라는 답은 편해 보이지만, 그만큼 <strong>센터 이야기가 빠진 글</strong>이 될 가능성이 큽니다. 사진, 자주 받는 질문, 센터 소식을 어떻게 주고받는지 확인하세요.</p>
        </div>
        <div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
          <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">④ 성과는 무엇으로 보고해 주나요?</p>
          <p style="margin:0;color:#374151;line-height:1.9;">발행한 글 수만이 아니라 <strong>어떤 검색어로 사람들이 들어왔는지, 그 글을 보고 문의가 왔는지</strong>까지 함께 볼 수 있어야 합니다. 상담 전화 때 "어디서 보고 연락 주셨어요?"라고 물어 기록해 두면 센터에서도 확인할 수 있습니다.</p>
        </div>
        <div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
          <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">⑤ 계약을 끝내면 글과 계정은 어떻게 되나요?</p>
          <p style="margin:0;color:#374151;line-height:1.9;">그동안 쌓인 글과 계정이 <strong>센터에 그대로 남는지</strong> 계약 전에 확인하세요. 몇 달, 몇 년 쌓은 글이 계약 종료와 함께 사라지면 처음부터 다시 시작해야 합니다.</p>
        </div>
      </div>

      <div style="background:#fffbeb;border-left:4px solid #f59e0b;padding:20px 24px;border-radius:12px;margin:28px 0;">
        <p style="font-weight:700;color:#b45309;margin:0 0 8px;">"상위노출 보장"이라는 말을 들으셨다면</p>
        <p style="margin:0;color:#78350f;line-height:1.9;">검색 순위는 검색 업체가 정하고, 기준도 수시로 바뀝니다. 그래서 어떤 대행사도 순위를 확실하게 약속할 수는 없습니다. 보장이라는 말을 들으셨다면 <strong>"어떤 검색어로, 몇 위를, 얼마 동안, 안 되면 어떻게 하는지"</strong>를 구체적으로 물어보세요.</p>
      </div>

      <hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">

      <h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">5. 맡기더라도 절대 올리면 안 되는 글은 무엇인가요?</h2>

      <p>블로그 글을 누가 썼든, <strong>센터 이름으로 올라간 글의 책임은 센터에 있습니다.</strong> 아래 세 가지는 직접 쓸 때도, 맡길 때도 꼭 확인하세요.</p>

      <div style="margin:24px 0;">
        <div style="border:1px solid #fecaca;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#fef2f2;">
          <p style="font-weight:700;color:#b91c1c;margin:0 0 8px;">❌ 본인부담금 면제·할인을 약속하는 글</p>
          <p style="margin:0;color:#374151;line-height:1.9;">"본인부담금 없이 이용하세요", "첫 달 본인부담금 할인" 같은 문구는 노인장기요양보험법에서 금지하는 내용입니다. 자세한 조항은 <a href="/column/home-care-naver-ads-guide" style="color:#2563eb;font-weight:600;">방문요양센터 네이버 광고 가이드</a>에 정리해 두었습니다.</p>
        </div>
        <div style="border:1px solid #fecaca;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#fef2f2;">
          <p style="font-weight:700;color:#b91c1c;margin:0 0 8px;">❌ 대가를 받고 쓴 후기를 표시 없이 올리는 것</p>
          <p style="margin:0;color:#374151;line-height:1.9;">돈이나 혜택을 주고 받은 후기, 체험단 글은 그 사실을 밝혀야 합니다. 공정거래위원회 「추천·보증 등에 관한 표시·광고 심사지침」은 2024년 12월 1일부터 이런 표시를 <strong>글의 제목이나 첫 부분</strong>에 하도록 바꿨습니다. 글 맨 끝이나 댓글에만 적는 방식은 충분하지 않다고 봅니다.</p>
        </div>
        <div style="border:1px solid #fecaca;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#fef2f2;">
          <p style="font-weight:700;color:#b91c1c;margin:0 0 8px;">❌ 동의 없이 어르신 얼굴·이름·집이 드러나는 사진</p>
          <p style="margin:0;color:#374151;line-height:1.9;">현장 사진은 블로그의 가장 좋은 재료지만, 어르신과 보호자의 <strong>동의 없이</strong> 얼굴이나 이름, 집 주소를 짐작할 수 있는 모습을 올려서는 안 됩니다. 동의를 받았더라도 손이나 뒷모습, 소품 위주로 찍는 편이 안전합니다.</p>
        </div>
      </div>

      <p>대행사에 맡겼다면 <strong>발행 전 확인</strong>을 계약 조건에 넣어 두세요. 원장님이 한 번 읽어 보는 것만으로 이런 문제 대부분을 막을 수 있습니다.</p>

      <hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">

      <h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">마무리: 누가 쓰든, 센터의 이야기가 담겨야 합니다</h2>

      <p>오늘 말씀드린 핵심을 정리하면 이렇습니다.</p>

      <ul style="padding-left:20px;line-height:2.4;margin:20px 0;">
        <li>✅ 직접 쓰면 <strong>현장감</strong>이, 맡기면 <strong>꾸준함</strong>이 강점입니다.</li>
        <li>✅ 시간과 사진을 챙길 사람이 있는지에 따라 <strong>직접·혼합·대행</strong> 중에 고릅니다.</li>
        <li>✅ 맡기더라도 <strong>사진과 현장 이야기는 센터가 건넵니다.</strong></li>
        <li>✅ 블로그 계정은 <strong>센터 명의</strong>로, 계약이 끝나도 남도록 합니다.</li>
        <li>✅ 본인부담금 할인, 표시 없는 대가성 후기, 동의 없는 사진은 <strong>올리지 않습니다.</strong></li>
        <li>✅ 센터 이름으로 올라가는 글은 <strong>원장님이 한 번 읽어 봅니다.</strong></li>
      </ul>

      <p>블로그는 보호자가 센터를 만나기 전에 먼저 들르는 곳입니다. 그곳에 우리 센터의 진짜 모습이 있어야 전화가 옵니다.</p>

      <p>우리 센터의 블로그와 온라인 정보가 지금 어느 정도인지 궁금하시다면, <a href="/diagnosis" style="color:#2563eb;font-weight:600;">3분 온라인 자가진단</a>으로 먼저 확인해 보세요.</p>

      <!-- 최종 CTA -->
      <div style="background:#ffffff;border:2px solid #2563eb;padding:32px;border-radius:14px;margin:40px 0;text-align:center;color:#1e3a8a;">
        <p style="font-size:1.2rem;font-weight:700;margin-bottom:10px;">직접 할지, 맡길지 아직 고민되신다면</p>
        <p style="color:#374151;margin-bottom:24px;">우리 센터 상황에 맞는 방법을<br>솔직하게 말씀드리겠습니다.</p>
        <a href="/#contact" style="display:inline-block;background:linear-gradient(135deg,#3182f6,#2563eb);color:#fff;padding:16px 40px;border-radius:10px;font-weight:700;text-decoration:none;font-size:1.05rem;">📋 무료 상담 신청하기 →</a>
        <p style="font-size:0.85rem;color:#6b7280;margin-top:16px;">신청하신다고 꼭 진행하셔야 하는 건 아닙니다. 직접 운영하실 분께도 방향을 알려 드립니다.</p>
      </div>

      <p style="text-align:center;color:#6b7280;margin-top:16px;">센터의 진짜 이야기가 보호자에게 닿도록, 케어넥 마케팅이 함께하겠습니다. 💙</p>
    `
  }))
})

app.get('/column/hwaseong-home-care-marketing', (c) => {
  return c.html(getColumnPageHTML({
    slug: 'hwaseong-home-care-marketing',
    id: 23,
    title: '화성 방문요양 홍보, 4개 구로 나뉜 지금 무엇을 바꿔야 할까요?',
    description: '화성시가 2026년 만세구·효행구·병점구·동탄구 4개 구로 나뉘었습니다. 화성시 공공데이터로 계산한 구별 70세 이상 인구와 함께, 방문요양센터가 플레이스·블로그·광고에 새 구 이름을 반영하고 홍보 지역을 정하는 방법을 정리했습니다.',
    category: '지역 마케팅',
    date: '2026.12.08',
    keywords: ['화성 방문요양', '화성 방문요양 홍보', '동탄구 방문요양', '만세구 방문요양', '효행구 방문요양', '병점구 방문요양', '봉담 방문요양', '향남 방문요양', '화성시 4개 구', '케어넥 마케팅'],
    content: `
      <p style="font-size:1.1rem; color:#374151; line-height:1.9; margin-bottom:24px;">
        <strong>"화성이 구로 나뉘었다는데, 우리 센터 홍보도 바꿔야 하나요?"</strong><br>
        <strong>"화성은 젊은 도시라 방문요양 수요가 적다던데요."</strong><br>
        <strong>"동탄에 센터가 있으면 동탄만 해야 하나요?"</strong>
      </p>

      <p>원장님, 화성에서 방문요양센터를 운영하신다면 올해 꼭 짚고 넘어가야 할 변화가 있습니다. 2026년 2월 1일, 화성시에 <strong>만세구·효행구·병점구·동탄구</strong> 4개 구가 생겼습니다. 보호자가 센터를 찾는 검색어도 "화성 방문요양"에서 <strong>"○○구 방문요양"</strong>으로 바뀌어 갈 수 있습니다. 솔직하게 말씀드리겠습니다. 지금 홍보 문구에 아직 "화성시 전 지역"만 적혀 있다면, 손볼 때가 됐습니다.</p>

      <div style="background:#f0fdf4;border-left:4px solid #22c55e;padding:22px 26px;border-radius:12px;margin:28px 0;">
        <p style="font-weight:700;color:#15803d;margin:0 0 10px;">한 줄 답</p>
        <p style="margin:0;color:#14532d;line-height:1.9;">화성은 이제 <strong>"구" 단위로 검색되는 도시</strong>입니다. 플레이스와 블로그의 지역 표기를 <strong>새 구 이름과 동네 이름</strong>으로 바꾸고, 서비스는 여러 구에 걸쳐도 <strong>홍보는 구마다 따로</strong> 하는 것이 먼저입니다.</p>
      </div>

      <!-- 케어넥 강점 박스 -->
      <div style="background:linear-gradient(135deg,#eff6ff,#dbeafe);border-left:4px solid #3b82f6;padding:24px 28px;border-radius:12px;margin:32px 0;">
        <p style="font-weight:700;color:#1d4ed8;margin-bottom:12px;">🏆 케어넥 마케팅이 방문요양 홍보에 강한 이유</p>
        <ul style="list-style:none;padding:0;margin:0;line-height:2;">
          <li>✔ <strong>요양보호사 교육원 직접 운영</strong> → 업계 현장을 아는 마케터</li>
          <li>✔ <strong>마케팅 14년 실전 경력</strong> → 검증된 노하우</li>
          <li>✔ <strong>실증 성과</strong>: 오픈 6개월 만에 수급자 70명 돌파, 2호점 확장 실적</li>
        </ul>
      </div>

      <hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">

      <h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">1. 화성시가 4개 구로 나뉘면서 무엇이 달라졌나요?</h2>

      <p>인구 100만 명에 가까운 화성시는 2026년 2월 1일 4개 일반구를 출범시켰습니다. 구별로 맡는 동네는 이렇습니다.</p>

      <div style="margin:24px 0;">
        <div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
          <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">만세구 (서부)</p>
          <p style="margin:0;color:#374151;line-height:1.9;">우정읍, 향남읍, 남양읍, 마도면, 송산면, 서신면, 팔탄면, 장안면, 양감면, 새솔동</p>
        </div>
        <div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
          <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">효행구 (중북부)</p>
          <p style="margin:0;color:#374151;line-height:1.9;">봉담읍, 비봉면, 매송면, 정남면, 기배동</p>
        </div>
        <div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
          <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">병점구 (동부 도심)</p>
          <p style="margin:0;color:#374151;line-height:1.9;">진안동, 병점1동, 병점2동, 반월동, 화산동</p>
        </div>
        <div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
          <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">동탄구 (동탄신도시)</p>
          <p style="margin:0;color:#374151;line-height:1.9;">동탄1동 ~ 동탄9동</p>
        </div>
      </div>

      <p>마케팅에서 중요한 변화는 <strong>보호자의 말과 검색어</strong>입니다. 주소, 구청, 각종 안내문에 새 구 이름이 쓰이기 시작하면, 보호자도 자연스럽게 "동탄구 방문요양", "만세구 요양센터"처럼 검색하게 됩니다. 우리 센터 정보에 새 구 이름이 없으면 그 검색에서 보이기 어렵습니다.</p>

      <hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">

      <h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">2. 화성은 "젊은 도시"인데, 방문요양 수요가 있나요?</h2>

      <p>화성은 전국에서 가장 젊은 도시 중 하나로 꼽힙니다. 하지만 구별로 나눠 보면 이야기가 달라집니다. 화성시가 공개한 인구 자료(2026년 8월 31일 기준)로 구별 <strong>70세 이상 인구</strong>를 직접 계산해 봤습니다.</p>

      <div style="margin:24px 0;">
        <div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
          <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">만세구 — 70세 이상 약 2만 6,600명 (11.4%)</p>
          <p style="margin:0;color:#374151;line-height:1.9;">4개 구 중 어르신이 가장 많고 비율도 가장 높습니다. 특히 <strong>서신면(27.0%), 송산면(24.4%), 양감면(23.8%), 장안면(23.3%)</strong>은 주민 네다섯 명 중 한 명이 70세 이상입니다. 숫자로는 향남읍(약 6,400명)과 남양읍(약 5,800명)이 가장 많습니다.</p>
        </div>
        <div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
          <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">효행구 — 70세 이상 약 1만 5,900명 (9.9%)</p>
          <p style="margin:0;color:#374151;line-height:1.9;"><strong>봉담읍 한 곳에만 약 8,800명</strong>으로, 화성 전체 읍면동 가운데 70세 이상 어르신이 가장 많은 곳입니다. 매송면(22.9%), 정남면(20.2%)은 비율이 높습니다.</p>
        </div>
        <div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
          <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">동탄구 — 70세 이상 약 1만 7,400명 (4.1%)</p>
          <p style="margin:0;color:#374151;line-height:1.9;">비율은 4개 구 중 가장 낮지만, 인구가 43만 명이라 <strong>어르신 숫자는 만세구 다음으로 많습니다.</strong> 병점구보다도 많습니다.</p>
        </div>
        <div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
          <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">병점구 — 70세 이상 약 1만 3,300명 (7.6%)</p>
          <p style="margin:0;color:#374151;line-height:1.9;">진안동(약 3,400명), 화산동(약 3,100명), 병점1동(약 2,900명) 순으로 많습니다.</p>
        </div>
      </div>

      <p style="font-size:0.9rem;color:#6b7280;">※ 화성시 공공데이터(경기도 화성시_인구, 2026.8.31 기준)를 바탕으로 계산했습니다. 원자료가 10세 단위라 65세 대신 70세 이상으로 집계했습니다.</p>

      <p>여기서 두 가지를 알 수 있습니다. 첫째, <strong>화성 전체로는 70세 이상이 약 7만 3,000명</strong>입니다. "젊은 도시라 수요가 없다"는 말은 맞지 않습니다. 둘째, <strong>"비율이 낮은 곳 = 수요가 적은 곳"이 아닙니다.</strong> 동탄구처럼 비율은 낮아도 어르신 수가 많은 곳이 있고, 신도시에서는 근처에 사는 자녀가 부모님 돌봄을 알아보며 검색하는 경우도 많습니다.</p>

      <hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">

      <h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">3. 우리 센터는 어느 구를 겨냥해 홍보해야 하나요?</h2>

      <p>방문요양은 어르신 댁 가까이 사는 요양보호사를 연결하면 되기 때문에, <strong>센터 사무실 위치 때문에 서비스 지역을 좁게 잡을 필요는 없습니다.</strong> 다만 홍보할 구를 정할 때는 두 가지를 먼저 따져 보세요.</p>

      <div style="margin:24px 0;">
        <div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
          <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">① 그 동네에서 요양보호사를 구할 수 있나요?</p>
          <p style="margin:0;color:#374151;line-height:1.9;">어르신을 모셔도 그 동네에 갈 선생님이 없으면 서비스를 시작할 수 없습니다. 특히 만세구 서부처럼 넓고 어르신 비율이 높은 면 지역은, 수요는 있어도 <strong>선생님 구하기가 더 큰 과제</strong>일 수 있습니다. 수급자 홍보와 <a href="/column/home-care-caregiver-job-posting" style="color:#2563eb;font-weight:600;">요양보호사 구인</a>을 같은 지역에서 함께 진행해야 하는 이유입니다.</p>
        </div>
        <div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
          <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">② 센터 직원의 방문 관리가 가능한가요?</p>
          <p style="margin:0;color:#374151;line-height:1.9;">요양보호사가 매일 가더라도, 센터는 정기적으로 수급자 가정을 찾아 서비스 상태를 확인하는 관리 업무를 해야 합니다. 담당 어르신이 여러 구에 넓게 흩어지면 이 관리가 버거워집니다. 우리 센터가 <strong>꾸준히 관리할 수 있는 범위</strong>가 어디까지인지 정해 두세요.</p>
        </div>
      </div>

      <p>그리고 가장 중요한 원칙이 하나 있습니다. <strong>서비스는 여러 구에 걸쳐도 되지만, 홍보는 구마다 따로 해야 합니다.</strong> "화성시 전 지역 가능"이라는 한 줄은 어느 구 검색에서도 눈에 띄지 않습니다. 반대로 "봉담읍 방문요양", "향남읍 방문요양"처럼 구체적인 동네 이름으로 쓴 글은 그 동네 보호자에게 정확히 닿습니다.</p>

      <p>만세구처럼 면적이 넓은 구는 "만세구" 하나로 묶기보다 <strong>향남·남양처럼 읍 단위</strong>로 나누는 편이 좋습니다. 같은 구 안에서도 생활권이 꽤 다르기 때문입니다.</p>

      <hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">

      <h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">4. 새 구 이름, 플레이스와 블로그에 어떻게 반영하나요?</h2>

      <div style="margin:24px 0;">
        <div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
          <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">네이버 플레이스</p>
          <ul style="padding-left:18px;margin:0;line-height:2;color:#374151;">
            <li>주소가 새 구 이름으로 제대로 표시되는지 확인합니다.</li>
            <li>소개 글에 <strong>방문 가능한 구와 동네 이름</strong>을 적습니다. (예: "동탄구 전 지역, 병점구 진안동·병점동 방문 가능")</li>
            <li>찾아오는 길·소개 사진 설명에 남아 있는 옛 표현도 점검합니다.</li>
          </ul>
        </div>
        <div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
          <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">블로그</p>
          <ul style="padding-left:18px;margin:0;line-height:2;color:#374151;">
            <li>제목과 본문에 <strong>"○○구 ○○동"</strong>을 함께 씁니다. 새 구 이름과 익숙한 동네 이름을 같이 써야 두 가지 검색에 모두 걸립니다.</li>
            <li>"화성시가 4개 구로 바뀌었어요, 우리 동네는 어느 구일까요?" 같은 <strong>안내 글</strong>은 보호자에게도 쓸모 있는 정보라 좋은 첫 글이 됩니다.</li>
            <li>구별로 글을 하나씩 두면, 그 구 보호자가 검색했을 때 들어올 문이 생깁니다.</li>
          </ul>
        </div>
        <div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
          <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">네이버 광고를 하신다면</p>
          <ul style="padding-left:18px;margin:0;line-height:2;color:#374151;">
            <li>"동탄구 방문요양", "효행구 방문요양"처럼 <strong>새 구 이름 키워드</strong>를 추가합니다.</li>
            <li>광고 문구와 연결되는 화면에도 같은 구 이름이 보이게 맞춥니다.</li>
          </ul>
        </div>
      </div>

      <p>플레이스 정리 방법은 <a href="/column/home-care-naver-place-guide" style="color:#2563eb;font-weight:600;">방문요양센터 네이버 플레이스 가이드</a>, 광고 설정은 <a href="/column/home-care-naver-ads-guide" style="color:#2563eb;font-weight:600;">방문요양센터 네이버 광고 가이드</a>에서 자세히 보실 수 있습니다.</p>

      <hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">

      <h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">5. 구 출범 직후인 지금이 왜 기회인가요?</h2>

      <p>행정구역이 바뀐 직후에는 <strong>새 이름으로 정리된 정보가 아직 많지 않습니다.</strong> 많은 센터의 플레이스와 블로그가 여전히 "화성시"나 옛 표현에 머물러 있을 가능성이 큽니다. 이때 새 구 이름으로 정리된 글과 정보를 먼저 쌓아 두면, 보호자가 새 이름으로 검색하기 시작할 때 <strong>먼저 보일 가능성</strong>이 높아집니다.</p>

      <p>물론 검색 순위는 여러 요인으로 정해지기 때문에 결과를 장담할 수는 없습니다. 하지만 바뀐 지역 이름을 반영하는 일은 비용이 거의 들지 않고, 보호자에게도 정확한 정보를 준다는 점에서 <strong>하지 않을 이유가 없는 일</strong>입니다.</p>

      <hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">

      <h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">마무리: 바뀐 지역 이름을 먼저 정리하는 센터가 먼저 보입니다</h2>

      <p>오늘 말씀드린 핵심을 정리하면 이렇습니다.</p>

      <ul style="padding-left:20px;line-height:2.4;margin:20px 0;">
        <li>✅ 화성은 2026년 2월부터 <strong>만세구·효행구·병점구·동탄구</strong> 4개 구로 나뉘었습니다.</li>
        <li>✅ 화성의 70세 이상 어르신은 <strong>약 7만 3,000명</strong>. 비율이 낮은 동탄구도 어르신 수는 많습니다.</li>
        <li>✅ 서비스 지역은 <strong>요양보호사 수급과 센터의 관리 범위</strong>를 기준으로 정합니다.</li>
        <li>✅ 서비스는 넓게 해도, <strong>홍보는 구·동네 이름별로 따로</strong> 합니다.</li>
        <li>✅ 플레이스·블로그·광고에 <strong>새 구 이름</strong>을 지금 반영합니다.</li>
      </ul>

      <p>바뀐 행정구역은 보호자에게도 낯섭니다. 그 낯선 변화를 먼저, 쉽게 정리해 주는 센터가 보호자의 신뢰를 얻습니다.</p>

      <p>우리 센터의 온라인 정보가 지금 어느 정도 정리돼 있는지 궁금하시다면, <a href="/diagnosis" style="color:#2563eb;font-weight:600;">3분 온라인 자가진단</a>으로 먼저 확인해 보세요.</p>

      <!-- 최종 CTA -->
      <div style="background:#ffffff;border:2px solid #2563eb;padding:32px;border-radius:14px;margin:40px 0;text-align:center;color:#1e3a8a;">
        <p style="font-size:1.2rem;font-weight:700;margin-bottom:10px;">화성 4개 구, 우리 센터에 맞는 홍보 지역을 함께 정해 드립니다</p>
        <p style="color:#374151;margin-bottom:24px;">어느 구, 어느 동네를 먼저 알려야 할지<br>솔직하게 말씀드리겠습니다.</p>
        <a href="/#contact" style="display:inline-block;background:linear-gradient(135deg,#3182f6,#2563eb);color:#fff;padding:16px 40px;border-radius:10px;font-weight:700;text-decoration:none;font-size:1.05rem;">📋 무료 상담 신청하기 →</a>
        <p style="font-size:0.85rem;color:#6b7280;margin-top:16px;">신청하신다고 꼭 진행하셔야 하는 건 아닙니다. 궁금한 점만 물어보셔도 됩니다.</p>
      </div>

      <p style="text-align:center;color:#6b7280;margin-top:16px;">화성 어르신 곁의 센터, 케어넥 마케팅이 함께 알리겠습니다. 💙</p>
    `
  }))
})

app.get('/column/home-care-naver-ads-guide', (c) => {
  return c.html(getColumnPageHTML({
    slug: 'home-care-naver-ads-guide',
    id: 22,
    title: '방문요양센터 네이버 광고, 해야 할까요? 얼마로 시작하고 무엇을 조심해야 하나요?',
    description: '방문요양센터 네이버 광고(파워링크·플레이스 광고)는 플레이스와 블로그를 갖춘 뒤 동네 키워드와 작은 하루 예산으로 시작하세요. 광고비가 새는 곳 점검법과 본인부담금 할인 등 노인장기요양보험법상 쓰면 안 되는 광고 문구까지 정리했습니다.',
    category: '원장님 실무 Q&A',
    date: '2026.12.07',
    keywords: ['방문요양 네이버 광고', '방문요양 파워링크', '방문요양센터 광고', '플레이스 광고', '요양센터 광고비', '방문요양 광고 문구', '본인부담금 할인 광고', '노인장기요양보험법 35조', '방문요양 마케팅', '케어넥 마케팅'],
    content: `
      <p style="font-size:1.1rem; color:#374151; line-height:1.9; margin-bottom:24px;">
        <strong>"광고 대행사에서 하루에도 몇 번씩 전화가 와요."</strong><br>
        <strong>"네이버 광고를 해 봤는데 돈만 나가고 문의는 없었어요."</strong><br>
        <strong>"우리 같은 작은 센터도 광고를 해야 하나요?"</strong>
      </p>

      <p>원장님, 네이버 광고는 방문요양센터 원장님들이 가장 많이 망설이는 마케팅입니다. 솔직하게 말씀드리겠습니다. 광고 자체가 나쁜 것은 아닙니다. 다만 <strong>순서와 문구</strong>를 잘못 잡으면 광고비만 나가고, 문구에 따라서는 법 위반이 될 수도 있습니다.</p>

      <div style="background:#f0fdf4;border-left:4px solid #22c55e;padding:22px 26px;border-radius:12px;margin:28px 0;">
        <p style="font-weight:700;color:#15803d;margin:0 0 10px;">한 줄 답</p>
        <p style="margin:0;color:#14532d;line-height:1.9;">네이버 광고는 <strong>플레이스와 블로그가 갖춰진 뒤에</strong> 켜야 효과가 납니다. 시작은 <strong>작은 하루 예산과 "우리 동네 + 방문요양" 키워드</strong>로 하고, <strong>"본인부담금 할인·면제" 같은 문구는 절대 쓰지 않습니다.</strong> 노인장기요양보험법 위반입니다.</p>
      </div>

      <!-- 케어넥 강점 박스 -->
      <div style="background:linear-gradient(135deg,#eff6ff,#dbeafe);border-left:4px solid #3b82f6;padding:24px 28px;border-radius:12px;margin:32px 0;">
        <p style="font-weight:700;color:#1d4ed8;margin-bottom:12px;">🏆 케어넥 마케팅이 방문요양 홍보에 강한 이유</p>
        <ul style="list-style:none;padding:0;margin:0;line-height:2;">
          <li>✔ <strong>요양보호사 교육원 직접 운영</strong> → 업계 현장을 아는 마케터</li>
          <li>✔ <strong>마케팅 14년 실전 경력</strong> → 검증된 노하우</li>
          <li>✔ <strong>실증 성과</strong>: 오픈 6개월 만에 수급자 70명 돌파, 2호점 확장 실적</li>
        </ul>
      </div>

      <hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">

      <h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">1. 광고부터 해야 하나요, 플레이스·블로그부터 해야 하나요?</h2>

      <p><strong>플레이스와 블로그가 먼저입니다.</strong> 이유는 간단합니다. 광고를 보고 들어온 보호자도 바로 전화하지 않습니다. 센터 이름을 다시 검색해서 <strong>플레이스 사진, 후기, 블로그 글</strong>을 확인한 뒤에 전화합니다.</p>

      <p>그런데 플레이스에 사진 몇 장뿐이고 블로그는 1년 전 글에서 멈춰 있다면 어떨까요? 광고비를 내고 데려온 보호자가 그 화면을 보고 다른 센터로 넘어갑니다. 광고는 <strong>사람을 데려오는 일</strong>이고, 계약은 <strong>데려온 사람이 보는 화면</strong>이 만듭니다.</p>

      <div style="background:#f8fafc;border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:24px 0;">
        <p style="font-weight:700;color:#111827;margin:0 0 8px;">광고 켜기 전에 확인할 것</p>
        <ul style="padding-left:18px;margin:0;line-height:2;color:#374151;">
          <li>네이버 플레이스에 센터 사진, 운영 시간, 서비스 지역이 채워져 있나요?</li>
          <li>최근 3개월 안에 쓴 블로그 글이 있나요?</li>
          <li>휴대폰으로 센터를 검색했을 때 전화 걸기가 바로 보이나요?</li>
        </ul>
      </div>

      <p>아직 준비가 덜 됐다면 <a href="/column/home-care-naver-place-guide" style="color:#2563eb;font-weight:600;">네이버 플레이스 정리</a>와 <a href="/column/home-care-blog-topic-guide" style="color:#2563eb;font-weight:600;">보호자가 찾는 블로그 주제</a>부터 보시길 권합니다.</p>

      <hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">

      <h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">2. 네이버 광고는 어떤 종류가 있나요?</h2>

      <p>방문요양센터가 주로 고민하는 네이버 광고는 두 가지입니다.</p>

      <div style="margin:24px 0;">
        <div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
          <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">파워링크 (검색 결과 광고)</p>
          <p style="margin:0;color:#374151;line-height:1.9;">보호자가 "○○동 방문요양"처럼 검색했을 때 검색 결과 위쪽에 <strong>"광고" 표시와 함께</strong> 나오는 광고입니다. 노출만으로는 돈이 나가지 않고, <strong>클릭할 때마다 비용</strong>이 나갑니다. 클릭 단가는 키워드와 경쟁에 따라 달라집니다.</p>
        </div>
        <div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
          <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">플레이스 광고 (지도·플레이스 영역 광고)</p>
          <p style="margin:0;color:#374151;line-height:1.9;">지역 검색이나 지도에서 우리 센터의 플레이스를 위쪽에 보여 주는 광고입니다. 보호자가 광고를 누르면 <strong>바로 우리 센터 플레이스</strong>로 들어오기 때문에, 플레이스가 잘 정리돼 있을수록 효과가 납니다.</p>
        </div>
      </div>

      <p>어느 쪽이든 핵심은 같습니다. <strong>광고가 데려온 보호자가 무엇을 보게 되는가</strong>입니다. 파워링크는 홈페이지나 블로그로, 플레이스 광고는 플레이스로 연결되니 연결되는 화면부터 점검하세요. 과금 방식과 최소 금액 같은 세부 기준은 바뀔 수 있으니 시작 전에 <strong>네이버 광고 공식 도움말</strong>에서 확인하시는 것이 정확합니다.</p>

      <hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">

      <h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">3. 얼마로, 어떤 키워드로 시작하나요?</h2>

      <p>처음부터 큰돈을 쓸 필요가 없습니다. 아래 순서로 <strong>작게 시작해서 확인하고 늘리는 것</strong>이 안전합니다.</p>

      <div style="margin:24px 0;">
        <div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
          <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">① 넓은 키워드 대신 동네 키워드</p>
          <p style="margin:0;color:#374151;line-height:1.9;">"방문요양", "요양보호사"처럼 넓은 키워드는 전국에서 검색되고 경쟁도 치열합니다. 요양보호사 구직자가 누르는 경우도 많습니다. <strong>"○○동 방문요양", "○○구 재가센터", "○○시 방문요양 추천"</strong>처럼 우리 센터가 실제로 갈 수 있는 지역 이름을 붙인 키워드로 시작하세요.</p>
        </div>
        <div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
          <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">② 하루 예산 상한 걸기</p>
          <p style="margin:0;color:#374151;line-height:1.9;">하루 예산을 정해 두면 그 이상은 나가지 않습니다. 처음 한 달은 <strong>"잃어도 괜찮은 금액"</strong>으로 정하고, 문의가 실제로 들어오는지 본 뒤에 늘리세요.</p>
        </div>
        <div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
          <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">③ 전화 받을 수 있는 시간에만 노출</p>
          <p style="margin:0;color:#374151;line-height:1.9;">밤 11시에 광고를 보고 전화한 보호자는 받지 못한 전화로 끝납니다. 광고가 나오는 <strong>요일과 시간</strong>을 센터 운영 시간에 맞춰 두세요.</p>
        </div>
        <div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
          <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">④ 우리 지역에만 노출</p>
          <p style="margin:0;color:#374151;line-height:1.9;">서비스할 수 없는 먼 지역에서 들어온 클릭은 모두 낭비입니다. 광고가 나오는 <strong>지역</strong>을 실제 방문 가능한 범위로 좁혀 두세요. 다만 다른 지역에 사는 자녀가 부모님 동네를 검색하는 경우도 많으니, 키워드에 동네 이름을 넣는 것과 함께 쓰는 것이 좋습니다.</p>
        </div>
      </div>

      <hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">

      <h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">4. 광고비만 나가고 문의가 없다면, 무엇을 봐야 하나요?</h2>

      <p>"광고는 효과가 없다"고 결론 내리기 전에 아래 네 가지를 먼저 확인해 보세요. 대부분 이 중 하나에서 새고 있습니다.</p>

      <div style="margin:24px 0;">
        <div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
          <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">어떤 검색어로 클릭됐나요?</p>
          <p style="margin:0;color:#374151;line-height:1.9;">광고 관리 화면의 보고서에서 실제로 클릭된 검색어를 확인하세요. "요양보호사 구인", "요양보호사 자격증", "방문요양 창업"처럼 <strong>보호자가 아닌 사람의 검색어</strong>에 돈이 나가고 있다면, 그 단어를 <strong>제외 키워드</strong>로 등록합니다.</p>
        </div>
        <div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
          <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">광고 문구와 연결 화면이 맞나요?</p>
          <p style="margin:0;color:#374151;line-height:1.9;">광고에는 "등급 신청부터 도와드립니다"라고 써 놓고, 누르면 센터 인사말만 나오는 홈페이지로 간다면 보호자는 바로 나갑니다. <strong>광고에서 약속한 내용이 연결 화면 첫 부분</strong>에 있어야 합니다.</p>
        </div>
        <div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
          <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">휴대폰에서 전화 버튼이 보이나요?</p>
          <p style="margin:0;color:#374151;line-height:1.9;">보호자 대부분은 휴대폰으로 검색합니다. 연결 화면을 직접 휴대폰으로 열어서, <strong>스크롤하지 않아도 전화번호나 전화 버튼</strong>이 보이는지 확인하세요.</p>
        </div>
        <div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
          <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">문의가 어디서 왔는지 묻고 있나요?</p>
          <p style="margin:0;color:#374151;line-height:1.9;">상담 전화마다 <strong>"어디서 보고 연락 주셨어요?"</strong> 한 마디만 물어 메모해 두세요. 한 달만 모아도 광고, 플레이스, 블로그, 소개 중 무엇이 실제로 문의를 만드는지 보입니다.</p>
        </div>
      </div>

      <hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">

      <h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">5. 광고에 쓰면 안 되는 문구는 무엇인가요?</h2>

      <p>방문요양센터 광고에는 일반 가게와 다른 규칙이 있습니다. 경쟁이 심한 지역일수록 아래 문구의 유혹이 크지만, <strong>한 번의 광고 문구가 센터 운영 자체를 흔들 수 있습니다.</strong></p>

      <div style="margin:24px 0;">
        <div style="border:1px solid #fecaca;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#fef2f2;">
          <p style="font-weight:700;color:#b91c1c;margin:0 0 8px;">❌ "본인부담금 할인", "본인부담금 면제", "본인부담금 0원"</p>
          <p style="margin:0;color:#374151;line-height:1.9;">노인장기요양보험법 제35조 제5항은 법에서 정한 면제·감경 외에 장기요양기관이 <strong>영리를 목적으로 본인부담금을 면제하거나 감경하는 것</strong>을 금지합니다. 기초생활수급자나 감경 대상자처럼 <strong>법에 따라 본인부담이 줄어드는 경우를 안내하는 것</strong>은 괜찮지만, 센터가 깎아 준다는 뜻으로 읽히는 문구는 안 됩니다.</p>
        </div>
        <div style="border:1px solid #fecaca;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#fef2f2;">
          <p style="font-weight:700;color:#b91c1c;margin:0 0 8px;">❌ "상담만 받아도 선물", "등록 시 ○○ 증정", "소개해 주시면 사례"</p>
          <p style="margin:0;color:#374151;line-height:1.9;">같은 법 제35조 제6항은 <strong>금전, 물품, 향응 그 밖의 이익을 제공하거나 약속하면서</strong> 수급자를 소개·알선·유인하는 것을 금지합니다. 사은품, 현금성 혜택, 소개비가 여기에 해당할 수 있습니다.</p>
        </div>
        <div style="border:1px solid #fecaca;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#fef2f2;">
          <p style="font-weight:700;color:#b91c1c;margin:0 0 8px;">❌ 근거 없는 "지역 1위", "최고", "100% 만족"</p>
          <p style="margin:0;color:#374151;line-height:1.9;">객관적 근거가 없는 최상급 표현은 거짓·과장 광고가 될 수 있고, 보호자에게도 오히려 신뢰를 떨어뜨립니다. 숫자를 쓰려면 <strong>확인 가능한 사실</strong>(예: 운영 연수, 장기요양기관 평가 결과)만 쓰세요.</p>
        </div>
      </div>

      <div style="background:#fff7ed;border-left:4px solid #f97316;padding:20px 24px;border-radius:12px;margin:24px 0;">
        <p style="font-weight:700;color:#c2410c;margin:0 0 8px;">위반하면 어떻게 되나요?</p>
        <p style="margin:0;color:#374151;line-height:1.9;">본인부담금 면제·감경(제35조 제5항)이나 수급자 유인·알선(제35조 제6항)을 위반하면 <strong>2년 이하의 징역 또는 2천만 원 이하의 벌금</strong>에 처할 수 있습니다(제67조). 또 시장·군수·구청장은 <strong>장기요양기관 지정을 취소하거나 6개월 범위에서 업무정지</strong>를 명할 수 있습니다(제37조).</p>
      </div>

      <p>대행사에 광고를 맡기더라도 <strong>광고 문구의 책임은 센터에 있습니다.</strong> 올라가는 문구는 원장님이 직접 한 번씩 확인하세요.</p>

      <p>그렇다면 무엇을 내세워야 할까요? 보호자가 진짜 궁금한 것들입니다. <strong>"등급 신청부터 같이 도와드립니다", "첫 방문 전 요양보호사와 함께 인사드립니다", "○○동·○○동 방문 가능"</strong>처럼 센터가 실제로 하는 일을 구체적으로 적는 문구가 할인 문구보다 오래 갑니다.</p>

      <hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">

      <h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">마무리: 광고는 수도꼭지, 플레이스와 블로그는 물탱크입니다</h2>

      <p>광고를 켜면 물이 나오고, 끄면 바로 멈춥니다. 반면 플레이스와 블로그는 한 번 채워 두면 광고를 끈 뒤에도 보호자를 맞이합니다. 물탱크가 비어 있는데 수도꼭지만 여는 것이 "광고비만 나가는" 상황입니다.</p>

      <ul style="padding-left:20px;line-height:2.4;margin:20px 0;">
        <li>✅ 광고보다 <strong>플레이스·블로그 정리</strong>가 먼저입니다.</li>
        <li>✅ <strong>동네 키워드, 하루 예산 상한, 운영 시간·지역 설정</strong>으로 작게 시작합니다.</li>
        <li>✅ 클릭된 검색어를 보고 <strong>제외 키워드</strong>를 꾸준히 추가합니다.</li>
        <li>✅ 상담 전화마다 <strong>"어디서 보셨어요?"</strong>를 묻고 기록합니다.</li>
        <li>✅ <strong>본인부담금 할인·면제, 사은품·소개비</strong> 문구는 절대 쓰지 않습니다.</li>
      </ul>

      <p>우리 센터가 광고를 켤 준비가 됐는지 궁금하시다면, <a href="/diagnosis" style="color:#2563eb;font-weight:600;">3분 온라인 자가진단</a>으로 먼저 확인해 보세요.</p>

      <!-- 최종 CTA -->
      <div style="background:#ffffff;border:2px solid #2563eb;padding:32px;border-radius:14px;margin:40px 0;text-align:center;color:#1e3a8a;">
        <p style="font-size:1.2rem;font-weight:700;margin-bottom:10px;">광고를 켜기 전에, 무료로 점검해 드립니다</p>
        <p style="color:#374151;margin-bottom:24px;">지금 광고를 해도 되는 상태인지, 먼저 손볼 곳은 어디인지<br>솔직하게 말씀드리겠습니다.</p>
        <a href="/#contact" style="display:inline-block;background:linear-gradient(135deg,#3182f6,#2563eb);color:#fff;padding:16px 40px;border-radius:10px;font-weight:700;text-decoration:none;font-size:1.05rem;">📋 무료 상담 신청하기 →</a>
        <p style="font-size:0.85rem;color:#6b7280;margin-top:16px;">신청하신다고 꼭 진행하셔야 하는 건 아닙니다. 궁금한 점만 물어보셔도 됩니다.</p>
      </div>

      <p style="text-align:center;color:#6b7280;margin-top:16px;">광고비가 헛되지 않는 센터, 케어넥 마케팅이 함께하겠습니다. 💙</p>
    `
  }))
})

app.get('/column/home-care-caregiver-job-posting', (c) => {
  return c.html(getColumnPageHTML({
    slug: 'home-care-caregiver-job-posting',
    id: 21,
    title: '방문요양 요양보호사 구인, 공고를 어떻게 써야 지원자가 연락할까요?',
    description: '요양보호사 구인 공고에 연락이 없다면 시급보다 공고 문장을 먼저 보세요. 동네·시간·어르신 상태를 앞에 쓰는 법, 2027년 최저임금 10,700원 반영, 올릴 곳, 쓰면 안 되는 나이·성별 제한 표현까지 정리했습니다.',
    category: '원장님 실무 Q&A',
    date: '2026.12.06',
    keywords: ['요양보호사 구인', '요양보호사 구인 공고', '요양보호사 구하기', '방문요양 요양보호사 채용', '요양보호사 채용 공고 쓰는 법', '2027 최저임금', '방문요양센터 운영', '방문요양센터 구인', '케어넥 마케팅'],
    content: `
      <p style="font-size:1.1rem; color:#374151; line-height:1.9; margin-bottom:24px;">
        <strong>"공고를 올려도 전화 한 통이 없어요."</strong><br>
        <strong>"수급자 문의는 들어오는데, 보낼 선생님이 없어요."</strong><br>
        <strong>"다른 센터는 어떻게 구하는 건지 모르겠어요."</strong>
      </p>

      <p>원장님, 요즘 방문요양센터에서 가장 많이 듣는 고민입니다. 수급자를 모으는 것만큼 어려운 게 요양보호사 선생님을 구하는 일이죠. 솔직하게 말씀드리겠습니다. 공고가 조용한 이유는 대부분 <strong>시급보다 공고 문장</strong>에 있습니다.</p>

      <div style="background:#f0fdf4;border-left:4px solid #22c55e;padding:22px 26px;border-radius:12px;margin:28px 0;">
        <p style="font-weight:700;color:#15803d;margin:0 0 10px;">한 줄 답</p>
        <p style="margin:0;color:#14532d;line-height:1.9;">요양보호사는 공고에서 <strong>"어디서, 몇 시에 몇 시간, 어떤 어르신"</strong>을 가장 먼저 봅니다. 이 세 가지와 <strong>정확한 시급</strong>을 맨 위에 적은 공고가 연락을 받습니다. "급구", "시급 협의", "친절한 분"만 적힌 공고는 넘겨지기 쉽습니다.</p>
      </div>

      <!-- 케어넥 강점 박스 -->
      <div style="background:linear-gradient(135deg,#eff6ff,#dbeafe);border-left:4px solid #3b82f6;padding:24px 28px;border-radius:12px;margin:32px 0;">
        <p style="font-weight:700;color:#1d4ed8;margin-bottom:12px;">🏆 케어넥 마케팅이 방문요양 홍보에 강한 이유</p>
        <ul style="list-style:none;padding:0;margin:0;line-height:2;">
          <li>✔ <strong>요양보호사 교육원 직접 운영</strong> → 업계 현장을 아는 마케터</li>
          <li>✔ <strong>마케팅 14년 실전 경력</strong> → 검증된 노하우</li>
          <li>✔ <strong>실증 성과</strong>: 오픈 6개월 만에 수급자 70명 돌파, 2호점 확장 실적</li>
        </ul>
      </div>

      <hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">

      <h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">1. 요양보호사는 공고에서 무엇을 먼저 보나요?</h2>

      <p>보호자는 센터를 고를 때 "믿을 수 있는 곳인가"를 봅니다. 요양보호사 선생님은 다릅니다. <strong>"내 생활에 맞는 일인가"</strong>를 먼저 봅니다. 방문요양은 대부분 하루 3시간 안팎의 시간제 근무라, 다른 일정과 맞는지가 가장 중요하기 때문입니다.</p>

      <p>그래서 선생님 입장에서 공고를 보면, 확인할 것이 네 가지로 정리됩니다.</p>

      <div style="margin:24px 0;">
        <div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
          <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">① 어디서 — 근무 지역</p>
          <p style="margin:0;color:#374151;line-height:1.9;">"○○시"가 아니라 <strong>"○○동, ○○아파트 인근"</strong>처럼 동 단위로 적어야 합니다. 집에서 걸어갈 수 있는지, 버스로 몇 정거장인지가 지원 여부를 가릅니다.</p>
        </div>
        <div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
          <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">② 언제 — 요일과 시간</p>
          <p style="margin:0;color:#374151;line-height:1.9;">"오전 근무"보다 <strong>"월~금 오전 9시~12시(3시간)"</strong>가 훨씬 좋습니다. 자녀 등하교, 다른 어르신 방문 일정과 겹치는지 바로 판단할 수 있어야 합니다.</p>
        </div>
        <div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
          <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">③ 어떤 어르신 — 등급과 상태</p>
          <p style="margin:0;color:#374151;line-height:1.9;">성별, 등급, 거동 정도, 치매 여부, 주로 할 일(식사·청소·외출 동행·목욕 등). 선생님들이 가장 걱정하는 건 <strong>"가서 감당할 수 있을까"</strong>입니다. 미리 알려 주는 공고일수록 신뢰가 갑니다.</p>
        </div>
        <div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
          <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">④ 얼마 — 시급과 그 외 지급 항목</p>
          <p style="margin:0;color:#374151;line-height:1.9;">시급은 <strong>숫자로</strong> 적어 주세요. 주휴수당, 교통비, 휴일 근무 수당처럼 실제로 지급하는 항목도 함께 적으면 비교할 때 유리합니다.</p>
        </div>
      </div>

      <p>이 네 가지가 공고 <strong>첫 화면</strong>에 보여야 합니다. 센터 소개, 인사말, "가족 같은 분위기"는 그다음입니다.</p>

      <hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">

      <h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">2. 연락이 안 오는 공고, 무엇이 다른가요?</h2>

      <p>실제로 자주 보이는 공고를 예로 들어 보겠습니다.</p>

      <div style="border:1px solid #fecaca;background:#fef2f2;border-radius:12px;padding:18px 22px;margin:20px 0;">
        <p style="font-weight:700;color:#b91c1c;margin:0 0 8px;">❌ 연락이 잘 안 오는 공고</p>
        <p style="margin:0;color:#374151;line-height:1.9;">[급구] 요양보호사 선생님 모십니다.<br>○○시 방문요양 / 시급 협의 / 경력자 우대<br>성실하고 친절한 분 연락 주세요.</p>
      </div>

      <div style="border:1px solid #bbf7d0;background:#f0fdf4;border-radius:12px;padding:18px 22px;margin:20px 0;">
        <p style="font-weight:700;color:#15803d;margin:0 0 8px;">✅ 고친 공고</p>
        <p style="margin:0;color:#374151;line-height:1.9;">[○○동 ○○아파트] 방문요양 월~금 오전 9~12시 (3시간)<br>
        · 어르신: 80대 여성, 3등급, 지팡이 짚고 실내 보행 가능<br>
        · 주요 업무: 식사 준비, 청소, 병원 동행(월 2회)<br>
        · 시급 ○○,○○○원 + 주휴수당 지급<br>
        · 신규 자격증 취득자 환영, 첫 방문은 사회복지사가 함께 갑니다<br>
        · 문의: 010-○○○○-○○○○ (문자 주시면 바로 연락드립니다)</p>
      </div>

      <p>달라진 점은 네 가지입니다.</p>

      <ul style="padding-left:20px;line-height:2.2;margin:20px 0;">
        <li><strong>제목에 동네와 시간</strong>을 넣었습니다. 목록에서 제목만 보고도 클릭할지 정할 수 있습니다.</li>
        <li><strong>"시급 협의"를 숫자로</strong> 바꿨습니다. "협의"는 "낮다"는 뜻으로 읽히기 쉽습니다.</li>
        <li><strong>어르신 상태와 할 일</strong>을 적어, 막연한 불안을 줄였습니다.</li>
        <li><strong>신규자를 위한 한 줄</strong>을 넣었습니다. 첫 방문 동행처럼 센터가 실제로 하는 지원이라면 꼭 적어 주세요.</li>
      </ul>

      <p>여기서 하나 덧붙이면, 수급자 정보는 <strong>특정 어르신을 알아볼 수 없을 정도로만</strong> 적어야 합니다. 이름, 정확한 주소(동·호수), 병명 같은 개인정보는 공고에 쓰지 않습니다.</p>

      <hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">

      <h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">3. 2027년 바뀌는 처우, 공고에 어떻게 쓰나요?</h2>

      <p>2027년에는 공고에 반영할 만한 변화가 몇 가지 있습니다.</p>

      <div style="margin:24px 0;">
        <div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
          <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">최저임금 시간당 1만 700원</p>
          <p style="margin:0;color:#374151;line-height:1.9;">고용노동부가 고시한 <strong>2027년 최저임금은 시간당 10,700원</strong>입니다(2026년 10,320원에서 380원 인상, 2027년 1월 1일부터). 1월에 올리는 공고의 시급이 이보다 낮으면 안 되고, 12월에 올린 공고도 1월부터 근무한다면 다시 확인해야 합니다.</p>
        </div>
        <div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
          <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">유급휴일 가산율 60%</p>
          <p style="margin:0;color:#374151;line-height:1.9;">2027년부터 방문요양 유급휴일 가산율이 60%로 오릅니다. 휴일 근무를 맡을 선생님을 구할 때, 센터가 실제로 지급하는 <strong>휴일 근무 수당</strong>을 숫자로 적어 주면 효과가 큽니다.</p>
        </div>
        <div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
          <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">원거리 교통비 30% 인상</p>
          <p style="margin:0;color:#374151;line-height:1.9;">섬·벽지처럼 이동 거리가 긴 지역을 맡는 센터라면, 선생님께 지급하는 <strong>교통비</strong>를 공고에 분명히 적어 주세요. 먼 거리 근무를 꺼리는 이유는 대부분 교통비입니다.</p>
        </div>
        <div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
          <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">장기근속장려금 인정 범위 확대</p>
          <p style="margin:0;color:#374151;line-height:1.9;">같은 대표자(법인) 안에서 직종을 바꿨다가 돌아와도 이전 근무 기간을 이어서 인정하는 방향으로 바뀝니다. 세부 기준은 최종 고시를 확인한 뒤 공고에 쓰시는 것이 안전합니다.</p>
        </div>
      </div>

      <p>중요한 건 <strong>"제도가 바뀌었다"가 아니라 "우리 센터는 실제로 이렇게 드린다"</strong>를 적는 것입니다. 가산율이 올랐다고 공고에 쓰면서 실제 지급은 다르면 오히려 신뢰를 잃습니다. 제도 변화 전체는 <a href="/column/long-term-care-changes-2027" style="color:#2563eb;font-weight:600;">2027년 장기요양 변화 정리 글</a>에서 확인하실 수 있습니다.</p>

      <hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">

      <h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">4. 공고는 어디에 올려야 하나요?</h2>

      <p>한 곳에만 올리고 기다리면 연락이 적습니다. 선생님들이 일자리를 찾는 곳은 여러 군데로 나뉘어 있기 때문입니다.</p>

      <div style="margin:24px 0;">
        <div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
          <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">고용24 (고용노동부)</p>
          <p style="margin:0;color:#374151;line-height:1.9;">무료로 올릴 수 있는 공공 구인 사이트입니다. 고용센터 상담을 통해 일자리를 찾는 분들도 보기 때문에 기본으로 올려 두세요.</p>
        </div>
        <div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
          <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">지역 요양보호사 교육원</p>
          <p style="margin:0;color:#374151;line-height:1.9;">막 자격을 딴 신규 선생님을 만날 수 있는 곳입니다. 교육원에 공고를 부탁하거나 실습 연계를 맺어 두면, 수료 시기마다 꾸준히 지원자를 만날 수 있습니다. 신규 선생님에게는 <strong>"처음이라도 괜찮다"는 한 줄</strong>이 시급만큼 중요합니다.</p>
        </div>
        <div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
          <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">당근 같은 동네 기반 앱</p>
          <p style="margin:0;color:#374151;line-height:1.9;">방문요양은 "가까운 곳"이 가장 중요해서 동네 기반 앱과 잘 맞습니다. 제목에 동네 이름과 시간을 꼭 넣으세요.</p>
        </div>
        <div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
          <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">요양 분야 구인 사이트·지역 카페</p>
          <p style="margin:0;color:#374151;line-height:1.9;">경력 선생님이 많이 보는 곳입니다. 카페는 게시판 규칙(구인 글 허용 여부)을 먼저 확인하세요.</p>
        </div>
        <div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
          <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">우리 센터 블로그·플레이스</p>
          <p style="margin:0;color:#374151;line-height:1.9;">지원자도 공고를 본 뒤 센터 이름을 검색해 봅니다. 그때 <a href="/column/home-care-naver-place-guide" style="color:#2563eb;font-weight:600;">네이버 플레이스</a>와 블로그가 잘 정리돼 있으면 "믿고 일할 만한 곳"이라는 인상을 줍니다. 상시 채용 안내 글을 블로그에 하나 올려 두는 것도 좋습니다.</p>
        </div>
      </div>

      <p>같은 공고를 여러 곳에 올릴 때는 <strong>올린 날짜와 곳을 메모</strong>해 두세요. 어디서 연락이 왔는지 알면 다음부터 어디에 집중할지 정할 수 있습니다.</p>

      <hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">

      <h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">5. 공고에 쓰면 안 되는 것은 무엇인가요?</h2>

      <p>급한 마음에 무심코 적는 표현이 법에 걸릴 수 있습니다. 꼭 확인해 주세요.</p>

      <div style="margin:24px 0;">
        <div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
          <p style="font-weight:700;color:#b91c1c;margin:0 0 8px;">나이 제한 — "60세 이하", "50대까지"</p>
          <p style="margin:0;color:#374151;line-height:1.9;">「고용상 연령차별금지 및 고령자고용촉진에 관한 법률」은 모집·채용에서 <strong>합리적인 이유 없이 나이로 차별하는 것</strong>을 금지합니다. 요양보호사 선생님 중에는 50·60대가 많습니다. 나이 대신 <strong>필요한 업무</strong>(예: "어르신 이동 보조가 필요합니다")를 적어 주세요.</p>
        </div>
        <div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
          <p style="font-weight:700;color:#b91c1c;margin:0 0 8px;">성별·용모 제한 — "여성만", "인상 좋은 분"</p>
          <p style="margin:0;color:#374151;line-height:1.9;">「남녀고용평등법」은 성별과 용모·키·체중 등을 이유로 채용을 제한하는 것을 금지합니다. 어르신이 같은 성별의 요양보호사를 원하시는 경우처럼 사정이 있다면, 성별을 못 박기보다 <strong>어르신 정보와 업무 내용</strong>을 적어 지원자가 판단하게 하는 편이 안전합니다. 애매하면 노무사나 고용노동부 상담(국번 없이 1350)으로 확인하세요.</p>
        </div>
        <div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
          <p style="font-weight:700;color:#b91c1c;margin:0 0 8px;">실제와 다른 조건</p>
          <p style="margin:0;color:#374151;line-height:1.9;">공고에 적은 시급·시간과 실제 계약이 다르면 분쟁이 되고, 지역에서 평판도 나빠집니다. 선생님들 사이 입소문은 생각보다 빠릅니다. <strong>지킬 수 있는 조건만</strong> 적어 주세요.</p>
        </div>
      </div>

      <p>근로계약을 맺을 때는 임금, 근로시간, 휴일 등 근로조건을 서면으로 알려야 합니다. 공고에 적은 내용과 계약서 내용이 같아야 합니다.</p>

      <hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">

      <h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">마무리: 좋은 구인 공고는 센터의 첫 번째 홍보물입니다</h2>

      <p>오늘 말씀드린 핵심을 정리하면 이렇습니다.</p>

      <ul style="padding-left:20px;line-height:2.4;margin:20px 0;">
        <li>✅ 공고 맨 위에 <strong>동네, 요일·시간, 어르신 상태, 숫자로 적은 시급</strong>을 넣습니다.</li>
        <li>✅ "급구", "시급 협의", "친절한 분" 대신 <strong>구체적인 정보</strong>로 바꿉니다.</li>
        <li>✅ 2027년 <strong>최저임금 10,700원</strong> 이상인지, 휴일 수당·교통비를 실제대로 적었는지 확인합니다.</li>
        <li>✅ 고용24, 교육원, 동네 앱 등 <strong>여러 곳에 올리고</strong> 어디서 연락이 오는지 메모합니다.</li>
        <li>✅ <strong>나이·성별 제한</strong> 표현은 쓰지 않습니다.</li>
      </ul>

      <p>구인 공고는 지원자에게 센터를 처음 보여 주는 글입니다. 읽는 사람이 궁금해할 것부터 답해 주는 원리는 <a href="/column/home-care-blog-topic-guide" style="color:#2563eb;font-weight:600;">보호자에게 읽히는 블로그 글</a>과 똑같습니다. 공고를 보고 센터를 검색했을 때, 잘 정리된 온라인 모습이 있다면 선생님들의 연락도 더 쉬워집니다.</p>

      <p>우리 센터의 온라인 모습이 지금 어느 정도인지 궁금하시다면, <a href="/diagnosis" style="color:#2563eb;font-weight:600;">3분 온라인 자가진단</a>으로 먼저 확인해 보세요.</p>

      <!-- 최종 CTA -->
      <div style="background:#ffffff;border:2px solid #2563eb;padding:32px;border-radius:14px;margin:40px 0;text-align:center;color:#1e3a8a;">
        <p style="font-size:1.2rem;font-weight:700;margin-bottom:10px;">수급자도, 선생님도 찾아오는 센터를 함께 만들어 드립니다</p>
        <p style="color:#374151;margin-bottom:24px;">센터 블로그·플레이스부터 채용 안내 글까지,<br>우리 센터에 맞는 방법을 솔직하게 말씀드리겠습니다.</p>
        <a href="/#contact" style="display:inline-block;background:linear-gradient(135deg,#3182f6,#2563eb);color:#fff;padding:16px 40px;border-radius:10px;font-weight:700;text-decoration:none;font-size:1.05rem;">📋 무료 상담 신청하기 →</a>
        <p style="font-size:0.85rem;color:#6b7280;margin-top:16px;">신청하신다고 꼭 진행하셔야 하는 건 아닙니다. 궁금한 점만 물어보셔도 됩니다.</p>
      </div>

      <p style="text-align:center;color:#6b7280;margin-top:16px;">좋은 선생님과 함께 성장하는 센터, 케어넥 마케팅이 함께하겠습니다. 💙</p>
    `
  }))
})

app.get('/column/long-term-care-changes-2027', (c) => {
  return c.html(getColumnPageHTML({
    slug: 'long-term-care-changes-2027',
    id: 20,
    title: '2027년 장기요양, 방문요양센터는 무엇이 바뀌고 무엇을 준비해야 하나요?',
    description: '2027년 장기요양 재가급여 한도액이 1등급 289만 1,400원, 2등급 268만 2,300원으로 오르고 방문요양 횟수와 요양보호사 처우 기준도 바뀝니다. 보건복지부 발표를 바탕으로 방문요양센터가 1월 전에 준비할 것을 정리했습니다.',
    category: '원장님 실무 Q&A',
    date: '2026.12.06',
    keywords: ['2027 장기요양', '2027 장기요양 수가', '2027 재가급여 한도액', '2027 방문요양 변화', '2027 장기요양보험료', '장기요양 제도 변화', '방문요양센터 운영', '종일방문요양 수가', '통합재가서비스', '케어넥 마케팅'],
    content: `
      <p style="font-size:1.1rem; color:#374151; line-height:1.9; margin-bottom:24px;">
        <strong>"내년에 장기요양이 바뀐다는데, 뭐가 바뀌는지 정리가 안 돼요."</strong><br>
        <strong>"보호자가 물어보시면 뭐라고 설명해야 하죠?"</strong><br>
        <strong>"우리 센터에는 득인가요, 실인가요?"</strong>
      </p>

      <p>원장님, 연말이면 꼭 나오는 질문들입니다. 2027년 장기요양 변화를 방문요양센터 운영 관점에서만 추려 정리해 드리겠습니다.</p>

      <div style="background:#f8fafc;border:1px solid #e5e7eb;border-radius:10px;padding:14px 18px;margin:20px 0;font-size:0.92rem;color:#4b5563;line-height:1.8;">
        📅 이 글은 <strong>2026년 10월 30일 보건복지부 장기요양위원회 의결 내용</strong>을 기준으로 썼습니다. 최종 고시가 나오면 내용을 갱신하겠습니다. (작성: 2026년 12월 6일)
      </div>

      <div style="background:#f0fdf4;border-left:4px solid #22c55e;padding:22px 26px;border-radius:12px;margin:28px 0;">
        <p style="font-weight:700;color:#15803d;margin:0 0 10px;">한 줄 답</p>
        <p style="margin:0;color:#14532d;line-height:1.9;">2027년의 핵심은 <strong>1·2등급 중증 어르신의 재가급여 월 한도액이 30만 원 넘게 오르는 것</strong>과 <strong>요양보호사 처우 개선</strong>입니다. 1월이 오기 전에 <strong>중증 수급자의 급여계획과 보호자 안내</strong>부터 점검하시는 것이 좋습니다.</p>
      </div>

      <!-- 케어넥 강점 박스 -->
      <div style="background:linear-gradient(135deg,#eff6ff,#dbeafe);border-left:4px solid #3b82f6;padding:24px 28px;border-radius:12px;margin:32px 0;">
        <p style="font-weight:700;color:#1d4ed8;margin-bottom:12px;">🏆 케어넥 마케팅이 방문요양 홍보에 강한 이유</p>
        <ul style="list-style:none;padding:0;margin:0;line-height:2;">
          <li>✔ <strong>요양보호사 교육원 직접 운영</strong> → 업계 현장을 아는 마케터</li>
          <li>✔ <strong>마케팅 14년 실전 경력</strong> → 검증된 노하우</li>
          <li>✔ <strong>실증 성과</strong>: 오픈 6개월 만에 수급자 70명 돌파, 2호점 확장 실적</li>
        </ul>
      </div>

      <hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">

      <h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">1. 2027년 장기요양, 무엇이 정해졌나요?</h2>

      <p>보건복지부 발표에서 방문요양센터와 직접 관련된 숫자만 모았습니다.</p>

      <div style="margin:24px 0;">
        <div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 12px;background:#ffffff;">
          <p style="font-weight:700;color:#1d4ed8;margin:0 0 6px;">재가급여 월 한도액 (방문요양·방문목욕·방문간호·주야간보호·단기보호)</p>
          <ul style="padding-left:18px;margin:0;line-height:2;color:#374151;">
            <li>1등급: 2,512,900원 → <strong>2,891,400원</strong> (+378,500원)</li>
            <li>2등급: 2,331,200원 → <strong>2,682,300원</strong> (+351,100원)</li>
            <li>3~5등급·인지지원등급: 등급별로 소폭 인상 (전체 인상 폭은 등급별 2만 3,880원 ~ 37만 8,500원)</li>
          </ul>
        </div>
        <div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 12px;background:#ffffff;">
          <p style="font-weight:700;color:#1d4ed8;margin:0 0 6px;">방문요양 월 최대 이용 횟수 (3시간 기준)</p>
          <ul style="padding-left:18px;margin:0;line-height:2;color:#374151;">
            <li>1등급: 44회 → <strong>48회</strong></li>
            <li>2등급: 40회 → <strong>45회</strong></li>
          </ul>
        </div>
        <div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 12px;background:#ffffff;">
          <p style="font-weight:700;color:#1d4ed8;margin:0 0 6px;">수가·처우</p>
          <ul style="padding-left:18px;margin:0;line-height:2;color:#374151;">
            <li>종일방문요양 1회 수가: 177,680원 → <strong>206,030원</strong> (주휴수당 반영)</li>
            <li>유급휴일에 방문요양 제공 시 가산율 <strong>60%</strong>로 상향</li>
            <li>섬·벽지 원거리 교통비 <strong>30%</strong> 인상 (2014년 이후 처음)</li>
          </ul>
        </div>
        <div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0;background:#ffffff;">
          <p style="font-weight:700;color:#1d4ed8;margin:0 0 6px;">보험료</p>
          <ul style="padding-left:18px;margin:0;line-height:2;color:#374151;">
            <li>장기요양보험료율: 0.9448% → <strong>0.9994%</strong> (5.78% 인상)</li>
            <li>세대당 월평균 보험료: 19,029원 → <strong>20,129원</strong> (+1,100원)</li>
          </ul>
        </div>
      </div>

      <p style="font-size:0.9rem;color:#6b7280;">출처: 보건복지부 보도자료 「중증 어르신 재가 돌봄 월 이용 한도액 최대 37만 원 인상」(2026.10.30). 3~5등급·인지지원등급의 등급별 금액은 최종 고시 확인 후 추가하겠습니다.</p>

      <hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">

      <h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">2. 우리 센터 수급자에게는 무엇이 달라지나요?</h2>

      <p>변화가 큰 쪽은 <strong>1·2등급 중증 어르신</strong>입니다. 정부가 이번 인상의 목적을 "중증 어르신이 살던 집에서 더 충분히 돌봄을 받도록"이라고 밝힌 만큼, 한도가 늘어난 만큼 <strong>방문 횟수나 시간을 늘릴 여지</strong>가 생깁니다.</p>

      <p>반면 3~5등급 어르신은 인상 폭이 작아, 이용 방식이 크게 달라지지는 않을 가능성이 큽니다.</p>

      <p>여기서 원장님이 꼭 챙기셔야 할 점이 있습니다.</p>

      <p style="background:#fffbeb;border-left:4px solid #f59e0b;padding:16px 20px;border-radius:8px;font-weight:600;color:#92400e;margin:20px 0;">
        이용을 늘리면 본인부담금도 함께 늘어납니다. 보호자께 '한도가 늘었다'는 소식과 함께 '이용을 늘리면 부담도 늘어난다'는 점을 같이 설명해야 오해가 없습니다.
      </p>

      <p>예를 들어 재가급여 본인부담률이 15%인 일반 수급자가 늘어난 한도를 모두 쓴다면, 본인부담금은 <strong>1등급 월 약 5만 7천 원, 2등급 월 약 5만 3천 원</strong> 늘어납니다. (감경·면제 대상자는 다릅니다.) 이 숫자를 미리 알려 드리면, 보호자는 "설명을 잘해 주는 센터"로 기억합니다.</p>

      <hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">

      <h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">3. 요양보호사와 센터 운영에는 무엇이 달라지나요?</h2>

      <ul style="padding-left:20px;line-height:2.2;margin:20px 0;">
        <li><strong>종일방문요양 수가 인상</strong> — 주휴수당이 반영되어, 종일방문요양을 제공하는 센터는 인건비 부담을 덜 수 있습니다.</li>
        <li><strong>유급휴일 가산율 60%</strong> — 휴일에 방문요양을 맡는 요양보호사를 배치하기가 한결 수월해집니다. 휴일 근무표를 다시 짜 볼 때입니다.</li>
        <li><strong>원거리 교통비 30% 인상</strong> — 섬·벽지처럼 이동 거리가 긴 지역을 맡는 센터에 해당합니다.</li>
        <li><strong>사회복지사 가산·장기근속장려금 개선</strong> — 방문요양 사회복지사 가산 제도가 손질되고, 장기근속장려금은 같은 대표자(법인) 안에서 직종을 바꿨다가 돌아와도 이전 근무 기간을 이어서 인정하는 방향으로 바뀝니다. 세부 기준은 고시를 확인하셔야 합니다.</li>
      </ul>

      <p>요양보호사를 구하기 어려운 요즘, 처우가 나아지는 부분은 <strong>구인 공고와 면접에서 적극적으로 알릴 거리</strong>이기도 합니다.</p>

      <hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">

      <h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">4. 통합재가 확대, 우리 센터와 무슨 관계가 있나요?</h2>

      <p>통합재가는 한 기관이 방문요양·방문간호·주야간보호 등을 함께 제공하는 방식입니다. 정부는 제공기관을 <strong>2026년 7월 418곳에서 2027년 700곳까지</strong> 늘리겠다고 밝혔습니다.</p>

      <p>여기에 통합재가기관을 중심으로 <strong>정기순회·수시대응형 시범사업</strong>도 추진됩니다. 하루에 여러 번 짧게 방문해 식사·복약·배설을 돕고, 필요할 때 추가로 방문하는 방식으로, 월급제 요양보호사가 배치되고 월정액으로 운영될 예정입니다. (시작 시기와 지역은 아직 발표되지 않았습니다.)</p>

      <p>방문요양만 하는 센터라면 두 가지를 생각해 보실 때입니다.</p>

      <ul style="padding-left:20px;line-height:2.2;margin:20px 0;">
        <li>보호자에게 <strong>"우리 센터만의 강점"</strong>을 더 분명하게 보여 주고 있는지 — 같은 동네에 통합재가기관이 생기면, 보호자는 비교를 시작합니다.</li>
        <li>장기적으로 <strong>통합재가나 시범사업 참여</strong>가 우리 센터에 맞는지 — 지역 공고가 나오면 조건을 살펴보시는 것이 좋습니다.</li>
      </ul>

      <hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">

      <h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">5. 1월이 오기 전에 무엇을 준비해야 하나요?</h2>

      <div style="background:#f8fafc;border-radius:12px;padding:24px 28px;margin:24px 0;border:1px solid #e5e7eb;">
        <p style="font-weight:700;color:#374151;margin-bottom:12px;">✔ 12월 체크리스트</p>
        <ol style="padding-left:20px;margin:0;line-height:2.2;color:#374151;">
          <li><strong>1·2등급 수급자 명단 정리</strong> — 늘어난 한도로 이용을 늘리실 분이 있는지 확인합니다.</li>
          <li><strong>보호자 안내문 준비</strong> — 한도 인상과 본인부담금 변화를 한 장으로 정리해 문자나 우편으로 보냅니다.</li>
          <li><strong>근무표 다시 보기</strong> — 휴일 근무, 종일방문요양 배치를 바뀐 가산 기준에 맞춰 점검합니다.</li>
          <li><strong>최종 고시 확인</strong> — 등급별 금액과 세부 기준은 보건복지부 고시와 국민건강보험공단 안내로 다시 확인합니다.</li>
          <li><strong>블로그·플레이스에 안내 글 올리기</strong> — "2027년 장기요양, 우리 부모님은 무엇이 달라지나요?" 같은 글은 지금 보호자가 가장 많이 찾는 정보입니다.</li>
        </ol>
      </div>

      <p>5번은 특히 놓치지 마세요. 제도가 바뀌는 시기는 보호자가 스스로 검색을 많이 하는 때입니다. 이때 쉽게 정리된 글을 올려 둔 센터가 먼저 발견됩니다. 글을 어떻게 쓰고 어디에 올릴지는 <a href="/column/home-care-blog-topic-guide" style="color:#2563eb;font-weight:600;">방문요양 블로그 주제 정하는 법</a>과 <a href="/column/home-care-naver-place-guide" style="color:#2563eb;font-weight:600;">네이버 플레이스 관리법</a>에 정리해 두었습니다.</p>

      <hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">

      <h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">마무리: 바뀐 제도를 먼저 설명하는 센터가 신뢰받습니다</h2>

      <p>오늘 말씀드린 핵심을 정리하면 이렇습니다.</p>

      <ul style="padding-left:20px;line-height:2.4;margin:20px 0;">
        <li>✅ 2027년 <strong>1등급 재가 한도는 289만 1,400원, 2등급은 268만 2,300원</strong>으로 크게 오릅니다.</li>
        <li>✅ 이용이 늘면 <strong>본인부담금도 늘어난다는 점</strong>을 보호자께 함께 설명해야 합니다.</li>
        <li>✅ 종일방문요양 수가, 유급휴일 가산 등 <strong>요양보호사 처우 관련 기준</strong>이 바뀝니다.</li>
        <li>✅ 통합재가 확대로 <strong>지역 경쟁 구도</strong>가 달라질 수 있습니다.</li>
      </ul>

      <p>제도가 바뀌는 때는 보호자의 불안이 커지는 때이기도 합니다. 그 불안에 가장 먼저, 가장 쉽게 답해 주는 센터가 다음 수급자의 선택을 받습니다.</p>

      <p>우리 센터의 온라인 안내가 지금 어느 정도인지 궁금하시다면, <a href="/diagnosis" style="color:#2563eb;font-weight:600;">3분 온라인 자가진단</a>으로 먼저 확인해 보세요.</p>

      <!-- 최종 CTA -->
      <div style="background:#ffffff;border:2px solid #2563eb;padding:32px;border-radius:14px;margin:40px 0;text-align:center;color:#1e3a8a;">
        <p style="font-size:1.2rem;font-weight:700;margin-bottom:10px;">2027년 보호자 안내 콘텐츠, 같이 준비해드립니다</p>
        <p style="color:#374151;margin-bottom:24px;">바뀌는 제도를 보호자가 이해하기 쉬운 블로그 글과 안내문으로<br>정리하는 방법을 솔직하게 말씀드리겠습니다.</p>
        <a href="/#contact" style="display:inline-block;background:linear-gradient(135deg,#3182f6,#2563eb);color:#fff;padding:16px 40px;border-radius:10px;font-weight:700;text-decoration:none;font-size:1.05rem;">📋 무료 상담 신청하기 →</a>
        <p style="font-size:0.85rem;color:#6b7280;margin-top:16px;">신청하신다고 꼭 진행하셔야 하는 건 아닙니다. 궁금한 점만 물어보셔도 됩니다.</p>
      </div>

      <p style="text-align:center;color:#6b7280;margin-top:16px;">바뀌는 제도 앞에서도 흔들리지 않는 센터, 케어넥 마케팅이 함께하겠습니다. 💙</p>
    `
  }))
})

app.get('/column/home-care-blog-topic-guide', (c) => {
  return c.html(getColumnPageHTML({
    slug: 'home-care-blog-topic-guide',
    id: 19,
    title: '방문요양 블로그, 무슨 주제로 써야 보호자가 찾아올까요?',
    description: '방문요양 블로그 주제는 센터 자랑이 아니라 보호자가 검색하는 질문에서 고릅니다. 등급 신청 전부터 요양원 고민까지 4단계별 블로그 주제 24가지와, 한 편을 쓰는 순서, 꾸준히 운영하는 방법을 정리했습니다.',
    category: '원장님 실무 Q&A',
    date: '2026.12.04',
    keywords: ['방문요양 블로그', '방문요양 블로그 주제', '방문요양센터 블로그 운영', '방문요양 블로그 글감', '주간보호센터 블로그', '방문요양 블로그 마케팅', '방문요양센터 홍보', '방문요양 수급자 모집', '케어넥 마케팅'],
    content: `
      <p style="font-size:1.1rem; color:#374151; line-height:1.9; margin-bottom:24px;">
        <strong>"블로그를 시작하긴 했는데, 뭘 써야 할지 모르겠어요."</strong><br>
        <strong>"쓰다 보면 결국 센터 소개만 반복하게 됩니다."</strong><br>
        <strong>"열심히 써도 아무도 안 읽는 것 같아요."</strong>
      </p>

      <p>원장님, 블로그를 시작한 센터라면 거의 다 한 번은 부딪히는 벽입니다.</p>

      <p>먼저 답부터 드리겠습니다.</p>

      <div style="background:#f0fdf4;border-left:4px solid #22c55e;padding:22px 26px;border-radius:12px;margin:28px 0;">
        <p style="font-weight:700;color:#15803d;margin:0 0 10px;">한 줄 답</p>
        <p style="margin:0;color:#14532d;line-height:1.9;">방문요양 블로그 주제는 <strong>'우리 센터 자랑'이 아니라 '보호자가 검색창에 치는 질문'</strong>에서 고릅니다. <strong>질문 하나가 글 한 편</strong>입니다. 질문은 보호자가 돌봄을 시작하는 순서대로 찾으면 끝없이 나옵니다.</p>
      </div>

      <p>오늘은 그 질문을 어디서 찾는지, 바로 쓸 수 있는 주제 목록, 한 편을 쓰는 방법까지 정리해 드리겠습니다.</p>

      <!-- 케어넥 강점 박스 -->
      <div style="background:linear-gradient(135deg,#eff6ff,#dbeafe);border-left:4px solid #3b82f6;padding:24px 28px;border-radius:12px;margin:32px 0;">
        <p style="font-weight:700;color:#1d4ed8;margin-bottom:12px;">🏆 케어넥 마케팅이 방문요양 홍보에 강한 이유</p>
        <ul style="list-style:none;padding:0;margin:0;line-height:2;">
          <li>✔ <strong>요양보호사 교육원 직접 운영</strong> → 업계 현장을 아는 마케터</li>
          <li>✔ <strong>마케팅 14년 실전 경력</strong> → 검증된 노하우</li>
          <li>✔ <strong>실증 성과</strong>: 오픈 6개월 만에 수급자 70명 돌파, 2호점 확장 실적</li>
        </ul>
      </div>

      <hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">

      <h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">1. 왜 센터 소개 글은 잘 읽히지 않나요?</h2>

      <p>보호자는 처음부터 센터 이름을 검색하지 않습니다. <strong>자기 상황을 검색합니다.</strong></p>

      <div style="background:#f8fafc;border-radius:12px;padding:24px 28px;margin:24px 0;border:1px solid #e5e7eb;">
        <p style="font-weight:700;color:#374151;margin-bottom:12px;">보호자가 실제로 검색하는 말</p>
        <ul style="list-style:none;padding:0;margin:0;line-height:2.2;color:#4b5563;">
          <li>🔍 "어머니 치매 초기 집에서 어떻게 돌보나요"</li>
          <li>🔍 "장기요양등급 신청 어떻게 하나요"</li>
          <li>🔍 "방문요양 요양보호사 바꿀 수 있나요"</li>
        </ul>
      </div>

      <p>"저희 센터는 정성을 다합니다"라는 글은 이런 검색에 걸리지 않습니다. 반대로 <strong>이 질문에 친절하게 답한 글</strong>은 보호자를 블로그로 데려오고, 글 끝에서 자연스럽게 우리 센터를 알게 합니다.</p>

      <p style="background:#fef2f2;border-left:4px solid #ef4444;padding:16px 20px;border-radius:8px;font-weight:600;color:#991b1b;margin:20px 0;">
        센터 소개는 블로그의 '주제'가 아니라, 좋은 답변 글 끝에 붙는 '한 문단'입니다.
      </p>

      <hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">

      <h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">2. 보호자는 어떤 질문을 검색하나요?</h2>

      <p>보호자의 질문은 돌봄이 진행되는 순서를 따라갑니다. 이 4단계만 기억하시면 글감이 떨어지지 않습니다.</p>

      <ul style="padding-left:20px;line-height:2.2;margin:20px 0;">
        <li><strong>① 등급 신청 전</strong> — "부모님이 예전 같지 않은데, 뭐부터 해야 하지?"</li>
        <li><strong>② 등급을 받은 뒤</strong> — "등급이 나왔는데, 어떤 서비스를 어떻게 고르지?"</li>
        <li><strong>③ 서비스를 이용하는 중</strong> — "요양보호사와 잘 맞을까? 이럴 땐 어떻게 하지?"</li>
        <li><strong>④ 다른 선택지를 고민할 때</strong> — "주간보호나 요양원으로 옮겨야 할까?"</li>
      </ul>

      <p>각 단계마다 보호자는 불안하고, 물어볼 곳이 마땅치 않습니다. <strong>그 질문에 먼저 답해 둔 센터가 믿음을 얻습니다.</strong></p>

      <hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">

      <h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">3. 바로 쓸 수 있는 블로그 주제는 무엇인가요?</h2>

      <p>4단계별로 바로 쓸 수 있는 주제 24가지입니다. 제목 그대로 쓰셔도 되고, 우리 센터 지역 이름을 붙이면(예: "○○동") 더 좋습니다.</p>

      <div style="margin:24px 0;">
        <div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
          <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">① 등급 신청 전</p>
          <ul style="padding-left:18px;margin:0;line-height:2;color:#374151;">
            <li>부모님이 예전 같지 않을 때, 가장 먼저 확인할 것</li>
            <li>장기요양등급 신청, 어디서 어떻게 하나요?</li>
            <li>등급 판정 방문조사 때 보호자가 준비할 것</li>
            <li>치매 초기 증상, 가족이 놓치기 쉬운 신호</li>
            <li>혼자 사시는 부모님, 돌봄은 어디서부터 알아봐야 할까요?</li>
            <li>방문요양이란 무엇이고, 누가 받을 수 있나요?</li>
          </ul>
        </div>
        <div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
          <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">② 등급을 받은 뒤</p>
          <ul style="padding-left:18px;margin:0;line-height:2;color:#374151;">
            <li>등급이 나왔다면, 다음에 할 일 순서</li>
            <li>방문요양과 주간보호, 우리 부모님께 맞는 것은?</li>
            <li>방문요양센터 고를 때 꼭 물어봐야 할 질문</li>
            <li>첫 상담에서는 무엇을 이야기하나요?</li>
            <li>요양보호사는 어떻게 정해지나요?</li>
            <li>방문요양 첫 주, 가족이 알아두면 좋은 것</li>
          </ul>
        </div>
        <div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
          <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">③ 서비스 이용 중</p>
          <ul style="padding-left:18px;margin:0;line-height:2;color:#374151;">
            <li>요양보호사가 해주는 일과 할 수 없는 일</li>
            <li>요양보호사와 잘 맞지 않을 때 어떻게 하나요?</li>
            <li>어르신이 돌봄을 거부하실 때, 가족이 할 수 있는 말</li>
            <li>치매 어르신과 대화할 때 피해야 할 말</li>
            <li>여름·겨울철 어르신 건강 관리, 집에서 챙길 것</li>
            <li>집 안 낙상 사고를 줄이는 방법</li>
          </ul>
        </div>
        <div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
          <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">④ 다른 선택지를 고민할 때</p>
          <ul style="padding-left:18px;margin:0;line-height:2;color:#374151;">
            <li>방문요양에서 주간보호로 바꿀 때 알아둘 것</li>
            <li>요양원 입소를 고민할 때 가족이 먼저 생각할 것</li>
            <li>어르신 상태가 달라졌을 때, 등급 변경은 어떻게 하나요?</li>
            <li>가족 돌봄에 지쳤을 때 도움받을 수 있는 곳</li>
            <li>병원 퇴원 후 집에서 돌봄을 이어가는 방법</li>
            <li>먼 곳에 사는 자녀가 부모님 돌봄을 챙기는 방법</li>
          </ul>
        </div>
      </div>

      <p>이 목록만으로도 <strong>주 1편씩 반년</strong>을 쓸 수 있습니다. 그리고 상담하면서 보호자께 실제로 받은 질문은 이 목록보다 더 좋은 글감입니다. 상담 노트에 질문을 적어 두는 습관을 들이시면 좋습니다.</p>

      <hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">

      <h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">4. 한 편은 어떻게 쓰면 되나요?</h2>

      <p>글솜씨보다 <strong>순서</strong>가 중요합니다. 아래 네 단계만 지키시면 됩니다.</p>

      <div style="background:#f8fafc;border-radius:12px;padding:24px 28px;margin:24px 0;border:1px solid #e5e7eb;">
        <ol style="padding-left:20px;margin:0;line-height:2.2;color:#374151;">
          <li><strong>제목은 질문 그대로</strong> — "요양보호사와 잘 맞지 않을 때 어떻게 하나요?"</li>
          <li><strong>첫 문단에 답부터</strong> — 보호자는 답을 찾으러 왔습니다. 결론을 아끼지 마세요.</li>
          <li><strong>우리 센터의 경험 한 가지</strong> — "저희 센터에서는 이런 경우 이렇게 해결했습니다." 이 한 문단이 다른 블로그와의 차이를 만듭니다.</li>
          <li><strong>마지막에 상담 안내</strong> — "비슷한 고민이 있으시면 편하게 전화 주세요" 정도면 충분합니다.</li>
        </ol>
      </div>

      <p>그리고 꼭 지켜야 할 것이 하나 있습니다.</p>

      <p style="background:#fffbeb;border-left:4px solid #f59e0b;padding:16px 20px;border-radius:8px;font-weight:600;color:#92400e;margin:20px 0;">
        어르신의 이름, 얼굴, 병명처럼 누구인지 알 수 있는 내용은 쓰지 마세요. 경험을 쓸 때는 상황만 남기고, 사람은 알아볼 수 없게 바꿔야 합니다.
      </p>

      <p>장기요양등급이나 본인부담금처럼 <strong>제도에 관한 내용</strong>은 바뀌는 경우가 있으니, 국민건강보험공단 안내를 확인하고 쓰시는 것이 안전합니다.</p>

      <hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">

      <h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">5. 얼마나 자주 써야 하나요?</h2>

      <p><strong>많이 쓰는 것보다 꾸준히 쓰는 것</strong>이 중요합니다. 한 달에 열 편을 몰아 쓰고 석 달 쉬는 것보다, 일주일에 한 편씩 반년을 쓰는 쪽이 훨씬 강합니다.</p>

      <ul style="padding-left:20px;line-height:2.2;margin:20px 0;">
        <li><strong>요일을 정해 두세요</strong> — 예를 들어 "매주 화요일 오전"처럼 정해 두면 미루지 않게 됩니다.</li>
        <li><strong>한 달 치 주제를 미리 뽑아 두세요</strong> — 위 표에서 네 개를 골라 두면, 쓸 때마다 고민할 필요가 없습니다.</li>
        <li><strong>쓴 글은 한 번 더 쓰세요</strong> — 블로그 글을 짧게 줄여 네이버 플레이스 '소식'에 올리면, 플레이스도 함께 살아납니다.</li>
      </ul>

      <p>플레이스 소식과 리뷰 관리는 <a href="/column/home-care-naver-place-guide" style="color:#2563eb;font-weight:600;">방문요양센터 네이버 플레이스, 무엇부터 해야 상담 전화가 올까요?</a>에서 자세히 정리했습니다.</p>

      <hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">

      <h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">마무리: 블로그는 보호자의 질문에 미리 답해 두는 곳입니다</h2>

      <p>오늘 말씀드린 핵심을 정리하면 이렇습니다.</p>

      <ul style="padding-left:20px;line-height:2.4;margin:20px 0;">
        <li>✅ 보호자는 센터 이름이 아니라 <strong>자기 상황</strong>을 검색합니다.</li>
        <li>✅ 글감은 <strong>등급 신청 전 → 등급 후 → 이용 중 → 다른 선택지</strong>, 4단계 질문에서 찾습니다.</li>
        <li>✅ 한 편은 <strong>질문 제목 → 첫 문단에 답 → 우리 센터 경험 → 상담 안내</strong> 순서로 씁니다.</li>
        <li>✅ 많이보다 <strong>꾸준히</strong>, 그리고 쓴 글은 플레이스 소식으로 한 번 더 활용합니다.</li>
      </ul>

      <p>보호자가 밤늦게 혼자 검색하다가 원장님 글에서 답을 찾는 순간, 그 센터는 이미 '믿을 만한 곳'이 됩니다.</p>

      <p>지금 우리 센터의 블로그와 플레이스가 어느 정도인지 궁금하시다면, <a href="/diagnosis" style="color:#2563eb;font-weight:600;">3분 온라인 자가진단</a>으로 먼저 확인해 보세요.</p>

      <!-- 최종 CTA -->
      <div style="background:#ffffff;border:2px solid #2563eb;padding:32px;border-radius:14px;margin:40px 0;text-align:center;color:#1e3a8a;">
        <p style="font-size:1.2rem;font-weight:700;margin-bottom:10px;">우리 센터 블로그 주제, 같이 잡아드립니다</p>
        <p style="color:#374151;margin-bottom:24px;">우리 지역 보호자가 실제로 검색하는 질문부터<br>무엇을 먼저 쓰면 좋을지 솔직하게 말씀드리겠습니다.</p>
        <a href="/#contact" style="display:inline-block;background:linear-gradient(135deg,#3182f6,#2563eb);color:#fff;padding:16px 40px;border-radius:10px;font-weight:700;text-decoration:none;font-size:1.05rem;">📋 무료 상담 신청하기 →</a>
        <p style="font-size:0.85rem;color:#6b7280;margin-top:16px;">신청하신다고 꼭 진행하셔야 하는 건 아닙니다. 궁금한 점만 물어보셔도 됩니다.</p>
      </div>

      <p style="text-align:center;color:#6b7280;margin-top:16px;">보호자가 먼저 찾아오는 센터, 케어넥 마케팅이 함께하겠습니다. 💙</p>
    `
  }))
})

app.get('/column/home-care-naver-place-guide', (c) => {
  return c.html(getColumnPageHTML({
    slug: 'home-care-naver-place-guide',
    id: 18,
    title: '방문요양센터 네이버 플레이스, 무엇부터 해야 상담 전화가 올까요?',
    description: '방문요양센터 네이버 플레이스는 등록보다 관리가 중요합니다. 보호자가 지도에서 센터를 비교할 때 보는 5가지와, 원장님이 이번 주에 바로 고칠 수 있는 플레이스 관리 순서, 리뷰를 늘릴 때 하면 안 되는 것까지 정리했습니다.',
    category: '원장님 실무 Q&A',
    date: '2026.12.04',
    keywords: ['방문요양 네이버 플레이스', '방문요양센터 플레이스', '네이버 스마트플레이스 방문요양', '방문요양 플레이스 리뷰', '방문요양 플레이스 관리', '방문요양 플레이스 상위노출', '주간보호센터 네이버 플레이스', '방문요양센터 홍보', '방문요양 수급자 모집', '케어넥 마케팅'],
    content: `
      <p style="font-size:1.1rem; color:#374151; line-height:1.9; margin-bottom:24px;">
        <strong>"네이버 플레이스 등록은 해뒀는데, 전화가 거의 안 옵니다."</strong><br>
        <strong>"리뷰는 어떻게 받아야 하는 건가요?"</strong><br>
        <strong>"플레이스랑 블로그 중에 뭐부터 해야 하죠?"</strong>
      </p>

      <p>원장님, 상담하다 보면 가장 자주 듣는 질문들입니다.</p>

      <p>먼저 답부터 드리겠습니다.</p>

      <div style="background:#f0fdf4;border-left:4px solid #22c55e;padding:22px 26px;border-radius:12px;margin:28px 0;">
        <p style="font-weight:700;color:#15803d;margin:0 0 10px;">한 줄 답</p>
        <p style="margin:0;color:#14532d;line-height:1.9;">네이버 플레이스는 <strong>'등록'해 두는 곳이 아니라, 보호자가 센터를 비교할 때 이기도록 '관리'하는 곳</strong>입니다. 손보는 순서는 <strong>① 기본 정보 → ② 사진 → ③ 소개글 → ④ 소식 → ⑤ 리뷰와 답글</strong>입니다.</p>
      </div>

      <p>오늘은 이 순서대로, 원장님이 이번 주 안에 직접 고칠 수 있는 것들만 정리해 드리겠습니다.</p>

      <!-- 케어넥 강점 박스 -->
      <div style="background:linear-gradient(135deg,#eff6ff,#dbeafe);border-left:4px solid #3b82f6;padding:24px 28px;border-radius:12px;margin:32px 0;">
        <p style="font-weight:700;color:#1d4ed8;margin-bottom:12px;">🏆 케어넥 마케팅이 방문요양 홍보에 강한 이유</p>
        <ul style="list-style:none;padding:0;margin:0;line-height:2;">
          <li>✔ <strong>요양보호사 교육원 직접 운영</strong> → 업계 현장을 아는 마케터</li>
          <li>✔ <strong>마케팅 14년 실전 경력</strong> → 검증된 노하우</li>
          <li>✔ <strong>실증 성과</strong>: 오픈 6개월 만에 수급자 70명 돌파, 2호점 확장 실적</li>
        </ul>
      </div>

      <hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">

      <h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">1. 보호자는 플레이스에서 무엇을 보고 전화하나요?</h2>

      <p>보호자가 센터를 찾는 과정은 거의 비슷합니다. <strong>"○○동 방문요양"을 검색하고, 지도에 뜬 센터 몇 곳을 하나씩 눌러 비교한 다음, 마음에 드는 곳에 전화합니다.</strong></p>

      <p>이때 보호자가 확인하는 것은 다섯 가지입니다.</p>

      <div style="background:#f8fafc;border-radius:12px;padding:24px 28px;margin:24px 0;border:1px solid #e5e7eb;">
        <ul style="list-style:none;padding:0;margin:0;line-height:2.2;color:#4b5563;">
          <li>📍 <strong>가까운가, 연락은 잘 되는가</strong> — 주소, 서비스 지역, 전화번호, 운영 시간</li>
          <li>📷 <strong>어떤 곳인가</strong> — 사무실과 사람이 보이는 사진</li>
          <li>📝 <strong>우리 부모님께 맞는가</strong> — 소개글에 적힌 돌봄 내용과 상담 절차</li>
          <li>💬 <strong>다른 가족은 어땠나</strong> — 리뷰</li>
          <li>🔄 <strong>지금도 잘 운영되는 곳인가</strong> — 최근 소식, 리뷰 답글</li>
        </ul>
      </div>

      <p>보호자는 이 다섯 가지를 <strong>몇 분 안에, 여러 센터를 나란히 놓고</strong> 봅니다. 서비스 품질이 비슷하다면, 이 화면에서 더 믿음이 가는 센터가 전화를 받습니다.</p>

      <hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">

      <h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">2. 등록은 했는데 전화가 안 오는 센터, 무엇이 다른가요?</h2>

      <p>현장에서 플레이스를 점검해 보면, 전화가 안 오는 센터에는 공통된 빈틈이 있습니다.</p>

      <div style="overflow-x:auto;margin:24px 0;">
        <table style="width:100%;border-collapse:collapse;font-size:0.95rem;min-width:520px;">
          <thead>
            <tr style="background:#f1f5f9;">
              <th style="padding:12px 14px;text-align:left;border-bottom:2px solid #e2e8f0;">항목</th>
              <th style="padding:12px 14px;text-align:left;border-bottom:2px solid #e2e8f0;">흔한 빈틈</th>
              <th style="padding:12px 14px;text-align:left;border-bottom:2px solid #e2e8f0;">보호자가 느끼는 것</th>
            </tr>
          </thead>
          <tbody>
            <tr><td style="padding:12px 14px;border-bottom:1px solid #e5e7eb;">사진</td><td style="padding:12px 14px;border-bottom:1px solid #e5e7eb;">간판이나 로고 한 장뿐</td><td style="padding:12px 14px;border-bottom:1px solid #e5e7eb;">"어떤 사람들이 하는 곳이지?"</td></tr>
            <tr><td style="padding:12px 14px;border-bottom:1px solid #e5e7eb;">소개글</td><td style="padding:12px 14px;border-bottom:1px solid #e5e7eb;">"정성을 다하겠습니다" 한두 줄</td><td style="padding:12px 14px;border-bottom:1px solid #e5e7eb;">"다른 곳이랑 뭐가 다르지?"</td></tr>
            <tr><td style="padding:12px 14px;border-bottom:1px solid #e5e7eb;">운영 시간·전화</td><td style="padding:12px 14px;border-bottom:1px solid #e5e7eb;">비어 있거나, 걸어도 안 받는 번호</td><td style="padding:12px 14px;border-bottom:1px solid #e5e7eb;">"연락이 잘 안 되는 곳인가?"</td></tr>
            <tr><td style="padding:12px 14px;border-bottom:1px solid #e5e7eb;">소식</td><td style="padding:12px 14px;border-bottom:1px solid #e5e7eb;">마지막 글이 1년 전</td><td style="padding:12px 14px;border-bottom:1px solid #e5e7eb;">"지금도 운영하나?"</td></tr>
            <tr><td style="padding:12px 14px;">리뷰</td><td style="padding:12px 14px;">리뷰가 없거나, 답글이 하나도 없음</td><td style="padding:12px 14px;">"관리가 안 되는 곳 같다"</td></tr>
          </tbody>
        </table>
      </div>

      <p style="background:#fef2f2;border-left:4px solid #ef4444;padding:16px 20px;border-radius:8px;font-weight:600;color:#991b1b;margin:20px 0;">
        보호자는 빈칸을 '아직 안 채웠구나'로 읽지 않습니다. '관리가 안 되는 곳'으로 읽습니다.
      </p>

      <hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">

      <h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">3. 이번 주에 무엇부터 고치면 되나요?</h2>

      <p>아래 순서대로 하시면 됩니다. 앞의 것일수록 시간은 적게 들고 효과는 바로 보입니다.</p>

      <h3 style="font-size:1.2rem;font-weight:700;color:#1d4ed8;margin:32px 0 12px;">① 기본 정보 — 30분이면 끝납니다</h3>
      <ul style="padding-left:20px;line-height:2;margin:12px 0 20px;">
        <li><strong>센터 이름</strong>은 간판, 장기요양기관 지정 명칭과 똑같이 맞춥니다. 이름이 다르면 보호자가 같은 곳인지 헷갈립니다.</li>
        <li><strong>전화번호</strong>는 실제로 받을 수 있는 번호로 둡니다. 사무실이 자주 비면 휴대폰 착신을 걸어 두세요.</li>
        <li><strong>운영 시간</strong>과 <strong>서비스 지역</strong>(예: ○○구 전 지역)을 빠짐없이 적습니다.</li>
        <li><strong>대표 키워드</strong> 칸에는 보호자가 실제로 검색하는 말("○○동 방문요양", "치매 방문요양" 등)을 넣습니다.</li>
      </ul>

      <h3 style="font-size:1.2rem;font-weight:700;color:#1d4ed8;margin:32px 0 12px;">② 사진 — '사람'이 보여야 합니다</h3>
      <ul style="padding-left:20px;line-height:2;margin:12px 0 20px;">
        <li>상담 공간과 사무실 내부, 원장님과 사회복지사가 함께 나온 사진을 올립니다.</li>
        <li>요양보호사 교육 모습, 장기요양기관 지정서처럼 믿음을 주는 자료도 좋습니다.</li>
        <li>어르신이 나오는 사진은 <strong>반드시 본인과 보호자의 동의</strong>를 받고, 얼굴이 드러나지 않게 찍는 편이 안전합니다.</li>
      </ul>

      <h3 style="font-size:1.2rem;font-weight:700;color:#1d4ed8;margin:32px 0 12px;">③ 소개글 — 보호자의 질문 순서대로 씁니다</h3>
      <p>소개글은 "최선을 다하겠습니다"가 아니라, 보호자가 전화해서 물어볼 내용에 미리 답하는 글이어야 합니다.</p>
      <div style="background:#f8fafc;border-radius:12px;padding:20px 24px;margin:16px 0 20px;border:1px solid #e5e7eb;line-height:2;color:#374151;">
        누가 운영하는 곳인가요? → 어떤 어르신을 주로 돌보나요? (치매, 거동 불편 등) → 요양보호사는 어떻게 정해지나요? → 상담은 어떻게 진행되나요? → 장기요양등급 신청도 도와주나요?
      </div>

      <h3 style="font-size:1.2rem;font-weight:700;color:#1d4ed8;margin:32px 0 12px;">④ 소식 — 한 달에 두세 번이면 충분합니다</h3>
      <p>거창한 글이 아니어도 됩니다. 요양보호사 교육 소식, 폭염·독감철 어르신 건강 안내, 장기요양등급 신청 방법처럼 <strong>보호자에게 도움이 되는 짧은 글</strong>이면 됩니다. 최근 날짜의 소식 하나가 "지금도 잘 운영되는 곳"이라는 신호가 됩니다.</p>

      <h3 style="font-size:1.2rem;font-weight:700;color:#1d4ed8;margin:32px 0 12px;">⑤ 리뷰와 답글 — 답글이 리뷰만큼 중요합니다</h3>
      <p>서비스를 받고 계신 가족 중 만족하시는 분께, 문자로 리뷰 링크를 보내 정중하게 부탁드리는 것으로 충분합니다. 그리고 <strong>모든 리뷰에 답글</strong>을 다세요. 보호자는 리뷰보다 답글에서 센터의 태도를 읽습니다.</p>
      <p>단, 답글에 <strong>어르신 이름이나 병명 같은 개인정보는 절대 쓰지 마세요.</strong> 좋은 뜻으로 쓴 답글이 오히려 문제가 될 수 있습니다.</p>

      <hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">

      <h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">4. 리뷰를 늘릴 때, 하면 안 되는 것은 무엇인가요?</h2>

      <p>급한 마음에 무리하면 지금까지 쌓은 신뢰까지 잃습니다. 다음 세 가지는 피하셔야 합니다.</p>

      <ul style="padding-left:20px;line-height:2.2;margin:20px 0;">
        <li>❌ <strong>대가를 주고 받는 리뷰</strong> — 네이버 운영 정책에 걸릴 수 있고, 보호자도 금방 알아챕니다.</li>
        <li>❌ <strong>직원이나 지인이 쓴 가짜 리뷰</strong> — 비슷한 말투의 리뷰가 몰리면 오히려 의심을 삽니다.</li>
        <li>❌ <strong>본인부담금 면제·할인을 내세운 홍보</strong> — 장기요양기관이 본인부담금을 면제하거나 깎아 주며 수급자를 모으는 것은 <strong>노인장기요양보험법으로 금지된 행위</strong>입니다. 플레이스 소개글과 소식에도 쓰시면 안 됩니다.</li>
      </ul>

      <p style="background:#fffbeb;border-left:4px solid #f59e0b;padding:16px 20px;border-radius:8px;font-weight:600;color:#92400e;margin:20px 0;">
        리뷰는 빨리 늘리는 것보다, 진짜 가족의 목소리가 꾸준히 쌓이는 것이 훨씬 강합니다.
      </p>

      <hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">

      <h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">5. 플레이스만 잘하면 되나요, 블로그도 해야 하나요?</h2>

      <p>둘은 하는 일이 다릅니다.</p>

      <ul style="padding-left:20px;line-height:2.2;margin:20px 0;">
        <li><strong>플레이스</strong>는 센터를 <strong>찾은 보호자가 전화할지 결정하는 곳</strong>입니다.</li>
        <li><strong>블로그</strong>는 아직 센터를 모르는 보호자가 <strong>"치매 어머니 방문요양 어떻게 시작하나요?" 같은 질문을 검색하다가 우리 센터를 처음 알게 되는 곳</strong>입니다.</li>
      </ul>

      <p>그래서 순서는 <strong>플레이스를 먼저 정비하고, 그다음 블로그로 찾아오는 보호자를 늘리는 것</strong>이 맞습니다. 블로그로 사람을 모아도, 마지막에 들르는 플레이스가 비어 있으면 전화로 이어지지 않기 때문입니다.</p>

      <p>블로그로 보호자에게 먼저 발견되는 방법은 <a href="/column/home-care-online-marketing-guide" style="color:#2563eb;font-weight:600;">방문요양센터 홍보, 보호자가 먼저 연락하게 만드는 온라인 전략</a>에서 자세히 다뤘습니다.</p>

      <p>당장 무슨 주제로 써야 할지 막막하시다면, <a href="/column/home-care-blog-topic-guide" style="color:#2563eb;font-weight:600;">방문요양 블로그, 무슨 주제로 써야 보호자가 찾아올까요?</a>에 바로 쓸 수 있는 주제 24가지를 정리해 두었습니다.</p>

      <hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">

      <h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">마무리: 플레이스는 센터의 '두 번째 상담실'입니다</h2>

      <p>오늘 말씀드린 핵심을 정리하면 이렇습니다.</p>

      <ul style="padding-left:20px;line-height:2.4;margin:20px 0;">
        <li>✅ 보호자는 지도에서 <strong>여러 센터를 나란히 놓고</strong> 비교한 뒤 전화합니다.</li>
        <li>✅ 손보는 순서는 <strong>기본 정보 → 사진 → 소개글 → 소식 → 리뷰와 답글</strong>입니다.</li>
        <li>✅ 소개글은 <strong>보호자가 전화해서 물어볼 질문</strong>에 미리 답하는 글이어야 합니다.</li>
        <li>✅ 가짜 리뷰와 <strong>본인부담금 할인 홍보</strong>는 신뢰와 센터를 함께 위험하게 합니다.</li>
      </ul>

      <p>원장님이 직접 상담하지 못하는 시간에도, 플레이스는 보호자를 맞이하고 있습니다. 그 상담실이 잘 정돈되어 있는지 이번 주에 한 번 살펴보세요.</p>

      <p>우리 센터 플레이스가 지금 몇 점인지 궁금하시다면, <a href="/diagnosis" style="color:#2563eb;font-weight:600;">3분 온라인 자가진단</a>으로 먼저 확인해 보실 수 있습니다.</p>

      <!-- 최종 CTA -->
      <div style="background:#ffffff;border:2px solid #2563eb;padding:32px;border-radius:14px;margin:40px 0;text-align:center;color:#1e3a8a;">
        <p style="font-size:1.2rem;font-weight:700;margin-bottom:10px;">우리 센터 네이버 플레이스, 무료로 점검해드립니다</p>
        <p style="color:#374151;margin-bottom:24px;">보호자 눈에 무엇이 비어 보이는지, 무엇부터 고치면 되는지<br>솔직하게 말씀드리겠습니다.</p>
        <a href="/#contact" style="display:inline-block;background:linear-gradient(135deg,#3182f6,#2563eb);color:#fff;padding:16px 40px;border-radius:10px;font-weight:700;text-decoration:none;font-size:1.05rem;">📋 무료 상담 신청하기 →</a>
        <p style="font-size:0.85rem;color:#6b7280;margin-top:16px;">신청하신다고 꼭 진행하셔야 하는 건 아닙니다. 궁금한 점만 물어보셔도 됩니다.</p>
      </div>

      <p style="text-align:center;color:#6b7280;margin-top:16px;">보호자가 먼저 믿고 전화하는 센터, 케어넥 마케팅이 함께하겠습니다. 💙</p>
    `
  }))
})

app.get('/column/seo-marketing-strategy', (c) => {
  return c.html(getColumnPageHTML({
    slug: 'seo-marketing-strategy',
    id: 1,
    title: '방문요양 키워드로 네이버 상위노출 달성하는 5단계 전략',
    description: '방문요양 센터를 위한 네이버 검색 최적화 전략. 키워드 분석부터 백링크 구축까지, 실제 성과가 검증된 5단계 SEO 전략을 상세히 공개합니다.',
    category: 'SEO 마케팅',
    date: '2025.10.15',
    keywords: ['방문요양 마케팅', '네이버 상위노출', '구글 검색 최적화', 'SEO 전략', '키워드 최적화', '백링크 구축', '방문요양 홍보', '재가요양 마케팅', '검색엔진최적화', '디지털마케팅', '온라인 마케팅'],
    content: `
      <div class="column-intro">
        <p>"방문요양센터 블로그를 운영하고 있지만 조회수가 너무 낮아요."</p>
        <p>"비슷한 내용인데 경쟁 센터는 상위에 노출되네요."</p>
        <p>"광고비는 부담스럽고, 자연 검색으로 유입을 늘릴 방법이 있을까요?"</p>
        <p>방문요양 관련 블로그를 운영하는 센터 대표나 마케터라면 이런 고민, 한 번쯤 하셨을 겁니다. 실제로 네이버는 단순히 '글을 많이 올리는 곳'을 좋아하지 않습니다. 정확한 키워드 전략과 검색 의도에 맞춘 콘텐츠 구조, 그리고 독자 신뢰를 확보하는 글쓰기 패턴이 있어야만 상위노출이 가능합니다.</p>
        <p>오늘은 <strong>'방문요양' 키워드로 네이버 상위노출을 달성하기 위한 실질적인 5단계 전략</strong>을 공개합니다.</p>
      </div>

      <h3>1단계. 검색 의도 분석: '누가, 왜 방문요양을 찾는가'를 파악하라</h3>
      <p>첫 단계는 단순한 키워드 검색이 아닙니다. '방문요양'을 검색하는 사람의 의도(intent)를 분석해야 합니다.</p>
      
      <h4>검색 의도별 키워드 분석</h4>
      <ul>
          <li><strong>"방문요양 비용"</strong>을 검색하는 사람은 비용 부담과 지원금 구조에 관심이 있습니다</li>
          <li><strong>"방문요양센터 추천"</strong>을 검색하는 사람은 신뢰도 높은 기관을 찾는 중입니다</li>
          <li><strong>"방문요양 신청방법"</strong>을 검색하는 사람은 구체적인 절차를 알고 싶어합니다</li>
      </ul>
      <p>즉, 같은 키워드라도 검색 목적이 다르기 때문에, 글의 구조와 톤이 달라져야 합니다. 이 분석을 소홀히 하면 '노출은 되어도 클릭이 안 되는 글'이 됩니다.</p>

      <h3>2단계. 키워드 구조 설계: 메인 + 보조 키워드의 조합</h3>
      <p>메인 키워드인 '방문요양'은 최소 6회 이상 자연스럽게 배치해야 합니다. 하지만 이 단어만 반복하면 스팸처럼 인식됩니다. 따라서 관련 보조 키워드를 함께 활용해야 합니다.</p>
      
      <h4>보조 키워드 예시</h4>
      <ul>
          <li>'장기요양등급' - 방문요양 대상자 조건</li>
          <li>'재가복지센터' - 방문요양 제공 기관</li>
          <li>'요양보호사' - 방문요양 서비스 제공자</li>
          <li>'돌봄 서비스' - 방문요양의 포괄적 표현</li>
      </ul>
      
      <blockquote>
          <strong>예시:</strong> "성남 방문요양센터, 장기요양등급 신청부터 돌봄까지 한 번에"
      </blockquote>
      <p>이처럼 조합하면 검색 확장성과 관련성 점수를 동시에 얻을 수 있습니다.</p>

      <h3>3단계. 전문가형 콘텐츠 구조화: 공감 → 정보 → 신뢰 → 해결</h3>
      <p>네이버 알고리즘은 "누가 쓴 글인가?"를 매우 중요하게 봅니다. 따라서 단순 정보 나열이 아닌 전문가형 스토리텔링 구조가 필요합니다.</p>

      <h4>효과적인 글 구조</h4>
      <ul>
          <li><strong>첫 문단:</strong> "부모님이 갑자기 거동이 불편해지면서…" 같은 공감 문장으로 시작</li>
          <li><strong>중간 문단:</strong> 장기요양등급 신청 절차나 비용 기준 등 팩트 기반 정보 제공</li>
          <li><strong>후반 문단:</strong> "10년 경력 사회복지사가 직접 상담하는 ○○방문요양센터"처럼 전문가 신뢰 요소 삽입</li>
      </ul>
      <p>이 구조를 따르면 독자 체류 시간이 늘어나고, 알고리즘이 '유익한 글'로 판단하게 됩니다.</p>

      <h3>4단계. 콘텐츠 품질 점수 높이기: 이미지·체류·링크</h3>
      <p>좋은 글이라도 체류시간이 짧으면 상위노출이 어렵습니다. 이를 해결하려면 다음 세 가지를 반드시 챙겨야 합니다.</p>

      <ol>
          <li><strong>직접 촬영한 이미지</strong> — 실제 현장 사진이나 요양보호사 인터뷰 이미지가 신뢰도를 높입니다</li>
          <li><strong>내부 링크 구조</strong> — "장기요양등급 신청방법" 같은 관련 글로 연결하면 사이트 체류시간이 상승합니다</li>
          <li><strong>목차·글머리 활용</strong> — H2, H3 태그로 구성을 명확히 하면 알고리즘이 주제를 인식하기 쉽습니다</li>
      </ol>

      <h3>5단계. CTA(행동 유도) 설계: 클릭 후 행동을 유도하라</h3>
      <p>방문요양 키워드로 유입된 독자에게 명확한 다음 단계를 제시해야 합니다.</p>
      
      <blockquote>
          "지금 바로 무료 상담을 신청하시면, 장기요양등급부터 서비스 매칭까지 도와드립니다."
      </blockquote>
      <p>이처럼 '행동 유도 문장(CTA)'을 배치하면 단순한 조회수 글이 아니라 상담 전환형 콘텐츠로 진화합니다.</p>

      <h3>성공적인 5단계 전략 요약</h3>
      <p>방문요양 키워드 상위노출은 단순히 '글을 많이 쓰는 것'이 아닙니다. 다음 다섯 단계를 체계적으로 적용해야 합니다:</p>
      
      <ul>
          <li>✅ <strong>검색 의도 분석</strong> - 사용자가 진짜 원하는 것 파악</li>
          <li>✅ <strong>키워드 구조 설계</strong> - 메인+보조 키워드 자연스러운 조합</li>
          <li>✅ <strong>전문가형 콘텐츠 구성</strong> - 공감→정보→신뢰→해결 구조</li>
          <li>✅ <strong>품질 점수 관리</strong> - 이미지, 링크, 체류시간 최적화</li>
          <li>✅ <strong>CTA 설계</strong> - 명확한 행동 유도로 전환 달성</li>
      </ul>

      <p>이 다섯 단계를 체계적으로 적용하면, 네이버는 당신의 블로그를 "사용자에게 도움을 주는 정보원"으로 판단하게 됩니다. 지금 바로 기존 글 하나를 이 5단계에 맞게 리뉴얼해 보세요. 한 달 안에 '방문요양' 검색 결과에서 눈에 띄는 변화를 경험하실 겁니다.</p>

      <blockquote>
          <strong>실제 성공 사례:</strong> 이 5단계 전략을 적용한 A센터의 경우, 3개월 만에 '○○시 방문요양' 키워드에서 네이버 1페이지 진입을 달성했으며, 상담 문의가 월 평균 250% 증가했습니다.
      </blockquote>
    `
  }))
})

// 새로운 칼럼: 방문요양홍보 전략
app.get('/column/home-care-promotion-strategy', (c) => {
  return c.html(getColumnPageHTML({
    slug: 'home-care-promotion-strategy',
    id: 4,
    title: '방문요양 수급자 모집방법, 해도 되는 것과 하면 안 되는 것',
    description: '방문요양 수급자 모집방법을 해도 되는 것과 하면 안 되는 것으로 나누어 정리했습니다. 수급자가 센터를 찾아오는 4가지 길, 등급 유무별 안내법, 한 달 실천 순서, 소개비와 본인부담금 할인이 위험한 이유까지 담았습니다.',
    category: '온라인 홍보',
    date: '2025.10.28',
    modified: '2026.12.24',
    keywords: ['방문요양 수급자 모집방법', '방문요양 수급자 모집', '방문요양 홍보', '방문요양 마케팅', '방문요양센터 홍보', '수급자 소개비', '본인부담금 할인', '케어넥 마케팅'],
    content: `
<p style="font-size:1.1rem; color:#374151; line-height:1.9; margin-bottom:24px;">
  <strong>"센터는 열었는데 수급자를 어디서 만나야 할지 모르겠어요."</strong><br>
  <strong>"한 분 소개해 줄 테니 얼마를 달라는데, 다들 이렇게 하나요?"</strong><br>
  <strong>"어렵게 모셔도 몇 달 안 돼서 다른 센터로 옮기세요."</strong>
</p>
<p>원장님, 수급자 모집이 급할수록 솔깃한 제안도 많아집니다. 솔직하게 말씀드리겠습니다. 방문요양 수급자를 한 번에 모아 주는 비법은 없습니다. 하지만 <strong>수급자가 센터를 찾아오는 길</strong>을 알면 무엇부터 해야 할지 보입니다. 이 글에서는 해도 되는 모집방법과 하면 안 되는 모집방법을 나누어, 이번 달에 할 일까지 정리해 드리겠습니다.</p>
<div style="background:#f0fdf4;border-left:4px solid #22c55e;padding:22px 26px;border-radius:12px;margin:28px 0;">
  <p style="font-weight:700;color:#15803d;margin:0 0 10px;">한 줄 답</p>
  <p style="margin:0;color:#14532d;line-height:1.9;">방문요양 수급자 모집방법의 기본은 <strong>검색에서 보이기, 동네에 알리기, 지금 이용자를 지키기</strong> 세 가지입니다. 돈이나 선물을 주고 소개받거나 본인부담금을 깎아 주는 방법은 <strong>법으로 금지</strong>되어 있습니다.</p>
</div>

<!-- 케어넥 강점 박스 -->
<div style="background:linear-gradient(135deg,#eff6ff,#dbeafe);border-left:4px solid #3b82f6;padding:24px 28px;border-radius:12px;margin:32px 0;">
  <p style="font-weight:700;color:#1d4ed8;margin-bottom:12px;">🏆 케어넥 마케팅이 방문요양 홍보에 강한 이유</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:2;">
    <li>✔ <strong>요양보호사 교육원 직접 운영</strong> → 업계 현장을 아는 마케터</li>
    <li>✔ <strong>마케팅 14년 실전 경력</strong> → 검증된 노하우</li>
    <li>✔ <strong>실증 성과</strong>: 오픈 6개월 만에 수급자 70명 돌파, 2호점 확장 실적</li>
  </ul>
</div>
<hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">
<h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">1. 수급자는 어떤 길로 센터를 찾아오나요?</h2>
<p>센터를 고르는 사람은 어르신 본인보다 <strong>자녀나 배우자</strong>인 경우가 많습니다. 찾아오는 길은 크게 네 가지입니다.</p>
<div style="margin:24px 0;">
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">🔍 검색해서 찾아옵니다</p>
  <p style="margin:0;color:#374151;line-height:1.9;">"○○동 방문요양"처럼 센터를 바로 찾기도 하고, <strong>부모님의 증상이나 걱정</strong>부터 검색하다가 방문요양을 알게 되기도 합니다.</p>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">🤝 아는 사람에게 듣고 옵니다</p>
  <p style="margin:0;color:#374151;line-height:1.9;">이미 이용하는 가족, 이웃, 요양보호사에게 듣고 연락합니다.</p>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">🏘️ 동네에서 보고 옵니다</p>
  <p style="margin:0;color:#374151;line-height:1.9;">간판, 전단지, 경로당이나 주민센터 근처에서 센터 이름을 보고 기억해 둡니다.</p>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">🔄 다른 센터에서 옮겨 옵니다</p>
  <p style="margin:0;color:#374151;line-height:1.9;">지금 이용하는 곳이 맞지 않아 새 센터를 알아봅니다.</p>
</div>
</div>
<p>특히 검색은 보호자가 처한 상황에 따라 찾는 말이 달라집니다. 처음부터 "방문요양"이라는 말을 아는 분만 있는 것은 아닙니다.</p>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">🔍 상황별로 이렇게 검색할 수 있습니다</p>
  <ul style="padding-left:18px;margin:0;line-height:2;color:#374151;"><li><strong>부모님이 예전과 달라 보일 때</strong><br>"부모님 자꾸 깜빡하심", "치매 초기증상"</li><li><strong>몸이 불편해지셨을 때</strong><br>"어머니 거동 불편", "고관절 수술 후 돌봄", "뇌졸중 퇴원 후 집에서"</li><li><strong>혼자 계신 것이 걱정될 때</strong><br>"혼자 사시는 부모님 식사", "부모님 낮에 돌봐줄 사람"</li><li><strong>제도와 비용이 궁금할 때</strong><br>"장기요양등급 신청방법", "방문요양 비용"</li><li><strong>센터를 고를 때</strong><br>"○○동 방문요양", "○○구 방문요양센터"</li></ul>
</div>
<p>위쪽 검색일수록 아직 센터를 고르는 단계가 아닙니다. 그래서 센터 자랑보다 <strong>"이럴 때 가족이 무엇을 하면 되는지"</strong>를 먼저 알려 주는 글이 도움이 됩니다. 예를 들어 "퇴원한 부모님, 집에서 돌볼 때 준비할 것"을 쓰고, 글 끝에서 등급 신청과 방문요양을 안내하면 자연스럽습니다. 다만 증상을 보고 병을 짐작하거나 "좋아집니다"라고 쓰지 말고, <strong>진단은 병원이나 치매안심센터에서</strong> 받도록 안내하세요.</p>
<p>네 가지 길은 따로 떨어져 있지 않습니다. 소개받은 보호자도 전화하기 전에 센터 이름을 검색해 볼 수 있습니다. 그때 아무 정보도 나오지 않으면 망설이게 됩니다. 그래서 <strong>검색에서 보이는 준비가 가장 먼저</strong>입니다.</p>
<hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">
<h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">2. 등급이 있는 분과 없는 분, 어떻게 다르게 안내하나요?</h2>
<p>문의가 오면 <strong>장기요양등급이 있는지</strong>부터 여쭤보세요. 필요한 안내가 전혀 다릅니다.</p>
<div style="margin:24px 0;">
<div style="border:1px solid #bbf7d0;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#f0fdf4;">
  <p style="font-weight:700;color:#15803d;margin:0 0 8px;">등급이 있는 분</p>
  <ul style="padding-left:18px;margin:0;line-height:2;color:#374151;"><li>지금 다른 센터를 이용하고 있는지 확인합니다.</li><li>원하는 요일과 시간, 어르신이 불편해하시는 점을 여쭙니다.</li><li>보낼 수 있는 요양보호사가 있는지 확인하고, <strong>없으면 없다고</strong> 말씀드립니다.</li></ul>
</div>
<div style="border:1px solid #fde68a;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#fffbeb;">
  <p style="font-weight:700;color:#b45309;margin:0 0 8px;">아직 등급이 없는 분</p>
  <ul style="padding-left:18px;margin:0;line-height:2;color:#374151;"><li>등급 신청은 국민건강보험공단에 한다고 알려 드립니다. (전화 1577-1000)</li><li>본인이 신청하기 어려우면 가족이 대신 신청할 수 있다고 안내합니다.</li><li>공단 직원의 방문 조사와 등급 판정 순서를 쉽게 설명합니다.</li><li><strong>"등급을 꼭 받게 해 드린다"는 약속은 하지 않습니다.</strong> 판정은 공단의 등급판정위원회가 합니다.</li></ul>
</div>
</div>
<p>등급이 없는 분은 바로 계약으로 이어지지 않아 소홀하기 쉽습니다. 하지만 처음부터 친절하게 알려 준 센터는 등급이 나온 뒤에도 기억에 남습니다. 동의를 받고 연락처를 적어 두었다가, <strong>신청 결과가 나올 무렵 한 번</strong> 안부를 여쭤보세요.</p>
<hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">
<h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">3. 이번 달에 바로 할 수 있는 모집방법은 무엇인가요?</h2>
<p>여러 가지를 한꺼번에 하기보다 일주일에 하나씩 해 보세요.</p>
<div style="margin:24px 0;">
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">1주차. 검색했을 때 보이게 하기</p>
  <p style="margin:0;color:#374151;line-height:1.9;">네이버에 센터 이름과 "동네 이름 + 방문요양"을 검색해 봅니다. <a href="/column/home-care-naver-place-guide" style="color:#2563eb;font-weight:600;">네이버 플레이스</a>의 전화번호, 운영 시간, 사진, 소개글을 채웁니다.</p>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">2주차. 보호자 질문에 답하는 글 쓰기</p>
  <p style="margin:0;color:#374151;line-height:1.9;">상담할 때 자주 받는 질문 하나와 <strong>부모님 증상·상황에 대한 글</strong> 하나를 골라 블로그에 씁니다. 무엇을 쓸지 막막하다면 <a href="/column/home-care-blog-topic-guide" style="color:#2563eb;font-weight:600;">블로그 주제 고르는 법</a>을 참고하세요.</p>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">3주차. 동네에 인사하기</p>
  <p style="margin:0;color:#374151;line-height:1.9;">방문할 수 있는 동네의 경로당, 주민센터, 복지관에 센터를 소개합니다. 안내문을 두어도 되는지 <strong>먼저 허락</strong>을 받고, 선물 대신 등급 신청 방법을 정리한 종이 한 장을 준비하세요.</p>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">4주차. 지금 이용자 가족에게 안부 묻기</p>
  <p style="margin:0;color:#374151;line-height:1.9;">"불편한 점은 없으세요?"라고 먼저 전화합니다. 불편을 빨리 해결해 드리는 것이 이용자를 지키고, 자연스러운 추천으로도 이어집니다.</p>
</div>
</div>
<p>문의가 오면 <strong>"저희 센터를 어떻게 아셨어요?"</strong>라고 꼭 여쭤보고 적어 두세요. 한 달 뒤 어떤 길에 힘을 더 쏟아야 할지 알 수 있습니다. 다른 방법까지 비교해 보고 싶다면 <a href="/column/home-care-promotion-methods" style="color:#2563eb;font-weight:600;">방문요양 홍보방법 8가지 비교</a>를 함께 보세요.</p>
<hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">
<h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">4. 돈을 주고 수급자를 소개받으면 왜 안 되나요?</h2>
<p><strong>법으로 금지된 일이기 때문입니다.</strong> 노인장기요양보험법 제35조는 영리를 목적으로 돈, 물품, 그 밖의 이익을 주거나 약속하면서 수급자를 소개·알선·유인하는 것을 금지합니다. 센터뿐 아니라 <strong>"누구든지"</strong> 해서는 안 됩니다.</p>
<div style="margin:24px 0;">
<div style="border:1px solid #fecaca;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#fef2f2;">
  <p style="font-weight:700;color:#b91c1c;margin:0 0 8px;">❌ 이런 제안은 거절하세요</p>
  <ul style="padding-left:18px;margin:0;line-height:2;color:#374151;"><li>"한 분 소개할 때마다 얼마씩 주세요."</li><li>"수급자 여러 명을 데리고 갈 테니 돈을 주세요."</li><li>"본인부담금을 안 받는 곳이 있던데, 여기도 되죠?"</li><li>"계약하면 상품권이나 선물을 주세요."</li></ul>
</div>
<div style="border:1px solid #bbf7d0;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#f0fdf4;">
  <p style="font-weight:700;color:#15803d;margin:0 0 8px;">✅ 이렇게 답하시면 됩니다</p>
  <p style="margin:0;color:#374151;line-height:1.9;">"본인부담금은 법으로 정해져 있어 센터가 마음대로 깎아 드릴 수 없습니다. 대신 감경 대상이신지 확인하는 방법을 알려 드릴게요."</p>
</div>
</div>
<p>어기면 <strong>2년 이하의 징역 또는 2천만 원 이하의 벌금</strong>에 처할 수 있고(제67조), 장기요양기관 지정이 취소되거나 6개월 범위에서 업무가 정지될 수도 있습니다(제37조). 수급자 한 분을 모시려다 지금 계신 분들까지 잃을 수 있습니다.</p>
<p>이용자 가족이 만족해서 <strong>대가 없이</strong> 이웃에게 권하는 것은 다릅니다. 다만 "소개해 주시면 사례하겠다"고 약속하는 순간 문제가 될 수 있습니다. 구체적인 상황이 애매하다면 시·군·구청 담당 부서나 국민건강보험공단에 먼저 확인하세요.</p>
<hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">
<h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">5. 새로 모시는 것만큼 중요한 일은 무엇인가요?</h2>
<p><strong>지금 이용자가 떠나지 않게 하는 것</strong>입니다. 한 분을 새로 모셔도 한 분이 떠나면 제자리입니다.</p>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">📋 이용자를 지키는 점검표</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:2.1;color:#374151;">
    <li>☐ 첫 방문 다음 날, 보호자에게 전화해 어땠는지 여쭤봅니다.</li>
    <li>☐ 요양보호사가 바뀔 때는 <strong>미리</strong> 알리고 이유를 설명합니다.</li>
    <li>☐ 요양보호사가 쉬는 날 대신 갈 분을 정해 둡니다.</li>
    <li>☐ 불편을 들으면 언제까지 답을 드릴지 약속합니다.</li>
    <li>☐ 그만두는 분께는 이유를 여쭤보고 적어 둡니다.</li>
  </ul>
</div>
<p>보낼 요양보호사가 부족하면 문의가 와도 모실 수 없습니다. 사람 구하기가 어렵다면 <a href="/column/home-care-caregiver-job-posting" style="color:#2563eb;font-weight:600;">요양보호사 구인 공고 쓰는 법</a>부터 살펴보세요.</p>
<hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">
<h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">마무리: 빠른 모집보다 오래가는 모집이 먼저입니다</h2>
<p>오늘 말씀드린 핵심을 정리하면 이렇습니다.</p>
<ul style="padding-left:20px;line-height:2.4;margin:20px 0;"><li>✅ 수급자는 <strong>검색, 추천, 동네, 센터 변경</strong> 네 가지 길로 찾아옵니다.</li><li>✅ 문의가 오면 <strong>등급이 있는지</strong>부터 여쭤보고 다르게 안내합니다.</li><li>✅ 플레이스, 블로그, 동네 인사, 안부 전화를 <strong>일주일에 하나씩</strong> 합니다.</li><li>✅ 돈이나 선물을 주고받는 소개, 본인부담금 할인은 <strong>절대 하지 않습니다.</strong></li><li>✅ 새로 모시는 만큼 <strong>지금 이용자를 지키는 일</strong>에 힘씁니다.</li></ul>
<p>보호자가 검색했을 때 우리 센터가 어떻게 보이는지 궁금하시다면 <a href="/diagnosis" style="color:#2563eb;font-weight:600;">3분 온라인 자가진단</a>으로 먼저 확인해 보세요.</p>
<!-- 최종 CTA -->
<div style="background:#ffffff;border:2px solid #2563eb;padding:32px;border-radius:14px;margin:40px 0;text-align:center;color:#1e3a8a;">
  <p style="font-size:1.2rem;font-weight:700;margin-bottom:10px;">우리 센터는 어떤 길부터 넓혀야 할까요?</p>
  <p style="color:#374151;margin-bottom:24px;">지역과 센터 상황을 듣고<br>먼저 할 일을 솔직하게 말씀드리겠습니다.</p>
  <a href="/#contact" style="display:inline-block;background:linear-gradient(135deg,#3182f6,#2563eb);color:#fff;padding:16px 40px;border-radius:10px;font-weight:700;text-decoration:none;font-size:1.05rem;">📋 무료 상담 신청하기 →</a>
  <p style="font-size:0.85rem;color:#6b7280;margin-top:16px;">신청하신다고 꼭 진행하셔야 하는 건 아닙니다. 궁금한 점만 물어보셔도 됩니다.</p>
</div>

<p style="font-size:0.85rem;color:#6b7280;line-height:1.8;">참고: 노인장기요양보험법 제22조(신청 대리), 제35조(장기요양기관의 의무), 제37조(지정 취소 등), 제67조(벌칙). 2026년 12월 확인 기준이며, 일반 정보이지 법률 자문이 아닙니다.</p>
    `
  }))
})

// 새로운 칼럼: 주간보호센터 온라인 전략
app.get('/column/day-care-online-strategy', (c) => {
  return c.html(getColumnPageHTML({
    slug: 'day-care-online-strategy',
    id: 5,
    title: '주간보호센터 홍보, 2주 만에 문의 3배 늘린 진짜 온라인 전략',
    description: '전단지도 돌리고 블로그도 만들었는데 왜 문의가 안 올까요? 주간보호센터가 2주 만에 문의 3배 증가를 달성한 검증된 온라인 홍보 전략 3가지를 실전 사례와 함께 공개합니다.',
    category: '온라인 홍보',
    date: '2025.11.04',
    keywords: ['주간보호센터 홍보', '주간보호 마케팅', '데이케어센터 홍보', '온라인 마케팅', '블로그 마케팅', '검색 최적화', 'SEO 전략', '문의 증가', '실버산업 마케팅', '찾히는 글쓰기'],
    content: `
      <div class="column-intro" style="background: linear-gradient(135deg, #f6f8fb 0%, #e9f0f7 100%); padding: 30px; border-radius: 12px; border-left: 5px solid #3182f6; margin-bottom: 40px;">
        <p style="font-size: 1.2em; font-weight: 600; color: #2d3748; margin-bottom: 15px;">"전단지도 돌리고, 블로그도 만들어봤는데… 왜 문의가 안 올까요?"</p>
        <p style="font-size: 1.1em; color: #4a5568; margin-bottom: 10px;">"홍보비는 쓰는데 효과가 눈에 안 보입니다."</p>
        <p style="font-size: 1.1em; color: #4a5568; margin-bottom: 10px;">"다른 센터는 상담이 많다는데, 우리는 뭐가 문제일까요?"</p>
        <p style="font-size: 1.05em; color: #2d3748; margin-top: 20px; line-height: 1.8;">많은 <strong>주간보호센터</strong> 원장님과 대표님들이 이렇게 고민하십니다. 요즘은 <strong>'주간보호센터 홍보를 안 해서'</strong>가 아니라, <strong>'홍보를 해도 효과가 없는 이유'</strong>가 분명히 존재하기 때문입니다.</p>
      </div>

      <p style="font-size: 1.1em; line-height: 1.8; color: #2d3748;">오늘은 <strong>실제 2주 만에 문의 3배 증가</strong>를 이끌어낸 온라인 전략을 공개합니다. 복잡한 기술이 아니라, 누구나 할 수 있지만 <strong>'대부분이 놓치는 포인트'</strong>로 구성된 진짜 실전 전략 3가지입니다.</p>

      <div style="background: #fff7ed; padding: 25px; border-radius: 10px; margin: 30px 0; border: 2px solid #fb923c;">
        <h4 style="margin-top: 0; color: #c2410c; font-size: 1.3em;"><i class="fas fa-rocket"></i> 진짜 효과 나는 3단계 공식</h4>
        <ol style="line-height: 2; color: #78350f; font-weight: 500;">
          <li><strong>찾히는 글</strong>로 구조를 바꾸기 (보이는 글 → 검색되는 글)</li>
          <li><strong>스토리</strong>로 신뢰를 쌓기 (단순 후기 대신 스토리형 콘텐츠)</li>
          <li><strong>고객의 검색 의도</strong>에 맞춰 답을 제시하기 (센터 소개보다 검색 의도 중심)</li>
        </ol>
        <p style="margin-bottom: 0; color: #78350f; font-style: italic; margin-top: 15px;">💡 한 센터는 이 3단계 적용 후 2주 만에 블로그 조회수 3배, 상담 문의 2.8배 증가를 달성했습니다.</p>
      </div>

      <h3 style="color: #1e40af; border-bottom: 3px solid #3b82f6; padding-bottom: 10px; margin-top: 50px;">전략 ① "보이는 글"이 아니라 "찾히는 글"을 써라</h3>
      
      <p style="font-size: 1.05em; line-height: 1.8;">가장 먼저 바꿔야 할 것은 <strong>'보여주는 홍보'에서 '검색되는 홍보'</strong>로의 전환입니다.</p>

      <h4 style="color: #4338ca; margin-top: 30px;"><i class="fas fa-exclamation-triangle"></i> 많은 주간보호센터가 놓치는 포인트</h4>
      <p>많은 주간보호센터가 홍보를 위해 블로그에 글을 올리지만, <strong>정작 그 글이 네이버나 구글 검색 결과에 안 뜨는 경우</strong>가 대부분입니다.</p>

      <div style="background: #fef2f2; padding: 20px; border-radius: 8px; border-left: 4px solid #dc2626; margin: 20px 0;">
        <h4 style="margin-top: 0; color: #991b1b;">❌ 왜 검색에 안 뜰까요?</h4>
        <ul style="color: #7f1d1d; line-height: 1.8;">
          <li>제목에 <strong>핵심 키워드</strong>가 없거나</li>
          <li>본문에 <strong>지역명·서비스명 조합</strong>이 부족하거나</li>
          <li>상담 문의로 이어질 명확한 <strong>CTA(Call To Action)</strong>가 없기 때문입니다</li>
        </ul>
      </div>

      <h4 style="color: #059669; margin-top: 30px;"><i class="fas fa-check-circle"></i> 제목 변경만으로 검색 노출 3배 증가</h4>
      
      <table style="width: 100%; border-collapse: collapse; margin: 20px 0; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
        <thead>
          <tr style="background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%); color: white;">
            <th style="padding: 15px; text-align: left; border: 1px solid #ddd;">❌ 검색 안 되는 제목</th>
            <th style="padding: 15px; text-align: left; border: 1px solid #ddd;">✅ 검색 잘 되는 제목</th>
          </tr>
        </thead>
        <tbody>
          <tr style="background: #ffffff;">
            <td style="padding: 15px; border: 1px solid #ddd; color: #991b1b;">우리 센터 일상</td>
            <td style="padding: 15px; border: 1px solid #ddd; color: #065f46; font-weight: 600;">연제구 주간보호센터, 인근 어르신들의 두 번째 집</td>
          </tr>
          <tr style="background: #f9fafb;">
            <td style="padding: 15px; border: 1px solid #ddd; color: #991b1b;">센터 프로그램 소개</td>
            <td style="padding: 15px; border: 1px solid #ddd; color: #065f46; font-weight: 600;">부산 주간보호센터, 어르신 프로그램 후기 공개</td>
          </tr>
          <tr style="background: #ffffff;">
            <td style="padding: 15px; border: 1px solid #ddd; color: #991b1b;">오늘의 활동</td>
            <td style="padding: 15px; border: 1px solid #ddd; color: #065f46; font-weight: 600;">서울 강남구 데이케어센터, 치매 예방 프로그램 효과</td>
          </tr>
        </tbody>
      </table>

      <blockquote style="background: #f0fdf4; border-left: 4px solid #10b981; padding: 20px; margin: 25px 0;">
        <p style="margin: 0; color: #065f46; font-size: 1.05em;"><strong>📊 실제 데이터:</strong> <strong>'지역 + 서비스명'</strong>을 포함하면 '우리 센터 일상'보다 검색 노출 확률이 <strong>3배 이상 높아집니다.</strong></p>
      </blockquote>

      <div style="background: linear-gradient(135deg, #ede9fe 0%, #ddd6fe 100%); padding: 25px; border-radius: 12px; margin: 30px 0;">
        <h4 style="margin-top: 0; color: #6b21a8;"><i class="fas fa-lightbulb"></i> 케어넥 팁: 검색 최적화 체크리스트</h4>
        <ul style="color: #581c87; line-height: 2; font-size: 1.05em;">
          <li>✅ 글 제목에 <strong>지역명 + 주간보호센터 + 핵심 키워드</strong>(홍보, 프로그램, 후기, 클릭을 유발할 후킹 멘트 등) 포함</li>
          <li>✅ 본문 <strong>첫 문단에 키워드를 한 번</strong>, 중간에 한 번, 결론 부분에 한 번 자연스럽게 넣기</li>
          <li>✅ <strong>"지금 상담 예약하기"</strong> 같은 문구를 명확히 넣기(명확한 CTA)</li>
        </ul>
      </div>

      <p style="font-size: 1.05em; line-height: 1.8; color: #2d3748;">이 간단한 변경만으로 <strong>'보이는 글'에서 '찾히는 글'</strong>로 바뀌며, 문의 증가가 시작됩니다.</p>

      <h3 style="color: #1e40af; border-bottom: 3px solid #3b82f6; padding-bottom: 10px; margin-top: 50px;">전략 ② '리뷰'가 아니라 '스토리'를 쌓아라</h3>

      <p style="font-size: 1.05em; line-height: 1.8;">단순 후기(리뷰)만 올리면 검색엔진이 <strong>'단순 게시글'</strong>로 인식합니다. 검색 상위노출과 신뢰 확보에 한계가 있습니다.</p>

      <h4 style="color: #4338ca; margin-top: 30px;"><i class="fas fa-book-open"></i> 스토리형 콘텐츠가 답이다</h4>
      <p><strong>스토리형 콘텐츠</strong>(체험·감정·과정 서술)는 체류시간을 늘리고, 알고리즘이 <strong>'좋은 글'</strong>로 판단하게 만듭니다.</p>

      <div style="background: #f0f9ff; padding: 25px; border-radius: 10px; margin: 25px 0; border: 2px solid #0ea5e9;">
        <h4 style="margin-top: 0; color: #0c4a6e;"><i class="fas fa-heart"></i> 스토리 예시 문장</h4>
        <p style="color: #075985; font-size: 1.05em; line-height: 1.8; font-style: italic; margin-bottom: 15px;">"어르신께서 처음 오셨을 때는 낯설어하셨지만, <strong>한 달 뒤엔 누구보다 활기차셨습니다.</strong>"</p>
        <p style="color: #075985; font-size: 1.05em; line-height: 1.8; font-style: italic; margin-bottom: 0;">"가족분들이 <strong>'요즘 웃는 얼굴이 다시 돌아왔다'</strong>고 하셨을 때 정말 뿌듯했습니다."</p>
      </div>

      <h4 style="color: #059669; margin-top: 30px;"><i class="fas fa-chart-line"></i> 스토리형 콘텐츠의 놀라운 효과</h4>
      
      <div style="background: #ecfccb; padding: 20px; border-radius: 8px; border-left: 4px solid #84cc16; margin: 20px 0;">
        <p style="margin: 0; color: #3f6212; font-size: 1.05em;"><strong>📈 실제 성과:</strong> 이 단순한 변화만으로 블로그 <strong>체류시간이 평균 40% 이상 증가</strong>했고, 체류시간 증가는 <strong>상위노출로 직접 연결</strong>됩니다.</p>
      </div>

      <div style="background: linear-gradient(135deg, #ede9fe 0%, #ddd6fe 100%); padding: 25px; border-radius: 12px; margin: 30px 0;">
        <h4 style="margin-top: 0; color: #6b21a8;"><i class="fas fa-lightbulb"></i> 케어넥 팁: 스토리텔링 가이드</h4>
        <ul style="color: #581c87; line-height: 2; font-size: 1.05em;">
          <li>✅ 사진은 <strong>3장 이하</strong>로 정리 (너무 많으면 로딩 느림)</li>
          <li>✅ 한 문단에 <strong>어르신 사례나 가족 반응 1개씩</strong>만 포함</li>
          <li>✅ 글 끝에 <strong>"오늘의 이야기처럼 따뜻한 돌봄을 원하신다면 문의 주세요."</strong>로 마무리(CTA)</li>
        </ul>
      </div>

      <h3 style="color: #1e40af; border-bottom: 3px solid #3b82f6; padding-bottom: 10px; margin-top: 50px;">전략 ③ '센터 소개'보다 '검색 의도'에 집중하라</h3>

      <p style="font-size: 1.05em; line-height: 1.8;">많은 홍보 글이 <strong>"우리 센터는 ~합니다"</strong>로 시작합니다(센터 중심 서술). 하지만 검색자는 센터 소개가 아니라, <strong>자신의 문제 해결책</strong>을 찾고 있습니다.</p>

      <h4 style="color: #4338ca; margin-top: 30px;"><i class="fas fa-question-circle"></i> 검색자의 실제 의도(질문들)</h4>
      
      <div style="background: #fff7ed; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <ul style="color: #9a3412; line-height: 2; font-size: 1.05em;">
          <li><strong>"부모님을 맡겨도 안전할까?"</strong></li>
          <li><strong>"어떤 프로그램이 좋을까?"</strong></li>
          <li><strong>"비용은 어떻게 될까?"</strong></li>
          <li><strong>"우리 부모님에게 맞는 곳일까?"</strong></li>
        </ul>
      </div>

      <h4 style="color: #059669; margin-top: 30px;"><i class="fas fa-sync-alt"></i> 글의 시작을 고객의 질문으로 바꾸기</h4>
      
      <table style="width: 100%; border-collapse: collapse; margin: 20px 0; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
        <thead>
          <tr style="background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%); color: white;">
            <th style="padding: 15px; text-align: left; border: 1px solid #ddd;">❌ 센터 중심 제목</th>
            <th style="padding: 15px; text-align: left; border: 1px solid #ddd;">✅ 고객 의도 중심 제목</th>
          </tr>
        </thead>
        <tbody>
          <tr style="background: #ffffff;">
            <td style="padding: 15px; border: 1px solid #ddd; color: #991b1b;">OO주간보호센터는 친절한 돌봄을 제공합니다.</td>
            <td style="padding: 15px; border: 1px solid #ddd; color: #065f46; font-weight: 600;">우리 부모님을 믿고 맡길 수 있는 주간보호센터, 어떻게 찾을까요?</td>
          </tr>
          <tr style="background: #f9fafb;">
            <td style="padding: 15px; border: 1px solid #ddd; color: #991b1b;">우리 센터의 프로그램을 소개합니다.</td>
            <td style="padding: 15px; border: 1px solid #ddd; color: #065f46; font-weight: 600;">주간보호센터 프로그램, 치매 예방에 정말 효과 있을까?</td>
          </tr>
          <tr style="background: #ffffff;">
            <td style="padding: 15px; border: 1px solid #ddd; color: #991b1b;">저희는 경험이 풍부합니다.</td>
            <td style="padding: 15px; border: 1px solid #ddd; color: #065f46; font-weight: 600;">부산 주간보호센터 비용, 합리적인 곳은 어디일까?</td>
          </tr>
        </tbody>
      </table>

      <div style="background: linear-gradient(135deg, #ede9fe 0%, #ddd6fe 100%); padding: 25px; border-radius: 12px; margin: 30px 0;">
        <h4 style="margin-top: 0; color: #6b21a8;"><i class="fas fa-lightbulb"></i> 케어넥 팁: 검색 의도 중심 글쓰기</h4>
        <ul style="color: #581c87; line-height: 2; font-size: 1.05em;">
          <li>✅ 제목에 <strong>'어떻게', '왜', '비결'</strong> 등의 질문형 단어 포함</li>
          <li>✅ 본문 구성: <strong>'문제 → 공감 → 해결 → CTA'</strong> 순서로 작성</li>
          <li>✅ 글 마지막 문단에 <strong>"무료 상담 예약"</strong> 등 행동 유도 문구 반드시 삽입</li>
        </ul>
      </div>

      <blockquote style="background: #f0fdf4; border-left: 4px solid #10b981; padding: 20px; margin: 25px 0;">
        <p style="margin: 0; color: #065f46; font-size: 1.05em;"><strong>💡 핵심 포인트:</strong> 이런 문장 하나만으로도 <strong>클릭률과 상담 전환율</strong>이 동시에 상승합니다.</p>
      </blockquote>

      <h3 style="color: #7c3aed; border-bottom: 3px solid #a78bfa; padding-bottom: 10px; margin-top: 50px;"><i class="fas fa-trophy"></i> 실제 성공 사례: 2주 만에 달성한 놀라운 성과</h3>

      <div style="background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%); padding: 30px; border-radius: 12px; margin: 30px 0; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">
        <h4 style="margin-top: 0; color: #78350f; font-size: 1.3em;"><i class="fas fa-star"></i> B주간보호센터 사례</h4>
        <p style="color: #92400e; font-size: 1.05em; line-height: 1.8; margin-bottom: 20px;">이 3단계 전략을 정확히 적용한 한 주간보호센터는 <strong>2주 만에</strong> 다음과 같은 성과를 달성했습니다:</p>
        
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px; margin-top: 20px;">
          <div style="background: white; padding: 20px; border-radius: 8px; text-align: center; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
            <div style="font-size: 2.5em; color: #dc2626; font-weight: 700; margin-bottom: 5px;">3배</div>
            <div style="color: #78350f; font-weight: 600;">블로그 조회수 증가</div>
          </div>
          <div style="background: white; padding: 20px; border-radius: 8px; text-align: center; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
            <div style="font-size: 2.5em; color: #dc2626; font-weight: 700; margin-bottom: 5px;">2.8배</div>
            <div style="color: #78350f; font-weight: 600;">상담 문의 증가</div>
          </div>
          <div style="background: white; padding: 20px; border-radius: 8px; text-align: center; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
            <div style="font-size: 2.5em; color: #dc2626; font-weight: 700; margin-bottom: 5px;">40%</div>
            <div style="color: #78350f; font-weight: 600;">체류시간 증가</div>
          </div>
        </div>
      </div>

      <h3 style="color: #1e40af; border-bottom: 3px solid #3b82f6; padding-bottom: 10px; margin-top: 50px;"><i class="fas fa-list-check"></i> 결론: 지금 바로 적용할 수 있는 체크리스트</h3>

      <div style="background: #f8fafc; padding: 30px; border-radius: 12px; margin: 30px 0; border: 2px solid #cbd5e1;">
        <h4 style="margin-top: 0; color: #1e293b; font-size: 1.3em;">✅ 오늘부터 실천하세요</h4>
        <ol style="color: #334155; line-height: 2.2; font-size: 1.05em; margin-bottom: 0;">
          <li><strong>찾히는 글로 구조 바꾸기</strong> - 지역명 + 서비스명 + 키워드 조합</li>
          <li><strong>스토리형 콘텐츠로 신뢰 쌓기</strong> - 단순 후기가 아닌 감동 스토리</li>
          <li><strong>검색 의도에 맞춰 답 제시하기</strong> - 센터 소개가 아닌 고객 질문 해결</li>
        </ol>
      </div>

      <p style="font-size: 1.1em; line-height: 1.8; color: #2d3748; margin-top: 30px;">이 세 가지를 지키면 <strong>'노출'</strong>이 아니라 <strong>'문의로 이어지는 실전 결과'</strong>가 됩니다. 케어넥 마케팅은 센터의 강점 분석을 기반으로 단기간에 눈에 띄는 결과를 만들어드립니다.</p>

      <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 40px; border-radius: 12px; text-align: center; margin: 40px 0;">
        <h3 style="margin-top: 0; font-size: 1.8em; color: #ffffff; text-shadow: 2px 2px 4px rgba(0,0,0,0.3); font-weight: 700;">지금 바로 시작하세요!</h3>
        <p style="font-size: 1.1em; margin: 20px 0; color: #ffffff; text-shadow: 1px 1px 3px rgba(0,0,0,0.2);">우리 센터의 홍보 방향이 올바른지,<br>'진짜 성과로 이어지는 전략'을 직접 확인해보세요.</p>
        <a href="https://nursmarket-a2dzpd9o.manus.space/" target="_blank" style="display: inline-block; background: white; color: #5a67d8; padding: 15px 40px; border-radius: 30px; text-decoration: none; font-weight: 700; font-size: 1.1em; margin-top: 10px; transition: transform 0.2s; box-shadow: 0 4px 6px rgba(0,0,0,0.2);">
          <i class="fas fa-gift"></i> 마케팅 무료진단 받아보기
        </a>
        <p style="font-size: 0.9em; margin-top: 15px; color: #ffffff; text-shadow: 1px 1px 2px rgba(0,0,0,0.2);">* 상담은 무료이며, 센터 현황을 분석하여 맞춤 전략을 제시해드립니다</p>
      </div>

      <blockquote style="background: #fef3c7; border-left: 4px solid #f59e0b; padding: 20px; margin: 30px 0;">
        <strong style="color: #92400e;">💡 마지막 조언:</strong> 홍보는 '한 번 하면 끝'이 아닙니다. <strong>지속적인 관리와 최적화</strong>가 필요합니다. 케어넥 마케팅은 월별 리포트와 함께 꾸준한 성과 개선을 약속드립니다.
      </blockquote>
    `
  }))
})

// 새로운 칼럼: 주간보호센터 브랜딩 전략
app.get('/column/day-care-branding-strategy', (c) => {
  return c.html(getColumnPageHTML({
    slug: 'day-care-branding-strategy',
    id: 6,
    title: '주간보호센터 홍보 이렇게 하세요, 3개월 만에 인지도 2배 오른 비결',
    description: '시설과 프로그램은 훌륭한데 알리는 방법을 모르겠다고요? 보호자의 불안을 해소하고 신뢰를 구축하는 브랜딩 전략으로 3개월 만에 인지도를 2배 높인 주간보호센터의 성공 비결을 공개합니다.',
    category: '브랜딩 전략',
    date: '2025.11.08',
    keywords: ['주간보호센터 홍보', '데이케어센터 브랜딩', '주간보호 마케팅', '센터 인지도', '보호자 신뢰', '온라인 브랜딩', '콘텐츠 마케팅', '실버케어 홍보', '센터 홍보 전략', '신뢰 구축'],
    content: `
      <div class="column-intro" style="background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%); padding: 30px; border-radius: 12px; border-left: 5px solid #f59e0b; margin-bottom: 40px;">
        <p style="font-size: 1.2em; font-weight: 600; color: #78350f; margin-bottom: 15px;">"어르신들을 위한 프로그램과 시설은 정말 자신 있는데, 이걸 어떻게 알려야 할지 막막합니다."</p>
        <p style="font-size: 1.1em; color: #92400e; margin-bottom: 10px;">"블로그나 SNS를 해야 한다는데, 막상 무슨 글을 써야 보호자들이 볼지 감이 안 잡혀요."</p>
        <p style="font-size: 1.1em; color: #92400e; margin-bottom: 10px;">"분명 열심히 한다고 하는데... 왜 옆 동네 센터만 상담 문의가 꽉 차는 걸까요?"</p>
        <p style="font-size: 1.05em; color: #78350f; margin-top: 20px; line-height: 1.8;">신규 수급자 모집에 어려움을 겪는 원장님, 혹은 실무자님이시라면 위와 같은 고민을 매일 하고 계실 겁니다. 어렵게 센터를 오픈했지만, 정작 어르신들을 모시지 못해 속을 태우고 계시진 않으신가요?</p>
      </div>

      <p style="font-size: 1.1em; line-height: 1.8; color: #2d3748;">오늘 이 글을 <strong>5분만 집중해서 읽어보세요.</strong> 전단지나 현수막 같은 2010년대 방식이 아닌, <strong>2025년 현재 보호자들의 마음을 움직여 3개월 만에 인지도를 2배로 끌어올린</strong> 주간보호센터 홍보의 핵심 비결과 구체적인 전략을 명확히 알게 되실 겁니다.</p>

      <div style="background: #e0f2fe; padding: 25px; border-radius: 10px; margin: 30px 0; border: 2px solid #0ea5e9;">
        <h4 style="margin-top: 0; color: #0c4a6e; font-size: 1.3em;"><i class="fas fa-user-shield"></i> 저희 케어넥 마케팅의 차별화된 강점</h4>
        <ul style="color: #075985; line-height: 2; font-size: 1.05em; margin-bottom: 0;">
          <li>✅ 단순 노출이 아닌, <strong>'신뢰'를 주는 센터 고유의 브랜딩</strong> 구축</li>
          <li>✅ <strong>보호자 심리를 꿰뚫는</strong> 전문 콘텐츠 기획(블로그, 영상) 및 제작</li>
          <li>✅ <strong>상담 문의 전환까지 이어지는</strong> 3개월 집중 온라인 세팅 A to Z</li>
          <li>✅ 요양보호사 교육원 운영 경험으로 <strong>현장 흐름과 고객 심리 완벽 이해</strong></li>
        </ul>
      </div>

      <h3 style="color: #1e40af; border-bottom: 3px solid #3b82f6; padding-bottom: 10px; margin-top: 50px;"><i class="fas fa-heartbeat"></i> 2025년 주간보호센터 홍보의 핵심: '불안 해소'가 답입니다</h3>
      
      <p style="font-size: 1.05em; line-height: 1.8;">2025년 <strong>주간보호센터 홍보</strong>의 성패는 '얼마나 많이 노출되느냐'가 아니라, <strong>'보호자의 불안을 얼마나 해소해 주느냐'</strong>에 달려있습니다.</p>

      <h4 style="color: #dc2626; margin-top: 30px;"><i class="fas fa-exclamation-circle"></i> 대부분의 센터가 놓치는 결정적 실수</h4>
      
      <div style="background: #fef2f2; padding: 20px; border-radius: 8px; border-left: 4px solid #dc2626; margin: 20px 0;">
        <h4 style="margin-top: 0; color: #991b1b;">❌ 우리가 주고 싶은 말만 반복합니다</h4>
        <ul style="color: #7f1d1d; line-height: 1.8;">
          <li>"최신 시설 완비!"</li>
          <li>"다양한 인지 프로그램!"</li>
          <li>"맛있는 식사 제공!"</li>
        </ul>
        <p style="color: #991b1b; margin-top: 15px; font-weight: 600;">→ 이것은 모든 센터가 하는 당연한 말입니다. 차별화가 없습니다.</p>
      </div>

      <h4 style="color: #059669; margin-top: 30px;"><i class="fas fa-comments"></i> 보호자의 진짜 속마음</h4>
      
      <p style="font-size: 1.05em; line-height: 1.8;">정작 소중한 부모님을 맡길 곳을 찾는 자녀(보호자)의 진짜 속마음은 무엇일까요?</p>

      <div style="background: #f0fdf4; padding: 25px; border-radius: 10px; margin: 25px 0; border: 2px solid #10b981;">
        <h4 style="margin-top: 0; color: #065f46;"><i class="fas fa-quote-left"></i> 보호자의 진짜 고민</h4>
        <ul style="color: #047857; line-height: 2; font-size: 1.05em; margin-bottom: 0;">
          <li><strong>"낯선 곳에 우리 부모님을 맡겨도 정말 괜찮을까?"</strong></li>
          <li><strong>"혹시 다른 어르신들과 어울리지 못하고 힘들어하시면 어떡하지?"</strong></li>
          <li><strong>"선생님들은 정말 진심으로 케어해 주실까?"</strong></li>
          <li><strong>"센터 적응을 못하시면 어떻게 하지?"</strong></li>
        </ul>
      </div>

      <p style="font-size: 1.1em; line-height: 1.8; color: #2d3748; background: #fff7ed; padding: 20px; border-radius: 8px; border-left: 4px solid #f59e0b;">바로 <strong>'불안감'</strong>입니다. 이 근본적인 불안을 해소해 주지 못한다면, 아무리 화려한 시설과 프로그램을 내세워도 보호자의 최종 선택을 받기 어렵습니다.</p>

      <h4 style="color: #7c3aed; margin-top: 30px;"><i class="fas fa-chart-line"></i> 실제 성공 사례: 경기도 A 센터</h4>

      <div style="background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%); padding: 30px; border-radius: 12px; margin: 30px 0; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">
        <h4 style="margin-top: 0; color: #78350f; font-size: 1.2em;"><i class="fas fa-building"></i> A 센터의 변화 과정</h4>
        
        <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <p style="color: #991b1b; font-weight: 600; margin-bottom: 15px;"><strong>❌ 변화 전:</strong></p>
          <ul style="color: #7f1d1d; line-height: 1.8;">
            <li>시설은 훌륭했지만 문의 전환율이 낮음</li>
            <li>프로그램 나열식 홍보에 집중</li>
            <li>보호자의 불안을 해소하지 못함</li>
          </ul>
        </div>

        <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <p style="color: #065f46; font-weight: 600; margin-bottom: 15px;"><strong>✅ 변화 후 콘텐츠 전략:</strong></p>
          <ol style="color: #047857; line-height: 2;">
            <li><strong>'어르신 첫 등원 1일 차 상세 스케치'</strong> (사진 포함)</li>
            <li><strong>'사회복지사가 직접 답하는 보호자 단골 질문 Q&A 10가지'</strong></li>
            <li><strong>'센터 적응기: 홍길동 어르신의 웃음 되찾기'</strong> (스토리텔링)</li>
            <li><strong>'일과표 공개: 오전 9시부터 오후 5시까지'</strong> (투명성 확보)</li>
          </ol>
        </div>

        <div style="background: #dc2626; color: white; padding: 20px; border-radius: 8px; text-align: center; margin-top: 20px;">
          <p style="font-size: 1.3em; font-weight: 700; margin: 0;">📈 결과: 콘텐츠 발행 2개월 만에<br>상담 문의 <span style="font-size: 1.8em;">3배 이상 증가</span></p>
        </div>
      </div>

      <blockquote style="background: #f0fdf4; border-left: 4px solid #10b981; padding: 20px; margin: 25px 0;">
        <p style="margin: 0; color: #065f46; font-size: 1.05em;"><strong>💡 핵심 인사이트:</strong> 케어넥 마케팅은 보호자의 심리를 꿰뚫는 전문 콘텐츠를 기획하고 제작하여, 센터에 대한 <strong>'무조건적인 신뢰'</strong>를 구축합니다. 이것이 바로 보호자 소통의 첫걸음입니다.</p>
      </blockquote>

      <h3 style="color: #1e40af; border-bottom: 3px solid #3b82f6; padding-bottom: 10px; margin-top: 50px;"><i class="fas fa-award"></i> '왜 우리 센터여야 하는지' 명확한 데이케어센터 브랜딩이 필요합니다</h3>

      <p style="font-size: 1.05em; line-height: 1.8;">두 번째 핵심은 <strong>'대체 불가능한 센터'</strong>로 인식시키는 <strong>데이케어센터 브랜딩</strong>입니다.</p>

      <h4 style="color: #4338ca; margin-top: 30px;"><i class="fas fa-search"></i> 보호자의 센터 선택 과정</h4>

      <div style="background: #f5f3ff; padding: 25px; border-radius: 10px; margin: 25px 0;">
        <ol style="color: #5b21b6; line-height: 2; font-size: 1.05em;">
          <li><strong>네이버 검색:</strong> '성남 주간보호센터', '용인 데이케어센터' 등</li>
          <li><strong>비교 분석:</strong> 최소 3~4곳의 블로그나 홈페이지 방문</li>
          <li><strong>고민 시작:</strong> 프로그램, 시설, 비용이 대부분 비슷함</li>
          <li><strong>최종 결정:</strong> <span style="background: #fef08a; padding: 2px 8px; border-radius: 4px; font-weight: 700;">'이미지'와 '철학'으로 선택</span></li>
        </ol>
      </div>

      <h4 style="color: #059669; margin-top: 30px;"><i class="fas fa-balance-scale"></i> 브랜딩 메시지 비교</h4>

      <table style="width: 100%; border-collapse: collapse; margin: 20px 0; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
        <thead>
          <tr style="background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%); color: white;">
            <th style="padding: 15px; text-align: left; border: 1px solid #ddd;">❌ 차별점 없는 메시지</th>
            <th style="padding: 15px; text-align: left; border: 1px solid #ddd;">✅ 명확한 브랜딩 메시지</th>
          </tr>
        </thead>
        <tbody>
          <tr style="background: #ffffff;">
            <td style="padding: 15px; border: 1px solid #ddd; color: #991b1b;">"우리 센터는 깨끗하고 친절합니다."</td>
            <td style="padding: 15px; border: 1px solid #ddd; color: #065f46; font-weight: 600;">"어르신의 잔존기능 활성화에 진심인 재활 특화 센터입니다."</td>
          </tr>
          <tr style="background: #f9fafb;">
            <td style="padding: 15px; border: 1px solid #ddd; color: #991b1b;">"다양한 프로그램을 운영합니다."</td>
            <td style="padding: 15px; border: 1px solid #ddd; color: #065f46; font-weight: 600;">"음악으로 매일 웃음꽃 피는 치매 예방 특화 센터입니다."</td>
          </tr>
          <tr style="background: #ffffff;">
            <td style="padding: 15px; border: 1px solid #ddd; color: #991b1b;">"어르신을 사랑으로 돌봅니다."</td>
            <td style="padding: 15px; border: 1px solid #ddd; color: #065f46; font-weight: 600;">"가족같은 소규모 정원제, 한 분 한 분 맞춤 케어 전문 센터입니다."</td>
          </tr>
        </tbody>
      </table>

      <h4 style="color: #7c3aed; margin-top: 30px;"><i class="fas fa-star"></i> 실제 성공 사례: 서울 B 센터</h4>

      <div style="background: linear-gradient(135deg, #ddd6fe 0%, #c4b5fd 100%); padding: 30px; border-radius: 12px; margin: 30px 0; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">
        <h4 style="margin-top: 0; color: #5b21b6; font-size: 1.2em;"><i class="fas fa-music"></i> B 센터의 음악치료 특화 브랜딩</h4>
        
        <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <p style="color: #6b21a8; font-weight: 600; margin-bottom: 15px;"><strong>🎯 브랜딩 전략:</strong></p>
          <ul style="color: #7c3aed; line-height: 2;">
            <li><strong>'음악치료 특화'</strong>라는 명확한 포지셔닝</li>
            <li>모든 블로그 콘텐츠에 <strong>'음악으로 매일 웃음꽃 피는 센터'</strong> 이미지 일관 노출</li>
            <li>오프라인 홍보물에도 동일한 메시지 통일</li>
            <li>매주 음악치료 프로그램 현장 사진과 어르신 반응 공유</li>
          </ul>
        </div>

        <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <p style="color: #065f46; font-weight: 600; margin-bottom: 15px;"><strong>💬 보호자 반응:</strong></p>
          <p style="color: #047857; font-size: 1.05em; line-height: 1.8; font-style: italic;">"다른 곳은 몰라도 여기는 꼭 상담받아보고 싶다"며 찾아오는 보호자들이 급증</p>
        </div>

        <div style="background: #10b981; color: white; padding: 20px; border-radius: 8px; text-align: center; margin-top: 20px;">
          <p style="font-size: 1.3em; font-weight: 700; margin: 0;">🎉 결과: <span style="font-size: 1.8em;">3개월 만에 정원 마감</span></p>
        </div>
      </div>

      <div style="background: linear-gradient(135deg, #ede9fe 0%, #ddd6fe 100%); padding: 25px; border-radius: 12px; margin: 30px 0;">
        <h4 style="margin-top: 0; color: #6b21a8;"><i class="fas fa-lightbulb"></i> 케어넥 마케팅의 브랜딩 프로세스</h4>
        <ol style="color: #581c87; line-height: 2; font-size: 1.05em;">
          <li>✅ 원장님의 운영 철학과 센터 강점 깊이 있게 분석</li>
          <li>✅ 타 센터와 구별되는 <strong>센터 고유의 '신뢰 브랜딩'</strong> 구축</li>
          <li>✅ 모든 온라인·오프라인 채널에 <strong>일관된 메시지</strong> 통일</li>
          <li>✅ 3개월 집중 온라인 세팅으로 <strong>브랜드 정착</strong></li>
        </ol>
      </div>

      <h3 style="color: #1e40af; border-bottom: 3px solid #3b82f6; padding-bottom: 10px; margin-top: 50px;"><i class="fas fa-sync-alt"></i> 주간보호센터 마케팅, '한 번'이 아니라 '지속적인 소통'입니다</h3>

      <p style="font-size: 1.05em; line-height: 1.8;"><strong>주간보호센터 마케팅</strong>은 오픈 '반짝' 이벤트가 아닌, <strong>꾸준한 '신뢰 구축' 과정</strong>임을 명심해야 합니다.</p>

      <h4 style="color: #dc2626; margin-top: 30px;"><i class="fas fa-times-circle"></i> 많은 센터가 반복하는 실수</h4>

      <div style="background: #fef2f2; padding: 20px; border-radius: 8px; border-left: 4px solid #dc2626; margin: 20px 0;">
        <ul style="color: #991b1b; line-height: 1.8;">
          <li>오픈 초기에만 홍보에 집중</li>
          <li>이후에는 운영에 치여 온라인 소통 중단</li>
          <li>블로그나 SNS가 몇 개월째 업데이트 없음</li>
          <li>검색 노출 순위가 점점 하락</li>
        </ul>
      </div>

      <h4 style="color: #059669; margin-top: 30px;"><i class="fas fa-check-circle"></i> 보호자가 확인하는 것들</h4>

      <div style="background: #f0fdf4; padding: 25px; border-radius: 10px; margin: 25px 0;">
        <p style="color: #065f46; font-size: 1.05em; line-height: 1.8; margin-bottom: 15px;">보호자들은 센터를 결정하기 전, 그 센터의 블로그나 SNS에서 다음을 확인합니다:</p>
        <ul style="color: #047857; line-height: 2; font-size: 1.05em;">
          <li>✅ 얼마나 꾸준히 <strong>'진심이 담긴'</strong> 소식이 올라오는지</li>
          <li>✅ 최근에도 활발하게 운영되고 있는지</li>
          <li>✅ 어르신들이 정말 즐겁게 지내는지 (사진, 영상)</li>
          <li>✅ 센터의 진정성과 투명성</li>
        </ul>
      </div>

      <h4 style="color: #7c3aed; margin-top: 30px;"><i class="fas fa-trophy"></i> 실제 성공 사례: C 센터의 SEO 전략</h4>

      <div style="background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%); padding: 30px; border-radius: 12px; margin: 30px 0; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">
        <h4 style="margin-top: 0; color: #78350f; font-size: 1.2em;"><i class="fas fa-chart-area"></i> C 센터의 콘텐츠 전략</h4>
        
        <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <p style="color: #6b21a8; font-weight: 600; margin-bottom: 15px;"><strong>📅 꾸준한 발행 전략:</strong></p>
          <ul style="color: #7c3aed; line-height: 2;">
            <li><strong>주 2회</strong> 보호자 소통 콘텐츠 정기 발행</li>
            <li>월요일: 지난주 프로그램 후기 (사진 포함)</li>
            <li>목요일: 보호자 질문 Q&A 또는 건강 정보</li>
            <li>매월 마지막 주: 이달의 센터 소식 종합 리포트</li>
          </ul>
        </div>

        <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <p style="color: #065f46; font-weight: 600; margin-bottom: 15px;"><strong>🎯 SEO 효과:</strong></p>
          <ul style="color: #047857; line-height: 2;">
            <li>네이버 검색 알고리즘이 <strong>양질의 정보를 꾸준히 발행하는 채널을 상위 노출</strong></li>
            <li>'OO동 주간보호센터' 키워드 <strong>1페이지 지속 노출</strong></li>
            <li><strong>별도의 광고비 없이</strong> 자연 검색 유입 증가</li>
          </ul>
        </div>

        <div style="background: #10b981; color: white; padding: 20px; border-radius: 8px; text-align: center; margin-top: 20px;">
          <p style="font-size: 1.3em; font-weight: 700; margin: 0;">🔥 결과: <span style="font-size: 1.8em;">대기자 발생 선순환 구조</span></p>
        </div>
      </div>

      <blockquote style="background: #f0fdf4; border-left: 4px solid #10b981; padding: 20px; margin: 25px 0;">
        <p style="margin: 0; color: #065f46; font-size: 1.05em;"><strong>💡 중요한 포인트:</strong> 케어넥 마케팅의 <strong>3개월 집중 세팅은 끝이 아니라 '시작'</strong>입니다. 센터가 스스로 지속적인 소통을 이어갈 수 있도록 탄탄한 온라인 기반(블로그, 플레이스, 지도)을 다져 드립니다.</p>
      </blockquote>

      <h3 style="color: #7c3aed; border-bottom: 3px solid #a78bfa; padding-bottom: 10px; margin-top: 50px;"><i class="fas fa-gem"></i> 3개월 만에 인지도를 2배 높인 비결, 바로 '신뢰'입니다</h3>

      <div style="background: #f8fafc; padding: 30px; border-radius: 12px; margin: 30px 0; border: 2px solid #cbd5e1;">
        <h4 style="margin-top: 0; color: #1e293b; font-size: 1.3em;">✅ 성공적인 주간보호센터 홍보를 위한 3가지 핵심</h4>
        <ol style="color: #334155; line-height: 2.2; font-size: 1.05em; margin-bottom: 0;">
          <li><strong>보호자의 불안을 해소하는 진심 어린 콘텐츠</strong>
            <ul style="margin-top: 10px; color: #64748b;">
              <li>첫 등원 1일 차 스케치, 적응기 스토리</li>
              <li>사회복지사 직접 답변 Q&A</li>
              <li>투명한 일과표 및 프로그램 공개</li>
            </ul>
          </li>
          <li><strong>'왜 우리 센터여야 하는지'에 답하는 명확한 브랜딩</strong>
            <ul style="margin-top: 10px; color: #64748b;">
              <li>센터만의 특화 포지셔닝 (재활, 음악치료, 치매 예방 등)</li>
              <li>모든 채널에 일관된 메시지 전달</li>
              <li>차별화된 철학과 이미지 구축</li>
            </ul>
          </li>
          <li><strong>꾸준히 알리는 지속적인 소통</strong>
            <ul style="margin-top: 10px; color: #64748b;">
              <li>주 2회 정기적인 콘텐츠 발행</li>
              <li>네이버 SEO 최적화로 상위노출 유지</li>
              <li>3개월 온라인 기반 세팅으로 선순환 구조 구축</li>
            </ul>
          </li>
        </ol>
      </div>

      <p style="font-size: 1.1em; line-height: 1.8; color: #2d3748; margin-top: 30px;">어르신을 향한 원장님의 그 훌륭한 돌봄 철학과 진심이, <strong>홍보 방법을 몰라 보호자에게 닿지 못하는 것</strong>은 너무나 안타까운 일입니다. 저희 케어넥 마케팅은 단순한 마케팅 대행사 그 이상의 의미, 즉 <strong>어르신과 보호자, 그리고 센터를 잇는 '신뢰의 다리'</strong>가 되고자 합니다.</p>

      <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 40px; border-radius: 12px; text-align: center; margin: 40px 0;">
        <h3 style="margin-top: 0; font-size: 1.8em; color: #ffffff; text-shadow: 2px 2px 4px rgba(0,0,0,0.3); font-weight: 700;">더 이상 막막한 홍보 때문에 혼자 고민하지 마세요!</h3>
        <p style="font-size: 1.1em; margin: 20px 0; color: #ffffff; text-shadow: 1px 1px 3px rgba(0,0,0,0.2);">3개월 만에 인지도를 2배 높인 비결이 구체적으로 궁금하신가요?<br>원장님의 진심이 보호자에게 온전히 닿을 수 있도록,<br><strong>A부터 Z까지 확실하게 세팅</strong>해 드립니다.</p>
        <a href="https://nursmarket-a2dzpd9o.manus.space/" target="_blank" style="display: inline-block; background: white; color: #5a67d8; padding: 15px 40px; border-radius: 30px; text-decoration: none; font-weight: 700; font-size: 1.1em; margin-top: 10px; transition: transform 0.2s; box-shadow: 0 4px 6px rgba(0,0,0,0.2);">
          <i class="fas fa-gift"></i> 1:1 무료 진단 컨설팅 신청하기
        </a>
        <p style="font-size: 0.9em; margin-top: 15px; color: #ffffff; text-shadow: 1px 1px 2px rgba(0,0,0,0.2);">* 상담은 무료이며, 센터별 맞춤 브랜딩 전략을 제시해드립니다</p>
      </div>

      <blockquote style="background: #fef3c7; border-left: 4px solid #f59e0b; padding: 20px; margin: 30px 0;">
        <strong style="color: #92400e;">💡 마지막 조언:</strong> 주간보호센터 홍보는 '한 번 하면 끝'이 아닙니다. <strong>신뢰는 꾸준함에서 나옵니다.</strong> 케어넥 마케팅과 함께 보호자가 진정으로 믿고 선택하는 센터를 만들어가세요.
      </blockquote>
    `
  }))
})

// 새로운 칼럼: 수원 방문요양 마케팅 전략
app.get('/column/suwon-home-care-marketing', (c) => {
  return c.html(getColumnPageHTML({
    slug: 'suwon-home-care-marketing',
    id: 8,
    title: '수원 방문요양 마케팅, 광고비만 날리고 계신가요?',
    description: '같은 수원인데 왜 저 센터만 대기자가 줄을 설까? 수원 4개 구별 맞춤 전략으로 3개월 만에 월 문의 12건 달성한 실제 사례. 장안구, 권선구, 팔달구, 영통구 지역 특성 기반 마케팅 전략을 공개합니다.',
    category: '지역 마케팅',
    date: '2025.11.15',
    keywords: ['수원 방문요양 마케팅', '수원 방문요양', '권선구 방문요양', '영통구 방문요양', '수원 지역 마케팅', '방문요양 홍보', '지역별 마케팅 전략', '수원 요양 센터', '방문요양 문의 증가', '수원 마케팅 대행'],
    content: `
      <div class="column-intro" style="background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%); padding: 30px; border-radius: 12px; border-left: 5px solid #f59e0b; margin-bottom: 40px;">
        <p style="font-size: 1.3em; font-weight: 700; color: #92400e; margin-bottom: 20px;">❓ "같은 수원인데, 왜 저 센터만 대기자가 줄을 설까?"</p>
        <p style="font-size: 1.1em; color: #b45309; margin-bottom: 10px;">"네이버 광고비만 월 50만원씩 나가는데 문의는 고작 1-2건..."</p>
        <p style="font-size: 1.1em; color: #b45309; margin-bottom: 10px;">"전단지도 돌리고 블로그도 만들었는데 효과가 없어요."</p>
        <p style="font-size: 1.1em; color: #b45309; margin-bottom: 20px;">"경쟁이 너무 치열해서 이제 포기해야 하나..."</p>
        <p style="font-size: 1.05em; color: #92400e; line-height: 1.8;">센터장님, 마케팅 대행사들의 화려한 말발에 속아 정작 중요한 <strong>'숫자'</strong>를 놓치고 계시진 않으신가요? 수원 방문요양 마케팅의 핵심은 단순한 노출이 아니라, <strong>실제 수급자 보호자의 전화를 울리게 하는 '전환'</strong>에 있습니다.</p>
      </div>

      <p style="font-size: 1.1em; line-height: 1.8; color: #2d3748; margin-bottom: 20px;">저는 <strong>13년 차 마케터</strong>이자, <strong>3년간 요양보호사 교육원을 직접 운영</strong>하며 현장의 애환을 몸소 체험했습니다. 현장을 모르는 마케터는 절대 알 수 없는 <strong>'보호자의 심리'</strong>와 <strong>'수원의 지역적 특성'</strong>을 꿰뚫고 있기에, 결과가 다를 수밖에 없습니다.</p>

      <p style="font-size: 1.05em; line-height: 1.8; color: #374151;">백 마디 말보다, 케어넥 마케팅이 만들어낸 <strong>실제 성과</strong>를 먼저 보여드리고 시작하겠습니다.</p>

      <div style="background: linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%); padding: 30px; border-radius: 12px; margin: 30px 0; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">
        <h4 style="margin-top: 0; color: #1e40af; font-size: 1.4em; text-align: center;"><i class="fas fa-trophy"></i> 수원 권선구 A센터 실제 컨설팅 사례</h4>
        
        <div style="display: grid; grid-template-columns: 1fr auto 1fr; gap: 20px; align-items: center; margin: 30px 0;">
          <div style="background: white; padding: 20px; border-radius: 8px; text-align: center;">
            <p style="color: #dc2626; font-size: 0.9em; margin-bottom: 10px; font-weight: 600;">❌ 이전 상황</p>
            <p style="color: #374151; font-size: 1.05em; margin: 5px 0;">• 전단지 배포 위주 홍보</p>
            <p style="color: #374151; font-size: 1.05em; margin: 5px 0;">• 블로그 방치 (월 방문 30명)</p>
            <p style="color: #dc2626; font-size: 1.3em; font-weight: 700; margin-top: 15px;">월 신규 문의<br>1~2건</p>
          </div>
          
          <div style="text-align: center;">
            <i class="fas fa-arrow-right" style="font-size: 2em; color: #3b82f6;"></i>
          </div>
          
          <div style="background: white; padding: 20px; border-radius: 8px; text-align: center;">
            <p style="color: #10b981; font-size: 0.9em; margin-bottom: 10px; font-weight: 600;">✅ 3개월 후 결과</p>
            <p style="color: #374151; font-size: 1.05em; margin: 5px 0;">• 블로그 일 방문 60명</p>
            <p style="color: #374151; font-size: 1.05em; margin: 5px 0;">• 진성 고객 비율 80%</p>
            <p style="color: #10b981; font-size: 1.3em; font-weight: 700; margin-top: 15px;">월 신규 문의<br>12건</p>
          </div>
        </div>

        <div style="background: #fef3c7; padding: 15px; border-radius: 8px; text-align: center; border-left: 4px solid #f59e0b;">
          <p style="margin: 0; color: #92400e; font-weight: 600; font-size: 1.1em;">📈 약 6배 상승! "글 보고 믿음이 가서 연락했다"는 진성 고객 비율 80%</p>
        </div>
      </div>

      <p style="font-size: 1.15em; line-height: 1.8; color: #1e40af; font-weight: 600; text-align: center; margin: 30px 0;">어떻게 3개월 만에 이런 변화가 가능했을까요?<br>그 구체적인 전략을 지금부터 모두 공개합니다.</p>

      <h3 style="color: #3b82f6; border-bottom: 3px solid #60a5fa; padding-bottom: 10px; margin-top: 50px;"><i class="fas fa-map-marked-alt"></i> 1. 수원 방문요양, 구(區)마다 보호자의 검색 패턴이 완전히 다릅니다</h3>

      <p style="font-size: 1.05em; line-height: 1.8; margin-bottom: 15px;">가장 중요한 첫 번째 비결은 <strong>'수원이라는 지역을 4개의 다른 시장으로 보고 접근했다'</strong>는 점입니다.</p>

      <p style="font-size: 1.05em; line-height: 1.8; color: #374151;">왜냐하면 수원시는 <strong>장안구, 권선구, 팔달구, 영통구</strong>의 인구 구조와 생활권이 완전히 다르기 때문입니다. 단순히 "수원 방문요양"이라는 키워드만 잡으려다가는 <strong>광고비만 날리고 효과는 못 봅니다.</strong></p>

      <div style="background: #f0f9ff; padding: 25px; border-radius: 10px; margin: 30px 0; border: 2px solid #0ea5e9;">
        <h4 style="margin-top: 0; color: #0c4a6e; font-size: 1.3em;"><i class="fas fa-lightbulb"></i> 케어넥 마케팅의 지역별 차별화 전략</h4>
        <p style="color: #0369a1; margin-bottom: 20px;">교육원 운영 당시 축적된 상담 데이터와 수원시 인구 통계 분석을 통해 지역별로 접근 방식을 달리했습니다.</p>

        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 20px;">
          <div style="background: linear-gradient(135deg, #ede9fe 0%, #ddd6fe 100%); padding: 20px; border-radius: 8px; border-left: 4px solid #8b5cf6;">
            <h5 style="color: #5b21b6; margin-top: 0; font-size: 1.1em;"><i class="fas fa-building"></i> 영통구/광교권</h5>
            <p style="color: #6b21a8; font-weight: 600; margin-bottom: 10px;">타겟: 30-40대 자녀 보호자 중심</p>
            <ul style="color: #7c3aed; line-height: 1.8; font-size: 0.95em;">
              <li>직장 생활로 바쁜 워킹맘/워킹대디</li>
              <li>모바일 중심 검색 행동</li>
              <li>빠른 정보 파악 선호</li>
            </ul>
            <div style="background: white; padding: 10px; border-radius: 5px; margin-top: 15px;">
              <p style="margin: 0; color: #6b21a8; font-size: 0.9em;"><strong>핵심 메시지:</strong> "깔끔한 정보 정리" + "행정 처리 완벽 대행"</p>
            </div>
          </div>

          <div style="background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%); padding: 20px; border-radius: 8px; border-left: 4px solid #f59e0b;">
            <h5 style="color: #92400e; margin-top: 0; font-size: 1.1em;"><i class="fas fa-home"></i> 팔달구/장안구</h5>
            <p style="color: #b45309; font-weight: 600; margin-bottom: 10px;">타겟: 지역 밀착형 어르신/배우자</p>
            <ul style="color: #d97706; line-height: 1.8; font-size: 0.95em;">
              <li>한곳에서 오래 거주한 주민</li>
              <li>직접 방문 상담 선호</li>
              <li>오프라인 신뢰 중시</li>
            </ul>
            <div style="background: white; padding: 10px; border-radius: 5px; margin-top: 15px;">
              <p style="margin: 0; color: #92400e; font-size: 0.9em;"><strong>핵심 메시지:</strong> "우리 동네 가장 가까운 센터" + "편안한 상담 분위기"</p>
            </div>
          </div>
        </div>

        <blockquote style="background: #fff7ed; padding: 15px; border-radius: 8px; border-left: 4px solid #ea580c; margin-top: 20px;">
          <p style="margin: 0; color: #9a3412; font-weight: 600; font-size: 1.05em;">💡 핵심 인사이트: 남들이 "수원 1등"을 외칠 때, 저희는 <strong>"권선동 주민이 가장 믿고 맡기는 센터"</strong>라는 뾰족한 메시지로 실제 거주하는 잠재 고객을 저격했습니다. 이것이 문의 폭주로 이어진 결정적 이유입니다.</p>
        </blockquote>
      </div>

      <h3 style="color: #10b981; border-bottom: 3px solid #34d399; padding-bottom: 10px; margin-top: 50px;"><i class="fas fa-certificate"></i> 2. 방문요양 홍보, 뜬구름 잡는 소리는 빼고 '증거'만 남깁니다</h3>

      <p style="font-size: 1.05em; line-height: 1.8; margin-bottom: 15px;">두 번째 비결은 <strong>'센터장님의 머릿속에만 있는 강점을 눈에 보이는 증거로 치환했다'</strong>는 것입니다.</p>

      <p style="font-size: 1.05em; line-height: 1.8; color: #374151;">대부분의 블로그는 "가족처럼 모십니다", "최선을 다합니다"라는 <strong>추상적인 말만 되풀이</strong>합니다. 하지만 보호자는 <em>"그래서 내 부모님을 어떻게 케어해줄 건데?"</em>라는 <strong>구체적인 답</strong>을 원합니다.</p>

      <div style="background: #f0fdf4; padding: 25px; border-radius: 10px; margin: 30px 0; border: 2px solid #10b981;">
        <h4 style="margin-top: 0; color: #065f46; font-size: 1.3em;"><i class="fas fa-check-double"></i> 실제 A센터 사례: 증거 기반 콘텐츠로의 전환</h4>
        
        <p style="color: #047857; margin-bottom: 20px;">저희는 A센터장님과의 <strong>심층 인터뷰</strong>를 통해 "과거 요양병원 수간호사 경력"과 "차량 목욕 서비스 가능"이라는 <strong>팩트</strong>를 찾아냈습니다. 그리고 이를 콘텐츠화했습니다.</p>

        <div style="display: grid; grid-template-columns: 1fr auto 1fr; gap: 20px; align-items: center; margin: 20px 0;">
          <div style="background: #fee2e2; padding: 20px; border-radius: 8px; border: 2px solid #dc2626;">
            <p style="color: #dc2626; font-weight: 700; margin-bottom: 10px; font-size: 1.1em;">❌ Before</p>
            <p style="color: #7f1d1d; font-size: 1.05em; line-height: 1.6;">"친절한 요양보호사를 보내드립니다."</p>
          </div>
          
          <div style="text-align: center;">
            <i class="fas fa-arrow-right" style="font-size: 2em; color: #10b981;"></i>
          </div>
          
          <div style="background: #d1fae5; padding: 20px; border-radius: 8px; border: 2px solid #10b981;">
            <p style="color: #10b981; font-weight: 700; margin-bottom: 10px; font-size: 1.1em;">✅ After</p>
            <p style="color: #065f46; font-size: 1.05em; line-height: 1.6;">"수간호사 출신 센터장이 응급상황 시 5분 안에 화상 통화로 대처합니다."</p>
          </div>
        </div>

        <div style="background: #fef3c7; padding: 15px; border-radius: 8px; border-left: 4px solid #f59e0b; margin-top: 20px;">
          <p style="margin: 0; color: #92400e; font-weight: 600;">💬 이 한 줄의 차이가 보호자에게 주는 <strong>신뢰감의 무게는 하늘과 땅 차이</strong>입니다.</p>
        </div>
      </div>

      <p style="font-size: 1.05em; line-height: 1.8; color: #374151;">케어넥 마케팅은 교육원 운영 경험을 살려, 보호자들이 요양보호사 파견 시 가장 걱정하는 포인트<strong>(학대, 방임, 전문성 부족)</strong>를 정확히 긁어주는 콘텐츠를 제작합니다.</p>

      <h3 style="color: #8b5cf6; border-bottom: 3px solid #a78bfa; padding-bottom: 10px; margin-top: 50px;"><i class="fas fa-cogs"></i> 3. 수원 방문요양 마케팅, 철저한 3단계 프로세스로 움직입니다</h3>

      <p style="font-size: 1.05em; line-height: 1.8; margin-bottom: 15px;">마지막으로, 저희는 주먹구구식으로 글을 쓰지 않습니다. <strong>'문의가 올 수밖에 없는 설계도'</strong>를 먼저 그립니다.</p>

      <p style="font-size: 1.05em; line-height: 1.8; color: #374151;">센터장님들이 가장 답답해하시는 것이 <em>"맡기면 뭘 해주는 건가요?"</em>입니다. 케어넥 마케팅의 작업은 아래와 같이 <strong>체계적으로 진행</strong>됩니다.</p>

      <div style="background: #faf5ff; padding: 30px; border-radius: 12px; margin: 30px 0; border: 2px solid #a78bfa;">
        <h4 style="margin-top: 0; color: #6b21a8; font-size: 1.3em; text-align: center;"><i class="fas fa-clipboard-list"></i> 케어넥 마케팅 3단계 프로세스</h4>

        <div style="margin-top: 30px;">
          <div style="background: white; padding: 25px; border-radius: 8px; margin-bottom: 20px; border-left: 5px solid #3b82f6;">
            <h5 style="color: #1e40af; margin-top: 0; font-size: 1.2em;"><i class="fas fa-search"></i> 1단계: 심층 인터뷰 & 진단</h5>
            <p style="color: #374151; line-height: 1.8; margin-bottom: 15px;">센터장님과 <strong>60분 인터뷰</strong>를 통해 우리 센터만의 '<strong>필살기(USP)</strong>'를 <strong>10가지 이상</strong> 발굴하고, 경쟁 센터를 분석합니다.</p>
            <div style="background: #f0f9ff; padding: 15px; border-radius: 5px;">
              <p style="margin: 0; color: #0369a1; font-size: 0.95em;"><strong>산출물:</strong> 센터 강점 리스트, 경쟁사 분석 리포트, USP 정의서</p>
            </div>
          </div>

          <div style="background: white; padding: 25px; border-radius: 8px; margin-bottom: 20px; border-left: 5px solid #10b981;">
            <h5 style="color: #047857; margin-top: 0; font-size: 1.2em;"><i class="fas fa-pencil-ruler"></i> 2단계: 설득 시나리오 설계</h5>
            <p style="color: #374151; line-height: 1.8; margin-bottom: 15px;">발굴된 강점을 바탕으로 블로그의 <strong>카테고리</strong>(센터장 철학, 케어 사례, 정보 제공)를 구성하고, 상위 노출될 <strong>'수원 지역 세부 키워드 맵'</strong>을 짭니다.</p>
            <div style="background: #f0fdf4; padding: 15px; border-radius: 5px;">
              <p style="margin: 0; color: #047857; font-size: 0.95em;"><strong>산출물:</strong> 키워드 맵, 콘텐츠 카테고리 구조, 월별 발행 계획</p>
            </div>
          </div>

          <div style="background: white; padding: 25px; border-radius: 8px; border-left: 5px solid #f59e0b;">
            <h5 style="color: #92400e; margin-top: 0; font-size: 1.2em;"><i class="fas fa-rocket"></i> 3단계: 콘텐츠 발행 & 최적화</h5>
            <p style="color: #374151; line-height: 1.8; margin-bottom: 15px;">첫 4주간 블로그 포스팅 <strong>10편</strong>(핵심 칼럼 포함)을 집중 발행하여 블로그 지수를 높이고, 동시에 네이버 플레이스 정보를 매력적으로 리빌딩합니다.</p>
            <div style="background: #fff7ed; padding: 15px; border-radius: 5px;">
              <p style="margin: 0; color: #92400e; font-size: 0.95em;"><strong>산출물:</strong> 월 10편 포스팅, 플레이스 최적화, 실시간 성과 리포트</p>
            </div>
          </div>
        </div>

        <div style="background: linear-gradient(135deg, #a78bfa 0%, #8b5cf6 100%); color: white; padding: 20px; border-radius: 8px; text-align: center; margin-top: 30px;">
          <p style="font-size: 1.2em; font-weight: 700; margin: 0;">✨ 이 과정을 거치면, 블로그는 단순한 홍보 게시판이 아니라<br><strong>24시간 쉬지 않고 상담을 받아내는 영업사원</strong>으로 재탄생합니다.</p>
        </div>
      </div>

      <h3 style="color: #dc2626; border-bottom: 3px solid #ef4444; padding-bottom: 10px; margin-top: 50px;"><i class="fas fa-flag-checkered"></i> 결론: 수원 방문요양 마케팅의 성공 공식</h3>

      <p style="font-size: 1.15em; line-height: 1.8; color: #1f2937; font-weight: 600; margin-bottom: 20px;">오늘 우리는 수원 방문요양 마케팅의 성공 공식이 단순 노출이 아닌 <strong>'정밀한 타겟팅'</strong>과 <strong>'구체적인 증거'</strong>에 있음을 확인했습니다.</p>

      <div style="background: #f9fafb; padding: 25px; border-radius: 10px; margin: 30px 0; border: 2px solid #cbd5e1;">
        <h4 style="margin-top: 0; color: #1e293b; font-size: 1.3em;"><i class="fas fa-check-circle"></i> 핵심 요약</h4>
        <ul style="color: #334155; line-height: 2.2; font-size: 1.05em;">
          <li>✅ <strong>월 문의 12건</strong>이라는 숫자는 운이 아니라 <strong>철저한 전략의 결과</strong>였습니다</li>
          <li>✅ <strong>수원이라는 지역을 구 단위, 동 단위로 쪼개어 접근</strong>해야 승산이 있습니다</li>
          <li>✅ 추상적인 말 대신 <strong>구체적인 증거와 팩트</strong>로 신뢰를 구축해야 합니다</li>
          <li>✅ <strong>체계적인 3단계 프로세스</strong> 없이는 밑 빠진 독에 물 붓기입니다</li>
        </ul>
      </div>

      <div style="background: linear-gradient(135deg, #fee2e2 0%, #fecaca 100%); padding: 30px; border-radius: 12px; margin: 30px 0; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">
        <p style="color: #7f1d1d; font-size: 1.1em; line-height: 2; margin-bottom: 20px;">요양보호사 교육원을 운영하며 수많은 센터장님의 <strong>흥망성쇠</strong>를 지켜봤습니다. <strong>본질 없는 마케팅</strong>으로 고통받는 것을 더 이상 지켜볼 수 없어 케어넥 마케팅을 시작했습니다.</p>
        
        <div style="background: white; padding: 25px; border-radius: 8px;">
          <p style="color: #991b1b; font-size: 1.15em; font-weight: 700; margin: 0; text-align: center;">센터장님은 어르신 케어에만 집중하세요.<br>복잡한 마케팅과 수급자 모집은 <strong>현장을 아는 전문가</strong>가 책임지겠습니다.</p>
        </div>
      </div>

      <h3 style="color: #7c3aed; border-bottom: 3px solid #a78bfa; padding-bottom: 10px; margin-top: 50px;"><i class="fas fa-gift"></i> 특별 혜택: 선착순 5센터 한정!</h3>

      <p style="font-size: 1.15em; line-height: 1.8; color: #1f2937; text-align: center; margin-bottom: 20px;">수원 방문요양 마케팅, 이제 그림이 그려지시나요?<br><strong>우리 센터도 3개월 뒤 '대기자'를 받을 수 있을까요?</strong></p>

      <p style="font-size: 1.05em; line-height: 1.8; color: #374151; text-align: center; margin-bottom: 30px;">지금 문의 남겨주시는 센터장님께는 단순 상담이 아닌,<br>실제 돈을 받고 제공하던 <strong>[30만 원 상당의 마케팅 전략 패키지]</strong>를 무료로 제공해 드립니다.</p>

      <div style="background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%); padding: 30px; border-radius: 12px; margin: 30px 0; border: 2px solid #f59e0b;">
        <h4 style="margin-top: 0; color: #92400e; font-size: 1.3em; text-align: center;"><i class="fas fa-star"></i> 30만 원 상당의 마케팅 전략 패키지 (선착순 5센터)</h4>
        
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 20px; margin-top: 20px;">
          <div style="background: white; padding: 20px; border-radius: 8px;">
            <h5 style="color: #d97706; margin-top: 0;"><i class="fas fa-clipboard-check"></i> 우리 센터 마케팅 점수표</h5>
            <p style="color: #78350f; font-size: 0.95em; line-height: 1.6;">현재 블로그/플레이스 상태 적나라한 진단 (100점 만점)</p>
          </div>

          <div style="background: white; padding: 20px; border-radius: 8px;">
            <h5 style="color: #d97706; margin-top: 0;"><i class="fas fa-map"></i> 수원 지역 황금 키워드 맵</h5>
            <p style="color: #78350f; font-size: 0.95em; line-height: 1.6;">우리 동네 보호자들이 검색하는 실제 키워드 리스트</p>
          </div>

          <div style="background: white; padding: 20px; border-radius: 8px;">
            <h5 style="color: #d97706; margin-top: 0;"><i class="fas fa-tasks"></i> 3개월 액션 플랜</h5>
            <p style="color: #78350f; font-size: 0.95em; line-height: 1.6;">당장 다음 주부터 적용 가능한 구체적인 실행 계획 3가지</p>
          </div>
        </div>
      </div>

      <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 40px; border-radius: 12px; text-align: center; margin: 40px 0;">
        <h3 style="margin-top: 0; font-size: 1.8em; color: #ffffff; text-shadow: 2px 2px 4px rgba(0,0,0,0.3); font-weight: 700;">경쟁 센터가 이 글을 읽고 먼저 움직이기 전에!</h3>
        <p style="font-size: 1.1em; margin: 20px 0; color: #ffffff; text-shadow: 1px 1px 3px rgba(0,0,0,0.2);">아래 링크를 눌러 <strong>혜택을 선점</strong>하세요.<br>수원 방문요양 시장에서 <strong>1등 센터</strong>로 성장할 수 있는 기회입니다.</p>
        <a href="https://nursmarket-a2dzpd9o.manus.space/" target="_blank" style="display: inline-block; background: white; color: #5a67d8; padding: 15px 40px; border-radius: 30px; text-decoration: none; font-weight: 700; font-size: 1.1em; margin-top: 10px; transition: transform 0.2s; box-shadow: 0 4px 6px rgba(0,0,0,0.2);">
          <i class="fas fa-gift"></i> 우리 센터 진단받고 액션 플랜 무료로 받기
        </a>
        <p style="font-size: 0.9em; margin-top: 15px; color: #ffffff; text-shadow: 1px 1px 2px rgba(0,0,0,0.2);">* 선착순 5센터 한정, 먼저 신청하신 분만 혜택을 받으실 수 있습니다</p>
      </div>

      <blockquote style="background: #fef3c7; border-left: 4px solid #f59e0b; padding: 20px; margin: 30px 0;">
        <strong style="color: #92400e;">💡 마지막 조언:</strong> 수원 방문요양 마케팅은 <strong>지역을 아는 것</strong>에서 시작됩니다. 단순히 "수원"이라는 큰 단위가 아니라, <strong>영통구 보호자와 팔달구 보호자의 검색 패턴</strong>을 이해해야 합니다. 케어넥 마케팅과 함께 우리 동네에서 가장 신뢰받는 센터를 만들어가세요.
      </blockquote>
    `
  }))
})

// 새로운 칼럼: 방문요양 전환율 최적화 전략
app.get('/column/home-care-conversion-strategy', (c) => {
  return c.html(getColumnPageHTML({
    slug: 'home-care-conversion-strategy',
    id: 7,
    title: '방문요양 전환율이 안 오르는 진짜 이유 5가지 (필독)',
    description: '상담은 많은데 계약은 왜 안 될까요? 방문요양은 고관여·고신뢰 산업입니다. 검색부터 계약까지 5단계 고객 여정 분석과 5가지 핵심 이탈 지점, 전환율을 3배 높이는 신뢰 기반 설계 전략을 공개합니다.',
    category: '전환율 최적화',
    date: '2025.11.12',
    keywords: ['방문요양 전환율', '상담 계약률', '고객 여정 설계', '신뢰 마케팅', '장기요양 상담', '보호자 심리', '전환율 최적화', '방문요양 마케팅', '상담 스크립트', '서비스 경험 설계'],
    content: `
      <div class="column-intro" style="background: linear-gradient(135deg, #fee2e2 0%, #fecaca 100%); padding: 30px; border-radius: 12px; border-left: 5px solid #dc2626; margin-bottom: 40px;">
        <p style="font-size: 1.3em; font-weight: 700; color: #7f1d1d; margin-bottom: 20px;">⚠️ "상담은 많은데, 왜 계약은 안 될까요?"</p>
        <p style="font-size: 1.1em; color: #991b1b; margin-bottom: 10px;">"네이버 광고비만 계속 나가고 있어요..."</p>
        <p style="font-size: 1.1em; color: #991b1b; margin-bottom: 10px;">"상담 전화는 오는데, 막상 계약으로 안 이어져요."</p>
        <p style="font-size: 1.1em; color: #991b1b; margin-bottom: 20px;">"보호자들이 상담 후에 연락이 끊겨버려요."</p>
        <p style="font-size: 1.05em; color: #7f1d1d; line-height: 1.8;">많은 방문요양센터 원장님들이 <strong>'전환율'</strong> 때문에 고민하십니다. 광고비는 계속 나가는데, 정작 계약으로 이어지는 비율이 너무 낮기 때문입니다.</p>
      </div>

      <p style="font-size: 1.1em; line-height: 1.8; color: #2d3748; margin-bottom: 15px;">오늘 이 글에서는 <strong>방문요양 전환율이 안 오르는 진짜 이유 5가지</strong>와 함께, 검색부터 계약까지 <strong>5단계 고객 여정</strong>을 완벽하게 설계하는 실전 전략을 공개합니다.</p>
      
      <p style="font-size: 1.05em; line-height: 1.8; color: #374151;">많은 센터들이 광고와 홍보에 집중하지만, 정작 <strong>어느 지점에서 고객이 이탈하는지</strong>는 파악하지 못하고 있습니다. 하지만 이 글을 끝까지 읽으시면, 각 단계별로 보호자들이 어떤 생각을 하고 있는지, 그리고 그들의 불안을 어떻게 해소해야 하는지 명확하게 이해하실 수 있습니다. 결과적으로 전환율을 <strong>3배 이상 높일 수 있는 구체적인 방법</strong>을 알게 되실 것입니다.</p>
      
      <p style="font-size: 1.05em; line-height: 1.8; color: #4b5563; background: #f9fafb; padding: 20px; border-radius: 8px; margin-top: 20px;">💡 <strong>왜 이 글을 읽어야 할까요?</strong> 방문요양은 일반 제품이나 서비스와 달리, 보호자가 '신뢰 계약'을 체결하는 특수한 산업입니다. 단순히 광고비를 늘리거나 상담 전화를 많이 받는다고 해서 계약이 늘어나지 않습니다. <strong>고객이 이탈하는 정확한 지점</strong>을 알고, 각 단계마다 <strong>신뢰를 쌓는 구조</strong>가 있어야만 전환율이 올라갑니다.</p>

      <h3 style="color: #dc2626; border-bottom: 3px solid #ef4444; padding-bottom: 10px; margin-top: 50px;"><i class="fas fa-exclamation-triangle"></i> 방문요양, 왜 다른 업종과 '완전히 다른가'?</h3>

      <p style="font-size: 1.05em; line-height: 1.8; margin-bottom: 15px;">방문요양은 단순한 서비스업이 아닙니다. 가족의 건강과 안전이 연결된 <strong>'고관여·고위험·고신뢰 산업'</strong>입니다.</p>
      
      <p style="font-size: 1.05em; line-height: 1.8; color: #374151;">생각해보세요. 음식 배달이나 택시는 한 번 잘못 이용해도 다시 다른 업체를 선택하면 됩니다. 하지만 방문요양은 다릅니다. <strong>한 번의 잘못된 선택이 가족의 건강과 안전에 직접적인 영향</strong>을 미치기 때문에, 보호자들은 극도로 신중해질 수밖에 없습니다. 이것이 바로 방문요양 전환율이 일반 서비스업보다 훨씬 낮은 이유입니다.</p>

      <div style="background: #fef2f2; padding: 25px; border-radius: 10px; margin: 30px 0; border: 2px solid #dc2626;">
        <h4 style="margin-top: 0; color: #991b1b; font-size: 1.3em;"><i class="fas fa-heart-broken"></i> 방문요양의 특수성</h4>
        <ul style="color: #7f1d1d; line-height: 2; font-size: 1.05em;">
          <li><strong>선택 기준이 100% 감정 + 논리 혼합</strong>
            <ul style="margin-top: 10px; color: #991b1b;">
              <li><strong>감정:</strong> "우리 부모님을 맡겨도 안전할까?" - 이것은 단순한 걱정이 아니라 <em>죄책감, 불안감, 가족애</em>가 복잡하게 얽힌 심리 상태입니다.</li>
              <li><strong>논리:</strong> "경력은? 등급신청은? 관리체계는?" - 보호자는 센터의 전문성을 객관적으로 판단할 수 있는 <em>명확한 근거</em>를 찾습니다.</li>
            </ul>
          </li>
          <li><strong>정보 비대칭 산업</strong> - 보호자는 직접 경험해보기 전까지 정확히 알 수 없습니다. 병원과 달리 면허나 자격증만으로는 <em>서비스 품질을 보장할 수 없기</em> 때문에 <strong>신뢰 구축이 필수</strong>입니다.</li>
          <li><strong>'문제 발생 시 비용'이 매우 큼</strong> - 단순히 요양보호사를 교체하는 것이 아닙니다. 사고, 의사소통 문제, 케어 불만족은 <em>가족 전체의 스트레스 폭발로 이어지며</em>, 이는 어르신의 건강 악화로까지 연결될 수 있습니다.</li>
          <li><strong>실패하면 '전환이 영구적으로 사라짐'</strong> - 한 번 실망하면 재계약이 불가능할 뿐만 아니라, 부정적 입소문은 <em>맘카페, 지역 카카오톡방을 통해 빠르게 확산</em>되어 지역 내 평판에 치명적인 타격을 입힙니다.</li>
        </ul>
      </div>

      <blockquote style="background: #fff7ed; border-left: 4px solid #f59e0b; padding: 20px; margin: 25px 0;">
        <p style="margin: 0; color: #92400e; font-size: 1.1em; font-weight: 600;">💡 핵심 인사이트: 보호자는 '구매'가 아니라 <strong>'신뢰 계약을 체결'</strong>하는 심리 구조를 가지고 있습니다. 따라서 전환 설계가 없으면 성장 자체가 불가능합니다.</p>
      </blockquote>

      <h3 style="color: #1e40af; border-bottom: 3px solid #3b82f6; padding-bottom: 10px; margin-top: 50px;"><i class="fas fa-route"></i> 방문요양 고객 여정 5단계 완벽 분석</h3>

      <p style="font-size: 1.05em; line-height: 1.8;">일반 매장과 완전히 다른 <strong>방문요양 고객 여정</strong>을 단계별로 상세히 분석하겠습니다.</p>

      <div style="background: #f0f9ff; padding: 30px; border-radius: 12px; margin: 30px 0; border: 2px solid #0ea5e9;">
        <h4 style="margin-top: 0; color: #0c4a6e; font-size: 1.3em;"><i class="fas fa-search"></i> 1단계: 검색 (Search)</h4>
        
        <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <p style="color: #0369a1; font-weight: 600; margin-bottom: 15px;"><strong>🔍 검색 키워드:</strong></p>
          <ul style="color: #075985; line-height: 2;">
            <li>"성남 방문요양"</li>
            <li>"장기요양등급 신청"</li>
            <li>"방문요양 후기"</li>
            <li>"어느 기관이 잘하나"</li>
          </ul>
        </div>

        <div style="background: #fef3c7; padding: 15px; border-radius: 8px; border-left: 4px solid #f59e0b;">
          <p style="margin: 0; color: #78350f; font-weight: 600;">💭 고객 심리: "어떤 기관이 믿을 만한지 전혀 모르겠다"</p>
        </div>
      </div>

      <div style="background: #f5f3ff; padding: 30px; border-radius: 12px; margin: 30px 0; border: 2px solid #a78bfa;">
        <h4 style="margin-top: 0; color: #5b21b6; font-size: 1.3em;"><i class="fas fa-balance-scale"></i> 2단계: 비교 (Comparison)</h4>
        
        <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <p style="color: #6b21a8; font-weight: 600; margin-bottom: 15px;"><strong>📊 센터 3~7곳을 동시에 비교:</strong></p>
          <ul style="color: #7c3aed; line-height: 2;">
            <li>사진 (직원, 사무실)</li>
            <li>경력 (사회복지사 경력, 관리자)</li>
            <li>후기 (맘카페, 블로그)</li>
            <li>등급신청 설명 퀄리티</li>
            <li>케어 철학</li>
            <li>응대 태도</li>
          </ul>
        </div>

        <div style="background: #fef3c7; padding: 15px; border-radius: 8px; border-left: 4px solid #f59e0b;">
          <p style="margin: 0; color: #78350f; font-weight: 600;">💭 고객 심리: "이 기관이 진짜 투명해 보이나?"</p>
        </div>
      </div>

      <div style="background: #ecfccb; padding: 30px; border-radius: 12px; margin: 30px 0; border: 2px solid #84cc16;">
        <h4 style="margin-top: 0; color: #3f6212; font-size: 1.3em;"><i class="fas fa-phone-alt"></i> 3단계: 상담 (Action - Pre-care)</h4>
        
        <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <p style="color: #4d7c0f; font-weight: 600; margin-bottom: 15px;"><strong>📞 전화·카톡·내방 상담:</strong></p>
          <ul style="color: #65a30d; line-height: 2;">
            <li>절차 안내</li>
            <li>어르신 상태 파악</li>
            <li>케어 방식 설명</li>
            <li>비용 구조 안내</li>
            <li>요양보호사 매칭 방식 설명</li>
          </ul>
        </div>

        <div style="background: #fef3c7; padding: 15px; border-radius: 8px; border-left: 4px solid #f59e0b;">
          <p style="margin: 0; color: #78350f; font-weight: 600;">💭 고객 심리: "이 분이 정말 우리 엄마를 이해하고 있는가?"</p>
        </div>
      </div>

      <div style="background: #fef3c7; padding: 30px; border-radius: 12px; margin: 30px 0; border: 2px solid #f59e0b;">
        <h4 style="margin-top: 0; color: #78350f; font-size: 1.3em;"><i class="fas fa-user-check"></i> 4단계: 첫 방문 경험 (Experience)</h4>
        
        <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <p style="color: #92400e; font-weight: 600; margin-bottom: 15px;"><strong>✅ 결정적 순간:</strong></p>
          <ul style="color: #b45309; line-height: 2;">
            <li>요양보호사의 태도</li>
            <li>지각 여부</li>
            <li>케어 실력·정서 케어</li>
            <li>사후보고</li>
            <li>센터의 모니터링 방식</li>
          </ul>
        </div>

        <div style="background: #fee2e2; padding: 15px; border-radius: 8px; border-left: 4px solid #dc2626;">
          <p style="margin: 0; color: #991b1b; font-weight: 600;">💭 고객 심리: "아... 이 센터 믿어도 되겠다 / 아니다"</p>
        </div>
      </div>

      <div style="background: #dbeafe; padding: 30px; border-radius: 12px; margin: 30px 0; border: 2px solid #3b82f6;">
        <h4 style="margin-top: 0; color: #1e3a8a; font-size: 1.3em;"><i class="fas fa-share-alt"></i> 5단계: 지속 이용·리뷰 (Share)</h4>
        
        <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <p style="color: #1e40af; font-weight: 600; margin-bottom: 15px;"><strong>🔄 선순환 구조:</strong></p>
          <ul style="color: #2563eb; line-height: 2;">
            <li>지인 추천</li>
            <li>맘카페 후기</li>
            <li>지역 카톡방 공유</li>
            <li>등급갱신 재상담</li>
            <li>서비스 확대 (방문간호, 목욕, 복지용구)</li>
          </ul>
        </div>

        <div style="background: #f0fdf4; padding: 15px; border-radius: 8px; border-left: 4px solid #10b981;">
          <p style="margin: 0; color: #065f46; font-weight: 600;">💭 고객 심리: "우리 어머니가 정말 잘 케어 받고 있다"</p>
        </div>
      </div>

      <h3 style="color: #dc2626; border-bottom: 3px solid #ef4444; padding-bottom: 10px; margin-top: 50px;"><i class="fas fa-times-circle"></i> 전환율이 안 오르는 5가지 이탈 지점</h3>

      <p style="font-size: 1.05em; line-height: 1.8; margin-bottom: 15px;">방문요양은 이탈 지점이 매우 명확하고, <strong>한 번 이탈하면 회복 불가능</strong>합니다.</p>
      
      <p style="font-size: 1.05em; line-height: 1.8; color: #374151;">대부분의 센터들은 "광고가 문제"라고 생각하지만, 실제로는 <strong>검색, 비교, 상담, 첫 방문, 후기</strong>의 각 단계마다 보호자들이 이탈하고 있습니다. 아래에서 각 단계별 이탈 원인과 보호자 심리를 정확하게 파악해보세요.</p>

      <div style="background: #fef2f2; padding: 25px; border-radius: 10px; margin: 30px 0; border-left: 5px solid #dc2626;">
        <h4 style="margin-top: 0; color: #991b1b;"><i class="fas fa-ban"></i> 이탈 지점 ①: 검색 이탈</h4>
        <ul style="color: #7f1d1d; line-height: 2;">
          <li>❌ 기관 사진 없음</li>
          <li>❌ 직원 프로필 없음</li>
          <li>❌ 정보 부실 (과거 글만 존재)</li>
          <li>❌ 등급신청 정보 부재</li>
        </ul>
        <p style="color: #991b1b; font-weight: 600; margin-top: 15px; background: #fee2e2; padding: 10px; border-radius: 5px;">👉 보호자 심리: "여기는 불안하다"</p>
      </div>

      <div style="background: #fef2f2; padding: 25px; border-radius: 10px; margin: 30px 0; border-left: 5px solid #dc2626;">
        <h4 style="margin-top: 0; color: #991b1b;"><i class="fas fa-ban"></i> 이탈 지점 ②: 비교 이탈</h4>
        <ul style="color: #7f1d1d; line-height: 2;">
          <li>❌ 경쟁 센터보다 '신뢰 요소' 부족</li>
          <li>❌ 홈페이지/블로그 촌스러움</li>
          <li>❌ 요양보호사 프로필 미공개</li>
          <li>❌ 실제 서비스 사진 없음</li>
          <li>❌ 후기 5개 미만</li>
          <li>❌ 정보의 최신성 없음</li>
        </ul>
        <p style="color: #991b1b; font-weight: 600; margin-top: 15px; background: #fee2e2; padding: 10px; border-radius: 5px;">👉 "투명하지 않아 보인다"</p>
      </div>

      <div style="background: #fef2f2; padding: 25px; border-radius: 10px; margin: 30px 0; border-left: 5px solid #dc2626;">
        <h4 style="margin-top: 0; color: #991b1b;"><i class="fas fa-ban"></i> 이탈 지점 ③: 상담 이탈</h4>
        <ul style="color: #7f1d1d; line-height: 2;">
          <li>❌ 말투 딱딱함</li>
          <li>❌ 서류 설명 복잡함</li>
          <li>❌ 절차가 '어렵게' 느껴짐</li>
          <li>❌ 나이 많은 보호자가 이해 못함</li>
          <li>❌ 어르신 상태에 대한 감정 공감 부족</li>
        </ul>
        <p style="color: #991b1b; font-weight: 600; margin-top: 15px; background: #fee2e2; padding: 10px; border-radius: 5px;">👉 "이 기관은 소통이 불편할 것 같다"</p>
      </div>

      <div style="background: #fef2f2; padding: 25px; border-radius: 10px; margin: 30px 0; border-left: 5px solid #dc2626;">
        <h4 style="margin-top: 0; color: #991b1b;"><i class="fas fa-ban"></i> 이탈 지점 ④: 첫 방문 이탈</h4>
        <ul style="color: #7f1d1d; line-height: 2;">
          <li>❌ 요양보호사 표정·말투·태도 불만족</li>
          <li>❌ 지각</li>
          <li>❌ 어르신 컨디션 체크 소홀</li>
          <li>❌ 청결 문제</li>
          <li>❌ 일지 작성 부실</li>
          <li>❌ 센터의 지속 관리 부재</li>
        </ul>
        <p style="color: #991b1b; font-weight: 600; margin-top: 15px; background: #fee2e2; padding: 10px; border-radius: 5px;">👉 "다음 달은 다른 기관으로 바꿔야겠다"</p>
      </div>

      <div style="background: #fef2f2; padding: 25px; border-radius: 10px; margin: 30px 0; border-left: 5px solid #dc2626;">
        <h4 style="margin-top: 0; color: #991b1b;"><i class="fas fa-ban"></i> 이탈 지점 ⑤: 후기·입소문 이탈</h4>
        <ul style="color: #7f1d1d; line-height: 2;">
          <li>❌ 감동 경험 부재</li>
          <li>❌ 후기를 요청하지 않음</li>
          <li>❌ 보호자에게 생생한 업데이트 제공 없음</li>
          <li>❌ 갈등 발생 시 늦은 대응</li>
        </ul>
        <p style="color: #991b1b; font-weight: 600; margin-top: 15px; background: #fee2e2; padding: 10px; border-radius: 5px;">👉 "우리 주변 사람들에게 추천하고 싶지 않다"</p>
      </div>

      <h3 style="color: #10b981; border-bottom: 3px solid #34d399; padding-bottom: 10px; margin-top: 50px;"><i class="fas fa-check-double"></i> 전환율 3배 높이는 4대 핵심 전략</h3>

      <div style="background: linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%); padding: 30px; border-radius: 12px; margin: 30px 0; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">
        <h4 style="margin-top: 0; color: #065f46; font-size: 1.3em;"><i class="fas fa-shield-alt"></i> 전략 ①: '신뢰 3요소' 시스템화</h4>
        
        <p style="color: #047857; font-size: 1.05em; margin-bottom: 20px;">방문요양 전환율의 90%는 <strong>'신뢰'</strong>에서 결정됩니다.</p>

        <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h5 style="color: #059669; margin-top: 0;">1️⃣ 전문성</h5>
          <ul style="color: #047857; line-height: 2;">
            <li>사회복지사 경력</li>
            <li>장기요양 등급신청 경험치</li>
            <li>사례관리 능력</li>
            <li>맞춤 케어 프로세스</li>
            <li>요양보호사 교육·관리 체계</li>
          </ul>
        </div>

        <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h5 style="color: #059669; margin-top: 0;">2️⃣ 진정성</h5>
          <ul style="color: #047857; line-height: 2;">
            <li>상담 태도</li>
            <li>보호자 감정 케어 능력</li>
            <li>어르신 상황 공감 능력</li>
            <li>말투·표정·응대 스킬</li>
          </ul>
        </div>

        <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h5 style="color: #059669; margin-top: 0;">3️⃣ 투명성</h5>
          <ul style="color: #047857; line-height: 2;">
            <li>실제 케어 사진</li>
            <li>방문일지 시스템</li>
            <li>문제 발생 시 대응 프로세스</li>
            <li>직원 프로필 공개</li>
            <li>서비스 시간·비용·절차 명확화</li>
          </ul>
        </div>

        <blockquote style="background: #fef3c7; padding: 15px; border-radius: 8px; border-left: 4px solid #f59e0b; margin-top: 20px;">
          <p style="margin: 0; color: #78350f; font-weight: 600;">💡 이 세 가지가 홈페이지·상담·현장경험에 모두 일관되게 드러나야 합니다.</p>
        </blockquote>
      </div>

      <div style="background: linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%); padding: 30px; border-radius: 12px; margin: 30px 0; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">
        <h4 style="margin-top: 0; color: #1e3a8a; font-size: 1.3em;"><i class="fas fa-life-ring"></i> 전략 ②: '불안 제거형 콘텐츠' 구조</h4>
        
        <p style="color: #1e40af; font-size: 1.05em; margin-bottom: 20px;">부모님 돌봄 서비스는 고객이 <strong>궁금해서가 아니라 불안해서 검색</strong>합니다.</p>

        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin-top: 20px;">
          <div style="background: white; padding: 20px; border-radius: 8px;">
            <h5 style="color: #1e40af; margin-top: 0;"><i class="fas fa-clipboard-check"></i> 등급신청</h5>
            <ul style="color: #2563eb; font-size: 0.95em; line-height: 1.8;">
              <li>절차 3단계</li>
              <li>준비서류</li>
              <li>자주 묻는 질문</li>
              <li>심사 탈락 원인</li>
              <li>통과 사례</li>
            </ul>
          </div>

          <div style="background: white; padding: 20px; border-radius: 8px;">
            <h5 style="color: #1e40af; margin-top: 0;"><i class="fas fa-user-nurse"></i> 요양보호사 케어</h5>
            <ul style="color: #2563eb; font-size: 0.95em; line-height: 1.8;">
              <li>매칭 방식</li>
              <li>교체 기준</li>
              <li>케어 체크리스트</li>
              <li>문제 대응 시나리오</li>
            </ul>
          </div>

          <div style="background: white; padding: 20px; border-radius: 8px;">
            <h5 style="color: #1e40af; margin-top: 0;"><i class="fas fa-cogs"></i> 센터 관리체계</h5>
            <ul style="color: #2563eb; font-size: 0.95em; line-height: 1.8;">
              <li>서비스 일지</li>
              <li>주간 모니터링</li>
              <li>보호자 소통</li>
              <li>연계 서비스</li>
            </ul>
          </div>

          <div style="background: white; padding: 20px; border-radius: 8px;">
            <h5 style="color: #1e40af; margin-top: 0;"><i class="fas fa-heart"></i> 보호자 마음 케어</h5>
            <ul style="color: #2563eb; font-size: 0.95em; line-height: 1.8;">
              <li>불안 이해 메시지</li>
              <li>"부담 갖지 마세요"</li>
              <li>처음부터 끝까지 도움</li>
            </ul>
          </div>
        </div>
      </div>

      <div style="background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%); padding: 30px; border-radius: 12px; margin: 30px 0; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">
        <h4 style="margin-top: 0; color: #78350f; font-size: 1.3em;"><i class="fas fa-comments"></i> 전략 ③: '상담 경험 설계'</h4>
        
        <p style="color: #92400e; font-size: 1.05em; margin-bottom: 20px;">방문요양에서는 <strong>상담이 성패를 가릅니다.</strong></p>

        <div style="background: white; padding: 25px; border-radius: 8px; margin: 20px 0;">
          <h5 style="color: #b45309; margin-top: 0;">📋 상담 구조 공식</h5>
          <ol style="color: #92400e; line-height: 2.2; font-size: 1.05em;">
            <li><strong>불안 공감</strong> - "보호자님이 걱정하시는 부분 충분히 이해합니다"</li>
            <li><strong>절차 간단화</strong> (3단 설명) - "절차는 어렵지 않습니다. 3단계로 정리해드릴게요"</li>
            <li><strong>사례 제시</strong> - 실제 성공 사례 공유</li>
            <li><strong>어르신 맞춤형 안내</strong> - "어르신 상태를 보니 ○○ 유형 상담이 필요합니다"</li>
            <li><strong>관리체계 소개</strong> - 센터의 모니터링 방식</li>
            <li><strong>Follow-up 메시지</strong> - 상담 후 카톡/문자 발송</li>
          </ol>
        </div>

        <blockquote style="background: #f0fdf4; padding: 15px; border-radius: 8px; border-left: 4px solid #10b981;">
          <p style="margin: 0; color: #065f46; font-weight: 600;">💡 상담에서 신뢰가 형성되면 전환은 자동입니다.</p>
        </blockquote>
      </div>

      <div style="background: linear-gradient(135deg, #ede9fe 0%, #ddd6fe 100%); padding: 30px; border-radius: 12px; margin: 30px 0; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">
        <h4 style="margin-top: 0; color: #5b21b6; font-size: 1.3em;"><i class="fas fa-star"></i> 전략 ④: '서비스 경험 → 후기 → 추천' 구조</h4>
        
        <p style="color: #6b21a8; font-size: 1.05em; margin-bottom: 20px;">방문요양은 <strong>경험이 바로 다음 고객을 만듭니다.</strong></p>

        <div style="background: white; padding: 25px; border-radius: 8px; margin: 20px 0;">
          <h5 style="color: #7c3aed; margin-top: 0;">✅ 핵심 요소 7가지</h5>
          <ol style="color: #6b21a8; line-height: 2.2; font-size: 1.05em;">
            <li>일지 작성 완성도</li>
            <li>요양보호사 태도/시간 준수</li>
            <li>센터의 빠른 대응</li>
            <li>보호자에게 사진+보고 전송</li>
            <li>2주차 follow-up 전화</li>
            <li>1개월차 서비스 만족도 체크</li>
            <li>자동 후기 유도 시스템</li>
          </ol>
        </div>

        <div style="background: #10b981; color: white; padding: 20px; border-radius: 8px; text-align: center;">
          <p style="font-size: 1.2em; font-weight: 700; margin: 0;">🔄 이 구조가 완성되면:<br><span style="font-size: 1.5em;">재계약률↑ + 부정적 후기↓ + 지역 입소문↑ + 검색 전환율↑</span></p>
        </div>
      </div>

      <h3 style="color: #7c3aed; border-bottom: 3px solid #a78bfa; padding-bottom: 10px; margin-top: 50px;"><i class="fas fa-tasks"></i> 실무 적용 가능한 5단계 실행 프레임워크</h3>

      <div style="background: #f8fafc; padding: 30px; border-radius: 12px; margin: 30px 0; border: 2px solid #cbd5e1;">
        <h4 style="margin-top: 0; color: #1e293b; font-size: 1.3em;">📌 STEP별 체크리스트</h4>
        
        <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #3b82f6;">
          <h5 style="color: #1e40af; margin-top: 0;">STEP 1. 검색 기반 정비</h5>
          <ul style="color: #334155; line-height: 2;">
            <li>✅ 네이버 지도 정보 최적화</li>
            <li>✅ 대표자·센터 사진·프로필 포함</li>
            <li>✅ 최신글 15개 이상 유지</li>
            <li>✅ 등급신청/방문요양/복지용구 카테고리 분리</li>
            <li>✅ 어르신 케어 사진 일부 공개 (익명 처리)</li>
          </ul>
        </div>

        <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #10b981;">
          <h5 style="color: #059669; margin-top: 0;">STEP 2. 비교 우위 확보</h5>
          <ul style="color: #334155; line-height: 2;">
            <li>✅ 경력 강점 강조 (예: 15년 경력)</li>
            <li>✅ 요양보호사 교육·관리 시스템 공개</li>
            <li>✅ 사무실·상담실 사진</li>
            <li>✅ 주간보고 시스템 안내</li>
            <li>✅ 보호자 후기 (실명 일부 캡처)</li>
            <li>✅ 문제 해결 프로세스 안내</li>
          </ul>
        </div>

        <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #f59e0b;">
          <h5 style="color: #d97706; margin-top: 0;">STEP 3. 상담 경험 구축</h5>
          <ul style="color: #334155; line-height: 2;">
            <li>✅ 보호자 감정 공감 스크립트</li>
            <li>✅ 3단계 절차 안내</li>
            <li>✅ 실제 케이스로 신뢰 확보</li>
            <li>✅ '어르신 맞춤 케어 전략' 제시</li>
            <li>✅ 상담 후 체크리스트+메시지 발송</li>
          </ul>
        </div>

        <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #8b5cf6;">
          <h5 style="color: #7c3aed; margin-top: 0;">STEP 4. 서비스 경험 디자인</h5>
          <ul style="color: #334155; line-height: 2;">
            <li>✅ 요양보호사 평가 기준</li>
            <li>✅ 문제 대응 매뉴얼</li>
            <li>✅ 보호자 커뮤니케이션 방식</li>
            <li>✅ 사진/리포트 자동화</li>
            <li>✅ 방문간호/목욕/복지용구 연계 플로우</li>
          </ul>
        </div>

        <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #ec4899;">
          <h5 style="color: #be185d; margin-top: 0;">STEP 5. 후기·입소문 자동 루프</h5>
          <ul style="color: #334155; line-height: 2;">
            <li>✅ 보호자 감동 포인트 설계</li>
            <li>✅ 후기 요청 시점 자동화</li>
            <li>✅ 맘카페 친절 후기 기반 확산</li>
            <li>✅ 카카오채널 상담 DB 확보</li>
            <li>✅ 등급갱신 시 자동 상담 연결</li>
          </ul>
        </div>
      </div>

      <h3 style="color: #dc2626; border-bottom: 3px solid #ef4444; padding-bottom: 10px; margin-top: 50px;"><i class="fas fa-bullhorn"></i> 결론: 전환 설계가 성장을 결정합니다</h3>

      <div style="background: linear-gradient(135deg, #fee2e2 0%, #fecaca 100%); padding: 30px; border-radius: 12px; margin: 30px 0; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">
        <p style="color: #7f1d1d; font-size: 1.1em; line-height: 2; margin-bottom: 20px;">방문요양은 <strong>'신뢰 산업'</strong>입니다.</p>
        
        <div style="background: white; padding: 25px; border-radius: 8px; margin: 20px 0;">
          <p style="color: #991b1b; font-size: 1.05em; line-height: 2; margin: 0;">
            ✅ 신뢰는 <strong>콘텐츠에서 시작</strong>되고<br>
            ✅ <strong>상담에서 강화</strong>되며<br>
            ✅ <strong>서비스 경험에서 완성</strong>되고<br>
            ✅ <strong>후기를 통해 확장</strong>됩니다
          </p>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-top: 30px;">
          <div style="background: #fef2f2; padding: 20px; border-radius: 8px; border: 2px solid #dc2626;">
            <h5 style="color: #991b1b; margin-top: 0; text-align: center;">❌ 전환 설계가 없는 센터</h5>
            <p style="color: #7f1d1d; text-align: center; font-size: 1.05em;">광고비만 소모하고<br>성장하지 못함</p>
          </div>

          <div style="background: #f0fdf4; padding: 20px; border-radius: 8px; border: 2px solid #10b981;">
            <h5 style="color: #065f46; margin-top: 0; text-align: center;">✅ 전환 설계를 갖춘 센터</h5>
            <p style="color: #047857; text-align: center; font-size: 1.05em;">광고 없이도<br>'입소문→검색→상담→재계약'<br>자동 선순환</p>
          </div>
        </div>
      </div>

      <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 40px; border-radius: 12px; text-align: center; margin: 40px 0;">
        <h3 style="margin-top: 0; font-size: 1.8em; color: #ffffff; text-shadow: 2px 2px 4px rgba(0,0,0,0.3); font-weight: 700;">전환율 고민, 이제 끝내세요!</h3>
        <p style="font-size: 1.1em; margin: 20px 0; color: #ffffff; text-shadow: 1px 1px 3px rgba(0,0,0,0.2);">검색부터 계약까지 5단계 고객 여정을 완벽하게 설계하고,<br>전환율을 <strong>3배 이상 높이는 실전 전략</strong>이 궁금하신가요?<br>케어넥 마케팅이 <strong>신뢰 기반 전환 설계</strong>를 도와드립니다.</p>
        <a href="https://nursmarket-a2dzpd9o.manus.space/" target="_blank" style="display: inline-block; background: white; color: #5a67d8; padding: 15px 40px; border-radius: 30px; text-decoration: none; font-weight: 700; font-size: 1.1em; margin-top: 10px; transition: transform 0.2s; box-shadow: 0 4px 6px rgba(0,0,0,0.2);">
          <i class="fas fa-gift"></i> 전환율 무료 진단 받기
        </a>
        <p style="font-size: 0.9em; margin-top: 15px; color: #ffffff; text-shadow: 1px 1px 2px rgba(0,0,0,0.2);">* 상담은 무료이며, 센터별 전환율 분석 및 개선 전략을 제시해드립니다</p>
      </div>

      <blockquote style="background: #fef3c7; border-left: 4px solid #f59e0b; padding: 20px; margin: 30px 0;">
        <strong style="color: #92400e;">💡 마지막 조언:</strong> 전환율은 '운'이 아닙니다. <strong>설계의 결과</strong>입니다. 케어넥 마케팅과 함께 보호자가 진정으로 신뢰하고 선택하는 센터를 만들어가세요.
      </blockquote>
    `
  }))
})

app.get('/column/youtube-shorts-strategy', (c) => {
  return c.html(getColumnPageHTML({
    slug: 'youtube-shorts-strategy',
    id: 2,
    title: '요양원 홍보 영상, 유튜브 쇼츠로 어떻게 만들까요? 바로 찍는 대본 5가지',
    description: '요양원·방문요양센터 홍보 영상을 스마트폰으로 직접 만드는 방법입니다. 바로 찍을 수 있는 30초 유튜브 쇼츠 대본 5가지, 촬영 점검표, 어르신 촬영 동의, 제목 쓰는 법과 효과 확인법을 정리했습니다.',
    category: '유튜브 마케팅',
    date: '2025.10.12',
    modified: '2026.12.24',
    keywords: ['요양원 홍보 영상', '요양원 홍보', '요양원 유튜브', '유튜브 쇼츠 만들기', '유튜브 쇼츠 대본', '방문요양 홍보', '주간보호센터 홍보', '케어넥 마케팅'],
    content: `
<p style="font-size:1.1rem; color:#374151; line-height:1.9; margin-bottom:24px;">
  <strong>"요양원 홍보 영상, 업체에 맡기자니 비용이 부담돼요."</strong><br>
  <strong>"직접 찍어 보고 싶은데 무슨 말을 해야 할지 모르겠어요."</strong><br>
  <strong>"어르신이 계신 곳인데, 촬영해도 되는 건가요?"</strong>
</p>
<p>원장님, 홍보 영상이라고 하면 드론이 날고 음악이 흐르는 영상을 떠올리기 쉽습니다. 솔직하게 말씀드리겠습니다. 부모님을 맡길 곳을 찾는 보호자가 보고 싶은 것은 멋진 장면이 아니라 <strong>"실제로 어떤 곳이고, 누가 돌봐 주는지"</strong>입니다. 그 모습은 스마트폰으로도 충분히 담을 수 있습니다. 이 글에서는 요양원과 방문요양센터가 바로 찍을 수 있는 <strong>30초 대본 5가지</strong>를 드리겠습니다.</p>
<div style="background:#f0fdf4;border-left:4px solid #22c55e;padding:22px 26px;border-radius:12px;margin:28px 0;">
  <p style="font-weight:700;color:#15803d;margin:0 0 10px;">한 줄 답</p>
  <p style="margin:0;color:#14532d;line-height:1.9;">요양원 홍보 영상은 <strong>보호자 질문 하나에 30초로 답하는 세로 영상</strong>부터 시작하세요. 스마트폰으로 찍고, 자막을 크게 넣고, 어르신 대신 <strong>공간과 직원</strong>을 보여 주면 됩니다.</p>
</div>

<!-- 케어넥 강점 박스 -->
<div style="background:linear-gradient(135deg,#eff6ff,#dbeafe);border-left:4px solid #3b82f6;padding:24px 28px;border-radius:12px;margin:32px 0;">
  <p style="font-weight:700;color:#1d4ed8;margin-bottom:12px;">🏆 케어넥 마케팅이 방문요양 홍보에 강한 이유</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:2;">
    <li>✔ <strong>요양보호사 교육원 직접 운영</strong> → 업계 현장을 아는 마케터</li>
    <li>✔ <strong>마케팅 14년 실전 경력</strong> → 검증된 노하우</li>
    <li>✔ <strong>실증 성과</strong>: 오픈 6개월 만에 수급자 70명 돌파, 2호점 확장 실적</li>
  </ul>
</div>
<hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">
<h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">1. 요양원 홍보 영상, 유튜브 쇼츠로 만들어도 될까요?</h2>
<p><strong>처음 시작하는 곳이라면 쇼츠가 부담이 적습니다.</strong> 쇼츠는 세로나 정사각형으로 찍는 짧은 영상으로, 최대 3분까지 올릴 수 있습니다. 하지만 3분을 다 채울 필요는 없습니다. 질문 하나에 답 하나, 30초 안팎이면 충분합니다.</p>
<div style="margin:24px 0;">
<div style="border:1px solid #bbf7d0;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#f0fdf4;">
  <p style="font-weight:700;color:#15803d;margin:0 0 8px;">쇼츠가 잘하는 일</p>
  <ul style="padding-left:18px;margin:0;line-height:2;color:#374151;"><li>시설 분위기와 직원의 말투를 빠르게 보여 주기</li><li>자주 받는 질문에 짧게 답하기</li><li>한 번 찍어 인스타그램 릴스에도 함께 쓰기</li></ul>
</div>
<div style="border:1px solid #fecaca;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#fef2f2;">
  <p style="font-weight:700;color:#b91c1c;margin:0 0 8px;">쇼츠가 못하는 일</p>
  <ul style="padding-left:18px;margin:0;line-height:2;color:#374151;"><li>우리 동네 보호자에게만 골라서 보여 주기</li><li>비용이나 입소 절차를 자세히 설명하기</li><li>설명란과 댓글에 넣은 주소로 바로 보내기 (쇼츠에서는 눌러지지 않습니다)</li></ul>
</div>
</div>
<p>그래서 조회수가 높다고 상담이 바로 늘지는 않습니다. 쇼츠는 <strong>이미 우리 기관을 알게 된 보호자를 안심시키는 영상</strong>으로 쓰는 것이 현실적입니다. 보호자가 검색해서 찾아올 <a href="/column/home-care-naver-place-guide" style="color:#2563eb;font-weight:600;">네이버 플레이스</a>부터 정리한 뒤에 시작하세요.</p>
<hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">
<h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">2. 바로 찍을 수 있는 30초 대본 5가지</h2>
<p>빈칸만 우리 기관에 맞게 바꿔 쓰시면 됩니다. 단, <strong>실제로 하고 있는 내용만</strong> 말해야 합니다.</p>
<div style="margin:24px 0;">
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">🎬 대본 1. 처음 오시면 이렇게 둘러보세요</p>
  <p style="margin:0 0 10px;font-size:0.9rem;color:#6b7280;">요양원·주간보호센터에 맞습니다</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:1.9;color:#374151;"><li><strong>첫 장면 (3초) · 현관</strong><br>"요양원 보러 가시면 어디부터 봐야 할까요?"</li><li><strong>가운데 (20초) · 복도 → 화장실 → 식당</strong><br>"저라면 화장실 손잡이, 침대 옆 호출벨, 오늘 식단표부터 보겠습니다. 저희는 이렇게 되어 있습니다."</li><li><strong>마지막 (5초) · 원장님</strong><br>"○○시 ○○요양원입니다. 오시기 전에 전화 주세요."</li></ul>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">🎬 대본 2. 제가 이 일을 하는 이유</p>
  <p style="margin:0 0 10px;font-size:0.9rem;color:#6b7280;">모든 기관에 맞습니다</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:1.9;color:#374151;"><li><strong>첫 장면 (3초) · 직원 얼굴</strong><br>"요양보호사로 일한 지 ○년 됐습니다."</li><li><strong>가운데 (20초) · 일하는 손과 뒷모습</strong><br>"어르신께 가장 먼저 여쭤보는 건 ○○입니다. 그래야 하루를 편하게 시작하시거든요."</li><li><strong>마지막 (5초) · 직원 얼굴</strong><br>"○○센터 ○○○입니다."</li></ul>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">🎬 대본 3. 첫 방문 날, 이렇게 합니다</p>
  <p style="margin:0 0 10px;font-size:0.9rem;color:#6b7280;">방문요양센터에 맞습니다</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:1.9;color:#374151;"><li><strong>첫 장면 (3초) · 방문 가방</strong><br>"낯선 사람이 집에 온다고 걱정되시죠?"</li><li><strong>가운데 (20초) · 서류와 상담 장면</strong><br>"첫날에는 인사부터 드리고, 어르신이 싫어하시는 것을 먼저 여쭙습니다. 그다음 ○○을 확인합니다."</li><li><strong>마지막 (5초) · 센터 간판</strong><br>"○○구 방문요양, ○○센터입니다."</li></ul>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">🎬 대본 4. 자주 묻는 질문 하나</p>
  <p style="margin:0 0 10px;font-size:0.9rem;color:#6b7280;">모든 기관에 맞습니다</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:1.9;color:#374151;"><li><strong>첫 장면 (3초) · 질문을 자막으로 크게</strong><br>"등급이 없어도 상담받을 수 있나요?"</li><li><strong>가운데 (20초) · 원장님</strong><br>"네, 상담은 가능합니다. 장기요양등급은 국민건강보험공단에 신청하시면 되고, 신청 방법을 알려 드립니다."</li><li><strong>마지막 (5초) · 전화번호 자막</strong><br>"궁금한 점은 편하게 물어보세요."</li></ul>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">🎬 대본 5. 오늘의 준비</p>
  <p style="margin:0 0 10px;font-size:0.9rem;color:#6b7280;">요양원·주간보호센터에 맞습니다</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:1.9;color:#374151;"><li><strong>첫 장면 (3초) · 조리실이나 프로그램실</strong><br>"어르신들 오시기 전, 지금은 아침 ○시입니다."</li><li><strong>가운데 (20초) · 준비하는 손</strong><br>"오늘 점심은 ○○이고, 씹기 불편한 분들 식사는 이렇게 따로 준비합니다."</li><li><strong>마지막 (5초) · 준비가 끝난 공간</strong><br>"오늘도 준비 끝났습니다."</li></ul>
</div>
</div>
<hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">
<h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">3. 스마트폰으로 어떻게 찍어야 하나요?</h2>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">📱 촬영 전 점검표</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:2.1;color:#374151;">
    <li>☐ 스마트폰을 <strong>세로</strong>로 세우고 렌즈를 닦습니다.</li>
    <li>☐ 낮에 <strong>창문을 마주 보고</strong> 찍습니다. 창을 등지면 얼굴이 어두워집니다.</li>
    <li>☐ 말하는 사람과 <strong>가까이</strong> 서서 찍습니다. 멀어지면 목소리가 울립니다.</li>
    <li>☐ 텔레비전, 안내 방송, 음악을 잠시 끕니다.</li>
    <li>☐ 한 장면을 <strong>5초 이상</strong> 움직이지 않고 찍습니다. 자르기가 쉬워집니다.</li>
  </ul>
</div>
<p>말은 대본을 외우기보다 <strong>한 문장씩 끊어서</strong> 찍고 이어 붙이는 편이 자연스럽습니다. 자막은 꼭 넣으세요. 소리를 끄고 보는 분도 있고, 보호자가 부모님께 보여 드리기도 좋습니다. 글자는 크게, 한 화면에 두 줄까지만 넣습니다.</p>
<hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">
<h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">4. 어르신이 나와도 괜찮을까요?</h2>
<p><strong>가능하면 나오지 않게 찍는 것이 가장 안전합니다.</strong> 영상은 사진보다 목소리, 걸음걸이, 방 이름표까지 더 많은 정보가 담깁니다. 한 번 퍼진 영상은 모두 지우기도 어렵습니다.</p>
<div style="margin:24px 0;">
<div style="border:1px solid #fde68a;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#fffbeb;">
  <p style="font-weight:700;color:#b45309;margin:0 0 8px;">꼭 지켜야 할 것</p>
  <ul style="padding-left:18px;margin:0;line-height:2;color:#374151;"><li>어르신이 나온다면 어르신과 보호자에게 <strong>어디에 올리고 언제 내리는지</strong> 설명하고 서면으로 동의받기</li><li>어르신이 촬영을 싫어하시면 보호자가 동의했더라도 찍지 않기</li><li>배경에 지나가는 다른 어르신, 이름표, 투약표, 서류가 찍히지 않았는지 확인하기</li><li>직원에게도 동의받고, 퇴사하면 어떻게 할지 미리 정하기</li></ul>
</div>
<div style="border:1px solid #fecaca;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#fef2f2;">
  <p style="font-weight:700;color:#b91c1c;margin:0 0 8px;">올리지 말아야 할 것</p>
  <ul style="padding-left:18px;margin:0;line-height:2;color:#374151;"><li>어르신의 실수나 증상을 웃음거리로 만든 영상</li><li>어르신을 아이처럼 대하는 말투나 장난</li><li>"본인부담금 할인", "입소하면 선물" 같은 혜택 홍보</li><li>"치매가 좋아집니다"처럼 효과를 장담하는 말</li></ul>
</div>
</div>
<hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">
<h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">5. 영상을 올릴 때 제목과 설명은 어떻게 쓰나요?</h2>
<p>보호자가 어디에 있는 곳인지 알 수 있도록 <strong>지역 이름</strong>을 꼭 넣으세요.</p>
<div style="margin:24px 0;">
<div style="border:1px solid #fecaca;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#fef2f2;">
  <p style="font-weight:700;color:#b91c1c;margin:0 0 8px;">😐 아쉬운 제목</p>
  <p style="margin:0;color:#374151;line-height:1.9;">행복한 우리 요양원의 하루 ♥</p>
</div>
<div style="border:1px solid #bbf7d0;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#f0fdf4;">
  <p style="font-weight:700;color:#15803d;margin:0 0 8px;">😊 좋은 제목</p>
  <p style="margin:0;color:#374151;line-height:1.9;">요양원 보러 가면 꼭 볼 3곳 | ○○시 ○○요양원</p>
</div>
</div>
<p>쇼츠의 설명란과 댓글에 넣은 주소는 눌러도 열리지 않습니다. 그래서 <strong>기관 이름과 전화번호는 영상 끝 자막</strong>에 넣고, 홈페이지나 플레이스 주소는 <strong>채널 프로필</strong>에 걸어 두세요. 완성한 영상은 유튜브에만 두지 말고 블로그 글, <a href="/column/sns-branding-strategy" style="color:#2563eb;font-weight:600;">센터 인스타그램</a>, 상담 문자에도 함께 쓰면 좋습니다.</p>
<hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">
<h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">6. 얼마나 자주 올려야 하고, 효과는 어떻게 확인하나요?</h2>
<p>매일 올릴 필요는 없습니다. <strong>위의 대본 5가지를 먼저 한 편씩 만드는 것</strong>을 첫 목표로 잡으세요. 하루에 두세 편을 몰아 찍고 일주일에 한 편씩 올리면 한 달 남짓 쓸 수 있습니다.</p>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">조회수보다 먼저 볼 것</p>
  <ul style="padding-left:18px;margin:0;line-height:2;color:#374151;"><li>상담할 때 "영상 봤어요"라고 말한 보호자가 있었나요?</li><li>상담 전에 영상을 보내 드렸을 때 방문 약속으로 이어졌나요?</li><li>사람들이 어느 장면에서 영상을 넘겼나요? (유튜브 스튜디오에서 볼 수 있습니다)</li></ul>
</div>
<p>요양원이라면 영상에 담을 이야기를 <a href="/column/nursing-home-promotion-methods" style="color:#2563eb;font-weight:600;">보호자가 망설이는 이유</a>에서 찾아보세요. 다섯 편을 올렸는데도 도움이 되지 않는다면, 영상보다 다른 홍보가 맞는 곳일 수 있습니다. <a href="/column/home-care-promotion-methods" style="color:#2563eb;font-weight:600;">방문요양 홍보방법 8가지 비교</a>에서 예산과 시간에 맞는 방법을 골라 보세요.</p>
<hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">
<h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">마무리: 잘 만든 영상보다 믿을 수 있는 영상이 먼저입니다</h2>
<p>오늘 말씀드린 핵심을 정리하면 이렇습니다.</p>
<ul style="padding-left:20px;line-height:2.4;margin:20px 0;"><li>✅ 요양원 홍보 영상은 <strong>질문 하나, 30초 세로 영상</strong>으로 시작합니다.</li><li>✅ 둘러보기, 직원, 첫 방문, 질문 답변, 하루 준비 <strong>5가지 대본</strong>부터 찍습니다.</li><li>✅ <strong>낮에, 가까이서, 자막을 크게</strong> 넣습니다.</li><li>✅ 어르신 대신 <strong>공간과 직원</strong>을 보여 주고, 나오신다면 서면 동의를 받습니다.</li><li>✅ 제목에는 지역을, 영상 끝에는 <strong>전화번호 자막</strong>을 넣습니다.</li><li>✅ 조회수보다 <strong>"영상 봤어요"라는 말</strong>을 셉니다.</li></ul>
<p>영상을 시작하기 전에 우리 기관의 온라인 정보가 잘 갖춰져 있는지 궁금하시다면 <a href="/diagnosis" style="color:#2563eb;font-weight:600;">3분 온라인 자가진단</a>으로 먼저 확인해 보세요.</p>
<!-- 최종 CTA -->
<div style="background:#ffffff;border:2px solid #2563eb;padding:32px;border-radius:14px;margin:40px 0;text-align:center;color:#1e3a8a;">
  <p style="font-size:1.2rem;font-weight:700;margin-bottom:10px;">홍보 영상, 우리 기관에 필요한지부터 봐 드립니다</p>
  <p style="color:#374151;margin-bottom:24px;">직접 찍어도 될지, 다른 홍보가 먼저일지<br>솔직하게 말씀드리겠습니다.</p>
  <a href="/#contact" style="display:inline-block;background:linear-gradient(135deg,#3182f6,#2563eb);color:#fff;padding:16px 40px;border-radius:10px;font-weight:700;text-decoration:none;font-size:1.05rem;">📋 무료 상담 신청하기 →</a>
  <p style="font-size:0.85rem;color:#6b7280;margin-top:16px;">신청하신다고 꼭 진행하셔야 하는 건 아닙니다. 궁금한 점만 물어보셔도 됩니다.</p>
</div>

<p style="font-size:0.85rem;color:#6b7280;line-height:1.8;">참고: 유튜브 공식 블로그(쇼츠 최대 길이 3분, 2024.10.15 적용), 유튜브 고객센터 "시청자와 링크 공유"(쇼츠 설명·댓글 링크)</p>
    `
  }))
})

app.get('/column/sns-branding-strategy', (c) => {
  return c.html(getColumnPageHTML({
    slug: 'sns-branding-strategy',
    id: 3,
    title: '방문요양 인스타그램 홍보, 무엇을 올려야 할까요? 게시물 아이디어 16가지',
    description: '방문요양센터 인스타그램에 무엇을 올려야 할지 막막한 원장님을 위해 프로필 점검표, 바로 쓰는 게시물 아이디어 16가지, 글쓰기 예시, 어르신 사진 동의, 스레드 활용과 한 달 운영표를 정리했습니다.',
    category: 'SNS 마케팅',
    date: '2025.10.08',
    modified: '2026.12.24',
    keywords: ['방문요양 인스타그램', '방문요양 SNS', '방문요양 홍보', '요양센터 인스타그램', '방문요양 스레드', '인스타그램 게시물 아이디어', '방문요양 마케팅', '케어넥 마케팅'],
    content: `
<p style="font-size:1.1rem; color:#374151; line-height:1.9; margin-bottom:24px;">
  <strong>"인스타그램 계정은 만들었는데, 뭘 올려야 할지 모르겠어요."</strong><br>
  <strong>"어르신 사진을 올려도 괜찮은 건가요?"</strong><br>
  <strong>"요즘은 스레드도 한다던데, 그것까지 해야 하나요?"</strong>
</p>
<p>원장님, 센터 인스타그램을 열어 보면 명절 인사와 구인 공고 몇 개에서 멈춘 경우가 많습니다. 솔직하게 말씀드리겠습니다. <strong>방문요양센터의 인스타그램은 팔로워를 모으는 곳이 아닙니다.</strong> 우리 센터를 알게 된 보호자가 "여기 믿어도 될까?" 하고 들여다보는 곳입니다. 그래서 멋진 사진보다 <strong>어떤 사람들이 어떻게 일하는지</strong>가 보여야 합니다.</p>
<div style="background:#f0fdf4;border-left:4px solid #22c55e;padding:22px 26px;border-radius:12px;margin:28px 0;">
  <p style="font-weight:700;color:#15803d;margin:0 0 10px;">한 줄 답</p>
  <p style="margin:0;color:#14532d;line-height:1.9;">방문요양 인스타그램에는 <strong>일하는 사람, 돌봄 정보, 일하는 과정, 동네 소식</strong> 네 가지를 돌아가며 올리세요. <strong>일주일에 한 번</strong>이면 충분합니다. 스레드는 인스타그램이 자리 잡은 뒤에 더해도 늦지 않습니다.</p>
</div>

<!-- 케어넥 강점 박스 -->
<div style="background:linear-gradient(135deg,#eff6ff,#dbeafe);border-left:4px solid #3b82f6;padding:24px 28px;border-radius:12px;margin:32px 0;">
  <p style="font-weight:700;color:#1d4ed8;margin-bottom:12px;">🏆 케어넥 마케팅이 방문요양 홍보에 강한 이유</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:2;">
    <li>✔ <strong>요양보호사 교육원 직접 운영</strong> → 업계 현장을 아는 마케터</li>
    <li>✔ <strong>마케팅 14년 실전 경력</strong> → 검증된 노하우</li>
    <li>✔ <strong>실증 성과</strong>: 오픈 6개월 만에 수급자 70명 돌파, 2호점 확장 실적</li>
  </ul>
</div>
<hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">
<h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">1. 보호자가 정말 인스타그램을 보나요?</h2>
<p><strong>40대 보호자라면 볼 가능성이 높습니다.</strong> 앱 분석 업체 와이즈앱·리테일이 추정한 2025년 6월 자료를 보면 세대에 따라 많이 쓰는 SNS가 다릅니다.</p>
<div style="margin:24px 0;">
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">40대: 인스타그램이 1위</p>
  <p style="margin:0;color:#374151;line-height:1.9;">사용자 약 637만 명. 1년 전까지 1위였던 네이버 밴드를 앞질렀습니다.</p>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">50대: 네이버 밴드가 1위</p>
  <p style="margin:0;color:#374151;line-height:1.9;">밴드 약 427만 명, 인스타그램 약 285만 명. 인스타그램은 2위입니다.</p>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">60세 이상: 네이버 밴드가 1위</p>
  <p style="margin:0;color:#374151;line-height:1.9;">밴드 약 199만 명, 인스타그램 약 98만 명입니다.</p>
</div>
</div>
<p>다만 많이 쓴다고 해서 <strong>인스타그램에서 방문요양센터를 찾는다는 뜻은 아닙니다.</strong> 급하게 센터가 필요한 보호자는 네이버에서 먼저 검색할 가능성이 높습니다. 그래서 순서는 <a href="/column/home-care-naver-place-guide" style="color:#2563eb;font-weight:600;">네이버 플레이스</a>가 먼저, 인스타그램은 그다음입니다. 어떤 홍보부터 할지 고민되신다면 <a href="/column/home-care-promotion-methods" style="color:#2563eb;font-weight:600;">방문요양 홍보방법 8가지 비교</a>를 먼저 보셔도 좋습니다.</p>
<hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">
<h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">2. 게시물을 올리기 전에 프로필에는 무엇을 채워야 하나요?</h2>
<p>보호자가 가장 먼저 보는 곳은 게시물이 아니라 프로필입니다. 처음 온 사람이 <strong>어느 동네의, 무엇을 하는 곳이고, 어디로 연락하는지</strong> 바로 알 수 있어야 합니다.</p>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">📋 프로필 점검표</p>
  <ul style="list-style:none;padding:0;margin:0;line-height:2.1;color:#374151;">
    <li>☐ <strong>이름</strong>: 센터 이름에 "지역명 + 방문요양"을 함께 적습니다.</li>
    <li>☐ <strong>사진</strong>: 작게 보여도 알아볼 수 있는 간판이나 로고를 씁니다.</li>
    <li>☐ <strong>소개</strong>: 서비스하는 동네와 상담 가능 시간을 적습니다.</li>
    <li>☐ <strong>연락처</strong>: 전화번호를 넣습니다. 프로페셔널 계정으로 바꾸면 연락 버튼을 달 수 있습니다.</li>
    <li>☐ <strong>링크</strong>: 네이버 플레이스나 홈페이지 주소를 연결합니다.</li>
  </ul>
</div>
<div style="border:1px solid #bfdbfe;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#eff6ff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">✏️ 소개 글 예시</p>
  <p style="margin:0;color:#374151;line-height:1.9;">○○구 방문요양 | 행복○○센터<br>○○동·○○동 어르신 댁으로 찾아갑니다<br>등급 신청부터 도와드려요<br>☎ 000-0000-0000 (평일 9~18시)</p>
</div>
<hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">
<h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">3. 방문요양 인스타그램에는 무엇을 올려야 하나요?</h2>
<p>아래 네 가지 주제를 번갈아 올리면 됩니다. 그대로 쓰실 수 있도록 <strong>게시물 아이디어 16가지</strong>로 정리했습니다.</p>
<div style="margin:24px 0;">
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">👩‍⚕️ 일하는 사람 (믿음을 줍니다)</p>
  <ul style="padding-left:18px;margin:0;line-height:2;color:#374151;"><li>원장님이 센터를 연 이유</li><li>사회복지사가 맡고 있는 일 소개</li><li>요양보호사 선생님이 일할 때 꼭 지키는 한 가지</li><li>직원 교육을 받는 날의 모습</li></ul>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">📚 돌봄 정보 (저장하게 만듭니다)</p>
  <ul style="padding-left:18px;margin:0;line-height:2;color:#374151;"><li>장기요양등급은 어떻게 신청하나요?</li><li>방문요양 선생님이 해 드리는 일과 할 수 없는 일</li><li>겨울철 집 안 낙상을 막는 정리법</li><li>부모님 댁에 갔을 때 살펴볼 5가지</li></ul>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">🔎 일하는 과정 (불안을 덜어 줍니다)</p>
  <ul style="padding-left:18px;margin:0;line-height:2;color:#374151;"><li>첫 상담 전화를 하면 이렇게 진행됩니다</li><li>어르신과 요양보호사를 연결할 때 확인하는 것</li><li>첫 방문 날에 하는 일</li><li>선생님이 바뀔 때 이렇게 준비합니다</li></ul>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">🏡 동네 소식 (가깝게 느끼게 합니다)</p>
  <ul style="padding-left:18px;margin:0;line-height:2;color:#374151;"><li>우리 센터가 찾아가는 동네 소개</li><li>센터 찾아오는 길</li><li>동네 어르신을 위한 복지관 프로그램 안내</li><li>명절과 계절 인사</li></ul>
</div>
</div>
<p>실제로 하지 않는 일을 올리면 상담할 때 바로 드러납니다. <strong>우리 센터가 지금 하고 있는 일</strong>만 고르세요. 주제가 더 필요하시면 <a href="/column/home-care-blog-topic-guide" style="color:#2563eb;font-weight:600;">방문요양 블로그 주제 가이드</a>의 질문을 짧게 줄여 써도 좋습니다.</p>
<hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">
<h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">4. 게시물 글은 어떻게 써야 하나요?</h2>
<p>첫 줄이 가장 중요합니다. 인사말 대신 <strong>보호자가 속으로 하던 질문</strong>으로 시작해 보세요.</p>
<div style="margin:24px 0;">
<div style="border:1px solid #fecaca;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#fef2f2;">
  <p style="font-weight:700;color:#b91c1c;margin:0 0 8px;">😐 아쉬운 예</p>
  <p style="margin:0;color:#374151;line-height:1.9;">안녕하세요, 행복○○센터입니다. 오늘도 저희 센터는 어르신을 가족처럼 정성껏 모시고 있습니다. 많은 관심 부탁드립니다.</p>
</div>
<div style="border:1px solid #bbf7d0;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#f0fdf4;">
  <p style="font-weight:700;color:#15803d;margin:0 0 8px;">😊 좋은 예</p>
  <p style="margin:0;color:#374151;line-height:1.9;">"낯선 사람이 집에 오는데, 어머니가 싫어하시면 어떡하죠?"<br><br>첫 상담에서 자주 나올 수 있는 걱정입니다. 저희는 첫 방문 때 사회복지사가 함께 가서 인사를 나누고, 어르신이 불편해하시는 점을 먼저 여쭙습니다.<br><br>○○구에서 방문요양을 알아보고 계신다면 프로필의 번호로 편하게 물어보세요.</p>
</div>
</div>
<p>좋은 예는 <strong>질문 → 우리 센터의 방법 → 연락할 곳</strong> 순서로 되어 있습니다. 방법 부분은 예시일 뿐이니, 반드시 우리 센터가 실제로 하는 방식으로 바꿔 쓰세요. 해시태그는 많이 다는 것보다 #○○구방문요양처럼 지역과 서비스가 드러나는 것 위주로 고르세요.</p>
<hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">
<h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">5. 어르신 사진을 올려도 괜찮을까요?</h2>
<p><strong>동의 없이 올리면 안 됩니다.</strong> 방문요양은 어르신의 집에서 이루어지는 일이라, 얼굴이 나오지 않아도 집 안 모습으로 누구인지 알려질 수 있습니다.</p>
<div style="margin:24px 0;">
<div style="border:1px solid #fde68a;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#fffbeb;">
  <p style="font-weight:700;color:#b45309;margin:0 0 8px;">올리기 전 확인할 것</p>
  <ul style="padding-left:18px;margin:0;line-height:2;color:#374151;"><li>어르신과 보호자에게 <strong>어디에, 어떤 사진을, 언제까지</strong> 올리는지 설명하고 서면으로 동의받기</li><li>언제든 내려 달라고 하실 수 있다고 알려 드리기</li><li>현관 번호, 우편물, 약 봉투, 달력 메모가 찍히지 않았는지 보기</li><li>"치매 3등급 어르신"처럼 건강 상태를 짐작하게 하는 글 빼기</li></ul>
</div>
<div style="border:1px solid #bbf7d0;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#f0fdf4;">
  <p style="font-weight:700;color:#15803d;margin:0 0 8px;">어르신이 나오지 않아도 좋은 사진</p>
  <ul style="padding-left:18px;margin:0;line-height:2;color:#374151;"><li>직원이 서류를 준비하거나 회의하는 모습</li><li>교육 자료, 방문 가방, 센터 상담 공간</li><li>센터 근처 골목과 계절 풍경</li><li>글자를 크게 넣은 안내 카드</li></ul>
</div>
</div>
<p>이용 후기를 올릴 때도 마찬가지입니다. 허락받은 내용만 쓰고, 선물이나 혜택을 주고받은 후기라면 그 사실을 <strong>글의 첫 부분</strong>에 밝혀야 합니다. 본인부담금을 깎아 준다는 글은 후기든 이벤트든 올리지 마세요.</p>
<hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">
<h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">6. 스레드도 함께 해야 하나요?</h2>
<p><strong>처음부터 할 필요는 없습니다.</strong> 스레드는 사진보다 짧은 글과 댓글 대화가 중심인 SNS입니다. 인스타그램 계정으로 바로 시작할 수 있어 준비는 간단하지만, 돌볼 곳이 하나 더 늘어나는 셈입니다.</p>
<div style="margin:24px 0;">
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">인스타그램이 맞는 내용</p>
  <p style="margin:0;color:#374151;line-height:1.9;">직원 소개, 안내 카드, 센터 모습처럼 <strong>남겨 두고 보여 줄 것</strong></p>
</div>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">스레드가 맞는 내용</p>
  <p style="margin:0;color:#374151;line-height:1.9;">현장에서 느낀 짧은 생각, 자주 받는 질문에 대한 답, 다른 사람의 돌봄 고민에 다는 댓글처럼 <strong>이야기를 주고받을 것</strong></p>
</div>
</div>
<p>원장님이 짧은 글을 편하게 쓰시는 편이라면 해 볼 만합니다. 같은 홍보 글을 두 곳에 그대로 붙여 넣을 계획이라면, 인스타그램 하나를 꾸준히 하는 편이 낫습니다. 어느 쪽이든 이용자의 사연을 허락 없이 이야깃거리로 쓰지 않는 것이 기본입니다.</p>
<hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">
<h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">7. 혼자서도 꾸준히 올리려면 어떻게 하나요?</h2>
<p>매번 무엇을 올릴지 고민하면 금방 지칩니다. <strong>한 달에 4개, 주제를 미리 정해 두세요.</strong></p>
<div style="border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin:0 0 14px;background:#ffffff;">
  <p style="font-weight:700;color:#1d4ed8;margin:0 0 8px;">🗓️ 한 달 운영 예시</p>
  <ul style="padding-left:18px;margin:0;line-height:2;color:#374151;"><li><strong>1주</strong>: 돌봄 정보 카드</li><li><strong>2주</strong>: 일하는 사람 소개</li><li><strong>3주</strong>: 일하는 과정</li><li><strong>4주</strong>: 동네 소식이나 계절 인사</li></ul>
</div>
<p>한 달에 한 번 날을 잡아 사진과 글 4개를 미리 준비해 두면 훨씬 수월합니다. 효과는 "좋아요" 수보다 <strong>프로필을 본 사람 수, 연락 버튼을 누른 수, 문의 때 "인스타그램 봤어요"라고 말한 분</strong>으로 확인하세요. 세 달쯤 해 보고 도움이 되지 않는다면, 그 시간을 플레이스나 블로그에 쓰는 것도 좋은 결정입니다.</p>
<hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">
<h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">마무리: 인스타그램은 센터의 분위기를 미리 보여 주는 곳입니다</h2>
<p>오늘 말씀드린 핵심을 정리하면 이렇습니다.</p>
<ul style="padding-left:20px;line-height:2.4;margin:20px 0;"><li>✅ 인스타그램은 <strong>네이버 플레이스를 정리한 뒤</strong>에 시작합니다.</li><li>✅ 프로필에는 <strong>지역, 하는 일, 연락처</strong>가 바로 보여야 합니다.</li><li>✅ <strong>사람, 정보, 과정, 동네</strong> 네 가지를 일주일에 한 번 돌아가며 올립니다.</li><li>✅ 첫 줄은 인사말 대신 <strong>보호자의 질문</strong>으로 시작합니다.</li><li>✅ 어르신 사진은 <strong>서면 동의</strong>를 받고, 집 안 정보가 보이지 않게 합니다.</li><li>✅ 스레드는 <strong>짧은 글이 편한 원장님</strong>만 더해도 됩니다.</li></ul>
<p>우리 센터가 온라인에서 지금 어떻게 보이는지 궁금하시다면 <a href="/diagnosis" style="color:#2563eb;font-weight:600;">3분 온라인 자가진단</a>으로 먼저 확인해 보세요.</p>
<!-- 최종 CTA -->
<div style="background:#ffffff;border:2px solid #2563eb;padding:32px;border-radius:14px;margin:40px 0;text-align:center;color:#1e3a8a;">
  <p style="font-size:1.2rem;font-weight:700;margin-bottom:10px;">인스타그램, 우리 센터에 필요한지부터 봐 드립니다</p>
  <p style="color:#374151;margin-bottom:24px;">지금 해야 할지, 나중에 해도 될지<br>솔직하게 말씀드리겠습니다.</p>
  <a href="/#contact" style="display:inline-block;background:linear-gradient(135deg,#3182f6,#2563eb);color:#fff;padding:16px 40px;border-radius:10px;font-weight:700;text-decoration:none;font-size:1.05rem;">📋 무료 상담 신청하기 →</a>
  <p style="font-size:0.85rem;color:#6b7280;margin-top:16px;">신청하신다고 꼭 진행하셔야 하는 건 아닙니다. 궁금한 점만 물어보셔도 됩니다.</p>
</div>

<p style="font-size:0.85rem;color:#6b7280;line-height:1.8;">자료: 와이즈앱·리테일 "2025년 6월 세대별 SNS 앱 사용 현황"(패널 조사를 바탕으로 한 추정치, 아이뉴스24 2025.7.9 보도)</p>
    `
  }))
})

app.get('/column/2026-industry-trends', (c) => {
  return c.html(getColumnPageHTML({
    slug: '2026-industry-trends',
    id: 4,
    title: '2026년 실버산업 마케팅 트렌드',
    description: '2026년 실버산업 마케팅의 미래를 전망합니다. 베이비붐 세대의 실버 진입과 MZ세대 보호자의 영향력 확대로 인한 새로운 마케팅 패러다임을 분석합니다.',
    category: '업계 트렌드',
    date: '2025.10.05',
    keywords: ['실버산업 트렌드', '2026년 마케팅', '베이비붐 세대', '디지털 실버', '개인화 마케팅'],
    content: `
      <h3>2026년, 실버산업 마케팅의 대전환점</h3>
      <p>2026년은 실버산업 마케팅에 있어 중대한 전환점이 될 것으로 예상됩니다. 베이비붐 세대의 본격적인 실버 진입과 MZ세대 보호자의 영향력 확대가 맞물려 완전히 새로운 마케팅 패러다임이 요구됩니다.</p>

      <h3>주요 트렌드 전망</h3>

      <h4>1. 디지털 네이티브 실버 세대</h4>
      <p>2026년 실버층은 이전 세대와 달리 디지털에 익숙한 세대입니다. 스마트폰을 능숙하게 사용하며, 온라인으로 정보를 수집하고 의사결정을 내립니다.</p>
      
      <ul>
          <li>모바일 최적화된 마케팅 필수</li>
          <li>동영상 콘텐츠 선호도 증가</li>
          <li>온라인 후기와 평점의 중요성 확대</li>
      </ul>

      <h4>2. 개인화(Personalization) 마케팅</h4>
      <p>획일적인 마케팅에서 벗어나 개인의 상황과 필요에 맞춘 맞춤형 마케팅이 핵심이 될 것입니다.</p>

      <ul>
          <li>AI 기반 개인 맞춤 서비스 추천</li>
          <li>라이프스타일별 차별화된 메시지</li>
          <li>개인 건강 데이터 기반 서비스 제안</li>
      </ul>

      <h4>3. 투명성과 신뢰성 강화</h4>
      <p>MZ세대 보호자들은 투명한 정보 공개와 진정성 있는 소통을 중시합니다.</p>

      <ul>
          <li>실시간 시설 현황 공개</li>
          <li>직원 교육 현황 및 자격 공개</li>
          <li>서비스 품질 데이터 투명 공개</li>
      </ul>

      <h3>새로운 마케팅 채널</h3>

      <h4>메타버스 활용</h4>
      <p>가상현실을 통한 시설 투어와 서비스 체험이 새로운 마케팅 도구로 부상할 것입니다.</p>

      <h4>라이브 커머스</h4>
      <p>실시간 방송을 통한 상담과 Q&A가 활성화될 전망입니다.</p>

      <h4>팟캐스트와 오디오 콘텐츠</h4>
      <p>전문성을 바탕으로 한 오디오 콘텐츠가 브랜드 신뢰도 구축에 중요한 역할을 할 것입니다.</p>

      <h3>데이터 기반 마케팅</h3>
      <p>2026년에는 더욱 정교한 데이터 분석을 통한 마케팅 최적화가 필수가 될 것입니다.</p>

      <ul>
          <li>고객 여정(Customer Journey) 분석</li>
          <li>예측 분석을 통한 선제적 마케팅</li>
          <li>ROI 측정 고도화</li>
      </ul>

      <h3>준비해야 할 것들</h3>

      <h4>기술 인프라 구축</h4>
      <p>새로운 트렌드에 대응하기 위한 기술적 기반을 미리 준비해야 합니다.</p>

      <h4>인재 확보 및 교육</h4>
      <p>디지털 마케팅 전문가와 데이터 분석 전문가의 확보가 경쟁력을 좌우할 것입니다.</p>

      <h4>고객 중심 사고로의 전환</h4>
      <p>공급자 중심에서 고객 중심으로의 근본적인 사고 전환이 필요합니다.</p>

      <blockquote>
          "2026년 실버산업 마케팅은 기술과 인간 중심 사고가 조화를 이루는 새로운 시대가 될 것입니다. 지금부터 준비하는 기업만이 미래 시장을 선도할 수 있을 것입니다."
      </blockquote>
    `
  }))
})

app.get('/column/three-sectors-comparison', (c) => {
  return c.html(getColumnPageHTML({
    slug: 'three-sectors-comparison',
    id: 5,
    title: '요양보호사교육원 vs 방문요양 vs 요양원',
    description: '실버산업 3개 주요 분야(요양보호사교육원, 방문요양, 요양원)의 차별화된 마케팅 전략 비교 분석. 각 분야별 특성에 맞는 효과적인 마케팅 접근법을 제시합니다.',
    category: '마케팅 전략',
    date: '2025.09.28',
    keywords: ['실버산업 마케팅', '요양보호사교육원', '방문요양 마케팅', '요양원 홍보', '차별화 전략'],
    content: `
      <h3>실버산업 3개 분야의 마케팅 전략 비교</h3>
      <p>같은 실버산업이라도 요양보호사교육원, 방문요양, 요양원은 각각 다른 고객층과 서비스 특성을 가지고 있어 차별화된 마케팅 접근이 필요합니다.</p>

      <h3>요양보호사교육원 마케팅</h3>

      <h4>주요 타겟층</h4>
      <ul>
          <li>경력 단절 여성 (40-50대)</li>
          <li>은퇴 후 재취업 준비자</li>
          <li>안정적 일자리를 원하는 구직자</li>
      </ul>

      <h4>핵심 메시지</h4>
      <p><strong>"안정적인 미래, 보람있는 직업"</strong></p>
      <ul>
          <li>고령화 시대의 유망 직종</li>
          <li>국가 자격증의 안정성</li>
          <li>높은 취업률과 지속 가능성</li>
      </ul>

      <h4>효과적인 마케팅 채널</h4>
      <ul>
          <li>지역 맘카페, 커뮤니티</li>
          <li>구인구직 사이트 연계</li>
          <li>기존 수강생 추천 시스템</li>
          <li>무료 설명회 및 체험 과정</li>
      </ul>

      <h3>방문요양 마케팅</h3>

      <h4>주요 타겟층</h4>
      <ul>
          <li>집에서 돌봄받고 싶은 어르신</li>
          <li>시설 입소를 원하지 않는 가족</li>
          <li>경증~중등도 거동불편 어르신</li>
      </ul>

      <h4>핵심 메시지</h4>
      <p><strong>"집이 최고의 요양원"</strong></p>
      <ul>
          <li>익숙한 환경에서의 안전한 돌봄</li>
          <li>1:1 맞춤 서비스</li>
          <li>가족과의 지속적인 유대감</li>
      </ul>

      <h4>효과적인 마케팅 채널</h4>
      <ul>
          <li>지역 병원, 보건소 연계</li>
          <li>동사무소, 주민센터 홍보</li>
          <li>지역 네이버 카페 활동</li>
          <li>기존 이용자 소개 시스템</li>
      </ul>

      <h3>요양원 마케팅</h3>

      <h4>주요 타겟층</h4>
      <ul>
          <li>중증도 이상의 거동불편 어르신</li>
          <li>24시간 전문 케어가 필요한 경우</li>
          <li>집에서의 돌봄이 어려운 가족</li>
      </ul>

      <h4>핵심 메시지</h4>
      <p><strong>"전문적이고 안전한 24시간 케어"</strong></p>
      <ul>
          <li>전문 의료진과 간병 시스템</li>
          <li>24시간 응급상황 대응</li>
          <li>체계적인 건강 관리 프로그램</li>
      </ul>

      <h4>효과적인 마케팅 채널</h4>
      <ul>
          <li>병원 사회복지사 네트워크</li>
          <li>온라인 후기 및 평점 관리</li>
          <li>시설 투어 및 체험 프로그램</li>
          <li>의료진 전문성 어필</li>
      </ul>

      <h3>공통 성공 요소</h3>

      <h4>신뢰성 구축</h4>
      <p>모든 분야에서 가장 중요한 것은 신뢰성입니다. 투명한 정보 공개와 진정성 있는 소통이 필수입니다.</p>

      <h4>지역 밀착형 마케팅</h4>
      <p>실버산업은 지역성이 강한 분야입니다. 지역 특성과 문화를 이해한 마케팅이 효과적입니다.</p>

      <h4>구전 마케팅</h4>
      <p>실버산업에서는 구전의 힘이 매우 강합니다. 기존 고객의 만족도가 곧 최고의 마케팅 도구입니다.</p>

      <h3>차별화 포인트 요약</h3>
      
      <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
          <thead>
              <tr style="background: #f8fafc;">
                  <th style="border: 1px solid #e2e8f0; padding: 12px;">구분</th>
                  <th style="border: 1px solid #e2e8f0; padding: 12px;">요양보호사교육원</th>
                  <th style="border: 1px solid #e2e8f0; padding: 12px;">방문요양</th>
                  <th style="border: 1px solid #e2e8f0; padding: 12px;">요양원</th>
              </tr>
          </thead>
          <tbody>
              <tr>
                  <td style="border: 1px solid #e2e8f0; padding: 12px; font-weight: 600;">핵심 키워드</td>
                  <td style="border: 1px solid #e2e8f0; padding: 12px;">자격증, 취업, 안정성</td>
                  <td style="border: 1px solid #e2e8f0; padding: 12px;">집, 1:1 케어, 편안함</td>
                  <td style="border: 1px solid #e2e8f0; padding: 12px;">전문성, 24시간, 안전</td>
              </tr>
              <tr>
                  <td style="border: 1px solid #e2e8f0; padding: 12px; font-weight: 600;">주요 채널</td>
                  <td style="border: 1px solid #e2e8f0; padding: 12px;">커뮤니티, 구인사이트</td>
                  <td style="border: 1px solid #e2e8f0; padding: 12px;">지역 네트워크</td>
                  <td style="border: 1px solid #e2e8f0; padding: 12px;">의료기관 연계</td>
              </tr>
              <tr>
                  <td style="border: 1px solid #e2e8f0; padding: 12px; font-weight: 600;">결정 요인</td>
                  <td style="border: 1px solid #e2e8f0; padding: 12px;">교육 품질, 취업률</td>
                  <td style="border: 1px solid #e2e8f0; padding: 12px;">요양사 실력, 신뢰도</td>
                  <td style="border: 1px solid #e2e8f0; padding: 12px;">시설, 의료진, 위치</td>
              </tr>
          </tbody>
      </table>

      <blockquote>
          "각 분야의 특성을 정확히 이해하고 그에 맞는 차별화된 마케팅 전략을 구사하는 것이 성공의 열쇠입니다. 획일적인 접근보다는 세분화된 전략이 훨씬 효과적입니다."
      </blockquote>
    `
  }))
})

app.get('/column/small-city-success-case', (c) => {
  return c.html(getColumnPageHTML({
    slug: 'small-city-success-case',
    id: 6,
    title: '지방 소도시 요양원이 6개월 만에 대기자 명단을 만든 비결',
    description: '지방 소도시 요양원의 놀라운 성공 사례. 불과 6개월 만에 입소율 60%에서 100% 달성하고 대기자 명단까지 만든 실제 전략과 노하우를 상세히 공개합니다.',
    category: '케이스 스터디',
    date: '2025.07.20',
    keywords: ['지방 소도시 마케팅', '요양원 성공사례', '대기자 명단', '지역 밀착 전략', '입소율 향상'],
    content: `
      <h3>기적 같은 성공 스토리의 시작</h3>
      <p>인구 3만 명의 지방 소도시 ○○시에 위치한 한 요양원이 불과 6개월 만에 대기자 명단을 만들어낸 놀라운 사례를 소개합니다. 이 요양원은 개원 초기 60%에 머물던 입소율을 100% 달성하고, 현재는 20여 명의 대기자까지 생긴 상황입니다.</p>

      <h3>초기 상황 분석</h3>

      <h4>도전 과제</h4>
      <ul>
          <li>지방 소도시의 한정된 고객층</li>
          <li>기존 경쟁 요양원 3곳의 견고한 시장 점유</li>
          <li>신생 시설로서의 브랜드 인지도 부족</li>
          <li>제한적인 마케팅 예산</li>
      </ul>

      <h4>시설 현황</h4>
      <ul>
          <li>정원 50명 규모의 중형 요양원</li>
          <li>신축 건물로 시설은 우수</li>
          <li>원장 및 직원들의 높은 전문성</li>
          <li>하지만 인지도와 신뢰도 부족</li>
      </ul>

      <h3>6개월 성공 전략</h3>

      <h4>1단계: 지역 밀착 신뢰 구축 (1-2개월)</h4>
      
      <p><strong>보건소 및 의료기관 네트워킹</strong></p>
      <ul>
          <li>지역 보건소와의 협력 관계 구축</li>
          <li>인근 병원 사회복지사와의 지속적 소통</li>
          <li>의료진 정기 방문 및 건강 강좌 진행</li>
      </ul>

      <p><strong>투명성 강화</strong></p>
      <ul>
          <li>시설 개방의 날 운영 (매주 토요일)</li>
          <li>식단표와 프로그램 실시간 공개</li>
          <li>직원 교육 현황 및 자격 투명 공개</li>
      </ul>

      <h4>2단계: 온라인 입소문 확산 (2-3개월)</h4>
      
      <p><strong>지역 맘카페 활동</strong></p>
      <ul>
          <li>유용한 요양 정보 정기 제공</li>
          <li>궁금증 해결 및 상담 서비스</li>
          <li>과도한 홍보 금지, 도움 중심 활동</li>
      </ul>

      <p><strong>네이버 블로그 최적화</strong></p>
      <ul>
          <li>"○○시 요양원" 키워드 1페이지 진입</li>
          <li>실제 이용 후기 중심 콘텐츠</li>
          <li>시설 일상과 어르신들 모습 공유</li>
      </ul>

      <h4>3단계: 차별화 서비스 강화 (3-4개월)</h4>
      
      <p><strong>개인 맞춤 케어 시스템</strong></p>
      <ul>
          <li>입소 전 1:1 상담 및 개인별 케어 플랜 수립</li>
          <li>가족과의 소통 강화 (주 2회 안부 연락)</li>
          <li>개인 취향을 고려한 식단 및 프로그램</li>
      </ul>

      <p><strong>특별 프로그램 운영</strong></p>
      <ul>
          <li>지역 초등학교와 연계한 세대 교감 프로그램</li>
          <li>원예 치료 및 동물 치료 도입</li>
          <li>가족 참여 행사 정기 개최</li>
      </ul>

      <h4>4단계: 입소문 확산 및 브랜드 확립 (5-6개월)</h4>
      
      <p><strong>이용 가족 만족도 극대화</strong></p>
      <ul>
          <li>정기 만족도 조사 및 즉시 개선</li>
          <li>가족 소통 앱 도입으로 실시간 소통</li>
          <li>특별한 날 이벤트 (생일, 기념일 등)</li>
      </ul>

      <p><strong>자연스러운 추천 시스템</strong></p>
      <ul>
          <li>만족한 가족의 자발적 추천 유도</li>
          <li>지역 커뮤니티에서의 긍정적 입소문</li>
          <li>의료진들 사이에서의 신뢰도 상승</li>
      </ul>

      <h3>핵심 성공 요인</h3>

      <h4>진정성과 투명성</h4>
      <p>과장된 광고보다는 진솔한 모습을 보여주며 신뢰를 쌓아갔습니다. 시설의 장점뿐만 아니라 개선점도 솔직하게 공유했습니다.</p>

      <h4>지역 특성 이해</h4>
      <p>소도시의 강한 인적 네트워크를 활용하여 한 명 한 명이 홍보대사가 되도록 만들었습니다.</p>

      <h4>차별화된 서비스</h4>
      <p>단순한 요양 서비스를 넘어서 감동을 주는 서비스로 차별화를 이루었습니다.</p>

      <h4>지속적인 개선</h4>
      <p>이용 가족의 피드백을 즉시 반영하여 서비스를 지속적으로 개선해 나갔습니다.</p>

      <h3>구체적인 성과 지표</h3>
      
      <ul>
          <li><strong>입소율:</strong> 60% → 100% (6개월)</li>
          <li><strong>대기자:</strong> 0명 → 23명</li>
          <li><strong>온라인 평점:</strong> 3.2점 → 4.8점</li>
          <li><strong>추천율:</strong> 15% → 89%</li>
          <li><strong>직원 만족도:</strong> 70% → 95%</li>
      </ul>

      <h3>지방 소도시 성공 전략의 핵심</h3>

      <blockquote>
          "지방 소도시에서는 '관계'가 마케팅의 전부입니다. 기술이나 광고보다는 사람과 사람 사이의 신뢰가 가장 강력한 마케팅 도구였습니다. 한 명의 만족한 가족이 열 명의 고객을 만들어내는 것이 지방의 힘입니다."
      </blockquote>

      <p>이 사례는 지방 소도시에서도 충분히 성공할 수 있다는 것을 보여줍니다. 핵심은 지역 특성을 이해하고, 진정성 있는 서비스로 신뢰를 쌓아가는 것입니다.</p>
    `
  }))
})

// 새 칼럼: 방문요양 홍보, 전단지 1,000장보다 효과적인 '이것'의 비밀
app.get('/column/flyer-vs-online-marketing', (c) => {
  return c.html(getColumnPageHTML({
    slug: 'flyer-vs-online-marketing',
    id: 12,
    title: "방문요양 홍보, 전단지 1,000장보다 효과적인 '이것'의 비밀",
    description: '전단지 홍보의 한계를 넘어, 60대 어르신과 4060 자녀 세대를 모두 사로잡는 온라인 마케팅 전략. 케어넥 마케팅이 공개하는 신뢰 기반 설득 시스템의 비밀.',
    category: '온라인 마케팅',
    date: '2026.01.09',
    keywords: ['방문요양 홍보', '온라인 마케팅', '시니어 마케팅', '60대 스마트폰', '4060 자녀세대', '네이버 검색', '구글 SEO', '케어넥 마케팅', '전단지 홍보', '신뢰 마케팅', '실버산업 마케팅', '방문요양센터 홍보'],
    content: `
      <div class="column-intro">
        <p><strong>"전단지 1,000장 뿌려도 전화 한 통 없어요."</strong></p>
        <p><strong>"온라인 홍보를 해야 한다는데, 어르신들이 인터넷을 보실까요?"</strong></p>
        <p>방문요양센터를 운영하시는 대표님이라면 이런 고민, 한 번쯤 해보셨을 겁니다. 실제로 많은 센터가 여전히 전단지, 현수막, 지역 신문 광고에 의존하고 있습니다. 하지만 세상은 이미 바뀌었습니다.</p>
        <p>오늘은 <strong>전단지 1,000장보다 효과적인 '온라인 마케팅'의 비밀</strong>을 케어넥 마케팅의 실전 노하우와 함께 공개합니다.</p>
      </div>

      <h3>1. 온라인 마케팅, 이제는 '생존'의 문제입니다</h3>
      
      <p>코로나19 이후, 비대면 상담이 일상이 되었습니다. 방문요양 서비스를 찾는 고객들도 이제는 <strong>먼저 온라인에서 검색</strong>하고, 정보를 수집한 뒤 연락합니다.</p>
      
      <h4>💡 데이터로 보는 변화</h4>
      <ul>
        <li>60대 스마트폰 보급률: <strong>95% 이상</strong> (2025년 기준)</li>
        <li>60대의 네이버/카카오 일일 사용 시간: <strong>평균 2시간 이상</strong></li>
        <li>요양서비스 관련 검색량: <strong>매년 15% 이상 증가</strong></li>
      </ul>
      
      <p>더 이상 "어르신들은 인터넷을 안 보신다"는 말은 통하지 않습니다. <strong>온라인에서 존재감이 없으면, 애초에 선택지에도 들어가지 못합니다.</strong></p>

      <h3>2. 60대의 스마트폰 사용, 당신의 예상보다 훨씬 높습니다</h3>
      
      <p>많은 분들이 놀라시지만, 오늘날 60대는 <strong>디지털에 매우 익숙한 세대</strong>입니다.</p>
      
      <h4>📱 60대의 온라인 행동 패턴</h4>
      <ul>
        <li><strong>카카오톡</strong>으로 가족, 친구와 매일 소통</li>
        <li><strong>네이버</strong>에서 건강 정보, 지역 정보 검색</li>
        <li><strong>유튜브</strong>로 뉴스, 건강 콘텐츠 시청</li>
        <li><strong>카페/커뮤니티</strong>에서 후기 확인 및 정보 교환</li>
      </ul>
      
      <p>즉, 방문요양 서비스를 직접 받으실 어르신 본인도 온라인에서 정보를 찾고 계십니다. <strong>"내 지역 방문요양"</strong>을 검색했을 때, 당신의 센터가 보이지 않는다면?</p>
      
      <blockquote>
        "검색해도 안 나오는 센터는 없는 센터와 같습니다."
      </blockquote>

      <h3>3. 진짜 의사결정자는 '4060 자녀 세대'입니다</h3>
      
      <p>방문요양 서비스의 실제 의사결정 구조를 이해해야 합니다.</p>
      
      <h4>🎯 의사결정 과정</h4>
      <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
        <thead>
          <tr style="background: #f8fafc;">
            <th style="border: 1px solid #e2e8f0; padding: 12px; text-align: left;">단계</th>
            <th style="border: 1px solid #e2e8f0; padding: 12px; text-align: left;">주체</th>
            <th style="border: 1px solid #e2e8f0; padding: 12px; text-align: left;">행동</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style="border: 1px solid #e2e8f0; padding: 12px;">1단계</td>
            <td style="border: 1px solid #e2e8f0; padding: 12px;">4060 자녀</td>
            <td style="border: 1px solid #e2e8f0; padding: 12px;"><strong>온라인 검색</strong>으로 센터 후보 선정</td>
          </tr>
          <tr>
            <td style="border: 1px solid #e2e8f0; padding: 12px;">2단계</td>
            <td style="border: 1px solid #e2e8f0; padding: 12px;">4060 자녀</td>
            <td style="border: 1px solid #e2e8f0; padding: 12px;">블로그, 후기, 홈페이지 <strong>신뢰도 검증</strong></td>
          </tr>
          <tr>
            <td style="border: 1px solid #e2e8f0; padding: 12px;">3단계</td>
            <td style="border: 1px solid #e2e8f0; padding: 12px;">4060 자녀</td>
            <td style="border: 1px solid #e2e8f0; padding: 12px;">부모님께 <strong>추천 및 설명</strong></td>
          </tr>
          <tr>
            <td style="border: 1px solid #e2e8f0; padding: 12px;">4단계</td>
            <td style="border: 1px solid #e2e8f0; padding: 12px;">어르신 + 자녀</td>
            <td style="border: 1px solid #e2e8f0; padding: 12px;"><strong>함께 상담</strong> 후 최종 결정</td>
          </tr>
        </tbody>
      </table>
      
      <p><strong>4060 자녀 세대</strong>는 부모님의 케어를 책임지는 핵심 의사결정자입니다. 이들은 100% 온라인에서 정보를 수집합니다. 전단지는 이들에게 도달할 방법이 없습니다.</p>

      <h3>4. '온라인 인테리어'가 신뢰를 만듭니다</h3>
      
      <p>고객이 처음 방문하는 곳은 센터가 아닙니다. <strong>당신의 블로그, 홈페이지, 네이버 플레이스</strong>입니다.</p>
      
      <h4>🏠 온라인 인테리어의 핵심 요소</h4>
      
      <p><strong>① 네이버 블로그</strong></p>
      <ul>
        <li>센터 일상, 프로그램 소개, 요양 정보 콘텐츠</li>
        <li>"OO지역 방문요양" 키워드 상위 노출</li>
        <li>진정성 있는 글로 신뢰 구축</li>
      </ul>
      
      <p><strong>② 네이버 플레이스</strong></p>
      <ul>
        <li>정확한 위치, 운영시간, 연락처 정보</li>
        <li>실제 이용 후기 관리</li>
        <li>대표 사진으로 센터 분위기 전달</li>
      </ul>
      
      <p><strong>③ 홈페이지 또는 랜딩페이지</strong></p>
      <ul>
        <li>서비스 내용과 차별점 명확히 전달</li>
        <li>상담 신청 폼으로 즉시 전환 유도</li>
        <li>대표님/직원 소개로 인간미 어필</li>
      </ul>
      
      <blockquote>
        "온라인에서의 첫인상이 곧 센터의 첫인상입니다."
      </blockquote>

      <h3>5. 신뢰를 주는 '설득 구조'를 설계하세요</h3>
      
      <p>단순히 온라인에 존재하는 것만으로는 부족합니다. <strong>고객의 불안을 해소하고 신뢰를 주는 콘텐츠 구조</strong>가 필요합니다.</p>
      
      <h4>✅ 불안 제거형 콘텐츠 4가지 영역</h4>
      
      <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
        <thead>
          <tr style="background: #f8fafc;">
            <th style="border: 1px solid #e2e8f0; padding: 12px;">불안 영역</th>
            <th style="border: 1px solid #e2e8f0; padding: 12px;">해결 콘텐츠</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style="border: 1px solid #e2e8f0; padding: 12px;"><strong>등급신청</strong></td>
            <td style="border: 1px solid #e2e8f0; padding: 12px;">"등급신청, 저희가 처음부터 끝까지 도와드립니다"</td>
          </tr>
          <tr>
            <td style="border: 1px solid #e2e8f0; padding: 12px;"><strong>요양보호사 케어</strong></td>
            <td style="border: 1px solid #e2e8f0; padding: 12px;">"OO센터 요양보호사님들은 이렇게 달라요"</td>
          </tr>
          <tr>
            <td style="border: 1px solid #e2e8f0; padding: 12px;"><strong>센터 관리체계</strong></td>
            <td style="border: 1px solid #e2e8f0; padding: 12px;">"매주 어르신 상태 리포트를 보내드립니다"</td>
          </tr>
          <tr>
            <td style="border: 1px solid #e2e8f0; padding: 12px;"><strong>보호자 마음 케어</strong></td>
            <td style="border: 1px solid #e2e8f0; padding: 12px;">"부모님 맡기는 마음, 저희가 압니다"</td>
          </tr>
        </tbody>
      </table>
      
      <h4>📞 상담 경험 설계 공식</h4>
      <ol>
        <li><strong>불안 공감</strong>: "처음이시라 걱정되시죠? 저희가 도와드릴게요."</li>
        <li><strong>절차 간단화</strong>: "복잡한 서류는 저희가 다 준비해드립니다."</li>
        <li><strong>사례 제시</strong>: "비슷한 상황의 어르신이 이렇게 좋아지셨어요."</li>
        <li><strong>맞춤 안내</strong>: "어르신 상황에 맞는 서비스를 제안드릴게요."</li>
        <li><strong>관리체계 소개</strong>: "정기적으로 상태를 공유해드립니다."</li>
        <li><strong>Follow-up</strong>: "상담 후에도 궁금하신 점 언제든 연락주세요."</li>
      </ol>

      <h3>6. 케어넥 마케팅 솔루션: 3가지 핵심 전략</h3>
      
      <p>케어넥 마케팅은 실버산업 전문 마케팅 대행업체로서, 50여 개 센터의 성공을 이끌어왔습니다.</p>
      
      <h4>🎯 전략 ① 타깃 정밀 분석</h4>
      <ul>
        <li>어르신(직접 수요자)과 자녀(의사결정자) 모두를 타깃팅</li>
        <li>지역별 검색 패턴과 경쟁 상황 분석</li>
        <li>최적의 키워드 조합 도출</li>
      </ul>
      
      <h4>🏠 전략 ② 신뢰 인테리어 구축</h4>
      <ul>
        <li>네이버 블로그 최적화 및 상위 노출 전략</li>
        <li>네이버 플레이스 관리 및 후기 관리</li>
        <li>전환율 높은 랜딩페이지 제작</li>
      </ul>
      
      <h4>🔄 전략 ③ 설득 시스템 구축</h4>
      <ul>
        <li>상담 전환율을 높이는 콘텐츠 설계</li>
        <li>서비스 경험 → 후기 → 추천의 선순환 구조</li>
        <li>지속적인 성과 분석 및 최적화</li>
      </ul>

      <h3>7. 실행 프레임워크: 5단계 체크리스트</h3>
      
      <h4>📋 STEP 1: 현황 진단 (1주차)</h4>
      <ul>
        <li>☐ 현재 온라인 존재감 점검 (검색 시 노출 여부)</li>
        <li>☐ 경쟁 센터 온라인 현황 분석</li>
        <li>☐ 타깃 고객 정의 (어르신 연령대, 자녀 세대 특성)</li>
      </ul>
      
      <h4>📋 STEP 2: 기반 구축 (2-3주차)</h4>
      <ul>
        <li>☐ 네이버 블로그 개설 및 기본 세팅</li>
        <li>☐ 네이버 플레이스 등록 및 정보 최적화</li>
        <li>☐ 기본 콘텐츠 10개 제작 (센터 소개, 서비스, FAQ 등)</li>
      </ul>
      
      <h4>📋 STEP 3: 콘텐츠 확장 (4-6주차)</h4>
      <ul>
        <li>☐ 주 2회 이상 블로그 포스팅</li>
        <li>☐ 불안 해소 콘텐츠 시리즈 제작</li>
        <li>☐ 실제 사례/후기 콘텐츠 확보</li>
      </ul>
      
      <h4>📋 STEP 4: 전환 최적화 (7-8주차)</h4>
      <ul>
        <li>☐ 상담 신청 동선 점검 및 개선</li>
        <li>☐ 상담 스크립트 정비</li>
        <li>☐ 후기 요청 및 관리 시스템 구축</li>
      </ul>
      
      <h4>📋 STEP 5: 성과 분석 및 확장 (9주차~)</h4>
      <ul>
        <li>☐ 유입 경로별 성과 분석</li>
        <li>☐ 전환율 개선점 도출</li>
        <li>☐ SNS, 유튜브 등 채널 확장 검토</li>
      </ul>

      <h3>8. 오늘 바로 시작하세요</h3>
      
      <p>전단지 1,000장의 비용으로 온라인 마케팅 기반을 구축할 수 있습니다. 더 이상 보이지 않는 곳에 돈을 쓰지 마세요.</p>
      
      <blockquote>
        "온라인 마케팅은 선택이 아닌 생존입니다. 시작이 늦을수록 경쟁에서 뒤처집니다."
      </blockquote>
      
      <div style="background: linear-gradient(135deg, #f0f9ff, #e0f2fe); padding: 30px; border-radius: 12px; margin: 30px 0; text-align: center;">
        <h4 style="color: #0369a1; margin-bottom: 15px;">🎁 마케팅 무료 진단 받아보기</h4>
        <p style="margin-bottom: 20px;">현재 센터의 온라인 현황을 무료로 진단해드립니다.<br>경쟁사 분석과 함께 맞춤 전략을 제안받으세요.</p>
        <a href="https://nursmarket-a2dzpd9o.manus.space/" target="_blank" style="display: inline-block; background: linear-gradient(135deg, #3182f6, #2563eb); color: white; padding: 14px 32px; border-radius: 8px; font-weight: 600; text-decoration: none; margin-bottom: 15px; transition: all 0.3s ease;">무료 진단 받기 →</a>
        <p style="font-size: 14px; color: #64748b;">📞 상담은 무료입니다. 부담 없이 연락주세요.</p>
      </div>
      
      <p><strong>케어넥 마케팅</strong>은 실버산업 전문 마케팅 대행업체입니다. 50여 개 센터의 마케팅을 통해 상담 문의 평균 3배 이상 증가, 그 중 70% 이상이 실제 이용으로 전환되는 성과를 만들어왔습니다.</p>
      
      <p>오늘 바로 케어넥 마케팅과 함께 시작하세요. 💙</p>
    `
  }))
})

// 새 칼럼: 용인방문요양 홍보 - 블로그 마케팅으로 6개월 만에 수급자 70명 확보
app.get('/column/yongin-blog-marketing-secret', (c) => {
  return c.html(getColumnPageHTML({
    slug: 'yongin-blog-marketing-secret',
    id: 13,
    title: "용인방문요양 홍보, 미루면 경쟁센터에 수급자 뺏기는 이유",
    description: '블로그+네이버 플레이스 마케팅으로 반년 만에 수급자 70명 이상 유치, 2호점 오픈까지 달성한 방문요양센터 실제 성공기. 케어넥 마케팅의 입증된 온라인 홍보 전략을 소개합니다.',
    category: '지역 마케팅',
    date: '2026.01.21',
    keywords: ['용인 방문요양', '용인방문요양센터', '용인방문요양 홍보', '블로그마케팅', '방문요양 블로그', '네이버 블로그 상위노출', '요양센터 마케팅', '수급자 확보', '케어넥 마케팅', '실버산업 마케팅', '무료상담', '무료진단', '네이버 플레이스', '방문요양 온라인홍보'],
    content: `
      <div class="column-intro">
        <p><strong>"지인 소개? 입소문? 그것만 믿다가 정말 큰일 날 뻔했습니다."</strong></p>
        <p><strong>"인터넷 홍보요? 우리 어르신들이 블로그를 보겠어요?"</strong></p>
        <p>용인 지역에서 방문요양센터를 운영하고 계신 원장님이시라면, 한 번쯤 이런 생각을 하셨을 겁니다. 마케팅 분야에서 14년간 경험을 쌓고, 요양보호사 교육기관까지 직접 운영해 본 저 역시 수많은 센터들의 이런 고민을 접해왔습니다.</p>
        <p>이번 글에서는 <strong>케어넥 마케팅이 함께한 한 방문요양센터가 블로그와 네이버 플레이스 마케팅을 통해 단 6개월 만에 수급자 70명 이상을 확보하고, 2호점 확장까지 이뤄낸 실제 스토리</strong>를 들려드리겠습니다. (센터 보호 차원에서 구체적인 지역명은 비공개입니다.)</p>
      </div>

      <h3>1. "조금 있다가 해야지"라는 생각이 가장 위험합니다</h3>
      
      <p>용인시 전역—수지구, 기흥구, 처인구—에 걸쳐 시니어 인구가 급격히 늘고 있습니다. 이에 따라 방문요양센터 역시 빠르게 증가하는 추세죠. 통계청 자료에 따르면, 용인시 65세 이상 인구는 2020년 약 12만 명에서 2025년 약 18만 명으로 <strong>50% 넘게 증가</strong>할 것으로 전망됩니다.</p>
      
      <p>핵심 문제는 센터 숫자도 그만큼 불어나고 있다는 점입니다. <strong>똑같은 시장을 놓고 더 많은 센터가 경쟁하는 구도</strong>가 형성되고 있습니다. 온라인 마케팅을 지금 당장 착수하지 않으면, 이미 검색 상위권을 차지한 경쟁 센터에게 수급자를 빼앗기게 됩니다.</p>
      
      <h4>⚠️ 마케팅을 미루면 벌어지는 일</h4>
      <ul>
        <li>경쟁사가 <strong>"용인 방문요양"</strong> 키워드 검색 1페이지를 선점합니다</li>
        <li>블로그 신뢰 지수를 키우는 데 <strong>최소 3~6개월</strong>이 소요됩니다</li>
        <li>시작이 늦어질수록 <strong>비용·시간이 2~3배</strong> 더 투입됩니다</li>
        <li>이웃 센터에 <strong>잠재 수급자를 뺏기는</strong> 현실에 직면합니다</li>
      </ul>
      
      <h4>💡 실전 팁: 지금 바로 확인해보세요</h4>
      <p>네이버에서 <strong>"용인 방문요양"</strong>을 직접 검색해보십시오. 상위 10개 검색 결과 안에 원장님 센터가 노출되고 있나요? 노출되지 않는다면, 바로 이 순간에도 예비 고객을 잃고 있는 셈입니다. 블로그가 검색 상단에 오르기까지는 시간이 필요합니다. <strong>하루라도 빨리 시작해야 6개월 뒤 성과를 볼 수 있습니다.</strong></p>
      
      <blockquote>
        "마케팅 비용이 아까우시다고요? 안 해서 놓치는 기회비용이 훨씬 큽니다."
      </blockquote>

      <h3>2. 어르신도, 보호자도 이제는 '검색'부터 합니다</h3>
      
      <p>여전히 <strong>"시니어분들은 인터넷을 안 본다"</strong>고 생각하시나요? 데이터는 완전히 다른 이야기를 하고 있습니다.</p>
      
      <p>과학기술정보통신부와 한국지능정보사회진흥원(NIA)이 발표한 <strong>「2024 인터넷이용실태조사」</strong>에 따르면, 60대 인터넷 이용률은 이미 97%를 넘었습니다. 70대도 85% 이상이 인터넷을 활용하고 있죠. 이러한 흐름은 2025년 이후에도 계속해서 상승 중입니다.</p>
      
      <h4>📊 2025년 이후 디지털 환경 트렌드</h4>
      <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
        <thead>
          <tr style="background: #f8fafc;">
            <th style="border: 1px solid #e2e8f0; padding: 12px; text-align: left;">항목</th>
            <th style="border: 1px solid #e2e8f0; padding: 12px; text-align: left;">수치</th>
            <th style="border: 1px solid #e2e8f0; padding: 12px; text-align: left;">시사점</th>
            <th style="border: 1px solid #e2e8f0; padding: 12px; text-align: left;">출처</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style="border: 1px solid #e2e8f0; padding: 12px;">60대 스마트폰 보급률</td>
            <td style="border: 1px solid #e2e8f0; padding: 12px;"><strong>95% 이상</strong></td>
            <td style="border: 1px solid #e2e8f0; padding: 12px;">시니어도 직접 검색</td>
            <td style="border: 1px solid #e2e8f0; padding: 12px; font-size: 13px;">과기정통부 2024 인터넷이용실태조사</td>
          </tr>
          <tr>
            <td style="border: 1px solid #e2e8f0; padding: 12px;">40~60대 온라인 검색률</td>
            <td style="border: 1px solid #e2e8f0; padding: 12px;"><strong>98%</strong></td>
            <td style="border: 1px solid #e2e8f0; padding: 12px;">보호자가 먼저 정보 탐색</td>
            <td style="border: 1px solid #e2e8f0; padding: 12px; font-size: 13px;">한국지능정보사회진흥원(NIA)</td>
          </tr>
          <tr>
            <td style="border: 1px solid #e2e8f0; padding: 12px;">방문요양 관련 검색량</td>
            <td style="border: 1px solid #e2e8f0; padding: 12px;"><strong>연간 15%↑</strong></td>
            <td style="border: 1px solid #e2e8f0; padding: 12px;">수요는 꾸준히 확대</td>
            <td style="border: 1px solid #e2e8f0; padding: 12px; font-size: 13px;">네이버 데이터랩 키워드 분석</td>
          </tr>
        </tbody>
      </table>
      
      <p>실제 요양 서비스 이용자는 대개 70~90대 어르신이지만, <strong>센터를 찾고 결정하는 주체는 40~60대 자녀 세대</strong>입니다. 이들은 거의 100% 온라인에서 정보를 수집하죠. 병원을 고르고, 학원을 고르듯 <strong>요양센터 선택도 검색에서 시작</strong>됩니다.</p>
      
      <p><strong>"용인 방문요양" "용인 방문요양센터 추천"</strong>을 검색했을 때 원장님 센터가 눈에 띄지 않는다면? 그 예비 고객은 검색 결과에 보이는 다른 센터로 연락합니다.</p>
      
      <h4>💡 실전 팁: 경쟁 블로그를 분석하세요</h4>
      <p>"용인 방문요양" 검색 시 상단에 뜨는 센터 블로그를 직접 방문해보세요. 어떤 주제의 콘텐츠를 올리는지, 포스팅 주기가 어떤지 살펴보세요. <strong>경쟁자를 파악해야 이길 수 있습니다.</strong> 검색 상위에 있는 센터들은 대부분 주 2~3회 이상 꾸준히 글을 올리고 있을 겁니다.</p>
      
      <blockquote>
        "검색 결과에 노출되지 않으면, 선택지에도 들어가지 못합니다."
      </blockquote>

      <h3>3. 블로그 마케팅이 방문요양에 가장 잘 맞는 이유</h3>
      
      <p>광고, SNS, 유튜브… 채널은 다양합니다. 그러나 <strong>방문요양 분야에서 블로그가 핵심인 까닭</strong>이 분명히 있습니다. 특히 중장년층을 타깃으로 하는 서비스에서는 블로그 효과가 압도적입니다.</p>
      
      <p>네이버는 아직도 국내에서 가장 많이 쓰이는 검색 엔진이고, 40대 이상 연령층에서는 <strong>구글보다 네이버 이용률이 3배 이상</strong> 높습니다. 네이버 검색 결과에서 블로그 영역은 항상 상단에 배치되기 때문에, <strong>블로그 상위 노출 = 잠재 고객 노출</strong>이라는 공식이 성립하죠.</p>
      
      <h4>✅ 블로그 마케팅의 5대 이점</h4>
      
      <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
        <thead>
          <tr style="background: #f8fafc;">
            <th style="border: 1px solid #e2e8f0; padding: 12px;">장점</th>
            <th style="border: 1px solid #e2e8f0; padding: 12px;">내용</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style="border: 1px solid #e2e8f0; padding: 12px;"><strong>① 장기적 자산</strong></td>
            <td style="border: 1px solid #e2e8f0; padding: 12px;">한번 발행한 글이 지속 노출돼 누적 효과 발생 (6개월~1년 이상 유지)</td>
          </tr>
          <tr>
            <td style="border: 1px solid #e2e8f0; padding: 12px;"><strong>② 신뢰 형성</strong></td>
            <td style="border: 1px solid #e2e8f0; padding: 12px;">전문 콘텐츠로 센터 신뢰도 상승 (광고와 달리 정보 제공 방식)</td>
          </tr>
          <tr>
            <td style="border: 1px solid #e2e8f0; padding: 12px;"><strong>③ 검색 상위 노출</strong></td>
            <td style="border: 1px solid #e2e8f0; padding: 12px;">네이버 검색에서 상단 진입 가능 (40대 이상 1순위 검색 플랫폼)</td>
          </tr>
          <tr>
            <td style="border: 1px solid #e2e8f0; padding: 12px;"><strong>④ 비용 효율성</strong></td>
            <td style="border: 1px solid #e2e8f0; padding: 12px;">광고비 없이도 꾸준한 유입 (월 수십~수백만 원 광고비 절감)</td>
          </tr>
          <tr>
            <td style="border: 1px solid #e2e8f0; padding: 12px;"><strong>⑤ 상세 정보 전달</strong></td>
            <td style="border: 1px solid #e2e8f0; padding: 12px;">서비스 내용을 깊이 있게 설명 (SNS보다 풍부한 정보 제공)</td>
          </tr>
        </tbody>
      </table>
      
      <p>광고는 비용을 투입하면 노출되고, 멈추면 사라집니다. 반면 <strong>블로그는 한번 상단에 올라가면 장기간 유지</strong>됩니다. 이것이 바로 <strong>"자산형 마케팅"</strong>의 핵심입니다.</p>
      
      <h4>💡 실전 팁: 블로그 운영 핵심 4원칙</h4>
      <ul>
        <li><strong>꾸준함이 생명</strong>: 주 2~3회 포스팅을 6개월 이상 이어가야 효과가 나타납니다</li>
        <li><strong>지역 키워드 활용</strong>: "용인 방문요양", "수지구 방문요양" 같은 지역 키워드를 제목·본문에 자연스럽게 녹이세요</li>
        <li><strong>실용적 정보 제공</strong>: 등급 신청 절차, 비용 안내, 서비스 상세 등 실제로 궁금해하는 내용을 담으세요</li>
        <li><strong>진정성 있는 콘텐츠</strong>: 센터 일상, 요양보호사 소개 등 신뢰를 줄 수 있는 이야기도 함께 올리세요</li>
      </ul>

      <div style="background: #f8fafc; padding: 20px; border-radius: 8px; margin: 30px 0; border: 1px solid #e2e8f0;">
        <p style="margin: 0; font-size: 14px; color: #475569;"><strong>📌 무료 마케팅 현황 진단</strong><br>현재 센터의 온라인 노출 상태와 경쟁사 분석을 무료로 진단해드립니다. <a href="/#contact" style="color: #2563eb; font-weight: 600;">무료 진단 신청 →</a></p>
      </div>

      <h3>4. 보호자가 걱정하는 4가지, 콘텐츠로 해소하세요</h3>
      
      <p>방문요양을 알아보는 보호자분들은 공통적으로 비슷한 불안을 안고 있습니다. 이 <strong>불안을 해소해주는 콘텐츠</strong>가 바로 신뢰를 얻는 열쇠입니다.</p>
      
      <h4>😰 보호자의 4대 불안 요소와 해소 전략</h4>
      <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
        <thead>
          <tr style="background: #f8fafc;">
            <th style="border: 1px solid #e2e8f0; padding: 12px;">불안 요소</th>
            <th style="border: 1px solid #e2e8f0; padding: 12px;">보호자의 걱정</th>
            <th style="border: 1px solid #e2e8f0; padding: 12px;">콘텐츠 해소 방향</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style="border: 1px solid #e2e8f0; padding: 12px;"><strong>① 등급 신청</strong></td>
            <td style="border: 1px solid #e2e8f0; padding: 12px;">"절차가 복잡해 보여요"</td>
            <td style="border: 1px solid #e2e8f0; padding: 12px;">단계별 신청 가이드, 무료 대행 안내 콘텐츠</td>
          </tr>
          <tr>
            <td style="border: 1px solid #e2e8f0; padding: 12px;"><strong>② 요양보호사 자질</strong></td>
            <td style="border: 1px solid #e2e8f0; padding: 12px;">"어떤 분이 오실지 불안해요"</td>
            <td style="border: 1px solid #e2e8f0; padding: 12px;">요양보호사 프로필·교육 과정 소개</td>
          </tr>
          <tr>
            <td style="border: 1px solid #e2e8f0; padding: 12px;"><strong>③ 센터 운영</strong></td>
            <td style="border: 1px solid #e2e8f0; padding: 12px;">"믿을 만한 곳인지 모르겠어요"</td>
            <td style="border: 1px solid #e2e8f0; padding: 12px;">센터 운영 철학, 실제 케어 사례 공유</td>
          </tr>
          <tr>
            <td style="border: 1px solid #e2e8f0; padding: 12px;"><strong>④ 정서적 케어</strong></td>
            <td style="border: 1px solid #e2e8f0; padding: 12px;">"부모님 마음까지 챙겨줄까요?"</td>
            <td style="border: 1px solid #e2e8f0; padding: 12px;">정서 케어 사례, 감사 후기 콘텐츠</td>
          </tr>
        </tbody>
      </table>
      
      <p>단순히 서비스를 홍보하는 글보다, <strong>보호자의 걱정을 정확히 짚어주고 해결책을 제시하는 콘텐츠</strong>가 훨씬 강력한 신뢰를 만듭니다.</p>
      
      <blockquote>
        "좋은 서비스를 제공하는 것도 중요하지만, 그 진심이 전달되어야 선택받습니다."
      </blockquote>

      <h3>5. 실제 성과: 반년 만에 수급자 70명+, 2호점 오픈</h3>
      
      <p>케어넥 마케팅이 함께한 한 방문요양센터의 실제 성과입니다. (센터 보호를 위해 구체적 지역명은 비공개)</p>
      
      <h4>📈 핵심 성과 지표</h4>
      <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
        <thead>
          <tr style="background: #f8fafc;">
            <th style="border: 1px solid #e2e8f0; padding: 12px;">항목</th>
            <th style="border: 1px solid #e2e8f0; padding: 12px;">시작 전</th>
            <th style="border: 1px solid #e2e8f0; padding: 12px;">6개월 후</th>
            <th style="border: 1px solid #e2e8f0; padding: 12px;">성장률</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style="border: 1px solid #e2e8f0; padding: 12px;">수급자 수</td>
            <td style="border: 1px solid #e2e8f0; padding: 12px;">4~5명</td>
            <td style="border: 1px solid #e2e8f0; padding: 12px;"><strong>70명+</strong></td>
            <td style="border: 1px solid #e2e8f0; padding: 12px; color: #16a34a;"><strong>+1,300%</strong></td>
          </tr>
          <tr>
            <td style="border: 1px solid #e2e8f0; padding: 12px;">월 상담 문의</td>
            <td style="border: 1px solid #e2e8f0; padding: 12px;">1~2건</td>
            <td style="border: 1px solid #e2e8f0; padding: 12px;"><strong>20건+</strong></td>
            <td style="border: 1px solid #e2e8f0; padding: 12px; color: #16a34a;"><strong>+900%</strong></td>
          </tr>
          <tr>
            <td style="border: 1px solid #e2e8f0; padding: 12px;">블로그 일 방문자</td>
            <td style="border: 1px solid #e2e8f0; padding: 12px;">2~3명</td>
            <td style="border: 1px solid #e2e8f0; padding: 12px;"><strong>150명+</strong></td>
            <td style="border: 1px solid #e2e8f0; padding: 12px; color: #16a34a;"><strong>+5,000%</strong></td>
          </tr>
          <tr>
            <td style="border: 1px solid #e2e8f0; padding: 12px;">사업 확장</td>
            <td style="border: 1px solid #e2e8f0; padding: 12px;">1호점</td>
            <td style="border: 1px solid #e2e8f0; padding: 12px;"><strong>2호점 오픈</strong></td>
            <td style="border: 1px solid #e2e8f0; padding: 12px; color: #16a34a;"><strong>사업 성장</strong></td>
          </tr>
        </tbody>
      </table>
      
      <h4>🔑 성공을 이끈 4가지 핵심 요인</h4>
      <ol>
        <li><strong>지역 키워드 집중 공략</strong>: 구 단위, 동 단위까지 세부 지역 키워드 타겟팅</li>
        <li><strong>규칙적인 콘텐츠 발행</strong>: 주 3회 이상 지속적인 포스팅</li>
        <li><strong>신뢰 콘텐츠 제작</strong>: 등급 신청 안내, 요양보호사 소개, 실제 케어 후기</li>
        <li><strong>상담 연결 최적화</strong>: 블로그에서 상담까지 자연스러운 동선 설계</li>
      </ol>

      <div style="background: linear-gradient(135deg, #ecfdf5, #d1fae5); padding: 25px; border-radius: 12px; margin: 30px 0; border: 1px solid #6ee7b7;">
        <h4 style="color: #065f46; margin: 0 0 15px 0; font-size: 16px;">🔄 서비스 경험 → 후기 → 추천의 선순환</h4>
        <p style="margin: 0; color: #047857; line-height: 1.7;">좋은 서비스를 경험한 수급자 가족이 긍정적인 후기를 남기고, 그 후기가 새로운 예비 고객에게 신뢰를 주어 추천으로 이어지는 구조입니다. 온라인 마케팅은 이 선순환을 <strong>가속화</strong>시키는 역할을 합니다.</p>
      </div>

      <h3>6. 케어넥 마케팅이 선택받는 이유</h3>
      
      <p>왜 많은 방문요양센터 원장님들이 케어넥 마케팅을 파트너로 선택할까요?</p>
      
      <h4>💪 케어넥 마케팅만의 차별점</h4>
      <ul>
        <li><strong>14년 디지털 마케팅 전문 경력</strong>: 축적된 노하우와 실행력</li>
        <li><strong>요양보호사 교육기관 직접 운영 경험</strong>: 실버산업 현장을 깊이 이해</li>
        <li><strong>50여 개 센터 성공 사례</strong>: 검증된 전략 기반의 실행</li>
        <li><strong>성과 중심 컨설팅</strong>: 상담 문의 3배 증가, 70% 이상 실제 이용 전환</li>
      </ul>
      
      <blockquote>
        "실버산업의 맥락을 이해하지 못하면, 제대로 된 마케팅은 불가능합니다."
      </blockquote>

      <h3>7. 상담 경험을 설계해야 전환율이 올라갑니다</h3>
      
      <p>블로그로 유입된 방문자를 실제 상담으로 연결하는 것이 핵심입니다. <strong>상담 경험을 체계적으로 설계</strong>해야 전환율을 높일 수 있습니다.</p>
      
      <h4>📞 효과적인 상담 설계 6단계</h4>
      <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
        <thead>
          <tr style="background: #f8fafc;">
            <th style="border: 1px solid #e2e8f0; padding: 12px;">단계</th>
            <th style="border: 1px solid #e2e8f0; padding: 12px;">핵심 활동</th>
            <th style="border: 1px solid #e2e8f0; padding: 12px;">목표</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style="border: 1px solid #e2e8f0; padding: 12px;"><strong>1단계</strong></td>
            <td style="border: 1px solid #e2e8f0; padding: 12px;">불안 공감하기</td>
            <td style="border: 1px solid #e2e8f0; padding: 12px;">보호자의 걱정을 먼저 인정하고 공감</td>
          </tr>
          <tr>
            <td style="border: 1px solid #e2e8f0; padding: 12px;"><strong>2단계</strong></td>
            <td style="border: 1px solid #e2e8f0; padding: 12px;">절차 간소화 안내</td>
            <td style="border: 1px solid #e2e8f0; padding: 12px;">"저희가 다 도와드립니다" 안심시키기</td>
          </tr>
          <tr>
            <td style="border: 1px solid #e2e8f0; padding: 12px;"><strong>3단계</strong></td>
            <td style="border: 1px solid #e2e8f0; padding: 12px;">실제 사례 제시</td>
            <td style="border: 1px solid #e2e8f0; padding: 12px;">비슷한 상황의 성공 사례로 신뢰 형성</td>
          </tr>
          <tr>
            <td style="border: 1px solid #e2e8f0; padding: 12px;"><strong>4단계</strong></td>
            <td style="border: 1px solid #e2e8f0; padding: 12px;">맞춤형 안내</td>
            <td style="border: 1px solid #e2e8f0; padding: 12px;">어르신 상황에 맞는 구체적 제안</td>
          </tr>
          <tr>
            <td style="border: 1px solid #e2e8f0; padding: 12px;"><strong>5단계</strong></td>
            <td style="border: 1px solid #e2e8f0; padding: 12px;">관리 시스템 소개</td>
            <td style="border: 1px solid #e2e8f0; padding: 12px;">체계적인 케어 관리 방식 설명</td>
          </tr>
          <tr>
            <td style="border: 1px solid #e2e8f0; padding: 12px;"><strong>6단계</strong></td>
            <td style="border: 1px solid #e2e8f0; padding: 12px;">사후 관리 약속</td>
            <td style="border: 1px solid #e2e8f0; padding: 12px;">상담 후에도 지속적인 케어 안내</td>
          </tr>
        </tbody>
      </table>

      <h3>8. 용인 지역 맞춤형 마케팅 전략</h3>
      
      <p>용인은 넓은 면적에 다양한 인구 구성을 가진 도시입니다. <strong>획일적인 마케팅으로는 효과를 보기 어렵습니다.</strong></p>
      
      <h4>📍 용인 권역별 마케팅 접근법</h4>
      <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
        <thead>
          <tr style="background: #f8fafc;">
            <th style="border: 1px solid #e2e8f0; padding: 12px;">권역</th>
            <th style="border: 1px solid #e2e8f0; padding: 12px;">지역 특성</th>
            <th style="border: 1px solid #e2e8f0; padding: 12px;">마케팅 포인트</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style="border: 1px solid #e2e8f0; padding: 12px;"><strong>수지구</strong></td>
            <td style="border: 1px solid #e2e8f0; padding: 12px;">고소득 신도시 지역</td>
            <td style="border: 1px solid #e2e8f0; padding: 12px;">프리미엄 케어, 전문성 강조</td>
          </tr>
          <tr>
            <td style="border: 1px solid #e2e8f0; padding: 12px;"><strong>기흥구</strong></td>
            <td style="border: 1px solid #e2e8f0; padding: 12px;">아파트 단지 밀집 지역</td>
            <td style="border: 1px solid #e2e8f0; padding: 12px;">접근성, 지역 밀착 서비스 어필</td>
          </tr>
          <tr>
            <td style="border: 1px solid #e2e8f0; padding: 12px;"><strong>처인구</strong></td>
            <td style="border: 1px solid #e2e8f0; padding: 12px;">구도심 + 자연친화 주거지역</td>
            <td style="border: 1px solid #e2e8f0; padding: 12px;">정서적 케어, 가정적 분위기 강조</td>
          </tr>
        </tbody>
      </table>

      <h3>9. 무료 마케팅 진단으로 시작하세요</h3>
      
      <p>케어넥 마케팅의 <strong>무료 마케팅 진단</strong>을 신청하시면:</p>
      
      <ul>
        <li>✅ 현재 센터의 온라인 노출 현황 분석</li>
        <li>✅ 용인 지역 경쟁사 마케팅 현황 파악</li>
        <li>✅ 맞춤형 블로그+플레이스 마케팅 전략 제안</li>
        <li>✅ 예상 성과 및 실행 일정 안내</li>
      </ul>
      
      <p><strong>상담은 완전히 무료</strong>이며, 부담 없이 현재 상황을 점검해보실 수 있습니다.</p>

      <div style="background: linear-gradient(135deg, #fef3c7, #fde68a); padding: 30px; border-radius: 12px; margin: 30px 0; border-left: 4px solid #f59e0b;">
        <h4 style="color: #92400e; margin-bottom: 15px;">⏰ 바로 지금이 시작할 때입니다</h4>
        <p style="margin-bottom: 15px; color: #78350f;">블로그 신뢰 지수를 쌓는 데는 시간이 필요합니다. <strong>오늘 시작해야 3~6개월 후 검색 상위 노출</strong>이 가능합니다.</p>
        <p style="color: #78350f;">시작이 늦어질수록 경쟁은 치열해지고, 투입 비용은 커집니다.</p>
      </div>

      <h3>10. 첫 발을 내디뎌 보세요</h3>
      
      <p>입소문만 기다리던 시대는 지났습니다. <strong>온라인에서 먼저 발견되어야</strong> 상담 기회가 생깁니다.</p>
      
      <p>케어넥 마케팅은 <strong>용인 지역 방문요양센터의 든든한 마케팅 파트너</strong>가 되겠습니다.</p>
      
      <div style="background: linear-gradient(135deg, #f0f9ff, #e0f2fe); padding: 30px; border-radius: 12px; margin: 30px 0; text-align: center;">
        <h4 style="color: #0369a1; margin-bottom: 15px;">🚀 오늘 바로 시작하세요</h4>
        <p style="margin-bottom: 20px;">무료 마케팅 진단으로 현재 위치를 확인하고,<br><strong>경쟁에서 한 발 앞서 나가세요.</strong></p>
        <a href="/#contact" style="display: inline-block; background: linear-gradient(135deg, #3182f6, #2563eb); color: white; padding: 14px 32px; border-radius: 8px; font-weight: 600; text-decoration: none; transition: all 0.3s ease;">무료 상담 신청하기 →</a>
      </div>
      
      <p><strong>케어넥 마케팅</strong>과 함께 용인방문요양센터의 새로운 성장을 시작하세요. 💙</p>
    `
  }))
})

// 새 칼럼: 전주방문요양 홍보, 온라인 안 하면 수급자를 뺏깁니다
app.get('/column/jeonju-home-care-online-marketing', (c) => {
  return c.html(getColumnPageHTML({
    slug: 'jeonju-home-care-online-marketing',
    id: 16,
    title: '전주방문요양 홍보, 온라인마케팅 안 하시면 수급자가 경쟁 센터로 넘어갑니다',
    description: '전주 지역 방문요양센터 원장님께 드리는 현실적인 조언. 보호자들은 이미 네이버로 센터를 비교하고 있습니다. 입소문만으로는 부족한 시대, 전주방문요양 온라인 홍보 전략과 실제 성공 사례를 확인하세요.',
    category: '지역 마케팅',
    date: '2026.04.10',
    keywords: ['전주방문요양', '전주방문요양센터', '전주방문요양 홍보', '전주방문요양 마케팅', '방문요양 온라인 마케팅', '방문요양 수급자 모집', '전주 방문요양 블로그', '전주 네이버플레이스', '방문요양센터 홍보 방법', '방문요양 온라인광고', '방문요양 블로그 마케팅', '케어넥 마케팅', '방문요양 무료진단', '전북 방문요양 마케팅'],
    content: `
      <p style="font-size:1.1rem;color:#374151;line-height:1.9;margin-bottom:24px;">
        <strong>"입소문이면 충분하지, 굳이 블로그까지 해야 해?"</strong><br>
        <strong>"어르신들이 인터넷을 보겠어? 온라인 홍보가 효과가 있을까?"</strong><br>
        <strong>"홍보비 쓸 돈으로 차라리 요양보호사 복지를 높이는 게 낫지 않을까?"</strong>
      </p>

      <p>전주에서 방문요양센터를 운영하시는 원장님이라면 이런 고민, 한 번쯤 해보셨을 겁니다.</p>

      <p>충분히 이해합니다. 방문요양은 사람과 사람이 만나는 돌봄 서비스니까요. 진심 어린 서비스를 제공하면 자연히 소문이 나고, 그게 가장 강한 홍보라고 믿으셨겠죠.</p>

      <p>그런데 현실은 달라졌습니다. 오늘 이 글 하나로 <strong>전주방문요양 홍보를 온라인으로 해야 하는 이유</strong>, 지금 검색창에서 어떤 경쟁이 벌어지고 있는지, 그리고 원장님 센터가 무엇을 준비해야 하는지 명확하게 짚어드리겠습니다.</p>

      <p>저는 장기요양기관 전문 온라인 마케터로, 다수의 방문요양센터가 수급자를 안정적으로 늘리는 과정을 직접 함께해 왔습니다.</p>

      <!-- 핵심 강점 박스 -->
      <div style="background:linear-gradient(135deg,#eff6ff,#dbeafe);border-left:4px solid #3b82f6;padding:24px 28px;border-radius:12px;margin:32px 0;">
        <p style="font-weight:700;color:#1d4ed8;margin-bottom:12px;">📌 온라인 홍보가 만드는 세 가지 변화</p>
        <ul style="list-style:none;padding:0;margin:0;line-height:2.2;">
          <li>✔ 24시간, 365일 — 보호자가 검색할 때마다 센터가 노출됩니다</li>
          <li>✔ 원장님의 돌봄 철학과 진정성을 콘텐츠로 직접 전달할 수 있습니다</li>
          <li>✔ 지인 소개로는 절대 닿지 못하는 새로운 보호자를 만날 수 있습니다</li>
        </ul>
      </div>

      <hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">

      <h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">1. 전주방문요양 홍보 — 지금 검색창을 직접 열어보세요</h2>

      <p>가장 먼저 확인하셔야 할 것은 <strong>지금 이 순간에도 보호자들이 검색하고 있다</strong>는 사실입니다.</p>

      <p>한번 직접 해보시면 바로 체감하실 수 있습니다. 네이버 검색창에 <strong>'전주방문요양'</strong>을 입력해 보세요.</p>

      <ul style="padding-left:20px;line-height:2.2;margin:20px 0;">
        <li>상단에 파워링크 광고가 자리를 잡고 있고</li>
        <li>그 아래로 네이버 플레이스(지도) 결과가 펼쳐지며</li>
        <li>블로그 글들이 연달아 등장합니다</li>
      </ul>

      <p>이미 전주 지역 방문요양센터들이 온라인에서 치열하게 경쟁하고 있는 겁니다.</p>

      <p>보호자들의 행동 방식이 완전히 달라졌기 때문입니다. 예전에는 "동네에 좋은 데 없어?"라고 지인에게 물었지만, 지금 40~60대 보호자 세대는 <strong>스마트폰으로 먼저 검색</strong>합니다. 전국에 방문요양 제공 기관이 1만 8천 곳이 넘는 시대 — 보호자들은 검색이라는 필터를 통해 센터를 선별합니다.</p>

      <p style="background:#fef2f2;border-left:4px solid #ef4444;padding:16px 20px;border-radius:8px;font-weight:600;color:#991b1b;margin:20px 0;">
        온라인에 없는 센터 = 보호자에게 존재하지 않는 센터<br>
        보호자가 센터를 찾는 그 길목에 우리 간판이 없는 것과 같습니다.
      </p>

      <hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">

      <h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">2. 보호자는 이런 과정으로 센터를 고릅니다</h2>

      <p>홍보의 방향을 잡으려면 먼저 <strong>보호자의 의사결정 흐름</strong>을 이해해야 합니다.</p>

      <table style="width:100%;border-collapse:collapse;margin:24px 0;font-size:0.95rem;">
        <thead>
          <tr style="background:#1d4ed8;color:#fff;">
            <th style="padding:12px 16px;text-align:left;">단계</th>
            <th style="padding:12px 16px;text-align:left;">보호자 행동</th>
            <th style="padding:12px 16px;text-align:left;">센터 대응 포인트</th>
          </tr>
        </thead>
        <tbody>
          <tr style="background:#f8fafc;">
            <td style="padding:12px 16px;font-weight:600;">① 검색</td>
            <td style="padding:12px 16px;">'전주방문요양' 네이버 검색</td>
            <td style="padding:12px 16px;">첫 페이지 노출 확보</td>
          </tr>
          <tr>
            <td style="padding:12px 16px;font-weight:600;">② 클릭·탐색</td>
            <td style="padding:12px 16px;">눈에 띄는 글·광고 클릭 후 내용 확인</td>
            <td style="padding:12px 16px;">클릭을 유도하는 제목과 썸네일</td>
          </tr>
          <tr style="background:#f8fafc;">
            <td style="padding:12px 16px;font-weight:600;">③ 판단</td>
            <td style="padding:12px 16px;">센터장 인사말·서비스 철학·전문성 확인</td>
            <td style="padding:12px 16px;">신뢰를 쌓는 진정성 있는 콘텐츠</td>
          </tr>
          <tr>
            <td style="padding:12px 16px;font-weight:600;">④ 추리기</td>
            <td style="padding:12px 16px;">2~3곳으로 후보 압축</td>
            <td style="padding:12px 16px;">경쟁 센터보다 더 깊은 정보 제공</td>
          </tr>
          <tr style="background:#f8fafc;">
            <td style="padding:12px 16px;font-weight:600;">⑤ 상담 전화</td>
            <td style="padding:12px 16px;">가장 신뢰 가는 곳에 전화</td>
            <td style="padding:12px 16px;">전화번호·플레이스 정보 최신화</td>
          </tr>
        </tbody>
      </table>

      <p>실제로 블로그와 네이버 플레이스를 꾸준히 운영한 센터가 <strong>6개월 만에 수급자 70명 이상을 유치하고 2호점 오픈까지 준비</strong>한 사례가 있습니다. 이것이 방문요양 온라인 홍보의 실질적인 힘입니다.</p>

      <p style="background:#fef2f2;border-left:4px solid #ef4444;padding:16px 20px;border-radius:8px;font-weight:600;color:#991b1b;margin:20px 0;">
        온라인에서 우리 센터를 제대로 보여주지 않으면, 보호자의 선택지에 처음부터 들어가지 못합니다.
      </p>

      <!-- CTA 1: 무료 마케팅 진단 -->
      <div style="background:linear-gradient(135deg,#f0f9ff,#e0f2fe);padding:28px 32px;border-radius:14px;margin:36px 0;text-align:center;border:1px solid #bae6fd;">
        <p style="font-weight:700;color:#0369a1;font-size:1.1rem;margin-bottom:10px;">💡 우리 센터가 전주 검색에서 어떻게 보이는지 궁금하신가요?</p>
        <p style="color:#374151;margin-bottom:20px;">현재 노출 현황과 경쟁 센터 분석을 <strong>무료로 진단</strong>해드립니다.</p>
        <a href="/#contact" style="display:inline-block;background:linear-gradient(135deg,#3182f6,#2563eb);color:#fff;padding:14px 36px;border-radius:8px;font-weight:700;text-decoration:none;font-size:1rem;">🔍 무료 마케팅 진단 신청하기 →</a>
        <p style="font-size:0.85rem;color:#6b7280;margin-top:12px;">신청하신다고 반드시 진행하셔야 하는 건 아닙니다. 궁금한 점만 여쭤보셔도 됩니다.</p>
      </div>

      <hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">

      <h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">3. "입소문만으로 충분하다"는 이제 위험한 착각입니다</h2>

      <p>오프라인 입소문이 중요하지 않다는 말이 아닙니다.</p>

      <p>방문요양의 특성상 지역 신뢰와 입소문은 여전히 강력합니다. 문제는 <strong>입소문'만'으로 성장할 수 있는 시대가 끝났다</strong>는 점입니다.</p>

      <p>이유는 분명합니다. 이제 60대 어르신의 스마트폰 사용률이 95%를 넘었고, 입소문을 들은 보호자조차 <strong>전화하기 전에 먼저 검색창을 엽니다.</strong></p>

      <table style="width:100%;border-collapse:collapse;margin:24px 0;font-size:0.95rem;">
        <thead>
          <tr style="background:#6b7280;color:#fff;">
            <th style="padding:12px 16px;text-align:left;">상황</th>
            <th style="padding:12px 16px;text-align:left;">온라인 정보 없을 때</th>
            <th style="padding:12px 16px;text-align:left;">온라인 정보 잘 갖춰진 경우</th>
          </tr>
        </thead>
        <tbody>
          <tr style="background:#fef2f2;">
            <td style="padding:12px 16px;font-weight:600;">입소문 후 검색</td>
            <td style="padding:12px 16px;">정보 없음 → 불안감 → 다른 센터 선택</td>
            <td style="padding:12px 16px;">블로그·플레이스 확인 → 신뢰 상승 → 전화</td>
          </tr>
          <tr style="background:#f0fdf4;">
            <td style="padding:12px 16px;font-weight:600;">신규 보호자 검색</td>
            <td style="padding:12px 16px;">검색 결과에 없음 → 기회 자체가 없음</td>
            <td style="padding:12px 16px;">첫 페이지 노출 → 클릭 → 상담 전화</td>
          </tr>
          <tr style="background:#fef2f2;">
            <td style="padding:12px 16px;font-weight:600;">소개 예정자 확인</td>
            <td style="padding:12px 16px;">아무것도 안 나옴 → 소개 의지 약해짐</td>
            <td style="padding:12px 16px;">콘텐츠 확인 → "역시 좋은 곳이네" → 적극 소개</td>
          </tr>
        </tbody>
      </table>

      <p>전주방문요양 마케팅은 입소문을 밀어내는 것이 아닙니다. <strong>입소문의 효과를 두 배, 세 배로 증폭시키는 장치</strong>입니다.</p>

      <!-- 온라인 홍보 효과 박스 -->
      <div style="background:linear-gradient(135deg,#fefce8,#fef9c3);border-left:4px solid #eab308;padding:24px 28px;border-radius:12px;margin:32px 0;">
        <p style="font-weight:700;color:#713f12;margin-bottom:12px;">🏆 온라인 홍보가 만드는 실질적인 변화</p>
        <ul style="list-style:none;padding:0;margin:0;line-height:2.2;color:#374151;">
          <li>• 검색 첫 페이지 노출 → 신규 보호자 문의 지속 증가</li>
          <li>• 블로그 콘텐츠 → 센터 철학과 전문성 전달, 신뢰 자동 형성</li>
          <li>• 네이버 플레이스 최적화 → 위치·연락처·후기를 한눈에 제공</li>
        </ul>
      </div>

      <hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">

      <h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">4. 지금 시작하지 않으면 3개월 뒤 격차가 벌어집니다</h2>

      <p>가장 중요한 것은 <strong>'타이밍'</strong>입니다.</p>

      <p>방문요양 업계는 아직 온라인 마케팅을 본격적으로 활용하지 않는 센터가 많습니다. 지금 시작하면 상대적으로 빠르게 상위 노출을 확보할 수 있습니다. 꾸준히 블로그를 운영하면 <strong>1~2개월 안에 검색 결과 상단에 오르기 시작한다</strong>는 실전 데이터가 있습니다.</p>

      <p>하지만 이 기회의 창은 점점 좁아지고 있습니다. 전주 지역만 봐도 파워링크를 걸고, 블로그를 쌓고, 플레이스를 정비하는 센터들이 늘고 있습니다. 경쟁 센터들이 온라인에서 자리를 굳히고 나면, 그 뒤를 따라잡는 데는 몇 배의 시간과 비용이 들어갑니다.</p>

      <table style="width:100%;border-collapse:collapse;margin:24px 0;font-size:0.95rem;">
        <thead>
          <tr style="background:#1d4ed8;color:#fff;">
            <th style="padding:12px 16px;text-align:left;">시작 시점</th>
            <th style="padding:12px 16px;text-align:left;">노출 시작 예상</th>
            <th style="padding:12px 16px;text-align:left;">경쟁 환경</th>
          </tr>
        </thead>
        <tbody>
          <tr style="background:#f0fdf4;">
            <td style="padding:12px 16px;font-weight:600;color:#166534;">지금 바로</td>
            <td style="padding:12px 16px;">1~2개월 후</td>
            <td style="padding:12px 16px;">아직 경쟁 여유 있음, 선점 가능</td>
          </tr>
          <tr style="background:#fef9c3;">
            <td style="padding:12px 16px;font-weight:600;color:#854d0e;">3개월 후</td>
            <td style="padding:12px 16px;">4~5개월 후</td>
            <td style="padding:12px 16px;">경쟁 센터가 상위 자리 점령 시작</td>
          </tr>
          <tr style="background:#fef2f2;">
            <td style="padding:12px 16px;font-weight:600;color:#991b1b;">6개월 후</td>
            <td style="padding:12px 16px;">8개월 이상</td>
            <td style="padding:12px 16px;">경쟁 센터 밀어내기 — 비용·시간 2~3배</td>
          </tr>
        </tbody>
      </table>

      <p>콘텐츠는 쌓일수록 힘이 됩니다. 3개월 뒤 전주 검색 결과를 장악하고 있는 센터가 될지, 아직 시작도 못하고 있을지 — 그 차이는 오늘의 결정에서 갈립니다.</p>

      <!-- CTA 2: 무료 상담 -->
      <div style="background:linear-gradient(135deg,#f0fdf4,#dcfce7);padding:28px 32px;border-radius:14px;margin:36px 0;text-align:center;border:1px solid #bbf7d0;">
        <p style="font-weight:700;color:#166534;font-size:1.1rem;margin-bottom:10px;">📞 전주 지역 맞춤 온라인 홍보 전략이 궁금하신가요?</p>
        <p style="color:#374151;margin-bottom:20px;">센터 현황을 먼저 파악하고, 가장 효과적인 방향을 <strong>무료 상담</strong>으로 안내해 드립니다.</p>
        <a href="/#contact" style="display:inline-block;background:linear-gradient(135deg,#22c55e,#16a34a);color:#fff;padding:14px 36px;border-radius:8px;font-weight:700;text-decoration:none;font-size:1rem;">💬 무료 상담 신청하기 →</a>
      </div>

      <hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">

      <h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">마무리: 좋은 센터는 반드시 알려져야 합니다</h2>

      <p>오늘 핵심을 정리하면 이렇습니다.</p>

      <ul style="padding-left:20px;line-height:2.4;margin:20px 0;">
        <li>✅ 보호자들은 이미 <strong>온라인에서 센터를 검색하고, 비교하고, 선택</strong>하고 있습니다.</li>
        <li>✅ 입소문만으로는 그 선택지에 들어가기 어렵습니다.</li>
        <li>✅ 경쟁은 지금 이 순간에도 치열해지고 있습니다.</li>
        <li>✅ 지금 시작하는 센터가 <strong>3개월 뒤 전주 검색 상위</strong>를 차지합니다.</li>
      </ul>

      <p>전주방문요양 홍보는 단순히 광고를 하자는 이야기가 아닙니다. 원장님이 가지고 계신 돌봄 철학, 요양보호사 선생님들의 진심, 센터의 따뜻한 분위기 — 이런 가치들을 온라인을 통해 보호자에게 전달하자는 것입니다.</p>

      <p><strong>좋은 센터는 알려져야 합니다.</strong> 알려지지 않으면, 그 돌봄을 받을 수 있었던 어르신과 보호자가 다른 곳을 선택하게 됩니다.</p>

      <!-- 최종 CTA -->
      <div style="background:#ffffff;border:2px solid #2563eb;padding:32px;border-radius:14px;margin:40px 0;text-align:center;color:#1e3a8a;">
        <p style="font-size:1.2rem;font-weight:700;margin-bottom:10px;">지금 무료 진단으로 우리 센터의 온라인 현황을 확인하세요</p>
        <p style="color:#374151;margin-bottom:24px;">전주 지역 검색 노출 상황과 경쟁 센터 분석, 맞춤 홍보 방향을 솔직하게 안내해 드립니다.</p>
        <a href="/#contact" style="display:inline-block;background:linear-gradient(135deg,#3182f6,#2563eb);color:#fff;padding:16px 40px;border-radius:10px;font-weight:700;text-decoration:none;font-size:1.05rem;">📋 무료 상담 신청하기 →</a>
        <p style="font-size:0.85rem;color:#6b7280;margin-top:16px;">상담받으신다고 꼭 진행하셔야 하는 건 아닙니다. 궁금한 점만 물어보셔도 됩니다.</p>
      </div>

      <p style="text-align:center;color:#6b7280;margin-top:16px;">원장님의 좋은 센터가 보호자에게 제대로 알려지는 그날까지, 케어넥 마케팅이 함께하겠습니다. 💙</p>
    `
  }))
})

// 새 칼럼 ID:17: 방문요양 마케팅, 이제는 이렇게 흐름이 바뀌었습니다
app.get('/column/home-care-marketing-trend-2026', (c) => {
  return c.html(getColumnPageHTML({
    slug: 'home-care-marketing-trend-2026',
    id: 17,
    title: '방문요양 마케팅, 이제는 이렇게 흐름이 바뀌었습니다. 놓치면 뒤처집니다.',
    description: '2026년 방문요양 마케팅의 흐름이 바뀌었습니다. 키워드 반복은 이제 통하지 않습니다. AI 기반 신뢰도 평가 시대, 보호자가 "잘하는 곳"을 검색할 때 선택받는 센터의 조건을 14년 경력 전문가가 솔직하게 분석합니다.',
    category: '마케팅 전략',
    date: '2026.05.26',
    keywords: ['방문요양 마케팅', '방문요양 마케팅 트렌드', '방문요양 검색 변화', '네이버 AI 검색', '방문요양 복합키워드', '방문요양 신뢰 콘텐츠', '방문요양 상위노출', '방문요양 잘하는곳', '방문요양 믿을만한곳', '방문요양센터 홍보', '케어넥 마케팅', '방문요양 무료상담', '방문요양 수급자 모집', '방문요양 블로그 마케팅'],
    content: `
      <p style="font-size:1.1rem; color:#374151; line-height:1.9; margin-bottom:24px;">
        <strong>"블로그를 꾸준히 쓰는데도 예전 같지 않습니다."</strong><br>
        <strong>"키워드만 잘 넣으면 되는 거 아닌가요?"</strong><br>
        <strong>"왜 우리 센터는 검색이 안 될까요?"</strong>
      </p>

      <p>원장님, 최근 이런 고민을 하고 계신다면 혼자만의 문제가 아닙니다.</p>

      <p>솔직하게 말씀드리겠습니다. <strong>2026년, 방문요양 마케팅의 흐름이 완전히 달라졌습니다.</strong></p>

      <p>예전처럼 '방문요양'이라는 키워드를 글 안에 반복해서 넣고, 글자 수를 채우는 방식으로는 더 이상 상위 노출이 되지 않습니다. 검색 환경 자체가 근본적으로 바뀌었기 때문입니다.</p>

      <p>오늘은 실제 현장에서 느끼는 변화, 그리고 지금부터 반드시 준비해야 할 방향을 말씀드리겠습니다.</p>

      <!-- 케어넥 강점 박스 -->
      <div style="background:linear-gradient(135deg,#eff6ff,#dbeafe);border-left:4px solid #3b82f6;padding:24px 28px;border-radius:12px;margin:32px 0;">
        <p style="font-weight:700;color:#1d4ed8;margin-bottom:12px;">🏆 케어넥 마케팅이 방문요양 홍보에 강한 이유</p>
        <ul style="list-style:none;padding:0;margin:0;line-height:2;">
          <li>✔ <strong>요양보호사 교육원 직접 운영</strong> → 업계 현장을 아는 마케터</li>
          <li>✔ <strong>마케팅 14년 실전 경력</strong> → 검증된 노하우</li>
          <li>✔ <strong>실증 성과</strong>: 오픈 6개월 만에 수급자 70명 돌파, 2호점 확장 실적</li>
        </ul>
      </div>

      <hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">

      <h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">1. 2026년, 네이버 검색이 이렇게 바뀌었습니다</h2>

      <p>방문요양센터 홍보를 고민하신다면, 먼저 <strong>지금 검색이 어떻게 작동하는지</strong> 이해하셔야 합니다.</p>

      <p>가장 큰 변화는 <strong>AI 기반 신뢰도 평가</strong>의 등장입니다. 정보성 검색어를 입력하면 상단에 AI가 요약한 정보가 먼저 뜨고, 그 아래로 블로그와 지식iN이 이어지는 구조입니다.</p>

      <p>핵심은 여기 있습니다. 네이버 AI는 이제 이걸 판단합니다.</p>

      <div style="background:#f8fafc;border-radius:12px;padding:24px 28px;margin:24px 0;border:1px solid #e5e7eb;">
        <p style="font-weight:700;color:#374151;margin-bottom:12px;">AI가 콘텐츠를 평가하는 기준</p>
        <ul style="list-style:none;padding:0;margin:0;line-height:2.2;color:#4b5563;">
          <li>🔍 <strong>"이 글이 진짜 도움이 되는가?"</strong></li>
          <li>🏢 <strong>"이 센터가 정말 믿을 만한 곳인가?"</strong></li>
          <li>📋 <strong>"이 정보가 실제 경험에서 나온 것인가?"</strong></li>
        </ul>
      </div>

      <p>단순히 키워드를 많이 넣은 글은 오히려 <strong>역효과</strong>가 납니다. AI가 저품질 글을 걸러내고, 진짜 전문성과 신뢰가 느껴지는 콘텐츠만 위로 올리는 방향으로 바뀌었기 때문입니다.</p>

      <p style="background:#fef2f2;border-left:4px solid #ef4444;padding:16px 20px;border-radius:8px;font-weight:600;color:#991b1b;margin:20px 0;">
        예전 방식 그대로 하면, 지금 시대에는 오히려 손해입니다.
      </p>

      <hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">

      <h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">2. '키워드'보다 '질문'을 준비해야 합니다</h2>

      <p>예전에는 이런 단순 키워드만 잘 잡아도 어느 정도 노출이 됐습니다.</p>

      <div style="background:#f1f5f9;border-radius:10px;padding:20px 24px;margin:20px 0;font-family:monospace;color:#374151;line-height:2;">
        "방문요양" / "방문요양센터" / "OO 방문요양"
      </div>

      <p>하지만 지금 보호자들은 이렇게 검색하지 않습니다. 자신의 상황을 그대로 검색창에 입력합니다.</p>

      <div style="background:#eff6ff;border-radius:10px;padding:20px 24px;margin:20px 0;line-height:2.2;color:#1e40af;">
        💬 "수원 방문요양 잘하는 곳"<br>
        💬 "부모님 방문요양 믿을 만한 곳"<br>
        💬 "장기요양등급 받으면 방문요양 가능한가요"<br>
        💬 "방문요양센터 선택 기준"
      </div>

      <p>검색이 점점 <strong>'대화형'</strong>으로 바뀌고 있습니다. 보호자들이 더 똑똑해졌고, 단순히 센터 목록을 보는 것이 아니라 <strong>"여기가 정말 좋은 곳인지"</strong> 직접 확인하려 합니다.</p>

      <p>저희가 관리하는 방문요양센터들에서도 실제로 이런 변화가 나타나고 있습니다.</p>

      <table style="width:100%;border-collapse:collapse;margin:24px 0;font-size:0.95rem;">
        <thead>
          <tr style="background:#1d4ed8;color:#fff;">
            <th style="padding:12px 16px;text-align:left;">예전 유입 키워드</th>
            <th style="padding:12px 16px;text-align:left;">최근 유입 키워드</th>
          </tr>
        </thead>
        <tbody>
          <tr style="background:#f8fafc;">
            <td style="padding:12px 16px;">○○ 방문요양</td>
            <td style="padding:12px 16px;color:#1d4ed8;font-weight:600;">○○ 방문요양 잘하는 곳</td>
          </tr>
          <tr>
            <td style="padding:12px 16px;">방문요양 비용</td>
            <td style="padding:12px 16px;color:#1d4ed8;font-weight:600;">○○ 방문요양 믿을 만한 곳</td>
          </tr>
          <tr style="background:#f8fafc;">
            <td style="padding:12px 16px;">방문요양센터</td>
            <td style="padding:12px 16px;color:#1d4ed8;font-weight:600;">방문요양센터 추천 후기</td>
          </tr>
        </tbody>
      </table>

      <p>이 변화를 만들어낸 건 단순히 키워드를 많이 넣어서가 아닙니다. 센터의 운영 철학, 서비스 특징, 실제 돌봄 사례, 상담 과정을 꾸준히 콘텐츠로 축적했기 때문입니다.</p>

      <!-- 중간 CTA -->
      <div style="background:linear-gradient(135deg,#f0f9ff,#e0f2fe);padding:28px 32px;border-radius:14px;margin:36px 0;text-align:center;border:1px solid #bae6fd;">
        <p style="font-weight:700;color:#0369a1;font-size:1.1rem;margin-bottom:10px;">💡 우리 센터는 지금 어떤 키워드로 검색되고 있을까요?</p>
        <p style="color:#374151;margin-bottom:20px;">현재 노출 현황과 경쟁 센터 분석을 <strong>무료로 진단</strong>해드립니다.</p>
        <a href="/#contact" style="display:inline-block;background:linear-gradient(135deg,#3182f6,#2563eb);color:#fff;padding:14px 36px;border-radius:8px;font-weight:700;text-decoration:none;font-size:1rem;">🔍 무료 진단 신청하기 →</a>
        <p style="font-size:0.85rem;color:#6b7280;margin-top:12px;">신청하신다고 꼭 진행하셔야 하는 건 아닙니다. 궁금한 점만 물어보셔도 됩니다.</p>
      </div>

      <hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">

      <h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">3. 상위 노출되는 센터의 3가지 공통점</h2>

      <p>"그럼 어떻게 해야 하나요?" 많은 원장님들이 이렇게 물으십니다. AI 시대가 되면서 오히려 콘텐츠의 본질은 더 단순해졌습니다.</p>

      <p><strong>첫째, 실제 경험이 담긴 콘텐츠입니다.</strong></p>
      <p>센터 소개 홍보 문구보다 이런 글이 훨씬 효과적입니다.</p>
      <div style="background:#f8fafc;border-left:4px solid #6b7280;padding:16px 20px;border-radius:8px;margin:16px 0;color:#374151;line-height:1.9;font-style:italic;">
        "저희 센터에서 3년간 OO 어르신을 케어하며 느낀 것은..."<br>
        "보호자분들이 가장 많이 물어보시는 건 요양등급 신청 방법입니다..."<br>
        "방문요양은 언제 신청하는 게 좋을까요? 저희가 자주 받는 질문입니다."
      </div>
      <p>보호자가 궁금해하는 내용을 직접 답변하는 방식이, AI도 보호자도 모두 신뢰하는 콘텐츠가 됩니다.</p>

      <p><strong>둘째, 지역성을 자연스럽게 보여줘야 합니다.</strong></p>
      <p>'부천 방문요양', '분당 방문요양' 같은 키워드를 억지로 반복하는 것이 아니라, 해당 지역에서 어떤 서비스를 제공하고 어떤 사례가 있었는지를 자연스럽게 담아야 합니다.</p>

      <p><strong>셋째, 꾸준함이 가장 큰 경쟁력입니다.</strong></p>

      <table style="width:100%;border-collapse:collapse;margin:24px 0;font-size:0.95rem;">
        <thead>
          <tr style="background:#1d4ed8;color:#fff;">
            <th style="padding:12px 16px;text-align:left;">시작 시점</th>
            <th style="padding:12px 16px;text-align:left;">효과 시작 시기</th>
            <th style="padding:12px 16px;text-align:left;">경쟁 상황</th>
          </tr>
        </thead>
        <tbody>
          <tr style="background:#f0fdf4;">
            <td style="padding:12px 16px;font-weight:600;color:#166534;">지금 시작</td>
            <td style="padding:12px 16px;">3개월 후</td>
            <td style="padding:12px 16px;">경쟁 센터보다 빠른 선점</td>
          </tr>
          <tr style="background:#fef9c3;">
            <td style="padding:12px 16px;font-weight:600;color:#854d0e;">3개월 후 시작</td>
            <td style="padding:12px 16px;">6개월 후에야 효과</td>
            <td style="padding:12px 16px;">경쟁 센터가 이미 상위 점령</td>
          </tr>
          <tr style="background:#fef2f2;">
            <td style="padding:12px 16px;font-weight:600;color:#991b1b;">6개월 후 시작</td>
            <td style="padding:12px 16px;">1년 후에야 효과</td>
            <td style="padding:12px 16px;">경쟁 센터 밀어내기 2~3배 비용</td>
          </tr>
        </tbody>
      </table>

      <p>블로그 마케팅은 광고처럼 오늘 올리고 내일 결과가 나오는 구조가 아닙니다. <strong>6개월, 1년 동안 축적된 콘텐츠가 광고비 없이도 지속적으로 문의를 만들어냅니다.</strong></p>

      <!-- 케어넥 신뢰 박스 -->
      <div style="background:linear-gradient(135deg,#fefce8,#fef9c3);border-left:4px solid #eab308;padding:24px 28px;border-radius:12px;margin:32px 0;">
        <p style="font-weight:700;color:#713f12;margin-bottom:12px;">🏆 케어넥 마케팅이 신뢰받는 이유</p>
        <ul style="list-style:none;padding:0;margin:0;line-height:2;color:#374151;">
          <li>• 마케팅 14년 경력의 검증된 노하우</li>
          <li>• 요양보호사 교육원 운영 출신 — 업계를 아는 마케터</li>
          <li>• 실제 성과: 6개월 만에 수급자 70명+, 2호점 확장 준비</li>
        </ul>
      </div>

      <hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">

      <h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">4. 지금 움직이지 않으면 뒤처지는 이유</h2>

      <p>원장님, 솔직하게 말씀드릴게요.</p>

      <p>알고리즘이 바뀌었다는 건 사실 <strong>새로운 기회</strong>이기도 합니다. 예전 방식으로 상위를 차지하고 있던 센터들도 지금은 흔들리고 있습니다.</p>

      <p>반대로 지금 제대로 된 콘텐츠를 쌓기 시작하면, 신뢰도 높은 새 콘텐츠가 기존 글을 밀어내고 올라갈 수 있습니다.</p>

      <p>그리고 방문요양은 일반적인 소비재와 다릅니다. 오늘 검색했다고 오늘 바로 계약하는 경우보다, <strong>몇 주, 몇 달 뒤 부모님 상황이 달라졌을 때 다시 검색하는 경우</strong>가 훨씬 많습니다.</p>

      <p>그래서 지금 당장 문의가 오지 않더라도 온라인에서 꾸준히 보이고, 신뢰를 주는 콘텐츠를 발행하는 것이 무엇보다 중요합니다. <strong>정말 방문요양이 필요한 순간이 왔을 때, 검색 결과에서 다시 만나게 된 우리 센터를 더 신뢰하게 됩니다.</strong></p>

      <p style="background:#f0fdf4;border-left:4px solid #22c55e;padding:16px 20px;border-radius:8px;font-weight:600;color:#166534;margin:20px 0;">
        6개월 후, 보호자가 "OO동 방문요양 믿을만한 곳"을 검색했을 때, 거기에 우리 센터가 있느냐 없느냐 — 그 차이가 수급자 모집의 차이로 직결됩니다.
      </p>

      <hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">

      <h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">마무리: '검색되는 센터'가 아닌 '추천받는 센터'가 목표입니다</h2>

      <p>오늘 말씀드린 핵심을 정리하면 이렇습니다.</p>

      <ul style="padding-left:20px;line-height:2.4;margin:20px 0;">
        <li>✅ 2026년 검색은 키워드 일치가 아닌 <strong>AI 기반 신뢰도 평가</strong>로 바뀌었습니다.</li>
        <li>✅ <strong>"잘하는 곳", "믿을만한 곳"</strong> 같은 복합 키워드 검색이 주류가 됐습니다.</li>
        <li>✅ 상위 노출되려면 <strong>센터 철학·실제 경험·돌봄 사례</strong>가 담긴 콘텐츠가 필요합니다.</li>
        <li>✅ 신뢰는 하루아침에 쌓이지 않습니다. <strong>꾸준히 쌓인 콘텐츠가 가장 큰 자산</strong>입니다.</li>
      </ul>

      <p>변화는 이미 시작됐습니다. 지금부터 준비하는 센터와 그렇지 않은 센터의 차이는 앞으로 더 크게 벌어질 것입니다.</p>

      <p>케어넥 마케팅은 이 변화를 누구보다 빠르게 파악하고 대응하고 있습니다. 저희 클라이언트들이 복합 키워드 검색에서 상위 노출되는 이유도 여기에 있습니다.</p>

      <!-- 최종 CTA -->
      <div style="background:#ffffff;border:2px solid #2563eb;padding:32px;border-radius:14px;margin:40px 0;text-align:center;color:#1e3a8a;">
        <p style="font-size:1.2rem;font-weight:700;margin-bottom:10px;">우리 센터 검색 현황, 무료로 분석해드립니다</p>
        <p style="color:#374151;margin-bottom:24px;">바뀐 알고리즘에 맞는 전략을 솔직하게 말씀드리겠습니다.<br>부담 없이 상담 신청해 주세요.</p>
        <a href="/#contact" style="display:inline-block;background:linear-gradient(135deg,#3182f6,#2563eb);color:#fff;padding:16px 40px;border-radius:10px;font-weight:700;text-decoration:none;font-size:1.05rem;">📋 무료 상담 신청하기 →</a>
        <p style="font-size:0.85rem;color:#6b7280;margin-top:16px;">신청하신다고 꼭 진행하셔야 하는 건 아닙니다. 궁금한 점만 물어보셔도 됩니다.</p>
      </div>

      <p style="text-align:center;color:#6b7280;margin-top:16px;">변화한 시대에서 먼저 움직이는 센터가 기회를 잡습니다. 케어넥 마케팅이 함께하겠습니다. 💙</p>
    `
  }))
})

// 새 칼럼: 방문요양센터 마케팅, 왜 어떤 센터는 문의가 넘치고 어떤 센터는 조용할까?
app.get('/column/why-some-centers-get-inquiries', (c) => {
  return c.html(getColumnPageHTML({
    slug: 'why-some-centers-get-inquiries',
    id: 15,
    title: '방문요양센터 마케팅, 왜 어떤 센터는 문의가 넘치고 어떤 센터는 조용할까?',
    description: '서비스 품질은 비슷한데 어떤 방문요양센터는 문의가 끊이지 않고, 어떤 센터는 조용한 이유가 있습니다. 보호자의 센터 선택 과정과 방문요양 마케팅이 필수인 이유를 14년 경력 전문가가 솔직하게 분석합니다.',
    category: '마케팅 전략',
    date: '2026.03.15',
    keywords: ['방문요양 마케팅', '방문요양센터 홍보', '방문요양 수급자 모집', '방문요양 문의 늘리기', '방문요양 온라인 마케팅', '방문요양 네이버 상위노출', '방문요양 블로그 마케팅', '방문요양 소개 한계', '방문요양센터 마케팅 전략', '보호자 센터 선택', '방문요양 네이버플레이스', '케어넥 마케팅', '방문요양 무료상담', '실버케어 마케팅'],
    content: `
      <p style="font-size:1.1rem; color:#374151; line-height:1.9; margin-bottom:24px;">
        <strong>"요즘 문의 전화가 왜 이렇게 뜸하지?"</strong><br>
        <strong>"서비스는 자신 있는데, 왜 우리 센터는 안 알려질까?"</strong><br>
        <strong>"방문요양센터에도 마케팅이 정말 필요한 건가?"</strong>
      </p>

      <p>원장님, 이런 고민 한 번쯤 해보셨죠?</p>

      <p>충분히 이해합니다. 방문요양은 결국 사람이 하는 일이고, 정성껏 어르신을 돌보면 자연스럽게 입소문이 날 거라 믿고 싶으신 마음 — 저도 같은 생각을 했었습니다.</p>

      <p>그런데 <strong>지금 보호자들이 어떻게 센터를 찾는지</strong> 아시나요?</p>

      <p>"엄마 요양 어디서 받지?"라는 고민이 생기면, 보호자가 가장 먼저 하는 행동이 있습니다.</p>

      <ol style="padding-left:20px; line-height:2; margin:20px 0;">
        <li>네이버 검색창을 엽니다.</li>
        <li><strong>"OO동 방문요양"</strong>, <strong>"방문요양센터 추천"</strong>을 검색합니다.</li>
        <li>첫 페이지에 뜬 글들을 하나씩 클릭해서 살펴봅니다.</li>
        <li>"여긴 아닌 것 같아" → 뒤로 가기. 이 과정을 반복합니다.</li>
        <li>신뢰가 가는 센터 2~3곳을 추린 뒤, 그제야 상담 전화를 겁니다.</li>
      </ol>

      <p>이게 <strong>지금 보호자들의 센터 선택 과정</strong>입니다.</p>

      <p>저는 요양보호사 교육원을 직접 운영했고, 14년간 마케팅 분야에서 일해 왔습니다. 최근에는 한 방문요양센터가 오픈 6개월 만에 수급자 70명 이상을 모집하고 2호점 확장을 준비하는 과정을 함께했습니다. 업계를 알고 마케팅을 아는 사람의 이야기라 생각하시고 편하게 읽어주세요.</p>

      <!-- 케어넥 강점 박스 -->
      <div style="background:linear-gradient(135deg,#eff6ff,#dbeafe);border-left:4px solid #3b82f6;padding:24px 28px;border-radius:12px;margin:32px 0;">
        <p style="font-weight:700;color:#1d4ed8;margin-bottom:12px;">🏆 케어넥 마케팅이 방문요양 홍보에 강한 이유</p>
        <ul style="list-style:none;padding:0;margin:0;line-height:2;">
          <li>✔ <strong>요양보호사 교육원 직접 운영</strong> → 업계 현장을 아는 마케터</li>
          <li>✔ <strong>마케팅 14년 실전 경력</strong> → 검증된 노하우</li>
          <li>✔ <strong>실증 성과</strong>: 오픈 6개월 만에 수급자 70명 돌파, 2호점 확장 실적</li>
        </ul>
      </div>

      <hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">

      <h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">1. 보호자는 이렇게 센터를 선택합니다</h2>

      <p>방문요양센터 홍보를 고민하시기 전에, 먼저 <strong>보호자의 행동 패턴</strong>을 이해하셔야 합니다.</p>

      <table style="width:100%;border-collapse:collapse;margin:24px 0;font-size:0.95rem;">
        <thead>
          <tr style="background:#1d4ed8;color:#fff;">
            <th style="padding:12px 16px;text-align:left;">단계</th>
            <th style="padding:12px 16px;text-align:left;">보호자 행동</th>
            <th style="padding:12px 16px;text-align:left;">마케팅 포인트</th>
          </tr>
        </thead>
        <tbody>
          <tr style="background:#f8fafc;">
            <td style="padding:12px 16px;font-weight:600;">1단계 검색</td>
            <td style="padding:12px 16px;">"OO동 방문요양" 네이버 검색</td>
            <td style="padding:12px 16px;">첫 페이지 노출이 필수</td>
          </tr>
          <tr>
            <td style="padding:12px 16px;font-weight:600;">2단계 클릭·비교</td>
            <td style="padding:12px 16px;">여러 글을 클릭해 내용 비교</td>
            <td style="padding:12px 16px;">클릭 후 신뢰를 쌓는 콘텐츠</td>
          </tr>
          <tr style="background:#f8fafc;">
            <td style="padding:12px 16px;font-weight:600;">3단계 추리기</td>
            <td style="padding:12px 16px;">2~3곳으로 후보 압축</td>
            <td style="padding:12px 16px;">센터장 철학·돌봄 사례 필요</td>
          </tr>
          <tr>
            <td style="padding:12px 16px;font-weight:600;">4단계 상담 전화</td>
            <td style="padding:12px 16px;">신뢰 가는 센터에 전화</td>
            <td style="padding:12px 16px;">상담 전환율 높이는 구성</td>
          </tr>
        </tbody>
      </table>

      <p>여기서 핵심이 뭔지 아시겠어요?</p>

      <p style="background:#fef2f2;border-left:4px solid #ef4444;padding:16px 20px;border-radius:8px;font-weight:600;color:#991b1b;margin:20px 0;">
        검색 첫 페이지에 없으면, 1단계에서 탈락입니다. 아무리 서비스가 좋아도 보호자 눈에 보이지 않으면 기회조차 없습니다.
      </p>

      <hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">

      <h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">2. 방문요양 마케팅, 왜 지금 당장 시작해야 하나요?</h2>

      <p><em>"나중에 여유 생기면 해야지."</em> — 많은 원장님들이 이렇게 생각하십니다.</p>

      <p>하지만 <strong>방문요양 마케팅은 늦게 시작할수록 손해가 기하급수적으로 커집니다.</strong></p>

      <table style="width:100%;border-collapse:collapse;margin:24px 0;font-size:0.95rem;">
        <thead>
          <tr style="background:#1d4ed8;color:#fff;">
            <th style="padding:12px 16px;text-align:left;">시작 시점</th>
            <th style="padding:12px 16px;text-align:left;">검색 상위노출 시기</th>
            <th style="padding:12px 16px;text-align:left;">경쟁 상황</th>
          </tr>
        </thead>
        <tbody>
          <tr style="background:#f0fdf4;">
            <td style="padding:12px 16px;font-weight:600;color:#166534;">지금 시작</td>
            <td style="padding:12px 16px;">3개월 후 효과 시작</td>
            <td style="padding:12px 16px;">경쟁 센터보다 빠른 선점</td>
          </tr>
          <tr style="background:#fef9c3;">
            <td style="padding:12px 16px;font-weight:600;color:#854d0e;">3개월 후 시작</td>
            <td style="padding:12px 16px;">6개월 후에야 효과</td>
            <td style="padding:12px 16px;">경쟁 센터가 이미 상위 점령</td>
          </tr>
          <tr style="background:#fef2f2;">
            <td style="padding:12px 16px;font-weight:600;color:#991b1b;">6개월 후 시작</td>
            <td style="padding:12px 16px;">1년 후에야 효과</td>
            <td style="padding:12px 16px;">경쟁 센터 밀어내기 2~3배 비용</td>
          </tr>
        </tbody>
      </table>

      <p>방문요양 홍보를 미루는 매일이, 경쟁 센터에게 유리한 시간을 주는 셈입니다.</p>

      <!-- CTA 1: 무료 마케팅 진단 -->
      <div style="background:linear-gradient(135deg,#f0f9ff,#e0f2fe);padding:28px 32px;border-radius:14px;margin:36px 0;text-align:center;border:1px solid #bae6fd;">
        <p style="font-weight:700;color:#0369a1;font-size:1.1rem;margin-bottom:10px;">💡 우리 센터가 검색에서 어떻게 보이는지 궁금하신가요?</p>
        <p style="color:#374151;margin-bottom:20px;">현재 노출 현황과 경쟁 센터 분석을 <strong>무료로 진단</strong>해드립니다.</p>
        <a href="/#contact" style="display:inline-block;background:linear-gradient(135deg,#3182f6,#2563eb);color:#fff;padding:14px 36px;border-radius:8px;font-weight:700;text-decoration:none;font-size:1rem;">🔍 무료 마케팅 진단 신청하기 →</a>
        <p style="font-size:0.85rem;color:#6b7280;margin-top:12px;">신청하신다고 꼭 진행하셔야 하는 건 아닙니다. 궁금한 점만 물어보셔도 됩니다.</p>
      </div>

      <hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">

      <h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">3. 보호자가 '이 센터다!' 느끼는 순간</h2>

      <p>검색 첫 페이지에 노출되면 끝일까요? <strong>아닙니다.</strong> 클릭한 다음이 오히려 더 중요합니다.</p>

      <p>보호자는 글을 읽으며 이런 것들을 확인합니다.</p>

      <ul style="padding-left:20px;line-height:2.2;margin:20px 0;">
        <li>"이 센터장은 어떤 철학으로 운영하는 분일까?"</li>
        <li>"요양보호사 관리는 체계적으로 되고 있을까?"</li>
        <li>"실제로 어르신을 어떻게 돌보고 있을까?"</li>
      </ul>

      <p>단순히 "저희 센터 좋아요"라는 홍보 문구로는 신뢰가 쌓이지 않습니다. <strong>센터장의 철학, 운영 방식, 실제 돌봄 이야기가 담긴 콘텐츠</strong>가 있어야 보호자가 "여기는 다르네, 믿을 만하겠다"라고 느낍니다.</p>

      <p>방문요양 광고는 단순히 노출만 시키는 게 아닙니다. 노출된 후에 신뢰를 쌓을 수 있는 콘텐츠가 있어야 비로소 '제대로 된 방문요양 마케팅'이 됩니다.</p>

      <!-- 케어넥 신뢰 박스 -->
      <div style="background:linear-gradient(135deg,#fefce8,#fef9c3);border-left:4px solid #eab308;padding:24px 28px;border-radius:12px;margin:32px 0;">
        <p style="font-weight:700;color:#713f12;margin-bottom:12px;">🏆 케어넥 마케팅이 신뢰받는 이유</p>
        <ul style="list-style:none;padding:0;margin:0;line-height:2;color:#374151;">
          <li>• 마케팅 14년 경력의 검증된 노하우</li>
          <li>• 요양보호사 교육원 운영 출신, 업계를 아는 마케터</li>
          <li>• 실제 성과: 6개월 만에 수급자 70명+, 2호점 확장 준비</li>
        </ul>
      </div>

      <hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">

      <h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">4. '소개만 믿으면 위험한 이유'가 있습니다</h2>

      <p><em>"저희는 소개로 수급자가 들어와요. 굳이 마케팅까지요?"</em></p>

      <p>소개는 분명 좋은 채널입니다. 하지만 한 가지 치명적인 약점이 있습니다.</p>

      <p style="background:#fef2f2;border-left:4px solid #ef4444;padding:16px 20px;border-radius:8px;font-weight:600;color:#991b1b;margin:20px 0;">
        내가 통제할 수 없습니다. 이번 달에 소개로 3명이 왔다고, 다음 달에도 3명이 온다는 보장이 없습니다.
      </p>

      <p>그리고 하나 더 — <strong>소개를 해줄 사람도 검색을 합니다.</strong></p>

      <p>"내가 소개해준 센터가 괜찮은 곳인지" 확인하려고 검색해봅니다. 그때 우리 센터 정보가 제대로 안 나오면? 소개해주려던 마음도 흔들릴 수 있습니다.</p>

      <table style="width:100%;border-collapse:collapse;margin:24px 0;font-size:0.95rem;">
        <thead>
          <tr style="background:#6b7280;color:#fff;">
            <th style="padding:12px 16px;text-align:left;">채널</th>
            <th style="padding:12px 16px;text-align:left;">장점</th>
            <th style="padding:12px 16px;text-align:left;">한계</th>
          </tr>
        </thead>
        <tbody>
          <tr style="background:#f8fafc;">
            <td style="padding:12px 16px;font-weight:600;">소개·입소문</td>
            <td style="padding:12px 16px;">신뢰도 높음</td>
            <td style="padding:12px 16px;">통제 불가, 불안정한 수급</td>
          </tr>
          <tr>
            <td style="padding:12px 16px;font-weight:600;">온라인 마케팅</td>
            <td style="padding:12px 16px;">안정적·지속적 유입</td>
            <td style="padding:12px 16px;">초기 3~6개월 시간 필요</td>
          </tr>
          <tr style="background:#f0fdf4;">
            <td style="padding:12px 16px;font-weight:600;">소개 + 온라인</td>
            <td style="padding:12px 16px;">시너지 효과 극대화</td>
            <td style="padding:12px 16px;">가장 안정적인 수급 구조</td>
          </tr>
        </tbody>
      </table>

      <p>방문요양센터 홍보는 소개를 대체하는 게 아닙니다. <strong>소개의 효과를 두 배로 만들어주는 역할</strong>을 합니다.</p>

      <!-- CTA 2: 무료 상담 -->
      <div style="background:linear-gradient(135deg,#f0fdf4,#dcfce7);padding:28px 32px;border-radius:14px;margin:36px 0;text-align:center;border:1px solid #bbf7d0;">
        <p style="font-weight:700;color:#166534;font-size:1.1rem;margin-bottom:10px;">📞 소개와 온라인 마케팅, 두 채널을 함께 운영하고 싶으신가요?</p>
        <p style="color:#374151;margin-bottom:20px;">우리 센터에 맞는 전략을 <strong>무료 상담</strong>으로 확인하세요.</p>
        <a href="/#contact" style="display:inline-block;background:linear-gradient(135deg,#22c55e,#16a34a);color:#fff;padding:14px 36px;border-radius:8px;font-weight:700;text-decoration:none;font-size:1rem;">💬 무료 상담 신청하기 →</a>
      </div>

      <hr style="border:none;border-top:1px solid #e5e7eb;margin:40px 0;">

      <h2 style="font-size:1.5rem;font-weight:700;color:#111827;margin:40px 0 20px;">마무리: '할까 말까'가 아닌 '언제 시작하느냐'의 문제입니다</h2>

      <p>오늘 말씀드린 핵심을 정리하면 이렇습니다.</p>

      <ul style="padding-left:20px;line-height:2.2;margin:20px 0;">
        <li>✅ 지금 보호자들은 <strong>네이버 검색으로 센터를 찾습니다.</strong></li>
        <li>✅ 첫 페이지에 없으면 <strong>비교 대상에조차 들지 못합니다.</strong></li>
        <li>✅ 클릭 후 신뢰를 주는 <strong>콘텐츠가 상담 전화로 이어집니다.</strong></li>
        <li>✅ 소개와 온라인 마케팅을 함께해야 <strong>안정적인 수급 구조가 완성됩니다.</strong></li>
      </ul>

      <p>방문요양센터 마케팅은 더 이상 '할까 말까'의 문제가 아닙니다. <strong>'언제 시작하느냐'의 문제</strong>입니다.</p>

      <p>케어넥 마케팅에게 이 일은 단순한 광고 대행이 아닙니다. 저희는 요양보호사 교육원을 직접 운영하며 이 업계를 경험했습니다. 좋은 서비스를 제공하는데 알려지지 않아 안타까운 원장님의 마음, 충분히 압니다.</p>

      <!-- 최종 CTA -->
      <div style="background:#ffffff;border:2px solid #2563eb;padding:32px;border-radius:14px;margin:40px 0;text-align:center;color:#1e3a8a;">
        <p style="font-size:1.2rem;font-weight:700;margin-bottom:10px;">지금 바로 무료 상담을 신청하세요</p>
        <p style="color:#374151;margin-bottom:24px;">현재 검색 노출 상황과 우리 센터에 맞는 마케팅 방향을 솔직하게 말씀드리겠습니다.</p>
        <a href="/#contact" style="display:inline-block;background:linear-gradient(135deg,#3182f6,#2563eb);color:#fff;padding:16px 40px;border-radius:10px;font-weight:700;text-decoration:none;font-size:1.05rem;">📋 무료 상담 신청하기 →</a>
        <p style="font-size:0.85rem;color:#6b7280;margin-top:16px;">상담받으신다고 꼭 진행하셔야 하는 건 아닙니다. 궁금한 점만 물어보셔도 됩니다.</p>
      </div>

      <p style="text-align:center;color:#6b7280;margin-top:16px;">원장님의 센터가 보호자에게 '발견'되고 '선택'받는 그날까지, 케어넥 마케팅이 함께하겠습니다. 💙</p>
    `
  }))
})

// 새 칼럼: 방문요양 홍보, 소개만 기다리다간 뒤처집니다 (가공 버전)
app.get('/column/home-care-online-marketing-guide', (c) => {
  return c.html(getColumnPageHTML({
    slug: 'home-care-online-marketing-guide',
    id: 14,
    title: "방문요양센터 홍보, 소개만 기다리다간 뒤처집니다 — 보호자가 먼저 연락하게 만드는 온라인 전략",
    description: '방문요양센터 홍보를 소개에만 의존하면 성장이 멈춥니다. 40~60대 보호자가 네이버에서 센터를 검색하는 시대, 블로그와 플레이스로 먼저 발견되고 신뢰받는 실전 온라인 홍보 전략을 공개합니다.',
    category: '온라인 마케팅',
    date: '2026.02.28',
    keywords: ['방문요양 홍보', '방문요양 블로그 홍보', '방문요양 플레이스 마케팅', '방문요양센터 마케팅', '방문요양 온라인 홍보', '네이버 플레이스 상위노출', '방문요양 블로그 마케팅', '수급자 모집', '케어넥 마케팅', '방문요양센터 홍보 방법', '방문요양 수급자 늘리기', '실버산업 마케팅', '네이버 블로그 상위노출'],
    content: `
      <div class="column-intro">
        <p><strong>"온라인 홍보까지 꼭 해야 하나요? 우리는 서비스 질로 승부하고 싶은데요."</strong></p>
        <p><strong>"입소문이 제일이죠. 좋은 요양보호사만 있으면 자연스럽게 알려지지 않을까요?"</strong></p>
        <p><strong>"블로그나 플레이스 관리, 솔직히 효과가 있긴 한 건가요?"</strong></p>
        <p>방문요양센터를 직접 운영하시는 원장님이라면 위의 질문들, 한 번쯤 떠올려 보셨을 겁니다. 그 마음, 충분히 이해합니다. 방문요양은 결국 사람 냄새 나는 서비스이고, 진심 어린 케어가 전부라 해도 과언이 아니니까요.</p>
        <p>그런데 원장님, 잠깐만요. <strong>지금 이 순간 보호자들이 센터를 어떻게 찾고 있는지</strong> — 혹시 직접 확인해 보신 적 있으신가요?</p>
      </div>

      <h3>지금 보호자들은 '검색'으로 센터를 고릅니다</h3>
      
      <p>방문요양 서비스를 실제로 이용하시는 어르신들은 주로 70~90대입니다. 그런데 센터를 직접 찾고, 비교하고, 결정하는 주체는 따로 있습니다. 바로 <strong>40~60대 자녀분들</strong>이죠.</p>
      
      <p>이 세대가 정보를 탐색하는 방식은 이미 정해져 있습니다.</p>
      
      <ul>
        <li>네이버에서 <strong>"우리 동네 방문요양"</strong>을 입력합니다</li>
        <li>검색 결과에 뜨는 블로그 글을 읽으며 센터 분위기를 파악합니다</li>
        <li>네이버 플레이스로 넘어가 리뷰와 기본 정보를 확인합니다</li>
      </ul>
      
      <p>병원도, 식당도 검색해서 고르는 세대입니다. 부모님 요양을 맡길 곳이라면 당연히 훨씬 더 꼼꼼하게 알아볼 수밖에 없습니다.</p>
      
      <blockquote>
        "온라인에 흔적이 없는 센터는, 보호자의 눈에도 보이지 않습니다."
      </blockquote>

      <h3>1. 방문요양 홍보 패러다임이 바뀌었습니다</h3>
      
      <p>지금 보호자들이 센터를 찾는 방식은 불과 5~6년 전과 완전히 달라졌습니다. <strong>정보의 입구 자체가 바뀐 것</strong>이죠.</p>
      
      <h4>📱 센터를 찾는 방식의 변화</h4>
      <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
        <thead>
          <tr style="background: #f8fafc;">
            <th style="border: 1px solid #e2e8f0; padding: 12px; text-align: left;">예전 방식</th>
            <th style="border: 1px solid #e2e8f0; padding: 12px; text-align: left;">지금 방식</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style="border: 1px solid #e2e8f0; padding: 12px;">주민센터 방문해서 안내받기</td>
            <td style="border: 1px solid #e2e8f0; padding: 12px;"><strong>네이버·구글 키워드 검색</strong></td>
          </tr>
          <tr>
            <td style="border: 1px solid #e2e8f0; padding: 12px;">지인이나 이웃에게 소개받기</td>
            <td style="border: 1px solid #e2e8f0; padding: 12px;"><strong>블로그 글 + 플레이스 리뷰 비교</strong></td>
          </tr>
          <tr>
            <td style="border: 1px solid #e2e8f0; padding: 12px;">전단지·현수막 보고 연락</td>
            <td style="border: 1px solid #e2e8f0; padding: 12px;"><strong>지역 키워드 검색으로 직접 발견</strong></td>
          </tr>
        </tbody>
      </table>
      
      <p>부모님 돌봄 문제가 생기면, 자녀분들은 제일 먼저 스마트폰을 꺼냅니다. <strong>"OO동 방문요양" "방문요양센터 추천"</strong> 같은 키워드를 입력하죠. 그 결과 화면에 우리 센터가 없다면, 선택받을 기회 자체가 없는 겁니다.</p>
      
      <p>이게 지금 방문요양 홍보의 현실입니다. <strong>발견되지 않으면, 아무리 서비스가 뛰어나도 소용없습니다.</strong></p>

      <h3>2. 보호자가 센터에서 가장 먼저 확인하는 것</h3>
      
      <p>보호자의 입장에 서봅시다. 부모님을 누군가에게 맡겨야 하는 상황입니다. 선뜻 아무 곳이나 고를 수 없죠.</p>
      
      <p>보호자 머릿속에서 가장 먼저 떠오르는 질문은 하나입니다.</p>
      <p><strong>"이 센터, 진짜 믿어도 되는 곳인가?"</strong></p>
      
      <p>직접 방문하기 전에, 온라인에서 먼저 답을 찾으려 합니다. 그 과정에서 확인하는 것들은 다음과 같습니다.</p>
      
      <h4>✅ 보호자가 온라인에서 확인하는 항목들</h4>
      <ul>
        <li>센터 블로그에 운영 철학이나 케어 사례가 담겨 있는지</li>
        <li>요양보호사 채용·관리 방식이 공개되어 있는지</li>
        <li>플레이스에 주소·전화번호·운영시간이 제대로 등록됐는지</li>
        <li>다른 이용자들이 남긴 리뷰가 있는지</li>
        <li>최근까지 꾸준히 활동 중인 센터인지</li>
      </ul>
      
      <p>이런 정보가 온라인에 없다면? <strong>"뭔가 관리가 안 되는 곳 아닐까"</strong>라는 인상이 먼저 들 수 있습니다.</p>
      
      <p>반면 블로그에 센터 이야기가 잘 정리돼 있다면? <strong>"여기는 체계적으로 운영하는 곳이구나"</strong>라는 신뢰가 자연스럽게 형성됩니다.</p>
      
      <blockquote>
        "방문요양 블로그 홍보는 단순 광고가 아닙니다. 보호자에게 '신뢰의 증거'를 보여주는 무대입니다."
      </blockquote>
      
      <p>운영 철학, 요양보호사 관리 방침, 실제 케어 에피소드 — 이런 내용들이 블로그에 쌓일수록, 보호자가 느끼는 신뢰도는 높아집니다.</p>

      <div style="background: #f8fafc; padding: 20px; border-radius: 8px; margin: 30px 0; border: 1px solid #e2e8f0;">
        <p style="margin: 0; font-size: 14px; color: #475569;"><strong>🔍 우리 센터가 지금 검색에서 어떻게 보이는지 확인해보고 싶으세요?</strong><br>무료 마케팅 진단을 신청하시면, 현재 노출 현황과 개선 방향을 솔직하게 말씀드립니다. <a href="/#contact" style="color: #2563eb; font-weight: 600;">무료 마케팅 진단 신청 →</a></p>
      </div>

      <h3>3. 방문요양 플레이스 마케팅 — 블로그와 함께 갖춰야 하는 이유</h3>
      
      <p>"블로그는 이해했는데, 플레이스는 따로 챙겨야 하나요?"</p>
      
      <p><strong>네이버 플레이스</strong>는 지역 업체 정보가 지도와 함께 노출되는 공간입니다. "OO구 방문요양"을 검색하면 지도 아래로 인근 센터 목록이 쭉 나열되죠. 바로 그 영역이 플레이스입니다.</p>
      
      <h4>📍 방문요양 플레이스 홍보가 중요한 이유</h4>
      <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
        <thead>
          <tr style="background: #f8fafc;">
            <th style="border: 1px solid #e2e8f0; padding: 12px;">항목</th>
            <th style="border: 1px solid #e2e8f0; padding: 12px;">설명</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style="border: 1px solid #e2e8f0; padding: 12px;"><strong>지역 검색 선점</strong></td>
            <td style="border: 1px solid #e2e8f0; padding: 12px;">"OO동 방문요양" 검색 시 블로그보다 먼저 노출됨</td>
          </tr>
          <tr>
            <td style="border: 1px solid #e2e8f0; padding: 12px;"><strong>즉시 확인 가능한 정보</strong></td>
            <td style="border: 1px solid #e2e8f0; padding: 12px;">전화번호·위치·운영시간·리뷰를 한 화면에서 확인</td>
          </tr>
          <tr>
            <td style="border: 1px solid #e2e8f0; padding: 12px;"><strong>첫인상 결정</strong></td>
            <td style="border: 1px solid #e2e8f0; padding: 12px;">블로그 방문 전 이미 신뢰 여부를 1차 판단</td>
          </tr>
          <tr>
            <td style="border: 1px solid #e2e8f0; padding: 12px;"><strong>리뷰의 힘</strong></td>
            <td style="border: 1px solid #e2e8f0; padding: 12px;">실제 이용자 후기가 쌓이면 신뢰도 급상승</td>
          </tr>
        </tbody>
      </table>
      
      <p>보호자들은 "방문요양 추천"보다 <strong>"OO구 방문요양", "OO동 방문요양"</strong>처럼 동네 단위로 검색합니다. 이때 플레이스 상단에 올라와 있으면, 블로그 글을 보기도 전에 눈에 먼저 들어옵니다.</p>
      
      <p>플레이스 정보가 꼼꼼히 채워져 있고 리뷰까지 있다면? <strong>"관리 잘 되는 센터"</strong>라는 인상을 즉시 줄 수 있습니다. 반대로 정보가 부실하거나 아예 등록이 안 돼 있다면, 신뢰를 잃는 건 순식간입니다.</p>
      
      <blockquote>
        "블로그가 '깊이 있는 신뢰'를 만든다면, 플레이스는 '첫 0.1초의 인상'을 결정합니다. 둘 다 있어야 보호자의 전화를 받을 수 있습니다."
      </blockquote>

      <div style="background: linear-gradient(135deg, #f0f9ff, #e0f2fe); padding: 25px; border-radius: 12px; margin: 30px 0; border: 1px solid #bae6fd;">
        <h4 style="color: #0369a1; margin: 0 0 15px 0; font-size: 16px;">🏆 케어넥 마케팅이 방문요양 홍보에 강한 이유</h4>
        <ul style="margin: 0; padding-left: 20px; color: #0c4a6e;">
          <li>요양보호사 교육원 직접 운영 → 업계 현장을 아는 마케터</li>
          <li>마케팅 14년 실전 경력 → 검증된 노하우</li>
          <li>실증 성과: 오픈 6개월 만에 수급자 70명 돌파, 2호점 확장 실적</li>
        </ul>
      </div>

      <h3>4. "우리는 소개로도 충분해요" — 이 말이 위험한 진짜 이유</h3>
      
      <p>적잖은 원장님들이 이렇게 말씀하십니다.</p>
      
      <p><strong>"지금도 소개로 꾸준히 들어오고 있어요. 굳이 온라인까지 신경 써야 할까요?"</strong></p>
      
      <p>소개는 분명 강력한 유입 경로입니다. 신뢰가 이미 검증된 고객이니까요. 하지만 소개에만 기댈 때 생기는 구조적 취약점이 있습니다.</p>
      
      <h4>⚠️ 소개 의존 구조의 세 가지 한계</h4>
      <ul>
        <li><strong>예측 불가능성</strong>: 이번 달 소개가 잘 들어왔다고, 다음 달에도 그렇다는 보장이 없습니다</li>
        <li><strong>경쟁 구도 변화</strong>: 주변 센터가 온라인 홍보를 시작하면 소개 받을 기회 자체가 줄어듭니다</li>
        <li><strong>성장 천장</strong>: 소개만으로는 특정 규모 이상으로 확장하기 어렵습니다</li>
      </ul>
      
      <p>지금도 방문요양센터 수는 계속 늘어나고 있습니다. 경쟁 센터가 온라인 홍보를 적극적으로 한다면, 보호자가 검색했을 때 그쪽이 먼저 눈에 들어오게 됩니다. <strong>소개를 받을 수 있는 기반 자체가 서서히 무너집니다.</strong></p>
      
      <p>방문요양 블로그 마케팅은 이런 불확실한 구조를 보완합니다. 검색에 꾸준히 노출되면 <strong>예측 가능한 유입 루트</strong>가 하나 더 생기는 셈입니다. 소개가 뜸해도 버틸 수 있는 체력이 생기죠.</p>
      
      <blockquote>
        "소개와 온라인, 더하기(+)가 아니라 곱하기(×)입니다. 두 채널이 맞물려 돌아갈 때 성장 곡선이 달라집니다."
      </blockquote>

      <h3>5. "조금 있다가 시작하지 뭐" — 그게 가장 비용이 큰 선택입니다</h3>
      
      <p>솔직하게 말씀드릴게요.</p>
      
      <p>온라인 홍보는 시작한다고 즉시 효과가 나는 구조가 아닙니다. 블로그 글이 검색 상위권에 자리를 잡으려면 꾸준한 누적이 필요하고, 플레이스 순위도 시간이 필요합니다. 보통 <strong>3~6개월 정도 꾸준히 운영해야</strong> 본격적인 효과가 나타납니다.</p>
      
      <h4>⏰ 시작 시점에 따른 효과 차이</h4>
      <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
        <thead>
          <tr style="background: #f8fafc;">
            <th style="border: 1px solid #e2e8f0; padding: 12px;">시작 시점</th>
            <th style="border: 1px solid #e2e8f0; padding: 12px;">효과 시작</th>
            <th style="border: 1px solid #e2e8f0; padding: 12px;">그동안 일어나는 일</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style="border: 1px solid #e2e8f0; padding: 12px;"><strong>지금 당장</strong></td>
            <td style="border: 1px solid #e2e8f0; padding: 12px;"><strong>3개월 후부터</strong></td>
            <td style="border: 1px solid #e2e8f0; padding: 12px;">경쟁사보다 먼저 노출 확보</td>
          </tr>
          <tr>
            <td style="border: 1px solid #e2e8f0; padding: 12px;"><strong>3개월 뒤에</strong></td>
            <td style="border: 1px solid #e2e8f0; padding: 12px;"><strong>6개월 후부터</strong></td>
            <td style="border: 1px solid #e2e8f0; padding: 12px;">그 사이 경쟁 센터가 자리 선점</td>
          </tr>
          <tr>
            <td style="border: 1px solid #e2e8f0; padding: 12px;"><strong>나중에...</strong></td>
            <td style="border: 1px solid #e2e8f0; padding: 12px;"><strong>더 늦게</strong></td>
            <td style="border: 1px solid #e2e8f0; padding: 12px;">뚫기 훨씬 어려운 구도 형성됨</td>
          </tr>
        </tbody>
      </table>
      
      <p>검색 상위를 먼저 차지한 센터는 좀처럼 밀려나지 않습니다. 후발 주자가 그 자리를 빼앗으려면 몇 배의 노력이 듭니다.</p>
      
      <p>지금 이 글을 읽고 계신다면, 이미 문제의식을 갖고 계신 겁니다. <strong>그 고민이 실제 행동으로 이어지느냐 아니냐가, 6개월 후 센터의 수급자 숫자를 바꿉니다.</strong></p>

      <div style="background: linear-gradient(135deg, #fef3c7, #fde68a); padding: 25px; border-radius: 12px; margin: 30px 0; border-left: 4px solid #f59e0b;">
        <h4 style="color: #92400e; margin: 0 0 10px 0;">💡 오늘 글의 핵심 요약</h4>
        <ol style="margin: 0; padding-left: 20px; color: #78350f;">
          <li>40~60대 보호자들은 <strong>검색으로 센터를 고릅니다.</strong> 검색에 없으면 애초에 선택지가 아닙니다.</li>
          <li>방문요양 블로그 홍보는 <strong>신뢰의 증거를 쌓는 과정</strong>입니다. 운영 철학과 케어 사례가 보호자를 설득합니다.</li>
          <li>방문요양 플레이스 마케팅은 <strong>첫인상을 좌우합니다.</strong> 지역 검색 상단에 올라야 전화를 받을 수 있습니다.</li>
          <li>'나중에'는 없습니다. <strong>하루라도 빨리 시작한 센터가 유리한 구도</strong>입니다.</li>
        </ol>
      </div>

      <h3>케어넥 마케팅이 방문요양 홍보에 나서는 이유</h3>
      
      <p>방문요양 홍보, 이제는 '할지 말지'를 고민할 단계가 아닙니다. <strong>'언제, 어떻게 시작할지'를 결정할 때</strong>입니다.</p>
      
      <p>저희 케어넥 마케팅은 요양보호사 교육원 운영 경험을 바탕으로 이 업계를 속속들이 알고 있습니다. 원장님이 하루에도 몇 번씩 마주치는 고민들, 보호자와의 첫 상담에서 느끼는 긴장감 — 그 현장을 직접 경험했습니다.</p>
      
      <p>그래서 저희의 목표는 하나입니다. <strong>좋은 서비스를 제공하는 센터가 제대로 알려지는 것.</strong> 광고 집행이 아니라, 진짜 수급자가 늘어나는 구조를 함께 만드는 것입니다.</p>
      
      <div style="background: linear-gradient(135deg, #f0f9ff, #e0f2fe); padding: 30px; border-radius: 12px; margin: 30px 0; text-align: center;">
        <h4 style="color: #0369a1; margin-bottom: 15px;">📞 무료 마케팅 진단 신청하기</h4>
        <p style="margin-bottom: 20px;">현재 검색 노출 상태, 경쟁 센터 비교 분석,<br>우리 센터에 맞는 블로그+플레이스 전략 설계까지<br><strong>진단 결과를 솔직하게 공유해 드립니다.</strong></p>
        <a href="/#contact" style="display: inline-block; background: linear-gradient(135deg, #3182f6, #2563eb); color: white; padding: 14px 32px; border-radius: 8px; font-weight: 600; text-decoration: none; transition: all 0.3s ease;">무료 마케팅 진단 신청 →</a>
        <p style="font-size: 14px; color: #64748b; margin-top: 15px;">진단 후 서비스 가입 의무는 전혀 없습니다.<br>궁금한 것만 여쭤보셔도 충분합니다.</p>
      </div>
      
      <p>원장님 센터가 보호자에게 먼저 <strong>'발견'되고, 기꺼이 '선택'받는 그날</strong>까지 — 케어넥 마케팅이 옆에서 함께하겠습니다. 💙</p>
    `
  }))
})

// Column Page HTML Generator Function
// 관련 칼럼: 같은 카테고리 최신순 → 부족하면 전체 최신순으로 채워 3개 (서버에서 실제 링크로 렌더링)
function getRelatedColumnsHTML(slug: string, category: string) {
  const others = COLUMNS.filter((col) => col.slug !== slug)
  const picked = [
    ...others.filter((col) => col.category === category),
    ...others.filter((col) => col.category !== category),
  ].slice(0, 3)
  return picked.map((col) =>
    '<div class="related-article">' +
      '<div class="related-article-category">' + col.category + '</div>' +
      '<h3><a href="/column/' + col.slug + '">' + col.title + '</a></h3>' +
    '</div>'
  ).join('')
}

function getColumnPageHTML({slug, id, title, description, category, date, modified = '', keywords, content}) {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Article",
    "headline": title,
    "description": description,
    "author": {
      "@type": "Organization",
      "name": "케어넥 마케팅",
      "url": "https://carenect.kr",
      "sameAs": [
        "https://blog.naver.com/carenect",
        "https://carenect.kr"
      ]
    },
    "publisher": {
      "@type": "Organization", 
      "name": "케어넥 마케팅",
      "url": "https://carenect.kr",
      "logo": {
        "@type": "ImageObject",
        "url": "https://carenect.kr/static/logo.png",
        "width": 200,
        "height": 60
      }
    },
    "datePublished": date.replace(/\./g, '-') + "T09:00:00+09:00",
    "dateModified": (modified || date).replace(/\./g, '-') + "T09:00:00+09:00",
    "articleSection": category,
    "keywords": keywords.join(', '),
    "wordCount": content.replace(/<[^>]*>/g, '').length,
    "inLanguage": "ko-KR",
    "mainEntityOfPage": {
      "@type": "WebPage",
      "@id": "https://carenect.kr/column/" + slug
    },
    "image": {
      "@type": "ImageObject",
      "url": "https://carenect.kr/static/og/" + slug + ".png",
      "width": 1200,
      "height": 630
    },
    "about": {
      "@type": "Thing",
      "name": "방문요양 마케팅",
      "description": "재가요양서비스 및 방문요양센터를 위한 디지털 마케팅 전략"
    }
  };

  return `
    <!DOCTYPE html>
    <html lang="ko">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${title} | 케어넥 마케팅</title>
        
        <!-- SEO Meta Tags -->
        <meta name="description" content="${description}">
        <meta name="keywords" content="${keywords.join(', ')}">
        <meta name="author" content="케어넥 마케팅">
        <meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1">
        <meta name="googlebot" content="index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1">
        <meta name="google-site-verification" content="g7bAcvJ2LXQWjFrGaAYylorVcYD4u2rgHXZjCD6XoFY">
        <link rel="canonical" href="https://carenect.kr/column/${slug}">
        
        <!-- Favicon -->
        <link rel="icon" type="image/png" sizes="32x32" href="/static/favicon-32x32.png">
        <link rel="icon" type="image/png" sizes="16x16" href="/static/favicon-16x16.png">
        <link rel="apple-touch-icon" sizes="180x180" href="/static/apple-touch-icon.png">
        <link rel="manifest" href="/static/site.webmanifest">
        <meta name="msapplication-TileColor" content="#3182f6">
        
        <!-- Open Graph Meta Tags -->
        <meta property="og:title" content="${title}">
        <meta property="og:description" content="${description}">
        <meta property="og:type" content="article">
        <meta property="og:url" content="https://carenect.kr/column/${slug}">
        <meta property="og:image" content="https://carenect.kr/static/og/${slug}.png">
        <meta property="og:image:width" content="1200">
        <meta property="og:image:height" content="630">
        <meta property="og:site_name" content="케어넥 마케팅">
        <meta property="article:author" content="케어넥 마케팅">
        <meta property="article:published_time" content="${date.replace(/\./g, '-')}">
        <meta property="article:section" content="${category}">
        <meta property="article:tag" content="${keywords.join(', ')}">
        
        <!-- Twitter Card Meta Tags -->
        <meta name="twitter:card" content="summary_large_image">
        <meta name="twitter:title" content="${title}">
        <meta name="twitter:description" content="${description}">
        <meta name="twitter:image" content="https://carenect.kr/static/og/${slug}.png">

        
        <!-- Structured Data -->
        <script type="application/ld+json">
        ${JSON.stringify(structuredData, null, 2)}
        </script>
        
        ${getAnalyticsScripts()}
        
        <!-- Fonts and Icons -->
        <link href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css" rel="stylesheet">
        <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
        
        <!-- Styles -->
        <link href="/static/style.css?v=20251028-2" rel="stylesheet">
    </head>
    <body>
        <!-- Header -->
        <header class="header" id="header">
            <div class="header-container">
                <div class="logo-section">
                    <div class="logo" onclick="window.location.href='/'">
                        <i class="fas fa-heartbeat"></i>
                        <span class="logo-text">케어넥 마케팅</span>
                    </div>
                </div>
                <nav class="nav-section">
                    <ul class="nav-menu">
                        <li><a href="/">홈</a></li>
                        <li><a href="/#about">소개</a></li>
                        <li><a href="/#services">서비스</a></li>
                        <li><a href="/#proof">실적</a></li>
                        <li><a href="/#faq">FAQ</a></li>
                        <li><a href="/column">칼럼</a></li>
                        <li><a href="/diagnosis">자가진단</a></li>
                        <li><a href="/#contact">상담신청</a></li>
                    </ul>
                </nav>
                <div class="cta-section">
                    <button class="cta-button" onclick="window.location.href='/#contact'">
                        <i class="fas fa-phone-alt"></i>
                        무료상담
                    </button>
                </div>
                <div class="mobile-menu-toggle">
                    <i class="fas fa-bars"></i>
                </div>
            </div>
        </header>

        <!-- Mobile Menu -->
        <div class="mobile-menu" id="mobile-menu">
            <div class="mobile-menu-content">
                <ul class="mobile-nav-menu">
                    <li><a href="/" onclick="closeMobileMenu()">홈</a></li>
                    <li><a href="/#about" onclick="closeMobileMenu()">소개</a></li>
                    <li><a href="/#services" onclick="closeMobileMenu()">서비스</a></li>
                    <li><a href="/#proof" onclick="closeMobileMenu()">실적</a></li>
                    <li><a href="/#faq" onclick="closeMobileMenu()">FAQ</a></li>
                    <li><a href="/column" onclick="closeMobileMenu()">칼럼</a></li>
                    <li><a href="/diagnosis" onclick="closeMobileMenu()">자가진단</a></li>
                    <li><a href="/#contact" onclick="closeMobileMenu()">상담신청</a></li>
                </ul>
            </div>
        </div>

        <!-- Main Content -->
        <main>
            <!-- Breadcrumb -->
            <nav class="breadcrumb-nav">
                <div class="container">
                    <div class="breadcrumb">
                        <a href="/" class="breadcrumb-link">홈</a>
                        <span class="breadcrumb-separator">/</span>
                        <a href="/column" class="breadcrumb-link">칼럼</a>
                        <span class="breadcrumb-separator">/</span>
                        <span class="breadcrumb-current">${title}</span>
                    </div>
                </div>
            </nav>

            <!-- Article Header -->
            <section class="article-header">
                <div class="container">
                    <div class="article-meta">
                        <span class="article-category">${category}</span>
                        <span class="article-date">
                            <i class="fas fa-calendar"></i>
                            ${date}${modified ? ' (' + modified + ' 수정)' : ''}
                        </span>
                    </div>
                    <h1 class="article-title">${title}</h1>
                    <p class="article-description">${description}</p>
                    
                    <!-- Share Buttons -->
                    <div class="share-buttons">
                        <button class="share-button" onclick="shareKakao()">
                            <i class="fas fa-comment"></i>
                            카카오톡
                        </button>
                        <button class="share-button" onclick="copyURL()">
                            <i class="fas fa-link"></i>
                            URL 복사
                        </button>
                    </div>
                </div>
            </section>

            <!-- Article Content -->
            <article class="article-content">
                <div class="container">
                    <div class="content-wrapper">
                        ${content}
                    </div>
                </div>
            </article>

            <!-- 자가진단 유도 -->
            <section class="column-diagnosis-cta">
                <div class="container">
                    <a href="/diagnosis" style="display:block;max-width:800px;margin:0 auto 40px;padding:28px 32px;border-radius:16px;background:linear-gradient(135deg,#eff6ff,#dbeafe);border:1px solid #bfdbfe;text-decoration:none;color:#1e3a8a;">
                        <p style="font-size:0.9rem;font-weight:700;color:#2563eb;margin:0 0 6px;">무료 · 3분 · 10문항</p>
                        <p style="font-size:1.25rem;font-weight:800;margin:0 0 8px;">우리 센터 온라인 홍보, 몇 점일까요?</p>
                        <p style="color:#374151;margin:0 0 14px;line-height:1.7;">네이버 플레이스·블로그·후기 관리 상태를 10개 질문으로 점검하고, 바로 고칠 점을 알려드립니다.</p>
                        <span style="font-weight:700;color:#2563eb;">자가진단 시작하기 →</span>
                    </a>
                </div>
            </section>

            <!-- CTA Section -->
            <section class="column-cta-section">
                <div class="container">
                    <div class="cta-content">
                        <h2>더 자세한 마케팅 전략이 궁금하신가요?</h2>
                        <p>1:1 맞춤 컨설팅으로 귀하의 센터에 최적화된 마케팅 전략을 제안해 드립니다.</p>
                        <button class="primary-button" onclick="window.location.href='/#contact'">
                            <i class="fas fa-calendar-alt"></i>
                            무료 상담 신청하기
                        </button>
                    </div>
                </div>
            </section>

            <!-- Related Articles -->
            <section class="related-articles">
                <div class="container">
                    <h2>관련 칼럼</h2>
                    <div class="related-grid">
                        ${getRelatedColumnsHTML(slug, category)}
                    </div>
                </div>
            </section>
        </main>

        <!-- Footer -->
        <footer class="footer">
            <div class="container">
                <div class="footer-content">
                    <div class="footer-info">
                        <div class="footer-logo">
                            <i class="fas fa-heartbeat"></i>
                            <span>케어넥 마케팅</span>
                        </div>
                        <p>실버산업 전문 마케팅으로 더 많은 고객과 만나보세요.</p>
                    </div>
                    <div class="footer-contact">
                        <h4>연락처</h4>
                        <p><i class="fas fa-envelope"></i> join@carenect.kr</p>
                    </div>
                </div>
                <div class="footer-bottom">
                    <div class="footer-company-info">
                        <p class="copyright">&copy; 2026 케어넥 마케팅. All Rights Reserved.</p>
                        <br>
                        <p class="company-details">
                            운영사: 블랙라운드 | 서비스 브랜드: 케어넥 마케팅<br>
                            대표: 조인웅 | 사업자등록번호: 713-16-00878 | 통신판매업 신고: 제2019-용인기흥-0886호<br>
                            주소: 경기도 용인시 기흥구 예현로 15
                        </p>
                    </div>
                </div>
            </div>
        </footer>

        <!-- Scroll to Top Button -->
        <button class="scroll-to-top" id="scrollToTop" onclick="scrollToTop()">
            <i class="fas fa-chevron-up"></i>
        </button>

        <!-- JavaScript -->
        <script src="/static/app.js?v=20261206"></script>
        
        <script>
        // Article-specific JavaScript
        function shareKakao() {
            if (navigator.share) {
                navigator.share({
                    title: "${title.replace(/'/g, "\\'").replace(/"/g, '\\"')}",
                    text: "${description.replace(/'/g, "\\'").replace(/"/g, '\\"')}",
                    url: window.location.href
                });
            } else {
                copyURL();
            }
        }
        
        function copyURL() {
            navigator.clipboard.writeText(window.location.href).then(() => {
                alert('URL이 복사되었습니다.');
            });
        }
        
        </script>
    </body>
    </html>
  `
}

// Main page
app.get('/', (c) => {
  return c.html(`
    <!DOCTYPE html>
    <html lang="ko">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        
        <!-- Google Search Console 사이트 소유권 확인 -->
        <meta name="google-site-verification" content="g7bAcvJ2LXQWjFrGaAYylorVcYD4u2rgHXZjCD6XoFY" />
        
        <!-- 네이버 웹마스터 도구 사이트 소유권 확인 -->
        <meta name="naver-site-verification" content="38ac4c38bb0aa85bef3a07f82984a7f72cf1bb02" />
        
        <title>케어넥 마케팅 - 방문요양, 주간보호, 요양원 등 실버산업 홍보, 마케팅 전문</title>
        <meta name="description" content="케어넥 마케팅은 방문요양, 주간보호, 요양원, 재가요양 등 실버산업 전문 마케팅 대행업체입니다. SEO 최적화, SNS 마케팅, 구글/네이버 광고로 신규 고객 창출과 매출 증대를 돕습니다.">
        <meta name="keywords" content="케어넥 마케팅, 방문요양 마케팅, 방문요양 홍보, 주간보호 마케팅, 주간보호 홍보, 요양원 홍보, 요양원 마케팅, 재가요양 마케팅, 실버산업 마케팅, 방문요양 광고, 주간보호 광고, 요양센터 홍보, 노인요양 마케팅, 방문간병 홍보, 실버산업 홍보">
        <meta name="author" content="케어넥 마케팅">
        <meta name="theme-color" content="#3182f6">
        
        <!-- Favicon -->
        <link rel="icon" type="image/png" sizes="32x32" href="/static/favicon-32x32.png">
        <link rel="icon" type="image/png" sizes="16x16" href="/static/favicon-16x16.png">
        <link rel="apple-touch-icon" sizes="180x180" href="/static/apple-touch-icon.png">
        <link rel="manifest" href="/static/site.webmanifest">
        <meta name="msapplication-TileColor" content="#3182f6">
        
        <!-- Open Graph / Facebook -->
        <meta property="og:type" content="website">
        <meta property="og:url" content="https://carenect.kr">
        <meta property="og:title" content="케어넥 마케팅 - 방문요양, 주간보호, 요양원 등 실버산업 홍보, 마케팅 전문">
        <meta property="og:description" content="방문요양, 주간보호, 요양원, 재가요양 등 실버산업 전문 마케팅 대행업체. SEO, SNS, 검색광고로 신규 고객 창출과 매출 증대를 경험하세요.">
        <meta property="og:image" content="https://carenect.kr/static/og-image.jpg">
        
        <!-- Twitter -->
        <meta property="twitter:card" content="summary_large_image">
        <meta property="twitter:url" content="https://carenect.kr">
        <meta property="twitter:title" content="케어넥 마케팅 - 방문요양, 주간보호, 요양원 등 실버산업 홍보, 마케팅 전문">
        <meta property="twitter:description" content="방문요양, 주간보호, 요양원, 재가요양 등 실버산업 전문 마케팅 대행업체. SEO, SNS, 검색광고로 신규 고객 창출과 매출 증대를 경험하세요.">
        <meta property="twitter:image" content="https://carenect.kr/static/og-image.jpg">
        
        <!-- Structured Data (JSON-LD) -->
        <script type="application/ld+json">
        {
          "@context": "https://schema.org",
          "@type": "Organization",
          "name": "케어넥 마케팅",
          "url": "https://carenect.kr",
          "logo": "https://carenect.kr/static/logo.png",
          "description": "방문요양, 주간보호, 요양원, 재가요양 등 실버산업 전문 마케팅 대행업체 케어넥 마케팅입니다. SEO 최적화, SNS 마케팅, 검색광고로 신규 고객 창출을 돕습니다.",
          "sameAs": [
            "https://carenect.kr"
          ],
          "contactPoint": {
            "@type": "ContactPoint",
            "contactType": "고객 서비스",
            "areaServed": "KR",
            "availableLanguage": "Korean"
          },
          "address": {
            "@type": "PostalAddress",
            "addressCountry": "KR",
            "addressLocality": "대한민국"
          },
          "hasOfferCatalog": {
            "@type": "OfferCatalog",
            "name": "실버산업 전문 마케팅 서비스 (방문요양, 주간보호, 요양원, 재가요양)",
            "itemListElement": [
              {
                "@type": "Offer",
                "itemOffered": {
                  "@type": "Service",
                  "name": "방문요양 마케팅",
                  "description": "방문요양센터 홍보 및 신규 고객 유치를 위한 전문 마케팅 서비스"
                }
              },
              {
                "@type": "Offer",
                "itemOffered": {
                  "@type": "Service",
                  "name": "주간보호센터 마케팅",
                  "description": "주간보호센터 홍보 및 이용자 유치를 위한 전문 마케팅 서비스"
                }
              },
              {
                "@type": "Offer",
                "itemOffered": {
                  "@type": "Service",
                  "name": "요양원 마케팅",
                  "description": "요양원 홍보 및 입소자 유치를 위한 전문 마케팅 서비스"
                }
              },
              {
                "@type": "Offer",
                "itemOffered": {
                  "@type": "Service",
                  "name": "재가요양 마케팅",
                  "description": "재가요양서비스 홍보 및 고객 유치를 위한 전문 마케팅 서비스"
                }
              },
              {
                "@type": "Offer",
                "itemOffered": {
                  "@type": "Service", 
                  "name": "실버산업 마케팅 컨설팅",
                  "description": "실버산업 전반의 마케팅 전략 수립 및 컨설팅 서비스"
                }
              }
            ]
          }
        }
        </script>
        
        <!-- WebSite 스키마: 구글 검색 결과에 한글 사이트명 표시 -->
        <script type="application/ld+json">
        {
          "@context": "https://schema.org",
          "@type": "WebSite",
          "name": "케어넥 마케팅",
          "alternateName": ["CareNect", "케어넥"],
          "url": "https://carenect.kr",
          "description": "방문요양, 주간보호, 요양원 등 실버산업 전문 마케팅",
          "inLanguage": "ko-KR",
          "potentialAction": {
            "@type": "SearchAction",
            "target": {
              "@type": "EntryPoint",
              "urlTemplate": "https://carenect.kr/column?q={search_term_string}"
            },
            "query-input": "required name=search_term_string"
          }
        }
        </script>
        
        ${getAnalyticsScripts()}
        
        <!-- Fonts -->
        <link rel="preconnect" href="https://cdn.jsdelivr.net">
        <link href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css" rel="stylesheet">
        <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
        
        <!-- Styles -->
        <link href="/static/style.css?v=20251028-2" rel="stylesheet">
    </head>
    <body>
        <!-- Header -->
        <header class="header" id="header">
            <div class="header-container">
                <div class="logo-section">
                    <div class="logo" onclick="window.location.href='/'">
                        <i class="fas fa-heartbeat"></i>
                        <span class="logo-text">케어넥 마케팅</span>
                    </div>
                </div>
                <nav class="nav-section">
                    <ul class="nav-menu">
                        <li><a href="#home">홈</a></li>
                        <li><a href="#about">소개</a></li>
                        <li><a href="#services">서비스</a></li>
                        <li><a href="#proof">실적</a></li>
                        <li><a href="#faq">FAQ</a></li>
                        <li><a href="/column">칼럼</a></li>
                        <li><a href="/diagnosis">자가진단</a></li>
                        <li><a href="#contact">상담신청</a></li>
                    </ul>
                </nav>
                <div class="cta-section">
                    <button class="cta-button" onclick="scrollToContact()">
                        <i class="fas fa-phone-alt"></i>
                        무료상담
                    </button>
                </div>
                <div class="mobile-menu-toggle">
                    <i class="fas fa-bars"></i>
                </div>
            </div>
        </header>

        <!-- Mobile Menu -->
        <div class="mobile-menu" id="mobile-menu">
            <div class="mobile-menu-content">
                <ul class="mobile-nav-menu">
                    <li><a href="#home" onclick="closeMobileMenu()">홈</a></li>
                    <li><a href="#about" onclick="closeMobileMenu()">소개</a></li>
                    <li><a href="#services" onclick="closeMobileMenu()">서비스</a></li>
                    <li><a href="#proof" onclick="closeMobileMenu()">실적</a></li>
                    <li><a href="#faq" onclick="closeMobileMenu()">FAQ</a></li>
                    <li><a href="/column" onclick="closeMobileMenu()">칼럼</a></li>
                    <li><a href="/diagnosis" onclick="closeMobileMenu()">자가진단</a></li>
                    <li><a href="#contact" onclick="closeMobileMenu()">상담신청</a></li>
                </ul>
            </div>
        </div>

        <main>
            <!-- Section 1: H1 헤드라인 -->
            <section id="home" class="hero-section">
                <div class="hero-background"></div>
                <div class="hero-content">
                    <div class="container">
                        <h1 class="hero-title">
                            <span class="typewriter" id="typewriter-text"></span><br>
                            <span class="highlight">방문요양부터 요양원까지,</span><br>
                            실버산업은 마케팅 전문가가 필요합니다.
                        </h1>
                        <p class="hero-subtitle">
                            전문 지식과 실전 경험으로 검증된 마케팅 전략으로<br>
                            귀하의 센터가 지역 최고가 될 수 있도록 돕겠습니다.
                        </p>
                        <div class="hero-actions">
                            <button class="primary-button" onclick="scrollToContact()">
                                <i class="fas fa-calendar-alt"></i>
                                무료 상담 신청하기
                            </button>
                            <button class="secondary-button" onclick="scrollToServices()">
                                <i class="fas fa-play-circle"></i>
                                서비스 자세히 보기
                            </button>
                        </div>
                    </div>
                </div>
            </section>

            <!-- ── 자가진단 배너 ── -->
            <section style="background:linear-gradient(135deg,#0f172a 0%,#1e3a8a 60%,#1d4ed8 100%);padding:36px 20px;position:relative;overflow:hidden;">
                <!-- 배경 장식 -->
                <div style="position:absolute;top:-40px;right:-40px;width:200px;height:200px;background:rgba(255,255,255,0.04);border-radius:50%;pointer-events:none;"></div>
                <div style="position:absolute;bottom:-30px;left:-20px;width:140px;height:140px;background:rgba(255,255,255,0.03);border-radius:50%;pointer-events:none;"></div>

                <div style="max-width:760px;margin:0 auto;display:flex;flex-wrap:wrap;align-items:center;gap:28px;">
                    <!-- 왼쪽 텍스트 -->
                    <div style="flex:1;min-width:240px;">
                        <div style="display:inline-flex;align-items:center;gap:7px;background:rgba(255,255,255,0.12);border:1px solid rgba(255,255,255,0.2);border-radius:99px;padding:5px 14px;font-size:0.78rem;font-weight:600;color:#93c5fd;margin-bottom:14px;">
                            <i class="fas fa-stethoscope" style="font-size:0.75rem;"></i> 무료 1분 진단
                        </div>
                        <h2 style="font-size:1.35rem;font-weight:800;color:#fff;line-height:1.4;margin-bottom:10px;word-break:keep-all;">
                            우리 센터 온라인 경쟁력,<br>
                            <span style="color:#60a5fa;">지금 몇 점인지 아시나요?</span>
                        </h2>
                        <p style="font-size:0.9rem;color:#bfdbfe;line-height:1.65;word-break:keep-all;">
                            10개 질문, 1분이면 점수 확인 완료.<br>
                            연락처 없이 바로 무료로 진단해드립니다.
                        </p>
                    </div>

                    <!-- 오른쪽 CTA -->
                    <div style="display:flex;flex-direction:column;gap:12px;align-items:flex-start;">
                        <a href="/diagnosis" style="display:inline-flex;align-items:center;gap:10px;background:#fff;color:#1d4ed8;font-size:1rem;font-weight:800;padding:16px 28px;border-radius:14px;text-decoration:none;box-shadow:0 4px 20px rgba(0,0,0,0.25);transition:transform 0.2s;" onmouseover="this.style.transform='scale(1.03)'" onmouseout="this.style.transform='scale(1)'">
                            <i class="fas fa-chart-bar"></i>
                            무료 자가진단 시작하기 →
                        </a>
                        <p style="font-size:0.78rem;color:#93c5fd;margin:0;">
                            <i class="fas fa-lock" style="margin-right:4px;font-size:0.72rem;"></i>가입 없이, 연락처 입력 없이 끝까지 무료
                        </p>
                    </div>
                </div>
            </section>

            <!-- Section 2: 자기소개 -->
            <section id="about" class="about-section">
                <div class="container">
                    <div class="section-header">
                        <h2 class="section-title">신뢰할 수 있는 전문가</h2>
                        <p class="section-subtitle">수많은 센터와 교육원의 성공을 이끌어온 경험</p>
                    </div>
                    <div class="about-content">
                        <div class="about-text">
                            <h3>수많은 센터와 교육원의 마케팅을 대행하며 증명했습니다.</h3>
                            <p class="about-description">
                                <strong>'높은 이해도'가 어떻게 '높은 상담 전환율'로 이어지는지를 보여드립니다.</strong>
                            </p>
                            <div class="about-features">
                                <div class="feature-item animate-on-scroll">
                                    <i class="fas fa-chart-line"></i>
                                    <div class="feature-content">
                                        <h4>실버산업 전문성</h4>
                                        <p>단순한 마케팅이 아닌, 실버산업만의 특성을 깊이 이해한 전문 마케팅</p>
                                    </div>
                                </div>
                                <div class="feature-item animate-on-scroll">
                                    <i class="fas fa-bullseye"></i>
                                    <div class="feature-content">
                                        <h4>높은 전환율</h4>
                                        <p>업계 평균보다 3배 높은 상담 전환율과 고객 유치 성과</p>
                                    </div>
                                </div>
                                <div class="feature-item animate-on-scroll">
                                    <i class="fas fa-handshake"></i>
                                    <div class="feature-content">
                                        <h4>신뢰할 수 있는 파트너</h4>
                                        <p><span class="counter" data-count="50">0</span>여 개 센터의 성공적인 마케팅 대행 경험과 지속적인 파트너십</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="about-image">
                            <div class="image-placeholder">
                                <i class="fas fa-users"></i>
                                <p>전문가와의<br>만남</p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <!-- Section 3: 서비스 -->
            <section id="services" class="services-section">
                <div class="container">
                    <div class="section-header">
                        <h2 class="section-title">고객의 모든 동선에 귀사를 <br class="mobile-br"><strong style="color: #dc2626;">'찾아올 수밖에 없는 이유'</strong>를 <br class="mobile-br">만듭니다</h2>
                        <p class="section-subtitle">검색부터 SNS까지, 이탈 없는 <strong>'올인원 마케팅 생태계'</strong></p>
                    </div>
                    <div class="services-content">
                        <div class="services-intro">
                            <div class="intro-highlight animate-on-scroll" style="animation-delay: 0.1s;">
                                <div class="highlight-header">
                                    <span class="highlight-number">01</span>
                                    <span class="highlight-category">Search (발견)</span>
                                </div>
                                <h3 class="highlight-title">검색하는 순간, 가장 먼저 보이는 <strong>'대표님 업체'</strong></h3>
                                <p class="highlight-description">
                                    고객이 니즈를 느낀 그 순간, 경쟁사가 아닌 귀사가 정답으로 제시됩니다. 단순 노출을 넘어 클릭을 부르는 키워드 선점 전략으로 고객의 시선을 사로잡습니다.
                                </p>
                            </div>
                            <div class="intro-arrow animate-on-scroll" style="animation-delay: 0.2s;">
                                <i class="fas fa-arrow-down"></i>
                            </div>
                            <div class="intro-highlight animate-on-scroll" style="animation-delay: 0.3s;">
                                <div class="highlight-header">
                                    <span class="highlight-number">02</span>
                                    <span class="highlight-category">Contents (설득)</span>
                                </div>
                                <h3 class="highlight-title">블로그, 유튜브, 인스타, 스레드... 어디서든 증명되는 전문성</h3>
                                <p class="highlight-description">
                                    긴 호흡의 설득은 블로그와 유튜브로, 빠른 소통과 확산은 인스타와 스레드로. 각 채널 특성에 맞춘 최적화된 콘텐츠가 귀사를 <strong>'믿을 수 있는 대세'</strong>로 만듭니다.
                                </p>
                            </div>
                            <div class="intro-arrow animate-on-scroll" style="animation-delay: 0.4s;">
                                <i class="fas fa-arrow-down"></i>
                            </div>
                            <div class="intro-highlight intro-result animate-on-scroll" style="animation-delay: 0.5s;">
                                <div class="highlight-header">
                                    <span class="highlight-number">03</span>
                                    <span class="highlight-category">Conversion (전환)</span>
                                </div>
                                <h3 class="highlight-title">높아진 브랜드 위상은 <strong style="color: #dc2626;">'망설임 없는 선택'</strong>을 만듭니다</h3>
                                <p class="highlight-description">
                                    단순히 이름만 알리는 것이 아닙니다. <strong>"여기는 진짜네"</strong>라는 확실한 인지도는 가격 비교를 무의미하게 만들고, 자연스럽게 구매와 문의 버튼을 누르게 합니다.
                                </p>
                            </div>
                        </div>
                        <div class="services-grid">
                            <div class="service-card animate-on-scroll">
                                <div class="service-icon">
                                    <i class="fab fa-google"></i>
                                </div>
                                <h3>검색 엔진 최적화</h3>
                                <ul>
                                    <li>지역 키워드 상위 노출</li>
                                    <li>네이버 블로그 1페이지 진입</li>
                                    <li>플레이스 순위 향상</li>
                                </ul>
                                <div class="service-result">
                                    <span class="result-tag">결과</span>
                                    <p>검색 노출 <span class="counter" data-count="300">0</span>% 증가</p>
                                </div>
                            </div>
                            <div class="service-card animate-on-scroll">
                                <div class="service-icon">
                                    <i class="fab fa-youtube"></i>
                                </div>
                                <h3>유튜브 쇼츠채널 운영</h3>
                                <ul>
                                    <li>전문 콘텐츠 기획/제작</li>
                                    <li>채널 브랜딩 및 최적화</li>
                                    <li>구독자 및 조회수 증대</li>
                                    <li>신뢰도 향상 콘텐츠</li>
                                </ul>
                                <div class="service-result">
                                    <span class="result-tag">결과</span>
                                    <p>브랜드 신뢰도 <span class="counter" data-count="250">0</span>% 향상</p>
                                </div>
                            </div>
                            <div class="service-card animate-on-scroll">
                                <div class="service-icon">
                                    <i class="fas fa-bullhorn"></i>
                                </div>
                                <h3>통합 마케팅</h3>
                                <ul>
                                    <li>SNS 마케팅 (인스타그램, 스레드 등)</li>
                                    <li>온라인 광고 운영</li>
                                    <li>콘텐츠 마케팅 전략</li>
                                    <li>브랜드 아이덴티티 구축</li>
                                </ul>
                                <div class="service-result">
                                    <span class="result-tag">결과</span>
                                    <p>상담 문의 <span class="counter" data-count="400">0</span>% 증가</p>
                                </div>
                            </div>
                            <div class="service-card animate-on-scroll">
                                <div class="service-icon">
                                    <i class="fas fa-laptop-code"></i>
                                </div>
                                <h3>홈페이지 제작</h3>
                                <ul>
                                    <li>신뢰감 있는 전문 홈페이지 디자인</li>
                                    <li>모바일 최적화 반응형 웹사이트</li>
                                    <li>상담 문의 시스템 구축</li>
                                    <li>검색엔진 최적화(SEO) 기본 설정</li>
                                </ul>
                                <div class="service-result">
                                    <span class="result-tag">결과</span>
                                    <p>브랜드 신뢰도 <span class="counter" data-count="350">0</span>% 향상</p>
                                </div>
                                <a href="https://warmcare-sample.pages.dev/" target="_blank" class="service-example-btn">
                                    <i class="fas fa-external-link-alt"></i> 제작 예시보기
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <!-- Section 4: 사회적 증거 -->
            <section id="proof" class="proof-section">
                <div class="container">
                    <div class="section-header">
                        <h2 class="section-title">결과로 증명하는 실력</h2>
                        <p class="section-subtitle">저희는 '결과'로 실력을 증명합니다</p>
                    </div>
                    <div class="proof-content">
                        <div class="proof-highlight">
                            <div class="highlight-card">
                                <h3>'OO지역 방문요양' 키워드</h3>
                                <div class="achievement">
                                    <div class="achievement-item">
                                        <span class="rank rank-counter" data-target="1">10위</span>
                                        <span class="platform">블로그 1페이지</span>
                                    </div>
                                    <div class="achievement-item">
                                        <span class="rank rank-counter" data-target="1">10위</span>
                                        <span class="platform">플레이스</span>
                                    </div>
                                </div>
                                <p style="text-align: center; font-size: 18px; color: #ffffff; font-weight: 600; margin-top: 24px; line-height: 1.6;">
                                    <strong>대표님의 센터도 지역 최고의 키워드를<br>선점할 수 있습니다.</strong>
                                </p>
                            </div>
                        </div>
                        <div class="proof-stats">
                            <div class="stat-item animate-on-scroll">
                                <div class="stat-number"><span class="counter" data-count="50">0</span>+</div>
                                <div class="stat-label">성공 사례</div>
                            </div>
                            <div class="stat-item animate-on-scroll">
                                <div class="stat-number"><span class="counter" data-count="300">0</span>%</div>
                                <div class="stat-label">평균 문의 증가율</div>
                            </div>
                            <div class="stat-item animate-on-scroll">
                                <div class="stat-number"><span class="counter" data-count="95">0</span>%</div>
                                <div class="stat-label">고객 만족도</div>
                            </div>
                            <div class="stat-item animate-on-scroll">
                                <div class="stat-number"><span class="counter" data-count="24">0</span>개월</div>
                                <div class="stat-label">평균 계약 기간</div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <!-- Section 5: FAQ -->
            <section id="faq" class="faq-section">
                <div class="container">
                    <div class="section-header">
                        <h2 class="section-title">자주 묻는 질문</h2>
                        <p class="section-subtitle"><strong>모든 질문에 답해드립니다.</strong><br><strong>마케팅 효과부터 진행 과정까지, 모든 것을 투명하게 공개합니다.</strong></p>
                    </div>
                    <div class="faq-content">
                        <div class="faq-item">
                            <button class="faq-question" onclick="toggleFAQ(this)">
                                <h3>Q. 온라인 마케팅, 정말 효과가 있나요?</h3>
                                <i class="fas fa-chevron-down faq-arrow"></i>
                            </button>
                            <div class="faq-answer">
                                <p>네, 확실한 효과가 있습니다. 현재 대부분의 보호자들이 요양 서비스를 찾을 때 온라인 검색을 먼저 이용합니다. 저희가 진행한 50여 개 센터 중 평균적으로 상담 문의가 3배 이상 증가했으며, 그 중 70% 이상이 실제 이용고객으로 전환되었습니다.</p>
                            </div>
                        </div>
                        <div class="faq-item">
                            <button class="faq-question" onclick="toggleFAQ(this)">
                                <h3>Q. 정확히 어떤 일을 해주시나요?</h3>
                                <i class="fas fa-chevron-down faq-arrow"></i>
                            </button>
                            <div class="faq-answer">
                                <p>네이버 블로그 운영, 유튜브 쇼츠 채널 개설 및 관리, SNS 마케팅(인스타그램, 스레드 등), 온라인 광고 운영 등을 통합적으로 진행합니다. 특히 '지역명 + 방문요양', '지역명 + 요양원' 등 핵심 키워드에서 상위 노출되도록 하여 자연스럽게 상담 문의가 들어올 수 있도록 합니다.</p>
                            </div>
                        </div>
                        <div class="faq-item">
                            <button class="faq-question" onclick="toggleFAQ(this)">
                                <h3>Q. 온라인 마케팅, 꼭 해야 할까요?</h3>
                                <i class="fas fa-chevron-down faq-arrow"></i>
                            </button>
                            <div class="faq-answer">
                                <p>현재 실버산업 시장에서 온라인 마케팅은 선택이 아닌 필수가 되었습니다. 경쟁 센터들이 이미 온라인에서 적극적으로 고객을 확보하고 있기 때문에, 온라인 마케팅 없이는 뒤처질 수밖에 없습니다. 특히 코로나 이후 비대면 상담이 일반화되면서 온라인 존재감은 더욱 중요해졌습니다.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <!-- Section 6: Column Preview -->
            <section class="column-preview-section">
                <div class="container">
                    <div class="section-header">
                        <h2 class="section-title">전문 칼럼</h2>
                        <p class="section-subtitle"><strong>더 깊이 있는 정보가 필요하시다면 실전 경험으로</strong><br><strong>채운 저희의 전문 칼럼을 확인해 보세요.</strong></p>
                    </div>
                    <div class="column-preview-content">
                        <div class="column-cta">
                            <button class="column-preview-button" onclick="window.location.href='/column'">
                                <i class="fas fa-newspaper"></i>
                                전문 칼럼 보기
                            </button>
                        </div>
                    </div>
                </div>
            </section>

            <!-- Section 7: CTA -->
            <section id="contact" class="contact-section">
                <div class="container">
                    <div class="contact-content">
                        <div class="contact-text">
                            <h2 class="contact-title">
                                지금 상담을 신청한다고 해서<br>
                                꼭 계약해야 하는 것은 아닙니다.
                            </h2>
                            <p class="contact-description">
                                대표님의 현재 상황을 진단하고, 경쟁사보다 한 발<br>
                                앞서나갈 수 있는 마케팅 전략을 편하게 들어보세요.
                            </p>
                            <div class="contact-benefits">
                                <div class="benefit-item">
                                    <i class="fas fa-check-circle"></i>
                                    <span>무료 현황 진단 및 분석</span>
                                </div>
                                <div class="benefit-item">
                                    <i class="fas fa-check-circle"></i>
                                    <span>맞춤형 마케팅 전략 제안</span>
                                </div>
                                <div class="benefit-item">
                                    <i class="fas fa-check-circle"></i>
                                    <span>경쟁사 분석 리포트 제공</span>
                                </div>
                            </div>
                        </div>
                        <div class="contact-form-container">
                            <form class="contact-form" id="contactForm">
                                <h3>무료상담 신청하기</h3>
                                <div class="form-group">
                                    <label for="name">성함 *</label>
                                    <input type="text" id="name" name="name" required>
                                </div>
                                <div class="form-group">
                                    <label for="phone">연락처 *</label>
                                    <input type="tel" id="phone" name="phone" required>
                                </div>
                                <div class="form-group">
                                    <label for="email">이메일 *</label>
                                    <input type="email" id="email" name="email" required placeholder="example@email.com">
                                </div>
                                <div class="form-group">
                                    <label for="company">센터명/기관명</label>
                                    <input type="text" id="company" name="company">
                                </div>
                                <div class="form-group">
                                    <label for="message">문의사항</label>
                                    <textarea id="message" name="message" rows="4" placeholder="현재 상황이나 궁금한 점을 자유롭게 작성해주세요."></textarea>
                                </div>
                                <div class="form-group privacy-agreement">
                                    <label class="checkbox-label">
                                        <input type="checkbox" id="privacyAgree" name="privacyAgree" required>
                                        <span class="checkmark"></span>
                                        <span class="label-text">[필수] 개인정보 수집 및 이용에 동의합니다. <a href="#" onclick="openPrivacyModal(event)">내용보기</a></span>
                                    </label>
                                </div>
                                <button type="submit" class="form-submit-button">
                                    <i class="fas fa-paper-plane"></i>
                                    무료상담 신청하기
                                </button>
                                <p class="form-notice">
                                    * 상담 신청 후 24시간 내에 연락드립니다.
                                </p>
                            </form>
                        </div>
                    </div>
                </div>
            </section>
        </main>

        <!-- Footer -->
        <footer class="footer">
            <div class="container">
                <div class="footer-content">
                    <div class="footer-info">
                        <div class="footer-logo">
                            <i class="fas fa-heartbeat"></i>
                            <span>케어넥 마케팅</span>
                        </div>
                        <p>실버산업 전문 마케팅으로 더 많은 고객과 만나보세요.</p>
                    </div>
                    <div class="footer-contact">
                        <h4>연락처</h4>
                        <p><i class="fas fa-envelope"></i> join@carenect.kr</p>
                    </div>
                </div>
                <div class="footer-bottom">
                    <div class="footer-company-info">
                        <p class="copyright">&copy; 2026 케어넥 마케팅. All Rights Reserved.</p>
                        <br>
                        <p class="company-details">
                            운영사: 블랙라운드 | 서비스 브랜드: 케어넥 마케팅<br>
                            대표: 조인웅 | 사업자등록번호: 713-16-00878 | 통신판매업 신고: 제2019-용인기흥-0886호<br>
                            주소: 경기도 용인시 기흥구 예현로 15
                        </p>
                    </div>
                </div>
            </div>
        </footer>

        <!-- Scroll to Top Button -->
        <button class="scroll-to-top" id="scrollToTop" onclick="scrollToTop()">
            <i class="fas fa-chevron-up"></i>
        </button>

        <!-- Privacy Policy Modal -->
        <div class="modal-overlay" id="privacyModal">
            <div class="modal-content">
                <div class="modal-header">
                    <h3>개인정보 수집 및 이용 동의</h3>
                    <button class="modal-close" onclick="closePrivacyModal()">&times;</button>
                </div>
                <div class="modal-body">
                    <h4>1. 수집하는 개인정보 항목</h4>
                    <p>필수항목: 성함, 연락처, 이메일<br>선택항목: 센터명/기관명, 문의사항</p>
                    
                    <h4>2. 개인정보의 수집 및 이용 목적</h4>
                    <p>- 상담 서비스 제공 및 상담 내용 확인<br>- 서비스 관련 안내 및 문의사항 답변<br>- 마케팅 서비스 제안 및 정보 제공</p>
                    
                    <h4>3. 개인정보의 보유 및 이용 기간</h4>
                    <p>수집된 개인정보는 <strong>수집일로부터 1년간</strong> 보유되며, 이후 지체 없이 파기합니다. 단, 관계 법령에 따라 보존할 필요가 있는 경우 해당 기간 동안 보관합니다.</p>
                    
                    <h4>4. 동의 거부권 및 불이익</h4>
                    <p>귀하는 개인정보 수집 및 이용에 대한 동의를 거부할 권리가 있습니다. 다만, 필수 항목에 대한 동의를 거부하실 경우 상담 서비스 이용이 제한될 수 있습니다.</p>
                    
                    <h4>5. 개인정보 처리 위탁</h4>
                    <p>당사는 서비스 향상을 위해 개인정보를 외부에 위탁하여 처리할 수 있으며, 위탁 시 관계 법령에 따라 안전하게 관리될 수 있도록 필요한 조치를 취합니다.</p>
                    
                    <h4>6. 개인정보 보호책임자</h4>
                    <p>성명: 조인웅<br>연락처: join@carenect.kr</p>
                </div>
                <div class="modal-footer">
                    <button class="modal-btn" onclick="closePrivacyModal()">확인</button>
                </div>
            </div>
        </div>

        <!-- Scripts -->
        <script src="/static/app.js?v=20261206"></script>
        
        <script>
        // Privacy Modal Functions
        function openPrivacyModal(event) {
            event.preventDefault();
            document.getElementById('privacyModal').classList.add('active');
            document.body.style.overflow = 'hidden';
        }
        
        function closePrivacyModal() {
            document.getElementById('privacyModal').classList.remove('active');
            document.body.style.overflow = '';
        }
        
        // Close modal on outside click
        document.getElementById('privacyModal').addEventListener('click', function(e) {
            if (e.target === this) {
                closePrivacyModal();
            }
        });
        </script>
    </body>
    </html>
  `)
})

export default app