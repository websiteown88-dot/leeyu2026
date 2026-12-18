// Netlify 建置時執行：列出各內容資料夾裡的 .md 檔，寫成 content-index.json。
// 前台改讀這份清單，就不必呼叫 GitHub API（避免額度用完），後台新增的消息／場館也會自動出現。
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const collections = { news: '_news', courses: '_courses', facilities: '_facilities' };
const index = { generatedAt: new Date().toISOString() };

for (const [key, dir] of Object.entries(collections)) {
  const full = path.join(root, dir);
  index[key] = fs.existsSync(full)
    ? fs.readdirSync(full)
        .filter(f => f.endsWith('.md'))
        .map(f => f.replace(/\.md$/, ''))
        .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
    : [];
}

fs.writeFileSync(path.join(root, 'content-index.json'), JSON.stringify(index, null, 2));
console.log('content-index.json:', Object.entries(index).filter(([k]) => k !== 'generatedAt').map(([k, v]) => `${k}=${v.length}`).join(', '));
