const fs = require('fs');
const path = require('path');

module.exports = function (context) {
  const podfilePath = path.join(context.opts.projectRoot, 'platforms', 'ios', 'Podfile');
  if (!fs.existsSync(podfilePath)) return;

  let podfile = fs.readFileSync(podfilePath, 'utf8');
  if (podfile.includes('IPHONEOS_DEPLOYMENT_TARGET')) return;

  const postInstallHook = `
post_install do |installer|
  installer.pods_project.targets.each do |target|
    target.build_configurations.each do |config|
      config.build_settings['IPHONEOS_DEPLOYMENT_TARGET'] = '13.0'
      if target.respond_to?(:product_type) && target.product_type == 'com.apple.product-type.bundle'
        config.build_settings['CODE_SIGNING_ALLOWED'] = 'NO'
      end
    end
  end
end
`;

  fs.writeFileSync(podfilePath, podfile + '\n' + postInstallHook, 'utf8');
  console.log('Podfile mis à jour avec post_install (Xcode 16 / GoogleUtilities fix).');
};
