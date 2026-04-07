import { useNavigate, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";

function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();

  const role =
    localStorage.getItem("role") || sessionStorage.getItem("role");

  // Theme Toggle Logic
  const [isDark, setIsDark] = useState(
    localStorage.getItem("theme") === "dark" || false
  );

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      root.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [isDark]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("role");

    navigate("/login", { replace: true });
  };

  const navItems = [
    { path: "/dashboard", label: "Dashboard", roles: ["USER", "ADMIN"] },
    { path: "/accounts", label: "Accounts", roles: ["USER", "ADMIN"] },
    { path: "/transactions", label: "Transactions", roles: ["USER", "ADMIN"] },
    { path: "/users", label: "Users", roles: ["ADMIN"] },
    { path: "/audit-logs", label: "Audit Logs", roles: ["ADMIN"] },
    { path: "/transfer", label: "Transfer", roles: ["USER"] },
    { path: "/beneficiaries", label: "Beneficiaries", roles: ["USER"] },
  ];

  return (
    <div className="fixed top-0 left-0 w-64 h-screen bg-white dark:bg-[#0f172a] border-r border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300 flex flex-col justify-between pt-6 pb-4 overflow-y-auto transition-colors duration-200 z-50">
      
      {/* Top Section */}
      <div>
        <h1
          className="text-2xl font-bold text-gray-900 dark:text-white mb-8 pl-6 cursor-pointer"
          onClick={() => navigate("/dashboard")}
        >
          MyBank
        </h1>

        <div className="flex flex-col">
          {navItems.map((item) => {
            if (!item.roles.includes(role)) return null;

            const isActive = location.pathname.startsWith(item.path);
            
            return (
              <div
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`cursor-pointer py-3 pl-6 mb-1 text-sm font-medium transition-colors border-l-4 ${
                  isActive
                    ? "border-[#19a572] bg-gray-100 dark:bg-[#1e293b] text-teal-600 dark:text-white"
                    : "border-transparent hover:bg-gray-50 dark:hover:bg-[#1e293b] hover:text-gray-900 dark:hover:text-white"
                }`}
              >
                {item.label}
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Section */}
      <div className="px-6 mt-auto">
        <button
          onClick={() => setIsDark(!isDark)}
          className="w-full flex justify-center items-center gap-2 mb-4 bg-gray-100 dark:bg-gray-800 py-2 rounded-md text-gray-700 dark:text-gray-300 font-medium hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
        >
          {isDark ? "☀️ Light Mode" : "🌙 Dark Mode"}
        </button>

        <button
          onClick={handleLogout}
          className="w-full bg-[#ef4444] py-2 rounded-md text-white font-medium hover:bg-red-600 transition-colors"
        >
          Logout
        </button>
      </div>
    </div>
  );
}

export default Sidebar;