import type {ReactNode} from 'react';
import {Link} from 'react-router';
import {Breadcrumb, type Crumb} from '~/components/Breadcrumb';

export function PolicyDocument({
  title,
  children,
  kicker = 'Gold Custom · Legal',
  crumbs,
  className,
}: {
  title: string;
  children: ReactNode;
  kicker?: string;
  /** Defaults to Home / {title}. */
  crumbs?: Crumb[];
  className?: string;
}) {
  return (
    <main
      className={`policy-page policy-document${className ? ` ${className}` : ''}`}
    >
      <div className="section-inner policy-breadcrumb">
        <Breadcrumb items={crumbs ?? [{label: 'Home', to: '/'}, {label: title}]} />
      </div>
      <section className="policy-hero">
        <div className="section-inner">
          <p className="policy-kicker">{kicker}</p>
          <h1>{title}</h1>
        </div>
      </section>
      <article className="section-inner policy-rich-content">
        {children}
        <Link className="policy-home-link" to="/">
          Back to home
        </Link>
      </article>
    </main>
  );
}
