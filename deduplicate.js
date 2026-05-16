const fs = require('fs');
const path = require('path');

const PARTS_FILE = path.join(__dirname, 'data', 'parts.json');
const data = JSON.parse(fs.readFileSync(PARTS_FILE, 'utf8'));

const categories = ['cpus', 'motherboards', 'gpus', 'memory', 'storage', 'psus', 'cases', 'coolers'];

// 品牌名映射（英文 -> 中文）
const brandMap = {
  'Samsung': '三星',
  'Western Digital': '西部数据',
  'Crucial': '英睿达',
  'Kingston': '金士顿',
  'Seagate': '希捷',
  'ADATA': '威刚',
  'SK hynix': 'SK海力士',
  'Corsair': '海盗船',
  'KIOXIA': '铠侠',
  'Lexar': '雷克沙',
  'Acer': '宏碁掠夺者',
  'FanXiang': '梵想',
  'HIKVISION': '海康威视',
  'Great Wall': '长城',
  'GIGABYTE': '技嘉',
  'MSI': '微星',
  'ASUS': '华硕',
  'ASRock': '华擎',
  'Colorful': '七彩虹',
  'GALAX': '影驰',
  'ZOTAC': '索泰',
  'Inno3D': '映众',
  'G.Skill': '芝奇',
  'TeamGroup': '十铨',
  'Thermaltake': '曜越',
  'Cooler Master': '酷冷至尊',
  'be quiet!': '必酷',
  'Fractal Design': '分形工艺',
  'Phanteks': '追风者',
  'NZXT': '恩杰',
  'Lian Li': '联力',
  'SilverStone': '银欣',
  'DeepCool': '九州风神',
  'Thermalright': '利民',
  'Noctua': '猫头鹰',
  'ID-Cooling': '雅浚',
  'ARCTIC': '北极',
  'Super Flower': '振华',
  'SeaSonic': '海韵',
  'EVGA': 'EVGA',
  'Antec': '安钛克',
  'Enermax': '安耐美',
  'FSP': '全汉',
  'Delta': '台达',
  'Seasonic': '海韵',
  'Jonsbo': '乔思伯',
  'SAMA': '先马',
  'aigo': '爱国者',
  'GAMEMAX': '游戏悍将',
  'Golden Field': '金河田',
  'Huntkey': '航嘉',
  'Segotep': '鑫谷',
  'Cougar': '骨伽',
  'Pccooler': '超频三'
};

// 标准化品牌名（优先使用中文）
function normalizeBrand(brand) {
  for (const [en, zh] of Object.entries(brandMap)) {
    if (brand.toLowerCase() === en.toLowerCase()) return zh;
    if (brand === zh) return zh;
  }
  return brand;
}

// 标准化产品名（去除空格、标点，统一大小写）
function normalizeName(name) {
  return name
    .toLowerCase()
    .replace(/\s+/g, '')
    .replace(/[-–—]/g, '')
    .replace(/[()]/g, '')
    .replace(/[，。、；：""''（）【】]/g, '')
    .replace(/(盒装|散片|tray|box)/g, '')
    .trim();
}

let totalDuplicates = 0;

categories.forEach(cat => {
  const parts = data[cat];
  const nameMap = new Map();
  const uniqueParts = [];
  
  parts.forEach(p => {
    const normalizedBrand = normalizeBrand(p.brand);
    const normalizedName = normalizeName(p.name);
    const key = `${normalizedBrand}-${normalizedName}`;
    
    if (nameMap.has(key)) {
      // 发现重复，合并信息，保留价格较低的
      totalDuplicates++;
      const existing = nameMap.get(key);
      
      // 保留价格更低的
      if (p.priceMin < existing.priceMin) {
        existing.priceMin = p.priceMin;
      }
      if (p.priceMax > existing.priceMax) {
        existing.priceMax = p.priceMax;
      }
      
      // 确保品牌统一为中文
      existing.brand = normalizedBrand;
      
      console.log(`${cat} 去重: ${p.brand} vs ${existing.brand} - ${p.name}`);
    } else {
      // 新配件，标准化品牌名
      const normalizedPart = { ...p, brand: normalizedBrand };
      nameMap.set(key, normalizedPart);
      uniqueParts.push(normalizedPart);
    }
  });
  
  data[cat] = uniqueParts;
  console.log(`${cat}: ${parts.length} -> ${uniqueParts.length} (移除 ${parts.length - uniqueParts.length} 个重复)`);
});

console.log(`\n总共移除 ${totalDuplicates} 个重复配件`);

fs.writeFileSync(PARTS_FILE, JSON.stringify(data, null, 2));
console.log('已保存到 parts.json');