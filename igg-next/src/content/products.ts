// AI Products page copy, from IGG's old AI Products page (IGG Labs.ai). The category labels are new.

export const PRODUCTS_PAGE = {
  title: 'Governed, secure enterprise AI, ready to deploy',
  lede: 'IGG Labs.ai is a product suite that gives enterprises visibility, governance and practical AI capability across infrastructure, data and content.',
  demo: { label: 'Book a demo', href: '/contact?interest=ai-products&topic=demo' },
};

export type Product = { id: string; name: string; kind: string; text: string; features: string[] };

export const PRODUCTS = {
  id: 'products',
  title: 'Six products on one governed platform',
  copy: 'Every product runs through AI-Gate, so access, data-loss controls and the audit trail are the same wherever AI is used.',
  items: [
    {
      id: 'ai-gate', name: 'AI-Gate', kind: 'Governance',
      text: 'Unified governance, security and visibility for enterprise AI.',
      features: ['Policy-driven access to models and tools', 'Prompt and data-loss controls', 'Usage analytics and audit trail'],
    },
    {
      id: 'ai-genesis', name: 'AI-Genesis', kind: 'Enterprise chat',
      text: 'Governed enterprise interface for secure AI.',
      features: ['Enterprise chat over approved models', 'Role-based knowledge access', 'Full governance via AI-Gate'],
    },
    {
      id: 'smart-search', name: 'Smart Search', kind: 'Knowledge',
      text: 'Find organisational insights instantly across content.',
      features: ['Contextual semantic search', 'Connectors for OneDrive, SharePoint, archives and databases', 'Interactive document AI agent'],
    },
    {
      id: 'data-weaver', name: 'Data Weaver', kind: 'Analytics',
      text: 'Natural language query to visual insights.',
      features: ['Ask questions in plain English', 'Auto-generated charts and dashboards', 'Connects to warehouses and apps'],
    },
    {
      id: 'ai-sense', name: 'AI-Sense', kind: 'Infrastructure',
      text: 'Unified infrastructure monitoring and anomaly analysis.',
      features: ['Cross-stack telemetry', 'Anomaly detection and root-cause hints', 'Predictive maintenance signals'],
    },
    {
      id: 'ai-vision', name: 'AI-Vision', kind: 'Computer vision',
      text: 'Real-time computer vision and image recognition.',
      features: ['CCTV analytics', 'Object, PPE and intrusion detection', 'Edge deployment'],
    },
  ] as Product[],
};

export const SPOTLIGHT = {
  id: 'smart-search-spotlight',
  title: 'AI-powered search and document chat for the information your team already has',
  copy: [
    'Smart Search understands user intent, concepts and past proposals to retrieve exact details beyond keyword matching.',
    'It indexes files across OneDrive, SharePoint, proposal archives and internal databases, and an interactive document agent synthesises complex content into precise answers in real time.',
  ],
  connectors: ['OneDrive', 'SharePoint', 'Proposal archives', 'Internal databases'],
};

export const PRODUCTS_CTA = {
  title: 'See the IGG Labs suite in action',
  copy: 'Book a 30-minute walkthrough tailored to your data and security posture.',
};
