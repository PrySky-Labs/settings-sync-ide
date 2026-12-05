#!/usr/bin/env node
'use strict';
const core = require('../lib/sync-core');
const cmd = process.argv[2] || 'inspect';
if (cmd === 'ides') console.log(JSON.stringify(core.detectInstalledIdes(), null, 2));
else console.log(JSON.stringify(core.inspectProjectRules(process.argv[3] || process.cwd()), null, 2));
