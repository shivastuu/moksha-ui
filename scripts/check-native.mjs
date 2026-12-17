// Resolve the published API with Metro's bare RN conditions, without Expo aliases.
import { resolve as metroResolve } from 'metro-resolver';
import { readFileSync, existsSync, realpathSync, statSync } from 'node:fs';
import { resolve, join, dirname, relative } from 'node:path';
import assert from 'node:assert/strict';
const manifest = JSON.parse(readFileSync('packages/ui/package.json'));
const getPackage = file => existsSync(file) ? JSON.parse(readFileSync(file)) : null;
const context = {
  originModulePath: resolve('index.js'), isESMImport: true, dev: false, allowHaste: false,
  doesFileExist: existsSync, assetExts: new Set(), sourceExts: ['js','jsx','json','ts','tsx'], preferNativePlatform: true,
  nodeModulesPaths: [], mainFields: ['react-native','browser','main'], getPackage,
  unstable_enablePackageExports: true, unstable_conditionNames: ['react-native'], unstable_conditionsByPlatform: {},
  unstable_logWarning: warning => { throw Error(warning); },
  fileSystemLookup(file) {
    if (!existsSync(file)) return { exists: false };
    return { exists: true, type: statSync(file).isDirectory() ? 'd' : 'f', realPath: realpathSync(file) };
  },
  getPackageForModule(file) {
    for (let dir = dirname(file); dir !== dirname(dir); dir = dirname(dir)) {
      const pkg = getPackage(join(dir, 'package.json'));
      if (pkg) return { rootPath: dir, packageRelativePath: relative(dir, file), packageJson: pkg };
    }
    return null;
  },
};
for (const platform of ['ios', 'android']) {
  for (const [key, value] of Object.entries(manifest.exports)) {
    if (!value['react-native']) continue;
    const result = metroResolve(context, manifest.name + key.slice(1), platform);
    assert.equal(realpathSync(result.filePath), resolve('packages/ui', value['react-native']));
  }
  console.log(platform, 'bare Metro exports OK');
}
