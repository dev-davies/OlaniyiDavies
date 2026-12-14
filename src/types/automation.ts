import type { Component } from 'vue';

/** A script, automation or integration: work that isn't a website to visit. */
export interface Automation {
  id: number;
  title: string;
  description: string;
  /** Tools and techniques, shown as small badges */
  tags: string[];
  /** Lucide icon shown next to the title */
  icon: Component;
  /** Optional link to the code (e.g. a public GitHub repo) */
  github?: string;
  /** Optional link to a write-up or demo */
  link?: string;
}
