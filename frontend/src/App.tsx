import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useSearchParams } from "react-router-dom";
import { ChevronRight, FolderClosed, HardDrive, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FilterControl } from "@/components/FilterControl";
import { Modal } from "@/components/Modal";
import { SourcePicker } from "@/components/SourcePicker";
import { routes } from "@/pages/routes";
import { Overview } from "@/pages/Overview";
import { FoundationPage } from "@/pages/FoundationPage";
import {
  modeLabel,
  parseScope,
  selectSource,
  serializeScope,
  type Filters,
  type Source,
} from "@/types/workspace";

function Brand() {
  return (
    <div className="brand">
      <img src="/netflow.svg" alt="" width="34" height="34" />
      <div>
        <strong>NETFLOW</strong>
        <small>Telemetry Platform</small>
      </div>
    </div>
  );
}

function Navigation({ onNavigate }: { onNavigate?: () => void }) {
  const { search } = useLocation();
  return (
    <nav aria-label="Main navigation">
      {["Monitoring", "Analytics", "Management"].map((group) => (
        <div className="nav-group" key={group}>
          <h2>{group}</h2>
          {routes
            .filter((route) => route.group === group)
            .map((route) => (
              <NavLink
                end
                key={route.path}
                to={{ pathname: route.path, search }}
                onClick={onNavigate}
              >
                <route.icon size={17} strokeWidth={1.7} />
                {route.name}
              </NavLink>
            ))}
        </div>
      ))}
    </nav>
  );
}

export function App() {
  const { pathname } = useLocation();
  const [params, setParams] = useSearchParams();
  const scope = parseScope(params.toString());
  const [drawer, setDrawer] = useState(false);
  const [notice, setNotice] = useState("");
  const route = routes.find(
    (item) => item.path === (pathname.replace(/\/$/, "") || "/"),
  );
  useEffect(() => {
    document.title = (route?.name ?? "Page unavailable") + " · NETFLOW";
  }, [route]);
  function choose(source: Source | null) {
    const next = selectSource(scope, source);
    const removed = Object.keys(scope.filters).filter(
      (key) => !(key in next.filters),
    );
    setNotice(removed.length ? "Cleared filters: " + removed.join(", ") : "");
    setParams(serializeScope(next));
  }
  function apply(filters: Filters) {
    setNotice("");
    setParams(serializeScope({ ...scope, filters }));
  }
  return (
    <div className="app">
      <a className="skip" href="#main">
        Skip to content
      </a>
      <aside className="sidebar">
        <Brand />
        <Navigation />
        <footer>
          <HardDrive size={19} />
          <div>
            <strong>Local workspace</strong>
            <small>Computer Networks Lab</small>
          </div>
        </footer>
      </aside>
      <div className="workspace">
        <header className="context">
          <div className="breadcrumb">
            <div className="mobile-nav">
              <Modal
                drawer
                title="Workspace navigation"
                open={drawer}
                onOpenChange={setDrawer}
                trigger={
                  <Button variant="ghost" aria-label="Open navigation">
                    <Menu />
                  </Button>
                }
              >
                <Navigation onNavigate={() => setDrawer(false)} />
              </Modal>
            </div>
            <FolderClosed size={16} />
            <span>Workspace</span>
            <ChevronRight size={13} />
            <strong>{route?.group ?? "Navigation"}</strong>
          </div>
          <div className="header-actions">
            <SourcePicker source={scope.source} onSelect={choose} />
            <FilterControl scope={scope} apply={apply} />
          </div>
        </header>
        <main tabIndex={-1} id="main">
          <div className="page-heading">
            <div>
              <h1>{route?.name ?? "Page unavailable"}</h1>
              <p>
                {route?.description ??
                  "This address does not match a workspace page."}
              </p>
            </div>
            <span className={"status" + (scope.source ? " synthetic" : "")}>
              <i />
              {modeLabel(scope.source)}
            </span>
          </div>
          <div role="status" className={notice ? "filter-notice" : "sr-only"}>
            {notice}
          </div>
          {Object.keys(scope.filters).length > 0 && (
            <div className="filter-strip" aria-label="Applied filters">
              {Object.entries(scope.filters).map(([key, value]) => (
                <span key={key}>
                  {key} · {String(value)}
                </span>
              ))}
              <button onClick={() => apply({})}>Clear filters</button>
            </div>
          )}
          {!route ? (
            <Button asChild>
              <Link to="/">Open Overview Dashboard</Link>
            </Button>
          ) : route.path === "/" ? (
            <Overview scope={scope} choose={choose} />
          ) : (
            <FoundationPage route={route} scope={scope} choose={choose} />
          )}
        </main>
      </div>
    </div>
  );
}
