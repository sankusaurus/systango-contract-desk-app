import { lazy, Suspense } from "react";
import { HashRouter, Route, Routes } from "react-router-dom";
import { AppLayout } from "./components/layout/AppLayout";
import { AppStoreProvider } from "./store/AppStore";

const DashboardPage = lazy(() => import("./pages/DashboardPage").then((module) => ({ default: module.DashboardPage })));
const MattersPage = lazy(() => import("./pages/MattersPage").then((module) => ({ default: module.MattersPage })));
const MatterDetailPage = lazy(() => import("./pages/MatterDetailPage").then((module) => ({ default: module.MatterDetailPage })));
const DocumentsPage = lazy(() => import("./pages/DocumentsPage").then((module) => ({ default: module.DocumentsPage })));
const ClauseLibraryPage = lazy(() => import("./pages/ClauseLibraryPage").then((module) => ({ default: module.ClauseLibraryPage })));
const RisksPage = lazy(() => import("./pages/RisksPage").then((module) => ({ default: module.RisksPage })));
const ApprovalsPage = lazy(() => import("./pages/ApprovalsPage").then((module) => ({ default: module.ApprovalsPage })));
const TasksPage = lazy(() => import("./pages/TasksPage").then((module) => ({ default: module.TasksPage })));
const ReportsPage = lazy(() => import("./pages/ReportsPage").then((module) => ({ default: module.ReportsPage })));
const SettingsPage = lazy(() => import("./pages/SettingsPage").then((module) => ({ default: module.SettingsPage })));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage").then((module) => ({ default: module.NotFoundPage })));

function PageLoading() {
  return (
    <div className="flex min-h-[40vh] items-center justify-center">
      <div className="flex items-center gap-3 text-sm font-semibold text-slate-500">
        <span className="h-5 w-5 animate-spin rounded-full border-2 border-slate-200 border-t-teal-600" />
        Loading workspace…
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AppStoreProvider>
      <HashRouter>
        <Suspense fallback={<PageLoading />}>
          <Routes>
            <Route element={<AppLayout />}>
              <Route index element={<DashboardPage />} />
              <Route path="matters" element={<MattersPage />} />
              <Route path="matters/:matterId" element={<MatterDetailPage />} />
              <Route path="documents" element={<DocumentsPage />} />
              <Route path="clauses" element={<ClauseLibraryPage />} />
              <Route path="risks" element={<RisksPage />} />
              <Route path="approvals" element={<ApprovalsPage />} />
              <Route path="tasks" element={<TasksPage />} />
              <Route path="reports" element={<ReportsPage />} />
              <Route path="settings" element={<SettingsPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </Suspense>
      </HashRouter>
    </AppStoreProvider>
  );
}
