export function TableHeader({ columns }) {
  return (
    <thead>
      <tr>
        {columns.map((col) => (
          <th key={col.key} className="table-header">{col.label}</th>
        ))}
      </tr>
    </thead>
  );
}

export function TableBody({ columns, data, renderRow }) {
  return (
    <tbody>
      {data.length === 0 ? (
        <tr>
          <td colSpan={columns.length} className="table-cell text-center text-neutral-400 py-8">
            Sin resultados
          </td>
        </tr>
      ) : (
        data.map((row, i) => renderRow(row, i))
      )}
    </tbody>
  );
}

export default function Table({ columns, data, renderRow }) {
  return (
    <div className="w-full overflow-x-auto rounded-xl border border-neutral-200 bg-white">
      <table className="w-full">
        <TableHeader columns={columns} />
        <TableBody columns={columns} data={data} renderRow={renderRow} />
      </table>
    </div>
  );
}
