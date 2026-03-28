import UserDashboard from "./UserDashboard";
import AdminDashboard from "./AdminDashboard";

function Dashboard() {
  const role = sessionStorage.getItem("role");
  console.log("LOCAL:", localStorage.getItem("role"));
  console.log("SESSION:", sessionStorage.getItem("role"));
  console.log("Dashboard component loaded");
  if (role === "ADMIN") {
    return <AdminDashboard />;
  }

  return <UserDashboard />;
}

export default Dashboard;