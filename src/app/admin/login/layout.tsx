// This layout intentionally renders ONLY the page (no sidebar, no topbar, no ticker).
// It lives inside /admin/login/ and overrides the parent /admin/layout.tsx for this route.
export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
