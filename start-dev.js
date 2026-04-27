process.chdir(__dirname);
process.argv = [process.argv[0], process.argv[1], 'run', 'dev'];
require('/tmp/package/bin/npm-cli.js');
