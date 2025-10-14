import cron from 'node-cron';
import dotenv from 'dotenv';
import { fetchTrumpTweets } from './services/twitterService.js';
import { analyzeStockImpact } from './services/openaiService.js';
import { sendToSlack } from './services/slackService.js';
import { logInfo, logError, logSuccess } from './utils/logger.js';

dotenv.config();

// 마지막으로 확인한 트윗 ID 저장
let lastTweetId = null;

async function checkNewTweets() {
  try {
    logInfo(`트럼프 트윗 확인 중...`);

    const tweets = await fetchTrumpTweets(lastTweetId);

    if (!tweets || tweets.length === 0) {
      logInfo('새로운 트윗이 없습니다.');
      return;
    }

    logInfo(`${tweets.length}개의 새로운 트윗을 발견했습니다.`);

    // 각 트윗에 대해 분석 및 슬랙 전송
    for (const tweet of tweets) {
      try {
        logInfo(`트윗 분석 시작: ${tweet.id}`);
        logInfo(`트윗 내용: ${tweet.text.substring(0, 100)}...`);

        // OpenAI로 주가 영향 분석
        const analysis = await analyzeStockImpact(tweet.text);

        logInfo(`AI 분석 완료 - 주가 영향: ${analysis.stockImpact}, 영향도: ${analysis.impactLevel}`);

        // 슬랙으로 전송
        await sendToSlack({
          originalText: tweet.text,
          translation: analysis.translation,
          stockImpact: analysis.stockImpact,
          impactLevel: analysis.impactLevel,
          affectedSectors: analysis.affectedSectors,
          analysis: analysis.analysis,
          timestamp: tweet.created_at,
          url: tweet.url
        });

        logSuccess(`트윗 분석 및 Slack 전송 완료: ${tweet.id}`);

        // 마지막 트윗 ID 업데이트
        if (!lastTweetId || tweet.id > lastTweetId) {
          lastTweetId = tweet.id;
          logInfo(`마지막 트윗 ID 업데이트: ${lastTweetId}`);
        }
      } catch (error) {
        logError(`트윗 처리 중 오류 발생 (ID: ${tweet.id}): ${error.message}`);
      }
    }

  } catch (error) {
    logError(`트윗 확인 중 오류 발생: ${error.message}`);
  }
}

// 1분마다 실행
cron.schedule('* * * * *', async () => {
  await checkNewTweets();
});

logInfo('=== 트럼프 트윗 모니터링 스케줄러 시작 ===');
logInfo('1분마다 새로운 트윗을 확인합니다.');
logInfo(`로그 파일 위치: logs/monitor.log`);

// 즉시 한 번 실행
checkNewTweets();
