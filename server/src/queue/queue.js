const { Queue } = require("bullmq");

const connection = { host: "localhost", port: 6379 };
const queue = new Queue("analysis", { connection });

module.exports = { queue, connection };