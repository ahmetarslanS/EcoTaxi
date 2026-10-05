#!/usr/bin/env node
// Drives the running DEV app through Metro's debugger (no taps needed), e.g. for screenshots:
//   node scripts/sim-nav.cjs "__router.push('/ride/<id>')"
//   xcrun simctl io booted screenshot shot.png
// Relies on the __DEV__-only `__router` set in src/app/_layout.tsx.
const WebSocket = require('ws');

(async () => {
  const list = await (await fetch('http://127.0.0.1:8081/json/list')).json();
  const target = list.find((t) => t.appId === 'com.ecotaxi.app');
  if (!target) throw new Error('App not connected to Metro on :8081');
  const ws = new WebSocket(target.webSocketDebuggerUrl, { headers: { Origin: 'http://127.0.0.1:8081' } });
  const send = (id, method, params = {}) => ws.send(JSON.stringify({ id, method, params }));
  ws.on('open', () => {
    send(1, 'Runtime.enable');
    send(2, 'Runtime.evaluate', { expression: `(${process.argv[2]}), 'ok'`, returnByValue: true });
  });
  ws.on('message', (raw) => {
    const msg = JSON.parse(raw);
    if (msg.id !== 2) return;
    console.log(JSON.stringify(msg.result?.result?.value ?? msg.result?.exceptionDetails?.text ?? msg.error));
    process.exit(msg.result?.exceptionDetails ? 1 : 0);
  });
  setTimeout(() => process.exit(1), 8000);
})();
