const fs = require('fs');
const path = require('path');

const dataPath = path.join(__dirname, 'data', 'parts.json');
const backupPath = path.join(__dirname, 'data', 'parts-backup-cleanup.json');

console.log('Loading parts data...');
const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

console.log('Creating backup...');
fs.writeFileSync(backupPath, JSON.stringify(data, null, 2));

const categories = ['cpus', 'motherboards', 'gpus', 'memory', 'storage', 'psus', 'cases', 'coolers'];
let totalRemoved = 0;
let totalBefore = 0;

categories.forEach(cat => {
    const before = data[cat].length;
    totalBefore += before;

    // 过滤掉价格为0或未定义的配件
    data[cat] = data[cat].filter(part => {
        // 移除价格为0、undefined、null或小于0的配件
        if (!part.priceMin || part.priceMin <= 0 || part.priceMin === undefined || part.priceMin === null) {
            return false;
        }
        // 确保priceMax也是有效的
        if (!part.priceMax || part.priceMax <= 0) {
            part.priceMax = part.priceMin; // 如果没有priceMax，使用priceMin
        }
        return true;
    });

    const removed = before - data[cat].length;
    totalRemoved += removed;
    console.log(`${cat}: ${before} -> ${data[cat].length} (removed: ${removed})`);
});

console.log(`\nTotal: ${totalBefore} -> ${totalBefore - totalRemoved} (removed: ${totalRemoved})`);

console.log('\nSaving cleaned data...');
fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));

console.log('Done! Backup saved to:', backupPath);
