// 由 app/js/version.js 產生 CHANGELOG.md:node tools/changelog.js
const fs=require('fs'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'../app/js/version.js'),'utf8');
const {VERSION,CHANGES}=new Function(src+';return {VERSION,CHANGES}')();
let md=`# 更新內容\n\n目前版本 v${VERSION}。本檔由 \`node tools/changelog.js\` 從 \`app/js/version.js\` 產生,請勿手動編輯。\n`;
for(const c of CHANGES)md+=`\n## v${c.v}(${c.d})\n\n`+c.items.map(x=>`- ${x}`).join('\n')+'\n';
fs.writeFileSync(path.join(__dirname,'../CHANGELOG.md'),md);console.log('CHANGELOG.md v'+VERSION);
