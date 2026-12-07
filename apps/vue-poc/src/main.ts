import { createApp } from 'vue';
import App from './app/app.vue';
import { nephos } from './app/nephos';
import { router } from './app/router';
import './styles.css';
createApp(App).use(router).use(nephos).mount('#app');
