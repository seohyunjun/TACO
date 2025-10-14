import axios from 'axios';

/**
 * 분석된 트윗 정보를 Slack으로 전송합니다.
 *
 * @param {Object} data - 전송할 데이터
 * @param {string} data.originalText - 원문 트윗
 * @param {string} data.translation - 한국어 번역
 * @param {string} data.stockImpact - 주가 영향도
 * @param {Array<string>} data.affectedSectors - 영향 받는 섹터
 * @param {string} data.timestamp - 트윗 작성 시간
 * @param {string} data.url - 트윗 URL
 * @returns {Promise<void>}
 */
export async function sendToSlack(data) {
  const SLACK_WEBHOOK_URL = process.env.SLACK_WEBHOOK_URL;

  if (!SLACK_WEBHOOK_URL) {
    throw new Error('SLACK_WEBHOOK_URL이 설정되지 않았습니다.');
  }

  // 영향도에 따른 이모지 및 색상 선택
  const impactEmoji = getImpactEmoji(data.stockImpact);
  const impactColor = getImpactColor(data.stockImpact);

  // Slack 메시지 포맷팅
  const message = {
    blocks: [
      {
        type: 'header',
        text: {
          type: 'plain_text',
          text: `${impactEmoji} 트럼프 새 트윗 감지`,
          emoji: true
        }
      },
      {
        type: 'section',
        fields: [
          {
            type: 'mrkdwn',
            text: `*주가 영향:*\n${data.stockImpact || '분석 중'}`
          },
          {
            type: 'mrkdwn',
            text: `*영향도:*\n${data.impactLevel || '알 수 없음'}`
          }
        ]
      },
      {
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: `*원문:*\n${data.originalText}`
        }
      },
      {
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: `*번역:*\n${data.translation}`
        }
      }
    ],
    attachments: [
      {
        color: impactColor,
        blocks: [
          {
            type: 'section',
            text: {
              type: 'mrkdwn',
              text: `*AI 분석:*\n${data.analysis || '분석 정보 없음'}`
            }
          },
          {
            type: 'section',
            text: {
              type: 'mrkdwn',
              text: `*영향 받는 섹터:*\n${
                data.affectedSectors && data.affectedSectors.length > 0
                  ? data.affectedSectors.map(sector => `• ${sector}`).join('\n')
                  : '해당 없음'
              }`
            }
          },
          {
            type: 'context',
            elements: [
              {
                type: 'mrkdwn',
                text: `작성 시간: ${formatTimestamp(data.timestamp)} | <${data.url}|트윗 보기>`
              }
            ]
          }
        ]
      }
    ]
  };

  try {
    await axios.post(SLACK_WEBHOOK_URL, message, {
      headers: {
        'Content-Type': 'application/json'
      },
      timeout: 10000
    });

    console.log('Slack 메시지 전송 완료');
  } catch (error) {
    if (error.response) {
      console.error('Slack API 오류:', error.response.status, error.response.data);
      throw new Error(`Slack API 오류: ${error.response.status}`);
    } else if (error.request) {
      console.error('Slack 요청 실패:', error.message);
      throw new Error('Slack 요청 실패');
    } else {
      console.error('Slack 메시지 전송 오류:', error.message);
      throw error;
    }
  }
}

/**
 * 주가 영향도에 따른 이모지 반환
 */
function getImpactEmoji(impact) {
  const emojiMap = {
    '긍정적': '📈',
    '부정적': '📉',
    '중립적': '➡️',
    '분석 실패': '⚠️'
  };
  return emojiMap[impact] || '📊';
}

/**
 * 주가 영향도에 따른 색상 반환
 */
function getImpactColor(impact) {
  const colorMap = {
    '긍정적': '#36a64f', // 녹색
    '부정적': '#ff0000', // 빨간색
    '중립적': '#ffcc00', // 노란색
    '분석 실패': '#cccccc' // 회색
  };
  return colorMap[impact] || '#3AA3E3';
}

/**
 * 타임스탬프를 읽기 쉬운 형식으로 변환
 */
function formatTimestamp(timestamp) {
  if (!timestamp) return '알 수 없음';

  try {
    const date = new Date(timestamp);
    return date.toLocaleString('ko-KR', {
      timeZone: 'Asia/Seoul',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  } catch (error) {
    return timestamp;
  }
}

/**
 * 간단한 텍스트 메시지를 Slack으로 전송합니다.
 */
export async function sendSimpleMessage(text) {
  const SLACK_WEBHOOK_URL = process.env.SLACK_WEBHOOK_URL;

  if (!SLACK_WEBHOOK_URL) {
    throw new Error('SLACK_WEBHOOK_URL이 설정되지 않았습니다.');
  }

  try {
    await axios.post(
      SLACK_WEBHOOK_URL,
      { text },
      {
        headers: { 'Content-Type': 'application/json' },
        timeout: 10000
      }
    );

    console.log('Slack 간단 메시지 전송 완료');
  } catch (error) {
    console.error('Slack 메시지 전송 오류:', error.message);
    throw error;
  }
}
