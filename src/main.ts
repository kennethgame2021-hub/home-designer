import { createApp } from 'vue';
import App from './App.vue';
import './styles/floorcery.css';
import { t, initLocale } from './i18n/index.ts';
import { startDomLocale } from './i18n/dom.ts';
import { syncCustomFurnitureLibrary } from './services/customFurniture.ts';
await initLocale();
window.floorplanTranslate = t;
syncCustomFurnitureLibrary();
const app = createApp(App);
app.config.globalProperties.$t = t;
app.mount('#app');

startDomLocale();
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  const register = (): void => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {});
  };
  if (document.readyState === 'complete') register();
  else window.addEventListener('load', register);
}
