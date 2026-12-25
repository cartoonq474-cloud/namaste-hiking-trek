import { spawn } from 'node:child_process';

const npmExecPath = process.env.npm_execpath;

function spawnNpmScript(scriptName) {
  if (npmExecPath && /\.(c|m)?js$/i.test(npmExecPath)) {
    return spawn(process.execPath, [npmExecPath, 'run', scriptName], {
      stdio: ['ignore', 'inherit', 'inherit'],
    });
  }

  return spawn('npm', ['run', scriptName], {
    stdio: ['ignore', 'inherit', 'inherit'],
    shell: process.platform === 'win32',
  });
}

const children = [spawnNpmScript('dev:api'), spawnNpmScript('dev:admin')];

let exiting = false;

function shutdown(code = 0) {
  if (exiting) return;
  exiting = true;
  for (const child of children) {
    if (!child.killed && child.pid) {
      if (process.platform === 'win32') {
        spawn('taskkill', ['/pid', String(child.pid), '/t', '/f'], { stdio: 'ignore' });
      } else {
        child.kill('SIGTERM');
      }
    }
  }
  setTimeout(() => process.exit(code), 150).unref();
}

for (const child of children) {
  child.on('exit', (code) => {
    if (!exiting && code !== 0 && code !== null) {
      shutdown(code);
    }
  });
}

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));
