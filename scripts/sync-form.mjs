// ui-form 을 빌드하고 npm pack(files: dist, style) 결과를 ui-form-vue 의 node_modules 에 복사 설치한다.
// file:../ui-form (심볼릭 링크) 대신 배포본과 동일한 내용(dist, style)만 반영하기 위한 스크립트.
//
// 사용: npm run sync:form            (빌드 + pack + 설치)
//       npm run sync:form -- --skip-build   (이미 빌드된 dist 를 그대로 pack + 설치)
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const formDir = resolve(root, '../ui-form');
const packDir = join(root, '.form-pack');
const skipBuild = process.argv.includes('--skip-build');

// 실패해도 임시 pack 폴더는 정리한다.
process.on('exit', () => rmSync(packDir, { recursive: true, force: true }));

// ui-form 의 build 스크립트는 yarn 을 호출하므로, 같은 단계를 npm 으로 직접 실행한다.
const BUILD_STEPS = ['build:escjs', 'build:umd', 'copy-dts', 'build:tsc', 'copy-unmin', 'clean:unmin', 'copy-html'];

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

if (!skipBuild) {
  for (const step of BUILD_STEPS) run(`npm run ${step}`, formDir);
}

rmSync(packDir, { recursive: true, force: true });
mkdirSync(packDir, { recursive: true });
run(`npm pack --pack-destination "${packDir}"`, formDir);

const tgz = readdirSync(packDir).find((f) => f.endsWith('.tgz'));
if (!tgz) {
  console.error('npm pack 결과(.tgz)를 찾을 수 없습니다.');
  process.exit(1);
}

// 복사 설치하면 ui-form 의 node_modules 를 더 이상 공유하지 않으므로, peerDependencies 도 함께 설치한다.
// 버전은 ui-form 이 개발/빌드에 실제로 사용하는 devDependencies 값을 우선한다.
const formPkg = JSON.parse(readFileSync(join(formDir, 'package.json'), 'utf8'));
const peers = Object.entries(formPkg.peerDependencies ?? {}).map(([name, range]) => `"${name}@${formPkg.devDependencies?.[name] ?? range}"`);

// --legacy-peer-deps: @daracl/form 의 peer(@daracl/core) 범위 충돌 우회.
// --no-save: package.json 의 의존성(file:../ui-form)은 그대로 두고 node_modules 만 갱신한다.
run(`npm install --no-save --legacy-peer-deps --no-audit --no-fund "${join(packDir, tgz)}" ${peers.join(' ')}`, root);
rmSync(packDir, { recursive: true, force: true });
console.log('\n@daracl/form 의 dist/style 이 node_modules 에 반영되었습니다.');
