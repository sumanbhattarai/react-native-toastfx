export default {
  extends: ['@commitlint/config-conventional'],
  rules: { 'references-empty': [2, 'never'] },
  // release-it writes these, and a release has no issue of its own
  ignores: [(message) => /^chore: release \d+\.\d+\.\d+/.test(message)],
};
