module.exports = {
  ci: {
    collect: {
      url: ['http://127.0.0.1:4173/', 'http://127.0.0.1:4173/taxi/'],
      numberOfRuns: 1,
      settings: {
        chromeFlags: '--headless --host-resolver-rules="MAP * ~NOTFOUND, EXCLUDE localhost"',
        blockedUrlPatterns: ['https://*'],
        onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo']
      }
    },
    assert: {
      assertions: {
        'categories:performance': ['warn', { minScore: 0.80 }],
        'categories:accessibility': ['warn', { minScore: 0.90 }],
        'categories:best-practices': ['warn', { minScore: 0.90 }],
        'categories:seo': ['warn', { minScore: 0.90 }]
      }
    }
  }
};
