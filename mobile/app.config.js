// WEB_BASE_URL is set when building for GitHub Pages, which serves the app from a sub-folder.
module.exports = ({ config }) => ({
  ...config,
  experiments: { ...config.experiments, baseUrl: process.env.WEB_BASE_URL ?? '' },
});
