import Sidebar from "./Sidebar";
import Navbar from "./Navbar";

export default function DashboardLayout({ children, legacy = false }) {
  return (
    <div className="workspace">
      <a className="skip-link" href="#workspace-content">Skip to content</a>
      <Sidebar />
      <div className="workspace-body">
        <Navbar />
        <main id="workspace-content" className="workspace-main" tabIndex={-1}>
          <div className={legacy ? "workspace-legacy" : undefined}>{children}</div>
        </main>
      </div>
    </div>
  );
}
