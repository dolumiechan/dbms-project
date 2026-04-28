import React from 'react';
import * as ContextMenu from '@radix-ui/react-context-menu';

const DataTable = ({ data, activeTable, tableColumns, onDeleteRow, onEditRow }) => {
  const safeColumns = Array.isArray(data?.columns) ? data.columns : [];
  const safeRows = Array.isArray(data?.rows) ? data.rows : [];
  const primaryKeyColumns = Array.isArray(tableColumns) ? tableColumns.filter((column) => column.primaryKey) : [];
  const formatCellValue = (value) => {
    if (value === null || value === undefined) {
      return 'NULL';
    }
    return String(value);
  };
  const getPrimaryKey = (row) => primaryKeyColumns.reduce((acc, column) => {
    acc[column.name] = row[column.name];
    return acc;
  }, {});

  if (safeColumns.length === 0) {
    return <div className="p-4 text-slate-500">Выполните запрос или выберите таблицу</div>;
  }

  return (
    <table className="w-full table-fixed border-collapse mt-2 text-sm">
      <thead className="bg-slate-100">
        <tr>
          {safeColumns.map(col => <th key={col} className="border border-slate-200 p-2 text-left truncate">{col}</th>)}
        </tr>
      </thead>
      <tbody>
        {safeRows.map((row, i) => (
          <ContextMenu.Root key={i}>
            <ContextMenu.Trigger asChild>
              <tr className="border border-slate-200 hover:bg-slate-50">
                {safeColumns.map(col => {
                  const cellText = formatCellValue(row[col]);
                  return (
                    <td
                      key={col}
                      className="border border-slate-200 p-2 max-w-64 truncate whitespace-nowrap"
                      title={cellText}
                    >
                      {cellText}
                    </td>
                  );
                })}
              </tr>
            </ContextMenu.Trigger>
            
            <ContextMenu.Portal>
              <ContextMenu.Content className="bg-white border border-slate-200 p-1 rounded-md shadow-md">
                <ContextMenu.Item
                  onClick={() => onEditRow(row, getPrimaryKey(row))}
                  className="px-2 py-1 cursor-pointer rounded hover:bg-slate-100 disabled:opacity-50"
                  disabled={primaryKeyColumns.length === 0}
                >
                  Редактировать строку
                </ContextMenu.Item>
                <ContextMenu.Item 
                  onClick={() => onDeleteRow(activeTable, getPrimaryKey(row))}
                  className="px-2 py-1 text-red-600 cursor-pointer rounded hover:bg-red-50 disabled:opacity-50"
                  disabled={primaryKeyColumns.length === 0}
                >
                  Удалить строку
                </ContextMenu.Item>
              </ContextMenu.Content>
            </ContextMenu.Portal>
          </ContextMenu.Root>
        ))}
      </tbody>
    </table>
  );
};

export default DataTable;