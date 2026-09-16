import { createApp } from 'vue';
import { setDefaultOptions } from '@daracl/form-vue';
import App from './App.vue';

import '@daracl/form/dist/daracl.form.css';

// 앱 전체 폼의 기본 옵션 — 폼이 mount 되기 전에 한 번만 설정한다.
setDefaultOptions({ style: { position: 'left-right', labelWidth: 3 } });

createApp(App).mount('#app');
