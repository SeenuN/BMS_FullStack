import Layout from "../components/Layout";
import AdminDashboard from "./AdminDashboard";
import UserDashboard from "./UserDashboard";

function Dashboard() {
  const role =
    localStorage.getItem("role") || sessionStorage.getItem("role");

  return (
    <Layout>
      {role === "ADMIN" ? <AdminDashboard /> : <UserDashboard />}
    </Layout>
  );
}

export default Dashboard;