import type { Automation } from '@/types/automation';
import { Braces, Workflow, DatabaseZap, Webhook } from 'lucide-vue-next';

// Scripts, automations and integrations: work that isn't a website.
// Shown under "What I have been up to" on the home page and on /projects.
// To add one: copy an entry, give it a new id, and pick an icon from
// https://lucide.dev/icons (import it above). `github` and `link` are optional.
export const automations: Automation[] = [
  {
    id: 1,
    title: 'Bitrix24 REST API Toolkit',
    description: 'Node.js scripts that configure a Bitrix24 portal in bulk through its REST API: CRM pipelines, smart processes, custom fields, departments and users. Batched requests, dry runs, and a check after every change.',
    tags: ['Node.js', 'Bitrix24 REST API', 'Batch Requests'],
    icon: Braces,
  },
  {
    id: 2,
    title: 'Workflow Template Design',
    description: 'Business-process templates for approvals, payments, onboarding and off-boarding, plus stage robots and triggers. Templates are generated from code and imported, so they can be versioned and rebuilt.',
    tags: ['Bitrix24 Workflows', 'Robots & Triggers', 'Process Design'],
    icon: Workflow,
  },
  {
    id: 3,
    title: 'CRM Audits & Clean-up',
    description: 'Small scripts that find and fix problems across the CRM: stuck workflow tasks, mismatched field values, broken lookups and misconfigured settings, with a report of every change made.',
    tags: ['Node.js', 'Data Quality', 'Automation'],
    icon: DatabaseZap,
  },
  {
    id: 4,
    title: 'Webhook Integrations',
    description: 'Connecting Bitrix24 with in-house web apps so that sales, stock movements and staff records flow into the CRM automatically, without double entry.',
    tags: ['Webhooks', 'REST API', 'Integrations'],
    icon: Webhook,
  },
];
