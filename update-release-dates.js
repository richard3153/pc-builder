const fs = require('fs');
const path = require('path');

const DATA_PATH = path.join(__dirname, 'data', 'parts.json');
const BACKUP_PATH = path.join(__dirname, 'data', 'parts-backup.json');

// 从网络搜索获取的准确上市日期
const releaseDateUpdates = {
    cpus: [
        {
            pattern: 'i5-10400',
            releaseYear: 2020,
            releaseMonth: 4,
            releaseDay: 30,
            note: 'Intel Core i5-10400 正式发布日期'
        },
        {
            pattern: 'i5-10400F',
            releaseYear: 2020,
            releaseMonth: 4,
            releaseDay: 30,
            note: 'Intel Core i5-10400F 正式发布日期'
        },
        {
            pattern: 'i5-12400',
            releaseYear: 2022,
            releaseMonth: 1,
            releaseDay: 4,
            note: 'Intel Core i5-12400 正式发布日期'
        },
        {
            pattern: 'i7-12700',
            releaseYear: 2022,
            releaseMonth: 1,
            releaseDay: 4,
            note: 'Intel Core i7-12700 正式发布日期'
        },
        {
            pattern: 'i9-12900K',
            releaseYear: 2021,
            releaseMonth: 11,
            releaseDay: 4,
            note: 'Intel Core i9-12900K 正式发布日期'
        },
        {
            pattern: 'i5-13400',
            releaseYear: 2023,
            releaseMonth: 1,
            releaseDay: 4,
            note: 'Intel Core i5-13400 正式发布日期'
        },
        {
            pattern: 'i7-13700K',
            releaseYear: 2022,
            releaseMonth: 9,
            releaseDay: 27,
            note: 'Intel Core i7-13700K 正式发布日期'
        },
        {
            pattern: '9800X3D',
            releaseYear: 2024,
            releaseMonth: 11,
            releaseDay: 7,
            note: 'AMD Ryzen 7 9800X3D 正式发布日期'
        },
        {
            pattern: '9950X3D',
            releaseYear: 2025,
            releaseMonth: 3,
            releaseDay: 12,
            note: 'AMD Ryzen 9 9950X3D 正式发布日期'
        }
    ],
    gpus: [
        {
            pattern: 'RTX 4090',
            releaseYear: 2022,
            releaseMonth: 10,
            releaseDay: 12,
            note: 'NVIDIA RTX 4090 正式发布日期'
        },
        {
            pattern: 'RTX 4080 SUPER',
            releaseYear: 2024,
            releaseMonth: 1,
            releaseDay: 31,
            note: 'NVIDIA RTX 4080 SUPER 正式发布日期'
        },
        {
            pattern: 'RTX 3060 Ti',
            releaseYear: 2020,
            releaseMonth: 12,
            releaseDay: 1,
            note: 'NVIDIA RTX 3060 Ti 正式发布日期'
        }
    ],
    motherboards: [
        {
            pattern: 'B760',
            releaseYear: 2023,
            releaseMonth: 3,
            releaseDay: 1,
            note: 'ASUS B760 系列主板发布日期'
        }
    ],
    memory: [
        {
            pattern: 'Vengeance',
            releaseYear: 2018,
            releaseMonth: 6,
            releaseDay: 7,
            note: 'Corsair Vengeance DDR4 系列发布日期'
        }
    ],
    storage: [
        {
            pattern: '980 PRO',
            releaseYear: 2020,
            releaseMonth: 9,
            releaseDay: 22,
            note: 'Samsung 980 PRO SSD 发布日期'
        }
    ],
    psus: [
        {
            pattern: 'RM850x',
            releaseYear: 2021,
            releaseMonth: 1,
            releaseDay: 1,
            note: 'Corsair RM850x 电源发布日期'
        }
    ],
    cases: [
        {
            pattern: 'H510',
            releaseYear: 2019,
            releaseMonth: 5,
            releaseDay: 27,
            note: 'NZXT H510 机箱发布日期'
        }
    ],
    coolers: [
        {
            pattern: 'Hyper 212',
            releaseYear: 2011,
            releaseMonth: 1,
            releaseDay: 1,
            note: 'Cooler Master Hyper 212 系列发布日期'
        }
    ]
};

function loadPartsData() {
    try {
        const raw = fs.readFileSync(DATA_PATH, 'utf8');
        return JSON.parse(raw);
    } catch (err) {
        console.error('[ERROR] 加载配件数据失败:', err.message);
        return null;
    }
}

function savePartsData(data) {
    try {
        fs.writeFileSync(DATA_PATH, JSON.stringify(data, null, 2), 'utf8');
        console.log('[SUCCESS] 配件数据已保存');
        return true;
    } catch (err) {
        console.error('[ERROR] 保存配件数据失败:', err.message);
        return false;
    }
}

function updateReleaseDates(data) {
    let updatedCount = 0;
    
    for (const category in releaseDateUpdates) {
        if (!data[category]) {
            console.log(`[WARNING] 类别 ${category} 在数据中不存在`);
            continue;
        }
        
        for (const update of releaseDateUpdates[category]) {
            for (const part of data[category]) {
                if (part.name.includes(update.pattern) || part.id.includes(update.pattern)) {
                    const oldDate = `${part.releaseYear}-${part.releaseMonth}-${part.releaseDay}`;
                    const newDate = `${update.releaseYear}-${update.releaseMonth}-${update.releaseDay}`;
                    
                    if (oldDate !== newDate) {
                        console.log(`[UPDATE] ${part.name}:`);
                        console.log(`  原日期: ${oldDate}`);
                        console.log(`  新日期: ${newDate}`);
                        console.log(`  说明: ${update.note}`);
                        
                        part.releaseYear = update.releaseYear;
                        part.releaseMonth = update.releaseMonth;
                        part.releaseDay = update.releaseDay;
                        updatedCount++;
                    }
                }
            }
        }
    }
    
    return updatedCount;
}

function backupCurrentData(data) {
    try {
        fs.writeFileSync(BACKUP_PATH, JSON.stringify(data, null, 2), 'utf8');
        console.log('[SUCCESS] 当前数据已备份至 parts-backup.json');
        return true;
    } catch (err) {
        console.error('[ERROR] 备份数据失败:', err.message);
        return false;
    }
}

function main() {
    console.log('========================================');
    console.log('配件上市日期更新工具');
    console.log('========================================');
    
    // 1. 加载数据
    const data = loadPartsData();
    if (!data) {
        process.exit(1);
    }
    
    // 2. 备份当前数据
    backupCurrentData(data);
    
    console.log('\n开始更新上市日期...');
    console.log('----------------------------------------');
    
    // 3. 更新上市日期
    const updatedCount = updateReleaseDates(data);
    
    console.log('----------------------------------------');
    console.log(`更新完成! 共更新了 ${updatedCount} 个配件`);
    
    if (updatedCount > 0) {
        // 4. 保存更新后的数据
        if (savePartsData(data)) {
            console.log('\n操作已完成!');
        } else {
            console.error('\n保存数据时出错，请检查备份文件');
        }
    } else {
        console.log('\n没有发现需要更新的日期');
    }
}

main();
