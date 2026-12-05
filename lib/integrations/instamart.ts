import { CATALOGUE, catalogueItem } from '@/data/catalogue';
import type { CatalogueItem, SourceMode } from '@/lib/types';

/**
 * Ingredient / product discovery adapter.
 *
 * The challenge's relevant Swiggy MCP capability is product discovery, so this
 * is deliberately a narrow interface: search the catalogue, resolve an id.
 * The fixture implementation is what the prototype actually runs on. A live
 * implementation is wired only when credentials exist in the environment, and
 * the app reports which mode it is in rather than implying a live connection.
 *
 * Swiggy brief: https://www.foodforthoughtchallenge.in/
 * Builders Club docs: https://mcp.swiggy.com/builders/docs/
 */
export interface DiscoveryResult {
  items: CatalogueItem[];
  mode: SourceMode;
  note: string;
}

export interface IngredientDiscovery {
  mode: SourceMode;
  label: string;
  search(query: string, campusId?: string): Promise<DiscoveryResult>;
  resolve(catalogueId: string): Promise<CatalogueItem | undefined>;
}

const FIXTURE_NOTE =
  'Demo catalogue: local fixture prices and pack sizes. Not live Instamart stock or pricing.';

export const fixtureDiscovery: IngredientDiscovery = {
  mode: 'demo-catalogue',
  label: 'Demo catalogue',
  async search(query, campusId) {
    const q = query.trim().toLowerCase();
    const items = CATALOGUE.filter((c) => {
      if (campusId && c.unavailableInCampuses?.includes(campusId)) return false;
      if (!q) return true;
      return c.name.toLowerCase().includes(q) || c.id.includes(q);
    });
    return { items, mode: 'demo-catalogue', note: FIXTURE_NOTE };
  },
  async resolve(catalogueId) {
    return catalogueItem(catalogueId);
  },
};

export interface IntegrationStatus {
  configured: boolean;
  mode: SourceMode;
  label: string;
  detail: string;
}

/** Read-only view of what is actually wired, for the Evaluator View. */
export function instamartStatus(): IntegrationStatus {
  const url = process.env.INSTAMART_MCP_URL?.trim();
  const token = process.env.INSTAMART_MCP_TOKEN?.trim();
  if (url && token) {
    return {
      configured: true,
      mode: 'demo-catalogue',
      label: 'MCP endpoint configured, not verified',
      detail:
        'INSTAMART_MCP_URL and a token are present. This prototype still serves the fixture catalogue until a live discovery call has been verified against the real endpoint, so nothing here claims to be live data.',
    };
  }
  return {
    configured: false,
    mode: 'demo-catalogue',
    label: 'Demo catalogue (no credentials)',
    detail:
      'No Instamart MCP credentials in the environment. Product discovery runs against the local fixture catalogue. The adapter in lib/integrations/instamart.ts is the single integration point.',
  };
}

export function getDiscovery(): IngredientDiscovery {
  // Live discovery is intentionally not faked. Until a verified live client
  // exists, every caller gets the fixture adapter and the honest mode label.
  return fixtureDiscovery;
}
