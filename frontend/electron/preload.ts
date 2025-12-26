import { contextBridge, ipcRenderer } from 'electron'

// --------- Expose API to the Renderer process ---------
contextBridge.exposeInMainWorld('api', {
  listJournals: () => ipcRenderer.invoke('journals:list'),
  getByDate: (date: string) => ipcRenderer.invoke('journals:getByDate', date),
  saveJournal: (text: string, date: string) => ipcRenderer.invoke('journals:save', text, date),
  deleteJournal: (id: number) => ipcRenderer.invoke('journals:delete', id),
  minimize: () => ipcRenderer.invoke('window:minimize'),
  close: () => ipcRenderer.invoke('window:close'),
})

contextBridge.exposeInMainWorld('ipcRenderer', {
  on(...args: Parameters<typeof ipcRenderer.on>) {
    const [channel, listener] = args
    return ipcRenderer.on(channel, (event, ...args) => listener(event, ...args))
  },
  off(...args: Parameters<typeof ipcRenderer.off>) {
    const [channel, ...omit] = args
    return ipcRenderer.off(channel, ...omit)
  },
  send(...args: Parameters<typeof ipcRenderer.send>) {
    const [channel, ...omit] = args
    return ipcRenderer.send(channel, ...omit)
  },
  invoke(...args: Parameters<typeof ipcRenderer.invoke>) {
    const [channel, ...omit] = args
    return ipcRenderer.invoke(channel, ...omit)
  },
})
