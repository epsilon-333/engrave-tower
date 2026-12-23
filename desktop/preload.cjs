// 게임 쪽에 건네는 것은 셋뿐: 끝내기 · 전체 화면 켜고 끄기 · 지금 전체 화면인지
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('__desk', { quit: () => ipcRenderer.send('quit'), full: (on) => ipcRenderer.send('full', on), isFull: () => ipcRenderer.sendSync('isFull') });
