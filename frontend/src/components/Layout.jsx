import Sidebar from "./Sidebar";

export default function Layout({ children }) {
  return (
    <div style={{ display: "flex" }}>

      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <div style={{
        marginLeft: 220,
        flex: 1,
        minHeight: "100vh",
        background: "#0f1117",
        padding: 28,
      }}>
        {children}
      </div>

    </div>
  );
}