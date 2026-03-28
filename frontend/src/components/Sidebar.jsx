import { useNavigate } from "react-router-dom";

function Sidebar() {
  const navigate = useNavigate();

  const role =
    localStorage.getItem("role") || sessionStorage.getItem("role");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("role");

    navigate("/login", { replace: true });
  };

  return (
    <div className="w-64 h-screen bg-gray-800 text-white flex flex-col justify-between p-4">
      
      {/* Top Section */}
      <div>
        <h1
          className="text-xl font-bold mb-6 cursor-pointer"
          onClick={() => navigate("/dashboard")}
        >
          MyBank
        </h1>

        <div className="space-y-4">

          {/* Common */}
          <p onClick={() => navigate("/dashboard")} className="cursor-pointer hover:text-gray-300">
            Dashboard
          </p>

          <p onClick={() => navigate("/accounts")} className="cursor-pointer hover:text-gray-300">
            Accounts
          </p>

          <p onClick={() => navigate("/transactions")} className="cursor-pointer hover:text-gray-300">
            Transactions
          </p>

          {/* USER ONLY */}
          {role === "USER" && (
            <>
              <p onClick={() => navigate("/transfer")} className="cursor-pointer hover:text-gray-300">
                Transfer
              </p>

              <p onClick={() => navigate("/beneficiaries")} className="cursor-pointer hover:text-gray-300">
                Beneficiaries
              </p>
            </>
          )}

          {/* ADMIN ONLY */}
          {role === "ADMIN" && (
            <>
              <p onClick={() => navigate("/users")} className="cursor-pointer hover:text-gray-300">
                Users
              </p>

              <p onClick={() => navigate("/audit-logs")} className="cursor-pointer hover:text-gray-300">
                Audit Logs
              </p>
            </>
          )}
        </div>
      </div>

      {/* Bottom Section */}
      <button
        onClick={handleLogout}
        className="bg-red-500 py-2 rounded hover:bg-red-600"
      >
        Logout
      </button>
    </div>
  );
}

export default Sidebar;