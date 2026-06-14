import adapter from '@sveltejs/adapter-static';

/** @type {import('@sveltejs/kit').Config} */
const config = {
  kit: {
    adapter: adapter({
      pages: 'build',
      assets: 'build',
      fallback: undefined,
      precompress: true,
      strict: false,
    }),
    prerender: {
      handleHttpError: 'warn',
      handleUnseenRoutes: 'warn',
      entries: ['*'],
    },
  },
};

export default config;