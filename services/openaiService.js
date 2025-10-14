import OpenAI from 'openai';

let openai = null;

/**
 * OpenAI 클라이언트를 초기화합니다 (지연 초기화)
 */
function getOpenAIClient() {
  if (!openai) {
    if (!process.env.OPENAI_API_KEY) {
      throw new Error('OPENAI_API_KEY가 설정되지 않았습니다.');
    }
    openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    });
  }
  return openai;
}

/**
 * 트윗 내용을 분석하여 주가에 미치는 영향을 평가합니다.
 *
 * @param {string} tweetText - 분석할 트윗 텍스트
 * @returns {Promise<Object>} 분석 결과 (한국어 번역, 주가 영향, 영향 받는 섹터)
 */
export async function analyzeStockImpact(tweetText) {
  const client = getOpenAIClient();

  try {
    const prompt = `다음은 도널드 트럼프의 트윗입니다. 이 트윗을 분석하여 다음 정보를 JSON 형식으로 제공해주세요:

트윗 원문: "${tweetText}"

요청사항:
1. 한국어 번역 (자연스럽고 정확하게)
2. 주가 영향도 (긍정적/부정적/중립적)
3. 영향도 수준 (높음/중간/낮음)
4. 영향을 받을 수 있는 산업 섹터나 기업들
5. 간단한 분석 설명 (2-3문장)

응답은 반드시 다음 JSON 형식으로만 작성해주세요:
{
  "translation": "한국어 번역",
  "stockImpact": "긍정적/부정적/중립적",
  "impactLevel": "높음/중간/낮음",
  "affectedSectors": ["섹터1", "섹터2", ...],
  "analysis": "분석 설명"
}`;

    const response = await client.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: '당신은 금융 시장과 정치가 주가에 미치는 영향을 분석하는 전문가입니다. 트럼프의 발언과 정책이 특정 산업과 기업에 어떤 영향을 미칠지 분석합니다.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.3,
      max_tokens: 1000,
      response_format: { type: 'json_object' }
    });

    const result = JSON.parse(response.choices[0].message.content);

    return {
      translation: result.translation || '번역 실패',
      stockImpact: result.stockImpact || '중립적',
      impactLevel: result.impactLevel || '낮음',
      affectedSectors: result.affectedSectors || [],
      analysis: result.analysis || '분석 정보 없음'
    };

  } catch (error) {
    console.error('OpenAI API 오류:', error.message);

    // OpenAI API 실패 시 기본 응답 반환
    return {
      translation: tweetText,
      stockImpact: '분석 실패',
      impactLevel: '알 수 없음',
      affectedSectors: [],
      analysis: `OpenAI API 오류로 분석에 실패했습니다: ${error.message}`
    };
  }
}

/**
 * 여러 트윗을 배치로 분석합니다.
 *
 * @param {Array<string>} tweets - 트윗 텍스트 배열
 * @returns {Promise<Array<Object>>} 분석 결과 배열
 */
export async function analyzeBatchStockImpact(tweets) {
  const results = [];

  for (const tweet of tweets) {
    try {
      const result = await analyzeStockImpact(tweet);
      results.push(result);

      // API Rate Limit을 피하기 위한 딜레이
      await new Promise(resolve => setTimeout(resolve, 1000));
    } catch (error) {
      console.error('배치 분석 중 오류:', error.message);
      results.push({
        translation: tweet,
        stockImpact: '분석 실패',
        impactLevel: '알 수 없음',
        affectedSectors: [],
        analysis: '분석 실패'
      });
    }
  }

  return results;
}
