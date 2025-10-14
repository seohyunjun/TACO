# 트럼프 트윗 모니터링 및 주가 영향 분석 스케줄러

도널드 트럼프의 트윗을 1분마다 모니터링하고, OpenAI API를 사용하여 주가에 미치는 영향을 분석한 후 Slack으로 알림을 보내는 자동화 시스템입니다.

## 주요 기능

- **실시간 모니터링**: 1분마다 트럼프의 새로운 트윗을 확인합니다.
- **AI 분석**: OpenAI GPT-4를 활용하여 트윗 내용이 주가에 미치는 영향을 분석합니다.
- **한국어 번역**: 트윗 원문을 자연스러운 한국어로 번역합니다.
- **영향도 평가**: 긍정적/부정적/중립적 영향과 영향도 수준을 평가합니다.
- **섹터 분석**: 영향을 받을 수 있는 산업 섹터와 기업을 식별합니다.
- **Slack 알림**: 시각적으로 보기 좋은 포맷으로 Slack에 알림을 전송합니다.

## 설치 방법

### 1. 저장소 클론 및 패키지 설치

```bash
cd taco
npm install
```

### 2. 환경 변수 설정

`.env.example` 파일을 `.env`로 복사하고 필요한 값을 입력합니다:

```bash
cp .env.example .env
```

`.env` 파일을 편집하여 다음 값들을 설정하세요:

```env
OPENAI_API_KEY=your_openai_api_key_here
SLACK_WEBHOOK_URL=your_slack_webhook_url_here
RAPIDAPI_KEY=your_rapidapi_key_here
TRUMP_USERNAME=realDonaldTrump
```

## API 키 발급 방법

### 1. OpenAI API 키

