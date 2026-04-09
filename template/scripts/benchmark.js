/**
 * @file scripts/benchmark.js
 * @description HTTP load-testing script powered by Autocannon.
 *
 * WHAT IS AUTOCANNON?
 * Autocannon fires many HTTP requests at your server simultaneously and measures:
 *   - Requests/sec   → how many requests your server can handle per second
 *   - Latency (ms)   → how long each request takes (avg, p99, max)
 *   - Throughput      → bytes transferred per second
 *   - Errors          → any 4xx/5xx responses or connection drops
 *
 * HOW TO USE:
 *   1. Start your dev server in a separate terminal: npm run dev
 *   2. Run this script:                              npm run benchmark
 *
 * You can also target a specific route:
 *   node scripts/benchmark.js /api/v1/users
 */

import autocannon from 'autocannon';

// ─── Configuration ────────────────────────────────────────────────────────────

const BASE_URL = process.env.BENCHMARK_URL || 'http://localhost:5000';

// The route to benchmark. Defaults to health check. Pass a path as a CLI arg.
// Example: node scripts/benchmark.js /api/v1/users
const TARGET_PATH = process.argv[2] || '/api/v1/health';

const TARGET_URL = `${BASE_URL}${TARGET_PATH}`;

// ─── Run ──────────────────────────────────────────────────────────────────────

console.log('\n🔫  Autocannon Load Test');
console.log('─────────────────────────────────────────');
console.log(`🎯  Target : ${TARGET_URL}`);
console.log(`⏱️   Duration : 10 seconds`);
console.log(`👥  Connections : 10 concurrent`);
console.log(`📦  Pipelining : 1 request at a time per connection`);
console.log('─────────────────────────────────────────\n');

const instance = autocannon(
  {
    url: TARGET_URL,
    connections: 10,   // Number of concurrent HTTP connections
    duration: 10,      // How long to run (seconds)
    pipelining: 1,     // Requests per connection (1 = no pipelining)
    headers: {
      'Content-Type': 'application/json',
    },
  },
  (err, result) => {
    if (err) {
      console.error('❌ Benchmark failed:', err.message);
      process.exit(1);
    }

    // autocannon prints the result table automatically below
    console.log('\n✅  Benchmark complete!\n');

    console.log('📊  Summary');
    console.log('─────────────────────────────────────────');
    console.log(`  Requests/sec   : ${result.requests.average.toFixed(0)} avg  |  ${result.requests.max} max`);
    console.log(`  Latency (ms)   : ${result.latency.average.toFixed(2)} avg  |  ${result.latency.p99} p99  |  ${result.latency.max} max`);
    console.log(`  Throughput     : ${(result.throughput.average / 1024).toFixed(2)} KB/s avg`);
    console.log(`  Total requests : ${result.requests.total}`);
    console.log(`  Errors         : ${result.errors + result.timeouts}`);
    console.log('─────────────────────────────────────────');

    if (result.errors + result.timeouts > 0) {
      console.warn('\n⚠️  Some requests failed. Check your server logs.\n');
    } else {
      console.log('\n🎉  No errors! Your server handled the load cleanly.\n');
    }
  }
);

// Print live progress to terminal while the test runs
autocannon.track(instance, { renderProgressBar: true });
