import cron from 'node-cron';
import dotenv from 'dotenv';
import { fetchTrumpPosts } from './services/truthSocialService.js';
import { analyzeStockImpact } from './services/openaiService.js';
import { sendToSlack } from './services/slackService.js';
import { logInfo, logError, logSuccess } from './utils/logger.js';

dotenv.config();

// 마지막으로 확인한 포스트 ID 저장
let lastPostId = null;

async function checkNewPosts() {
  try {
    logInfo(`트럼프 Truth Social 포스트 확인 중...`);

    const posts = await fetchTrumpPosts(lastPostId);

    if (!posts || posts.length === 0) {
      logInfo('새로운 포스트가 없습니다.');
      return;
    }

    logInfo(`${posts.length}개의 새로운 포스트를 발견했습니다.`);

    // 각 포스트에 대해 분석 및 슬랙 전송
    for (const post of posts) {
      try {
        logInfo(`포스트 분석 시작: ${post.id}`);
        logInfo(`포스트 내용: ${post.text.substring(0, 100)}...`);

        // OpenAI로 주가 영향 분석
        const analysis = await analyzeStockImpact(post.text);

        logInfo(`AI 분석 완료 - 주가 영향: ${analysis.stockImpact}, 영향도: ${analysis.impactLevel}`);

        // 슬랙으로 전송
        await sendToSlack({
          originalText: post.text,
          translation: analysis.translation,
          stockImpact: analysis.stockImpact,
          impactLevel: analysis.impactLevel,
          affectedSectors: analysis.affectedSectors,
          analysis: analysis.analysis,
          timestamp: post.created_at,
          url: post.url
        });

        logSuccess(`포스트 분석 및 Slack 전송 완료: ${post.id}`);

        // 마지막 포스트 ID 업데이트
        if (!lastPostId || parseInt(post.id) > parseInt(lastPostId)) {
          lastPostId = post.id;
          logInfo(`마지막 포스트 ID 업데이트: ${lastPostId}`);
        }
      } catch (error) {
        logError(`포스트 처리 중 오류 발생 (ID: ${post.id}): ${error.message}`);
      }
    }

  } catch (error) {
    logError(`포스트 확인 중 오류 발생: ${error.message}`);
  }
}

// 1분마다 실행
cron.schedule('* * * * *', async () => {
  await checkNewPosts();
});

logInfo('=== 트럼프 Truth Social 모니터링 스케줄러 시작 ===');
logInfo('1분마다 새로운 포스트를 확인합니다.');
logInfo(`로그 파일 위치: logs/monitor.log`);

// 즉시 한 번 실행
checkNewPosts();
