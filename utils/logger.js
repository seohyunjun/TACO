import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const LOG_DIR = path.join(__dirname, '..', 'logs');
const LOG_FILE = path.join(LOG_DIR, 'monitor.log');

// logs 디렉토리가 없으면 생성
if (!fs.existsSync(LOG_DIR)) {
  fs.mkdirSync(LOG_DIR, { recursive: true });
}

/**
 * 로그 파일에 메시지를 기록합니다.
 */
function writeToFile(level, message) {
  const timestamp = new Date().toISOString();
  const logMessage = `[${timestamp}] [${level}] ${message}\n`;

  try {
    fs.appendFileSync(LOG_FILE, logMessage);
  } catch (error) {
    console.error('로그 파일 쓰기 실패:', error.message);
  }
}

/**
 * INFO 레벨 로그
 */
export function logInfo(message) {
  console.log(message);
  writeToFile('INFO', message);
}

/**
 * ERROR 레벨 로그
 */
export function logError(message) {
  console.error(message);
  writeToFile('ERROR', message);
}

/**
 * SUCCESS 레벨 로그
 */
export function logSuccess(message) {
  console.log(message);
  writeToFile('SUCCESS', message);
}

/**
 * 로그 파일 초기화
 */
export function clearLogs() {
  try {
    if (fs.existsSync(LOG_FILE)) {
      fs.unlinkSync(LOG_FILE);
    }
    writeToFile('INFO', '=== 로그 파일 초기화 ===');
  } catch (error) {
    console.error('로그 파일 초기화 실패:', error.message);
  }
}

/**
 * 로그 파일 읽기
 */
export function readLogs(lines = 100) {
  try {
    if (!fs.existsSync(LOG_FILE)) {
      return '로그 파일이 없습니다.';
    }

    const content = fs.readFileSync(LOG_FILE, 'utf-8');
    const allLines = content.split('\n').filter(line => line.trim());
    const recentLines = allLines.slice(-lines);

    return recentLines.join('\n');
  } catch (error) {
    return `로그 읽기 실패: ${error.message}`;
  }
}
