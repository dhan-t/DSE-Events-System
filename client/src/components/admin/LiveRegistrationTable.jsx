import React, { useState, useMemo } from "react";
import { CheckCircle2, XCircle, ArrowUpDown } from "lucide-react";

const LiveRegistrationTable = ({ registrations }) => {
  const [sortConfig, setSortConfig] = useState({
    key: "regTime",
    direction: "desc",
  });

  const handleSort = (key) => {
    let direction = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc")
      direction = "desc";
    setSortConfig({ key, direction });
  };

  const sortedData = useMemo(() => {
    let sortableItems = [...registrations];
    sortableItems.sort((a, b) => {
      let aVal = a[sortConfig.key] || "";
      let bVal = b[sortConfig.key] || "";

      // Handle boolean sorting for Authorized Claims
      if (sortConfig.key === "isAuthorizedClaim") {
        aVal = aVal === 1 ? "Yes" : "No";
        bVal = bVal === 1 ? "Yes" : "No";
      }

      if (aVal < bVal) return sortConfig.direction === "asc" ? -1 : 1;
      if (aVal > bVal) return sortConfig.direction === "asc" ? 1 : -1;
      return 0;
    });
    return sortableItems;
  }, [registrations, sortConfig]);

  const Th = ({ label, sortKey }) => (
    <th
      onClick={() => handleSort(sortKey)}
      className="px-6 py-4 text-left text-xs font-black uppercase tracking-wider text-ky-muted cursor-pointer hover:text-ky-button-primary select-none group border-b border-ky-border bg-ky-bg/50 sticky top-0"
    >
      <div className="flex items-center gap-2">
        {label}
        <ArrowUpDown
          size={12}
          className="opacity-0 group-hover:opacity-100 transition-opacity"
        />
      </div>
    </th>
  );

  return (
    <table className="w-full text-sm text-left text-ky-text">
      <thead>
        <tr>
          <Th label="Name" sortKey="name" />
          <Th label="Gender" sortKey="gender" />
          <Th label="Department" sortKey="dept" />
          <Th label="Authorized Claim" sortKey="isAuthorizedClaim" />
          <th className="px-6 py-4 text-center text-xs font-black uppercase tracking-wider text-ky-muted border-b border-ky-border bg-ky-bg/50 sticky top-0">
            Biometrics
          </th>
        </tr>
      </thead>
      <tbody>
        {sortedData.length === 0 ? (
          <tr>
            <td colSpan="5" className="text-center py-10 text-ky-muted">
              No attendees registered yet.
            </td>
          </tr>
        ) : (
          sortedData.map((guest, idx) => (
            <tr
              key={idx}
              className="border-b border-ky-border/50 hover:bg-ky-bg/30 transition-colors"
            >
              <td className="px-6 py-4 font-bold">{guest.name || "N/A"}</td>
              <td className="px-6 py-4">{guest.gender || "N/A"}</td>
              <td className="px-6 py-4 text-ky-muted">{guest.dept || "N/A"}</td>
              <td className="px-6 py-4">
                {guest.isAuthorizedClaim === 1 ? (
                  <span className="px-2 py-1 bg-amber-500/10 text-amber-500 text-xs rounded font-bold">
                    Proxy: {guest.representativeName}
                  </span>
                ) : (
                  <span className="px-2 py-1 bg-ky-bg border border-ky-border text-ky-muted text-xs rounded font-bold">
                    Self
                  </span>
                )}
              </td>
              <td className="px-6 py-4">
                <div className="flex items-center justify-center gap-3">
                  <div
                    className="flex flex-col items-center gap-1"
                    title="Photo Captured"
                  >
                    {guest.photoPath ? (
                      <CheckCircle2 size={16} className="text-green-500" />
                    ) : (
                      <XCircle size={16} className="text-ky-border" />
                    )}
                    <span className="text-[8px] text-ky-muted uppercase">
                      Pic
                    </span>
                  </div>
                  <div
                    className="flex flex-col items-center gap-1"
                    title="Signature Captured"
                  >
                    {guest.sigPath ? (
                      <CheckCircle2 size={16} className="text-green-500" />
                    ) : (
                      <XCircle size={16} className="text-ky-border" />
                    )}
                    <span className="text-[8px] text-ky-muted uppercase">
                      Sig
                    </span>
                  </div>
                </div>
              </td>
            </tr>
          ))
        )}
      </tbody>
    </table>
  );
};

export default LiveRegistrationTable;
