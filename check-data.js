const fs = require('fs');
const path = require('path');

const dataPath = path.join(__dirname, 'data', 'parts.json');
const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

console.log('配件分类:');
console.log(Object.keys(data));
console.log('\n每个分类的配件数量:');
for (const category in data) {
    console.log(`${category}: ${data[category].length} 个配件`);
}
