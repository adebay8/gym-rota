// expo-notifications adds the push entitlement (aps-environment). The app only uses local notifications,
// and a free Apple ID can't sign push, so drop it: the app then installs with a free account too.
const { withEntitlementsPlist } = require('expo/config-plugins');

module.exports = function withoutPushEntitlement(config) {
  return withEntitlementsPlist(config, (entitlements) => {
    delete entitlements.modResults['aps-environment'];
    return entitlements;
  });
};
