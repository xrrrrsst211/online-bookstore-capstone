
import { spawn } from 'node:child_process';
import {
  mkdtemp,
  rm,
  cp,
  symlink,
  readFile,
  writeFile
} from 'node:fs/promises';
import { createServer } from 'node:net';
import { resolve, join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { randomUUID } from 'node:crypto';
import assert from 'node:assert/strict';

const root = process.cwd();

const temp = await mkdtemp(
  join(root, '.integration-purchase-')
);

const cli = resolve(
  'node_modules/wrangler/bin/wrangler.js'
);

const env = {
  ...process.env,
  CI: 'true',
  WRANGLER_SEND_METRICS: 'false'
};

let worker;
let base;

function run(args, capture = false) {
  return new Promise((resolveRun, reject) => {
    const child = spawn(
      process.execPath,
      [
        cli,
        ...args,
        '--config',
        'wrangler.json',
        '--persist-to',
        join(temp, 'state')
      ],
      {
        cwd: temp,
        env,
        stdio: capture
          ? ['ignore', 'pipe', 'pipe']
          : 'inherit'
      }
    );

    let output = '';
    let errors = '';

    if (capture) {
      child.stdout.on('data', chunk => {
        output += chunk.toString();
      });

      child.stderr.on('data', chunk => {
        errors += chunk.toString();
      });
    }

    child.once('error', reject);

    child.once('exit', code => {
      if (code !== 0) {
        reject(
          new Error(
            `Wrangler exited with code ${code}\n${errors}\n${output}`
          )
        );
      } else {
        resolveRun(output);
      }
    });
  });
}

async function sql(command) {
  const output = await run([
    'd1',
    'execute',
    'DB',
    '--local',
    '--command',
    command,
    '--json'
  ], true);

  const data = JSON.parse(output);

  return data[0].results;
}

async function post(body) {
  const response = await fetch(
    `${base}/api/orders`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(30000)
    }
  );

  return {
    status: response.status,
    body: await response.json()
  };
}

async function getBook(id) {
  const response = await fetch(
    `${base}/api/books/${id}`,
    {
      signal: AbortSignal.timeout(30000)
    }
  );

  assert.equal(response.status, 200);

  return response.json();
}

function input(bookId, customerId = 1, qty = 1) {
  return {
    customerId,
    bookId,
    qty,
    requestKey: randomUUID()
  };
}

function pass(message) {
  console.log(`[PASS] ${message}`);
}

async function stopWorker() {
  if (!worker || worker.exitCode !== null) {
    return;
  }

  const exited = new Promise(resolve => {
    worker.once('exit', resolve);
  });

  worker.kill();

  await Promise.race([
    exited,
    sleep(2500)
  ]);
}

