const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const projectRoot = __dirname;
const monorepoRoot = path.resolve(projectRoot, '../..');

const config = getDefaultConfig(projectRoot);

// Watch only the mobile app and shared packages — not the full monorepo root
// (root node_modules has workspace symlinks back to apps which cause circular watching)
config.watchFolders = [
  projectRoot,
  path.resolve(monorepoRoot, 'packages'),
];

// Resolve modules from mobile's node_modules first, then root node_modules
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, 'node_modules'),
  path.resolve(monorepoRoot, 'node_modules'),
];

module.exports = config;
