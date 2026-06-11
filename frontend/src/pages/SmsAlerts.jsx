import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import {
  getSmsHistory,
  getAllSmsHistory,
  getSmsPreferences,
  updateSmsPreferences,
} from "../services/smsService";

function SmsAlerts() {
  const [logs, setLogs] = useState([]);
  const [preferences, setPreferences] = useState(null);
  const [activeTab, setActiveTab] = useState("history");
  const [filter, setFilter] = useState("ALL");
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState("");

  const role =
    localStorage.getItem("role") || sessionStorage.getItem("role");

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const historyData =
        role === "ADMIN" ? await getAllSmsHistory() : await getSmsHistory();
      setLogs(historyData || []);

      const prefData = await getSmsPreferences();
      setPreferences(prefData);
    } catch (err) {
      console.error("SMS data fetch error:", err);
    }
  };

  const handleToggle = async (field) => {
    if (!preferences) return;
    setSaving(true);
    setSaveMsg("");
    const updated = { ...preferences, [field]: !preferences[field] };
    try {
      const result = await updateSmsPreferences({
        transactionAlerts: updated.transactionAlerts,
        securityAlerts: updated.securityAlerts,
        fraudAlerts: updated.fraudAlerts,
        otpAlerts: updated.otpAlerts,
      });
      setPreferences(result);
      setSaveMsg("✅ Preferences updated!");
    } catch (err) {
      console.error("Pref update error:", err);
      setSaveMsg("❌ Failed to save");
    } finally {
      setSaving(false);
      setTimeout(() => setSaveMsg(""), 2500);
    }
  };

  const typeColor = (type = "") => {
    switch (type) {
      case "TRANSACTION":
        return "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400";
      case "SECURITY":
        return "bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400";
      case "FRAUD":
        return "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400";
      case "OTP":
        return "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400";
      default:
        return "bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-400";
    }
  };

  const statusColor = (status = "") =>
    status === "SENT"
      ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400"
      : "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400";

  const channelIcon = (channel = "") => {
    switch (channel) {
      case "EMAIL":
        return "✉️";
      case "TWILIO":
        return "📲";
      case "CONSOLE":
        return "🖥️";
      default:
        return "📱";
    }
  };

  const typeIcon = (type = "") => {
    switch (type) {
      case "TRANSACTION":
        return "💰";
      case "SECURITY":
        return "🔐";
      case "FRAUD":
        return "⚠️";
      case "OTP":
        return "🔑";
      default:
        return "📱";
    }
  };

  const filteredLogs =
    filter === "ALL" ? logs : logs.filter((l) => l.smsType === filter);

  const filterOptions = ["ALL", "TRANSACTION", "SECURITY", "FRAUD", "OTP"];

  const prefItems = [
    {
      field: "transactionAlerts",
      label: "Transaction Alerts",
      desc: "Deposit, withdrawal & transfer notifications",
      icon: "💰",
    },
    {
      field: "securityAlerts",
      label: "Security Alerts",
      desc: "Login notifications & suspicious activity",
      icon: "🔐",
    },
    {
      field: "fraudAlerts",
      label: "Fraud Alerts",
      desc: "Unusual transaction warnings",
      icon: "⚠️",
    },
    {
      field: "otpAlerts",
      label: "OTP Delivery",
      desc: "One-time passwords for verification",
      icon: "🔑",
    },
  ];

  return (
    <Layout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          📱 SMS Alerts
        </h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm">
          View your banking SMS notifications & manage alert preferences
        </p>
      </div>

      {/* Tab Switcher */}
      <div className="flex gap-2 mb-5">
        <button
          onClick={() => setActiveTab("history")}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            activeTab === "history"
              ? "bg-teal-600 dark:bg-[#19a572] text-white shadow-md"
              : "bg-white dark:bg-[#182235] text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-[#1e293b]"
          }`}
        >
          📋 SMS History
        </button>
        <button
          onClick={() => setActiveTab("preferences")}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            activeTab === "preferences"
              ? "bg-teal-600 dark:bg-[#19a572] text-white shadow-md"
              : "bg-white dark:bg-[#182235] text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-[#1e293b]"
          }`}
        >
          ⚙️ Preferences
        </button>
      </div>

      {/* ══════════ SMS HISTORY TAB ══════════ */}
      {activeTab === "history" && (
        <>
          {/* Filter Bar */}
          <div className="bg-white dark:bg-[#182235] p-4 rounded-xl shadow-sm dark:shadow-none border border-gray-100 dark:border-gray-700/50 mb-5 flex flex-wrap items-center gap-2 transition-colors">
            <span className="text-sm text-gray-500 dark:text-gray-400 mr-2">
              Filter:
            </span>
            {filterOptions.map((opt) => (
              <button
                key={opt}
                onClick={() => setFilter(opt)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  filter === opt
                    ? "bg-teal-600 dark:bg-[#19a572] text-white"
                    : "bg-gray-100 dark:bg-[#0f172a] text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-800"
                }`}
              >
                {opt === "ALL" ? "All" : opt}
              </button>
            ))}
            <span className="ml-auto text-xs text-gray-400">
              {filteredLogs.length} message{filteredLogs.length !== 1 ? "s" : ""}
            </span>
          </div>

          {/* SMS Cards / Table */}
          <div className="space-y-3">
            {filteredLogs.length > 0 ? (
              filteredLogs.map((sms) => (
                <div
                  key={sms.id}
                  className="bg-white dark:bg-[#182235] rounded-xl shadow-sm dark:shadow-none border border-gray-100 dark:border-gray-700/50 p-4 hover:shadow-md dark:hover:border-gray-600 transition-all"
                >
                  <div className="flex items-start justify-between gap-3">
                    {/* Left Icon */}
                    <div className="text-2xl mt-0.5">{typeIcon(sms.smsType)}</div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wider ${typeColor(
                            sms.smsType
                          )}`}
                        >
                          {sms.smsType}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${statusColor(
                            sms.status
                          )}`}
                        >
                          {sms.status}
                        </span>
                        <span className="text-xs text-gray-400">
                          {channelIcon(sms.channel)} via {sms.channel}
                        </span>
                      </div>
                      <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                        {sms.message}
                      </p>
                      <div className="flex items-center gap-3 mt-2 text-xs text-gray-400">
                        {sms.phoneNumber && sms.phoneNumber !== "N/A" && (
                          <span>📞 {sms.phoneNumber}</span>
                        )}
                        <span>
                          🕐{" "}
                          {sms.createdAt
                            ? new Date(sms.createdAt).toLocaleString("en-IN")
                            : "—"}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="bg-white dark:bg-[#182235] rounded-xl shadow-sm dark:shadow-none border border-gray-100 dark:border-gray-700/50 p-12 text-center">
                <div className="text-5xl mb-3">📱</div>
                <p className="text-gray-400 dark:text-gray-500">
                  {filter !== "ALL"
                    ? `No ${filter} SMS alerts found.`
                    : "No SMS alerts yet. Make a transaction to see alerts here!"}
                </p>
              </div>
            )}
          </div>
        </>
      )}

      {/* ══════════ PREFERENCES TAB ══════════ */}
      {activeTab === "preferences" && (
        <div className="bg-white dark:bg-[#182235] rounded-xl shadow-sm dark:shadow-none border border-gray-100 dark:border-gray-700/50 p-6 transition-colors">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
            Notification Preferences
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
            Choose which SMS alerts you want to receive
          </p>

          {saveMsg && (
            <div className="mb-4 text-sm text-center text-teal-600 dark:text-teal-400 font-medium animate-pulse">
              {saveMsg}
            </div>
          )}

          <div className="space-y-4">
            {preferences &&
              prefItems.map((item) => (
                <div
                  key={item.field}
                  className="flex items-center justify-between p-4 rounded-lg border border-gray-100 dark:border-gray-700/50 hover:bg-gray-50 dark:hover:bg-[#1e293b] transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{item.icon}</span>
                    <div>
                      <p className="text-sm font-semibold text-gray-800 dark:text-white">
                        {item.label}
                      </p>
                      <p className="text-xs text-gray-400 dark:text-gray-500">
                        {item.desc}
                      </p>
                    </div>
                  </div>

                  {/* Toggle Switch */}
                  <button
                    onClick={() => handleToggle(item.field)}
                    disabled={saving}
                    className={`relative w-12 h-7 rounded-full transition-colors duration-200 focus:outline-none ${
                      preferences[item.field]
                        ? "bg-teal-500 dark:bg-[#19a572]"
                        : "bg-gray-300 dark:bg-gray-600"
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 left-0.5 w-6 h-6 bg-white rounded-full shadow transition-transform duration-200 ${
                        preferences[item.field]
                          ? "translate-x-5"
                          : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>
              ))}
          </div>

          {/* Info box */}
          <div className="mt-6 p-4 rounded-lg bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/20">
            <p className="text-xs text-blue-700 dark:text-blue-400 leading-relaxed">
              💡 <strong>How it works:</strong> SMS alerts are sent via email to
              your registered email address. The system is designed to support
              real SMS providers (Twilio, Fast2SMS) — contact your admin to
              enable real SMS delivery.
            </p>
          </div>
        </div>
      )}
    </Layout>
  );
}

export default SmsAlerts;
