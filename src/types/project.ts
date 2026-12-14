export interface Project {
  id: number;
  title: string;
  description: string;
  image: string;
  /** Screenshot size in pixels, so the page keeps room for it while it loads */
  imageWidth: number;
  imageHeight: number;
  tags: string[];
  link?: string;
  github?: string;
  icon: any;
  status?: string;
}
