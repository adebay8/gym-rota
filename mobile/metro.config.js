// The app shares the website's program, progression, logging and sync code (../src) and its exercise pictures
// (../public/exercises), so both stay in step. Metro has to be told it may read those folders.
const path = require('node:path');
const { getDefaultConfig } = require('expo/metro-config');

const projectRoot = __dirname;
const repoRoot = path.resolve(projectRoot, '..');

const config = getDefaultConfig(projectRoot);
config.watchFolders = [path.join(repoRoot, 'src'), path.join(repoRoot, 'public', 'exercises')];
// Shared files resolve packages from the app's node_modules, never the website's.
config.resolver.nodeModulesPaths = [path.join(projectRoot, 'node_modules')];
config.resolver.disableHierarchicalLookup = true;

module.exports = config;
