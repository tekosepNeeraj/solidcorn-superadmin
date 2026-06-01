
export interface BreadcrumbItem {
  label: string;
  link?: string;
}

export interface HeaderConfig {
  type: 'LISTING' | 'BREADCRUMB';

  title?: string;
  subtitle?: string;
  showSearch?: boolean;
  welcome?:string;
  buttonLabel?: string;
  buttonAction?: string;

  breadcrumbs?: BreadcrumbItem[];
}
