#!/usr/bin/env node
// 把 harness/ 下的 agents 与 skills 同步到 .claude/（Claude Code 原生目录）。
// 唯一事实源：harness/；.claude/ 是给它生成的副本（不删除 .claude 下未托管内容）。
//
// 用法：
//   node scripts/sync-harness-assets.mjs          # 同步
//   node scripts/sync-harness-assets.mjs --check  # 只检查是否一致（不一致退出码 1）

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(root, 'harness');
const DST = join(root, '.claude');
const GROUPS = ['agents', 'skills'];
const checkOnly = process.argv.includes('--check');

function listFiles(dir) {
  if (!existsSync(dir)) return [];
  const out = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...listFiles(p));
    else out.push(p);
  }
  return out;
}

const posix = (p) => p.split(sep).join('/');

let drift = 0;
let copied = 0;

for (const group of GROUPS) {
  const srcDir = join(SRC, group);
  if (!existsSync(srcDir)) continue;
  for (const src of listFiles(srcDir)) {
    const rel = relative(srcDir, src);
    const dst = join(DST, group, rel);
    const same = existsSync(dst) && readFileSync(dst).equals(readFileSync(src));

    if (checkOnly) {
      if (!same) {
        drift++;
        console.log(`${existsSync(dst) ? 'DIFF   ' : 'MISSING'} .claude/${group}/${posix(rel)}`);
      }
    } else if (!same) {
      mkdirSync(dirname(dst), { recursive: true });
      cpSync(src, dst);
      copied++;
      console.log(`synced .claude/${group}/${posix(rel)}`);
    }
  }
}

if (checkOnly) {
  if (drift > 0) {
    console.error(`\n${drift} file(s) out of sync. Run: node scripts/sync-harness-assets.mjs`);
    process.exit(1);
  }
  console.log('OK: .claude/ matches harness/');
} else {
  console.log(copied > 0 ? `\nsynced ${copied} file(s) from harness/ to .claude/` : 'OK: .claude/ already up to date');
}
