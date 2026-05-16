// PC Builder - Electron Main Process
import { app, BrowserWindow, ipcMain, Menu, shell } from 'electron';
import * as path from 'path';
import * as fs from 'fs';

// 类型定义 - 价格改为区间
interface Part {
  id: string;
  name: string;
  brand: string;
  priceMin: number;
  priceMax: number;
  specs: Record<string, string | number | boolean>;
  sortScore?: number; // 排序分数，越大越新（按上市时间）
  url?: string; // 价格查询链接
}

// partsData - 所有配件数据
// 配件数据从 data/parts.json 运行时加载（见下方 loadPartsData 函数）

// ============================================================
// 架构重构：从 JSON 加载配件数据（替代硬编码 partsData）
// ============================================================
let lastModified = 0;
let partsData = loadPartsData();

function getDataPath(): string {
  if (app.isPackaged) {
    return path.join(process.resourcesPath, 'app', 'data', 'parts.json');
  } else {
    return path.join(__dirname, '../../data/parts.json');
  }
}

function loadPartsData(): Record<string, Part[]> {
  try {
    const dataPath = getDataPath();
    const raw = fs.readFileSync(dataPath, 'utf8');
    const data = JSON.parse(raw) as Record<string, Part[]>;
    console.log('[loadPartsData] Loaded from', dataPath, '- categories:', Object.keys(data).join(', '));
    lastModified = fs.statSync(dataPath).mtimeMs;
    return data;
  } catch (err) {
    console.error('[loadPartsData] Failed to load parts data:', err);
    return {};
  }
}

function checkAndReloadParts(): boolean {
  try {
    const dataPath = getDataPath();
    const stats = fs.statSync(dataPath);
    if (stats.mtimeMs > lastModified) {
      console.log('[checkAndReloadParts] Detected file change, reloading...');
      partsData = loadPartsData();
      return true;
    }
  } catch (err) {
    console.error('[checkAndReloadParts] Error checking file:', err);
  }
  return false;
}

setInterval(() => {
  if (checkAndReloadParts()) {
    BrowserWindow.getAllWindows().forEach(win => {
      win.webContents.send('parts-updated');
    });
  }
}, 30000);

ipcMain.handle('get-all-parts', () => {
  console.log('[get-all-parts] Sending partsData, categories:', Object.keys(partsData).join(', '), 'cpus count:', partsData.cpus?.length);
  return partsData;
});

// 热刷新：从磁盘重新加载 data/parts.json
ipcMain.handle('refresh-parts', () => {
  partsData = loadPartsData();
  console.log('[refresh-parts] Parts reloaded. Total categories:', Object.keys(partsData).length);
  return partsData;
});



ipcMain.handle('get-parts', (_event: any, category: string) => partsData[category] || []);

ipcMain.handle('get-filtered-parts', (_event: any, category: string, config: any) => {
  const parts = partsData[category] || [];
  console.log('[get-filtered-parts] category:', category, 'parts count:', parts.length);
  if (!config || (!config.cpu && !config.motherboard && !config.gpu && !config.memory)) return parts;
  return parts.filter(part => {
    if (config.cpu && category === 'motherboards') {
      const cpuSocket = config.cpu.specs?.socket;
      if (cpuSocket && part.specs?.socket && part.specs.socket !== cpuSocket) return false;
    }
    if (config.motherboard && category === 'cpus') {
      const mbSocket = config.motherboard.specs?.socket;
      if (mbSocket && part.specs?.socket && part.specs.socket !== mbSocket) return false;
    }
    if (config.memory && category === 'motherboards') {
      const memType = config.memory.specs?.type;
      if (memType && part.specs?.memoryType && part.specs.memoryType !== memType) return false;
    }
    if (config.motherboard && category === 'memory') {
      const mbMemType = config.motherboard.specs?.memoryType;
      if (mbMemType && part.specs?.type && part.specs.type !== mbMemType) return false;
    }
    return true;
  });
});

ipcMain.handle('check-compatibility', (_event: any, config: any) => {
  const errors: string[] = [];
  if (config.cpu?.specs?.socket && config.motherboard?.specs?.socket &&
      config.cpu.specs.socket !== config.motherboard.specs.socket) {
    errors.push(`CPU 插槽 ${config.cpu.specs.socket} 与主板插槽 ${config.motherboard.specs.socket} 不匹配`);
  }
  if (config.memory?.specs?.type && config.motherboard?.specs?.memoryType &&
      config.memory.specs.type !== config.motherboard.specs.memoryType) {
    errors.push(`内存类型 ${config.memory.specs.type} 与主板内存类型 ${config.motherboard.specs.memoryType} 不匹配`);
  }
  return errors;
});

// 打开外部链接（查价格）
ipcMain.handle('open-external', (_event: any, url: string) => {
  if (url && typeof url === 'string') {
    shell.openExternal(url);
  }
});

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    webPreferences: {
      preload: path.join(__dirname, '../preload/preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    }
  });
  mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));
}

app.whenReady().then(async () => {
  console.log('[Main] App ready');
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
