import { contextBridge } from 'electron';

contextBridge.exposeInMainWorld('chemistryAI', {
  apiBase: 'http://127.0.0.1:4789/api'
});
