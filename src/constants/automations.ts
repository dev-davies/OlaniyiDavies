import type { Automation } from '@/types/automation';
import { PackageCheck, ShieldCheck, Calculator, Users, FileSpreadsheet, Workflow } from 'lucide-vue-next';

// Scripts, automations and integrations: work that isn't a website.
// Shown under "What I have been up to" on the home page and on /projects.
// To add one: copy an entry, give it a new id, and pick an icon from
// https://lucide.dev/icons (import it above). `github` and `link` are optional.
// This page is public: describe the work without company names, staff names,
// portal addresses or record IDs.
export const automations: Automation[] = [
  {
    id: 1,
    title: 'Inventory Webhooks',
    description: 'Serverless endpoints called by Bitrix24 automation rules. They turn purchase and stock-transfer records into draft stock receipts, write-offs and branch-to-branch movements, write a reference back so a repeat call never duplicates anything, and tag the people who post them.',
    tags: ['Node.js', 'Vercel Serverless', 'Bitrix24 REST API', 'Webhooks'],
    icon: PackageCheck,
  },
  {
    id: 2,
    title: 'Sales Warehouse Guard',
    description: "Stops a sale taken from the wrong warehouse: it checks every product line on the deal, moves the deal back a stage and names the lines at fault. Bitrix24 can't enforce this rule itself, so it runs outside the portal, with a read-only sweep for past deals.",
    tags: ['Node.js', 'Serverless', 'Business Rules'],
    icon: ShieldCheck,
  },
  {
    id: 3,
    title: 'Bonus & Instalment Calculators',
    description: "Endpoints for the sums workflows can't do: staff bonus per product, at different rates for dealers and customers, and live outstanding balances for instalment and layaway sales.",
    tags: ['Node.js', 'Catalog API', 'CRM Automation'],
    icon: Calculator,
  },
  {
    id: 4,
    title: 'HR Automations',
    description: "Keeps disciplinary cases in step with each employee's record, plus a weekly, re-runnable reminder that messages staff only about the details still missing from their profile.",
    tags: ['Node.js', 'Bitrix24 REST API', 'HR Operations'],
    icon: Users,
  },
  {
    id: 5,
    title: 'Stock Reporting Toolkit',
    description: 'Command-line tools: a bulk opening-stock loader (CSV in, one receipt per warehouse, dry run by default), product and sales tracing across branches, and month-by-month stock ledgers exported to PDF.',
    tags: ['Node.js', 'Python', 'CSV', 'PDF Reports'],
    icon: FileSpreadsheet,
  },
  {
    id: 6,
    title: 'Workflow Templates & Safety Checks',
    description: 'Sales-pipeline business-process templates, a script that checks branch and warehouse settings against the live portal before any bulk change, and self-tests for every endpoint.',
    tags: ['Bitrix24 Workflows', 'Testing', 'Process Design'],
    icon: Workflow,
  },
];
