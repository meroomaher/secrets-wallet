const { workerData, parentPort } = require("node:worker_threads");
require("hash-wasm")
  .argon2id({
    ...workerData,
    iterations: 3,
    memorySize: 65536,
    parallelism: 1,
    hashLength: 32,
    outputType: "binary",
  })
  .then((bytes) => parentPort.postMessage(bytes));
