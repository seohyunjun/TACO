import Parser from 'rss-parser';

/**
 * 트럼프의 Truth Social 포스트를 RSS 피드로 가져옵니다.
 *
 * trumpstruth.org는 Defending Democracy Together에서 제공하는
 * 트럼프 Truth Social 포스트의 공개 아카이브입니다.
 *
 * @param {string} lastPostId - 마지막으로 확인한 포스트 ID (pubDate 기준)
 * @returns {Promise<Array>} 새로운 포스트 배열
 */
export async function fetchTrumpPosts(lastPostId) {
  const RSS_FEED_URL = 'https://trumpstruth.org/feed';

  try {
    const parser = new Parser({
      customFields: {
        item: ['guid', 'pubDate', 'link']
      }
    });

    const feed = await parser.parseURL(RSS_FEED_URL);

    if (!feed || !feed.items || feed.items.length === 0) {
      console.log('Truth Social 포스트 데이터를 찾을 수 없습니다.');
      return [];
    }

    // 포스트 데이터 변환
    const posts = feed.items.map(item => {
      // RSS에서 제공하는 고유 ID (pubDate를 ID로 사용)
      const postId = new Date(item.pubDate).getTime().toString();

      return {
        id: postId,
        text: item.contentSnippet || item.content || item.title,
        created_at: item.pubDate,
        url: item.link || item.guid,
        title: item.title
      };
    });

    // 새로운 포스트만 필터링 (pubDate 기준으로 최신 것만)
    let newPosts = posts;
    if (lastPostId) {
      newPosts = posts.filter(post => parseInt(post.id) > parseInt(lastPostId));
    }

    // 최신 포스트 하나만 반환
    if (newPosts.length > 0) {
      // 날짜 기준 내림차순 정렬 (가장 최신 것이 먼저)
      newPosts.sort((a, b) => parseInt(b.id) - parseInt(a.id));
      return [newPosts[0]];
    }

    return [];

  } catch (error) {
    console.error('Truth Social RSS 피드 오류:', error.message);
    throw new Error(`Truth Social RSS 피드 오류: ${error.message}`);
  }
}

/**
 * 날짜 범위로 포스트를 가져오는 함수
 * @param {string} startDate - 시작 날짜 (YYYY-MM-DD)
 * @param {string} endDate - 종료 날짜 (YYYY-MM-DD)
 * @returns {Promise<Array>} 포스트 배열
 */
export async function fetchTrumpPostsByDateRange(startDate, endDate) {
  const RSS_FEED_URL = `https://trumpstruth.org/feed?start_date=${startDate}&end_date=${endDate}`;

  try {
    const parser = new Parser({
      customFields: {
        item: ['guid', 'pubDate', 'link']
      }
    });

    const feed = await parser.parseURL(RSS_FEED_URL);

    if (!feed || !feed.items || feed.items.length === 0) {
      console.log('지정된 날짜 범위의 포스트를 찾을 수 없습니다.');
      return [];
    }

    return feed.items.map(item => {
      const postId = new Date(item.pubDate).getTime().toString();

      return {
        id: postId,
        text: item.contentSnippet || item.content || item.title,
        created_at: item.pubDate,
        url: item.link || item.guid,
        title: item.title
      };
    });

  } catch (error) {
    console.error('Truth Social RSS 피드 오류:', error.message);
    throw new Error(`Truth Social RSS 피드 오류: ${error.message}`);
  }
}
