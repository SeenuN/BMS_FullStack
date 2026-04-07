import Sidebar from "./Sidebar";

function Layout({ children }) {
  return (
    <div className="flex bg-gray-50 dark:bg-[#0b1221] min-h-screen text-gray-900 dark:text-gray-200 transition-colors duration-200">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content with margin to offset fixed sidebar */}
      <div className="flex-1 p-6 ml-64 min-h-screen">
        {children}
      </div>
    </div>
  );
}

export default Layout;