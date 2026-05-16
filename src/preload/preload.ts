// PC Builder - Preload Script
import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
  getParts: (category: string) => ipcRenderer.invoke('get-parts', category),
  getAllParts: () => ipcRenderer.invoke('get-all-parts'),
  refreshParts: () => ipcRenderer.invoke('refresh-parts'),
  saveConfig: (config: any) => ipcRenderer.invoke('save-config', config),
  loadConfig: () => ipcRenderer.invoke('load-config'),
  checkCompatibility: (config: any) => ipcRenderer.invoke('check-compatibility', config),
  getFilteredParts: (category: string, config: any) => ipcRenderer.invoke('get-filtered-parts', category, config),
  openExternal: (url: string) => ipcRenderer.invoke('open-external', url),
  onPartsUpdated: (callback: () => void) => {
    ipcRenderer.on('parts-updated', callback);
  },
});
