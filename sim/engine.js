// Loads the rules engine straight out of index.html, so the page stays the only copy of the rules.
const fs = require('fs');
const path = require('path');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const block = html.match(/<script id="engine">([\s\S]*?)<\/script>/);
if (!block) throw new Error('index.html has no <script id="engine"> block');

module.exports = new Function(block[1] + '\nreturn Engine;')();
