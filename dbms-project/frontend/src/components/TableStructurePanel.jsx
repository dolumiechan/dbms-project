import React, { useEffect, useState } from 'react';
import * as api from '../api/db';

const TableStructurePanel = ({ table, reloadTableData, onEditTable }) => {
  const [columns, setColumns] = useState([]);
  const [message, setMessage] = useState('');

  const loadColumns = async () => {
    if (!table) {
      setColumns([]);
      return;
    }
    const res = await api.getColumns(table);
    setColumns(res.data);
  };

  useEffect(() => {
    loadColumns();
  }, [table]);

  const handleDeleteColumn = async (name) => {
    if (!window.confirm(`Удалить колонку ${name}?`)) {
      return;
    }
    try {
      await api.deleteColumn(table, name);
      setMessage('Колонка удалена');
      await loadColumns();
      await reloadTableData();
    } catch (error) {
      setMessage(error?.response?.data?.error || 'Не удалось удалить колонку');
    }
  };

  return (
    <div className="border border-slate-200 rounded-lg p-3 bg-white">
      <h3 className="font-semibold mb-2">Структура таблицы {table || '-'}</h3>
      {message && <div className="mb-2 text-sm text-slate-600">{message}</div>}

      <div className="flex gap-2 mb-2">
        <button
          className="rounded-md border border-slate-300 bg-white px-3 py-2 hover:bg-slate-100 disabled:opacity-50"
          onClick={() => onEditTable({ tableName: table, columns })}
          disabled={!table}
        >
          Редактировать таблицу
        </button>
      </div>

      {!table && <div className="text-slate-500 text-sm">Выберите таблицу для редактирования структуры</div>}
      {table && columns.length === 0 && <div className="text-slate-500 text-sm">Колонки не найдены</div>}
      {table && columns.map((col) => (
        <div
          key={col.name}
          className="flex justify-between border-b border-slate-100 py-2 text-sm"
        >
          <span>
            {col.name} ({col.type})
            {col.primaryKey ? ' PK' : ''}
            {col.autoIncrement ? ' AI' : ''}
            {col.unique ? ' UNIQUE' : ''}
            {col.referencesTable ? ` -> ${col.referencesTable}.${col.referencesColumn}` : ''}
          </span>
          <button className="text-red-600 hover:text-red-700" onClick={() => handleDeleteColumn(col.name)}>Удалить</button>
        </div>
      ))}
    </div>
  );
};

export default TableStructurePanel;
