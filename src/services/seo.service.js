import { ENTITIES } from '../core/config/constants';
import { storageAdapter } from '../core/storage/storage.adapter';
import { auditService } from './audit.service';
import '../data/seedData';

export const seoService = {
  getState() {
    return storageAdapter.getItems(ENTITIES.SEO, {
      sitemapAutoUpdate: true,
      sitemapLastGenerated: new Date().toISOString(),
      routes: []
    });
  },

  getRouteMeta(routeKey = 'global') {
    const routes = this.getState().routes || [];
    return routes.find((r) => r.routeKey === routeKey) || routes[0] || null;
  },

  updateRouteMeta(routeKey, patch) {
    const state = this.getState();
    const routes = (state.routes || []).map((r) =>
      r.routeKey === routeKey ? { ...r, ...patch } : r
    );
    const res = storageAdapter.setItems(ENTITIES.SEO, { ...state, routes }, 'UPDATE');
    if (res.ok) {
      auditService.log({
        module: 'SEO Settings',
        action: 'UPDATE',
        entityId: routeKey,
        summary: `Updated SEO metadata for route "${routeKey}"`
      });
    }
    return { ok: res.ok };
  },

  toggleAutoSitemap() {
    const state = this.getState();
    const nextVal = !state.sitemapAutoUpdate;
    const res = storageAdapter.setItems(
      ENTITIES.SEO,
      { ...state, sitemapAutoUpdate: nextVal },
      'UPDATE'
    );
    return { ok: res.ok, sitemapAutoUpdate: nextVal };
  },

  generateSitemapXml() {
    const state = this.getState();
    const routes = (state.routes || []).filter((r) => !r.noIndex);
    const medicines = storageAdapter.getItems(ENTITIES.MEDICINES, []).filter((m) => m.publicVisible !== false);
    const now = new Date().toISOString();

    const urls = [
      ...routes.map((r) => ({ loc: r.canonical || `https://medorapharmacy.in${r.path}`, priority: r.path === '/' ? '1.0' : '0.8' })),
      ...medicines.map((m) => ({ loc: `https://medorapharmacy.in/medicines/${m.medicineId}`, priority: '0.7' }))
    ];

    const xmlLines = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...urls.map(
        (u) => `  <url><loc>${u.loc}</loc><lastmod>${now.slice(0, 10)}</lastmod><priority>${u.priority}</priority></url>`
      ),
      '</urlset>'
    ];

    storageAdapter.setItems(
      ENTITIES.SEO,
      { ...state, sitemapLastGenerated: now },
      'UPDATE'
    );
    auditService.log({
      module: 'SEO Settings',
      action: 'PUBLISH',
      entityId: 'sitemap',
      summary: `Regenerated sitemap.xml (${urls.length} URLs)`
    });

    return { xml: xmlLines.join('\n'), urlCount: urls.length, generatedAt: now };
  }
};
