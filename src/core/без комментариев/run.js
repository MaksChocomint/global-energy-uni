/**
 * Для запуска используйте:
 *
 * npx ts-node run.js
 *
 * или установите ts-node глобально:
 *
 * npm install -g ts-node
 * ts-node run.js
 */

const ts = require("ts-node");
ts.register({
  transpileOnly: true,
  compilerOptions: {
    module: "commonjs",
    target: "es2020",
    skipLibCheck: true,
    esModuleInterop: true,
    moduleResolution: "node",
  },
});

const examples = require("./core-algorithm-examples.ts");

examples.runAllExamples();
