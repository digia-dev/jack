interface Column<T> {
  key: string;
  header: string;
  render?: (row: T, index: number) => React.ReactNode;
  align?: "left" | "center" | "right";
  /** If true, formats as monospace tabular numbers automatically */
  isNumeric?: boolean;
}

interface TableProps<T> {
  columns: Column<T>[];
  data: T[];
  onRowClick?: (row: T) => void;
  className?: string;
}

const alignStyles = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
};

export function Table<T>({ columns, data, onRowClick, className = "" }: TableProps<T>) {
  return (
    <div className={["w-full overflow-x-auto rounded-xl border border-[rgba(84,84,88,0.35)] bg-[rgba(28,28,30,0.40)] backdrop-blur-md", className].join(" ")}>
      <table className="w-full border-collapse text-subheadline text-white">
        <thead>
          <tr className="border-b border-[rgba(84,84,88,0.35)] bg-[rgba(44,44,46,0.30)]">
            {columns.map((col) => (
              <th
                key={col.key}
                className={[
                  "h-9 px-4 text-left font-semibold text-[rgba(235,235,245,0.60)]",
                  alignStyles[col.align ?? "left"],
                ].join(" ")}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="h-16 text-center text-callout text-[rgba(235,235,245,0.30)]">
                No data available
              </td>
            </tr>
          ) : (
            data.map((row, idx) => (
              <tr
                key={idx}
                onClick={() => onRowClick?.(row)}
                className={[
                  "border-b border-[rgba(84,84,88,0.20)] last:border-none h-[38px] transition-colors",
                  onRowClick ? "hover:bg-[rgba(120,120,128,0.12)] cursor-default select-none" : "",
                ].join(" ")}
              >
                {columns.map((col) => {
                  const content = col.render ? col.render(row, idx) : (row as any)[col.key];
                  return (
                    <td
                      key={col.key}
                      className={[
                        "px-4 truncate max-w-[240px]",
                        alignStyles[col.align ?? "left"],
                        col.isNumeric ? "font-feature-settings: 'tnum'" : "",
                      ].join(" ")}
                    >
                      {content}
                    </td>
                  );
                })}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