try {

  console.log('\nSESSION 2 PURCHASE TESTS');
  console.log('Isolated local D1 database\n');

  for (const name of [
    'src',
    'public',
    'migrations',
    'sql'
  ]) {
    await cp(
      join(root, name),
      join(temp, name),
      { recursive: true }
    );
  }

  await symlink(
    join(root, 'node_modules'),
    join(temp, 'node_modules'),
    process.platform === 'win32'
      ? 'junction'
      : 'dir'
  );

  const original = JSON.parse(
    await readFile(
      join(root, 'wrangler.jsonc'),
      'utf8'
    )
  );

  const config = {
    name: 'bookstore-purchase-test',
    main: 'src/index.ts',
    compatibility_date: original.compatibility_date,
    assets: original.assets,
    d1_databases: [
      {
        binding: 'DB',
        database_name: 'bookstore-test',
        database_id:
          '00000000-0000-0000-0000-000000000002'
      }
    ],
    vars: {
      WRITES_ENABLED: 'true'
    }
  };

  await writeFile(
    join(temp, 'wrangler.json'),
    JSON.stringify(config)
  );

  await run([
    'd1',
    'migrations',
    'apply',
    'DB',
    '--local'
  ]);

  await run([
    'd1',
    'execute',
    'DB',
    '--local',
    '--file',
    'sql/seed.sql'
  ]);

  // Each concurrency trial gets a separate
  // book with exactly one copy in stock.

  const fixtures = [];

  for (let i = 0; i < 20; i++) {

    fixtures.push(
      `(${1001 + i}, 1, 'Concurrency Book ${i + 1}', ` +
      `'Test Author', 'Synthetic fixture', 1500, 1)`
    );

  }

  await sql(`
    INSERT INTO books (
      id,
      category_id,
      title,
      author,
      description,
      price_cents,
      stock
    )
    VALUES ${fixtures.join(',')};
  `);

  pass('20 independent concurrency fixtures created');

  // FTS5 trigger verification.

  await sql(`
    INSERT INTO books (
      id, category_id, title, author,
      description, price_cents, stock
    )
    VALUES (
      2001, 1, 'uniquetriggeralpha',
      'Test Author', '', 1000, 1
    );
  `);

  let matches = await sql(`
    SELECT rowid FROM books_fts
    WHERE books_fts MATCH 'uniquetriggeralpha';
  `);

  assert.equal(matches.length, 1);
  assert.equal(matches[0].rowid, 2001);

  pass('FTS5 INSERT trigger');

  await sql(`
    UPDATE books
    SET title = 'uniquetriggerbeta'
    WHERE id = 2001;
  `);

  matches = await sql(`
    SELECT rowid FROM books_fts
    WHERE books_fts MATCH 'uniquetriggeralpha';
  `);

  assert.equal(matches.length, 0);

  matches = await sql(`
    SELECT rowid FROM books_fts
    WHERE books_fts MATCH 'uniquetriggerbeta';
  `);

  assert.equal(matches.length, 1);
  assert.equal(matches[0].rowid, 2001);

  pass('FTS5 UPDATE trigger');

  await sql(`
    DELETE FROM books WHERE id = 2001;
  `);

  matches = await sql(`
    SELECT rowid FROM books_fts
    WHERE books_fts MATCH 'uniquetriggerbeta';
  `);

  assert.equal(matches.length, 0);

  pass('FTS5 DELETE trigger');

  const server = createServer();

  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });

  const port = server.address().port;

  await new Promise(resolve => {
    server.close(resolve);
  });

  base = `http://127.0.0.1:${port}`;

  worker = spawn(
    process.execPath,
    [
      cli,
      'dev',
      '--local',
      '--config',
      'wrangler.json',
      '--ip',
      '127.0.0.1',
      '--port',
      String(port),
      '--persist-to',
      join(temp, 'state')
    ],
    {
      cwd: temp,
      env,
      stdio: 'inherit'
    }
  );

  let ready = false;

  for (let i = 0; i < 240; i++) {

    if (worker.exitCode !== null) break;

    try {
      const response = await fetch(
        `${base}/api/health`,
        {
          signal: AbortSignal.timeout(1000)
        }
      );

      if (response.ok) {
        ready = true;
        break;
      }

    } catch {}

    await sleep(500);
  }

  assert.equal(
    ready,
    true,
    'Local Worker did not start'
  );

  pass('Isolated Worker ready');

  console.log('\n--- PURCHASE TESTS ---');

  const before = await getBook(1);
  const originalStock = before.stock;

  assert.ok(originalStock >= 1);

  const request = input(1);

  const first = await post(request);

  assert.equal(first.status, 201);
  assert.equal(first.body.bookId, 1);
  assert.equal(first.body.qty, 1);

  assert.equal(
    first.body.unitPriceCents,
    before.priceCents
  );

  assert.equal(
    first.body.totalCents,
    before.priceCents
  );

  const after = await getBook(1);

  assert.equal(
    after.stock,
    originalStock - 1
  );

  pass('Successful purchase and stock decrement');

  const replay = await post(request);

  assert.equal(replay.status, 200);
  assert.deepEqual(replay.body, first.body);

  assert.equal(
    (await getBook(1)).stock,
    originalStock - 1
  );

  pass('Idempotent replay without duplicate decrement');

  const conflict = await post({
    ...request,
    qty: 2
  });

  assert.equal(conflict.status, 409);

  assert.equal(
    conflict.body.error.code,
    'IDEMPOTENCY_CONFLICT'
  );

  pass('Idempotency conflict');

  const invalid = await post({
    ...input(1),
    qty: 0
  });

  assert.equal(invalid.status, 400);

  assert.equal(
    invalid.body.error.code,
    'INVALID_INPUT'
  );

  pass('Invalid quantity rejected');

  const missingBook = await post(
    input(99999)
  );

  assert.equal(missingBook.status, 404);

  assert.equal(
    missingBook.body.error.code,
    'BOOK_NOT_FOUND'
  );

  pass('Unknown book rejected');

  const missingCustomer = await post(
    input(1, 99999)
  );

  assert.equal(missingCustomer.status, 404);

  assert.equal(
    missingCustomer.body.error.code,
    'CUSTOMER_NOT_FOUND'
  );

  pass('Unknown customer rejected');

  const excessive = await post(
    input(1, 1, originalStock + 100)
  );

  assert.equal(excessive.status, 409);

  assert.equal(
    excessive.body.error.code,
    'INSUFFICIENT_STOCK'
  );

  assert.equal(
    (await getBook(1)).stock,
    originalStock - 1
  );

  pass('Insufficient stock rejected');

  // AC-ORDER-07/09: actual Worker rejects malformed inputs without mutations.
  const snapshotQuery = "SELECT (SELECT json_group_array(json_object('id',id,'stock',stock)) FROM (SELECT id,stock FROM books ORDER BY id)) AS stocks, (SELECT COUNT(*) FROM orders) AS orders, (SELECT COUNT(*) FROM order_items) AS items, (SELECT COUNT(*) FROM order_events) AS events;";
  const validationBefore = await sql(snapshotQuery);
  const invalidInputs = [null, [], {}, ...['customerId','bookId','qty'].flatMap(field => [0,-1,1.5,'1',null,Number.MAX_SAFE_INTEGER+1].map(value => ({...input(1),[field]:value}))), ...['',' ',' leading','trailing ','a'.repeat(201),'a\0b'].map(requestKey=>({...input(1),requestKey}))];
  for (const body of invalidInputs) {
    const result = await post(body);
    assert.equal(result.status,400);
    assert.deepEqual(Object.keys(result.body),['error']);
    assert.equal(result.body.error.code,'INVALID_INPUT');
    assert.equal(typeof result.body.error.message,'string');
  }
  const malformed=await fetch(base+'/api/orders',{method:'POST',body:'{'});
  assert.equal(malformed.status,400);
  assert.equal((await malformed.json()).error.code,'INVALID_INPUT');
  const wrongMethod=await fetch(base+'/api/orders');
  assert.equal(wrongMethod.status,405);
  assert.equal((await wrongMethod.json()).error.code,'METHOD_NOT_ALLOWED');
  assert.deepEqual(await sql(snapshotQuery),validationBefore);
  pass('Validation/error matrix: 27 invalid inputs, malformed JSON, method 405; SQL unchanged');

  console.log('\n--- CONCURRENCY TRIALS ---');

  const trials = [];

  for (let i = 0; i < 20; i++) {

    const bookId = 1001 + i;

    const initial = await getBook(bookId);

    assert.equal(initial.stock, 1);

    const a = input(bookId, 1);
    const b = input(bookId, 2);

    const [resultA, resultB] = await Promise.all([
      post(a),
      post(b)
    ]);

    const statuses = [
      resultA.status,
      resultB.status
    ].sort((x, y) => x - y);

    assert.deepEqual(statuses, [201, 409]);

    const winner = resultA.status === 201
      ? resultA
      : resultB;

    const loser = resultA.status === 409
      ? resultA
      : resultB;

    assert.equal(
      loser.body.error.code,
      'INSUFFICIENT_STOCK'
    );

    assert.equal(winner.body.bookId, bookId);

    const final = await getBook(bookId);

    assert.equal(final.stock, 0);

    trials.push({
      trial: i + 1,
      bookId,
      customerA: resultA.status,
      customerB: resultB.status,
      stock: final.stock
    });

    pass(
      `Trial ${i + 1}/20: ` +
      `A=${resultA.status}, ` +
      `B=${resultB.status}, stock=0`
    );
  }

  console.table(trials);

  await stopWorker();

  console.log('\n--- DATABASE VERIFICATION ---');

  const rows = await sql(`
    SELECT
      b.id AS book_id,
      b.stock AS stock,
      COUNT(DISTINCT o.id) AS orders,
      COUNT(DISTINCT i.order_id) AS items,
      COUNT(DISTINCT e.id) AS events,
      COALESCE(SUM(i.quantity), 0) AS sold
    FROM books b
    LEFT JOIN order_items i
      ON i.book_id = b.id
    LEFT JOIN orders o
      ON o.id = i.order_id
    LEFT JOIN order_events e
      ON e.order_id = o.id
    WHERE b.id BETWEEN 1001 AND 1020
    GROUP BY b.id, b.stock
    ORDER BY b.id;
  `);

  assert.equal(rows.length, 20);

  for (const row of rows) {
    assert.equal(row.stock, 0);
    assert.equal(row.orders, 1);
    assert.equal(row.items, 1);
    assert.equal(row.events, 1);
    assert.equal(row.sold, 1);
  }

  console.table(rows);

  const [counts] = await sql(`
    SELECT
      (SELECT COUNT(*) FROM orders)
        AS orders,
      (SELECT COUNT(*) FROM order_items)
        AS items,
      (SELECT COUNT(*) FROM order_events)
        AS events,
      (SELECT COUNT(*) FROM books WHERE stock < 0)
        AS negative_stock;
  `);

  assert.equal(counts.orders, 21);
  assert.equal(counts.items, 21);
  assert.equal(counts.events, 21);
  assert.equal(counts.negative_stock, 0);

  console.table([counts]);

  pass('No partial or duplicate orders');
  pass('Exactly one outbox event per order');
  pass('No negative inventory');

  console.log('\n============================');
  console.log('PURCHASE TESTS: PASS');
  console.log('FTS5 TRIGGERS: 3/3 PASS');
  console.log('CONCURRENCY: 20/20 PASS');
  console.log('DATABASE INVARIANTS: PASS');
  console.log('============================\n');

} catch (error) {

  console.error('\n[FAIL]', error);
  process.exitCode = 1;

} finally {

  await stopWorker();

  await rm(temp, {
    recursive: true,
    force: true,
    maxRetries: 5,
    retryDelay: 500
  });

  console.log('Temporary test environment removed.');
}
