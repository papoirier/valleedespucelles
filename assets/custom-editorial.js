/**
 * Adresses courriel protégées contre les robots.
 *
 * Dans le contenu de la page (pages, politiques, blocs de texte), écrire :
 *   [EMAIL]      → info@valleedespucelles.com
 *   [COMMANDES]  → commandes@valleedespucelles.com
 * Le jeton est remplacé par un lien mailto: une fois la page chargée.
 * L'adresse complète n'apparaît jamais dans le HTML envoyé par Shopify.
 *
 * Seuls les nœuds de texte sont modifiés : le reste de la page (composants
 * Horizon, écouteurs d'événements) n'est pas reconstruit.
 */
document.addEventListener('DOMContentLoaded', () => {
  const main = document.querySelector('main');
  if (!main) return;

  const domain = 'valleedespucelles.com';
  const users = {
    EMAIL: 'info',
    COMMANDES: 'commandes',
  };

  const tokenTest = /\[(EMAIL|COMMANDES)\]/;
  const tokenSplit = /(\[(?:EMAIL|COMMANDES)\])/;

  // Repérer d'abord les nœuds de texte qui contiennent un jeton.
  const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT, {
    acceptNode: (node) =>
      tokenTest.test(node.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP,
  });

  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);

  // Puis remplacer chaque jeton par un lien.
  nodes.forEach((node) => {
    const fragment = document.createDocumentFragment();

    node.nodeValue.split(tokenSplit).forEach((part) => {
      const match = part.match(/^\[(EMAIL|COMMANDES)\]$/);
      if (!match) {
        if (part) fragment.appendChild(document.createTextNode(part));
        return;
      }
      const addr = `${users[match[1]]}@${domain}`;
      const link = document.createElement('a');
      link.href = `mailto:${addr}`;
      link.textContent = addr;
      fragment.appendChild(link);
    });

    node.parentNode.replaceChild(fragment, node);
  });
});
