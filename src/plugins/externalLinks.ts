/**
 * Markdown (Sätteri hast) plugin for the content collections (work descriptions, About bio):
 * links to other sites (http/https URLs) open in a new tab, like the ExternalLink component,
 * and say so to screen readers.
 */
import type { HastPluginDefinition } from 'satteri';

const EXTERNAL = /^https?:\/\//i;

export const externalLinks: HastPluginDefinition = {
  name: 'external-links',
  element: {
    filter: ['a'],
    visit(node, ctx) {
      const href = node.properties.href;
      if (typeof href !== 'string' || !EXTERNAL.test(href)) return;
      ctx.setProperty(node, 'target', '_blank');
      ctx.setProperty(node, 'rel', ['noopener', 'noreferrer']);
      ctx.appendChild(node, {
        type: 'element',
        tagName: 'span',
        properties: { className: ['visually-hidden'] },
        children: [{ type: 'text', value: ' (opens in a new tab)' }],
      });
    },
  },
};
