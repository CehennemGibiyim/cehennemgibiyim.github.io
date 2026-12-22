// Tarayıcı testlerinde dış ağa bağımlı olmadan deterministik GitHub yanıtı.
export function createGithubFixture(data) {
  const repos = data.repos.map((repo) => ({
    name: repo.name, html_url: repo.url, description: repo.description || '', language: repo.language || '',
    fork: false, archived: false, pushed_at: repo.pushed_at, updated_at: repo.pushed_at,
    has_pages: !!repo.site, homepage: repo.site || '', stargazers_count: repo.stars || 0,
    topics: repo.topics || [], created_at: repo.created_at
  }));
  const byName = new Map(data.repos.map((repo) => [repo.name, repo]));

  function releaseFixture(repo) {
    if (!repo.release) return [];
    const release = repo.release;
    return [{
      tag_name: release.tag, name: release.name, html_url: release.url, prerelease: release.pre,
      published_at: release.date, body: release.notes || '', draft: false,
      assets: (release.assets || []).map((asset) => ({
        name: asset.name, browser_download_url: asset.url, size: asset.size,
        download_count: asset.downloads || 0, digest: asset.sha256 ? `sha256:${asset.sha256}` : ''
      }))
    }];
  }

  function payload(pathname) {
    if (/^\/users\/[^/]+\/repos$/.test(pathname)) return repos;
    if (/^\/users\/[^/]+\/events\/public$/.test(pathname)) return [];
    const match = pathname.match(/^\/repos\/[^/]+\/([^/]+)\/(languages|releases)$/);
    if (match) {
      const repo = byName.get(decodeURIComponent(match[1]));
      if (!repo) return {};
      return match[2] === 'languages' ? (repo.langs || {}) : releaseFixture(repo);
    }
    return [];
  }
  return { repos, byName, payload };
}

export function mockPlaywrightGithub(route, fixture, origin) {
  const url = new URL(route.request().url());
  if (url.origin === origin) return route.continue();
  if (url.hostname === 'api.github.com') {
    return route.fulfill({
      status: 200,
      contentType: 'application/json',
      headers: { 'Access-Control-Allow-Origin': '*' },
      body: JSON.stringify(fixture.payload(url.pathname))
    });
  }
  return route.abort();
}
