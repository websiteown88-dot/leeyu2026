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

// 同時產生 sitemap.xml（一頁式網站只有首頁一個網址；lastmod 用最近一次內容或首頁更新的時間）
const watched = ['index.html', ...Object.values(collections).flatMap(dir => {
  const full = path.join(root, dir);
  return fs.existsSync(full) ? fs.readdirSync(full).filter(f => f.endsWith('.md')).map(f => path.join(dir, f)) : [];
})];
const latest = watched
  .map(f => { try { return fs.statSync(path.join(root, f)).mtime; } catch (e) { return null; } })
  .filter(Boolean)
  .reduce((a, b) => (a > b ? a : b), new Date(0));
const lastmod = (latest.getTime() > 0 ? latest : new Date()).toISOString().slice(0, 10);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://alphafitness.com.tw/</loc>
    <lastmod>${lastmod}</lastmod>
  </url>
</urlset>
`;
fs.writeFileSync(path.join(root, 'sitemap.xml'), sitemap);
console.log('sitemap.xml lastmod:', lastmod);
