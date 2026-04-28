import React, { useMemo, useState } from 'react';
import * as api from '../api/db';

const emptyColumn = {
  originalName: '',
  name: '',
  type: 'TEXT',
  notNull: false,
  primaryKey: false,
  unique: false,
  default: '',
  autoIncrement: false,
  referencesTable: '',
  referencesColumn: ''
};

const normalizeColumns = (columns = []) => (
  columns.length > 0
    ? columns.map((column) => ({ ...emptyColumn, ...column }))
    : [{ ...emptyColumn }]
);

const CreateTableModal = ({ onClose, onSuccess, initialTable = null, mode = 'create' }) => {
  const isEditMode = mode === 'edit';
  const initialColumns = useMemo(() => normalizeColumns(initialTable?.columns), [initialTable]);
  const [tableName, setTableName] = useState(initialTable?.tableName || '');
  const [columns, setColumns] = useState(initialColumns);
  const [message, setMessage] = useState('');

  const updateColumn = (index, patch) => {
    setColumns((prev) => prev.map((col, i) => (i === index ? { ...col, ...patch } : col)));
  };

  const addColumnRow = () => {
    setColumns((prev) => [...prev, { ...emptyColumn }]);
  };

  const removeColumnRow = (index) => {
    setColumns((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage('');

    if (!tableName.trim()) {
      setMessage('Укажите имя таблицы');
      return;
    }
    if (columns.length === 0 || columns.some((c) => !c.name.trim() || !c.type.trim())) {
      setMessage('Заполните имя и тип для каждой колонки');
      return;
    }

    const payload = {
      tableName: tableName.trim(),
      columns: columns.map((c) => ({
        originalName: c.originalName?.trim() || '',
        name: c.name.trim(),
        type: c.type.trim(),
        notNull: c.notNull,
        primaryKey: c.primaryKey,
        unique: c.unique,
        default: c.default.trim(),
        autoIncrement: c.autoIncrement,
        referencesTable: c.referencesTable.trim(),
        referencesColumn: c.referencesColumn.trim()
      }))
    };

    try {
      if (isEditMode) {
        await api.updateTable(initialTable.tableName, payload);
      } else {
        await api.createTable(payload);
      }
      onSuccess(payload.tableName);
      onClose();
    } catch (error) {
      setMessage(error?.response?.data?.error || (isEditMode ? 'Не удалось обновить таблицу' : 'Не удалось создать таблицу'));
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white w-[900px] max-w-[95vw] rounded-lg p-4 border border-slate-200 max-h-[90vh] overflow-y-auto">
        <h3 className="text-lg font-semibold mb-2">{isEditMode ? `Редактирование таблицы ${initialTable?.tableName}` : 'Создание таблицы'}</h3>
        {message && <div className="text-red-600 mb-2 text-sm">{message}</div>}
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="text-sm text-slate-600">Имя таблицы</label>
            <input className="mt-1 w-full border border-slate-300 rounded-md px-3 py-2" value={tableName} onChange={(e) => setTableName(e.target.value)} placeholder="users" />
          </div>

          {columns.map((column, index) => (
            <div key={index} className="border border-slate-200 rounded-md p-2 mb-2">
              <div className="flex gap-2 mb-2">
                <input
                  className="border border-slate-300 rounded-md px-3 py-2 flex-1"
                  placeholder="Имя колонки"
                  value={column.name}
                  onChange={(e) => updateColumn(index, { name: e.target.value })}
                />
                <input
                  className="border border-slate-300 rounded-md px-3 py-2 flex-1"
                  placeholder="Тип (TEXT, INTEGER...)"
                  value={column.type}
                  onChange={(e) => updateColumn(index, { type: e.target.value })}
                />
                <input
                  className="border border-slate-300 rounded-md px-3 py-2 flex-1"
                  placeholder="DEFAULT (опц.)"
                  value={column.default}
                  onChange={(e) => updateColumn(index, { default: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-2 mb-2">
                <input
                  className="border border-slate-300 rounded-md px-3 py-2"
                  placeholder="FOREIGN KEY: таблица"
                  value={column.referencesTable}
                  onChange={(e) => updateColumn(index, { referencesTable: e.target.value })}
                />
                <input
                  className="border border-slate-300 rounded-md px-3 py-2"
                  placeholder="FOREIGN KEY: колонка"
                  value={column.referencesColumn}
                  onChange={(e) => updateColumn(index, { referencesColumn: e.target.value })}
                />
              </div>
              <div className="flex flex-wrap gap-3 items-center text-sm">
                <label><input type="checkbox" checked={column.notNull} onChange={(e) => updateColumn(index, { notNull: e.target.checked })} /> NOT NULL</label>
                <label><input type="checkbox" checked={column.primaryKey} onChange={(e) => updateColumn(index, { primaryKey: e.target.checked })} /> PRIMARY KEY</label>
                <label><input type="checkbox" checked={column.unique} onChange={(e) => updateColumn(index, { unique: e.target.checked })} /> UNIQUE</label>
                <label><input type="checkbox" checked={column.autoIncrement} onChange={(e) => updateColumn(index, { autoIncrement: e.target.checked })} /> AUTO_INCREMENT</label>
                <button className="text-red-600 disabled:opacity-50" type="button" onClick={() => removeColumnRow(index)} disabled={columns.length === 1}>Удалить</button>
              </div>
            </div>
          ))}

          <div className="flex gap-2 mt-3">
            <button className="rounded-md border border-slate-300 bg-white px-3 py-2 hover:bg-slate-100" type="button" onClick={addColumnRow}>+ Колонка</button>
            <button className="rounded-md bg-slate-800 text-white px-3 py-2 hover:bg-slate-700" type="submit">{isEditMode ? 'Сохранить изменения' : 'Создать таблицу'}</button>
            <button className="rounded-md border border-slate-300 bg-white px-3 py-2 hover:bg-slate-100" type="button" onClick={onClose}>Отмена</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateTableModal;
