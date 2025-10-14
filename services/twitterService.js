import axios from 'axios';

/**
 * 트럼프의 트윗을 가져옵니다.
 *
 * 참고: Twitter API v2는 유료화되어 있습니다.
 * 이 코드는 RapidAPI의 Twitter API를 사용합니다.
 * 대안으로 nitter.net의 RSS 피드나 다른 서비스를 사용할 수 있습니다.
 *
 * @param {string} lastTweetId - 마지막으로 확인한 트윗 ID
 * @returns {Promise<Array>} 새로운 트윗 배열
 */
export async function fetchTrumpTweets(lastTweetId) {
  const RAPIDAPI_KEY = process.env.RAPIDAPI_KEY;
  const TRUMP_USERNAME = process.env.TRUMP_USERNAME || 'realDonaldTrump';
  const TRUMP_USER_ID = '25073877'; // realDonaldTrump의 user_id

  if (!RAPIDAPI_KEY) {
    throw new Error('RAPIDAPI_KEY가 설정되지 않았습니다.');
  }

  try {
    // RapidAPI의 Twitter241 API 사용 - user-tweets 엔드포인트
    const response = await axios.get(
      `https://twitter241.p.rapidapi.com/user-tweets`,
      {
        params: {
          user: TRUMP_USER_ID,
          count: 5  // 최근 5개만 가져오기
        },
        headers: {
          'x-rapidapi-key': RAPIDAPI_KEY,
          'x-rapidapi-host': 'twitter241.p.rapidapi.com'
        },
        timeout: 10000
      }
    );

    if (!response.data || !response.data.result || !response.data.result.timeline) {
      console.log('트윗 데이터를 찾을 수 없습니다.');
      return [];
    }

    const timeline = response.data.result.timeline;
    const entries = timeline.instructions.find(inst => inst.type === 'TimelineAddEntries')?.entries || [];

    // 트윗 데이터 추출
    const tweets = entries
      .filter(entry => entry.entryId.startsWith('tweet-'))
      .map(entry => {
        const tweetResult = entry.content?.itemContent?.tweet_results?.result;
        if (!tweetResult) return null;

        const legacy = tweetResult.legacy;
        const tweetId = tweetResult.rest_id;

        // note_tweet이 있으면 전체 텍스트 사용, 없으면 full_text 사용
        let text = legacy.full_text;
        if (tweetResult.note_tweet?.note_tweet_results?.result?.text) {
          text = tweetResult.note_tweet.note_tweet_results.result.text;
        }

        return {
          id: tweetId,
          text: text,
          created_at: legacy.created_at,
          url: `https://twitter.com/${TRUMP_USERNAME}/status/${tweetId}`
        };
      })
      .filter(tweet => tweet !== null);

    // 새로운 트윗만 필터링
    let newTweets = tweets;
    if (lastTweetId) {
      newTweets = tweets.filter(tweet => tweet.id > lastTweetId);
    }

    // 가장 최근 트윗만 반환 (최신순으로 정렬된 상태에서 첫 번째만)
    if (newTweets.length > 0) {
      return [newTweets[0]];
    }

    return [];

  } catch (error) {
    if (error.response) {
      console.error('Twitter API 오류:', error.response.status, error.response.data);
      throw new Error(`Twitter API 오류: ${error.response.status}`);
    } else if (error.request) {
      console.error('Twitter API 요청 실패:', error.message);
      throw new Error('Twitter API 요청 실패');
    } else {
      console.error('트윗 가져오기 오류:', error.message);
      throw error;
    }
  }
}

/**
 * RSS 피드를 사용하는 대안 방법 (Nitter 사용)
 * Nitter는 트위터의 프라이버시 친화적인 대안 프론트엔드입니다.
 */
export async function fetchTrumpTweetsFromRSS(lastTweetId) {
  const TRUMP_USERNAME = process.env.TRUMP_USERNAME || 'realDonaldTrump';
  const NITTER_INSTANCE = process.env.NITTER_INSTANCE || 'nitter.net';

  try {
    const response = await axios.get(
      `https://${NITTER_INSTANCE}/${TRUMP_USERNAME}/rss`,
      { timeout: 10000 }
    );

    // RSS 파싱은 추가 라이브러리가 필요합니다 (rss-parser 등)
    // 여기서는 간단한 구조만 제공합니다
    console.log('RSS 피드 방식은 rss-parser 패키지가 필요합니다.');
    return [];

  } catch (error) {
    console.error('RSS 피드 가져오기 오류:', error.message);
    throw error;
  }
}
