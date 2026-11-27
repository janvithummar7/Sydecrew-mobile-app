/**
 * Windows build fix: keeps native (C++) build paths under the 260-char limit.
 *
 * Expo passes -DCMAKE_OBJECT_PATH_MAX=1024 to every native module by default,
 * so CMake never shortens object paths. On Windows (without long paths enabled
 * and a long-path-aware Ninja) the build then fails with
 * "ninja: error: mkdir(...): No such file or directory" in react-native-reanimated,
 * the gesture-handler codegen, etc.
 *
 * 250 makes CMake hash long object paths down so that every path stays below
 * Windows' 260 (file) limit. CMake keeps the file name and swaps the folders
 * for a 32-char hash, so the limit needs room for hash + the longest file name
 * (RNGestureHandlerDetectorShadowNode.cpp.o); 240 was too tight for that one.
 * It only changes object file names inside the build folder, so
 * macOS/Linux/EAS builds are unaffected.
 *
 * Writes the `expo.android.cmakeObjectPathMax` Gradle property (read by
 * expo-modules-autolinking) into android/gradle.properties on prebuild.
 */
const { withGradleProperties } = require('expo/config-plugins');

const KEY = 'expo.android.cmakeObjectPathMax';
const VALUE = '250';

module.exports = function withCmakeObjectPathMax(config) {
  return withGradleProperties(config, (cfg) => {
    const props = cfg.modResults.filter((p) => !(p.type === 'property' && p.key === KEY));
    props.push({ type: 'property', key: KEY, value: VALUE });
    cfg.modResults = props;
    return cfg;
  });
};
