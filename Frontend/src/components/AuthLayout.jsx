import { Bell } from "lucide-react";
import PipelineGraphic from "./PipelineGraphic";

export default function AuthLayout({ title, description, children, footer }) {
  return (
    <main className="auth-layout">
      <div className="auth-content">
        <div className="auth-card" data-enter>
          <div className="notifier-brand">
            <span className="notifier-mark"><Bell size={18} aria-hidden="true" /></span>
            <span>Notifier</span>
          </div>
          <header>
            <h1>{title}</h1>
            <p>{description}</p>
          </header>
          {children}
          <footer>{footer}</footer>
        </div>
      </div>
      <div className="auth-visual">
        <div>
          <p>From queue<br />to delivery.</p>
          <PipelineGraphic />
        </div>
      </div>
    </main>
  );
}
