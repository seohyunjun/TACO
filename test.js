import dotenv from 'dotenv';
import { analyzeStockImpact } from './services/openaiService.js';
import { sendToSlack } from './services/slackService.js';

dotenv.config();

// 테스트용 샘플 트윗
const sampleTweets = [
  {
    id: '1',
    text: 'Great news for American manufacturing! New trade deals will bring jobs back.',
    created_at: new Date().toISOString(),
    url: 'https://twitter.com/realDonaldTrump/status/test1'
  },
  {
    id: '2',
    text: 'Big Tech companies need to pay their fair share in taxes!',
    created_at: new Date().toISOString(),
    url: 'https://twitter.com/realDonaldTrump/status/test2'
  }
];

async function testAnalysis() {
  console.log('=== 트럼프 트윗 분석 테스트 시작 ===\n');

  for (const tweet of sampleTweets) {
    console.log(`\n트윗 ${tweet.id} 분석 중...`);
    console.log(`원문: ${tweet.text}\n`);

    try {
      // OpenAI 분석
      const analysis = await analyzeStockImpact(tweet.text);

      console.log('분석 결과:');
      console.log(`- 번역: ${analysis.translation}`);
      console.log(`- 주가 영향: ${analysis.stockImpact}`);
      console.log(`- 영향도: ${analysis.impactLevel}`);
      console.log(`- 영향 섹터: ${analysis.affectedSectors.join(', ')}`);
      console.log(`- 분석: ${analysis.analysis}`);

      // Slack 전송
      console.log('\nSlack으로 전송 중...');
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

      console.log('✓ Slack 전송 완료!');

      // API Rate Limit 방지를 위한 딜레이
      await new Promise(resolve => setTimeout(resolve, 2000));

    } catch (error) {
      console.error(`✗ 오류 발생: ${error.message}`);
    }
  }

  console.log('\n=== 테스트 완료 ===');
  process.exit(0);
}

testAnalysis();