1. [OpenAI Platform](https://platform.openai.com/) 에 접속합니다.
2. 계정을 생성하거나 로그인합니다.
3. API Keys 메뉴에서 새 API 키를 생성합니다.
4. 생성된 키를 `.env` 파일의 `OPENAI_API_KEY`에 입력합니다.

**비용**: GPT-4o-mini 모델 사용 시 매우 저렴합니다. (약 $0.15/1M input tokens)

### 2. Slack Webhook URL

1. [Slack API](https://api.slack.com/messaging/webhooks) 페이지에 접속합니다.
2. "Create your Slack app" 버튼을 클릭합니다.
3. "From scratch" 선택 후 앱 이름과 워크스페이스를 지정합니다.
4. "Incoming Webhooks" 기능을 활성화합니다.
5. "Add New Webhook to Workspace" 버튼을 클릭하고 알림을 받을 채널을 선택합니다.
6. 생성된 Webhook URL을 복사하여 `.env` 파일의 `SLACK_WEBHOOK_URL`에 입력합니다.

### 3. RapidAPI 키 (Twitter API 접근용)

트위터 API가 유료화되어 있어, RapidAPI를 통해 접근합니다:

1. [RapidAPI](https://rapidapi.com/) 에 가입합니다.
2. 검색창에서 "twitter" 또는 "twitter241"를 검색합니다.
3. 적절한 Twitter API (추천: twitter241)를 선택하고 구독합니다.
4. API 키를 복사하여 `.env` 파일의 `RAPIDAPI_KEY`에 입력합니다.

**참고**:
- 대부분의 Twitter API는 무료 티어를 제공합니다 (제한된 요청 수).
- 트럼프의 현재 트위터 계정 상태를 확인하고 `TRUMP_USERNAME`을 업데이트하세요.

## 사용 방법

### 1. 개발 모드로 실행

터미널에서 직접 실행하여 로그를 실시간으로 확인합니다:

```bash
npm run dev
```

**종료 방법**: `Ctrl + C` (Windows/Linux) 또는 `Cmd + C` (Mac)를 눌러 프로세스를 종료합니다.

### 2. 프로덕션 모드로 실행

```bash
npm start
```

**종료 방법**: `Ctrl + C` (Windows/Linux) 또는 `Cmd + C` (Mac)를 눌러 프로세스를 종료합니다.

### 3. 백그라운드 실행 (PM2 사용 - 권장)

서버에서 계속 실행되어야 하는 경우 PM2를 사용합니다.

#### PM2 설치

```bash
npm install -g pm2
```

#### 애플리케이션 시작

ecosystem 설정 파일을 사용하여 시작:

```bash
npm run pm2:start
# 또는
pm2 start ecosystem.config.cjs
```

단일 명령어로 시작하려면:

```bash
pm2 start index.js --name trump-tweet-monitor
```

#### 시스템 재부팅 시 자동 실행 설정

```bash
pm2 save
pm2 startup
```

위 명령어 실행 후 표시되는 명령어를 복사하여 실행하세요.

#### 로그 확인

```bash
# npm 스크립트 사용
npm run pm2:logs

# 또는 직접 명령어 사용
pm2 logs trump-tweet-monitor

# 최근 로그만 확인
pm2 logs trump-tweet-monitor --lines 100

# 파일 로그 확인
tail -f logs/pm2-combined.log
```

#### 상태 확인

```bash
npm run pm2:status
# 또는
pm2 status
```

#### 종료 방법

```bash
# npm 스크립트 사용
npm run pm2:stop

# 또는 직접 명령어 사용
pm2 stop trump-tweet-monitor

# 애플리케이션 삭제 (중지 + PM2 목록에서 제거)
pm2 delete trump-tweet-monitor

# 모든 PM2 프로세스 중지
pm2 stop all

# 모든 PM2 프로세스 삭제
pm2 delete all
```

#### 재시작

```bash
# npm 스크립트 사용
npm run pm2:restart

# 또는 직접 명령어 사용
pm2 restart trump-tweet-monitor

# 코드 변경 후 0-downtime 재시작
pm2 reload trump-tweet-monitor
```

### 4. 백그라운드 실행 (Linux - systemd)

Linux 시스템에서 systemd를 사용하여 서비스로 실행할 수 있습니다.

#### systemd 설정

1. `trump-tweet-monitor.service` 파일을 편집하여 경로와 사용자명을 수정:

```bash
# YOUR_USERNAME을 실제 사용자명으로 변경
# /path/to/trump-tweet-monitor를 실제 프로젝트 경로로 변경
```

2. 서비스 파일을 systemd 디렉토리로 복사:

```bash
sudo cp trump-tweet-monitor.service /etc/systemd/system/
```

3. 서비스 시작:

```bash
# 서비스 활성화 및 시작
sudo systemctl enable trump-tweet-monitor
sudo systemctl start trump-tweet-monitor

# 상태 확인
sudo systemctl status trump-tweet-monitor

# 로그 확인
sudo journalctl -u trump-tweet-monitor -f

# 재시작
sudo systemctl restart trump-tweet-monitor

# 중지
sudo systemctl stop trump-tweet-monitor
```

### 5. 동작 확인

애플리케이션이 정상적으로 실행되면 다음과 같은 로그가 출력됩니다:

```
트럼프 트윗 모니터링 스케줄러가 시작되었습니다. (1분마다 확인)
트윗 확인 중... 2025-10-14 15:30:00
```

새로운 트윗이 감지되면 Slack으로 알림이 전송됩니다.

## 프로젝트 구조

```
taco/
├── index.js                      # 메인 애플리케이션 (스케줄러)
├── services/
│   ├── twitterService.js         # 트위터 API 연동
│   ├── openaiService.js          # OpenAI API 연동 및 분석
│   └── slackService.js           # Slack Webhook 연동
├── package.json                  # 프로젝트 설정 및 의존성
├── .env.example                  # 환경 변수 예시
├── .env                          # 실제 환경 변수 (gitignore)
└── README.md                     # 프로젝트 문서
```

## 작동 원리

1. **스케줄링**: `node-cron`을 사용하여 1분마다 `checkNewTweets()` 함수를 실행합니다.

2. **트윗 수집**: RapidAPI의 Twitter API를 통해 트럼프의 최근 트윗을 가져옵니다.

3. **새 트윗 필터링**: 마지막으로 확인한 트윗 ID와 비교하여 새로운 트윗만 필터링합니다.

4. **AI 분석**: OpenAI GPT-4를 사용하여:
   - 트윗을 한국어로 번역
   - 주가 영향도 평가 (긍정적/부정적/중립적)
   - 영향 수준 판단 (높음/중간/낮음)
   - 영향 받는 산업 섹터 식별
   - 상세 분석 제공

5. **Slack 알림**: 분석된 정보를 보기 좋은 형식으로 Slack에 전송합니다.

## Slack 알림 예시

```
📈 트럼프 새 트윗 감지

주가 영향: 긍정적
영향도: 높음

원문: "Great news for American manufacturing!"

번역: "미국 제조업에 좋은 소식입니다!"

AI 분석:
미국 제조업에 대한 긍정적 발언으로, 관련 기업들의 주가에
긍정적 영향을 미칠 가능성이 있습니다.

영향 받는 섹터:
• 제조업
• 철강
• 자동차

작성 시간: 2025-10-13 20:30:00 | 트윗 보기
```

## 주의사항

1. **API 비용**: OpenAI API와 Twitter API는 유료입니다. 무료 티어의 제한을 확인하세요.

2. **Rate Limiting**: API 요청 제한을 초과하지 않도록 주의하세요.

3. **트위터 계정**: 트럼프의 트위터 계정 상태가 변경될 수 있으니 주기적으로 확인하세요.

4. **보안**: `.env` 파일을 절대 공개 저장소에 업로드하지 마세요.

5. **법적 고지**: 이 도구는 교육 목적으로 제공됩니다. 실제 투자 결정에 사용하기 전에 전문가와 상담하세요.

## 문제 해결

### 트윗을 가져올 수 없음

- RapidAPI 키가 올바른지 확인하세요.
- Twitter API 구독 상태를 확인하세요.
- `TRUMP_USERNAME` 환경 변수가 올바른지 확인하세요.

### OpenAI API 오류

- API 키가 유효한지 확인하세요.
- OpenAI 계정에 크레딧이 있는지 확인하세요.

### Slack 알림이 오지 않음

- Webhook URL이 올바른지 확인하세요.
- Slack 앱이 해당 채널에 접근 권한이 있는지 확인하세요.

## 라이선스

ISC

## 기여

이슈와 풀 리퀘스트는 언제나 환영합니다!
