// ui-form 을 빌드하고 그 결과(files: dist, style)를 ui-form-vue 의 node_modules 에 다시 반영한다.
// pnpm 은 `file:../ui-form` 의존을 심볼릭 링크가 아니라 배포본과 같은 내용(package.json 의 files)만 복사해 설치하고,
// `pnpm install` 을 다시 실행하면 바뀐 내용을 다시 복사한다. peerDependencies 도 pnpm 이 함께 설치한다.
//
// 사용: pnpm run sync:form                 (빌드 + 반영)
//       pnpm run sync:form --skip-build    (이미 빌드된 dist 를 그대로 반영)
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const formDir = resolve(root, '../ui-form');
const skipBuild = process.argv.includes('--skip-build');

function run(cmd, cwd) {
  console.log(`\n> [${cwd === formDir ? 'ui-form' : 'ui-form-vue'}] ${cmd}`);
  const r = spawnSync(cmd, { cwd, stdio: 'inherit', shell: true });
  if (r.status !== 0) {
    console.error(`\n실패: ${cmd}`);
    process.exit(r.status ?? 1);
  }
}

if (!existsSync(join(formDir, 'package.json'))) {
  console.error(`ui-form 을 찾을 수 없습니다: ${formDir}`);
  process.exit(1);
}

if (!skipBuild) run('pnpm run build', formDir);

if (!existsSync(join(formDir, 'dist', 'index.js'))) {
  console.error('ui-form 의 dist 가 없습니다. --skip-build 없이 다시 실행하세요.');
  process.exit(1);
}

run('pnpm install', root);
console.log('\n@daracl/form 의 dist/style 이 node_modules 에 반영되었습니다.');
