import { performance } from 'node:perf_hooks';
import { spawn } from 'node:child_process';

const endpoint = process.env.REPORT_URL || 'http://localhost:3000/reports';
const healthEndpoint = endpoint.replace(/\/reports$/, '/health');
const server = spawn(process.execPath, ['server.js'], { stdio: 'ignore' });

try {
  for (let attempt = 0; attempt < 30; attempt++) {
    try {
      const health = await fetch(healthEndpoint);
      if (health.ok) break;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 100));
    }

    if (attempt === 29) throw new Error('Server did not start');
  }

  const startedAt = performance.now();
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ force: true })
  });

  const result = await response.json();
  if (!response.ok) throw new Error(result.message || 'Report generation failed');

  const durationMs = performance.now() - startedAt;
  console.log(`Full PDF report generated in ${durationMs.toFixed(2)} ms.`);
  console.log(`Generated file: ${result.file}`);
} catch (error) {
  console.error(`Benchmark failed: ${error.message}`);
  process.exitCode = 1;
} finally {
  server.kill();
}
