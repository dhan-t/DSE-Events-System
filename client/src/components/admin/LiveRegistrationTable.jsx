import React, { useState, useMemo } from "react";
import {
  Filter,
  MoreVertical,
  ChevronLeft,
  ChevronRight,
  ArrowUp,
  ArrowDown,
  UserMinus,
} from "lucide-react";

// ─── Material 1 Theming (Mapped to your CSS Variables) ─────────────────────────
const m1 = {
  fontFamily: "var(--font-body, 'Roboto', sans-serif)",
  tableBg: "transparent",
  border: "1px solid var(--color-border)",
  headerText: "var(--color-muted)",
  rowText: "var(--color-text)",
  hoverBg: "var(--color-bg)",
  selectedBg: "var(--color-surface-hover)", // Used when checkbox is ticked
  iconCol: "var(--color-muted)",
};

const LiveRegistrationTable = ({ registrations, onRemove }) => {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [orderBy, setOrderBy] = useState("regTime"); // Fixed to match your DB
  const [order, setOrder] = useState("desc");
  const [selected, setSelected] = useState([]); // Selection State

  // ─── Sorting Logic ───
  const handleRequestSort = (property) => {
    const isAsc = orderBy === property && order === "asc";
    setOrder(isAsc ? "desc" : "asc");
    setOrderBy(property);
  };

  const sortedAndPaginatedData = useMemo(() => {
    const comparator = (a, b) => {
      let valA = a[orderBy] || "";
      let valB = b[orderBy] || "";

      if (typeof valA === "string") valA = valA.toLowerCase();
      if (typeof valB === "string") valB = valB.toLowerCase();

      if (valB < valA) return order === "asc" ? 1 : -1;
      if (valB > valA) return order === "asc" ? -1 : 1;
      return 0;
    };

    const sorted = [...registrations].sort(comparator);
    return sorted.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
  }, [registrations, order, orderBy, page, rowsPerPage]);

  const handleChangeRowsPerPage = (e) => {
    setRowsPerPage(parseInt(e.target.value, 10));
    setPage(0);
  };

  // ─── Selection Logic ───
  const handleSelectAllClick = (e) => {
    if (e.target.checked) {
      const newSelecteds = sortedAndPaginatedData.map(
        (n) => n.clientId || n.id,
      );
      setSelected(newSelecteds);
      return;
    }
    setSelected([]);
  };

  const handleClick = (e, id) => {
    // Prevent row click if they clicked the remove button
    if (e.target.closest("button")) return;

    const selectedIndex = selected.indexOf(id);
    let newSelected = [];

    if (selectedIndex === -1) {
      newSelected = newSelected.concat(selected, id);
    } else if (selectedIndex === 0) {
      newSelected = newSelected.concat(selected.slice(1));
    } else if (selectedIndex === selected.length - 1) {
      newSelected = newSelected.concat(selected.slice(0, -1));
    } else if (selectedIndex > 0) {
      newSelected = newSelected.concat(
        selected.slice(0, selectedIndex),
        selected.slice(selectedIndex + 1),
      );
    }
    setSelected(newSelected);
  };

  const handleRemove = (id) => {
    if (window.confirm("Are you sure you want to remove this registration?")) {
      onRemove(id);
      setSelected((prev) => prev.filter((item) => item !== id));
    }
  };

  const isSelected = (id) => selected.indexOf(id) !== -1;
  const numSelected = selected.length;
  const rowCount = sortedAndPaginatedData.length;

  const SortIcon = ({ column }) => {
    if (orderBy !== column) return null;
    return order === "asc" ? (
      <ArrowUp size={14} style={{ marginLeft: 4 }} />
    ) : (
      <ArrowDown size={14} style={{ marginLeft: 4 }} />
    );
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        backgroundColor: m1.tableBg,
        fontFamily: m1.fontFamily,
      }}
    >
      {/* 1. M1 Table Toolbar */}
      <div
        style={{
          flexShrink: 0,
          height: 64,
          padding: "0 24px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          backgroundColor: numSelected > 0 ? m1.selectedBg : "transparent",
          transition: "background-color 0.3s ease",
        }}
      >
        {numSelected > 0 ? (
          <h2
            style={{
              fontSize: 16,
              fontWeight: 500,
              color: "var(--color-accent)",
              margin: 0,
            }}
          >
            {numSelected} selected
          </h2>
        ) : (
          <h2
            style={{
              fontSize: 20,
              fontWeight: 500,
              color: m1.rowText,
              margin: 0,
            }}
          >
            Registration Data
          </h2>
        )}
        <div style={{ display: "flex", gap: 16, color: m1.iconCol }}>
          <Filter size={24} style={{ cursor: "pointer" }} />
          <MoreVertical size={24} style={{ cursor: "pointer" }} />
        </div>
      </div>

      {/* 2. M1 Table Container (Scrollable) */}
      <div style={{ flex: 1, overflowY: "auto", position: "relative" }}>
        <table
          style={{ width: "100%", borderCollapse: "collapse", minWidth: 600 }}
        >
          {/* M1 Header Row */}
          <thead
            style={{
              position: "sticky",
              top: 0,
              backgroundColor: "var(--color-surface)",
              zIndex: 2,
            }}
          >
            <tr>
              <th
                style={{
                  padding: "0 16px 0 24px",
                  width: 48,
                  borderBottom: m1.border,
                  textAlign: "left",
                }}
              >
                <input
                  type="checkbox"
                  onChange={handleSelectAllClick}
                  checked={rowCount > 0 && numSelected === rowCount}
                  ref={(input) => {
                    if (input)
                      input.indeterminate =
                        numSelected > 0 && numSelected < rowCount;
                  }}
                  style={{
                    width: 18,
                    height: 18,
                    cursor: "pointer",
                    accentColor: "var(--color-accent)",
                  }}
                />
              </th>
              {["name", "dept", "id", "regTime"].map((col) => (
                <th
                  key={col}
                  onClick={() => handleRequestSort(col)}
                  style={{
                    padding: "0 16px",
                    height: 56,
                    borderBottom: m1.border,
                    color: orderBy === col ? m1.rowText : m1.headerText,
                    fontSize: 12,
                    fontWeight: 600,
                    textAlign: "left",
                    cursor: "pointer",
                    userSelect: "none",
                    whiteSpace: "nowrap",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center" }}>
                    {col === "name"
                      ? "Attendee Name"
                      : col === "dept"
                        ? "Department"
                        : col === "id"
                          ? "BSP ID"
                          : "Registration Time"}
                    <SortIcon column={col} />
                  </div>
                </th>
              ))}
              <th
                style={{
                  padding: "0 24px 0 16px",
                  height: 56,
                  borderBottom: m1.border,
                  color: m1.headerText,
                  fontSize: 12,
                  fontWeight: 600,
                  textAlign: "right",
                }}
              >
                Actions
              </th>
            </tr>
          </thead>

          {/* M1 Table Body */}
          <tbody>
            {sortedAndPaginatedData.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  style={{
                    textAlign: "center",
                    padding: 40,
                    color: m1.headerText,
                    fontSize: 14,
                    borderBottom: m1.border,
                  }}
                >
                  No registrations found.
                </td>
              </tr>
            ) : (
              sortedAndPaginatedData.map((row, idx) => {
                const uniqueId = row.clientId || row.id || idx;
                const isItemSelected = isSelected(uniqueId);

                return (
                  <tr
                    key={uniqueId}
                    onClick={(e) => handleClick(e, uniqueId)}
                    onMouseEnter={(e) => {
                      if (!isItemSelected)
                        e.currentTarget.style.backgroundColor = m1.hoverBg;
                    }}
                    onMouseLeave={(e) => {
                      if (!isItemSelected)
                        e.currentTarget.style.backgroundColor = "transparent";
                    }}
                    style={{
                      backgroundColor: isItemSelected
                        ? m1.selectedBg
                        : "transparent",
                      transition: "background-color 0.2s",
                      cursor: "pointer",
                    }}
                  >
                    <td
                      style={{
                        padding: "0 16px 0 24px",
                        height: 48,
                        borderBottom: m1.border,
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={isItemSelected}
                        readOnly
                        style={{
                          width: 18,
                          height: 18,
                          cursor: "pointer",
                          accentColor: "var(--color-accent)",
                        }}
                      />
                    </td>
                    <td
                      style={{
                        padding: "0 16px",
                        height: 48,
                        borderBottom: m1.border,
                        color: m1.rowText,
                        fontSize: 13,
                        fontWeight: 500,
                      }}
                    >
                      {row.name}{" "}
                      {row.isProxy ? (
                        <span
                          style={{
                            color: "#f59e0b",
                            fontWeight: 700,
                            marginLeft: 4,
                          }}
                        >
                          (Proxy)
                        </span>
                      ) : (
                        ""
                      )}
                    </td>
                    <td
                      style={{
                        padding: "0 16px",
                        height: 48,
                        borderBottom: m1.border,
                        color: m1.rowText,
                        fontSize: 13,
                      }}
                    >
                      {row.dept || "—"}
                    </td>
                    <td
                      style={{
                        padding: "0 16px",
                        height: 48,
                        borderBottom: m1.border,
                        color: m1.rowText,
                        fontSize: 13,
                        fontFamily: "monospace",
                      }}
                    >
                      {row.id || "—"}
                    </td>
                    <td
                      style={{
                        padding: "0 16px",
                        height: 48,
                        borderBottom: m1.border,
                        color: m1.rowText,
                        fontSize: 13,
                        whiteSpace: "nowrap",
                      }}
                    >
                      {row.regTime
                        ? (() => {
                            const timeStr = row.regTime.includes("T")
                              ? row.regTime
                              : row.regTime.replace(" ", "T") + "Z";

                            return new Date(timeStr).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            });
                          })()
                        : "—"}
                    </td>
                    <td
                      style={{
                        padding: "0 24px 0 16px",
                        height: 48,
                        borderBottom: m1.border,
                        textAlign: "right",
                      }}
                    >
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemove(uniqueId);
                        }}
                        style={{
                          background: "none",
                          border: "none",
                          cursor: "pointer",
                          color: m1.iconCol,
                          padding: 4,
                        }}
                        title="Remove Registration"
                      >
                        <UserMinus size={18} />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* 3. M1 Table Pagination Footer */}
      <div
        style={{
          flexShrink: 0,
          height: 56,
          borderTop: m1.border,
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-end",
          padding: "0 24px",
          color: m1.headerText,
          fontSize: 12,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 32 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span>Rows per page:</span>
            <select
              value={rowsPerPage}
              onChange={handleChangeRowsPerPage}
              style={{
                border: "none",
                outline: "none",
                background: "transparent",
                color: m1.rowText,
                fontSize: 12,
                cursor: "pointer",
                paddingRight: 4,
              }}
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
            </select>
          </div>

          <span>
            {registrations.length === 0 ? 0 : page * rowsPerPage + 1}-
            {Math.min((page + 1) * rowsPerPage, registrations.length)} of{" "}
            {registrations.length}
          </span>

          <div style={{ display: "flex", gap: 16 }}>
            <button
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              disabled={page === 0}
              style={{
                background: "none",
                border: "none",
                cursor: page === 0 ? "not-allowed" : "pointer",
                color: page === 0 ? "var(--color-border)" : m1.iconCol,
                padding: 0,
              }}
            >
              <ChevronLeft size={24} />
            </button>
            <button
              onClick={() => setPage((p) => p + 1)}
              disabled={(page + 1) * rowsPerPage >= registrations.length}
              style={{
                background: "none",
                border: "none",
                cursor:
                  (page + 1) * rowsPerPage >= registrations.length
                    ? "not-allowed"
                    : "pointer",
                color:
                  (page + 1) * rowsPerPage >= registrations.length
                    ? "var(--color-border)"
                    : m1.iconCol,
                padding: 0,
              }}
            >
              <ChevronRight size={24} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LiveRegistrationTable;
